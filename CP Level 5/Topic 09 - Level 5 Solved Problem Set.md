# Topic 09 — Level 5 Solved Problem Set

Twenty problems, one per section, drawn from everything in this chapter: tree DP, rerooting, Euler flattening, LCA, ternary search, string hashing, hash maps, and meet-in-the-middle. Some are direct applications; several combine two ideas; a few hide the intended structure behind a statement that never names it.

Read the statement, close the page, and try it. The solution is behind a collapsible block for a reason — the value is in the twenty minutes you spend stuck, not in the answer you read.

> **Prerequisites:** Topics 01–08 of this chapter.
>
> **You will be able to:** infer the intended tool from the constraints, build the state before writing code, and avoid the specific bug each problem is designed to expose.

---

## 1. The Loyalty Network

> **Statement.** A kingdom has $n$ noble houses connected by $n-1$ roads, forming a tree. Each house has a loyalty value. The king wants to invite a set of houses such that no two invited houses are directly connected by a road. Maximise the sum of loyalty values of the invited houses.
>
> **Input.** The first line contains $n$. The second line contains $n$ integers, the loyalty values. Each of the next $n-1$ lines contains two integers $u$ and $v$, meaning a road between houses $u$ and $v$.
>
> **Output.** One integer: the maximum total loyalty.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^5$, $1 \le loyalty_i \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Root the tree at house $1$. For every vertex $u$, keep two values:

- `take[u]`: the best total in the subtree of $u$ if $u$ is invited;
- `skip[u]`: the best total if $u$ is not invited.

If $u$ is invited, every child must be skipped. If $u$ is skipped, each child can be either invited or skipped, so we take the better option. Process vertices in reverse DFS order so every child is finished before its parent.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> w(n);
    for (int i = 0; i < n; ++i) cin >> w[i];

    vector<vector<int>> g(n);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        --u; --v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    vector<int> parent(n, -1), order;
    order.reserve(n);
    stack<int> st;
    st.push(0);
    parent[0] = -2;
    while (!st.empty()) {
        int u = st.top();
        st.pop();
        order.push_back(u);
        for (int v : g[u]) {
            if (v == parent[u]) continue;
            parent[v] = u;
            st.push(v);
        }
    }

    vector<long long> take(n, 0), skip(n, 0);
    for (int idx = n - 1; idx >= 0; --idx) {
        int u = order[idx];
        take[u] = w[u];
        skip[u] = 0;
        for (int v : g[u]) {
            if (parent[v] != u) continue;
            take[u] += skip[v];
            skip[u] += max(take[v], skip[v]);
        }
    }
    cout << max(take[0], skip[0]) << '\n';
    return 0;
}
```

**Input**

```text
5
3 2 5 4 1
1 2
1 3
2 4
2 5
```

**Output**

```text
10
```

Inviting houses $3$, $4$, and $5$ gives $5+4+1=10$. Houses $4$ and $5$ are not adjacent, and neither is adjacent to $3$.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

Forgetting that the tree may be a chain. Recursive DFS can overflow the stack at $n = 2 \cdot 10^5$, so the code above uses an explicit stack.

The second trap is using `int` for the loyalty sum. With $n$ values up to $10^9$, the total can reach $10^{14}$.

</details>

---

## 2. The Longest Trail

> **Statement.** A national park has $n$ watchtowers connected by $n-1$ trails, forming a tree. Each trail has a length. Find the length of the longest simple path between any two watchtowers.
>
> **Input.** The first line contains $n$. Each of the next $n-1$ lines contains three integers $u$, $v$, and $w$, meaning a trail of length $w$ between towers $u$ and $v$.
>
> **Output.** One integer: the diameter length.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^5$, $1 \le w \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

For each vertex, compute the two longest downward paths into its subtree. The best path whose highest vertex is $u$ has length equal to the sum of those two branches. The answer is the maximum of that sum over all vertices. The computation fits into the same reverse-order pass as subtree DP.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<vector<pair<int, long long>>> g(n);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        long long w;
        cin >> u >> v >> w;
        --u; --v;
        g[u].push_back(make_pair(v, w));
        g[v].push_back(make_pair(u, w));
    }

    vector<int> parent(n, -1), order;
    order.reserve(n);
    stack<int> st;
    st.push(0);
    parent[0] = -2;
    while (!st.empty()) {
        int u = st.top();
        st.pop();
        order.push_back(u);
        for (auto &e : g[u]) {
            int v = e.first;
            if (v == parent[u]) continue;
            parent[v] = u;
            st.push(v);
        }
    }

    vector<long long> down(n, 0);
    long long answer = 0;
    for (int idx = n - 1; idx >= 0; --idx) {
        int u = order[idx];
        long long best1 = 0, best2 = 0;
        for (auto &e : g[u]) {
            int v = e.first;
            long long w = e.second;
            if (parent[v] != u) continue;
            long long candidate = down[v] + w;
            if (candidate > best1) {
                best2 = best1;
                best1 = candidate;
            } else if (candidate > best2) {
                best2 = candidate;
            }
        }
        down[u] = best1;
        answer = max(answer, best1 + best2);
    }
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
5
1 2 4
2 3 2
2 4 5
4 5 1
```

**Output**

```text
10
```

The path $1 \to 2 \to 4 \to 5$ has length $4+5+1=10$, which is longer than the branch through $3$.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

Taking the maximum downward path as the answer. A diameter can pass through a vertex and use two different children; that is why the code keeps the best two branches, not just one.

The second trap is recursion depth. Use the iterative parent/order pass.

</details>

---

## 3. The Delivery Hub

