# Topic 04 — Basic Trees Part 4: LCA with the Euler Tour

The lowest common ancestor of two vertices is the deepest vertex that is an ancestor of both. It is the junction where their paths to the root meet. LCA is the single most useful tree primitive after subtree sizes: distances, path sums, path maxima, ancestor checks, and many counting problems all reduce to it.

There are several ways to compute LCA. Binary lifting precomputes $2^k$-th ancestors and answers in $O(\log n)$. Heavy-light decomposition answers in $O(\log n)$ with a different structure. The **Euler tour + sparse table** method answers in $O(1)$ after $O(n \log n)$ preprocessing, and it is the cleanest introduction to the Euler-walk idea.

This topic uses the **Euler walk**, not the flattening from Topic 03. The walk records a vertex every time the DFS enters or returns to it. The resulting sequence has length $2n-1$. Between the first occurrence of $u$ and the first occurrence of $v$, the vertex with minimum depth is exactly their LCA. A range-minimum query over depths therefore answers LCA.

> **Prerequisites:** Topic 03, especially DFS order and half-open intervals; sparse tables or the idea of range-minimum queries.
>
> **You will be able to:** build the Euler walk, build a sparse table over depths, answer LCA in $O(1)$, compute distances and path sums, take the LCA of a set, and find the median of three vertices.

---

## 1. The Euler walk

A depth-first search enters a vertex, explores each child, and returns. If we write down the vertex every time we arrive at it — on the initial entry and after returning from every child — we get the **Euler walk**.

For the tree

```text
        1
       / \
      2   3
     / \
    4   5
```

a possible walk is

```text
1, 2, 4, 2, 5, 2, 1, 3, 1
```

The walk has $2n - 1 = 9$ entries for $n = 5$. Each edge is traversed twice, once down and once up, and the root appears at both ends. A vertex with $d$ children appears $d + 1$ times, except the root, which appears one extra time at the end.

The walk has two important properties.

1. **First occurrence.** The first time a vertex appears is when the DFS enters it. Let `first[u]` be that index.
2. **LCA property.** For any two vertices $u$ and $v$, let $l = \min(first[u], first[v])$ and $r = \max(first[u], first[v])$. The vertex with minimum depth in `euler[l..r]` is the lowest common ancestor of $u$ and $v$.

Why? Between the first visit to $u$ and the first visit to $v$, the DFS must pass through their LCA. It may visit other branches, but it cannot reach $v$ without returning to the LCA. The LCA is the highest vertex on that segment, so it has the minimum depth. No vertex above the LCA appears between the two first visits, because the DFS has not returned above the LCA yet.

The property also works when one vertex is an ancestor of the other. If $u$ is an ancestor of $v$, then `first[u] < first[v]`, and the minimum-depth vertex in the interval is $u$ itself.

---

## 2. Building the walk iteratively

The recursive version is short:

```cpp
void dfs(int u, int p) {
    first[u] = euler.size();
    euler.push_back(u);
    for (int v : adj[u]) {
        if (v == p) continue;
        depth[v] = depth[u] + 1;
        dfs(v, u);
        euler.push_back(u);
    }
}
```

For a chain of $2 \cdot 10^{5}$ vertices, recursion can overflow. The iterative version stores a vertex and the index of the next neighbour. When a child returns, the parent is appended again.

```cpp
vector<int> parent(n + 1, 0), depth(n + 1, 0), first(n + 1, -1), euler;
euler.reserve(2 * n - 1);
vector<pair<int, int>> stack;

parent[1] = -1;
first[1] = 0;
euler.push_back(1);
stack.push_back(make_pair(1, 0));

while (!stack.empty()) {
    int u = stack.back().first;
    int &idx = stack.back().second;
    if (idx < (int)adj[u].size()) {
        int v = adj[u][idx++];
        if (v == parent[u]) continue;
        parent[v] = u;
        depth[v] = depth[u] + 1;
        first[v] = (int)euler.size();
        euler.push_back(v);
        stack.push_back(make_pair(v, 0));
    } else {
        stack.pop_back();
        if (!stack.empty())
            euler.push_back(stack.back().first);
    }
}
```

The walk length is exactly $2n - 1$. The `first` array is filled on entry; it is never overwritten.

---

## 3. Sparse table for range minimum

We need many range-minimum queries on the depth array of the walk. A **sparse table** precomputes the minimum for every interval whose length is a power of two.

