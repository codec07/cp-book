# Topic 03 — Basic Trees Part 3: The Euler Tour Technique

A tree is not an array. Its vertices are connected in branches, and a subtree is a set scattered across the structure. Array algorithms — prefix sums, Fenwick trees, segment trees — expect contiguous ranges. The **Euler tour technique** removes that mismatch: it flattens a tree into an array so that every subtree becomes one contiguous interval.

Once the flattening is done, a tree problem becomes an array problem. Subtree sums become range sums. Point updates become array updates. Subtree additions become range additions. The tree structure is still there, but the data structure only sees an array.

This topic builds the flattening carefully, then uses it for five increasingly powerful operations:

1. static subtree sums;
2. point update, subtree sum;
3. subtree add, point query;
4. subtree add, subtree sum;
5. subtree flip, point query.

> **Prerequisites:** Topic 01, especially rooting and subtree sizes; prefix sums; the basic idea of a Fenwick tree.
>
> **You will be able to:** compute entry and exit times, map a subtree to an interval, choose the right Fenwick variant, and avoid the indexing errors that plague Euler-tour code.

---

## 1. Two different “Euler tours”

The phrase **Euler tour** is used for two related but different sequences.

**Euler walk (for LCA).** Walk around the tree, recording every vertex each time it is visited. A tree with $n$ vertices produces a sequence of length $2n-1$. This is the sequence used in Topic 04 to answer lowest-common-ancestor queries with range minimum queries.

**Euler flattening (for subtrees).** Perform a depth-first search and record each vertex **once**, when it is first entered. This produces a permutation of the vertices of length $n$. The subtree of a vertex occupies a contiguous interval in this permutation. This is the sequence used in this topic.

The two are easy to confuse because both are called Euler tours. The flattening sequence is sometimes called the **DFS order**, **preorder**, or **tin order**. We will use “Euler flattening” when the distinction matters.

```text
Tree:        1
           /   \
          2     3
         / \
        4   5

Euler flattening: 1, 2, 4, 5, 3
Subtree of 2:     positions 1..3  (2, 4, 5)
Subtree of 3:     position 4      (3)
```

The key property is:

> **Subtree interval property.** If `tin[u]` is the position where $u$ is first entered and `tout[u]` is one past the last position in its subtree, then the subtree of $u$ occupies exactly the half-open interval `[tin[u], tout[u])`.

The half-open convention is deliberate. The number of vertices in the subtree is `tout[u] - tin[u]`, with no `+1` or `-1` to remember. The interval is empty only for a nonexistent vertex, never for a real one.

---

## 2. Computing entry and exit times

A recursive DFS is the natural way to compute `tin` and `tout`:

```cpp
void dfs(int u, int p) {
    tin[u] = timer++;
    euler[tin[u]] = u;
    for (int v : adj[u]) {
        if (v == p) continue;
        dfs(v, u);
    }
    tout[u] = timer;
}
```

As in the previous topics, recursion can overflow on a chain of $2 \cdot 10^{5}$ vertices. We will use an explicit stack. The stack stores a vertex and the index of the next neighbour to examine. When a vertex is first pushed, we assign its `tin` and append it to `euler`. When all its neighbours have been examined, we assign `tout` and pop it.

```cpp
vector<int> parent(n + 1, 0), tin(n + 1), tout(n + 1), euler(n);
vector<pair<int, int>> stack;
int timer = 0;

parent[1] = -1;
tin[1] = timer;
euler[timer++] = 1;
stack.push_back(make_pair(1, 0));

while (!stack.empty()) {
    int u = stack.back().first;
    int &idx = stack.back().second;
    if (idx < (int)adj[u].size()) {
        int v = adj[u][idx++];
        if (v == parent[u]) continue;
        parent[v] = u;
        tin[v] = timer;
        euler[timer++] = v;
        stack.push_back(make_pair(v, 0));
    } else {
        tout[u] = timer;
        stack.pop_back();
    }
}
```

The `idx` reference is safe because we do not use it after pushing a child. The child push happens after `idx` has already been incremented. When the child returns, the parent's frame is still on the stack with its `idx` intact.

