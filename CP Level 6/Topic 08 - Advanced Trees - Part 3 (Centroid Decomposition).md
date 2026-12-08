# Topic 08 — Advanced Trees — Part 3 (Centroid Decomposition)

A tree has no guaranteed balanced structure. A chain of $2 \cdot 10^5$ vertices has a path of that length, so a divide-and-conquer that splits by children can still degrade to $O(n^2)$. **Centroid decomposition** splits by the tree's own centre.

A centroid of a tree is a vertex whose removal leaves every connected component with at most half the original vertices. Every tree has one, and finding it takes linear time. Remove the centroid, recurse on each remaining component, and repeat. The recursion depth is $O(\log n)$ because each component at least halves.

The result is a **centroid tree**: the original vertices, with a new parent for each centroid. Every original path can be charged to the first centroid that separates its endpoints. That is why centroid decomposition handles distance-counting, nearest-active-vertex, and path-statistics problems.

> **Prerequisites:** Topic 06, iterative tree traversal, and sorting/two pointers.
>
> **You will be able to:** find a centroid without recursion, build the centroid decomposition, count pairs by distance, sum all pairwise distances, and maintain a nearest active vertex.

---

## 1. Finding a centroid

Root the current component at any vertex and compute subtree sizes. A vertex is a centroid if no child subtree is larger than half the component and the part through its parent is also at most half. Starting from the root, repeatedly move into a child whose subtree is larger than half; the first vertex with no such child is a centroid.

```cpp
int findCentroid(int start, int total) {
    int c = start, p = 0;
    while (true) {
        int next = 0;
        for (int to : g[c]) {
            if (removed[to] || to == p) continue;
            if (sz[to] > total / 2) { next = to; break; }
        }
        if (next == 0) return c;
        p = c;
        c = next;
    }
}
```

The `sz` values are computed with the component rooted at `start`. Do not use the sizes from a previous component.

---

## 2. Solved Problem 1 — Pairs Within Distance K

> **Statement.** A tree has $n$ vertices. Count unordered pairs of distinct vertices whose distance is at most $K$.
>
> **Input.** The first line contains $n$ and $K$. The next $n-1$ lines contain undirected edges.
>
> **Output.** One integer: the number of pairs.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^5$, $0 \le K \le n$.

<details>
<summary>Solution</summary>

### Why this approach

At centroid $c$, collect every distance from $c$ to a vertex in its current component, including distance $0$ for $c$. Sort the distances and count pairs with sum at most $K$ using two pointers. This counts pairs whose path passes through $c$, but it also counts pairs inside one child component. Subtract those child counts; they will be handled recursively.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int n, K;
vector<vector<int>> g;
vector<int> sz, par;
vector<char> removed;
long long answer = 0;

int calcSize(int start) {
    vector<int> nodes;
    nodes.push_back(start);
    par[start] = 0;
    for (int i = 0; i < (int)nodes.size(); ++i) {
        int v = nodes[i];
        for (int to : g[v]) {
            if (removed[to] || to == par[v]) continue;
            par[to] = v;
            nodes.push_back(to);
        }
    }
    for (int i = (int)nodes.size() - 1; i >= 0; --i) {
        int v = nodes[i];
        sz[v] = 1;
        for (int to : g[v]) {
            if (removed[to] || par[to] != v) continue;
            sz[v] += sz[to];
        }
    }
    return (int)nodes.size();
}

int findCentroid(int start, int total) {
    int c = start, p = 0;
    while (true) {
        int nxt = 0;
        for (int to : g[c]) {
            if (removed[to] || to == p) continue;
            if (sz[to] > total / 2) { nxt = to; break; }
        }
        if (nxt == 0) return c;
        p = c;
        c = nxt;
    }
}

struct State {
    int u, p, d;
};

