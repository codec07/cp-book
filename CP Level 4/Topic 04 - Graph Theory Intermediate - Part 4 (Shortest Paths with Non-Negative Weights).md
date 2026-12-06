# Topic 04 — Graph Theory Intermediate Part 4: Shortest Paths with Non-Negative Weights

BFS answers the question "how many edges?" Dijkstra answers the question "how much does it cost?" The difference sounds small, but it changes the shape of the algorithm completely: the queue becomes a priority queue, the layer argument becomes an exchange argument, and the correctness proof acquires its first real hypothesis — every edge weight must be non-negative.

This is the topic where the container is the algorithm. The same relaxation step, run from a FIFO queue, a stack, or a heap, produces three different searches; only the heap produces shortest paths in a weighted graph. Once that is clear, the variants follow naturally: a coupon adds a second layer, a grid adds implicit edges, a required bridge needs two runs, and a time window replaces addition with waiting.

> **Prerequisites:** BFS and the layer argument from Topic 01, adjacency lists, the binary heap behind `priority_queue`, and the idea of a relaxation from the DP chapter.
>
> **You will be able to:** implement Dijkstra with lazy deletion and path reconstruction; prove the greedy invariant and state exactly where non-negative weights are used; run Dijkstra on an augmented state graph; handle grids, required edges, and time-dependent roads; and recognise when the problem has left Dijkstra's domain.

---

## 1. Why BFS is not enough

In an unweighted graph every edge costs one, so the number of edges on a path is its cost. BFS explores vertices in nondecreasing number of edges, and the first time it reaches a vertex it has found the minimum. That is the entire proof, and it depends on a single fact: all edges have the same weight.

Put different prices on the edges and the fact disappears. Consider three vertices:

- a direct road from $s$ to $t$ costing $100$;
- a road from $s$ to $a$ costing $1$;
- a road from $a$ to $t$ costing $1$.

BFS reaches $t$ in one edge and declares the direct road optimal. The actual cheapest route costs $2$ and uses two edges. "Fewest edges" and "smallest total weight" are different objectives.

Formally, the **weight** of a path is the sum of its edge weights, and the **distance** $\delta(s,v)$ is the minimum weight of an $s$–$v$ path. In an unweighted graph $\delta$ counts edges; in a weighted graph it sums prices, times, lengths, risks, or whatever the edge carries. The rest of this topic assumes every weight is **non-negative**. Section 13 shows what happens when that assumption fails.

The BFS layer argument also fails in a subtler way. Even if a vertex is reached with few edges, there may be an undiscovered path with more edges but a smaller sum. The queue has no way to compare the two, because it stores only the number of edges. We need a container that always returns the currently cheapest unfinished vertex. That container is a priority queue.

---

## 2. The greedy invariant

Dijkstra maintains two objects:

- `dist[v]`, the smallest path weight found so far — an upper bound on $\delta(s,v)$;
- a set $S$ of **settled** vertices whose distance is known to be final.

Initially $S$ is empty, `dist[s] = 0`, and every other `dist` is infinity. Each step removes the unsettled vertex $u$ with the smallest `dist`, adds it to $S$, and relaxes every edge $u \to v$:

$$
\text{if } \mathrm{dist}[u] + w(u,v) < \mathrm{dist}[v], \quad
\mathrm{dist}[v] \leftarrow \mathrm{dist}[u] + w(u,v).
$$

The claim is that when $u$ leaves the priority queue, `dist[u] = δ(s,u)`.

**Proof.** Suppose the claim fails, and let $u$ be the first vertex settled with `dist[u] > δ(s,u)`. Take a true shortest path $P$ from $s$ to $u$. Let $x$ be the last vertex of $P$ that is already settled when $u$ is chosen, and let $y$ be the next vertex on $P$ after $x$. Such an $x$ exists because $s$ is settled at the start, and $y$ is unsettled because $x$ was the last settled vertex on $P$.

When $x$ was settled, the edge $x \to y$ was relaxed, so

$$
\mathrm{dist}[y] \le \mathrm{dist}[x] + w(x,y) = \delta(s,x) + w(x,y) = \delta(s,y).
$$

The equality uses the induction hypothesis on $x$: $x$ was settled before $u$, so its distance was correct. The last equality uses the fact that the prefix of a shortest path is shortest.

Because $y$ lies on a shortest path from $s$ to $u$ and all weights are non-negative, the remaining suffix from $y$ to $u$ costs at least zero, so $\delta(s,y) \le \delta(s,u)$. Chaining,

$$
\mathrm{dist}[u] \le \mathrm{dist}[y] \le \delta(s,u),
$$

where the first inequality holds because $u$ was chosen as the unsettled vertex of minimum `dist`. But `dist[u]` is the weight of some actual $s$–$u$ path, so `dist[u] ≥ δ(s,u)`. Hence `dist[u] = δ(s,u)`, contradicting the assumption.

This is the whole algorithm. Everything else is implementation.

**Where non-negativity enters.** The step $\delta(s,y) \le \delta(s,u)$ uses the suffix cost being at least zero. With a negative edge later on the path, a vertex that looks farther could actually lead to a cheaper route, and settling it early would be wrong. Section 13 gives the standard counterexample.

A useful consequence: Dijkstra settles vertices in nondecreasing order of distance. If $u$ is settled before $v$, then $\delta(s,u) \le \delta(s,v)$. This is why the algorithm can stop as soon as the target is settled, and why the priority queue order is meaningful.

---

## 3. The priority queue implementation

