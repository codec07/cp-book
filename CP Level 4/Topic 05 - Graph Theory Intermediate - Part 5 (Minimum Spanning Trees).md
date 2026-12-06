# Topic 05 — Graph Theory Intermediate Part 5: Minimum Spanning Trees

A shortest path connects two vertices. A **spanning tree** connects all of them, using exactly enough edges to keep the graph in one piece and no more. The minimum spanning tree is the cheapest such skeleton, and it is one of the few graph optimization problems with a greedy algorithm that is both obvious to state and genuinely correct.

The greedy choice is sanctioned by two properties that fit in a paragraph each: the cheapest edge across any cut is always safe, and the heaviest edge on any cycle is never necessary. Kruskal's algorithm applies the first property to edges in increasing order; Prim's algorithm applies it to a growing tree. The rest of the topic is about recognizing which one fits the graph, proving that the result is optimal, and handling the questions that come after the tree is built — uniqueness, bottleneck paths, free edges, and dense implicit graphs.

> **Prerequisites:** connected graphs, trees, adjacency lists, DSU with path compression from Topic 02, and the priority queue from Topic 04. The cut-and-exchange proof style from greedy algorithms.
>
> **You will be able to:** implement Kruskal and Prim; prove both from the cut property; decide whether the MST is unique; answer bottleneck-path queries; handle one free edge; and run Prim on a dense graph without materializing all $O(n^2)$ edges.

---

## 1. Spanning trees

A **tree** is a connected graph with no cycle. A tree on $n$ vertices has exactly $n-1$ edges: start from one vertex, add the other $n-1$ one at a time, and each addition must use a new edge; any extra edge would close a cycle. Conversely, a connected graph with $n-1$ edges is a tree, and an acyclic graph with $n-1$ edges is connected.

A **spanning tree** of a connected graph $G$ is a subgraph that contains all $n$ vertices and is a tree. It uses $n-1$ of the graph's edges and keeps every vertex reachable from every other. A graph usually has many spanning trees; the complete graph on $n$ vertices has $n^{n-2}$ of them by Cayley's formula, so enumerating them is hopeless beyond tiny $n$.

If the graph is disconnected, no spanning tree exists. The best you can do is a **spanning forest**: one spanning tree per connected component, with $n-c$ edges where $c$ is the number of components. Many problems ask for the minimum spanning forest, which is just Kruskal run to completion without requiring $n-1$ edges.

The **minimum spanning tree** (MST) is a spanning tree of minimum total edge weight. If the graph is connected, an MST always exists, even if some weights are negative. Negative edges are not a problem here, unlike in Dijkstra: the algorithms only compare sums of edges in a tree, and there is no path-prefix argument that requires non-negativity.

Two facts are worth keeping in mind:

- The MST is defined by the **sum** of its edge weights, not by the individual edges. A tree with one huge edge can still be optimal if every alternative is worse.
- An MST is not a shortest-path tree. The path between two vertices in an MST need not be the shortest path in the graph. Confusing the two is the source of many wrong answers.

---

## 2. The cut and cycle properties

Both classical algorithms rest on the same exchange argument. We need two definitions.

A **cut** is a partition of the vertices into two non-empty sets $S$ and $V \setminus S$. An edge **crosses** the cut if one endpoint is in $S$ and the other is outside. A cut is **trivial** if one side is empty; we only care about non-trivial cuts.

**Cut property.** For any cut, the lightest edge crossing the cut belongs to some MST. If several crossing edges tie for lightest, at least one of them belongs to some MST.

**Proof.** Let $e$ be a lightest crossing edge, and let $T$ be any MST. If $e \in T$, we are done. Otherwise, add $e$ to $T$. This creates exactly one cycle, and that cycle must cross the cut at least twice: once at $e$, and once at some other crossing edge $f$. Remove $f$. The result $T' = T + e - f$ is still a spanning tree, and its weight is

