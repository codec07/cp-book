# Topic 06 — Advanced Trees — Part 1 (Quick Recap & Binary Jumping)

A rooted tree gives every vertex a parent and a depth. The parent pointers alone can walk upward, but one edge at a time is too slow for $2 \cdot 10^5$ queries. **Binary jumping** stores the $2^k$-th ancestor of every vertex. Then any ancestor is reachable in $O(\log n)$ jumps, and the lowest common ancestor of two vertices is found by lifting the deeper vertex and then lifting both together.

This topic is the foundation for the rest of the advanced-tree batch. Heavy-light decomposition, centroid decomposition, virtual trees, and Kruskal reconstruction trees all use the same preprocessing ideas: an iterative traversal, a depth array, and a table of powers of two.

> **Prerequisites:** adjacency lists, iterative DFS/BFS, and the LCA idea from Chapter 6.
>
> **You will be able to:** build parent/depth arrays without recursion, answer k-th ancestor and LCA queries, compute path distances, aggregate an edge value along a path, and locate the k-th vertex on a path.

---

## 1. Rooting a tree without recursion

A chain of $2 \cdot 10^5$ vertices is a standard test. Recursive DFS can overflow the stack before the algorithm runs. Use an explicit order:

```cpp
vector<int> order;
order.push_back(1);
depth[1] = 0;
up[0][1] = 0;

for (int i = 0; i < (int)order.size(); ++i) {
    int v = order[i];
    for (int to : g[v]) {
        if (to == up[0][v]) continue;
        up[0][to] = v;
        depth[to] = depth[v] + 1;
        order.push_back(to);
    }
}
```

Because the input is a tree, skipping the parent is enough to avoid revisiting. The order is a BFS-like preorder, not necessarily the DFS preorder, but every parent appears before its children.

After the order is built, fill the jump table:

```cpp
for (int k = 1; k < LOG; ++k)
    for (int v = 1; v <= n; ++v)
        up[k][v] = up[k - 1][up[k - 1][v]];
```

`up[k][v]` is the ancestor $2^k$ edges above $v$, or `0` if it does not exist. The table costs $O(n \log n)$ memory and answers one jump in $O(\log n)$.

---

## 2. Solved Problem 1 — The K-th Ancestor

> **Statement.** A rooted tree has $n$ vertices, rooted at $1$. Answer $q$ queries: given a vertex $v$ and an integer $k$, print the ancestor $k$ edges above $v$, or `-1` if it does not exist.
>
> **Input.** The first line contains $n$ and $q$. The next $n-1$ lines contain undirected edges. Each of the next $q$ lines contains $v$ and $k$.
>
> **Output.** For each query, print the ancestor or `-1`.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $0 \le k \le n$.

<details>
<summary>Solution</summary>

### Why this approach