The standard contest implementation stores pairs `(distance, vertex)` in a min-heap. When a vertex's distance improves, a new pair is pushed; old pairs remain in the heap and are discarded later. This is called **lazy deletion**: there is no decrease-key operation, and no need for one.

```cpp
typedef long long ll;
const ll INF = (1LL << 62);

vector<ll> dist(n + 1, INF);
priority_queue<pair<ll, int>, vector<pair<ll, int>>,
               greater<pair<ll, int>>> pq;

dist[s] = 0;
pq.push(make_pair(0, s));

while (!pq.empty()) {
    ll d = pq.top().first;
    int u = pq.top().second;
    pq.pop();
    if (d != dist[u]) continue;          // stale entry

    for (size_t i = 0; i < adj[u].size(); ++i) {
        int v = adj[u][i].first;
        ll w = adj[u][i].second;
        if (dist[v] > d + w) {
            dist[v] = d + w;
            pq.push(make_pair(dist[v], v));
        }
    }
}
```

The stale check `if (d != dist[u]) continue;` is what keeps lazy deletion efficient. Distances only decrease, so an old pair has `d > dist[u]` and is skipped. If you forget the check, the pure relaxation loop still computes correct distances on a non-negative graph — a worse label cannot improve a vertex that the better label will reach — but it processes obsolete entries and can waste time proportional to the number of pushes. The check matters even more if you add a `settled` flag: a stale entry must be discarded **before** the flag is set, or a vertex can be finalised with an old distance.

**Path reconstruction.** Store a parent whenever a relaxation succeeds:

```cpp
if (dist[v] > d + w) {
    dist[v] = d + w;
    par[v] = u;
    pq.push(make_pair(dist[v], v));
}
```

At the end, follow `par` backwards from the target and reverse the result. The parent pointers describe a **shortest-path tree**: every vertex except the source has exactly one parent, and the tree path from $s$ to $v$ has weight `dist[v]`. The tree may change during the run; only the final pointers matter. If a vertex is unreachable, its parent stays at the sentinel and its distance stays infinity.

**Complexity.** Each successful relaxation pushes one heap entry, so there are at most $O(m)$ entries. Each heap operation costs $O(\log m)$, and each vertex is settled once. With a binary heap the total is

$$
O((n+m)\log n)
$$

time and $O(n+m)$ memory. On a sparse graph with $m = O(n)$, this is $O(n\log n)$; on a dense graph with $m = O(n^2)$, it is $O(n^2\log n)$.

**The dense alternative.** If $n$ is at most a few thousand and $m$ is close to $n^2$, scanning an array for the minimum unsettled vertex avoids the heap:

```cpp
for (int it = 0; it < n; ++it) {
    int u = -1;
    for (int v = 1; v <= n; ++v)
        if (!used[v] && (u == -1 || dist[v] < dist[u])) u = v;
    if (u == -1 || dist[u] == INF) break;
    used[u] = 1;
    for (size_t i = 0; i < adj[u].size(); ++i) {
        int v = adj[u][i].first;
        ll w = adj[u][i].second;
        if (dist[v] > dist[u] + w) dist[v] = dist[u] + w;
    }
}
```

This is $O(n^2 + m)$ and often faster than the heap when the graph is dense. The heap version is the default because most contest graphs are sparse.

**Integer width.** Use `long long` for distances whenever weights can be large or paths can be long. A graph with $2 \cdot 10^5$ edges of weight $10^9$ has paths up to $2 \cdot 10^{14}$, which overflows a 32-bit `int`. Set infinity to something like $4 \cdot 10^{18}$ and never add to it: only settled vertices with finite distance are relaxed, so `d + w` is safe.

---

## 4. Solved Problem 1 — The Freight Route

> **Statement.** A freight company operates $n$ warehouses numbered $1$ to $n$ and $m$ two-way roads. Road $i$ connects warehouses $a_i$ and $b_i$ and charges a toll of $c_i$ dollars per trip. A truck must travel from warehouse $s$ to warehouse $t$. Find the minimum total toll it can pay, and print one route that achieves it. If $t$ cannot be reached from $s$, print `-1`.
>
> The first line contains $n$, $m$, $s$, and $t$. The next $m$ lines each contain $a_i$, $b_i$, and $c_i$. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, $1 \le c_i \le 10^{9}$, and $1 \le s,t \le n$. If several routes tie, any one of them is accepted.

<details>
<summary>Solution</summary>

### Why this approach