> **Statement.** A delivery company has $n$ depots connected by $n-1$ roads, forming a tree. The company wants to choose one depot as the central hub. For every possible hub, compute the sum of distances from the hub to all depots. Distance is the number of roads on the unique path.
>
> **Input.** The first line contains $n$. Each of the next $n-1$ lines contains two integers $u$ and $v$, a road between depots $u$ and $v$.
>
> **Output.** $n$ integers: the distance sum for hubs $1,2,\ldots,n$.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^5$.

<details>
<summary>Solution</summary>

### Why this approach

First root the tree at depot $1$, compute subtree sizes, and compute the distance sum for the root. When the hub moves from $u$ to a child $v$, the $sub[v]$ vertices in $v$'s subtree become one step closer, and the other $n-sub[v]$ vertices become one step farther:

$$ans[v] = ans[u] + n - 2 \cdot sub[v].$$

A preorder pass applies this formula to every edge.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<vector<int>> g(n);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        --u; --v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    vector<int> parent(n, -1), order;
    order.reserve(n);
    stack<int> st;
    st.push(0);
    parent[0] = -2;
    while (!st.empty()) {
        int u = st.top();
        st.pop();
        order.push_back(u);
        for (int v : g[u]) {
            if (v == parent[u]) continue;
            parent[v] = u;
            st.push(v);
        }
    }

    vector<int> sub(n, 1);
    for (int idx = n - 1; idx >= 0; --idx) {
        int u = order[idx];
        if (parent[u] >= 0) sub[parent[u]] += sub[u];
    }

    vector<long long> dist(n, 0), ans(n, 0);
    for (int u : order) {
        for (int v : g[u]) {
            if (parent[v] == u) dist[v] = dist[u] + 1;
        }
    }
    for (int i = 0; i < n; ++i) ans[0] += dist[i];

    for (int u : order) {
        for (int v : g[u]) {
            if (parent[v] != u) continue;
            ans[v] = ans[u] + n - 2LL * sub[v];
        }
    }

    for (int i = 0; i < n; ++i) {
        if (i) cout << ' ';
        cout << ans[i];
    }
    cout << '\n';
    return 0;
}
```

**Input**

```text
5
1 2
1 3
2 4
2 5
```

**Output**

```text
6 5 9 8 8
```

For hub $1$, the distances are $0,1,1,2,2$, summing to $6$. For hub $3$, they are $1,2,0,3,3$, summing to $9$.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

Using `n - 2 * sub[v]` with 32-bit arithmetic when $n$ is large. The expression and the answer need `long long`.

The second trap is computing the root's distance sum from the subtree sizes instead of an explicit sum. The reroot formula assumes `ans[root]` is correct, so compute it directly first.

</details>

---

## 4. The Orchard Audit

> **Statement.** An orchard has $n$ trees connected by $n-1$ paths, forming a tree. Each tree has a harvest value. Process $q$ operations:
>
> - `1 u x` — add $x$ to the harvest value of tree $u$;
> - `2 u` — report the total harvest value of the subtree rooted at $u$ (including $u$).
>
> The tree is rooted at tree $1$.
>
> **Input.** The first line contains $n$. The second line contains $n$ integers. Each of the next $n-1$ lines contains two integers, a path. The next line contains $q$. Each of the next $q$ lines contains one operation.
>
> **Output.** For every type-`2` operation, print the subtree sum on its own line.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|value| \le 10^9$, $|x| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Flatten the tree with a preorder. Every subtree becomes a contiguous interval $[tin[u], tout[u])$. Store the values in that order and answer subtree sums with a Fenwick tree. A point update is one Fenwick add; a subtree query is a prefix-sum difference.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Fenwick {
    int n;
    vector<long long> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}
    void add(int i, long long delta) {
        for (++i; i <= n; i += i & -i) bit[i] += delta;
    }
    long long prefix(int i) const {
        long long s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }
    long long range(int l, int r) const {
        return prefix(r) - prefix(l);
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> value(n);
    for (int i = 0; i < n; ++i) cin >> value[i];

    vector<vector<int>> g(n);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        --u; --v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    vector<int> parent(n, -1), order;
    order.reserve(n);
    stack<int> st;
    st.push(0);
    parent[0] = -2;
    while (!st.empty()) {
        int u = st.top();
        st.pop();
        order.push_back(u);
        for (int v : g[u]) {
            if (v == parent[u]) continue;
            parent[v] = u;
            st.push(v);
        }
    }

    vector<int> sub(n, 1), tin(n), tout(n);
    for (int idx = n - 1; idx >= 0; --idx) {
        int u = order[idx];
        if (parent[u] >= 0) sub[parent[u]] += sub[u];
    }
    for (int i = 0; i < n; ++i) tin[order[i]] = i;
    for (int i = 0; i < n; ++i) tout[i] = tin[i] + sub[i];

    Fenwick fw(n);
    for (int u = 0; u < n; ++u) fw.add(tin[u], value[u]);

    int q;
    cin >> q;
    while (q--) {
        int type;
        cin >> type;
        if (type == 1) {
            int u;
            long long x;
            cin >> u >> x;
            --u;
            fw.add(tin[u], x);
        } else {
            int u;
            cin >> u;
            --u;
            cout << fw.range(tin[u], tout[u]) << '\n';
        }
    }
    return 0;
}
```

**Input**

```text
5
2 4 6 8 10
1 2
1 3
2 4
2 5
4
2 1
1 2 5
2 2
2 3
```

**Output**

```text
30
27
6
```

The initial total is $2+4+6+8+10=30$. Adding $5$ to tree $2$ makes its subtree $9+8+10=27$. The subtree of tree $3$ is only $6$.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