The total work is $O(n)$: each vertex is pushed once, each edge is examined once from each endpoint, and the parent edge is skipped.

---

## 3. Static subtree sums

The simplest use of the flattening is a static query: the values never change, and we only ask for the sum of values in a subtree. Build the array `arr[i] = value[euler[i]]`, then build a prefix sum:

```cpp
vector<long long> pref(n + 1, 0);
for (int i = 0; i < n; ++i)
    pref[i + 1] = pref[i] + value[euler[i]];
```

The sum over the subtree of $u$ is

```cpp
pref[tout[u]] - pref[tin[u]]
```

Because the interval is half-open, `pref[tout]` includes every position up to `tout - 1`, and `pref[tin]` excludes everything before `tin`. The difference is exactly the subtree.

This is the tree equivalent of a range-sum query on a static array. It costs $O(n)$ preprocessing and $O(1)$ per query.

---

## 4. Solved Problem 1 — The Estate Map

> **Statement.** A large estate has $n$ plots connected by $n-1$ paths, forming a tree. Each plot has a harvest value. The estate office receives queries of the form “what is the total harvest value of the district managed by plot $u$?”, where the district of $u$ consists of $u$ and every plot reachable from $u$ without passing through $u$'s parent on the route to the main house at plot $1$. Answer each query.
>
> The first line contains $n$ and $q$. The second line contains $n$ integers, the harvest value of each plot. Each of the next $n-1$ lines contains two plots joined by a path. Each of the next $q$ lines contains one plot $u$. Here $1 \le n, q \le 2 \cdot 10^{5}$ and $0 \le value_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Root the estate at plot $1$. A DFS flattening assigns every plot a position and makes every district a contiguous interval. Build a prefix sum over the flattened values. A district query is then the difference of two prefix sums, one at the end of the interval and one at the beginning.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    vector<long long> value(n + 1);
    for (int i = 1; i <= n; ++i) scanf("%lld", &value[i]);
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        scanf("%d %d", &u, &v);
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    vector<int> parent(n + 1, 0), tin(n + 1), tout(n + 1), euler(n);
    vector<pair<int, int>> stack;
    int timer = 0;
    parent[1] = -1;
    tin[1] = timer;
    euler[timer++] = 1;
    stack.push_back(make_pair(1, 0));
    while (!stack.empty()) {
        int u = stack.back().first;
        int &idx = stack.back().second;
        if (idx < (int)adj[u].size()) {
            int v = adj[u][idx++];
            if (v == parent[u]) continue;
            parent[v] = u;
            tin[v] = timer;
            euler[timer++] = v;
            stack.push_back(make_pair(v, 0));
        } else {
            tout[u] = timer;
            stack.pop_back();
        }
    }

    vector<long long> pref(n + 1, 0);
    for (int i = 0; i < n; ++i)
        pref[i + 1] = pref[i] + value[euler[i]];

    while (q--) {
        int u;
        scanf("%d", &u);
        printf("%lld\n", pref[tout[u]] - pref[tin[u]]);
    }
    return 0;
}
```

**Input**

```text
5 3
1 2 3 4 5
1 2
1 3
2 4
2 5
2
3
5
```

**Output**

```text
11
3
5
```

The flattening is $1,2,4,5,3$. Plot $2$'s district is the interval $[1,4)$, containing values $2,4,5$, for a total of $11$. Plot $3$'s district is the single position $4$, with value $3$. Plot $5$'s district is the single position $3$, with value $5$.

**Complexity.** $O(n + q)$ time and $O(n)$ memory.

### The trap

Using an inclusive `tout[u]` and then subtracting the wrong prefix. If `tout` is the last position rather than one past it, the formula becomes `pref[tout + 1] - pref[tin]`, which is easy to get wrong at the boundaries. Choose one convention and use it everywhere. This book uses half-open intervals: `[tin, tout)`.

The second trap is building the prefix sum from the original vertex order instead of the Euler order. The prefix must follow `euler[i]`, not vertex $i$.

</details>

---

## 5. Point update, subtree sum

Now suppose a plot's value can change, and we still need district sums. The prefix sum is no longer enough because an update would require rebuilding it. We need a data structure that supports point updates and range sums in $O(\log n)$: a **Fenwick tree** (binary indexed tree).

A Fenwick tree stores an array `bit[1..n]` and supports:

- `add(i, delta)`: add `delta` to position `i`;
- `sum(i)`: sum of positions `1..i`;
- `rangeSum(l, r)`: `sum(r) - sum(l - 1)` for inclusive bounds.

Our Euler positions are 0-based. Map position `p` to Fenwick index `p + 1`. A subtree interval `[tin[u], tout[u])` becomes Fenwick range `[tin[u] + 1, tout[u]]` inclusive, so the sum is `sum(tout[u]) - sum(tin[u])`.

```cpp
struct Fenwick {
    int n;
    vector<long long> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}
    void add(int i, long long delta) {
        for (; i <= n; i += i & -i) bit[i] += delta;
    }
    long long sum(int i) const {
        long long s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }
};
```

Initialize by adding `value[euler[i]]` at position `i + 1`. A point update adds the difference at `tin[u] + 1`. A subtree query uses the two prefix sums above.

---

## 6. Solved Problem 2 — The Orchard Ledger

> **Statement.** An orchard has $n$ trees connected by $n-1$ irrigation channels, forming a tree. Each tree produces a certain number of fruit baskets. The owner may revise a tree's production after a bad harvest, and may ask for the total production of a district. The district of tree $u$ consists of $u$ and every tree reachable from $u$ without passing through $u$'s parent on the route to tree $1$. Process the revisions and queries.
>
> The first line contains $n$ and $q$. The second line contains $n$ integers, the initial production of each tree. Each of the next $n-1$ lines contains two trees joined by a channel. Each of the next $q$ lines is either `1 u x` (add $x$ to tree $u$'s production) or `2 u` (report the total production of $u$'s district). Here $1 \le n, q \le 2 \cdot 10^{5}$ and $0 \le value_i, x \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Flatten the tree so each district is an interval. Store the flattened values in a Fenwick tree. A revision is a point update at the tree's entry position. A district query is the sum over the interval `[tin[u], tout[u])`, obtained as the difference of two Fenwick prefix sums.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Fenwick {
    int n;
    vector<long long> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}
    void add(int i, long long delta) {
        for (; i <= n; i += i & -i) bit[i] += delta;
    }
    long long sum(int i) const {
        long long s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }
};

int main() {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    vector<long long> value(n + 1);
    for (int i = 1; i <= n; ++i) scanf("%lld", &value[i]);
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        scanf("%d %d", &u, &v);
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    vector<int> parent(n + 1, 0), tin(n + 1), tout(n + 1), euler(n);
    vector<pair<int, int>> stack;
    int timer = 0;
    parent[1] = -1;
    tin[1] = timer;
    euler[timer++] = 1;
    stack.push_back(make_pair(1, 0));
    while (!stack.empty()) {
        int u = stack.back().first;
        int &idx = stack.back().second;
        if (idx < (int)adj[u].size()) {
            int v = adj[u][idx++];
            if (v == parent[u]) continue;
            parent[v] = u;
            tin[v] = timer;
            euler[timer++] = v;
            stack.push_back(make_pair(v, 0));
        } else {
            tout[u] = timer;
            stack.pop_back();
        }
    }

    Fenwick fw(n);
    for (int i = 0; i < n; ++i)
        fw.add(i + 1, value[euler[i]]);

    while (q--) {
        int type, u;
        scanf("%d %d", &type, &u);
        if (type == 1) {
            long long x;
            scanf("%lld", &x);
            fw.add(tin[u] + 1, x);
        } else {
            printf("%lld\n", fw.sum(tout[u]) - fw.sum(tin[u]));
        }
    }
    return 0;
}
```