Let `st[k][i]` be the vertex with minimum depth in the interval of length $2^k$ starting at position $i$. The base case is `st[0][i] = euler[i]`. For larger $k$:

```text
st[k][i] = the shallower of st[k-1][i] and st[k-1][i + 2^(k-1)]
```

A query on `[l, r]` uses the largest power of two that fits:

```text
k = floor(log2(r - l + 1))
answer = shallower of st[k][l] and st[k][r - 2^k + 1]
```

The two intervals overlap, but minimum is idempotent: taking the minimum twice over an overlap does not change the result. That is why sparse tables work for min, max, and gcd, but not for sum.

```cpp
int m = (int)euler.size();
vector<int> lg(m + 1, 0);
for (int i = 2; i <= m; ++i) lg[i] = lg[i / 2] + 1;

int K = lg[m] + 1;
vector<vector<int>> st(K, vector<int>(m));
for (int i = 0; i < m; ++i) st[0][i] = euler[i];
for (int k = 1; k < K; ++k) {
    int len = 1 << (k - 1);
    for (int i = 0; i + (1 << k) <= m; ++i) {
        int a = st[k - 1][i];
        int b = st[k - 1][i + len];
        st[k][i] = (depth[a] < depth[b] ? a : b);
    }
}
```

The preprocessing is $O(n \log n)$ time and memory. A query is $O(1)$.

---

## 4. Solved Problem 1 — The Family Reunion