$$
w(T') = w(T) + w(e) - w(f) \le w(T),
$$

because $e$ is lightest among crossing edges, so $w(e) \le w(f)$. Since $T$ was minimum, $w(T') = w(T)$, and $T'$ is an MST containing $e$. $\square$

The proof also shows why ties are harmless: if $w(e) = w(f)$, the swap preserves optimality, so some MST contains $e$.

**Cycle property.** For any cycle, the **strictly heaviest** edge on it belongs to no MST. If several edges tie for heaviest, each of them may be excluded by some MST, but none is forced to be excluded.

**Proof.** Let $e$ be a strictly heaviest edge on a cycle $C$, and suppose an MST $T$ contains $e$. Remove $e$ from $T$. The tree splits into two components, and the cycle $C$ must cross the cut between them at some other edge $f$. Adding $f$ reconnects the tree, giving $T' = T - e + f$ with

$$
w(T') = w(T) - w(e) + w(f) < w(T),
$$

because $f$ is on the same cycle and $e$ is strictly heavier. That contradicts the minimality of $T$. Hence no MST contains $e$. $\square$

The two properties are duals. The cut property says "take the cheapest way across a boundary"; the cycle property says "never take the most expensive edge around a loop". Kruskal uses the first while scanning edges; Prim uses the first while growing a tree. The second is the key to uniqueness and to second-best trees.

A useful corollary: if all edge weights are distinct, the MST is unique. Every non-tree edge is the unique heaviest edge on the cycle it forms with the tree path, so the cycle property excludes it from every other MST. Section 7 shows that the converse is false: equal weights do not automatically imply multiple MSTs.

---

## 3. Kruskal's algorithm

Kruskal's algorithm sorts all edges by weight and considers them from cheapest to most expensive. It adds an edge if its endpoints are in different connected components of the edges chosen so far; otherwise the edge would close a cycle and is skipped. After $n-1$ additions the chosen edges form an MST.

The components are maintained with a disjoint-set union structure. The implementation is short:

```cpp
struct DSU {
    vector<int> p, sz;
    DSU(int n) : p(n + 1), sz(n + 1, 1) {
        for (int i = 1; i <= n; ++i) p[i] = i;
    }
    int find(int x) {
        while (p[x] != x) {
            p[x] = p[p[x]];
            x = p[x];
        }
        return x;
    }
    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        p[b] = a;
        sz[a] += sz[b];
        return true;
    }
};

sort(edges.begin(), edges.end(), cmp);   // by weight, ascending
DSU dsu(n);
long long total = 0;
int used = 0;
for (int i = 0; i < m; ++i) {
    if (dsu.unite(edges[i].u, edges[i].v)) {
        total += edges[i].w;
        ++used;
    }
}
```

**Correctness.** When Kruskal considers an edge $e = (u,v)$ whose endpoints are in different current components, let $S$ be the component containing $u$. Every edge crossing the cut $(S, V \setminus S)$ that is lighter than $e$ has already been considered. If any such edge existed, it would have connected $S$ to the outside, contradicting that $S$ is a current component. Therefore $e$ is a lightest edge crossing this cut, and the cut property says it is safe to add. By induction, every chosen edge belongs to some MST, and after $n-1$ edges the chosen set is a spanning tree of minimum weight.

**Complexity.** Sorting dominates: $O(m \log m)$. The DSU operations add $O(m\,\alpha(n))$, which is negligible. Memory is $O(n+m)$ for the edges and the DSU.

**Disconnected graphs.** If the graph is disconnected, the loop ends with fewer than $n-1$ edges. That is the minimum spanning forest; if the problem asks for a spanning tree, report that it is impossible. Do not assume the graph is connected just because the statement says "connect all cities" — the input may contain an impossible case, and many problems include one.

**Ties.** If several edges have the same weight, the order among them can change which MST is produced, but not its total weight. If the judge asks for a specific tree (for example, lexicographically smallest by endpoint labels), sort by `(weight, u, v)` and be prepared to justify the tie-breaking rule. If the judge only asks for the cost, any order works.

**Self-loops and parallel edges.** A self-loop always has both endpoints in the same component, so it is skipped; it can never be in a spanning tree. Parallel edges are handled naturally: the cheapest one may be chosen, and the others are skipped once the endpoints are connected. Both are common in real inputs and should not be filtered unless the problem explicitly says the graph is simple.

---

## 4. Prim's algorithm

Prim's algorithm grows a single tree from an arbitrary start vertex. At every step it adds the cheapest edge that connects a vertex inside the tree to a vertex outside it. The invariant is that the current edge set is a subtree of some MST.

With a priority queue, maintain `best[v]`, the cheapest known edge from $v$ to the current tree. Initially only the start has `best = 0`; every other vertex has infinity. Repeatedly extract the unused vertex with the smallest `best`, add it to the tree, and update its neighbours:

```cpp
vector<long long> best(n + 1, INF);
vector<char> used(n + 1, 0);
priority_queue<pair<long long, int>,
               vector<pair<long long, int>>,
               greater<pair<long long, int>>> pq;

best[1] = 0;
pq.push(make_pair(0, 1));
long long total = 0;
int added = 0;

while (!pq.empty()) {
    long long d = pq.top().first;
    int u = pq.top().second;
    pq.pop();
    if (used[u] || d != best[u]) continue;
    used[u] = 1;
    total += d;
    ++added;
    for (size_t i = 0; i < adj[u].size(); ++i) {
        int v = adj[u][i].first;
        long long w = adj[u][i].second;
        if (!used[v] && w < best[v]) {
            best[v] = w;
            pq.push(make_pair(w, v));
        }
    }
}
```

**Correctness.** At each step, let $S$ be the set of vertices already in the tree. The edge chosen for the next vertex $u$ is the cheapest edge from $u$ to $S$, and by the priority queue it is also the cheapest edge crossing the cut $(S, V \setminus S)$ among all candidates. The cut property says it is safe. By induction, the tree is contained in an MST, and when all vertices are added it is an MST.

**Complexity.** Every edge may cause one heap push, and each vertex is extracted once, so the heap version is $O((n+m)\log n)$ time and $O(n+m)$ memory. The dense version scans an array for the minimum and is $O(n^2 + m)$, which is better when $m$ is close to $n^2$ and $n$ is not too large.

**Disconnected graphs.** If the priority queue empties before all vertices are added, the graph is disconnected. The algorithm has built a spanning tree of the start's component; report impossibility if a full tree was required. The `added` counter is the number of vertices reached.

**Negative weights.** Prim works with negative weights. `best` can start at infinity and only decrease; there is no issue with a negative edge making a settled vertex cheaper, because the tree is grown by cut edges and the cut property does not require non-negative weights.

---

## 5. Kruskal versus Prim

Both algorithms compute an MST, and both are greedy applications of the cut property. The choice is mostly about the shape of the input.

| Situation | Prefer | Why |
|---|---|---|
| Sparse graph, $m = O(n)$ | Kruskal | Sorting $m$ edges is cheap; DSU is simple |
| Dense graph, $m = O(n^2)$ | Prim, array version | $O(n^2)$ avoids sorting $n^2$ edges and storing them |
| Edge list already available | Kruskal | No adjacency list needed |
| Weights computed on the fly | Prim | Kruskal needs all edges materialized |
| Need a minimum spanning forest | Either | Kruskal naturally stops with several components |
| Need to count or enumerate choices | Kruskal | The sorted edge order exposes ties |

Kruskal's memory can be a problem when the graph is implicit and has $O(n^2)$ edges: storing $4 \cdot 10^6$ edges is already hundreds of megabytes in some languages. Prim with an array of `best` values only needs $O(n)$ memory beyond the input, because it computes the weight of an edge when it needs it.

On the other hand, Prim needs an adjacency structure (or an $O(1)$ weight function) and a priority queue; Kruskal needs a DSU. Both are short. In a contest, Kruskal is usually the first choice for an explicit sparse graph, and Prim is the first choice for a complete geometric graph.

Neither algorithm is "more correct". With tied weights they may produce different MSTs with the same total cost. If the problem asks for a particular one, the tie-breaking rules matter; if it asks only for the cost, either is fine.

---

## 6. Solved Problem 1 — The Village Grid

> **Statement.** A rural district has $n$ villages numbered $1$ to $n$ and $m$ possible two-way roads. Road $i$ connects villages $a_i$ and $b_i$ and costs $c_i$ dollars to build. The district wants every village to be able to reach every other village using the roads it builds, directly or through other villages, and wants to spend as little as possible. Find the minimum total cost, or print `impossible` if the roads cannot connect all villages.
>
> The first line contains $n$ and $m$. The next $m$ lines contain $a_i$, $b_i$, and $c_i$. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $1 \le c_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

The requirement is exactly a spanning tree: all villages connected, and any extra road would only add cost. Kruskal sorts the roads by cost, adds a road whenever it joins two different components, and stops after $n-1$ roads. The DSU makes the component test nearly constant time. If fewer than $n-1$ roads can be added, the graph is disconnected.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

struct Edge {
    int u, v;
    ll w;
};

bool cmp(const Edge& a, const Edge& b) {
    return a.w < b.w;
}

struct DSU {
    vector<int> p, sz;
    DSU(int n) : p(n + 1), sz(n + 1, 1) {
        for (int i = 1; i <= n; ++i) p[i] = i;
    }
    int find(int x) {
        while (p[x] != x) {
            p[x] = p[p[x]];
            x = p[x];
        }
        return x;
    }
    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        p[b] = a;
        sz[a] += sz[b];
        return true;
    }
};

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<Edge> edges(m);
    for (int i = 0; i < m; ++i)
        scanf("%d %d %lld", &edges[i].u, &edges[i].v, &edges[i].w);
    sort(edges.begin(), edges.end(), cmp);

    DSU dsu(n);
    ll total = 0;
    int used = 0;
    for (int i = 0; i < m; ++i) {
        if (dsu.unite(edges[i].u, edges[i].v)) {
            total += edges[i].w;
            ++used;
        }
    }
    if (used != n - 1) puts("impossible");
    else printf("%lld\n", total);
    return 0;
}
```

**Input**

```text
5 7
1 2 4
1 3 1
2 3 2
2 4 5
3 4 8
4 5 3
1 5 10
```

**Output**

```text
11
```

Kruskal considers the roads in this order:

| Road | Cost | Action |
|---|---|---|
| $1$–$3$ | $1$ | add |
| $2$–$3$ | $2$ | add |
| $4$–$5$ | $3$ | add |
| $1$–$2$ | $4$ | skip: $1$ and $2$ already connected through $3$ |
| $2$–$4$ | $5$ | add |
| $3$–$4$ | $8$ | skip: already connected |
| $1$–$5$ | $10$ | skip: already connected |

The chosen roads cost $1 + 2 + 3 + 5 = 11$ and connect all five villages.

A second run shows the impossible case:

**Input**

```text
3 1
1 2 5
```

**Output**

```text
impossible
```

Only two villages can be connected, so a third remains isolated.

**Complexity.** $O(m \log m)$ time and $O(n+m)$ memory.

### The trap

The first trap is an `int` total. With $2 \cdot 10^{5}$ roads of cost $10^{9}$, the answer can reach $2 \cdot 10^{14}$; use `long long` for `total` and for edge weights. The second is forgetting the connectivity check: if the graph is disconnected, Kruskal silently returns a forest and the printed sum is not a spanning tree. Count the edges added and compare with $n-1$.

The third trap is a DSU that is 1-indexed in the array but 0-indexed in the input, or a `find` without path compression that becomes quadratic on a long chain. The fourth is sorting only by weight and assuming ties cannot matter; for the cost they do not, but for a specified tree they do. Finally, a self-loop must be skipped by the component test; it will never be added, but it should not crash the code.

</details>

---

## 7. When is the MST unique?

Distinct edge weights guarantee a unique MST. The proof is the cycle property: if $T$ and $T'$ are different MSTs, take an edge $e \in T \setminus T'$. Adding $e$ to $T'$ creates a cycle; since all weights are distinct, $e$ is either strictly heavier or strictly lighter than every other edge on that cycle. If it is strictly heavier, the cycle property says $e$ is in no MST, contradicting $e \in T$. If it is strictly lighter, the heaviest edge on the cycle is some $f \in T'$, and the cycle property says $f$ is in no MST, contradicting $f \in T'$. Both cases are impossible, so $T = T'$.

The converse is false. A path graph with all edge weights equal has exactly one spanning tree — the path itself — even though the weights tie. Uniqueness is about the **choices forced by the graph**, not about whether the weights are distinct.

The exact criterion comes from Kruskal. Process the edges in increasing weight, one **weight group** at a time. Before processing weight $w$, the edges of weight less than $w$ have already formed some components. Let $E_w$ be the edges of weight exactly $w$ whose endpoints lie in **different** current components; edges inside a component are useless at this weight. Build a multigraph $H_w$ whose vertices are the current components and whose edges are $E_w$. Then:

> The MST is unique if and only if $H_w$ is a forest for every weight $w$.

**Why.** Within one weight group, Kruskal may choose any maximal forest of $H_w$; all such forests have the same number of edges and the same total weight, and they connect the same components. If $H_w$ contains a cycle, dropping different edges of that cycle gives two different maximal forests, hence two different MSTs. If $H_w$ is a forest, every edge of $H_w$ is a bridge, so every edge is forced: omitting one would leave two components of $H_w$ disconnected at this weight, and no later (heavier) edge could reconnect them without increasing the total. Thus the choice is unique at every group, and the whole MST is unique. Parallel edges between the same two components form a cycle of length two, so they also imply non-uniqueness: either copy can be chosen.

The implementation detail that matters is the order of operations inside a group. You must test all edges of the group against the **components from before the group**, then union them. If you union into the main DSU as you go, a later edge of the same weight may see its endpoints already connected and be wrongly ignored, hiding a cycle. The standard trick is a temporary DSU over the current roots, reset after each group:

1. For every edge in the group, find its endpoints' main-DSU roots. If they are equal, skip the edge.
2. Add the two roots to a temporary DSU if they are new.
3. If the temporary union finds the roots already connected, the group has a cycle: the MST is not unique.
4. After the whole group is tested, union all its edges in the main DSU and reset the temporary structure.

This is $O(m \log m)$ overall, dominated by sorting. Section 8 puts it together.

---

## 8. Solved Problem 2 — The Unique Network

> **Statement.** A country has $n$ cities numbered $1$ to $n$ and $m$ possible two-way roads. Road $i$ connects $a_i$ and $b_i$ and costs $c_i$. The government will build a minimum-cost set of roads that connects all cities. Before signing the contract, the auditors want to know whether that minimum-cost network is **unique**. Print `unique` if exactly one minimum spanning tree exists, `multiple` if more than one exists, and `impossible` if no spanning tree exists at all.
>
> The first line contains $n$ and $m$. The next $m$ lines contain $a_i$, $b_i$, and $c_i$. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $1 \le c_i \le 10^{9}$. Parallel roads and roads from a city to itself may appear.

<details>
<summary>Solution</summary>

### Why this approach

Sort the roads by cost and process equal costs as a group. Within a group, only roads joining different current components matter. Build the temporary component graph and look for a cycle: a cycle means two different ways to choose the same number of roads at this cost, so the MST is not unique. A forest means every road in the group is forced. After testing the group, union its roads in the main DSU so the next group sees the correct components.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

struct Edge {
    int u, v;
    ll w;
};

bool cmp(const Edge& a, const Edge& b) {
    return a.w < b.w;
}

struct DSU {
    vector<int> p, sz;
    DSU(int n) : p(n + 1), sz(n + 1, 1) {
        for (int i = 1; i <= n; ++i) p[i] = i;
    }
    int find(int x) {
        while (p[x] != x) {
            p[x] = p[p[x]];
            x = p[x];
        }
        return x;
    }
    void unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return;
        if (sz[a] < sz[b]) swap(a, b);
        p[b] = a;
        sz[a] += sz[b];
    }
};

int tfind(vector<int>& tp, int x) {
    while (tp[x] != x) {
        tp[x] = tp[tp[x]];
        x = tp[x];
    }
    return x;
}

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<Edge> edges(m);
    for (int i = 0; i < m; ++i)
        scanf("%d %d %lld", &edges[i].u, &edges[i].v, &edges[i].w);
    sort(edges.begin(), edges.end(), cmp);

    DSU dsu(n);
    vector<int> tp(n + 1, -1);
    vector<int> touched;
    bool multiple = false;

    for (int i = 0; i < m; ) {
        int j = i;
        while (j < m && edges[j].w == edges[i].w) ++j;

        for (int k = i; k < j; ++k) {
            int a = dsu.find(edges[k].u);
            int b = dsu.find(edges[k].v);
            if (a == b) continue;
            if (tp[a] == -1) { tp[a] = a; touched.push_back(a); }
            if (tp[b] == -1) { tp[b] = b; touched.push_back(b); }
            int ra = tfind(tp, a);
            int rb = tfind(tp, b);
            if (ra == rb) multiple = true;
            else tp[ra] = rb;
        }

        for (int k = i; k < j; ++k) dsu.unite(edges[k].u, edges[k].v);
        for (size_t k = 0; k < touched.size(); ++k) tp[touched[k]] = -1;
        touched.clear();
        i = j;
    }

    int components = 0;
    for (int v = 1; v <= n; ++v)
        if (dsu.find(v) == v) ++components;

    if (components > 1) puts("impossible");
    else if (multiple) puts("multiple");
    else puts("unique");
    return 0;
}
```

**Input**

```text
4 4
1 2 1
2 3 2
3 4 3
1 4 3
```

**Output**

```text
multiple
```

The unique cheapest choices are $1$–$2$ at $1$ and $2$–$3$ at $2$. At weight $3$, the roads $3$–$4$ and $1$–$4$ both connect the component $\{1,2,3\}$ to city $4$. Either one completes a spanning tree of cost $6$, so the MST is not unique. In the temporary graph, both roads become parallel edges between the same two components, forming a cycle.

A second run shows the unique case:

**Input**

```text
4 3
1 2 1
2 3 2
3 4 3
```

**Output**

```text
unique
```

The graph itself is a path, so it has exactly one spanning tree. Each weight group has a single usable road, and the temporary graph is a forest.

A third run shows the disconnected case:

**Input**

```text
3 1
1 2 5
```

**Output**

```text
impossible
```

Two cities are connected, but the third is isolated; no spanning tree exists.

**Complexity.** $O(m \log m)$ time for the sort, plus $O(m\,\alpha(n))$ for the DSU work. Memory is $O(n+m)$.

### The trap

The most common wrong solution is to check whether all edge weights are distinct. That is sufficient for uniqueness, but not necessary: the path with equal weights is a counterexample. The group test is the correct criterion.

The second trap is unioning the current group into the main DSU **before** testing all its edges. Once an edge of the group connects two components, the next edge of the same weight may see its endpoints as already connected and be skipped, so the cycle is never detected. Test the whole group against the pre-group components, then union.

The third trap is resetting the temporary DSU incorrectly. Only the roots that were touched in this group should be reset; clearing the entire array each time is correct but slower, and forgetting to reset leaves stale parents that corrupt later groups. Parallel edges and self-loops are the fourth trap: a self-loop is skipped because both roots are equal, while parallel edges between the same components are exactly a two-cycle and must be reported as non-unique.

</details>

---

## 9. Bottleneck paths

A **bottleneck path** between $s$ and $t$ minimizes the maximum edge weight along the path. It is the right model when the cost of a route is set by its worst segment: the narrowest bridge, the lowest tunnel, the weakest cable, the highest risk.

The key fact is:

> The maximum edge on the MST path between $s$ and $t$ is the minimum possible bottleneck over all $s$–$t$ paths.

**Proof.** Let $e$ be the heaviest edge on the MST path $P$ between $s$ and $t$. Remove $e$ from the MST; the tree splits into components $A$ containing $s$ and $B$ containing $t$. Every $s$–$t$ path must cross the cut $(A,B)$ at some edge $f$. By the cut property, $e$ is a lightest edge crossing this cut — if a lighter crossing edge existed, replacing $e$ with it would produce a cheaper spanning tree. Therefore $w(f) \ge w(e)$, and every $s$–$t$ path has a bottleneck at least $w(e)$. The path $P$ achieves exactly $w(e)$. Hence $P$ is optimal.

Kruskal gives a direct algorithm. Sort the edges by weight and union them one by one. The first moment $s$ and $t$ become connected, the edge that just connected them has weight equal to the minimax bottleneck. Why? The edges processed so far are exactly the edges of weight at most $w$; if $s$ and $t$ are connected using them, there is a path with maximum at most $w$. The first such $w$ is minimal. This is the same as building the MST and reading the maximum edge on the tree path, without the tree.

```cpp
sort(edges.begin(), edges.end(), cmp);
DSU dsu(n);
for (int i = 0; i < m; ++i) {
    dsu.unite(edges[i].u, edges[i].v);
    if (dsu.same(s, t)) {
        printf("%lld\n", edges[i].w);
        return 0;
    }
}
puts("impossible");
```

If $s = t$, the answer is $0$: the empty path has no edges, and its maximum is conventionally zero. If the graph is disconnected, the loop ends without connecting $s$ and $t$.

The dual problem — maximize the minimum edge (the **widest path**) — is solved by the same argument with a maximum spanning tree, or by sorting edges in decreasing order and unioning until $s$ and $t$ connect. Do not mix the two: sorting ascending answers "smallest maximum", sorting descending answers "largest minimum".

---

## 10. Solved Problem 3 — The Bottleneck

> **Statement.** A rescue team must travel from base $s$ to camp $t$ through a mountain region with $n$ posts and $m$ two-way trails. Each trail $i$ connects posts $a_i$ and $b_i$ and has a danger level $d_i$. The danger of a route is the **maximum** danger level among the trails it uses. Find the minimum possible danger of a route from $s$ to $t$. If no route exists, print `impossible`.
>
> The first line contains $n$, $m$, $s$, and $t$. The next $m$ lines contain $a_i$, $b_i$, and $d_i$. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, $1 \le d_i \le 10^{9}$, and $1 \le s,t \le n$.

<details>
<summary>Solution</summary>

### Why this approach

The danger of a route is a maximum, not a sum, so Dijkstra's addition rule does not apply directly. But the minimax path has an MST characterization: the answer is the heaviest edge on the MST path between $s$ and $t$. Kruskal finds it without building the tree explicitly: sort the trails by danger, union them, and stop as soon as $s$ and $t$ are connected. The last trail added is the answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

struct Edge {
    int u, v;
    ll w;
};

bool cmp(const Edge& a, const Edge& b) {
    return a.w < b.w;
}

struct DSU {
    vector<int> p, sz;
    DSU(int n) : p(n + 1), sz(n + 1, 1) {
        for (int i = 1; i <= n; ++i) p[i] = i;
    }
    int find(int x) {
        while (p[x] != x) {
            p[x] = p[p[x]];
            x = p[x];
        }
        return x;
    }
    void unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return;
        if (sz[a] < sz[b]) swap(a, b);
        p[b] = a;
        sz[a] += sz[b];
    }
    bool same(int a, int b) {
        return find(a) == find(b);
    }
};