**Input**

```text
5 5
1 2 3 4 5
1 2
1 3
2 4
2 5
2 1
1 4 6
2 2
1 3 2
2 1
```

**Output**

```text
15
17
23
```

The initial district of $1$ is the whole orchard, $15$. Adding $6$ to tree $4$ makes its value $10$, so district $2$ becomes $2+10+5=17$. Adding $2$ to tree $3$ makes its value $5$, so the whole orchard becomes $1+2+5+10+5=23$.

**Complexity.** $O((n + q)\log n)$ time and $O(n)$ memory.

### The trap

Off-by-one between Euler positions and Fenwick indices. If `tin[u]` is $0$-based, the Fenwick position is `tin[u] + 1`, but the right endpoint `tout[u]` is already one past the interval, so it is used directly as the Fenwick prefix index. Writing `fw.sum(tout[u] + 1)` includes one extra position, usually the next subtree.

The second trap is using a point update on the original vertex array but querying the Euler array. The Fenwick tree must store the Euler order; updating `value[u]` alone changes nothing.

</details>

---

## 7. Subtree add, point query

The next operation reverses the roles. Instead of updating one vertex and summing a range, we add a value to **every vertex in a subtree** and ask for the current value of one vertex.

This is a range add, point query problem on the Euler array. A Fenwick tree can handle it with a difference array. To add $x$ to `[l, r)`, add $x$ at position `l` and subtract $x$ at position `r`. The value at position `p` is the prefix sum of the difference array up to `p`.

