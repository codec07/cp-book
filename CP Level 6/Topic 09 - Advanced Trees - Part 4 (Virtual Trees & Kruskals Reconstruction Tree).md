# Topic 09 — Advanced Trees — Part 4 (Virtual Trees & Kruskal Reconstruction Tree)

Two constructions answer problems that look very different:

- A **virtual tree** compresses a tree and a small set of important vertices into a tree of size $O(k)$, where $k$ is the number of important vertices. It keeps only the important vertices and their pairwise LCAs, so a DP that would be too slow on the full tree becomes linear in $k$.
- A **Kruskal reconstruction tree** turns a weighted graph into a binary tree. Each internal node represents a union at a particular edge weight. An LCA in this tree answers a minimax path query, and a subtree answers a connectivity-threshold query.

Both ideas use the preprocessing from Topic 06: Euler intervals, depths, and binary jumping.

> **Prerequisites:** Topic 06, Kruskal's algorithm, DSU, and tree DP.
>
> **You will be able to:** build a virtual tree from a query set, compute its total edge length, diameter, and pairwise distance sum, build a Kruskal reconstruction tree, and answer minimax and reachability-threshold queries.

---

## 1. Virtual tree in one paragraph

Given a set $S$ of important vertices, sort them by Euler entry time. Add the LCA of every adjacent pair. Sort and deduplicate again. The resulting set is closed under LCA, and its vertices can be connected by a stack: the parent of a vertex is the nearest previous vertex that is its ancestor. The edge weight between a virtual parent $p$ and child $v$ is `distRoot[v] - distRoot[p]`, the length of the compressed original path.

The virtual tree has at most $2|S|-1$ vertices. A DP on it costs $O(|S| \log n)$ including the LCA calls.

---

## 2. Solved Problem 1 — The Steiner Edge Sum

> **Statement.** A tree has $n$ vertices. Answer $q$ queries: given a set of $k$ vertices, find the number of edges in the smallest connected subtree that contains all of them.
>
> **Input.** The first line contains $n$ and $q$. The next $n-1$ lines contain undirected edges. Each query starts with $k$, followed by $k$ distinct vertices.
>
> **Output.** For each query, print the number of edges in the minimal subtree.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $1 \le k \le n$, and the total $k$ over all queries is at most $2 \cdot 10^5$.

<details>
<summary>Solution</summary>

### Why this approach