int main() {
    int n, m, s, t;
    scanf("%d %d %d %d", &n, &m, &s, &t);
    vector<Edge> edges(m);
    for (int i = 0; i < m; ++i)
        scanf("%d %d %lld", &edges[i].u, &edges[i].v, &edges[i].w);
    if (s == t) {
        puts("0");
        return 0;
    }
    sort(edges.begin(), edges.end(), cmp);

    DSU dsu(n);
    for (int i = 0; i < m; ++i) {
        dsu.unite(edges[i].u, edges[i].v);
        if (dsu.same(s, t)) {
            printf("%lld\n", edges[i].w);
            return 0;
        }
    }
    puts("impossible");
    return 0;
}
```

**Input**

```text
5 6 1 5
1 2 7
1 3 2
2 4 9
3 4 4
4 5 6
2 5 10
```

**Output**

```text
6
```

The trails in increasing danger are $1$–$3$ at $2$, $3$–$4$ at $4$, $4$–$5$ at $6$, $1$–$2$ at $7$, $2$–$4$ at $9$, and $2$–$5$ at $10$. After adding the first three, base $1$ and camp $5$ are connected through $1 \to 3 \to 4 \to 5$, whose maximum danger is $6$. Any route through the $1$–$2$ side must eventually use $2$–$4$ at $9$ or $2$–$5$ at $10$, so its maximum is at least $9$; $6$ is optimal.

**Complexity.** $O(m \log m)$ time and $O(n+m)$ memory.

### The trap

The first trap is to run ordinary Dijkstra with `d + w`. That minimizes the sum, not the maximum; the route with the smallest total danger can still contain a terrible segment. The second is to sort descending and report the first connection. Descending sorts answer the **widest** path problem (maximize the minimum), which is a different objective; here we want the smallest maximum, so ascending is correct.

The third trap is the case $s = t$. The union loop would never find a connection through a meaningful edge, and the answer should be $0$; handle it before sorting. The fourth is a disconnected graph: without the final `impossible`, the program falls off the loop and prints nothing. Finally, when two trails have equal danger, the order between them does not change the answer, but it can change which edge triggers the connection; the printed value is the same.

</details>

---

## 11. One free edge

A recurring variant gives one edge for free, or lets you build one new road at no cost. If the free edge can be placed **between any two vertices**, the optimal total cost is

$$
\text{MST cost} - \text{heaviest edge in the MST}.
$$

**Why.** Let $e$ be the heaviest edge of an MST $T$. Remove $e$; the tree splits into two components $A$ and $B$. Build the free edge between any vertex of $A$ and any vertex of $B$. The result connects all vertices with cost $w(T) - w(e)$.

No solution can save more. Consider any spanning tree $T'$ that uses a free edge $f = (u,v)$. Remove $f$ from $T'$; this splits the tree into two components $A$ and $B$. Let $g$ be the **cheapest** original edge crossing the cut $(A,B)$. Adding $g$ produces a spanning tree of the original graph with cost $w(T') + w(g)$. Since the MST is minimum, $w(T') + w(g) \ge w(T)$, so the saving is $w(T) - w(T') \le w(g)$.

The MST has some edge $h$ crossing $(A,B)$, and $h$ is a lightest crossing edge for this cut: if a cheaper crossing edge existed, adding it to the MST and removing $h$ would produce a cheaper spanning tree. Therefore $w(h) \le w(g)$. But $g$ was chosen as the cheapest crossing edge, so $w(g) \le w(h)$ as well, and $w(g) = w(h)$. Since $h$ is an MST edge, its weight is at most the heaviest MST edge. Hence the saving is at most the heaviest MST edge. The construction above attains that bound. $\square$

If the free edge must be an **existing** road made free, the problem is different: the best saving is the maximum, over all roads, of the heaviest edge on the MST path between its endpoints (or its own weight if it is already in the tree). That is a path-maximum query, not simply the heaviest tree edge. Read the wording carefully.

If the graph is disconnected, no spanning tree exists even with one free edge between two vertices: one free edge can reduce the number of components by at most one, so it can connect two components but not three or more. Report impossibility.

---

## 12. Solved Problem 4 — The Free Bridge

> **Statement.** A province has $n$ villages and $m$ existing two-way roads with construction costs. The national government will build **one new bridge for free** between any two villages, even if no road currently connects them. The province must then be able to connect all villages using the existing roads it pays for plus the free bridge. Find the minimum total cost the province must pay, or print `impossible` if even with the free bridge the villages cannot all be connected.
>
> The first line contains $n$ and $m$. The next $m$ lines contain $a_i$, $b_i$, and $c_i$. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $1 \le c_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Build an MST of the existing roads and record its heaviest edge. Removing that edge splits the tree into two sides; the free bridge can reconnect them at zero cost. The answer is the MST cost minus that heaviest edge. If the graph is disconnected, no spanning tree exists, and one free bridge cannot join more than two components, so the answer is impossible.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

struct Edge {
    int u, v;
    ll w;
};

bool cmp(const Edge& a, const Edge& b) {
    return a.w < b.w;
}

struct DSU {
    vector<int> p, sz;
    DSU(int n) : p(n + 1), sz(n + 1, 1) {
        for (int i = 1; i <= n; ++i) p[i] = i;
    }
    int find(int x) {
        while (p[x] != x) {
            p[x] = p[p[x]];
            x = p[x];
        }
        return x;
    }
    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        p[b] = a;
        sz[a] += sz[b];
        return true;
    }
};

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<Edge> edges(m);
    for (int i = 0; i < m; ++i)
        scanf("%d %d %lld", &edges[i].u, &edges[i].v, &edges[i].w);
    sort(edges.begin(), edges.end(), cmp);

    DSU dsu(n);
    ll total = 0, heaviest = 0;
    int used = 0;
    for (int i = 0; i < m; ++i) {
        if (dsu.unite(edges[i].u, edges[i].v)) {
            total += edges[i].w;
            heaviest = max(heaviest, edges[i].w);
            ++used;
        }
    }
    if (used != n - 1) {
        puts("impossible");
        return 0;
    }
    printf("%lld\n", total - heaviest);
    return 0;
}
```