The roads have different tolls, so the number of roads is irrelevant; the total toll is the path weight. Every toll is positive, so Dijkstra's greedy invariant applies. The parent array gives one shortest route, and the stale check keeps the heap from reprocessing obsolete distances.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = (1LL << 62);

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<vector<pair<int, ll>>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v;
        ll w;
        scanf("%d %d %lld", &u, &v, &w);
        adj[u].push_back(make_pair(v, w));
        adj[v].push_back(make_pair(u, w));
    }
    int s, t;
    scanf("%d %d", &s, &t);

    vector<ll> dist(n + 1, INF);
    vector<int> par(n + 1, 0);
    priority_queue<pair<ll, int>, vector<pair<ll, int>>, greater<pair<ll, int>>> pq;
    dist[s] = 0;
    pq.push(make_pair(0, s));
    while (!pq.empty()) {
        ll d = pq.top().first;
        int u = pq.top().second;
        pq.pop();
        if (d != dist[u]) continue;
        for (size_t i = 0; i < adj[u].size(); ++i) {
            int v = adj[u][i].first;
            ll w = adj[u][i].second;
            if (dist[v] > d + w) {
                dist[v] = d + w;
                par[v] = u;
                pq.push(make_pair(dist[v], v));
            }
        }
    }

    if (dist[t] == INF) {
        puts("-1");
        return 0;
    }
    printf("%lld\n", dist[t]);
    vector<int> path;
    for (int v = t; v != 0; v = par[v]) path.push_back(v);
    reverse(path.begin(), path.end());
    for (size_t i = 0; i < path.size(); ++i)
        printf("%d%c", path[i], i + 1 == path.size() ? '\n' : ' ');
    return 0;
}
```

**Input**

```text
6 9
1 2 7
1 3 9
1 6 14
2 3 10
2 4 15
3 4 11
3 6 2
4 5 6
5 6 9
1 5
```

**Output**

```text
20
1 3 6 5
```

The winning route is $1 \to 3 \to 6 \to 5$ with toll $9 + 2 + 9 = 20$. The direct-looking route $1 \to 3 \to 4 \to 5$ costs $9 + 11 + 6 = 26$, and $1 \to 2 \to 4 \to 5$ costs $7 + 15 + 6 = 28$. The road $1 \to 6$ is cheap at $14$, but it leads to $6$ from which the only exit is $6 \to 5$ at $9$, for $23$; the detour through $3$ wins by $3$.

A second run shows the unreachable case:

**Input**

```text
3 1
1 2 5
1 3
```

**Output**

```text
-1
```

Warehouse $3$ is isolated, so its distance stays at infinity and the parent walk is never attempted.

**Complexity.** $O((n+m)\log n)$ time and $O(n+m)$ memory.

### The trap

The classic wrong answer is to use `int` for `dist`. With $2 \cdot 10^5$ edges of weight $10^9$, a path can reach $2 \cdot 10^{14}$, and an `int` wraps to a negative number. The second trap is dropping the stale check and then adding a `settled` flag without ordering the two. In the pure loop above, an obsolete entry cannot produce a distance that is too small, so the answer stays correct; it only costs time. But if you mark a vertex settled as soon as any entry is popped, a stale entry can finalise it too early. Discard stale entries before settling.

The third trap is path reconstruction on an unreachable target. If `dist[t]` is infinity, the parent chain may not reach $s$, and a naive loop can walk past the array. Check reachability first. Finally, remember that the input here is undirected; if the statement says one-way, remove the second `push_back` and the problem changes completely.

</details>

---

## 5. Dijkstra with extra state

Many problems are not about the vertex alone. A route may depend on whether a discount has been used, how much fuel is left, how many free edges remain, or what the parity of the path is. The trick is to make that information part of the vertex.

Build a **layered graph**. A state is a pair $(v, k)$, where $v$ is the current vertex and $k$ is the extra information. For every original edge $u \to v$ of weight $w$, add transitions:

- $(u,k) \to (v,k)$ with cost $w$ — use the edge normally;
- $(u,k) \to (v,k+1)$ with some modified cost — use a special resource.

Run ordinary Dijkstra on the state graph. The number of states is $n \cdot K$ if $k$ has $K$ values, and the number of transitions is at most $m \cdot K$. The complexity becomes $O(K(n+m)\log(Kn))$.

The important point is that the extra information must be **finite and small**. "How much money have I spent?" is not a good state if the budget is $10^9$; "have I used the coupon?" is, because it has two values. The next problem is the smallest useful example.

---

## 6. Solved Problem 2 — The Courier's Coupon

> **Statement.** A courier must deliver a parcel from city $1$ to city $n$. There are $m$ one-way roads; road $i$ goes from $a_i$ to $b_i$ and costs $c_i$ dollars. The courier also has a single coupon that makes **one** road free. The coupon may be used on at most one road, or not at all. Find the minimum total cost of a trip from $1$ to $n$.
>
> The first line contains $n$ and $m$. The next $m$ lines contain $a_i$, $b_i$, and $c_i$. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $1 \le c_i \le 10^{9}$. It is guaranteed that $n$ is reachable from $1$ in the original graph.

<details>
<summary>Solution</summary>

### Why this approach

The only extra information is whether the coupon has been used. That gives two layers: state $(v,0)$ means "at $v$, coupon unused", and $(v,1)$ means "at $v$, coupon used". A normal road keeps the layer and adds its cost; using the coupon moves from layer $0$ to layer $1$ and adds nothing. Dijkstra over the $2n$ states finds the cheapest way to reach each state, and the answer is the cheaper of $(n,0)$ and $(n,1)$.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = (1LL << 62);

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<vector<pair<int, ll>>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v;
        ll w;
        scanf("%d %d %lld", &u, &v, &w);
        adj[u].push_back(make_pair(v, w));
    }
    int s = 1, t = n;

    vector<vector<ll>> dist(n + 1, vector<ll>(2, INF));
    priority_queue<pair<ll, pair<int, int>>, vector<pair<ll, pair<int, int>>>,
                   greater<pair<ll, pair<int, int>>>> pq;
    dist[s][0] = 0;
    pq.push(make_pair(0, make_pair(s, 0)));
    while (!pq.empty()) {
        ll d = pq.top().first;
        int u = pq.top().second.first;
        int used = pq.top().second.second;
        pq.pop();
        if (d != dist[u][used]) continue;
        for (size_t i = 0; i < adj[u].size(); ++i) {
            int v = adj[u][i].first;
            ll w = adj[u][i].second;
            if (dist[v][used] > d + w) {
                dist[v][used] = d + w;
                pq.push(make_pair(dist[v][used], make_pair(v, used)));
            }
            if (!used && dist[v][1] > d) {
                dist[v][1] = d;
                pq.push(make_pair(dist[v][1], make_pair(v, 1)));
            }
        }
    }
    ll answer = min(dist[t][0], dist[t][1]);
    if (answer == INF) puts("-1");
    else printf("%lld\n", answer);
    return 0;
}
```