```cpp
void rangeAdd(int l, int r, long long x) { // [l, r), 0-based
    fw.add(l + 1, x);
    fw.add(r + 1, -x);
}
long long pointValue(int p) { // 0-based
    return fw.sum(p + 1);
}
```

The subtree of $u$ is `[tin[u], tout[u])`, so a subtree addition is one `rangeAdd`. A point query at $u$ is `pointValue(tin[u])`.

If the vertices have initial values, keep them in a separate array and add the Fenwick value:

```cpp
value[u] + fw.sum(tin[u] + 1)
```

This avoids initializing the difference tree with every point separately.

---

## 8. Solved Problem 3 — The Rain Protocol

> **Statement.** A valley has $n$ weather stations connected by $n-1$ ridges, forming a tree. Each station records a rainfall amount. A cloud system may add a fixed amount of rain to every station in a district, where the district of station $u$ is $u$ and every station reachable from $u$ without passing through $u$'s parent on the route to station $1$. After each cloud event, the office may ask for the current rainfall at one station. Process the events and queries.
>
> The first line contains $n$ and $q$. The second line contains $n$ integers, the initial rainfall at each station. Each of the next $n-1$ lines contains two stations joined by a ridge. Each of the next $q$ lines is either `1 u x` (add $x$ to every station in $u$'s district) or `2 u` (report the current rainfall at station $u$). Here $1 \le n, q \le 2 \cdot 10^{5}$ and $0 \le value_i, x \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Flatten the tree. A district is an interval `[tin[u], tout[u])`. Use a Fenwick tree as a difference array: add $x$ at the left endpoint and subtract $x$ at the right endpoint. The current value at a station is its initial value plus the prefix sum of the difference array at its entry position.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Fenwick {
    int n;
    vector<long long> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}
    void add(int i, long long delta) {
        for (; i <= n; i += i & -i) bit[i] += delta;
    }
    long long sum(int i) const {
        long long s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }
};