> **Statement.** A family has $n$ members connected by $n-1$ parent–child relationships, forming a tree rooted at member $1$. At a reunion, the organiser asks $q$ questions. Each question names two members; the organiser wants the closest common ancestor of both, meaning the member farthest from the root who is an ancestor of both. Answer each question.
>
> The first line contains $n$ and $q$. Each of the next $n-1$ lines contains two members joined by a parent–child relationship. Each of the next $q$ lines contains two members $u$ and $v$. Here $1 \le n, q \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Build the Euler walk of the rooted tree and record the first occurrence of each member. The LCA of $u$ and $v$ is the minimum-depth member between their first occurrences. A sparse table over the walk answers that range-minimum query in constant time after $O(n \log n)$ preprocessing.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        scanf("%d %d", &u, &v);
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    vector<int> parent(n + 1, 0), depth(n + 1, 0), first(n + 1, -1), euler;
    euler.reserve(2 * n - 1);
    vector<pair<int, int>> stack;
    parent[1] = -1;
    first[1] = 0;
    euler.push_back(1);
    stack.push_back(make_pair(1, 0));
    while (!stack.empty()) {
        int u = stack.back().first;
        int &idx = stack.back().second;
        if (idx < (int)adj[u].size()) {
            int v = adj[u][idx++];
            if (v == parent[u]) continue;
            parent[v] = u;
            depth[v] = depth[u] + 1;
            first[v] = (int)euler.size();
            euler.push_back(v);
            stack.push_back(make_pair(v, 0));
        } else {
            stack.pop_back();
            if (!stack.empty()) euler.push_back(stack.back().first);
        }
    }

    int m = (int)euler.size();
    vector<int> lg(m + 1, 0);
    for (int i = 2; i <= m; ++i) lg[i] = lg[i / 2] + 1;
    int K = lg[m] + 1;
    vector<vector<int>> st(K, vector<int>(m));
    for (int i = 0; i < m; ++i) st[0][i] = euler[i];
    for (int k = 1; k < K; ++k) {
        int half = 1 << (k - 1);
        for (int i = 0; i + (1 << k) <= m; ++i) {
            int a = st[k - 1][i];
            int b = st[k - 1][i + half];
            st[k][i] = (depth[a] < depth[b] ? a : b);
        }
    }

    while (q--) {
        int u, v;
        scanf("%d %d", &u, &v);
        int l = first[u], r = first[v];
        if (l > r) swap(l, r);
        int k = lg[r - l + 1];
        int a = st[k][l];
        int b = st[k][r - (1 << k) + 1];
        printf("%d\n", depth[a] < depth[b] ? a : b);
    }
    return 0;
}
```

**Input**

```text
7 5
1 2
1 3
2 4
2 5
3 6
6 7
4 5
4 7
6 7
5 3
4 4
```

**Output**

```text
2
1
6
1
4
```

The LCA of $4$ and $5$ is $2$, their shared parent. The LCA of $4$ and $7$ is $1$, because their paths meet only at the root. The LCA of $6$ and $7$ is $6$, since $6$ is an ancestor of $7$. The LCA of $5$ and $3$ is $1$. A vertex is its own LCA.

**Complexity.** $O(n \log n + q)$ time and $O(n \log n)$ memory.

### The trap

Using the flattening sequence from Topic 03 instead of the Euler walk. The flattening contains each vertex once, and the minimum depth between two positions is not the LCA. The walk must contain the parent again after each child returns.

The second trap is recording `first[u]` at the wrong time. It must be the index of the **first** occurrence, before exploring any child. Overwriting it on a later occurrence destroys the LCA property.

</details>

---

## 5. Distance between two vertices

With LCA, the distance is immediate:

$$\operatorname{dist}(u,v) = depth[u] + depth[v] - 2 \cdot depth[lca(u,v)].$$

The path goes up from $u$ to the LCA and down to $v$. The two upward segments share the LCA, so the depth of the LCA is subtracted twice.

This formula is the foundation of many tree problems. If every edge has weight one, it gives the number of edges. If edges have weights, replace depth with the sum of edge weights from the root; the formula still works because the shared root-to-LCA segment cancels.

```cpp
int l = lca(u, v);
int dist = depth[u] + depth[v] - 2 * depth[l];
```

The LCA query is $O(1)$, so each distance query is $O(1)$ after preprocessing.

---

## 6. Solved Problem 2 — The Courier's Distance

> **Statement.** A courier company has $n$ depots connected by $n-1$ roads, forming a tree. Every road takes one hour. The dispatcher asks $q$ questions, each naming two depots; the answer is the number of hours on the unique route between them. Report each answer.
>
> The first line contains $n$ and $q$. Each of the next $n-1$ lines contains two depots joined by a road. Each of the next $q$ lines contains two depots $u$ and $v$. Here $1 \le n, q \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Preprocess the Euler walk and sparse table for LCA. The distance between $u$ and $v$ is `depth[u] + depth[v] - 2 * depth[lca(u, v)]`. Each query is a constant-time LCA plus a few arithmetic operations.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        scanf("%d %d", &u, &v);
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    vector<int> parent(n + 1, 0), depth(n + 1, 0), first(n + 1, -1), euler;
    euler.reserve(2 * n - 1);
    vector<pair<int, int>> stack;
    parent[1] = -1;
    first[1] = 0;
    euler.push_back(1);
    stack.push_back(make_pair(1, 0));
    while (!stack.empty()) {
        int u = stack.back().first;
        int &idx = stack.back().second;
        if (idx < (int)adj[u].size()) {
            int v = adj[u][idx++];
            if (v == parent[u]) continue;
            parent[v] = u;
            depth[v] = depth[u] + 1;
            first[v] = (int)euler.size();
            euler.push_back(v);
            stack.push_back(make_pair(v, 0));
        } else {
            stack.pop_back();
            if (!stack.empty()) euler.push_back(stack.back().first);
        }
    }

    int m = (int)euler.size();
    vector<int> lg(m + 1, 0);
    for (int i = 2; i <= m; ++i) lg[i] = lg[i / 2] + 1;
    int K = lg[m] + 1;
    vector<vector<int>> st(K, vector<int>(m));
    for (int i = 0; i < m; ++i) st[0][i] = euler[i];
    for (int k = 1; k < K; ++k) {
        int half = 1 << (k - 1);
        for (int i = 0; i + (1 << k) <= m; ++i) {
            int a = st[k - 1][i];
            int b = st[k - 1][i + half];
            st[k][i] = (depth[a] < depth[b] ? a : b);
        }
    }

    while (q--) {
        int u, v;
        scanf("%d %d", &u, &v);
        int l = first[u], r = first[v];
        if (l > r) swap(l, r);
        int k = lg[r - l + 1];
        int a = st[k][l];
        int b = st[k][r - (1 << k) + 1];
        int w = (depth[a] < depth[b] ? a : b);
        printf("%d\n", depth[u] + depth[v] - 2 * depth[w]);
    }
    return 0;
}
```

**Input**

```text
7 5
1 2
1 3
2 4
2 5
3 6
6 7
4 7
4 5
6 7
5 3
4 4
```

**Output**

```text
5
2
1
3
0
```

The route from $4$ to $7$ goes $4 \to 2 \to 1 \to 3 \to 6 \to 7$, five roads. The route from $4$ to $5$ goes through their parent $2$, two roads. The route from $6$ to $7$ is one road. The route from $5$ to $3$ goes $5 \to 2 \to 1 \to 3$, three roads. A depot to itself has distance zero.