**Input**

```text
5 7
1 2 4
1 3 1
2 3 2
2 4 5
3 4 8
4 5 3
1 5 10
```

**Output**

```text
6
```

The MST from Section 6 costs $11$ and uses the roads $1$–$3$ ($1$), $2$–$3$ ($2$), $4$–$5$ ($3$), and $2$–$4$ ($5$). The heaviest is $2$–$4$ at $5$. Remove it: the tree splits into $\{1,2,3\}$ and $\{4,5\}$. The free bridge joins the two sides, and the province pays $11 - 5 = 6$. Building the bridge anywhere else cannot save more than the heaviest edge, as the exchange argument in Section 11 shows.

**Complexity.** $O(m \log m)$ time and $O(n+m)$ memory.

### The trap

The first trap is to subtract the **cheapest** MST edge instead of the heaviest. The free bridge replaces one edge, and the best edge to replace is the most expensive one. The second is to assume the free bridge can fix a disconnected graph with three or more components; one edge reduces the component count by at most one, so two components can be joined, but three cannot. The connectivity check catches this.

The third trap is to require the free bridge to be an existing road. The statement says "between any two villages", so it can be a new connection; if the statement says "one existing road is free", the answer changes to a path-maximum problem. The fourth is the case $n=1$: the MST is empty, `heaviest` is $0$, and the answer is $0$; the code handles it without a special case, but a check that assumes at least one edge would not.