**Input**

```text
4 4
1 2 10
2 4 10
1 3 1
3 4 100
1 4
```

**Output**

```text
1
```

The cheapest trip without the coupon is $1 \to 2 \to 4$ for $20$. With the coupon, the same trip can make the $2 \to 4$ road free and cost $10$, but the trip $1 \to 3 \to 4$ is better: pay $1$ for $1 \to 3$, then use the coupon on the $100$-dollar road $3 \to 4$. The answer is $1$.

The direct road does not exist in this test; if it did, the coupon could make it free, which is why the statement says at most one road and permits not using the coupon at all.

**Complexity.** There are $2n$ states and at most $2m$ transitions. Dijkstra runs in $O((n+m)\log n)$ time and $O(n+m)$ memory, with a constant factor of two for the layers.

### The trap

The most common mistake is to apply the coupon to every edge. If the relaxation `dist[v][1] = min(dist[v][1], d)` is written with `used` already equal to $1$, the coupon is reused indefinitely and the answer collapses to a BFS-like minimum. The guard `!used` is essential.

The second trap is to return `dist[t][0]` only. The optimal trip may use the coupon, so the answer is the minimum of both layers. The third is to use the coupon on a road that is not on the chosen path — the state graph prevents this automatically, because the zero-cost transition is only taken when the edge is traversed. Finally, if `s == t`, the answer is $0$; the initialization already handles it, but a special case that assumes at least one road can fail.

</details>

---

## 7. Dijkstra on grids

A grid is a graph whose vertices are cells and whose edges connect neighbours. The edges are rarely written down; they are generated during the search. Dijkstra does not care whether the graph is explicit or implicit, as long as the transition function is cheap.

Three details decide whether the solution is correct:

1. **What is the edge weight?** It might be the value of the destination cell, the absolute height difference, the time to cross, or $1$ for open and $0$ for empty. The start cell's cost is a convention that must match the statement exactly.
2. **Four or eight directions?** Up, down, left, right is four; diagonals make eight. A diagonal move may cost $\sqrt{2}$ or the same as a straight move, depending on the story.
3. **How large is the state?** An $n \times m$ grid has $nm$ vertices and at most $4nm$ edges. Dijkstra costs $O(nm \log(nm))$, which is comfortable for $nm \le 10^6$ but not for $10^8$.

If every edge weight is $0$ or $1$, **0-1 BFS** replaces the heap with a deque: push a $0$-weight neighbour to the front and a $1$-weight neighbour to the back. The distance order is still maintained, and the complexity drops to $O(nm)$. If the weights are small integers, Dial's algorithm uses an array of buckets; the heap is rarely worth optimizing unless the limits demand it.

A grid also makes overflow easy to miss. A $1000 \times 1000$ grid with cell values up to $10^9$ has paths up to $10^{15}$, so use `long long`.

---

## 8. Solved Problem 3 — The Weighted Maze

> **Statement.** An explorer stands in an $n \times m$ grid. Cell $(i,j)$ contains a positive integer $c_{i,j}$, the effort needed to enter it. The explorer starts at the top-left cell $(1,1)$ and wants to reach the bottom-right cell $(n,m)$, moving up, down, left, or right. The starting cell costs nothing; every move into a cell costs the value printed in the destination cell. Find the minimum total effort of a route to $(n,m)$.
>
> The first line contains $n$ and $m$. The next $n$ lines each contain $m$ integers. Here $1 \le n,m \le 1000$ and $1 \le c_{i,j} \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