Build the virtual tree of the query set. Every edge in the virtual tree represents a path in the original tree, and the union of those paths is exactly the minimal connected subtree. For an unweighted tree, the number of original edges is the sum of the virtual edge weights.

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
    vector<int> tin(n + 1), tout(n + 1), depth(n + 1), par(n + 1);
    vector<vector<int>> up(LOG, vector<int>(n + 1, 0));

    int timer = 0;
    struct Frame {
        int v, p;
        bool exit;
    };
    vector<Frame> st;
    st.push_back(Frame{1, 0, false});
    while (!st.empty()) {
        Frame f = st.back();
        st.pop_back();
        if (f.exit) {
            tout[f.v] = timer - 1;
            continue;
        }
        tin[f.v] = timer++;
        par[f.v] = f.p;
        depth[f.v] = f.p ? depth[f.p] + 1 : 0;
        st.push_back(Frame{f.v, 0, true});
        for (int i = (int)g[f.v].size() - 1; i >= 0; --i) {
            int to = g[f.v][i];
            if (to != f.p) st.push_back(Frame{to, f.v, false});
        }
    }
    for (int v = 1; v <= n; ++v) up[0][v] = par[v];
    for (int k = 1; k < LOG; ++k)
        for (int v = 1; v <= n; ++v)
            up[k][v] = up[k - 1][up[k - 1][v]];

    auto isAncestor = [&](int u, int v) {
        return tin[u] <= tin[v] && tout[v] <= tout[u];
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

    vector<int> idx(n + 1, -1);
    while (q--) {
        int k;
        cin >> k;
        vector<int> nodes(k);
        for (int i = 0; i < k; ++i) cin >> nodes[i];

        auto byTin = [&](int a, int b) { return tin[a] < tin[b]; };
        sort(nodes.begin(), nodes.end(), byTin);
        nodes.erase(unique(nodes.begin(), nodes.end()), nodes.end());
        int original = (int)nodes.size();
        for (int i = 0; i + 1 < original; ++i)
            nodes.push_back(lca(nodes[i], nodes[i + 1]));
        sort(nodes.begin(), nodes.end(), byTin);
        nodes.erase(unique(nodes.begin(), nodes.end()), nodes.end());

        int m = (int)nodes.size();
        for (int i = 0; i < m; ++i) idx[nodes[i]] = i;
        vector<int> parentIdx(m, -1), weight(m, 0), stack;
        for (int i = 0; i < m; ++i) {
            int v = nodes[i];
            while (!stack.empty() && !isAncestor(stack.back(), v)) stack.pop_back();
            if (!stack.empty()) {
                int p = stack.back();
                parentIdx[i] = idx[p];
                weight[i] = depth[v] - depth[p];
            }
            stack.push_back(v);
        }

        long long answer = 0;
        for (int i = 1; i < m; ++i) answer += weight[i];
        cout << answer << '\n';
        for (int v : nodes) idx[v] = -1;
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
3 4 5 6
2 4 7
4 4 5 6 7
1 1
3 2 4 5
```

**Output**

```text
5
4
6
0
2
```

The minimal subtree for $4,5,6$ uses $4-2$, $5-2$, $2-1$, $1-3$, $3-6$, five edges. For $4,5,6,7$, the two branches connect through the root and use six edges.

**Complexity.** $O((n + \sum k)\log n)$ time and $O(n)$ memory.

### The trap

Forgetting to add LCAs of adjacent vertices in Euler order. Without them, the stack cannot connect vertices that lie in different branches.

The second trap is compressing edge weights as `1`. The virtual edge represents a path, so its weight is the distance between the two endpoints, not one.

</details>

---

## 3. Solved Problem 2 — The Virtual Diameter

> **Statement.** A tree has $n$ vertices. Answer $q$ queries: given a set of $k$ marked vertices, find the maximum distance between two marked vertices.
>
> **Input.** The first line contains $n$ and $q$. The next $n-1$ lines contain undirected edges. Each query starts with $k$, followed by $k$ distinct vertices.
>
> **Output.** For each query, print the diameter of the marked set.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $1 \le k \le n$, and the total $k$ over all queries is at most $2 \cdot 10^5$.

<details>
<summary>Solution</summary>

### Why this approach

Build the virtual tree. Root it at the first virtual node and compute, for every virtual node, the two largest distances to marked vertices in its virtual subtree. The best path through the node is the sum of those two distances. Process virtual nodes in reverse Euler order so children are finished before parents.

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
    vector<int> tin(n + 1), tout(n + 1), depth(n + 1), par(n + 1);
    vector<vector<int>> up(LOG, vector<int>(n + 1, 0));
    int timer = 0;
    struct Frame {
        int v, p;
        bool exit;
    };
    vector<Frame> st;
    st.push_back(Frame{1, 0, false});
    while (!st.empty()) {
        Frame f = st.back();
        st.pop_back();
        if (f.exit) {
            tout[f.v] = timer - 1;
            continue;
        }
        tin[f.v] = timer++;
        par[f.v] = f.p;
        depth[f.v] = f.p ? depth[f.p] + 1 : 0;
        st.push_back(Frame{f.v, 0, true});
        for (int i = (int)g[f.v].size() - 1; i >= 0; --i) {
            int to = g[f.v][i];
            if (to != f.p) st.push_back(Frame{to, f.v, false});
        }
    }
    for (int v = 1; v <= n; ++v) up[0][v] = par[v];
    for (int k = 1; k < LOG; ++k)
        for (int v = 1; v <= n; ++v)
            up[k][v] = up[k - 1][up[k - 1][v]];

    auto isAncestor = [&](int u, int v) {
        return tin[u] <= tin[v] && tout[v] <= tout[u];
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

    vector<char> marked(n + 1, 0);
    vector<int> idx(n + 1, -1);
    const long long NEG = -(1LL << 60);

    while (q--) {
        int k;
        cin >> k;
        vector<int> nodes(k);
        for (int i = 0; i < k; ++i) {
            cin >> nodes[i];
            marked[nodes[i]] = 1;
        }
        vector<int> queryNodes = nodes;

        auto byTin = [&](int a, int b) { return tin[a] < tin[b]; };
        sort(nodes.begin(), nodes.end(), byTin);
        nodes.erase(unique(nodes.begin(), nodes.end()), nodes.end());
        int original = (int)nodes.size();
        for (int i = 0; i + 1 < original; ++i)
            nodes.push_back(lca(nodes[i], nodes[i + 1]));
        sort(nodes.begin(), nodes.end(), byTin);
        nodes.erase(unique(nodes.begin(), nodes.end()), nodes.end());

        int m = (int)nodes.size();
        for (int i = 0; i < m; ++i) idx[nodes[i]] = i;
        vector<int> parentIdx(m, -1), weight(m, 0), stack;
        for (int i = 0; i < m; ++i) {
            int v = nodes[i];
            while (!stack.empty() && !isAncestor(stack.back(), v)) stack.pop_back();
            if (!stack.empty()) {
                int p = stack.back();
                parentIdx[i] = idx[p];
                weight[i] = depth[v] - depth[p];
            }
            stack.push_back(v);
        }

        vector<long long> top1(m, NEG), top2(m, NEG);
        for (int i = 0; i < m; ++i)
            if (marked[nodes[i]]) top1[i] = 0;

        long long diameter = 0;
        for (int i = m - 1; i >= 0; --i) {
            if (top2[i] != NEG)
                diameter = max(diameter, top1[i] + top2[i]);
            int p = parentIdx[i];
            if (p != -1 && top1[i] != NEG) {
                long long cand = top1[i] + weight[i];
                if (cand > top1[p]) {
                    top2[p] = top1[p];
                    top1[p] = cand;
                } else if (cand > top2[p]) {
                    top2[p] = cand;
                }
            }
        }
        cout << diameter << '\n';

        for (int v : nodes) idx[v] = -1;
        for (int v : queryNodes) marked[v] = 0;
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
3 7
3 4 5 6
2 4 7
4 4 5 6 7
2 1 7
```

**Output**

```text
4
4
4
2
```

Among $4,5,6$, the farthest pair is $4$ and $6$ or $5$ and $6$, both distance $4$. The pair $1,7$ is distance $2$.

**Complexity.** $O((n + \sum k)\log n)$ time and $O(n)$ memory.

### The trap

Using only the longest child distance. A path can pass through a virtual node by combining its two best branches, so both `top1` and `top2` are required.

The second trap is clearing `marked` using the compressed virtual nodes. Only the originally marked vertices should be cleared; an LCA was not marked by the query.

</details>

---

## 4. Solved Problem 3 — The Pairwise Distance Sum

> **Statement.** A tree has $n$ vertices. Answer $q$ queries: given $k$ marked vertices, compute the sum of distances over all unordered pairs of marked vertices.
>
> **Input.** The first line contains $n$ and $q$. The next $n-1$ lines contain undirected edges. Each query starts with $k$, followed by $k$ distinct vertices.
>
> **Output.** For each query, print the sum.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $1 \le k \le n$, and the total $k$ over all queries is at most $2 \cdot 10^5$.

<details>
<summary>Solution</summary>

### Why this approach

On the virtual tree, every original path is represented by virtual edges. For an edge of weight $w$ connecting a child subtree with $c$ marked vertices to the rest with $k-c$, exactly $c(k-c)$ marked pairs cross that edge, contributing $c(k-c)w$. Sum this over all virtual edges.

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
    vector<int> tin(n + 1), tout(n + 1), depth(n + 1), par(n + 1);
    vector<vector<int>> up(LOG, vector<int>(n + 1, 0));
    int timer = 0;
    struct Frame {
        int v, p;
        bool exit;
    };
    vector<Frame> st;
    st.push_back(Frame{1, 0, false});
    while (!st.empty()) {
        Frame f = st.back();
        st.pop_back();
        if (f.exit) {
            tout[f.v] = timer - 1;
            continue;
        }
        tin[f.v] = timer++;
        par[f.v] = f.p;
        depth[f.v] = f.p ? depth[f.p] + 1 : 0;
        st.push_back(Frame{f.v, 0, true});
        for (int i = (int)g[f.v].size() - 1; i >= 0; --i) {
            int to = g[f.v][i];
            if (to != f.p) st.push_back(Frame{to, f.v, false});
        }
    }
    for (int v = 1; v <= n; ++v) up[0][v] = par[v];
    for (int k = 1; k < LOG; ++k)
        for (int v = 1; v <= n; ++v)
            up[k][v] = up[k - 1][up[k - 1][v]];

    auto isAncestor = [&](int u, int v) {
        return tin[u] <= tin[v] && tout[v] <= tout[u];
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

    vector<char> marked(n + 1, 0);
    vector<int> idx(n + 1, -1);
    while (q--) {
        int k;
        cin >> k;
        vector<int> nodes(k);
        for (int i = 0; i < k; ++i) {
            cin >> nodes[i];
            marked[nodes[i]] = 1;
        }
        vector<int> queryNodes = nodes;

        auto byTin = [&](int a, int b) { return tin[a] < tin[b]; };
        sort(nodes.begin(), nodes.end(), byTin);
        nodes.erase(unique(nodes.begin(), nodes.end()), nodes.end());
        int original = (int)nodes.size();
        for (int i = 0; i + 1 < original; ++i)
            nodes.push_back(lca(nodes[i], nodes[i + 1]));
        sort(nodes.begin(), nodes.end(), byTin);
        nodes.erase(unique(nodes.begin(), nodes.end()), nodes.end());

        int m = (int)nodes.size();
        for (int i = 0; i < m; ++i) idx[nodes[i]] = i;
        vector<int> parentIdx(m, -1), weight(m, 0), stack;
        for (int i = 0; i < m; ++i) {
            int v = nodes[i];
            while (!stack.empty() && !isAncestor(stack.back(), v)) stack.pop_back();
            if (!stack.empty()) {
                int p = stack.back();
                parentIdx[i] = idx[p];
                weight[i] = depth[v] - depth[p];
            }
            stack.push_back(v);
        }

        vector<int> cnt(m, 0);
        for (int i = 0; i < m; ++i)
            if (marked[nodes[i]]) cnt[i] = 1;

        long long answer = 0;
        for (int i = m - 1; i >= 0; --i) {
            int p = parentIdx[i];
            if (p != -1) {
                answer += 1LL * cnt[i] * (k - cnt[i]) * weight[i];
                cnt[p] += cnt[i];
            }
        }
        cout << answer << '\n';

        for (int v : nodes) idx[v] = -1;
        for (int v : queryNodes) marked[v] = 0;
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
3 7
3 4 5 6
2 4 7
4 4 5 6 7
2 1 7
```

**Output**

```text
10
4
20
2
```

For $4,5,6$, the pairwise distances are $2,4,4$, summing to $10$. For all four leaves, the six pairwise distances sum to $20$.

**Complexity.** $O((n + \sum k)\log n)$ time and $O(n)$ memory.

### The trap

Adding the distance between every pair of virtual nodes. Only marked vertices are endpoints; LCAs are not marked.

The second trap is using the virtual edge count instead of the original path length. The weight of a virtual edge is the distance between its endpoints.

</details>

---

## 5. Solved Problem 4 — The Minimax Path

> **Statement.** A connected weighted graph has $n$ vertices and $m$ edges. Answer $q$ queries: given $u$ and $v$, find the minimum possible value of the maximum edge weight on a path from $u$ to $v$.
>
> **Input.** The first line contains $n,m,q$. Each of the next $m$ lines contains $u,v,w$. Each of the next $q$ lines contains $u,v$.
>
> **Output.** For each query, print the minimax value, or `-1` if $u$ and $v$ are disconnected.
>
> **Constraints.** $1 \le n,m,q \le 2 \cdot 10^5$, $0 \le w \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Sort edges by weight and run Kruskal. When two components merge, create a new node whose weight is the current edge weight and whose children are the two component roots. The resulting forest is the Kruskal reconstruction tree. The minimax value between $u$ and $v$ is the weight of their LCA.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Edge {
    int u, v;
    long long w;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m, q;
    cin >> n >> m >> q;
    vector<Edge> edges(m);
    for (int i = 0; i < m; ++i)
        cin >> edges[i].u >> edges[i].v >> edges[i].w;
    sort(edges.begin(), edges.end(), [](const Edge& a, const Edge& b) {
        return a.w < b.w;
    });

    int maxNodes = 2 * n + 5;
    vector<int> dsu(maxNodes), par(maxNodes, 0), leaf(maxNodes, 0);
    vector<int> leftChild(maxNodes, 0), rightChild(maxNodes, 0);
    vector<long long> value(maxNodes, 0);
    for (int i = 1; i < maxNodes; ++i) dsu[i] = i;
    for (int i = 1; i <= n; ++i) leaf[i] = 1;

    function<int(int)> findRoot = [&](int x) {
        int root = x;
        while (dsu[root] != root) root = dsu[root];
        while (dsu[x] != x) {
            int p = dsu[x];
            dsu[x] = root;
            x = p;
        }
        return root;
    };

    int tot = n;
    for (const Edge& e : edges) {
        int a = findRoot(e.u);
        int b = findRoot(e.v);
        if (a == b) continue;
        ++tot;
        value[tot] = e.w;
        leftChild[tot] = a;
        rightChild[tot] = b;
        leaf[tot] = leaf[a] + leaf[b];
        par[a] = tot;
        par[b] = tot;
        dsu[a] = tot;
        dsu[b] = tot;
        dsu[tot] = tot;
    }

    int LOG = 1;
    while ((1 << LOG) <= tot) ++LOG;
    vector<vector<int>> up(LOG, vector<int>(tot + 1, 0));
    vector<int> depth(tot + 1, 0);
    for (int v = 1; v <= tot; ++v) up[0][v] = par[v];
    for (int v = tot; v >= 1; --v)
        if (par[v]) depth[v] = depth[par[v]] + 1;
    for (int k = 1; k < LOG; ++k)
        for (int v = 1; v <= tot; ++v)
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
        if (findRoot(u) != findRoot(v)) {
            cout << -1 << '\n';
            continue;
        }
        cout << value[lca(u, v)] << '\n';
    }
    return 0;
}
```

**Input**

```text
5 6 5
1 2 1
2 3 2
1 3 3
3 4 4
4 5 5
3 5 6
1 5
1 3
4 5
2 4
1 1
```

**Output**

```text
5
2
5
4
0
```

The minimax path from $1$ to $5$ takes edges of weights $1,2,4,5$, whose maximum is $5$. The path from $1$ to $3$ can use weights $1,2$, so the answer is $2$.

**Complexity.** $O((m+q)\log n)$ time and $O(n)$ memory.

### The trap

Using the original graph's shortest path. The minimax objective is not the sum; it is the smallest possible bottleneck, which is exactly the Kruskal merge weight.

The second trap is forgetting disconnected components. Two vertices can have no path, so the answer must be `-1`.

</details>

---

## 6. Solved Problem 5 — The Reachable Count

> **Statement.** A weighted graph has $n$ vertices and $m$ edges. Answer $q$ queries: given $u$ and $W$, count how many vertices are reachable from $u$ using only edges of weight at most $W$.
>
> **Input.** The first line contains $n,m,q$. Each of the next $m$ lines contains $u,v,w$. Each of the next $q$ lines contains $u,W$.
>
> **Output.** For each query, print the number of reachable vertices.
>
> **Constraints.** $1 \le n,m,q \le 2 \cdot 10^5$, $0 \le w,W \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Build the Kruskal reconstruction tree. For a threshold $W$, climb from $u$ to the highest ancestor whose value is at most $W$. Every original vertex in that ancestor's subtree is reachable. The `leaf` count stored at each reconstruction node gives the answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Edge {
    int u, v;
    long long w;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m, q;
    cin >> n >> m >> q;
    vector<Edge> edges(m);
    for (int i = 0; i < m; ++i)
        cin >> edges[i].u >> edges[i].v >> edges[i].w;
    sort(edges.begin(), edges.end(), [](const Edge& a, const Edge& b) {
        return a.w < b.w;
    });

    int maxNodes = 2 * n + 5;
    vector<int> dsu(maxNodes), par(maxNodes, 0), leaf(maxNodes, 0);
    vector<long long> value(maxNodes, 0);
    for (int i = 1; i < maxNodes; ++i) dsu[i] = i;
    for (int i = 1; i <= n; ++i) leaf[i] = 1;

    function<int(int)> findRoot = [&](int x) {
        int root = x;
        while (dsu[root] != root) root = dsu[root];
        while (dsu[x] != x) {
            int p = dsu[x];
            dsu[x] = root;
            x = p;
        }
        return root;
    };

    int tot = n;
    for (const Edge& e : edges) {
        int a = findRoot(e.u);
        int b = findRoot(e.v);
        if (a == b) continue;
        ++tot;
        value[tot] = e.w;
        leaf[tot] = leaf[a] + leaf[b];
        par[a] = tot;
        par[b] = tot;
        dsu[a] = tot;
        dsu[b] = tot;
        dsu[tot] = tot;
    }

    int LOG = 1;
    while ((1 << LOG) <= tot) ++LOG;
    vector<vector<int>> up(LOG, vector<int>(tot + 1, 0));
    for (int v = 1; v <= tot; ++v) up[0][v] = par[v];
    for (int k = 1; k < LOG; ++k)
        for (int v = 1; v <= tot; ++v)
            up[k][v] = up[k - 1][up[k - 1][v]];

    while (q--) {
        int u;
        long long W;
        cin >> u >> W;
        int v = u;
        for (int k = LOG - 1; k >= 0; --k) {
            int a = up[k][v];
            if (a != 0 && value[a] <= W) v = a;
        }
        cout << leaf[v] << '\n';
    }
    return 0;
}
```

**Input**

```text
5 6 5
1 2 1
2 3 2
1 3 3
3 4 4
4 5 5
3 5 6
1 2
4 4
5 4
1 0
2 5
```

**Output**

```text
3
4
1
1
5
```

With threshold $2$, vertex $1$ reaches the component $\{1,2,3\}$. With threshold $4$, vertex $4$ reaches $\{1,2,3,4\}$. Vertex $5$ is isolated until the threshold reaches $5$.

**Complexity.** $O((m+q)\log n)$ time and $O(n)$ memory.

### The trap

Jumping to any ancestor whose value is at most $W$ without checking intermediate values. Kruskal reconstruction values are nondecreasing upward, so the highest valid ancestor is found by the usual binary-lifting descent.

The second trap is counting internal reconstruction nodes. Only original vertices are leaves; the `leaf` count stores the number of original vertices in a subtree.

</details>

---

## 7. Unsolved problems

Five problems: two virtual-tree DPs, one virtual-tree count, and two Kruskal reconstruction tasks.

### 7.1 The Virtual Tree Minimum

> Given a tree and a query set, find the minimum number of edges that must be removed so that no two marked vertices remain connected. Here the total marked size is at most $2 \cdot 10^5$.

### 7.2 The Virtual Tree Maximum Gap

> Given a tree and a query set, find the maximum distance between two consecutive marked vertices in Euler order. Here the total marked size is at most $2 \cdot 10^5$.

### 7.3 The Virtual Tree Count

> Given a tree and a query set, count how many original vertices lie in the minimal connected subtree containing the set. Here the total marked size is at most $2 \cdot 10^5$.

### 7.4 The Maximum Bottleneck

> A weighted graph supports queries for the maximum possible minimum edge weight on a path. Here $1 \le n,m,q \le 2 \cdot 10^5$.

### 7.5 The Component Timeline

> A weighted graph is built by adding edges in nondecreasing weight order. After each weight group, report the number of connected components. Here $1 \le n,m \le 2 \cdot 10^5$.

Problem 7.1 is a tree DP on the virtual tree, not a distance computation. Problem 7.4 reverses the minimax objective and needs the edges processed in decreasing order.

---

## Key Takeaways

1. A virtual tree contains the query vertices and their pairwise LCAs.
2. Sorting by Euler entry time and adding adjacent LCAs is sufficient.
3. A stack connects each virtual vertex to its nearest virtual ancestor.
4. Virtual edge weight is the original-tree distance between its endpoints.
5. DP on the virtual tree processes vertices in reverse Euler order.
6. Kruskal reconstruction creates one internal node per successful union.
7. The LCA weight is the minimax path value.
8. A subtree's leaf count is the number of original vertices reachable at a threshold.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| virtual tree disconnected | adjacent LCAs not added | add all adjacent LCAs |
| edge weights all one | forgot to compress paths | use `dist[v]-dist[p]` |
| marked set cleared wrong | cleared virtual nodes | clear original query nodes |
| diameter misses path | only one best branch | keep top two |
| pairwise sum wrong | added all virtual pairs | weight by marked counts |
| KRT query wrong | used shortest path | use Kruskal merge order |
| disconnected answer | no component check | output `-1` |
| reachable count too large | counted internal nodes | store leaf counts |

---

## Next Up

Batch 2 ends here. Batch 3 contains the Level 6 solved and unsolved problem sets, combining range queries, binary jumping, small-to-large, HLD, centroid decomposition, virtual trees, and Kruskal reconstruction trees.