</details>

---

## 13. Dense and implicit graphs

Kruskal needs the edge list. When the graph is complete and the weight of an edge is computed from the endpoints, materializing all $O(n^2)$ edges is often impossible: for $n = 2 \cdot 10^{5}$ there are about $2 \cdot 10^{10}$ pairs, far beyond memory and time. Prim's array version avoids the edge list entirely.

The dense Prim maintains `best[v]`, the cheapest known edge from $v$ to the current tree, and repeatedly scans for the unused vertex with the smallest `best`. When a vertex $u$ joins the tree, every unused $v$ gets a candidate edge whose weight is computed on demand:

```cpp
vector<long long> best(n, INF);
vector<char> used(n, 0);
best[0] = 0;
long long total = 0;

for (int it = 0; it < n; ++it) {
    int u = -1;
    for (int v = 0; v < n; ++v)
        if (!used[v] && (u == -1 || best[v] < best[u])) u = v;
    used[u] = 1;
    total += best[u];
    for (int v = 0; v < n; ++v) {
        if (used[v]) continue;
        long long w = weight(u, v);   // computed, not stored
        if (w < best[v]) best[v] = w;
    }
}
```

The time is $O(n^2)$ and the extra memory is $O(n)$. For $n = 2000$, the inner loops perform about four million iterations, which is trivial. For $n = 10^4$, it is a hundred million iterations, which may still pass in C++ with a tight loop; beyond that, a different algorithm or a geometric sparsification is needed.