Write $k$ in binary. For every set bit $b$, jump $2^b$ edges using `up[b][v]`. If the vertex becomes `0`, the ancestor does not exist.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<vector<int>> g(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    int LOG = 1;
    while ((1 << LOG) <= n) ++LOG;
    vector<vector<int>> up(LOG, vector<int>(n + 1, 0));
    vector<int> depth(n + 1, 0), order;
    order.reserve(n);
    order.push_back(1);
    for (int i = 0; i < (int)order.size(); ++i) {
        int v = order[i];
        for (int to : g[v]) {
            if (to == up[0][v]) continue;
            up[0][to] = v;
            depth[to] = depth[v] + 1;
            order.push_back(to);
        }
    }
    for (int k = 1; k < LOG; ++k)
        for (int v = 1; v <= n; ++v)
            up[k][v] = up[k - 1][up[k - 1][v]];

    auto kthAncestor = [&](int v, int k) {
        for (int b = 0; b < LOG; ++b) {
            if (k & (1 << b)) {
                v = up[b][v];
                if (v == 0) return -1;
            }
        }
        return v;
    };

    while (q--) {
        int v, k;
        cin >> v >> k;
        cout << kthAncestor(v, k) << '\n';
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
3 7
4 1
4 2
4 3
5 1
6 2
```

**Output**

```text
2
1
-1
2
1
```

Vertex $4$ is two edges below the root. Its first ancestor is $2$, its second is $1$, and its third does not exist. Vertex $5$'s first ancestor is $2$, and vertex $6$'s second ancestor is $1$.

**Complexity.** $O((n+q)\log n)$ time and $O(n \log n)$ memory.

### The trap

Using a recursive DFS. The jump table does not need recursion, and neither does the rooting traversal.

The second trap is forgetting that `up[k][0] = 0`. The zero vertex acts as a sentinel, so a jump past the root naturally becomes `0`.

</details>

---

## 3. Solved Problem 2 — The Lowest Common Ancestor

> **Statement.** A rooted tree has $n$ vertices, rooted at $1$. Answer $q$ queries: given $u$ and $v$, print their lowest common ancestor.
>
> **Input.** The first line contains $n$ and $q$. The next $n-1$ lines contain undirected edges. Each of the next $q$ lines contains $u$ and $v$.
>
> **Output.** For each query, print the LCA.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$.

<details>
<summary>Solution</summary>

### Why this approach

First lift the deeper vertex to the same depth. If the vertices are now equal, that is the LCA. Otherwise, lift both from the largest power down while their ancestors differ. The next parent is the LCA.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<vector<int>> g(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    int LOG = 1;
    while ((1 << LOG) <= n) ++LOG;
    vector<vector<int>> up(LOG, vector<int>(n + 1, 0));
    vector<int> depth(n + 1, 0), order;
    order.reserve(n);
    order.push_back(1);
    for (int i = 0; i < (int)order.size(); ++i) {
        int v = order[i];
        for (int to : g[v]) {
            if (to == up[0][v]) continue;
            up[0][to] = v;
            depth[to] = depth[v] + 1;
            order.push_back(to);
        }
    }
    for (int k = 1; k < LOG; ++k)
        for (int v = 1; v <= n; ++v)
            up[k][v] = up[k - 1][up[k - 1][v]];

    auto lca = [&](int u, int v) {
        if (depth[u] < depth[v]) swap(u, v);
        int diff = depth[u] - depth[v];
        for (int b = 0; b < LOG; ++b)
            if (diff & (1 << b)) u = up[b][u];
        if (u == v) return u;
        for (int b = LOG - 1; b >= 0; --b) {
            if (up[b][u] != up[b][v]) {
                u = up[b][u];
                v = up[b][v];
            }
        }
        return up[0][u];
    };

    while (q--) {
        int u, v;
        cin >> u >> v;
        cout << lca(u, v) << '\n';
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
3 7
4 5
4 6
6 7
2 2
5 7
```

**Output**

```text
2
1
3
2
1
```

The LCA of $4$ and $5$ is $2$. The LCA of $4$ and $6$ is $1$. The LCA of $6$ and $7$ is $3$. A vertex is its own LCA.

**Complexity.** $O((n+q)\log n)$ time and $O(n \log n)$ memory.

### The trap

Lifting both vertices together without first equalising depth. The deeper vertex must be lifted first, or the two pointers do not represent the same level.

The second trap is returning `u` after the descending loop. The loop stops when the parents are equal, so the answer is `up[0][u]`, not `u`.

</details>

---

## 4. Solved Problem 3 — The Distance Ledger

> **Statement.** A tree has $n$ vertices. Answer $q$ queries: given $u$ and $v$, print the number of edges on the path between them.
>
> **Input.** The first line contains $n$ and $q$. The next $n-1$ lines contain undirected edges. Each of the next $q$ lines contains $u$ and $v$.
>
> **Output.** For each query, print the distance.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$.

<details>
<summary>Solution</summary>

### Why this approach

The path from $u$ to $v$ goes up to the LCA and then down. Its length is

$$\text{dist}(u,v)=\text{depth}[u]+\text{depth}[v]-2\text{depth}[\text{lca}(u,v)].$$

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<vector<int>> g(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    int LOG = 1;
    while ((1 << LOG) <= n) ++LOG;
    vector<vector<int>> up(LOG, vector<int>(n + 1, 0));
    vector<int> depth(n + 1, 0), order;
    order.reserve(n);
    order.push_back(1);
    for (int i = 0; i < (int)order.size(); ++i) {
        int v = order[i];
        for (int to : g[v]) {
            if (to == up[0][v]) continue;
            up[0][to] = v;
            depth[to] = depth[v] + 1;
            order.push_back(to);
        }
    }
    for (int k = 1; k < LOG; ++k)
        for (int v = 1; v <= n; ++v)
            up[k][v] = up[k - 1][up[k - 1][v]];

    auto lca = [&](int u, int v) {
        if (depth[u] < depth[v]) swap(u, v);
        int diff = depth[u] - depth[v];
        for (int b = 0; b < LOG; ++b)
            if (diff & (1 << b)) u = up[b][u];
        if (u == v) return u;
        for (int b = LOG - 1; b >= 0; --b) {
            if (up[b][u] != up[b][v]) {
                u = up[b][u];
                v = up[b][v];
            }
        }
        return up[0][u];
    };

    while (q--) {
        int u, v;
        cin >> u >> v;
        int w = lca(u, v);
        cout << depth[u] + depth[v] - 2 * depth[w] << '\n';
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
3 7
4 6
4 5
6 7
2 2
5 7
```

**Output**

```text
4
2
2
0
4
```

The path $4 \to 2 \to 1 \to 3 \to 6$ has four edges. The path $4 \to 2 \to 5$ has two. A vertex is distance zero from itself.

**Complexity.** $O((n+q)\log n)$ time and $O(n \log n)$ memory.

### The trap

Using `depth[u] + depth[v] - depth[lca]` and forgetting the factor of two. The LCA depth is subtracted twice because it is counted in both root paths.

The second trap is an `int` overflow when distances or weighted sums are large. For edge counts, `int` is enough; for weights, use `long long`.

</details>

---

## 5. Solved Problem 4 — The Heaviest Edge

> **Statement.** A weighted tree has $n$ vertices. Answer $q$ queries: given $u$ and $v$, print the maximum edge weight on the path between them.
>
> **Input.** The first line contains $n$ and $q$. The next $n-1$ lines contain $u,v,w$. Each of the next $q$ lines contains $u$ and $v$.
>
> **Output.** For each query, print the maximum edge weight on the path.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $0 \le w \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Store a second jump table: `mx[k][v]` is the maximum edge weight on the $2^k$-edge path from $v$ upward. The merge is

$$\text{mx}[k][v]=\max(\text{mx}[k-1][v],\text{mx}[k-1][\text{up}[k-1][v]]).$$

During LCA lifting, accumulate the maximum from every jump.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Edge {
    int to;
    long long w;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<vector<Edge>> g(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        long long w;
        cin >> u >> v >> w;
        g[u].push_back(Edge{v, w});
        g[v].push_back(Edge{u, w});
    }

    int LOG = 1;
    while ((1 << LOG) <= n) ++LOG;
    vector<vector<int>> up(LOG, vector<int>(n + 1, 0));
    vector<vector<long long>> mx(LOG, vector<long long>(n + 1, 0));
    vector<int> depth(n + 1, 0), order;
    order.reserve(n);
    order.push_back(1);
    for (int i = 0; i < (int)order.size(); ++i) {
        int v = order[i];
        for (const Edge& e : g[v]) {
            if (e.to == up[0][v]) continue;
            up[0][e.to] = v;
            mx[0][e.to] = e.w;
            depth[e.to] = depth[v] + 1;
            order.push_back(e.to);
        }
    }
    for (int k = 1; k < LOG; ++k) {
        for (int v = 1; v <= n; ++v) {
            int mid = up[k - 1][v];
            up[k][v] = up[k - 1][mid];
            mx[k][v] = max(mx[k - 1][v], mx[k - 1][mid]);
        }
    }

    auto pathMax = [&](int u, int v) {
        long long answer = 0;
        if (depth[u] < depth[v]) swap(u, v);
        int diff = depth[u] - depth[v];
        for (int b = 0; b < LOG; ++b) {
            if (diff & (1 << b)) {
                answer = max(answer, mx[b][u]);
                u = up[b][u];
            }
        }
        if (u == v) return answer;
        for (int b = LOG - 1; b >= 0; --b) {
            if (up[b][u] != up[b][v]) {
                answer = max(answer, mx[b][u]);
                answer = max(answer, mx[b][v]);
                u = up[b][u];
                v = up[b][v];
            }
        }
        answer = max(answer, mx[0][u]);
        answer = max(answer, mx[0][v]);
        return answer;
    };

    while (q--) {
        int u, v;
        cin >> u >> v;
        cout << pathMax(u, v) << '\n';
    }
    return 0;
}
```

**Input**

```text
7 5
1 2 5
1 3 2
2 4 7
2 5 3
3 6 4
3 7 9
4 5
4 6
5 7
2 4
1 1
```

**Output**

```text
7
7
9
7
0
```

The path $5 \to 2 \to 1 \to 3 \to 7$ has weights $3,5,2,9$, so its maximum is $9$. A path from a vertex to itself has no edges, so the maximum is $0$.

**Complexity.** $O((n+q)\log n)$ time and $O(n \log n)$ memory.

### The trap

Updating only `up` and forgetting `mx` in the LCA loop. Every jump must contribute its stored maximum to the answer.

The second trap is a vertex-to-itself query. If the path has no edges, the maximum is `0` only if edge weights are non-negative, as the constraints guarantee.

</details>

---

## 6. Solved Problem 5 — The K-th Vertex on a Path

> **Statement.** A tree has $n$ vertices. Answer $q$ queries: given $u,v,k$, print the $k$-th vertex on the path from $u$ to $v$, counting $u$ as the first vertex.
>
> **Input.** The first line contains $n$ and $q$. The next $n-1$ lines contain undirected edges. Each of the next $q$ lines contains $u,v,k$.
>
> **Output.** For each query, print the vertex.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $1 \le k \le \text{dist}(u,v)+1$.

<details>
<summary>Solution</summary>

### Why this approach

Let $w=\text{lca}(u,v)$, and let $a=\text{depth}[u]-\text{depth}[w]$, $b=\text{depth}[v]-\text{depth}[w]$. The path has $a+b+1$ vertices. If $k \le a+1$, the answer is the $(k-1)$-th ancestor of $u$. Otherwise, it is on the $v$ side; the required vertex is the $(a+b+1-k)$-th ancestor of $v$.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<vector<int>> g(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    int LOG = 1;
    while ((1 << LOG) <= n) ++LOG;
    vector<vector<int>> up(LOG, vector<int>(n + 1, 0));
    vector<int> depth(n + 1, 0), order;
    order.reserve(n);
    order.push_back(1);
    for (int i = 0; i < (int)order.size(); ++i) {
        int v = order[i];
        for (int to : g[v]) {
            if (to == up[0][v]) continue;
            up[0][to] = v;
            depth[to] = depth[v] + 1;
            order.push_back(to);
        }
    }
    for (int k = 1; k < LOG; ++k)
        for (int v = 1; v <= n; ++v)
            up[k][v] = up[k - 1][up[k - 1][v]];

    auto kthAncestor = [&](int v, int k) {
        for (int b = 0; b < LOG; ++b)
            if (k & (1 << b)) v = up[b][v];
        return v;
    };
    auto lca = [&](int u, int v) {
        if (depth[u] < depth[v]) swap(u, v);
        int diff = depth[u] - depth[v];
        for (int b = 0; b < LOG; ++b)
            if (diff & (1 << b)) u = up[b][u];
        if (u == v) return u;
        for (int b = LOG - 1; b >= 0; --b) {
            if (up[b][u] != up[b][v]) {
                u = up[b][u];
                v = up[b][v];
            }
        }
        return up[0][u];
    };

    while (q--) {
        int u, v, k;
        cin >> u >> v >> k;
        int w = lca(u, v);
        int left = depth[u] - depth[w];
        int right = depth[v] - depth[w];
        if (k <= left + 1) {
            cout << kthAncestor(u, k - 1) << '\n';
        } else {
            int fromV = left + right + 1 - k;
            cout << kthAncestor(v, fromV) << '\n';
        }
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
3 7
4 6 1
4 6 3
4 6 5
5 7 3
2 4 2
```

**Output**

```text
4
1
6
1
4
```

The path $4 \to 2 \to 1 \to 3 \to 6$ has vertices $4,2,1,3,6$. The third is $1$ and the fifth is $6$. The path $5 \to 2 \to 1 \to 3 \to 7$ has third vertex $1$.

**Complexity.** $O((n+q)\log n)$ time and $O(n \log n)$ memory.

### The trap

Using `k` instead of `k-1` for the ancestor jump. The first vertex is the vertex itself, so zero edges are moved for $k=1$.

The second trap is choosing the wrong side. When $k$ is past the LCA, the answer is measured from the $v$ side and the remaining distance is `left + right + 1 - k`.

</details>

---

## 7. Unsolved problems

Five problems: two ancestor tasks, two path aggregates, and one path reconstruction.

### 7.1 The Count of Ancestors

> For each vertex, count its ancestors. A vertex is not its own ancestor. Here $1 \le n \le 2 \cdot 10^5$.

### 7.2 The Ancestor at a Given Depth

> Answer $q$ queries: given $v$ and a target depth $d \le \text{depth}[v]$, print the ancestor of $v$ at depth $d$. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.3 The Lightest Edge

> A weighted tree supports path queries for the minimum edge weight. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.4 The Path Gcd

> Each edge has a positive integer weight. Answer path queries for the gcd of all edge weights on the path. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.5 The Path Without the LCA

> Given $u$ and $v$, print the sequence of vertices on the path from $u$ to $v$, excluding both endpoints. The total printed length over all queries is at most $2 \cdot 10^5$. Here $1 \le n,q \le 2 \cdot 10^5$.

Problem 7.4 needs a merge that is associative but not invertible in the usual arithmetic sense. Problem 7.5 needs the k-th-vertex primitive repeatedly, not a single jump.

---

## Key Takeaways

1. Root a tree iteratively with an explicit order.
2. `up[0][v]` is the parent; `up[k][v]` is the $2^k$-th ancestor.
3. Any $k$-th ancestor is $O(\log n)$ jumps by binary decomposition.
4. LCA lifts the deeper vertex, then both vertices together.
5. Distance is `depth[u] + depth[v] - 2*depth[lca]`.
6. A second table can store any associative edge aggregate.
7. The k-th vertex on a path is an ancestor query from one endpoint.
8. `0` is the sentinel above the root.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| stack overflow | recursive DFS | use an explicit order |
| jump past root lost | no sentinel | keep `up[*][0] = 0` |
| LCA too deep | did not equalise depths | lift deeper vertex first |
| LCA returns child | returned `u` after loop | return `up[0][u]` |
| distance too large | forgot factor 2 | subtract `2*depth[lca]` |
| path maximum misses edge | `mx` not updated | update `mx` with every jump |
| k-th vertex off by one | used `k` edges | jump `k-1` |
| wrong side of path | ignored LCA split | compare `k` with `left+1` |

---

## Next Up

Topic 07 uses the same parent/depth foundation for two heavier tools: small-to-large merging combines subtree maps without quadratic copying, and heavy-light decomposition turns a tree path into $O(\log n)$ contiguous array intervals.