int main() {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    vector<long long> value(n + 1);
    for (int i = 1; i <= n; ++i) scanf("%lld", &value[i]);
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        scanf("%d %d", &u, &v);
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    vector<int> parent(n + 1, 0), tin(n + 1), tout(n + 1), euler(n);
    vector<pair<int, int>> stack;
    int timer = 0;
    parent[1] = -1;
    tin[1] = timer;
    euler[timer++] = 1;
    stack.push_back(make_pair(1, 0));
    while (!stack.empty()) {
        int u = stack.back().first;
        int &idx = stack.back().second;
        if (idx < (int)adj[u].size()) {
            int v = adj[u][idx++];
            if (v == parent[u]) continue;
            parent[v] = u;
            tin[v] = timer;
            euler[timer++] = v;
            stack.push_back(make_pair(v, 0));
        } else {
            tout[u] = timer;
            stack.pop_back();
        }
    }

    Fenwick fw(n);
    while (q--) {
        int type, u;
        scanf("%d %d", &type, &u);
        if (type == 1) {
            long long x;
            scanf("%lld", &x);
            fw.add(tin[u] + 1, x);
            if (tout[u] + 1 <= n) fw.add(tout[u] + 1, -x);
        } else {
            printf("%lld\n", value[u] + fw.sum(tin[u] + 1));
        }
    }
    return 0;
}
```

**Input**

```text
5 5
1 2 3 4 5
1 2
1 3
2 4
2 5
2 1
1 2 10
2 4
1 1 5
2 3
```

**Output**

```text
1
14
8
```

Station $1$ starts at $1$. Adding $10$ to district $2$ affects stations $2,4,5$; station $4$ becomes $4+10=14$. Adding $5$ to the whole valley affects every station; station $3$ becomes $3+5=8$.

**Complexity.** $O((n + q)\log n)$ time and $O(n)$ memory.

### The trap

Forgetting the boundary check on the right endpoint. If `tout[u] == n`, the interval ends at the end of the array, and adding a negative value at `n + 1` writes outside the Fenwick tree. The `if (tout[u] + 1 <= n)` guard prevents that.

The second trap is applying the range addition to the original vertex order. The interval endpoints are Euler positions, so the Fenwick tree must be indexed by Euler positions.

</details>

---

## 9. Subtree add, subtree sum

Now we need both operations on subtrees: add $x$ to every vertex in a subtree, and report the sum of a subtree. This is **range add, range sum** on the Euler array. A single Fenwick tree is not enough; we need two.

The standard construction maintains two Fenwick trees $B_1$ and $B_2$. For a 1-based range add on `[l, r]` by $x$:

```text
B1.add(l, x);      B1.add(r + 1, -x);
B2.add(l, x*(l-1)); B2.add(r + 1, -x*r);
```

The prefix sum of the first $k$ elements is

```text
B1.sum(k) * k - B2.sum(k)
```

and the sum of `[l, r]` is `prefix(r) - prefix(l - 1)`.

Our Euler interval is 0-based `[L, R)`, which maps to 1-based inclusive `[L + 1, R]`. The base array has its own prefix sums. The answer is the base prefix difference plus the update prefix difference.

This is more bookkeeping than the previous two problems, but it is still $O(\log n)$ per operation. The two trees encode the arithmetic needed to turn a range addition into a range sum.

---

## 10. Solved Problem 4 — The Orchard Ledger II

> **Statement.** An orchard has $n$ trees connected by $n-1$ channels, forming a tree. Each tree has an initial production. The owner may add a fixed amount of fertiliser to every tree in a district, increasing each tree's production by that amount. The district of tree $u$ is $u$ and every tree reachable from $u$ without passing through $u$'s parent on the route to tree $1$. After each fertiliser application, the owner may ask for the total production of a district. Process the operations.
>
> The first line contains $n$ and $q$. The second line contains $n$ integers, the initial production of each tree. Each of the next $n-1$ lines contains two trees joined by a channel. Each of the next $q$ lines is either `1 u x` (add $x$ to every tree in $u$'s district) or `2 u` (report the total production of $u$'s district). Here $1 \le n, q \le 2 \cdot 10^{5}$ and $0 \le value_i, x \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Flatten the tree so districts are intervals. Use two Fenwick trees to support range addition and range sum on the flattened array. Keep a separate prefix sum for the initial values. A district update is a range addition on `[tin[u], tout[u])`; a district query is the base prefix difference plus the update range sum.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Fenwick {
    int n;
    vector<long long> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}
    void add(int i, long long delta) {
        for (; i <= n; i += i & -i) bit[i] += delta;
    }
    long long sum(int i) const {
        long long s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }
};

int main() {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    vector<long long> value(n + 1);
    for (int i = 1; i <= n; ++i) scanf("%lld", &value[i]);
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        scanf("%d %d", &u, &v);
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    vector<int> parent(n + 1, 0), tin(n + 1), tout(n + 1), euler(n);
    vector<pair<int, int>> stack;
    int timer = 0;
    parent[1] = -1;
    tin[1] = timer;
    euler[timer++] = 1;
    stack.push_back(make_pair(1, 0));
    while (!stack.empty()) {
        int u = stack.back().first;
        int &idx = stack.back().second;
        if (idx < (int)adj[u].size()) {
            int v = adj[u][idx++];
            if (v == parent[u]) continue;
            parent[v] = u;
            tin[v] = timer;
            euler[timer++] = v;
            stack.push_back(make_pair(v, 0));
        } else {
            tout[u] = timer;
            stack.pop_back();
        }
    }

    vector<long long> base(n + 1, 0);
    for (int i = 0; i < n; ++i)
        base[i + 1] = base[i] + value[euler[i]];

    Fenwick b1(n), b2(n);
    auto rangeAdd = [&](int l, int r, long long x) {
        // 1-based inclusive [l, r]
        b1.add(l, x);
        if (r + 1 <= n) b1.add(r + 1, -x);
        b2.add(l, x * (l - 1));
        if (r + 1 <= n) b2.add(r + 1, -x * r);
    };
    auto prefixUpdate = [&](int k) -> long long {
        return b1.sum(k) * (long long)k - b2.sum(k);
    };

    while (q--) {
        int type, u;
        scanf("%d %d", &type, &u);
        int l = tin[u] + 1;
        int r = tout[u];
        if (type == 1) {
            long long x;
            scanf("%lld", &x);
            rangeAdd(l, r, x);
        } else {
            long long baseSum = base[r] - base[l - 1];
            long long addSum = prefixUpdate(r) - prefixUpdate(l - 1);
            printf("%lld\n", baseSum + addSum);
        }
    }
    return 0;
}
```