void collect(int start, int parent, int d0, vector<int>& dist) {
    vector<State> st;
    st.push_back(State{start, parent, d0});
    while (!st.empty()) {
        State s = st.back();
        st.pop_back();
        if (s.d > K) continue;
        dist.push_back(s.d);
        for (int to : g[s.u]) {
            if (to == s.p || removed[to]) continue;
            st.push_back(State{to, s.u, s.d + 1});
        }
    }
}

long long countPairs(vector<int> v) {
    sort(v.begin(), v.end());
    long long res = 0;
    int l = 0, r = (int)v.size() - 1;
    while (l < r) {
        if (v[l] + v[r] <= K) {
            res += r - l;
            ++l;
        } else {
            --r;
        }
    }
    return res;
}

void decompose(int start) {
    int total = calcSize(start);
    int c = findCentroid(start, total);

    vector<int> all;
    all.push_back(0);
    for (int to : g[c]) {
        if (removed[to]) continue;
        vector<int> sub;
        collect(to, c, 1, sub);
        answer -= countPairs(sub);
        all.insert(all.end(), sub.begin(), sub.end());
    }
    answer += countPairs(all);

    removed[c] = 1;
    for (int to : g[c])
        if (!removed[to]) decompose(to);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n >> K;
    g.assign(n + 1, {});
    sz.assign(n + 1, 0);
    par.assign(n + 1, 0);
    removed.assign(n + 1, 0);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    decompose(1);
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
7 2
1 2
1 3
2 4
2 5
3 6
3 7
```

**Output**

```text
13
```

There are six edges and seven pairs at distance two: $(1,4),(1,5),(1,6),(1,7),(2,3),(4,5),(6,7)$.

**Complexity.** $O(n \log^2 n)$ time and $O(n)$ memory.

### The trap

Forgetting to subtract the pairs inside each child component. Those pairs do not pass through the centroid, so they would be counted here and again recursively.

The second trap is using the centroid's original component size after removing earlier centroids. `calcSize` must run on the current component only.

</details>

---

## 3. Solved Problem 2 — Paths of Length Exactly K

> **Statement.** A tree has $n$ vertices. Count unordered pairs of distinct vertices whose distance is exactly $K$.
>
> **Input.** The first line contains $n$ and $K$. The next $n-1$ lines contain undirected edges.
>
> **Output.** One integer: the number of pairs.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^5$, $1 \le K \le n$.

<details>
<summary>Solution</summary>

### Why this approach

Use the same centroid decomposition, but count pairs with sum exactly $K$. Sort the distances and count equal-sum pairs with duplicate handling. Subtract the child counts as before.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int n, K;
vector<vector<int>> g;
vector<int> sz, par;
vector<char> removed;
long long answer = 0;

int calcSize(int start) {
    vector<int> nodes;
    nodes.push_back(start);
    par[start] = 0;
    for (int i = 0; i < (int)nodes.size(); ++i) {
        int v = nodes[i];
        for (int to : g[v]) {
            if (removed[to] || to == par[v]) continue;
            par[to] = v;
            nodes.push_back(to);
        }
    }
    for (int i = (int)nodes.size() - 1; i >= 0; --i) {
        int v = nodes[i];
        sz[v] = 1;
        for (int to : g[v]) {
            if (removed[to] || par[to] != v) continue;
            sz[v] += sz[to];
        }
    }
    return (int)nodes.size();
}

int findCentroid(int start, int total) {
    int c = start, p = 0;
    while (true) {
        int nxt = 0;
        for (int to : g[c]) {
            if (removed[to] || to == p) continue;
            if (sz[to] > total / 2) { nxt = to; break; }
        }
        if (nxt == 0) return c;
        p = c;
        c = nxt;
    }
}

struct State {
    int u, p, d;
};

void collect(int start, int parent, int d0, vector<int>& dist) {
    vector<State> st;
    st.push_back(State{start, parent, d0});
    while (!st.empty()) {
        State s = st.back();
        st.pop_back();
        if (s.d > K) continue;
        dist.push_back(s.d);
        for (int to : g[s.u]) {
            if (to == s.p || removed[to]) continue;
            st.push_back(State{to, s.u, s.d + 1});
        }
    }
}

long long countExact(vector<int> v) {
    sort(v.begin(), v.end());
    long long res = 0;
    int l = 0, r = (int)v.size() - 1;
    while (l < r) {
        int s = v[l] + v[r];
        if (s < K) {
            ++l;
        } else if (s > K) {
            --r;
        } else {
            if (v[l] == v[r]) {
                long long cnt = r - l + 1;
                res += cnt * (cnt - 1) / 2;
                break;
            }
            long long cl = 1, cr = 1;
            while (l + 1 < r && v[l + 1] == v[l]) { ++l; ++cl; }
            while (r - 1 > l && v[r - 1] == v[r]) { --r; ++cr; }
            res += cl * cr;
            ++l;
            --r;
        }
    }
    return res;
}

void decompose(int start) {
    int total = calcSize(start);
    int c = findCentroid(start, total);

    vector<int> all;
    all.push_back(0);
    for (int to : g[c]) {
        if (removed[to]) continue;
        vector<int> sub;
        collect(to, c, 1, sub);
        answer -= countExact(sub);
        all.insert(all.end(), sub.begin(), sub.end());
    }
    answer += countExact(all);

    removed[c] = 1;
    for (int to : g[c])
        if (!removed[to]) decompose(to);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n >> K;
    g.assign(n + 1, {});
    sz.assign(n + 1, 0);
    par.assign(n + 1, 0);
    removed.assign(n + 1, 0);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    decompose(1);
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
7 2
1 2
1 3
2 4
2 5
3 6
3 7
```

**Output**

```text
7
```

The exact-distance-two pairs are $(1,4),(1,5),(1,6),(1,7),(2,3),(4,5),(6,7)$.

**Complexity.** $O(n \log^2 n)$ time and $O(n)$ memory.

### The trap

Counting each equal pair once. When both pointers have the same distance, the number of pairs is `cnt*(cnt-1)/2`, not `cnt*cnt`.

The second trap is forgetting the child subtraction. Exact-distance counting has the same double-counting issue as range counting.

</details>

---

## 4. Solved Problem 3 — The Sum of All Distances

> **Statement.** A tree has $n$ vertices. Compute the sum of distances over all unordered pairs of distinct vertices.
>
> **Input.** The first line contains $n$. The next $n-1$ lines contain undirected edges.
>
> **Output.** One integer: the sum of all pairwise distances.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^5$.

<details>
<summary>Solution</summary>

### Why this approach

At a centroid, collect all distances including the centroid's zero. If the vector has $m$ distances and sum $S$, every distance appears in exactly $m-1$ unordered pairs, so the total contribution of all pairs is $(m-1)S$. Subtract the same value for each child component, then recurse.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int n;
vector<vector<int>> g;
vector<int> sz, par;
vector<char> removed;
long long answer = 0;

int calcSize(int start) {
    vector<int> nodes;
    nodes.push_back(start);
    par[start] = 0;
    for (int i = 0; i < (int)nodes.size(); ++i) {
        int v = nodes[i];
        for (int to : g[v]) {
            if (removed[to] || to == par[v]) continue;
            par[to] = v;
            nodes.push_back(to);
        }
    }
    for (int i = (int)nodes.size() - 1; i >= 0; --i) {
        int v = nodes[i];
        sz[v] = 1;
        for (int to : g[v]) {
            if (removed[to] || par[to] != v) continue;
            sz[v] += sz[to];
        }
    }
    return (int)nodes.size();
}

int findCentroid(int start, int total) {
    int c = start, p = 0;
    while (true) {
        int nxt = 0;
        for (int to : g[c]) {
            if (removed[to] || to == p) continue;
            if (sz[to] > total / 2) { nxt = to; break; }
        }
        if (nxt == 0) return c;
        p = c;
        c = nxt;
    }
}

struct State {
    int u, p, d;
};

void collect(int start, int parent, int d0, vector<int>& dist) {
    vector<State> st;
    st.push_back(State{start, parent, d0});
    while (!st.empty()) {
        State s = st.back();
        st.pop_back();
        dist.push_back(s.d);
        for (int to : g[s.u]) {
            if (to == s.p || removed[to]) continue;
            st.push_back(State{to, s.u, s.d + 1});
        }
    }
}

long long pairSum(const vector<int>& v) {
    long long sum = 0;
    for (int d : v) sum += d;
    return (long long)(v.size() - 1) * sum;
}

void decompose(int start) {
    int total = calcSize(start);
    int c = findCentroid(start, total);

    vector<int> all;
    all.push_back(0);
    for (int to : g[c]) {
        if (removed[to]) continue;
        vector<int> sub;
        collect(to, c, 1, sub);
        answer -= pairSum(sub);
        all.insert(all.end(), sub.begin(), sub.end());
    }
    answer += pairSum(all);

    removed[c] = 1;
    for (int to : g[c])
        if (!removed[to]) decompose(to);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    g.assign(n + 1, {});
    sz.assign(n + 1, 0);
    par.assign(n + 1, 0);
    removed.assign(n + 1, 0);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    decompose(1);
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
7
1 2
1 3
2 4
2 5
3 6
3 7
```

**Output**

```text
48
```

The six edges contribute $6$, the seven distance-two pairs contribute $14$, and the remaining distance-three and distance-four pairs contribute the rest.

**Complexity.** $O(n \log n)$ time and $O(n)$ memory.

### The trap

Adding the sum of distances at the centroid without multiplying by the number of partners. A distance $d$ appears once for every other vertex in the vector, so the contribution is `(m-1)*d`.

The second trap is using `int` for the answer. A chain of length $n$ has about $n^3/6$ total pair distance, which is far beyond 32-bit range.

</details>

---

## 5. Solved Problem 4 — The Nearest Active Vertex

> **Statement.** A tree has $n$ vertices. Initially no vertex is active. Support two operations: activate a vertex, and query the minimum distance from a vertex to any active vertex.
>
> **Input.** The first line contains $n$ and $q$. The next $n-1$ lines contain undirected edges. Each operation is `1 u` (activate $u$) or `2 u` (query the nearest active vertex).
>
> **Output.** For every type-`2` operation, print the minimum distance, or `-1` if no vertex is active.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, and each vertex is activated at most once.

<details>
<summary>Solution</summary>

### Why this approach

For every vertex, store its centroid ancestors and the distance to each ancestor. For each centroid, keep a multiset of distances to active vertices in its component. To activate $u$, insert the distance into every ancestor's multiset. To query $u$, take the minimum over ancestors of `distance(u,c) + minimum distance in c's multiset`.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int n;
vector<vector<int>> g;
vector<int> sz, par;
vector<char> removed;
vector<vector<int>> anc;
vector<vector<int>> adist;
vector<multiset<int>> best;

int calcSize(int start) {
    vector<int> nodes;
    nodes.push_back(start);
    par[start] = 0;
    for (int i = 0; i < (int)nodes.size(); ++i) {
        int v = nodes[i];
        for (int to : g[v]) {
            if (removed[to] || to == par[v]) continue;
            par[to] = v;
            nodes.push_back(to);
        }
    }
    for (int i = (int)nodes.size() - 1; i >= 0; --i) {
        int v = nodes[i];
        sz[v] = 1;
        for (int to : g[v]) {
            if (removed[to] || par[to] != v) continue;
            sz[v] += sz[to];
        }
    }
    return (int)nodes.size();
}

int findCentroid(int start, int total) {
    int c = start, p = 0;
    while (true) {
        int nxt = 0;
        for (int to : g[c]) {
            if (removed[to] || to == p) continue;
            if (sz[to] > total / 2) { nxt = to; break; }
        }
        if (nxt == 0) return c;
        p = c;
        c = nxt;
    }
}

struct State {
    int u, p, d;
};

void addAncestors(int c) {
    anc[c].push_back(c);
    adist[c].push_back(0);
    for (int to : g[c]) {
        if (removed[to]) continue;
        vector<State> st;
        st.push_back(State{to, c, 1});
        while (!st.empty()) {
            State s = st.back();
            st.pop_back();
            anc[s.u].push_back(c);
            adist[s.u].push_back(s.d);
            for (int nx : g[s.u]) {
                if (nx == s.p || removed[nx]) continue;
                st.push_back(State{nx, s.u, s.d + 1});
            }
        }
    }
}

void decompose(int start) {
    int total = calcSize(start);
    int c = findCentroid(start, total);

    addAncestors(c);
    removed[c] = 1;
    for (int to : g[c])
        if (!removed[to]) decompose(to);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> n >> q;
    g.assign(n + 1, {});
    sz.assign(n + 1, 0);
    par.assign(n + 1, 0);
    removed.assign(n + 1, 0);
    anc.assign(n + 1, {});
    adist.assign(n + 1, {});
    best.assign(n + 1, {});
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    decompose(1);

    auto activate = [&](int u) {
        for (int i = 0; i < (int)anc[u].size(); ++i)
            best[anc[u][i]].insert(adist[u][i]);
    };
    auto query = [&](int u) {
        int answer = INT_MAX;
        for (int i = 0; i < (int)anc[u].size(); ++i) {
            int c = anc[u][i];
            if (!best[c].empty())
                answer = min(answer, *best[c].begin() + adist[u][i]);
        }
        return answer == INT_MAX ? -1 : answer;
    };

    while (q--) {
        int type, u;
        cin >> type >> u;
        if (type == 1) activate(u);
        else cout << query(u) << '\n';
    }
    return 0;
}
```

**Input**

```text
7 7
1 2
1 3
2 4
2 5
3 6
3 7
1 4
2 1
1 7
2 6
2 4
1 1
2 3
```

**Output**

```text
2
2
0
1
```

After activating $4$, the nearest active vertex to $1$ is distance $2$ through $2$. After activating $7$, the nearest to $6$ is $7$ at distance $2$. Vertex $4$ is distance $0$ from itself. After activating $1$, vertex $3$ is distance $1$ from $1$ and $7$.

**Complexity.** $O((n+q)\log^2 n)$ time and $O(n \log n)$ memory.

### The trap

Trying to store one distance per centroid instead of the actual active distances. A centroid's nearest active vertex can be anywhere in its current component.

The second trap is forgetting the distance from the query vertex to the centroid. The multiset stores distances from the centroid to active vertices; the query adds `dist(u,c)`.

</details>

---

## 6. Solved Problem 5 — The Centroid Tree

> **Statement.** A tree has $n$ vertices. Build its centroid decomposition and print the parent of every vertex in the centroid tree. The root has parent `0`.
>
> **Input.** The first line contains $n$. The next $n-1$ lines contain undirected edges.
>
> **Output.** For each vertex $1,\ldots,n$, print its centroid-tree parent.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^5$.

<details>
<summary>Solution</summary>

### Why this approach

The centroid decomposition already forms a tree: when centroid $c$ is removed, every remaining component becomes a child of $c$. Record `cdParent[c]` from the recursive call.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int n;
vector<vector<int>> g;
vector<int> sz, par, cdParent;
vector<char> removed;

int calcSize(int start) {
    vector<int> nodes;
    nodes.push_back(start);
    par[start] = 0;
    for (int i = 0; i < (int)nodes.size(); ++i) {
        int v = nodes[i];
        for (int to : g[v]) {
            if (removed[to] || to == par[v]) continue;
            par[to] = v;
            nodes.push_back(to);
        }
    }
    for (int i = (int)nodes.size() - 1; i >= 0; --i) {
        int v = nodes[i];
        sz[v] = 1;
        for (int to : g[v]) {
            if (removed[to] || par[to] != v) continue;
            sz[v] += sz[to];
        }
    }
    return (int)nodes.size();
}

int findCentroid(int start, int total) {
    int c = start, p = 0;
    while (true) {
        int nxt = 0;
        for (int to : g[c]) {
            if (removed[to] || to == p) continue;
            if (sz[to] > total / 2) { nxt = to; break; }
        }
        if (nxt == 0) return c;
        p = c;
        c = nxt;
    }
}

void decompose(int start, int parentCentroid) {
    int total = calcSize(start);
    int c = findCentroid(start, total);
    cdParent[c] = parentCentroid;
    removed[c] = 1;
    for (int to : g[c])
        if (!removed[to]) decompose(to, c);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    g.assign(n + 1, {});
    sz.assign(n + 1, 0);
    par.assign(n + 1, 0);
    cdParent.assign(n + 1, 0);
    removed.assign(n + 1, 0);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    decompose(1, 0);
    for (int v = 1; v <= n; ++v) cout << cdParent[v] << '\n';
    return 0;
}
```

**Input**

```text
7
1 2
1 3
2 4
2 5
3 6
3 7
```

**Output**

```text
0
1
1
2
2
3
3
```

Vertex $1$ is the first centroid. Removing it leaves the components $\{2,4,5\}$ and $\{3,6,7\}$, whose centroids are $2$ and $3$. The leaves are their own final centroids.

**Complexity.** $O(n \log n)$ time and $O(n)$ memory.

### The trap

Recording the parent after the recursive calls. The current centroid is the parent of every centroid found in the remaining components, so record it before recursing.

The second trap is recursion depth. The decomposition recursion is $O(\log n)$ deep even for a chain, because every component at least halves.

</details>

---

## 7. Unsolved problems

Five problems: two distance counts, one dynamic query, one decomposition construction, and one weighted variant.

### 7.1 Pairs at Distance at Least K

> Count unordered pairs whose distance is at least $K$. Here $1 \le n \le 2 \cdot 10^5$.

### 7.2 Pairs With Different Colors

> Each vertex has a color. Count pairs at distance at most $K$ whose colors differ. Here $1 \le n \le 2 \cdot 10^5$.

### 7.3 The Farthest Active Vertex

> Support activating vertices and querying the maximum distance from a vertex to an active vertex. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.4 The Centroid Depth

> For every vertex, print its depth in the centroid tree (the root has depth $0$). Here $1 \le n \le 2 \cdot 10^5$.

### 7.5 The Weighted Distance Count

> Edges have positive weights. Count pairs whose weighted distance is at most $K$. Here $1 \le n \le 2 \cdot 10^5$, $1 \le K \le 10^9$.

Problem 7.3 is a warning: a centroid decomposition that stores only the closest active vertex per centroid cannot answer the farthest query; it needs a maximum structure or a different decomposition.

---

## Key Takeaways

1. A centroid leaves components of size at most half.
2. Finding a centroid takes a size computation plus a downward walk.
3. Removing centroids recursively builds a centroid tree of depth $O(\log n)$.
4. Every path is handled at the first centroid that separates its endpoints.
5. Count all distances at a centroid, then subtract each child component's count.
6. For pair counts, sorting plus two pointers is usually enough.
7. For nearest-active queries, store a multiset per centroid and the distance to each ancestor.
8. The decomposition recursion is logarithmic, but collecting distances must be iterative on long chains.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| quadratic on a chain | recursive distance collection | use an explicit stack |
| double-counted pairs | child counts not subtracted | subtract each child |
| centroid not central | stale `sz` from another component | recompute sizes |
| pair count off by one | count includes centroid itself | add `0` only once |
| exact-K count wrong | equal distances paired incorrectly | use `cnt*(cnt-1)/2` |
| nearest query too large | distance to centroid omitted | add `dist(u,c)` |
| wrong centroid-tree parent | recorded after recursion | record before recursing |
| overflow | `int` pair sum | use `long long` |

---

## Next Up

Topic 09 compresses a set of important vertices into a **virtual tree**, then uses a Kruskal reconstruction tree to turn connectivity thresholds into an LCA problem.