The grid is a graph with one vertex per cell and up to four outgoing edges per cell. The weight of the move from a cell to its neighbour is the neighbour's value. All values are positive, so Dijkstra applies. The distance array is two-dimensional, and the priority queue stores `(distance, row, column)`.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = (1LL << 62);

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<vector<ll>> cost(n, vector<ll>(m));
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < m; ++j)
            scanf("%lld", &cost[i][j]);

    vector<vector<ll>> dist(n, vector<ll>(m, INF));
    priority_queue<pair<ll, pair<int, int>>, vector<pair<ll, pair<int, int>>>,
                   greater<pair<ll, pair<int, int>>>> pq;
    dist[0][0] = 0;
    pq.push(make_pair(0, make_pair(0, 0)));
    int dr[4] = {1, -1, 0, 0};
    int dc[4] = {0, 0, 1, -1};
    while (!pq.empty()) {
        ll d = pq.top().first;
        int r = pq.top().second.first;
        int c = pq.top().second.second;
        pq.pop();
        if (d != dist[r][c]) continue;
        for (int k = 0; k < 4; ++k) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nr >= n || nc < 0 || nc >= m) continue;
            ll nd = d + cost[nr][nc];
            if (nd < dist[nr][nc]) {
                dist[nr][nc] = nd;
                pq.push(make_pair(nd, make_pair(nr, nc)));
            }
        }
    }
    printf("%lld\n", dist[n - 1][m - 1]);
    return 0;
}
```

**Input**

```text
4 4
1 9 1 1
1 9 1 9
1 1 1 9
9 9 9 1
```

**Output**

```text
14
```

The cheapest route is

$$
(1,1) \to (2,1) \to (3,1) \to (3,2) \to (3,3) \to (3,4) \to (4,4),
$$

paying $1 + 1 + 1 + 1 + 9 + 1 = 14$. The top row also has a cheap prefix, but it runs into the column of $9$s; the bottom row is worse. The start cell's value $1$ is not paid.

**Complexity.** $O(nm \log(nm))$ time and $O(nm)$ memory.

### The trap

The most common error is to count the starting cell. The statement says the starting cell is free, so `dist[0][0]` must be $0$, not `cost[0][0]`. If the statement says the start costs its value, add it once at the beginning; either convention is fine, but it must match the judge.

The second trap is using BFS because the grid looks unweighted. The values are not all equal, so BFS finds the route with the fewest cells, not the smallest effort. The third is forgetting that the target's value is paid when you enter it; the code adds `cost[nr][nc]` for every move, including the final one, which is correct for this statement. Finally, `int` overflows when a long route accumulates many $10^9$ cells.

</details>

---

## 9. Two Dijkstras and a required edge

A family of problems asks for the shortest route that must use a particular road, visit a particular city, or pass through a particular checkpoint. The checkpoint version has a clean decomposition: the best route through a vertex $x$ is

$$
\delta(s,x) + \delta(x,t),
$$

and the answer is the minimum over all candidate checkpoints. Two Dijkstras — one from $s$, one from $t$ — suffice.

A required **edge** $(a,b)$ with weight $w$ is similar, but the edge has two orientations. Any route that uses it has the form

$$
s \to a \to b \to t
\quad\text{or}\quad
s \to b \to a \to t,
$$

so the answer is

$$
\min\bigl(\delta(s,a) + w + \delta(b,t),\;
          \delta(s,b) + w + \delta(a,t)\bigr).
$$

For an undirected graph, $\delta(b,t) = \delta(t,b)$, so two Dijkstras from $s$ and $t$ are enough. For a directed graph, $\delta(b,t)$ is the distance **to** $t$ in the original graph, which is the distance from $t$ to $b$ in the reversed graph. Run the second Dijkstra on the reversed adjacency list.

Does the formula allow the route to use the required edge twice, or to repeat vertices? Yes, and that is harmless. The concatenation of a shortest $s$–$a$ path, the edge, and a shortest $b$–$t$ path is a valid walk; it may repeat vertices, but its cost is exactly the formula. Conversely, any walk that uses the edge at least once can be split at one occurrence into a prefix and a suffix, whose costs are at least the corresponding shortest distances. So the minimum over walks is exactly the formula. If the problem insists on a **simple** path, the decomposition is no longer valid without extra work, because the prefix and suffix might share vertices; check the wording carefully.

---

## 10. Solved Problem 4 — The Mandatory Bridge

> **Statement.** A district has $n$ towns and $m$ two-way roads. Road $i$ connects towns $a_i$ and $b_i$ and has toll $c_i$. The mayor requires every official route from town $s$ to town $t$ to cross a specific bridge between towns $u$ and $v$. Find the minimum total toll of a route from $s$ to $t$ that uses that bridge at least once, in either direction. If no such route exists, print `-1`.
>
> The first line contains $n$ and $m$. The next $m$ lines contain $a_i$, $b_i$, and $c_i$. The next line contains $s$ and $t$. The final line contains $u$, $v$, and $w$, where $w$ is the toll of the required bridge and the same road appears in the list above. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, $1 \le c_i,w \le 10^{9}$, and all towns are distinct where the statement requires it.

<details>
<summary>Solution</summary>

### Why this approach

Run Dijkstra from $s$ to get distances `ds`, and from $t$ to get distances `dt`. A route that crosses the bridge from $u$ to $v$ costs `ds[u] + w + dt[v]`; a route that crosses from $v$ to $u$ costs `ds[v] + w + dt[u]`. Take the smaller of the two, checking that both pieces are finite. The graph is undirected, so the two runs use the same adjacency list.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = (1LL << 62);

vector<ll> dijkstra(int n, const vector<vector<pair<int, ll>>>& adj, int source) {
    vector<ll> dist(n + 1, INF);
    priority_queue<pair<ll, int>, vector<pair<ll, int>>, greater<pair<ll, int>>> pq;
    dist[source] = 0;
    pq.push(make_pair(0, source));
    while (!pq.empty()) {
        ll d = pq.top().first;
        int u = pq.top().second;
        pq.pop();
        if (d != dist[u]) continue;
        for (size_t i = 0; i < adj[u].size(); ++i) {
            int v = adj[u][i].first;
            ll w = adj[u][i].second;
            if (dist[v] > d + w) {
                dist[v] = d + w;
                pq.push(make_pair(dist[v], v));
            }
        }
    }
    return dist;
}

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<vector<pair<int, ll>>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v;
        ll w;
        scanf("%d %d %lld", &u, &v, &w);
        adj[u].push_back(make_pair(v, w));
        adj[v].push_back(make_pair(u, w));
    }
    int s, t;
    scanf("%d %d", &s, &t);
    int eu, ev;
    ll ew;
    scanf("%d %d %lld", &eu, &ev, &ew);

    vector<ll> ds = dijkstra(n, adj, s);
    vector<ll> dt = dijkstra(n, adj, t);
    ll answer = INF;
    if (ds[eu] != INF && dt[ev] != INF && ds[eu] + ew + dt[ev] < answer)
        answer = ds[eu] + ew + dt[ev];
    if (ds[ev] != INF && dt[eu] != INF && ds[ev] + ew + dt[eu] < answer)
        answer = ds[ev] + ew + dt[eu];
    if (answer == INF) puts("-1");
    else printf("%lld\n", answer);
    return 0;
}
```

**Input**

```text
5 6
1 2 2
2 3 2
3 4 2
4 5 2
1 5 100
2 4 1
1 5
2 3 2
```

**Output**

```text
8
```