**Input**

```text
5 6
1 2 3 4 5
1 2
1 3
2 4
2 5
2 1
1 2 10
2 2
2 1
1 3 5
2 1
```

**Output**

```text
15
41
45
50
```

The initial whole-orchard sum is $15$. Adding $10$ to district $2$ raises three trees by $10$, so district $2$ becomes $11+30=41$ and the whole orchard becomes $15+30=45$. Adding $5$ to district $3$ raises one tree, so the whole orchard becomes $50$.

**Complexity.** $O((n + q)\log n)$ time and $O(n)$ memory.

### The trap

Mixing inclusive and exclusive endpoints. The Euler interval is `[tin[u], tout[u])`; the 1-based range for the Fenwick trees is `[tin[u] + 1, tout[u]]`. If you pass `tout[u] - 1` as the right endpoint, the last vertex in the subtree is omitted.

The second trap is forgetting the base prefix sum. The two Fenwick trees store only the updates. The initial values must be added separately, or the query will return only the fertiliser, not the total production.

</details>

---

## 11. Subtree flip, point query

The final variant changes addition to **exclusive or**. Each vertex has a bit, either $0$ or $1$. An operation flips every bit in a subtree; a query asks for the current bit of one vertex.

A Fenwick tree over XOR works exactly like a difference array, but addition is replaced by XOR. To flip `[l, r)`, toggle the difference at `l` and at `r`. The current bit at position $p$ is the XOR prefix up to $p$, combined with the initial bit.

```cpp
void rangeFlip(int l, int r) { // [l, r), 0-based
    fw.add(l + 1, 1);
    if (r + 1 <= n) fw.add(r + 1, 1);
}
int pointBit(int p) { // 0-based
    return fw.sum(p + 1) & 1;
}
```

The Fenwick `add` becomes `bit[i] ^= value`, and `sum` becomes an XOR accumulation. This is a neat example of how the same interval trick works for any associative operation with an inverse — and XOR is its own inverse.

---

## 12. Solved Problem 5 — The Festival Lights