**Complexity.** $O(n \log n + q)$ time and $O(n \log n)$ memory.

### The trap

Using the depth of $u$ or $v$ instead of the LCA in the subtraction. The shared root-to-LCA segment is counted in both depths, so it must be removed twice. Subtracting once gives a value that is too large by the LCA depth.

The second trap is overflow. For $n = 2 \cdot 10^{5}$, the distance fits in a 32-bit integer, but if edge weights are added, use `long long`.

</details>

---

## 7. Path sums with prefix sums

A path sum is another LCA application. Suppose every vertex $u$ has a value $a_u$. Let `pref[u]` be the sum of values on the root-to-$u$ path, including both endpoints. Then

$$\operatorname{pathSum}(u,v) = pref[u] + pref[v] - 2 \cdot pref[lca(u,v)] + a_{lca(u,v)}.$$

The root-to-LCA segment is counted in both prefixes, so it is subtracted twice. But the LCA itself is part of the path and should be counted once, so we add its value back.

For edge values instead of vertex values, define `pref[u]` as the sum of edge values from the root to $u$. Then the path sum is `pref[u] + pref[v] - 2 * pref[lca]`, with no add-back, because the LCA has no edge above it on the path.

```cpp
long long pathSum(int u, int v) {
    int w = lca(u, v);
    return pref[u] + pref[v] - 2 * pref[w] + value[w];
}
```

This is the standard inclusion–exclusion pattern on trees. It appears for sums, XOR, counts, and any associative operation with an inverse.

---

## 8. Solved Problem 3 — The Tribute Route

> **Statement.** A kingdom has $n$ cities connected by $n-1$ roads, forming a tree. City $i$ collects a tribute value. The royal treasurer asks $q$ questions, each naming two cities; the answer is the total tribute on the unique route between them, including both cities. Report each answer.
>
> The first line contains $n$ and $q$. The second line contains $n$ integers, the tribute value of each city. Each of the next $n-1$ lines contains two cities joined by a road. Each of the next $q$ lines contains two cities $u$ and $v$. Here $1 \le n, q \le 2 \cdot 10^{5}$ and $0 \le value_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Root the kingdom at city $1$ and compute a prefix sum of tribute values from the root to every city. For a query $u,v$, the route consists of the root-to-$u$ and root-to-$v$ prefixes, with the root-to-LCA segment counted twice. Subtract it twice and add the LCA's own value back once. The LCA comes from the Euler walk and sparse table.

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

    vector<int> parent(n + 1, 0), depth(n + 1, 0), first(n + 1, -1), euler;
    vector<long long> pref(n + 1, 0);
    euler.reserve(2 * n - 1);
    vector<pair<int, int>> stack;
    parent[1] = -1;
    first[1] = 0;
    pref[1] = value[1];
    euler.push_back(1);
    stack.push_back(make_pair(1, 0));
    while (!stack.empty()) {
        int u = stack.back().first;
        int &idx = stack.back().second;
        if (idx < (int)adj[u].size()) {
            int v = adj[u][idx++];
            if (v == parent[u]) continue;
            parent[v] = u;
            depth[v] = depth[u] + 1;
            pref[v] = pref[u] + value[v];
            first[v] = (int)euler.size();
            euler.push_back(v);
            stack.push_back(make_pair(v, 0));
        } else {
            stack.pop_back();
            if (!stack.empty()) euler.push_back(stack.back().first);
        }
    }

    int m = (int)euler.size();
    vector<int> lg(m + 1, 0);
    for (int i = 2; i <= m; ++i) lg[i] = lg[i / 2] + 1;
    int K = lg[m] + 1;
    vector<vector<int>> st(K, vector<int>(m));
    for (int i = 0; i < m; ++i) st[0][i] = euler[i];
    for (int k = 1; k < K; ++k) {
        int half = 1 << (k - 1);
        for (int i = 0; i + (1 << k) <= m; ++i) {
            int a = st[k - 1][i];
            int b = st[k - 1][i + half];
            st[k][i] = (depth[a] < depth[b] ? a : b);
        }
    }

    while (q--) {
        int u, v;
        scanf("%d %d", &u, &v);
        int l = first[u], r = first[v];
        if (l > r) swap(l, r);
        int k = lg[r - l + 1];
        int a = st[k][l];
        int b = st[k][r - (1 << k) + 1];
        int w = (depth[a] < depth[b] ? a : b);
        long long answer = pref[u] + pref[v] - 2LL * pref[w] + value[w];
        printf("%lld\n", answer);
    }
    return 0;
}
```

**Input**

```text
7 5
5 2 3 4 1 6 7
1 2
1 3
2 4
2 5
3 6
6 7
4 7
4 5
6 7
5 3
4 4
```

**Output**

```text
27
7
13
11
4
```

The route $4 \to 7$ carries $4+2+5+3+6+7=27$. The route $4 \to 5$ carries $4+2+1=7$. The route $6 \to 7$ carries $6+7=13$. The route $5 \to 3$ carries $1+2+5+3=11$. A city to itself carries its own value.

**Complexity.** $O(n \log n + q)$ time and $O(n \log n)$ memory.

### The trap

Forgetting to add the LCA's value back. The two prefix sums count the LCA twice; subtracting `2 * pref[lca]` removes both copies. The LCA is on the path, so one copy must be restored.

The second trap is using vertex values with the edge-path formula. The edge formula has no add-back because edges are counted by the child endpoint; vertex values need the extra term.

</details>

---

## 9. LCA of a set

The LCA of a set of vertices is the deepest vertex that is an ancestor of every vertex in the set. It can be computed by folding the pairwise LCA:

```text
lca(a, b, c, d) = lca(lca(lca(a, b), c), d)
```

The fold is associative because the set of common ancestors of a set is the intersection of the ancestor sets, and intersection is associative. The order of the vertices does not matter.

```cpp
int all = nodes[0];
for (int i = 1; i < k; ++i)
    all = lca(all, nodes[i]);