Using `tin` and `tout` from a simple preorder without subtree sizes. The subtree of $u$ occupies positions `tin[u]` through `tin[u] + sub[u] - 1`; using the wrong end includes other branches or misses children.

The second trap is an inclusive/exclusive mismatch. The Fenwick range above uses `[l, r)` so `range(tin[u], tout[u])` is correct.

</details>

---

## 5. The Courier Route

> **Statement.** A courier company has $n$ offices connected by $n-1$ roads, forming a tree. Answer $q$ queries, each asking for the number of roads on the path between offices $u$ and $v$.
>
> **Input.** The first line contains $n$. Each of the next $n-1$ lines contains two integers, a road. The next line contains $q$. Each of the next $q$ lines contains $u$ and $v$.
>
> **Output.** For each query, print the distance between $u$ and $v$.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$.

<details>
<summary>Solution</summary>

### Why this approach

Build an Euler walk of the tree and a sparse table over the depths of the walk. The LCA of $u$ and $v$ is the minimum-depth vertex between their first occurrences in the walk. With depths from the root, the distance is

$$dist(u,v)=depth[u]+depth[v]-2 \cdot depth[lca(u,v)].$$

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<vector<int>> g(n);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        --u; --v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    vector<int> parent(n, -1), depth(n, 0), first(n, -1), euler;
    parent[0] = -2;
    first[0] = 0;
    euler.push_back(0);

    vector<pair<int, int>> st;
    st.push_back(make_pair(0, 0));
    while (!st.empty()) {
        int u = st.back().first;
        int &idx = st.back().second;
        if (idx == (int)g[u].size()) {
            st.pop_back();
            if (!st.empty()) euler.push_back(st.back().first);
        } else {
            int v = g[u][idx++];
            if (v == parent[u]) continue;
            parent[v] = u;
            depth[v] = depth[u] + 1;
            first[v] = (int)euler.size();
            euler.push_back(v);
            st.push_back(make_pair(v, 0));
        }
    }

    int m = (int)euler.size();
    vector<int> lg(m + 1, 0);
    for (int i = 2; i <= m; ++i) lg[i] = lg[i / 2] + 1;
    int K = lg[m] + 1;
    vector<vector<int>> sparse(K, vector<int>(m));
    for (int i = 0; i < m; ++i) sparse[0][i] = euler[i];
    for (int k = 1; k < K; ++k) {
        for (int i = 0; i + (1 << k) <= m; ++i) {
            int a = sparse[k - 1][i];
            int b = sparse[k - 1][i + (1 << (k - 1))];
            sparse[k][i] = depth[a] < depth[b] ? a : b;
        }
    }

    auto lca = [&](int u, int v) {
        int l = first[u], r = first[v];
        if (l > r) swap(l, r);
        int k = lg[r - l + 1];
        int a = sparse[k][l];
        int b = sparse[k][r - (1 << k) + 1];
        return depth[a] < depth[b] ? a : b;
    };

    int q;
    cin >> q;
    while (q--) {
        int u, v;
        cin >> u >> v;
        --u; --v;
        int w = lca(u, v);
        cout << depth[u] + depth[v] - 2 * depth[w] << '\n';
    }
    return 0;
}
```

**Input**

```text
5
1 2
1 3
2 4
2 5
3
3 4
4 5
1 1
```

**Output**

```text
3
2
0
```

The path $3 \to 1 \to 2 \to 4$ uses three roads. The path $4 \to 2 \to 5$ uses two. A vertex has distance zero from itself.

**Complexity.** $O(n \log n + q)$ time and $O(n \log n)$ memory.

### The trap

Building the Euler walk with recursive DFS. A chain of $2 \cdot 10^5$ vertices can overflow the call stack before the algorithm runs.

The second trap is using the first occurrence of a vertex after the walk is complete but forgetting that the range must be between the two first occurrences, not between arbitrary occurrences. `first[u]` and `first[v]` are the correct endpoints.

</details>

---

## 6. The Valley Depot

> **Statement.** A railway has $n$ stations at integer positions on a line. A depot must be built at an integer position. The daily cost is the sum of distances from the depot to every station. Find the minimum possible cost.
>
> **Input.** The first line contains $n$. The second line contains $n$ integer positions.
>
> **Output.** One integer: the minimum cost.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^5$, $0 \le position_i \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

The cost $f(x)=\sum |x-a_i|$ is convex, so it has one valley. Discrete ternary search on `[min position, max position]` finds the valley. A final scan over the remaining few integers returns the exact minimum.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    long long lo = LLONG_MAX, hi = LLONG_MIN;
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
        lo = min(lo, a[i]);
        hi = max(hi, a[i]);
    }

    auto cost = [&](long long x) {
        long long s = 0;
        for (long long v : a) s += llabs(x - v);
        return s;
    };

    while (hi - lo > 3) {
        long long m1 = lo + (hi - lo) / 3;
        long long m2 = hi - (hi - lo) / 3;
        if (cost(m1) < cost(m2)) hi = m2;
        else lo = m1;
    }

    long long answer = LLONG_MAX;
    for (long long x = lo; x <= hi; ++x)
        answer = min(answer, cost(x));
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
5
2 5 9 12 18
```

**Output**

```text
23
```

At position $9$, the distances are $7,4,0,3,9$, summing to $23$. The median is $9$, and moving away from it only increases the cost.

**Complexity.** $O(n \log(\max a - \min a))$ time and $O(n)$ memory.

### The trap

Using `int` for the cost. With $n = 2 \cdot 10^5$ and positions up to $10^9$, the sum can reach $2 \cdot 10^{14}$.