The canonical example is a set of points in the plane with Manhattan distance. The complete graph has $n(n-1)/2$ edges, but the dense Prim never stores them. The MST of the complete graph is exactly what the problem asks for, and no geometric structure is required. (For very large $n$, the Manhattan MST can be computed in $O(n \log n)$ using a sweep and a sparse set of candidate edges, but that is a specialized technique beyond this topic.)

Dense Prim also works for graphs given by a distance matrix, a grid of cells with movement costs, or any function `weight(u,v)` that can be evaluated in constant time. The only requirement is that the graph is undirected and connected; otherwise the scan may fail to find a vertex, and the `added` count reveals the disconnection.

**Comparison with Kruskal.** For $n = 2000$ and a complete graph, Kruskal would sort about two million edges: memory is manageable but the sort dominates. Dense Prim does four million simple operations and uses almost no extra memory. For a sparse graph, the reverse is true: Kruskal sorts only $m$ edges, while dense Prim would still scan $n$ vertices per step and waste time on the empty rows.

---

## 14. Solved Problem 5 — The Tower Network

> **Statement.** A telecommunications company wants to connect $n$ towers with cables. Tower $i$ stands at integer coordinates $(x_i, y_i)$. The cost of a cable between towers $i$ and $j$ is the Manhattan distance $|x_i - x_j| + |y_i - y_j|$. Cables can be laid between any pair of towers, and the network must connect all towers, directly or through other towers. Find the minimum total cable cost.
>
> The first line contains $n$. The next $n$ lines contain $x_i$ and $y_i$. Here $1 \le n \le 2000$ and $|x_i|, |y_i| \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