> **Statement.** A festival ground has $n$ light posts connected by $n-1$ cables, forming a tree. Each post is either on or off. A controller can flip every post in a district, where the district of post $u$ is $u$ and every post reachable from $u$ without passing through $u$'s parent on the route to post $1$. After each flip, the operator may ask whether one post is on. Process the flips and queries.
>
> The first line contains $n$ and $q$. The second line contains $n$ integers, each $0$ or $1$, the initial state of each post. Each of the next $n-1$ lines contains two posts joined by a cable. Each of the next $q$ lines is either `1 u` (flip every post in $u$'s district) or `2 u` (report the state of post $u$). Here $1 \le n, q \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Flatten the tree so each district is an interval. Use a Fenwick tree with XOR instead of addition. Flipping a district toggles the difference array at the interval's left endpoint and just after its right endpoint. The state of a post is its initial bit XOR the prefix XOR at its entry position.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct FenwickXor {
    int n;
    vector<int> bit;
    FenwickXor(int n) : n(n), bit(n + 1, 0) {}
    void add(int i, int value) {
        for (; i <= n; i += i & -i) bit[i] ^= value;
    }
    int sum(int i) const {
        int s = 0;
        for (; i > 0; i -= i & -i) s ^= bit[i];
        return s;
    }
};

int main() {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    vector<int> state(n + 1);
    for (int i = 1; i <= n; ++i) scanf("%d", &state[i]);
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        scanf("%d %d", &u, &v);
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    vector<int> parent(n + 1, 0), tin(n + 1), tout(n + 1), euler(n);
    vector<pair<int, int>> stack;
    int timer = 0;
    parent[1] = -1;
    tin[1] = timer;
    euler[timer++] = 1;
    stack.push_back(make_pair(1, 0));
    while (!stack.empty()) {
        int u = stack.back().first;
        int &idx = stack.back().second;
        if (idx < (int)adj[u].size()) {
            int v = adj[u][idx++];
            if (v == parent[u]) continue;
            parent[v] = u;
            tin[v] = timer;
            euler[timer++] = v;
            stack.push_back(make_pair(v, 0));
        } else {
            tout[u] = timer;
            stack.pop_back();
        }
    }

    FenwickXor fw(n);
    while (q--) {
        int type, u;
        scanf("%d %d", &type, &u);
        if (type == 1) {
            fw.add(tin[u] + 1, 1);
            if (tout[u] + 1 <= n) fw.add(tout[u] + 1, 1);
        } else {
            int flipped = fw.sum(tin[u] + 1);
            printf("%d\n", state[u] ^ flipped);
        }
    }
    return 0;
}
```

**Input**

```text
5 6
0 1 0 0 1
1 2
1 3
2 4
2 5
2 2
1 2
2 4
2 1
1 1
2 2
```

**Output**

```text
1
1
0
1
```

Post $2$ starts on. Flipping district $2$ toggles posts $2,4,5$: post $4$ becomes on, post $1$ stays off. Flipping the whole ground toggles every post, so post $2$ goes from off to on.

**Complexity.** $O((n + q)\log n)$ time and $O(n)$ memory.

### The trap

Using a sum Fenwick tree and expecting it to count flips. Two flips cancel; a sum tree would return $2$, not $0$. The operation must be XOR, both in `add` and in `sum`.

The second trap is applying the initial state twice. The Fenwick tree stores only the flips. The answer is `state[u] ^ flipped`, not `flipped` alone.

</details>

---

## 13. Complexity at a glance

| Operation | Data structure | Update | Query |
|---|---|---|---|
| static subtree sum | prefix sum | none | $O(1)$ |
| point add, subtree sum | Fenwick | $O(\log n)$ | $O(\log n)$ |
| subtree add, point query | Fenwick difference | $O(\log n)$ | $O(\log n)$ |
| subtree add, subtree sum | two Fenwicks | $O(\log n)$ | $O(\log n)$ |
| subtree flip, point query | Fenwick XOR | $O(\log n)$ | $O(\log n)$ |

The flattening itself is $O(n)$. The Fenwick operations are small constants: about $\log_2 n$ iterations, usually 18 for $n = 2 \cdot 10^{5}$. This is fast enough for $2 \cdot 10^{5}$ operations.

---

## 14. Unsolved problems

Five problems: two static queries, one update/query pair, one range-add variant, and one that combines Euler flattening with a different data structure.

### 14.1 The Forest Census

> A forest has $n$ clearings connected by $n-1$ trails, forming a tree. Each clearing has a number of animals. Answer $q$ queries, each asking for the total number of animals in the district of a clearing $u$, where the district is $u$ and every clearing reachable from $u$ without passing through $u$'s parent on the route to clearing $1$. Here $1 \le n, q \le 2 \cdot 10^{5}$.

### 14.2 The Deep District

> A tree has $n$ vertices. Each vertex has a depth from root $1$. Answer $q$ queries, each asking for the number of vertices in the subtree of $u$ whose depth is at most $d$. Here $1 \le n, q \le 2 \cdot 10^{5}$.

### 14.3 The Orchard Rotation

> A tree has $n$ vertices, each with a value. Support two operations: add $x$ to every vertex in the subtree of $u$, and report the sum of the subtree of $u$. Here $1 \le n, q \le 2 \cdot 10^{5}$.

### 14.4 The Alternating Lights

> A tree has $n$ vertices, each with a bit. Support two operations: flip every bit in the subtree of $u$, and report the number of on bits in the subtree of $u$. Here $1 \le n, q \le 2 \cdot 10^{5}$.

### 14.5 The Path Ledger

> A tree has $n$ vertices, each with a value. Support two operations: add $x$ to every vertex on the path between $u$ and $v$, and report the sum of values on the path between $u$ and $v$. Here $1 \le n, q \le 2 \cdot 10^{5}$.

Problem 14.1 is the static prefix-sum solution. Problem 14.2 needs a different idea: sorting queries by depth or using a merge-sort tree on the Euler array. Problem 14.3 is the two-Fenwick range-add range-sum solution. Problem 14.4 is harder than the point-query flip because the query asks for a sum, not one bit; it needs a segment tree with lazy flip and counts. Problem 14.5 is the bridge to Topic 04: paths are not subtrees, so the Euler flattening alone is not enough. You need LCA and a path-oriented decomposition.

---

## Key Takeaways

1. Euler flattening records each vertex once at entry, producing an array of length $n$.
2. The subtree of $u$ is the half-open interval `[tin[u], tout[u])`.
3. `tout[u] - tin[u]` is the subtree size, with no off-by-one.
4. Static subtree sums use a prefix sum over `value[euler[i]]`.
5. Point update plus subtree sum uses one Fenwick tree over Euler positions.
6. Subtree add plus point query uses a Fenwick difference array.
7. Subtree add plus subtree sum uses two Fenwick trees.
8. Subtree flip plus point query uses XOR instead of addition.
9. Always map 0-based Euler positions to 1-based Fenwick indices consistently.
10. Path operations are not subtree operations; they need LCA or a heavier decomposition.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| subtree sum includes one extra vertex | inclusive `tout` used with half-open formula | use `[tin, tout)` consistently |
| query returns zero | prefix built in vertex order | build from `euler[i]` |
| update changes wrong subtree | update at `u` instead of `tin[u]` | update the Euler position |
| Fenwick out of bounds | `tout[u] == n` and add at `n + 1` | guard the right endpoint |
| range add affects later subtrees | missing negative at `r` | add `-x` after the interval |
| range sum misses last element | right endpoint `tout - 1` | use `tout` as exclusive |
| flip counts instead of toggles | sum Fenwick used for XOR | use XOR in add and sum |
| initial value counted twice | initial array plus full prefix | store only updates in the Fenwick |
| path query treated as subtree | Euler interval is not a path | use LCA / HLD |
| recursion overflow on a chain | recursive DFS | explicit stack |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Estate Map | static subtree sum | §4 |
| 2 | The Orchard Ledger | point update, subtree sum | §6 |
| 3 | The Rain Protocol | subtree add, point query | §8 |
| 4 | The Orchard Ledger II | subtree add, subtree sum | §10 |
| 5 | The Festival Lights | subtree flip, point query | §12 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Forest Census | $n,q \le 2 \cdot 10^{5}$ | static subtree sums |
| 2 | The Deep District | $n,q \le 2 \cdot 10^{5}$ | depth-filtered subtree count |
| 3 | The Orchard Rotation | $n,q \le 2 \cdot 10^{5}$ | range add, range sum |
| 4 | The Alternating Lights | $n,q \le 2 \cdot 10^{5}$ | subtree flip, subtree sum |
| 5 | The Path Ledger | $n,q \le 2 \cdot 10^{5}$ | path add, path sum |

---

## Next Up

Topic 04 uses the other Euler tour: the walk that records every vertex on entry and on return. That sequence has length $2n-1$, and the lowest common ancestor of two vertices is the minimum-depth vertex between their first occurrences. A sparse table over the walk answers each LCA query in $O(1)$ after $O(n \log n)$ preprocessing. With LCA, distances, path sums, and ancestor questions become simple.