```

This is $O(k)$ LCA calls. For a single query with $k$ vertices, that is $O(k)$. If there are many queries, preprocess the LCA once and each fold is linear in the set size.

There is also an $O(1)$-per-query method after sorting by `tin`, but the fold is simpler and fast enough for most problems. The fold also works when the set has one vertex: the LCA is that vertex.

---

## 10. Solved Problem 4 — The Grand Assembly

> **Statement.** A kingdom has $n$ cities connected by $n-1$ roads, forming a tree rooted at city $1$. A council meeting is attended by a set of cities. The meeting place must be the closest common ancestor of all attending cities, so that every attendee can travel downward from it. Answer $q$ queries, each giving a set of cities; report the closest common ancestor of the set.
>
> The first line contains $n$ and $q$. Each of the next $n-1$ lines contains two cities joined by a road. Each of the next $q$ lines starts with $k$, the number of attending cities, followed by $k$ distinct cities. The total number of cities across all queries is at most $2 \cdot 10^{5}$. Here $1 \le n, q \le 2 \cdot 10^{5}$ and $1 \le k \le n$.

<details>
<summary>Solution</summary>

### Why this approach

Preprocess LCA with the Euler walk and sparse table. For each query, start with the first city and repeatedly replace the current answer with the LCA of the answer and the next city. The fold is associative, so the final value is the LCA of the whole set. The total work is proportional to the total number of cities in all queries.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        scanf("%d %d", &u, &v);
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    vector<int> parent(n + 1, 0), depth(n + 1, 0), first(n + 1, -1), euler;
    euler.reserve(2 * n - 1);
    vector<pair<int, int>> stack;
    parent[1] = -1;
    first[1] = 0;
    euler.push_back(1);
    stack.push_back(make_pair(1, 0));
    while (!stack.empty()) {
        int u = stack.back().first;
        int &idx = stack.back().second;
        if (idx < (int)adj[u].size()) {
            int v = adj[u][idx++];
            if (v == parent[u]) continue;
            parent[v] = u;
            depth[v] = depth[u] + 1;
            first[v] = (int)euler.size();
            euler.push_back(v);
            stack.push_back(make_pair(v, 0));
        } else {
            stack.pop_back();
            if (!stack.empty()) euler.push_back(stack.back().first);
        }
    }

    int m = (int)euler.size();
    vector<int> lg(m + 1, 0);
    for (int i = 2; i <= m; ++i) lg[i] = lg[i / 2] + 1;
    int K = lg[m] + 1;
    vector<vector<int>> st(K, vector<int>(m));
    for (int i = 0; i < m; ++i) st[0][i] = euler[i];
    for (int k = 1; k < K; ++k) {
        int half = 1 << (k - 1);
        for (int i = 0; i + (1 << k) <= m; ++i) {
            int a = st[k - 1][i];
            int b = st[k - 1][i + half];
            st[k][i] = (depth[a] < depth[b] ? a : b);
        }
    }

    auto lca = [&](int u, int v) {
        int l = first[u], r = first[v];
        if (l > r) swap(l, r);
        int k = lg[r - l + 1];
        int a = st[k][l];
        int b = st[k][r - (1 << k) + 1];
        return depth[a] < depth[b] ? a : b;
    };

    while (q--) {
        int k;
        scanf("%d", &k);
        int all;
        scanf("%d", &all);
        for (int i = 1; i < k; ++i) {
            int x;
            scanf("%d", &x);
            all = lca(all, x);
        }
        printf("%d\n", all);
    }
    return 0;
}
```