This is an MST on a complete graph with $n(n-1)/2$ edges. The graph is too large to materialize for the upper bound, but the edge weight is a simple function of two towers, so Prim's dense version computes weights on demand. Start from tower $1$, keep `best[v]` as the cheapest cable from $v$ to the growing tree, and add the closest tower at each step.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = (1LL << 62);

int main() {
    int n;
    scanf("%d", &n);
    vector<ll> x(n), y(n);
    for (int i = 0; i < n; ++i)
        scanf("%lld %lld", &x[i], &y[i]);

    vector<ll> best(n, INF);
    vector<char> used(n, 0);
    best[0] = 0;
    ll total = 0;

    for (int it = 0; it < n; ++it) {
        int u = -1;
        for (int i = 0; i < n; ++i)
            if (!used[i] && (u == -1 || best[i] < best[u])) u = i;
        used[u] = 1;
        total += best[u];
        for (int v = 0; v < n; ++v) {
            if (used[v]) continue;
            ll d = llabs(x[u] - x[v]) + llabs(y[u] - y[v]);
            if (d < best[v]) best[v] = d;
        }
    }
    printf("%lld\n", total);
    return 0;
}
```

**Input**

```text
4
0 0
1 0
0 1
1 1
```

**Output**

```text
3
```

The four towers are the corners of a unit square. The complete graph has six edges: four sides of length $1$ and two diagonals of length $2$. An MST uses three sides, for a total of $3$. Prim starts at $(0,0)$, adds $(1,0)$ at cost $1$, then $(0,1)$ at cost $1$, and finally $(1,1)$ at cost $1$ from either of the first two. The diagonal is never needed.

**Complexity.** $O(n^2)$ time and $O(n)$ extra memory. For $n = 2000$, the inner loops run about four million times.

### The trap

The first trap is to build all pairs and run Kruskal. For $n = 2000$, that is about two million edges, which is borderline but possible; for a slightly larger bound it becomes impossible. The dense Prim avoids the edge list entirely, and the problem's $n \le 2000$ is a strong hint that $O(n^2)$ is intended.

The second trap is integer overflow. Coordinates can differ by $2 \cdot 10^9$, so a single Manhattan distance can be $4 \cdot 10^9$, which does not fit in a signed 32-bit `int`. Use `long long` for coordinates, distances, and the total. The third trap is `abs` on `long long`: in some environments `abs` resolves to the `int` overload, so use `llabs` or `std::llabs`. The fourth is duplicate towers: their distance is $0$, which is valid, and the MST may use zero-cost edges; the algorithm handles them without a special case.

</details>

---

## 15. Complexity at a glance

| Task | Algorithm | Time | Memory |
|---|---|---|---|
| MST, sparse graph | Kruskal | $O(m \log m)$ | $O(n+m)$ |
| MST, sparse graph | Prim with heap | $O((n+m)\log n)$ | $O(n+m)$ |
| MST, dense graph | Prim with array | $O(n^2)$ | $O(n)$ |
| Minimum spanning forest | Kruskal | $O(m \log m)$ | $O(n+m)$ |
| Bottleneck path | Kruskal until connected | $O(m \log m)$ | $O(n+m)$ |
| Unique MST test | Kruskal by weight groups | $O(m \log m)$ | $O(n+m)$ |
| One free edge | MST minus heaviest edge | $O(m \log m)$ | $O(n+m)$ |
| Second-best MST | MST plus path maxima | $O(m \log n)$ typical | $O(n \log n)$ |

The sorting step dominates Kruskal and the bottleneck computation. The dense Prim is quadratic but has no sort and almost no extra memory. At $n,m = 2 \cdot 10^{5}$, Kruskal runs in well under a second; the dense Prim would be impossible, which is why the choice depends on the graph's density, not on which algorithm is "better".

---

## 16. Unsolved problems

Five problems: a second-best tree, pre-existing edges, a maximum-profit tree, a mandatory road, and a three-terminal Steiner tree.

### 16.1 The Second-Best Network

> A country has $n$ cities and $m$ two-way roads with positive costs. Find the total cost of a **second-best** spanning tree: a spanning tree whose total cost is strictly greater than the minimum, and as small as possible among all such trees. If no second-best spanning tree exists, print `-1`. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $1 \le c_i \le 10^{9}$.

### 16.2 The Power Grid

> A region has $n$ towns and $m$ possible power lines with construction costs. Some lines already exist and cost nothing to use; the rest must be paid for. Find the minimum total cost to connect all towns, or print `impossible`. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $0 \le c_i \le 10^{9}$.

### 16.3 The Maximum Profit Tree

> A company can build $m$ two-way links between $n$ offices. Link $i$ connects $a_i$ and $b_i$ and earns a profit $p_i$ if built. The company wants a connected network (a spanning tree) with the maximum possible total profit. Find that maximum profit, or print `impossible` if the offices cannot all be connected. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $1 \le p_i \le 10^{9}$.

### 16.4 The Two Capitals

> A country has $n$ cities and $m$ two-way roads with costs. The road between the two capitals $a$ and $b$ **must** be included in the network. Find the minimum total cost of a spanning tree that contains that road, or print `impossible`. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $1 \le c_i \le 10^{9}$.

### 16.5 The Three Towers

> A network has $n$ towers and $m$ two-way cables with lengths. Three towers $a$, $b$, and $c$ must be connected to each other, possibly through other towers; the remaining towers need not be connected. Find the minimum total cable length of a connected subgraph containing the three required towers. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $1 \le w_i \le 10^{9}$.

Problem 16.1 builds an MST, then considers every non-tree edge: adding it creates a cycle, and replacing the heaviest edge on the tree path that is **strictly lighter** than the non-tree edge gives a candidate second-best tree. The maximum over the tree path is obtained with binary lifting or heavy-light decomposition; the minimum candidate is the answer. If no candidate is strictly greater, no second-best tree exists.

Problem 16.2 is Kruskal with a head start: union the endpoints of every existing line before processing the paid lines, adding nothing to the cost. Problem 16.3 is the maximum spanning tree: sort the profits in decreasing order and use the same DSU, or negate the weights and run Kruskal. Problem 16.4 forces one road: union its endpoints first, add its cost, then run Kruskal on the remaining roads; if the forced road creates a cycle with cheaper roads, the contraction handles it correctly.

Problem 16.5 is the **Steiner tree** with three terminals. Run Dijkstra from each of $a$, $b$, and $c$, then minimize $d_a[v] + d_b[v] + d_c[v]$ over all vertices $v$. The optimal tree for three terminals has at most one branching vertex, and the minimum is attained at that vertex (or at one of the terminals when the tree is a path). This is a rare case where a Steiner tree is polynomial: for a general number of terminals it is NP-hard, but three is tractable.

---

## Key Takeaways

1. A spanning tree on $n$ vertices has exactly $n-1$ edges; it exists exactly when the graph is connected.
2. The cut property — the lightest edge across a cut is safe — is the common proof behind Kruskal and Prim.
3. The cycle property — the strictly heaviest edge on a cycle belongs to no MST — explains uniqueness and second-best trees.
4. Kruskal sorts edges and uses DSU; it is $O(m \log m)$ and the natural choice for sparse explicit graphs.
5. Prim grows one tree from a start vertex; the heap version is $O((n+m)\log n)$, the dense array version $O(n^2)$.
6. Distinct weights imply a unique MST, but equal weights do not imply multiple MSTs.
7. The MST is unique exactly when every equal-weight group forms a forest on the current components.
8. The minimax path between two vertices is the heaviest edge on their MST path; Kruskal until connection finds it.
9. One free edge between any two vertices saves exactly the heaviest MST edge.
10. Dense Prim computes edge weights on demand, avoiding the $O(n^2)$ edge list.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| wrong total | `int` sum overflow | use `long long` for weights and totals |
| forest printed as a tree | graph disconnected | count edges and compare with $n-1$ |
| unique test says `unique` for a tied triangle | only checked distinct weights | equal-weight group cycle test |
| unique test misses a cycle | unioned the group before testing | test against pre-group components |
| bottleneck answer too large | sorted descending | sort ascending for smallest maximum |
| bottleneck answer too small | mixed maximin and minimax | decide whether the objective is max-min or min-max |
| free-edge answer too high | subtracted the cheapest edge | subtract the heaviest MST edge |
| free-edge answer on disconnected graph | assumed one free edge fixes everything | one edge joins at most two components |
| dense Prim is slow | used a heap on a complete graph | use the $O(n^2)$ array version |
| distance overflows | `int` Manhattan distance | `long long` and `llabs` |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Village Grid | Kruskal with DSU | 6 |
| 2 | The Unique Network | equal-weight group cycle test | 8 |
| 3 | The Bottleneck | minimax path via Kruskal | 10 |
| 4 | The Free Bridge | MST minus heaviest edge | 12 |
| 5 | The Tower Network | dense Prim on an implicit complete graph | 14 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Second-Best Network | $n,m \le 2 \cdot 10^{5}$ | non-tree edge plus path maximum |
| 2 | The Power Grid | $n,m \le 2 \cdot 10^{5}$ | pre-union existing lines |
| 3 | The Maximum Profit Tree | $n,m \le 2 \cdot 10^{5}$ | maximum spanning tree |
| 4 | The Two Capitals | $n,m \le 2 \cdot 10^{5}$ | contract a mandatory edge |
| 5 | The Three Towers | $n,m \le 2 \cdot 10^{5}$ | three Dijkstras, min sum |

---

## Next Up

Topic 06 leaves graph theory and returns to data structures, starting with **sorted sets and custom comparators**. The DSU and priority queue from the last two topics are already ordered containers in disguise; the next topic makes the ordering explicit, shows how to store keys that are not numbers, and uses `lower_bound` and `upper_bound` to answer predecessor and successor queries in logarithmic time.