The shortest route without the bridge requirement is $1 \to 2 \to 4 \to 5$ for $2 + 1 + 2 = 5$, but it does not use the bridge $2 \to 3$. Forcing the bridge gives $1 \to 2 \to 3 \to 4 \to 5$ for $2 + 2 + 2 + 2 = 8$. The other orientation, crossing from $3$ to $2$, costs $4 + 2 + 3 = 9$: reach $3$ through $1 \to 2 \to 3$, cross to $2$, then take $2 \to 4 \to 5$. The formula evaluates both orientations and chooses $8$.

**Complexity.** Two Dijkstras: $O((n+m)\log n)$ time and $O(n+m)$ memory.

### The trap

Trying only one orientation. Since the bridge is two-way, the route can cross it in either direction, and the cheaper orientation depends on the distances from $s$ and $t$. The second trap is using `ds[eu] + ew + dt[ev]` without checking finiteness; if one side is infinity, the sum is still a huge number and may look like a valid candidate. Check both terms against `INF` before adding.

The third trap is applying the undirected formula to a directed graph. For directed roads, `dt` must be computed on the reversed graph, because the suffix must follow edges **into** $t$. The fourth is assuming the required road is a bridge in the graph-theoretic sense — a cut edge. The statement uses "bridge" in the everyday sense; the road may lie on a cycle and may be used more than once. The formula still finds the cheapest walk that uses it, which is what the statement asks.

</details>

---

## 11. Time-dependent edges and waiting

In a time-dependent graph, an edge is not just a cost; it has a schedule. The simplest schedule is a **release time** $r$: the road cannot be entered before time $r$, but you may wait at its tail. If you reach $u$ at time $d$, you traverse the road at time $\max(d,r)$ and arrive at

$$
\max(d,r) + w.
$$

This is the earliest-arrival problem. Dijkstra still works, provided the arrival function is **nondecreasing** in the departure time. If leaving earlier can never make you arrive later, the greedy invariant survives: an earlier label at a vertex dominates a later one, because you can always wait and reproduce the later schedule. The function $f(d) = \max(d,r) + w$ is nondecreasing, so the condition holds. This property is often called **FIFO** (first in, first out).

The relaxation changes from `d + w` to `max(d, r) + w`:

```cpp
ll start = max(d, edge.open);
ll nd = start + edge.w;
if (nd < dist[v]) {
    dist[v] = nd;
    pq.push(make_pair(nd, v));
}
```

Everything else is the same, including the stale check and the `long long` distances. The complexity is still $O((n+m)\log n)$.

The FIFO condition is not automatic. If a road is available only in a closed window $[r, c]$ and you are not allowed to wait, then leaving earlier might make you arrive at the window before it opens (and be forced to skip the road), while leaving later might catch it. The arrival function is then not monotone, and Dijkstra's label-setting argument breaks. Such problems need a different state, often the current time modulo something, or a more general shortest-path algorithm.

---

## 12. Solved Problem 5 — The Night Convoy

> **Statement.** A convoy must travel from depot $s$ to depot $t$. There are $n$ depots and $m$ two-way roads. Road $i$ connects depots $a_i$ and $b_i$, can be entered only at or after time $r_i$, and takes $w_i$ hours to traverse. The convoy may wait at any depot for any amount of time. It starts at depot $s$ at time $0$. Find the earliest time at which it can reach depot $t$, or print `-1` if it cannot.
>
> The first line contains $n$ and $m$. The next $m$ lines contain $a_i$, $b_i$, $r_i$, and $w_i$. The next line contains $s$ and $t$. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, $0 \le r_i \le 10^{9}$, and $1 \le w_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

The state is still the depot; the label is the earliest arrival time. When relaxing a road, the convoy may have to wait until the road opens, so the arrival is `max(current_time, r) + w`. Arrival times are non-negative and the transition is nondecreasing in the current time, so Dijkstra's invariant holds. The priority queue orders depots by earliest arrival, and a depot is settled when its earliest arrival is final.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = (1LL << 62);