**Input**

```text
7 5
1 2
1 3
2 4
2 5
3 6
6 7
3 4 5 7
2 6 7
3 4 5 7
5 1 2 3 4 5
2 4 5
```

**Output**

```text
1
6
1
1
2
```

The cities $4,5,7$ meet at $1$: $4$ and $5$ meet at $2$, but $7$ is under $3$, so the common ancestor moves up to $1$. The cities $6,7$ meet at $6$. The set $4,5,7$ again gives $1$. Any set containing city $1$ has LCA $1$. The cities $4,5$ meet at $2$.

**Complexity.** $O(n \log n + S)$ time and $O(n \log n)$ memory, where $S$ is the total number of cities in all queries.

### The trap

Taking the LCA of only the first two cities. The common ancestor of a set can move upward as more cities are added. The fold must process every city.

The second trap is using a non-associative operation. LCA is associative on sets, but the intermediate value must be an ancestor of all cities processed so far. Folding in any order preserves that property.

</details>

---

## 11. The median of three vertices

Given three vertices $a,b,c$, a **median** is a vertex $m$ that minimises

$$\operatorname{dist}(m,a) + \operatorname{dist}(m,b) + \operatorname{dist}(m,c).$$

On a tree, the median is unique (up to the case where all three are equal) and is the deepest of the three pairwise LCAs:

$$m = \text{deepest of } \{lca(a,b), lca(b,c), lca(a,c)\}.$$

The minimum total distance is half the sum of the three pairwise distances:

$$\operatorname{dist}(m,a) + \operatorname{dist}(m,b) + \operatorname{dist}(m,c) = \frac{d(a,b)+d(b,c)+d(c,a)}{2}.$$

Why? The three paths form a tripod. The median is the centre of the tripod, and the three pairwise distances are the sums of the three legs taken two at a time. Adding them counts each leg twice.

This is a useful formula for meeting-point problems with three agents, and it generalises the two-agent meeting point from the BFS topic.

---

## 12. Solved Problem 5 — The Council of Three