The second trap is searching `[0, n]` instead of the range of positions. The optimal depot is in the data range, not the index range.

</details>

---

## 7. The Flat Summit

> **Statement.** A mountain ridge is described by $n$ readings that never decrease and then never increase. There may be a flat top. Find the leftmost position of the maximum reading.
>
> **Input.** The first line contains $n$. The second line contains $n$ integers.
>
> **Output.** Two integers: the 1-based leftmost position of the maximum and the maximum value.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^5$.

<details>
<summary>Solution</summary>

### Why this approach

Compare each midpoint with its right neighbour. If the midpoint is strictly smaller, the maximum is to the right. Otherwise, the maximum is at the midpoint or to the left. Moving left on equality finds the leftmost position of a plateau.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (a[mid] < a[mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    cout << lo + 1 << ' ' << a[lo] << '\n';
    return 0;
}
```

**Input**

```text
7
2 4 6 6 6 3 1
```

**Output**

```text
3 6
```

The maximum is $6$, and its leftmost position is the third reading.

**Complexity.** $O(\log n)$ time and $O(n)$ memory.

### The trap

Using `a[mid] <= a[mid + 1]` to move right. On a plateau, that skips the leftmost maximum and returns the rightmost one. Equality must move left.

The second trap is mixing midpoint rounding with the wrong branch. The code uses `(lo + hi) / 2` and updates `lo = mid + 1` or `hi = mid`, which is consistent.

</details>

---

## 8. The Twin Inscriptions

> **Statement.** A stone inscription is a string of lower-case letters. Answer $q$ queries, each giving two substrings by inclusive endpoints; report whether the two substrings are identical.
>
> **Input.** The first line contains the inscription. The second line contains $q$. Each of the next $q$ lines contains four integers $a,b,c,d$.
>
> **Output.** For each query, print `YES` or `NO`.
>
> **Constraints.** $1 \le |s|, q \le 2 \cdot 10^5$; the two substrings in each query have equal length.

<details>
<summary>Solution</summary>

### Why this approach

Build 64-bit polynomial prefix hashes. The hash of any substring is available in $O(1)$ by subtracting the shifted prefix hash. Two substrings are equal if their lengths and hashes are equal.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
using ull = unsigned long long;
const ull BASE = 911382323ULL;

struct Hash {
    int n;
    vector<ull> h, p;
    Hash(const string& s) : n(s.size()), h(n + 1, 0), p(n + 1, 1) {
        for (int i = 0; i < n; ++i) {
            h[i + 1] = h[i] * BASE + (unsigned char)s[i];
            p[i + 1] = p[i] * BASE;
        }
    }
    ull get(int l, int r) const {
        return h[r] - h[l] * p[r - l];
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    int q;
    cin >> s >> q;
    Hash H(s);
    while (q--) {
        int a, b, c, d;
        cin >> a >> b >> c >> d;
        --a; --c;
        cout << (H.get(a, b) == H.get(c, d) ? "YES" : "NO") << '\n';
    }
    return 0;
}
```

**Input**

```text
banana
4
1 3 3 5
2 4 4 6
1 6 1 6
1 2 5 6
```

**Output**

```text
NO
YES
YES
NO
```

`ban` and `ana` differ; `ana` equals itself; the whole string equals itself; `ba` and `na` differ.

**Complexity.** $O(n+q)$ time and $O(n)$ memory.

### The trap

Using the prefix hash at `l` without multiplying by the correct power. The prefix is aligned to the start of the string, so `h[l]` must be shifted by `p[r-l]` before subtraction.

The second trap is an inclusive/exclusive mismatch. The input endpoints are inclusive; the code converts the start to 0-based and uses the end directly as an exclusive endpoint.

</details>

---

## 9. The Pattern Ledger

> **Statement.** A publisher has a short phrase and a long manuscript, both strings of lower-case letters. Count the occurrences of the phrase in the manuscript, including overlapping occurrences.
>
> **Input.** The first line contains the phrase. The second line contains the manuscript.
>
> **Output.** One integer: the number of occurrences.
>
> **Constraints.** $1 \le |phrase| \le |manuscript| \le 2 \cdot 10^5$.

<details>
<summary>Solution</summary>

### Why this approach

Hash the phrase and the manuscript. Every length-$|phrase|$ window of the manuscript has an $O(1)$ hash. Count the windows whose hash equals the phrase hash. Advance the window by one so overlaps are included.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
using ull = unsigned long long;
const ull BASE = 911382323ULL;

struct Hash {
    int n;
    vector<ull> h, p;
    Hash(const string& s) : n(s.size()), h(n + 1, 0), p(n + 1, 1) {
        for (int i = 0; i < n; ++i) {
            h[i + 1] = h[i] * BASE + (unsigned char)s[i];
            p[i + 1] = p[i] * BASE;
        }
    }
    ull get(int l, int r) const {
        return h[r] - h[l] * p[r - l];
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string pattern, text;
    cin >> pattern >> text;
    Hash hp(pattern), ht(text);
    int m = (int)pattern.size();
    int n = (int)text.size();
    ull target = hp.get(0, m);
    int answer = 0;
    for (int i = 0; i + m <= n; ++i)
        if (ht.get(i, i + m) == target) ++answer;
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
aaa
aaaaa
```

**Output**

```text
3
```

The occurrences start at positions $1$, $2$, and $3$ in 1-based indexing.

**Complexity.** $O(n+m)$ time and $O(n+m)$ memory.

### The trap

Skipping by the pattern length after a match. That counts only non-overlapping occurrences. The loop advances by one.

The second trap is a pattern longer than the text. The condition `i + m <= n` returns zero without reading out of bounds.

</details>

---

## 10. The Shared Prefix

> **Statement.** A text is given. Answer $q$ queries, each giving two starting positions $i$ and $j$ (1-based). Find the length of the longest common prefix of the suffixes starting at $i$ and $j$.
>
> **Input.** The first line contains the text. The second line contains $q$. Each of the next $q$ lines contains $i$ and $j$.
>
> **Output.** For each query, print the LCP length.
>
> **Constraints.** $1 \le |text|, q \le 2 \cdot 10^5$.

<details>
<summary>Solution</summary>

### Why this approach

Build prefix hashes. For a candidate length $L$, compare the hashes of the two length-$L$ substrings in $O(1)$. The match predicate is monotone, so binary search the largest matching length.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
using ull = unsigned long long;
const ull BASE = 911382323ULL;

struct Hash {
    int n;
    vector<ull> h, p;
    Hash(const string& s) : n(s.size()), h(n + 1, 0), p(n + 1, 1) {
        for (int i = 0; i < n; ++i) {
            h[i + 1] = h[i] * BASE + (unsigned char)s[i];
            p[i + 1] = p[i] * BASE;
        }
    }
    ull get(int l, int r) const {
        return h[r] - h[l] * p[r - l];
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    int q;
    cin >> s >> q;
    Hash H(s);
    int n = (int)s.size();
    while (q--) {
        int i, j;
        cin >> i >> j;
        --i; --j;
        int lo = 0, hi = min(n - i, n - j);
        while (lo < hi) {
            int mid = (lo + hi + 1) / 2;
            if (H.get(i, i + mid) == H.get(j, j + mid)) lo = mid;
            else hi = mid - 1;
        }
        cout << lo << '\n';
    }
    return 0;
}
```

**Input**

```text
abacaba
3
1 3
1 5
2 4
```

**Output**

```text
1
3
0
```

Suffix $1$ is `abacaba` and suffix $3$ is `acaba`, sharing `a`. Suffixes $1$ and $5$ share `aba`. Suffixes starting at `b` and `c` share nothing.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

Using `mid = (lo + hi) / 2` with `lo = mid`. When the interval has two elements, the midpoint equals `lo`, and the loop can stall. Use the upper midpoint `(lo + hi + 1) / 2`.

</details>

---

## 11. The Distinct Scrolls

> **Statement.** An ancient scroll is represented by a string of lower-case letters. Count the number of distinct non-empty substrings of the scroll.
>
> **Input.** One line containing the string.
>
> **Output.** One integer: the number of distinct non-empty substrings.
>
> **Constraints.** $1 \le |s| \le 2000$.

<details>
<summary>Solution</summary>

### Why this approach

There are only $O(n^2)$ substrings at this size. Compute the hash of each substring in $O(1)$ using prefix hashes and insert it into a hash set. Duplicate strings produce the same hash and are counted once. The set size is the answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
using ull = unsigned long long;
const ull BASE = 911382323ULL;

struct Hash {
    int n;
    vector<ull> h, p;
    Hash(const string& s) : n(s.size()), h(n + 1, 0), p(n + 1, 1) {
        for (int i = 0; i < n; ++i) {
            h[i + 1] = h[i] * BASE + (unsigned char)s[i];
            p[i + 1] = p[i] * BASE;
        }
    }
    ull get(int l, int r) const {
        return h[r] - h[l] * p[r - l];
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    cin >> s;
    Hash H(s);
    int n = (int)s.size();
    unordered_set<ull> seen;
    seen.reserve(n * n / 2 + 10);
    for (int i = 0; i < n; ++i)
        for (int len = 1; i + len <= n; ++len)
            seen.insert(H.get(i, i + len));
    cout << seen.size() << '\n';
    return 0;
}
```

**Input**

```text
banana
```

**Output**

```text
15
```

There are $21$ substrings by position, but `a`, `an`, `ana`, `na`, and `nan` repeat, leaving $15$ distinct strings.

**Complexity.** $O(n^2)$ expected time and $O(n^2)$ memory.

### The trap

Counting pairs `(start, length)` instead of distinct strings. Different starts can produce the same substring, and only the set removes duplicates.

The second trap is using this method for $n = 2 \cdot 10^5$. The number of substrings is about $2 \cdot 10^{10}$, which is far too large.

</details>

---

## 12. The Budget Window

> **Statement.** A company records daily profit or loss for $n$ days. Count the number of contiguous periods whose total profit is exactly $k$. The values may be negative.
>
> **Input.** The first line contains $n$ and $k$. The second line contains $n$ integers.
>
> **Output.** One integer: the number of periods.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^5$, $|a_i|,|k| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Use prefix sums and a hash map from prefix sum to frequency. At each day, the number of earlier prefixes equal to the current prefix minus $k$ is the number of valid periods ending at that day. Add that count, then record the current prefix.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long k;
    cin >> n >> k;
    unordered_map<long long, int> count;
    count[0] = 1;
    long long sum = 0, answer = 0;
    for (int i = 0; i < n; ++i) {
        long long x;
        cin >> x;
        sum += x;
        auto it = count.find(sum - k);
        if (it != count.end()) answer += it->second;
        ++count[sum];
    }
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
5 3
1 2 3 -2 2
```

**Output**

```text
4
```

The valid periods are `1 2`, `3`, `2 3 -2`, and `3 -2 2`, each summing to $3$.

**Complexity.** $O(n)$ expected time and $O(n)$ memory.

### The trap

Forgetting `count[0] = 1`. Then a period starting at the first element is never counted, because its preceding prefix is the empty prefix.

The second trap is using a sliding window. Negative values break the monotonicity that a window relies on.

</details>

---

## 13. The Longest Neutral Stretch

> **Statement.** A sensor records a sequence of positive and negative changes. Find the length of the longest contiguous stretch whose total change is zero.
>
> **Input.** The first line contains $n$. The second line contains $n$ integers.
>
> **Output.** One integer: the maximum length.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^5$, $|a_i| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

A zero-sum subarray occurs when two prefix sums are equal. Store the first index at which each prefix sum appears. When the same prefix sum appears again at index $i$, the stretch between the occurrences has sum zero; its length is `i - first[sum]`. Keep the maximum.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    unordered_map<long long, int> first;
    first[0] = 0;
    long long sum = 0;
    int answer = 0;
    for (int i = 1; i <= n; ++i) {
        long long x;
        cin >> x;
        sum += x;
        auto it = first.find(sum);
        if (it != first.end()) answer = max(answer, i - it->second);
        else first[sum] = i;
    }
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
7
2 -2 3 -3 1 -1 4
```

**Output**

```text
6
```

The first six values sum to zero, so the longest stretch has length $6$.

**Complexity.** $O(n)$ expected time and $O(n)$ memory.

### The trap

Overwriting the first occurrence with a later index. That shortens every future stretch that uses the same prefix. Store only the first index.

The second trap is using a frequency map when the problem asks for the longest. Frequencies count subarrays; first occurrences measure lengths.

</details>

---

## 14. The Pair Contract

> **Statement.** A company has $n$ contracts with values. Count the number of unordered pairs of distinct contracts whose values sum to exactly $k$.
>
> **Input.** The first line contains $n$ and $k$. The second line contains $n$ integers.
>
> **Output.** One integer: the number of valid pairs.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^5$, $|a_i|,|k| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Scan left to right and store how many times each value has appeared. For the current value $x$, the number of earlier values equal to $k-x$ is the number of valid pairs ending at this position. Add that count, then insert $x$.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long k;
    cin >> n >> k;
    unordered_map<long long, long long> seen;
    long long answer = 0;
    for (int i = 0; i < n; ++i) {
        long long x;
        cin >> x;
        answer += seen[k - x];
        ++seen[x];
    }
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
6 7
1 6 2 5 3 4
```

**Output**

```text
3
```

The pairs are $(1,6)$, $(2,5)$, and $(3,4)$.

**Complexity.** $O(n)$ expected time and $O(n)$ memory.

### The trap

Inserting the current value before counting. That allows a value to pair with itself and counts invalid self-pairs. Count first, then insert.

The second trap is using `int` for the answer. With $n = 2 \cdot 10^5$, the number of pairs can be about $2 \cdot 10^{10}$.

</details>

---

## 15. The Longest Unique Run

> **Statement.** A message is a string of characters. Find the length of the longest contiguous substring with no repeated character.
>
> **Input.** One line containing the message.
>
> **Output.** One integer: the maximum length.
>
> **Constraints.** $1 \le |message| \le 2 \cdot 10^5$.

<details>
<summary>Solution</summary>

### Why this approach

Maintain a sliding window with distinct characters. Store the last index of each character. When the current character's last occurrence is inside the window, move the left boundary past it. The maximum window length seen is the answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    cin >> s;
    unordered_map<char, int> last;
    int left = 0, answer = 0;
    for (int right = 0; right < (int)s.size(); ++right) {
        char c = s[right];
        auto it = last.find(c);
        if (it != last.end() && it->second >= left)
            left = it->second + 1;
        last[c] = right;
        answer = max(answer, right - left + 1);
    }
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
pwwkew
```

**Output**

```text
3
```

The longest distinct windows are `wke` and `kew`, both of length $3$.

**Complexity.** $O(n)$ expected time and $O(n)$ memory.

### The trap

Moving `left` to `last[c]` instead of `last[c] + 1`. That keeps the repeated character inside the window.

The second trap is ignoring whether the previous occurrence is still inside the window. An occurrence before `left` is harmless; only `last[c] >= left` requires a move.

</details>

---

## 16. The Lock Combination

> **Statement.** A lock has $n$ switches. Switch $i$ contributes $a_i$ to the lock's total. The lock opens when the total contribution is exactly $k$. Count the number of switch settings that open the lock. Each switch is either off or on, and the empty setting is allowed.
>
> **Input.** The first line contains $n$ and $k$. The second line contains $n$ integers.
>
> **Output.** One integer: the number of settings.
>
> **Constraints.** $1 \le n \le 40$, $|a_i|,|k| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Enumerate all subset sums of the first half and the second half. Sort the second half. For each first-half sum, binary search how many second-half sums equal `k - first`. Summing those counts gives the number of valid full subsets.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

void gen(const vector<long long>& a, int l, int r,
         vector<long long>& out, long long sum = 0) {
    if (l == r) {
        out.push_back(sum);
        return;
    }
    gen(a, l + 1, r, out, sum);
    gen(a, l + 1, r, out, sum + a[l]);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long k;
    cin >> n >> k;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    int mid = n / 2;
    vector<long long> left, right;
    gen(a, 0, mid, left);
    gen(a, mid, n, right);
    sort(right.begin(), right.end());

    long long answer = 0;
    for (long long x : left) {
        long long need = k - x;
        answer += upper_bound(right.begin(), right.end(), need)
                - lower_bound(right.begin(), right.end(), need);
    }
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
5 6
1 2 3 4 5
```

**Output**

```text
3
```

The subsets summing to $6$ are $\{1,5\}$, $\{2,4\}$, and $\{1,2,3\}$.

**Complexity.** $O(2^{n/2} \log 2^{n/2})$ time and $O(2^{n/2})$ memory.

### The trap

Forgetting the empty subset. If the problem excludes empty subsets, subtract one from the answer when $k=0$.

The second trap is using `int` for the count. There can be up to $2^{40}$ valid subsets, which needs `long long`.

</details>

---

## 17. The Cargo Limit

> **Statement.** A cargo plane can carry at most $S$ kilograms. There are $n$ containers, each with a weight. Choose a subset whose total weight is as large as possible without exceeding $S$. Report the maximum total weight.
>
> **Input.** The first line contains $n$ and $S$. The second line contains $n$ integers.
>
> **Output.** One integer: the maximum total weight.
>
> **Constraints.** $1 \le n \le 40$, $0 \le weight_i, S \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Enumerate all subset weights of both halves. Sort the right half. For each left weight, binary search the largest right weight that fits in the remaining capacity. The maximum of `left + right` over all left weights is the answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

void gen(const vector<long long>& a, int l, int r,
         vector<long long>& out, long long sum = 0) {
    if (l == r) {
        out.push_back(sum);
        return;
    }
    gen(a, l + 1, r, out, sum);
    gen(a, l + 1, r, out, sum + a[l]);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long S;
    cin >> n >> S;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    int mid = n / 2;
    vector<long long> left, right;
    gen(a, 0, mid, left);
    gen(a, mid, n, right);
    sort(right.begin(), right.end());

    long long best = 0;
    for (long long x : left) {
        auto it = upper_bound(right.begin(), right.end(), S - x);
        if (it != right.begin()) {
            --it;
            best = max(best, x + *it);
        }
    }
    cout << best << '\n';
    return 0;
}
```

**Input**

```text
5 12
4 8 3 5 2
```

**Output**

```text
12
```

Both $\{8,4\}$ and $\{5,4,3\}$ have total $12$.

**Complexity.** $O(2^{n/2} \log 2^{n/2})$ time and $O(2^{n/2})$ memory.

### The trap

Using `lower_bound` instead of `upper_bound`. You want the largest value at most the limit, so `upper_bound` followed by a decrement is correct.

The second trap is not checking `it != begin()`. If all right sums exceed the remaining capacity, the decrement is invalid.

</details>

---

## 18. The Four-Way Pact

> **Statement.** Four guilds each have $n$ members with a skill value. A pact is a choice of one member from each guild such that the four skill values sum to zero. Count the number of pacts.
>
> **Input.** The first line contains $n$. The next four lines each contain $n$ integers, the skill values of one guild.
>
> **Output.** One integer: the number of pacts.
>
> **Constraints.** $1 \le n \le 1000$, $|value| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Split the four guilds into two pairs. Enumerate all $n^2$ sums of the first pair and all $n^2$ sums of the second pair. Sort the second list. For each first-pair sum, binary search how many second-pair sums equal its negation. The total is the number of zero-sum quadruples.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> A(n), B(n), C(n), D(n);
    for (int i = 0; i < n; ++i) cin >> A[i];
    for (int i = 0; i < n; ++i) cin >> B[i];
    for (int i = 0; i < n; ++i) cin >> C[i];
    for (int i = 0; i < n; ++i) cin >> D[i];

    vector<long long> ab, cd;
    ab.reserve(n * n);
    cd.reserve(n * n);
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            ab.push_back(A[i] + B[j]);
            cd.push_back(C[i] + D[j]);
        }
    }
    sort(cd.begin(), cd.end());

    long long answer = 0;
    for (long long x : ab) {
        long long need = -x;
        answer += upper_bound(cd.begin(), cd.end(), need)
                - lower_bound(cd.begin(), cd.end(), need);
    }
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
2
1 2
1 2
-1 -2
-1 -2
```

**Output**

```text
6
```

The first-pair sums are $2,3,3,4$; the second-pair sums are $-2,-3,-3,-4$. Matching each sum with its negation gives $1+4+1=6$.

**Complexity.** $O(n^2 \log n)$ time and $O(n^2)$ memory.

### The trap

Sorting only one pair list but still scanning the other list linearly for each element. That is $O(n^4)$. The binary search reduces the merge to $O(n^2 \log n)$.

The second trap is overflow in the answer. There can be $n^4$ pacts; for $n=1000$ that is $10^{12}$, which needs `long long`.

</details>

---

## 19. The Scholarship Range

> **Statement.** A scholarship fund has $n$ donations. A grant is a subset of donations whose total is between $L$ and $R$ inclusive. Count the number of possible grants. The empty subset is allowed.
>
> **Input.** The first line contains $n$, $L$, and $R$. The second line contains $n$ positive integers.
>
> **Output.** One integer: the number of grants.
>
> **Constraints.** $1 \le n \le 40$, $0 \le L \le R \le 10^{12}$.

<details>
<summary>Solution</summary>

### Why this approach

Generate all subset sums of both halves and sort the right half. For each left sum $x$, the right sums that keep the total in $[L,R]$ lie in `[L-x, R-x]`. Two binary searches count them. Summing over all left sums gives the answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

void gen(const vector<long long>& a, int l, int r,
         vector<long long>& out, long long sum = 0) {
    if (l == r) {
        out.push_back(sum);
        return;
    }
    gen(a, l + 1, r, out, sum);
    gen(a, l + 1, r, out, sum + a[l]);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long L, R;
    cin >> n >> L >> R;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    int mid = n / 2;
    vector<long long> left, right;
    gen(a, 0, mid, left);
    gen(a, mid, n, right);
    sort(right.begin(), right.end());

    long long answer = 0;
    for (long long x : left) {
        long long low = L - x;
        long long high = R - x;
        answer += upper_bound(right.begin(), right.end(), high)
                - lower_bound(right.begin(), right.end(), low);
    }
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
5 4 6
1 2 3 4 5
```

**Output**

```text
8
```

The counts are $2$ subsets for sum $4$, $3$ for sum $5$, and $3$ for sum $6$.

**Complexity.** $O(2^{n/2} \log 2^{n/2})$ time and $O(2^{n/2})$ memory.

### The trap

Using `upper_bound` for the lower endpoint or `lower_bound` for the upper endpoint. The lower endpoint needs `lower_bound` (first value at least `L-x`); the upper endpoint needs `upper_bound` (first value greater than `R-x`).

</details>

---

## 20. The Balanced Cargo

> **Statement.** A shipment has $n$ containers with weights. Split the containers into two groups so that the absolute difference between the group weights is as small as possible. Report the minimum difference.
>
> **Input.** The first line contains $n$. The second line contains $n$ positive integers.
>
> **Output.** One integer: the minimum difference.
>
> **Constraints.** $1 \le n \le 40$, $1 \le weight_i \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Let $T$ be the total weight. A partition is determined by the subset assigned to one side. If that subset sums to $x$, the difference is $|T-2x|$, so we want $x$ as close to $T/2$ as possible. Meet-in-the-middle finds the best subset sum not exceeding $T/2$.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

void gen(const vector<long long>& a, int l, int r,
         vector<long long>& out, long long sum = 0) {
    if (l == r) {
        out.push_back(sum);
        return;
    }
    gen(a, l + 1, r, out, sum);
    gen(a, l + 1, r, out, sum + a[l]);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    long long total = 0;
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
        total += a[i];
    }

    int mid = n / 2;
    vector<long long> left, right;
    gen(a, 0, mid, left);
    gen(a, mid, n, right);
    sort(right.begin(), right.end());

    long long target = total / 2;
    long long best = 0;
    for (long long x : left) {
        auto it = upper_bound(right.begin(), right.end(), target - x);
        if (it != right.begin()) {
            --it;
            best = max(best, x + *it);
        }
    }
    cout << total - 2 * best << '\n';
    return 0;
}
```

**Input**

```text
5
1 2 3 4 5
```

**Output**

```text
1
```

The total is $15$. A subset summing to $7$ exists, for example $\{2,5\}$ or $\{3,4\}$, leaving a difference of $1$.

**Complexity.** $O(2^{n/2} \log 2^{n/2})$ time and $O(2^{n/2})$ memory.

### The trap

Using `target = (total + 1) / 2` and then forgetting that the subset can exceed the target. The method above searches only sums at most `total/2`; the complement covers the other side.

The second trap is assuming the empty subset is invalid. It is valid for partitioning; it corresponds to putting everything in the other group.

</details>

---

## Set Summary

| # | Problem | Core idea | Time |
|---|---|---|---|
| 1 | The Loyalty Network | tree independent-set DP | $O(n)$ |
| 2 | The Longest Trail | tree diameter DP | $O(n)$ |
| 3 | The Delivery Hub | reroot distance sums | $O(n)$ |
| 4 | The Orchard Audit | Euler flattening + Fenwick | $O((n+q)\log n)$ |
| 5 | The Courier Route | Euler walk + sparse table LCA | $O(n\log n+q)$ |
| 6 | The Valley Depot | discrete ternary search | $O(n\log R)$ |
| 7 | The Flat Summit | slope binary search | $O(\log n)$ |
| 8 | The Twin Inscriptions | prefix hashes | $O(n+q)$ |
| 9 | The Pattern Ledger | Rabin–Karp | $O(n+m)$ |
| 10 | The Shared Prefix | hash + binary search | $O((n+q)\log n)$ |
| 11 | The Distinct Scrolls | set of substring hashes | $O(n^2)$ |
| 12 | The Budget Window | prefix sums + hash map | $O(n)$ |
| 13 | The Longest Neutral Stretch | first prefix index | $O(n)$ |
| 14 | The Pair Contract | complement counting | $O(n)$ |
| 15 | The Longest Unique Run | last-occurrence window | $O(n)$ |
| 16 | The Lock Combination | meet-in-the-middle count | $O(2^{n/2}\log 2^{n/2})$ |
| 17 | The Cargo Limit | meet-in-the-middle maximum | $O(2^{n/2}\log 2^{n/2})$ |
| 18 | The Four-Way Pact | pair sums | $O(n^2\log n)$ |
| 19 | The Scholarship Range | range count with MITM | $O(2^{n/2}\log 2^{n/2})$ |
| 20 | The Balanced Cargo | partition via MITM | $O(2^{n/2}\log 2^{n/2})$ |

---

## Key Takeaways

1. Root the tree once and reuse the parent/order arrays for most tree problems.
2. A tree DP state should answer exactly what the parent needs to know.
3. Rerooting updates an answer in $O(1)$ per edge using subtree sizes.
4. Euler flattening turns subtrees into contiguous ranges.
5. LCA plus depths answers any tree-distance query in $O(1)$ after preprocessing.
6. Convex functions have one valley; ternary search plus a final scan finds it.
7. On a plateau, equality must move toward the requested side.
8. Prefix hashes make substring equality an $O(1)$ integer comparison.
9. Many subarray and pair problems become one pass with the right hash-map value.
10. Meet-in-the-middle is the tool for $n \approx 40$, not for $n \approx 50$.

---

## Next Up

Topic 10 is the unsolved set: fifty problems across the same eight techniques. The statements give constraints and difficulty, but no technique names and no solutions. Work them in groups of five.