struct Edge {
    int to;
    ll open;
    ll w;
};

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<vector<Edge>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v;
        ll open, w;
        scanf("%d %d %lld %lld", &u, &v, &open, &w);
        adj[u].push_back((Edge){v, open, w});
        adj[v].push_back((Edge){u, open, w});
    }
    int s, t;
    scanf("%d %d", &s, &t);

    vector<ll> dist(n + 1, INF);
    priority_queue<pair<ll, int>, vector<pair<ll, int>>, greater<pair<ll, int>>> pq;
    dist[s] = 0;
    pq.push(make_pair(0, s));
    while (!pq.empty()) {
        ll d = pq.top().first;
        int u = pq.top().second;
        pq.pop();
        if (d != dist[u]) continue;
        for (size_t i = 0; i < adj[u].size(); ++i) {
            int v = adj[u][i].to;
            ll start = max(d, adj[u][i].open);
            ll nd = start + adj[u][i].w;
            if (nd < dist[v]) {
                dist[v] = nd;
                pq.push(make_pair(nd, v));
            }
        }
    }
    if (dist[t] == INF) puts("-1");
    else printf("%lld\n", dist[t]);
    return 0;
}
```

**Input**

```text
5 6
1 2 20 5
2 5 0 5
1 3 0 2
3 4 10 2
4 5 0 2
1 5 0 100
1 5
```

**Output**

```text
14
```

The route $1 \to 2 \to 5$ starts with a road that opens at time $20$. The convoy waits at $1$ until time $20$, takes $5$ hours to reach depot $2$ at time $25$, then takes another $5$ hours to reach depot $5$ at time $30$. The route $1 \to 3 \to 4 \to 5$ leaves at time $0$, reaches $3$ at $2$, waits until $10$ for the road to $4$, arrives at $4$ at $12$, and reaches $5$ at $14$. The direct road costs $100$. The answer is $14$.

The wait is the whole point: the convoy cannot leave $3$ before time $10$, even though it arrived at $2$. A solution that simply adds $w$ to the current time would claim an arrival at $6$ and be wrong.

**Complexity.** $O((n+m)\log n)$ time and $O(n+m)$ memory.

### The trap

Using `d + w` instead of `max(d, r) + w`. On inputs where every road opens at time $0$, the two expressions agree, so the bug hides; the sample deliberately contains a nonzero release time. The second trap is assuming the convoy cannot wait. Waiting is free in this statement, and the `max` is exactly the permission to wait.

The third trap is applying Dijkstra to a non-FIFO schedule. If the road had a closing time and waiting were forbidden, the earliest arrival would not dominate later arrivals, and the algorithm would need a richer state. Read the schedule carefully before reusing this template. Finally, the roads are two-way here; for a one-way schedule, add only one direction, and check whether the release time is direction-specific.

</details>

---

## 13. Where Dijkstra stops

The non-negativity hypothesis is not a technicality. It is the exact place where the proof uses the suffix of a shortest path having non-negative cost. Remove it and the greedy choice can be wrong.

A minimal counterexample has three vertices $s,a,b$ and three edges:

- $s \to a$ with weight $2$;
- $s \to b$ with weight $5$;
- $b \to a$ with weight $-10$.

Dijkstra settles $a$ at distance $2$ because it is the closest unsettled vertex. But the path $s \to b \to a$ costs $5 - 10 = -5$, which is smaller. The algorithm settled $a$ too early, and no later relaxation can repair a settled label without abandoning the label-setting invariant.

The standard replacement is **Bellman-Ford**, which relaxes every edge $n-1$ times. It runs in $O(nm)$, detects a reachable negative cycle (a further relaxation still improves some distance), and reports distances of $-\infty$ for vertices affected by such a cycle. On a DAG, a topological order allows a single pass over the edges in order, so negative weights are fine; the cycle is the only obstacle.

Other special cases worth knowing:

- **0-1 BFS:** weights are only $0$ or $1$; use a deque and get $O(n+m)$.
- **Dial's algorithm:** weights are small non-negative integers; use buckets by distance.
- **A\* search:** add an admissible heuristic to the priority; still exact if the heuristic never overestimates.
- **Floyd–Warshall:** all-pairs shortest paths in $O(n^3)$, tolerant of negative edges but not negative cycles.
- **Johnson's algorithm:** reweight the edges to make them non-negative, run Dijkstra from every vertex, and undo the reweighting; good for sparse all-pairs.

Dijkstra is also the wrong tool when the graph is huge but the target is close and the weights are geometric; A\* or bidirectional Dijkstra can cut the explored region. Bidirectional Dijkstra runs two searches, one from $s$ and one from $t$, and stops when the frontiers meet; the answer is the minimum over vertices settled by both, plus a careful stopping condition.

Finally, remember that Dijkstra computes distances from **one source**. If the problem asks for distances from many sources, run it many times only when the graph is small; otherwise look for a multi-source trick (start all sources at distance $0$), a reverse graph, or an all-pairs algorithm.

---

## 14. Complexity at a glance

| Task | Algorithm | Time | Memory |
|---|---|---|---|
| Unweighted shortest paths | BFS | $O(n+m)$ | $O(n+m)$ |
| Weighted shortest paths | Dijkstra, binary heap | $O((n+m)\log n)$ | $O(n+m)$ |
| Weighted shortest paths, dense | Dijkstra, array scan | $O(n^2+m)$ | $O(n)$ |
| Weights $0$ or $1$ | 0-1 BFS | $O(n+m)$ | $O(n+m)$ |
| Negative weights | Bellman–Ford | $O(nm)$ | $O(n+m)$ |
| All pairs | Floyd–Warshall | $O(n^3)$ | $O(n^2)$ |
| State graph with $K$ layers | Layered Dijkstra | $O(K(n+m)\log(Kn))$ | $O(Kn+m)$ |

At $n,m = 2 \cdot 10^{5}$, the binary-heap version performs a few million heap operations and fits comfortably in a contest time limit. The array version is only appropriate when $n$ is small enough that $n^2$ is comparable to $m\log n$; for $n=5000$ and $m=2 \cdot 10^{5}$, the heap wins. The layered version multiplies both time and memory by $K$, so keep $K$ small — two for a coupon, three for two coupons, at most a few dozen for fuel or edge counts.

---

## 15. Unsolved problems

Five problems: a cycle, a fuel state, two coupons, a second-best route, and a bounded-edge path.

### 15.1 The Return Trip

> A directed graph has $n$ vertices and $m$ roads. Road $i$ goes from $a_i$ to $b_i$ and charges a positive toll $c_i$. A driver starts at vertex $1$, visits at least one other vertex, and returns to vertex $1$. Find the minimum total toll of such a closed trip. If no closed trip through vertex $1$ exists, print `-1`. The trip may repeat vertices and roads. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $1 \le c_i \le 10^{9}$.

### 15.2 The Fuel Tank

> There are $n$ cities and $m$ one-way roads. City $i$ sells fuel at $p_i$ dollars per litre. A car has a tank of capacity $C$ litres and consumes one litre per kilometre. Road $i$ goes from $a_i$ to $b_i$ and has length $d_i$ kilometres. The car starts at city $1$ with an empty tank and must reach city $n$. Fuel can be bought in integer litres at any city, and the tank may never exceed $C$. Find the minimum amount of money needed. Here $1 \le n \le 1000$, $0 \le m \le 5000$, $1 \le C \le 100$, $1 \le p_i \le 10^{9}$, and $1 \le d_i \le C$.

### 15.3 The Two Coupons

> A courier must travel from city $1$ to city $n$ on $m$ one-way roads. Road $i$ goes from $a_i$ to $b_i$ and costs $c_i$ dollars. The courier has **two** coupons, each of which makes one road free; a road can use at most one coupon, and coupons may be left unused. Find the minimum total cost. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $1 \le c_i \le 10^{9}$.

### 15.4 The Second Route

> A directed graph has $n$ vertices and $m$ roads with positive weights. A **walk** may repeat vertices and edges. Find the length of the second-shortest walk from vertex $1$ to vertex $n$ that is **strictly longer** than the shortest walk. If no such walk exists, print `-1`. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $1 \le w_i \le 10^{9}$.

### 15.5 The K-Th Jump

> A directed graph has $n$ vertices and $m$ weighted roads. Find the minimum total weight of a walk from vertex $1$ to vertex $n$ that uses **at most** $K$ roads. If no such walk exists, print `-1`. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, $1 \le K \le 20$, and $1 \le w_i \le 10^{9}$.

Problem 15.1 is a shortest cycle through a fixed vertex: run Dijkstra from $1$ and examine every road that enters $1$, or run two Dijkstras and combine forward and reverse distances. Problem 15.2 needs the state $(v, f)$ — city and fuel in the tank — with transitions "buy one litre" and "drive if fuel is sufficient"; the number of states is $n(C+1)$.

Problem 15.3 is the coupon problem with three layers: $0$, $1$, or $2$ coupons used. Problem 15.4 keeps two labels per vertex, the shortest and the second shortest; when a relaxation improves the best, the old best becomes the second, and a value equal to the best is not accepted as the second because the problem asks for strictly longer. Problem 15.5 is the bounded-edge path: the state is $(v, k)$ with $0 \le k \le K$, and every road increases $k$ by one.

---

## Key Takeaways

1. BFS minimizes the number of edges; Dijkstra minimizes the sum of non-negative weights.
2. Dijkstra settles the closest unsettled vertex and never needs to revisit it, because non-negative weights make an earlier label dominate a later one.
3. The proof fails exactly when a suffix of the shortest path can have negative cost; that is why negative edges require Bellman–Ford.
4. Lazy deletion — push a new pair on every improvement and skip stale pairs — is simpler and usually faster than decrease-key.
5. Store parents on successful relaxations to recover a shortest-path tree and one shortest route.
6. Use `long long` for distances; a long path of large weights overflows `int`.
7. Extra information becomes a layer: coupon used, fuel left, edges used, parity. Run Dijkstra on the state graph.
8. A required edge needs two Dijkstras and both orientations; a required vertex needs the sum of forward and backward distances.
9. Time-dependent edges with release times and waiting remain Dijkstra-compatible because the arrival function is nondecreasing.
10. The heap version is $O((n+m)\log n)$; the dense array version is $O(n^2+m)$; 0-1 BFS is $O(n+m)$.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| negative distance | `int` overflow | use `long long` and a large `INF` |
| wrong answer on a graph with a cheap detour | used BFS | replace the queue with a min-heap |
| infinite or very slow run | stale heap entries never skipped | `if (d != dist[u]) continue;` |
| path does not start at the source | parent chain not followed to $s$ | stop at the source or at `par == 0` |
| coupon reused many times | relaxation without the `used` guard | only move from layer $0$ to layer $1$ once |
| answer misses the coupon | returned `dist[t][0]` only | take `min(dist[t][0], dist[t][1])` |
| required bridge ignored | only one orientation checked | evaluate both `ds[a] + w + dt[b]` and `ds[b] + w + dt[a]` |
| huge candidate accepted | added `INF` to a weight | check both terms are finite first |
| arrival too early | used `d + w` for a scheduled road | use `max(d, r) + w` |
| wrong on negative edges | Dijkstra's hypothesis violated | Bellman–Ford or a DAG topological pass |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Freight Route | Dijkstra with path reconstruction | 4 |
| 2 | The Courier's Coupon | two-layer state graph | 6 |
| 3 | The Weighted Maze | Dijkstra on an implicit grid | 8 |
| 4 | The Mandatory Bridge | two Dijkstras and both orientations | 10 |
| 5 | The Night Convoy | time-dependent Dijkstra with waiting | 12 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Return Trip | $n,m \le 2 \cdot 10^{5}$ | shortest cycle through a vertex |
| 2 | The Fuel Tank | $n \le 1000$, $C \le 100$ | state $(v, \text{fuel})$ |
| 3 | The Two Coupons | $n,m \le 2 \cdot 10^{5}$ | three layers |
| 4 | The Second Route | $n,m \le 2 \cdot 10^{5}$ | two labels per vertex |
| 5 | The K-Th Jump | $n,m \le 2 \cdot 10^{5}$, $K \le 20$ | state $(v, k)$ |

---

## Next Up

Dijkstra finds the cheapest way to connect two vertices. Topic 05 asks a different question: what is the cheapest way to connect **all** of them? The answer is a minimum spanning tree, and the two classical algorithms — Kruskal's DSU-based edge sort and Prim's priority-queue growth — are the cleanest applications of the cut and cycle properties in graph theory. The required-edge and bottleneck ideas from this topic reappear there in a new form.