> **Statement.** A kingdom has $n$ cities connected by $n-1$ roads, forming a tree. Three messengers start at cities $a,b,c$. They want to meet at one city. The cost of the meeting is the sum of the three travel distances. Find a city that minimises the cost, and report the minimum cost. If several cities achieve the minimum, report the smallest-numbered one.
>
> The first line contains $n$ and $q$. Each of the next $n-1$ lines contains two cities joined by a road. Each of the next $q$ lines contains three cities $a,b,c$. Here $1 \le n,q \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Preprocess LCA. For each triple, compute the three pairwise LCAs and choose the deepest one as the median. The minimum total distance is half the sum of the three pairwise distances. If two candidates have the same depth, they are the same vertex in a tree, so any tie-break is safe; the code picks the first with strictly greater depth and then the smallest index.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        scanf("%d %d", &u, &v);
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    vector<int> parent(n + 1, 0), depth(n + 1, 0), first(n + 1, -1), euler;
    euler.reserve(2 * n - 1);
    vector<pair<int, int>> stack;
    parent[1] = -1;
    first[1] = 0;
    euler.push_back(1);
    stack.push_back(make_pair(1, 0));
    while (!stack.empty()) {
        int u = stack.back().first;
        int &idx = stack.back().second;
        if (idx < (int)adj[u].size()) {
            int v = adj[u][idx++];
            if (v == parent[u]) continue;
            parent[v] = u;
            depth[v] = depth[u] + 1;
            first[v] = (int)euler.size();
            euler.push_back(v);
            stack.push_back(make_pair(v, 0));
        } else {
            stack.pop_back();
            if (!stack.empty()) euler.push_back(stack.back().first);
        }
    }

    int m = (int)euler.size();
    vector<int> lg(m + 1, 0);
    for (int i = 2; i <= m; ++i) lg[i] = lg[i / 2] + 1;
    int K = lg[m] + 1;
    vector<vector<int>> st(K, vector<int>(m));
    for (int i = 0; i < m; ++i) st[0][i] = euler[i];
    for (int k = 1; k < K; ++k) {
        int half = 1 << (k - 1);
        for (int i = 0; i + (1 << k) <= m; ++i) {
            int a = st[k - 1][i];
            int b = st[k - 1][i + half];
            st[k][i] = (depth[a] < depth[b] ? a : b);
        }
    }

    auto lca = [&](int u, int v) {
        int l = first[u], r = first[v];
        if (l > r) swap(l, r);
        int k = lg[r - l + 1];
        int a = st[k][l];
        int b = st[k][r - (1 << k) + 1];
        return depth[a] < depth[b] ? a : b;
    };
    auto dist = [&](int u, int v) {
        int w = lca(u, v);
        return depth[u] + depth[v] - 2 * depth[w];
    };

    while (q--) {
        int a, b, c;
        scanf("%d %d %d", &a, &b, &c);
        int ab = lca(a, b);
        int bc = lca(b, c);
        int ac = lca(a, c);
        int med = ab;
        if (depth[bc] > depth[med]) med = bc;
        if (depth[ac] > depth[med]) med = ac;
        long long total = dist(a, b) + dist(b, c) + dist(c, a);
        printf("%d %lld\n", med, total / 2);
    }
    return 0;
}
```

**Input**

```text
7 4
1 2
1 3
2 4
2 5
3 6
6 7
4 5 7
6 7 3
4 7 5
4 4 4
```

**Output**

```text
2 6
6 2
2 6
4 0
```

For $4,5,7$, the pairwise LCAs are $lca(4,5)=2$, $lca(5,7)=1$, and $lca(4,7)=1$. The deepest is $2$. The distances are $d(4,5)=2$, $d(5,7)=5$, and $d(4,7)=5$, summing to $12$, so the minimum cost is $6$. For $6,7,3$, the median is $6$ and the cost is $2$. For $4,4,4$, the median is $4$ and the cost is $0$.

**Complexity.** $O(n \log n + q)$ time and $O(n \log n)$ memory.

### The trap

Choosing the shallowest pairwise LCA. The median is the deepest one, because it is the centre of the tripod, not the root. Choosing the root gives a larger total distance.

The second trap is integer division when the sum of pairwise distances is odd. On a tree, the sum of the three pairwise distances is always even for three vertices, because each of the three legs of the tripod is counted twice. If you get an odd sum, you have computed a distance incorrectly.

</details>

---

## 13. Complexity and alternatives

| Method | Preprocessing | Query | Memory | Notes |
|---|---|---|---|---|
| Euler walk + sparse table | $O(n \log n)$ | $O(1)$ | $O(n \log n)$ | best for many LCA queries |
| Binary lifting | $O(n \log n)$ | $O(\log n)$ | $O(n \log n)$ | supports $k$-th ancestor |
| Heavy-light decomposition | $O(n)$ | $O(\log n)$ | $O(n)$ | supports path queries |
| Tarjan offline | $O(n + q\alpha(n))$ | offline | $O(n+q)$ | all queries known in advance |

The Euler + sparse table method is the fastest per query but uses the most memory. For $n = 2 \cdot 10^{5}$, the walk has about $4 \cdot 10^{5}$ entries, and the sparse table has about $4 \cdot 10^{5} \cdot 19$ integers, roughly $7.6 \cdot 10^{6}$ integers. At four bytes each, that is about $30$ MB, which is usually acceptable. If memory is tight, binary lifting uses less and is fast enough for most problems.

The Euler walk is also useful for offline algorithms and for proving properties. The sparse table is not the only range-minimum structure; a segment tree works too, with $O(\log n)$ queries and $O(n)$ memory.

---

## 14. Unsolved problems

Five problems: two LCA queries, one path aggregate, one set query, and one that combines LCA with counting.

### 14.1 The Ancestor Check

> A rooted tree has $n$ vertices. Answer $q$ queries, each asking whether vertex $u$ is an ancestor of vertex $v$. Here $1 \le n, q \le 2 \cdot 10^{5}$.

### 14.2 The Path Maximum

> A tree has $n$ vertices, each with a value. Answer $q$ queries, each asking for the maximum value on the path between $u$ and $v$. Here $1 \le n, q \le 2 \cdot 10^{5}$.

### 14.3 The Three Messengers

> A tree has $n$ vertices. Three messengers start at $a,b,c$ and want to meet at one vertex. Find a meeting vertex that minimises the sum of their distances, and report the minimum sum. Here $1 \le n, q \le 2 \cdot 10^{5}$.

### 14.4 The Common Hall

> A rooted tree has $n$ vertices. Answer $q$ queries, each giving a set of $k$ vertices; report the closest common ancestor of the set. The total size of all sets is at most $2 \cdot 10^{5}$. Here $1 \le n, q \le 2 \cdot 10^{5}$.

### 14.5 The Path Counter

> A tree has $n$ vertices. Answer $q$ queries, each asking how many vertices on the path between $u$ and $v$ have a value at least $x$. Here $1 \le n, q \le 2 \cdot 10^{5}$.

Problem 14.1 is an ancestor check; `tin`/`tout` from Topic 03 answers it in $O(1)$ without LCA. Problem 14.2 needs binary lifting or heavy-light decomposition, because the maximum is not invertible like a sum. Problem 14.3 is the three-messenger median from §11. Problem 14.4 is the set fold from §9. Problem 14.5 is a path query with a threshold; it needs a persistent segment tree or an offline sweep, and is a preview of the range-query chapter.

---

## Key Takeaways

1. The Euler walk records a vertex on entry and after every child return; its length is $2n-1$.
2. The LCA of $u$ and $v$ is the minimum-depth vertex between their first occurrences in the walk.
3. A sparse table answers range-minimum queries in $O(1)$ after $O(n \log n)$ preprocessing.
4. Distance is `depth[u] + depth[v] - 2 * depth[lca]`.
5. Vertex path sum is `pref[u] + pref[v] - 2 * pref[lca] + value[lca]`.
6. Edge path sum is `pref[u] + pref[v] - 2 * pref[lca]`, with no add-back.
7. The LCA of a set is the fold of pairwise LCAs.
8. The median of three vertices is the deepest of their three pairwise LCAs.
9. The total distance to the median is half the sum of the three pairwise distances.
10. The Euler walk is not the same as the flattening from Topic 03; using the wrong one breaks LCA.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| LCA is a child of the answer | flattening used instead of Euler walk | record parent after each return |
| LCA is wrong for ancestor pairs | `first` overwritten | store only the first occurrence |
| sparse table out of range | interval length not power of two | use `lg[len]` and the two overlapping blocks |
| distance too large | LCA depth not subtracted twice | subtract `2 * depth[lca]` |
| path sum misses LCA | add-back omitted | add `value[lca]` for vertex values |
| path sum counts LCA twice | add-back applied to edge values | edge formula has no add-back |
| set LCA wrong | only first two vertices folded | fold all vertices |
| median is the root | shallowest LCA chosen | choose the deepest pairwise LCA |
| odd total distance | distance formula wrong | sum of three pairwise distances must be even |
| memory limit exceeded | sparse table too large | use binary lifting or a segment tree |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Family Reunion | LCA queries | §4 |
| 2 | The Courier's Distance | distance via LCA | §6 |
| 3 | The Tribute Route | path sum via prefix sums and LCA | §8 |
| 4 | The Grand Assembly | LCA of a set | §10 |
| 5 | The Council of Three | median of three vertices | §12 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Ancestor Check | $n,q \le 2 \cdot 10^{5}$ | `tin`/`tout` ancestor test |
| 2 | The Path Maximum | $n,q \le 2 \cdot 10^{5}$ | binary lifting or HLD |
| 3 | The Three Messengers | $n,q \le 2 \cdot 10^{5}$ | three-node median |
| 4 | The Common Hall | total set size $2 \cdot 10^{5}$ | LCA fold |
| 5 | The Path Counter | $n,q \le 2 \cdot 10^{5}$ | persistent segment tree or offline sweep |

---

## Next Up

Chapter 6 continues with optimisation of unimodal functions, hashing, hash maps, and meet-in-the-middle. The tree material is complete: Topics 01–04 give you subtree DP, rerooting, Euler flattening, and LCA. Those four tools cover a large fraction of tree problems, and they reappear in the range-query and advanced-graph chapters.
