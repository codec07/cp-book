# Topic 10 — Level 4 Solved Problem Set

Twenty problems, one per section, drawn from everything in this chapter: BFS and multi-source BFS, DSU under deletions, topological order and DAG DP, Dijkstra and layered states, minimum spanning trees, ordered sets, monotonic stacks, sliding windows, Fenwick trees, and segment trees. Some are direct applications; several combine two ideas; a few hide the intended structure behind a statement that never names it.

Read the statement, close the page, and try it. The solution is behind a collapsible block for a reason — the value is in the twenty minutes you spend stuck, not in the answer you read.

> **Prerequisites:** Topics 01–09 of this chapter.
>
> **You will be able to:** infer the intended tool from the constraints, build the state before writing code, and avoid the specific bug each problem is designed to expose.

---

## 1. The Evacuation Order

> **Statement.** A building floor is an $n \times m$ grid. Each cell is open (`.`) or blocked (`#`). A guard starts at `S` and must reach the emergency exit `E`. In one step the guard moves up, down, left, or right into an open cell. Find the minimum number of steps, or `-1` if the exit is unreachable.
>
> **Input.** The first line contains $n$ and $m$. The next $n$ lines contain the grid.
>
> **Output.** One integer: the minimum number of steps, or `-1`.
>
> **Constraints.** $1 \le n,m \le 1000$. The grid contains exactly one `S` and one `E`.

<details>
<summary>Solution</summary>

### Why this approach

Every move costs one step, so the first time BFS reaches a cell is the minimum number of moves to that cell. Store distances in a grid initialised to `-1`; `-1` also marks unvisited cells, so no separate visited array is needed. Stop when the exit is popped, or process the whole reachable component.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<string> g(n);
    int sr = 0, sc = 0, tr = 0, tc = 0;
    for (int i = 0; i < n; ++i) {
        cin >> g[i];
        for (int j = 0; j < m; ++j) {
            if (g[i][j] == 'S') { sr = i; sc = j; }
            if (g[i][j] == 'E') { tr = i; tc = j; }
        }
    }

    vector<vector<int>> dist(n, vector<int>(m, -1));
    queue<pair<int, int>> q;
    dist[sr][sc] = 0;
    q.push(make_pair(sr, sc));

    const int dr[4] = {-1, 1, 0, 0};
    const int dc[4] = {0, 0, -1, 1};

    while (!q.empty()) {
        int r = q.front().first;
        int c = q.front().second;
        q.pop();

        for (int d = 0; d < 4; ++d) {
            int nr = r + dr[d];
            int nc = c + dc[d];
            if (nr < 0 || nr >= n || nc < 0 || nc >= m) continue;
            if (g[nr][nc] == '#') continue;
            if (dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;
            q.push(make_pair(nr, nc));
        }
    }

    printf("%d\n", dist[tr][tc]);
    return 0;
}
```

**Input**

```text
5 6
S.....
.###..
....#.
.###..
.....E
```

**Output**

```text
9
```

The guard goes across the top row to column `4`, down to row `1`, then along column `5` to the exit. That path uses `9` steps. The shorter-looking route through the middle is blocked at row `3`.

**Complexity.** $O(nm)$ time and $O(nm)$ memory.

### The trap

The first trap is marking a cell visited when it is pushed but forgetting to check the target before the queue empties. The `dist[tr][tc]` value is `-1` when the exit is unreachable, which is exactly the required output.

The second trap is using a separate `visited` array and forgetting to synchronise it with `dist`. A single distance array initialised to `-1` is simpler and cannot disagree with itself.

The third trap is reading the grid with `scanf("%s", ...)` into a character array that is too small. A `vector<string>` avoids the size calculation and handles the newline correctly.

</details>

---

## 2. The Contagion Clock

> **Statement.** A laboratory is an $n \times m$ grid. A cell is a source (`*`), open (`.`), or blocked (`#`). At time `0`, every source is infected. Each minute, every open cell adjacent to an infected cell becomes infected. A blocked cell never becomes infected. Find the last minute at which any open cell becomes infected, or `-1` if at least one open cell never becomes infected.
>
> **Input.** The first line contains $n$ and $m$. The next $n$ lines contain the grid.
>
> **Output.** One integer: the last infection minute, or `-1`.
>
> **Constraints.** $1 \le n,m \le 1000$. The grid contains at least one `*`.

<details>
<summary>Solution</summary>

### Why this approach

Start BFS with every source in the queue at distance `0`. The BFS layer of a cell is exactly the minute it becomes infected. After the search, scan every non-blocked cell: if any distance is still `-1`, the infection never reaches it; otherwise the answer is the maximum distance.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<string> g(n);
    queue<pair<int, int>> q;
    vector<vector<int>> dist(n, vector<int>(m, -1));

    for (int i = 0; i < n; ++i) {
        cin >> g[i];
        for (int j = 0; j < m; ++j) {
            if (g[i][j] == '*') {
                dist[i][j] = 0;
                q.push(make_pair(i, j));
            }
        }
    }

    const int dr[4] = {-1, 1, 0, 0};
    const int dc[4] = {0, 0, -1, 1};

    while (!q.empty()) {
        int r = q.front().first;
        int c = q.front().second;
        q.pop();
        for (int d = 0; d < 4; ++d) {
            int nr = r + dr[d];
            int nc = c + dc[d];
            if (nr < 0 || nr >= n || nc < 0 || nc >= m) continue;
            if (g[nr][nc] == '#') continue;
            if (dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;
            q.push(make_pair(nr, nc));
        }
    }

    int answer = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < m; ++j) {
            if (g[i][j] == '#') continue;
            if (dist[i][j] == -1) {
                puts("-1");
                return 0;
            }
            answer = max(answer, dist[i][j]);
        }
    }
    printf("%d\n", answer);
    return 0;
}
```

**Input**

```text
4 5
.*...
....#
..#..
.....
```

**Output**

```text
6
```

The source is at row `0`, column `1`. The farthest cell is the bottom-right corner at distance `6`; row `3`, column `3` is one step closer at `5`. Every open cell is reachable.

**Complexity.** $O(nm)$ time and $O(nm)$ memory.

### The trap

The first trap is using a single-source BFS and then taking the minimum over all sources. That computes the distance from one chosen source, not the nearest source. Push **every** source before the loop starts.

The second trap is forgetting cells that are unreachable. A maximum over `-1` values can silently look smaller than a real answer. Scan every non-blocked cell and reject the whole instance if any distance is `-1`.

The third trap is initialising the answer to `-1`. When every cell is a source, the correct last minute is `0`, not `-1`.

</details>

---

## 3. The Last Connection

> **Statement.** A network has $n$ servers and $m$ cables. Cables are numbered $1$ through $m$. The operator processes $q$ events in order:
>
> - `1 x` — cut cable `x`; the cable is present and has not been cut before.
> - `2 a b` — ask whether servers `a` and `b` are connected using the cables that are still present.
>
> Print `YES` or `NO` for every type-2 event.
>
> **Input.** The first line contains $n$, $m$, and $q$. The next $m$ lines describe the cables. The next $q$ lines contain the events.
>
> **Output.** One line per connectivity query.
>
> **Constraints.** $1 \le n,m,q \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

DSU supports adding edges, not deleting them. Process the events **backwards**: start from the graph after all cuts, then undo each cut by adding its cable. A query encountered while moving backwards sees the same graph it saw at that moment in the forward timeline. Store the answers in reverse order and flip them at the end.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct DSU {
    vector<int> parent, sz;
    DSU(int n) : parent(n + 1), sz(n + 1, 1) {
        for (int i = 1; i <= n; ++i) parent[i] = i;
    }
    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
    void unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return;
        if (sz[a] < sz[b]) swap(a, b);
        parent[b] = a;
        sz[a] += sz[b];
    }
};

struct Edge { int u, v; };
struct Event { int type, a, b; };

int main() {
    int n, m, q;
    scanf("%d %d %d", &n, &m, &q);
    vector<Edge> edges(m + 1);
    for (int i = 1; i <= m; ++i) scanf("%d %d", &edges[i].u, &edges[i].v);

    vector<Event> events(q);
    vector<char> removed(m + 1, 0);
    for (int i = 0; i < q; ++i) {
        scanf("%d", &events[i].type);
        if (events[i].type == 1) {
            scanf("%d", &events[i].a);
            events[i].b = 0;
            removed[events[i].a] = 1;
        } else {
            scanf("%d %d", &events[i].a, &events[i].b);
        }
    }

    DSU dsu(n);
    for (int i = 1; i <= m; ++i) {
        if (!removed[i]) dsu.unite(edges[i].u, edges[i].v);
    }

    vector<char> answer;
    for (int i = q - 1; i >= 0; --i) {
        if (events[i].type == 1) {
            int id = events[i].a;
            dsu.unite(edges[id].u, edges[id].v);
        } else {
            answer.push_back(dsu.find(events[i].a) == dsu.find(events[i].b) ? 1 : 0);
        }
    }
    reverse(answer.begin(), answer.end());

    for (size_t i = 0; i < answer.size(); ++i)
        puts(answer[i] ? "YES" : "NO");
    return 0;
}
```

**Input**

```text
4 4 5
1 2
2 3
3 4
1 4
1 1
2 1 3
1 4
2 1 4
2 1 3
```

**Output**

```text
YES
NO
NO
```

Before the first cut, server `1` reaches `3` through the cable `1-4` and then `4-3`. After both cuts, server `1` is isolated, so the last two queries are `NO`.

**Complexity.** $O((n+m+q)\alpha(n))$ time and $O(n+m+q)$ memory, where $\alpha$ is the inverse Ackermann function.

### The trap

The first trap is trying to process cuts forward with a DSU. DSU cannot split a component. Reverse the timeline instead.

The second trap is unioning a cut cable in the initial graph. Every cable that appears in a type-1 event must be marked removed before the initial unions, even if it appears only once.

The third trap is printing the answers while processing backwards. That reverses the query order. Store the answers and reverse the vector, or fill an array indexed by the forward query number.

</details>

---

## 4. The Prerequisite Chain

> **Statement.** A university lists $n$ courses and $m$ prerequisites. A prerequisite $a \to b$ means course $a$ must be taken before course $b$. Find a valid order of all courses. If several orders are valid, choose the lexicographically smallest one. If the prerequisites contain a cycle, print `-1`.
>
> **Input.** The first line contains $n$ and $m$. The next $m$ lines contain $a$ and $b$.
>
> **Output.** The lexicographically smallest valid order, separated by spaces, or `-1`.
>
> **Constraints.** $1 \le n,m \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Kahn's algorithm repeatedly removes a vertex with in-degree zero. A min-heap chooses the smallest currently available course, which produces the lexicographically smallest topological order. If fewer than $n$ vertices are removed, the remaining vertices form a cycle.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<vector<int>> adj(n + 1);
    vector<int> indeg(n + 1, 0);

    for (int i = 0; i < m; ++i) {
        int a, b;
        scanf("%d %d", &a, &b);
        adj[a].push_back(b);
        ++indeg[b];
    }

    priority_queue<int, vector<int>, greater<int>> ready;
    for (int i = 1; i <= n; ++i)
        if (indeg[i] == 0) ready.push(i);

    vector<int> order;
    while (!ready.empty()) {
        int u = ready.top();
        ready.pop();
        order.push_back(u);
        for (size_t i = 0; i < adj[u].size(); ++i) {
            int v = adj[u][i];
            if (--indeg[v] == 0) ready.push(v);
        }
    }

    if ((int)order.size() != n) {
        puts("-1");
    } else {
        for (int i = 0; i < n; ++i)
            printf("%d%c", order[i], i + 1 == n ? '\n' : ' ');
    }
    return 0;
}
```

**Input**

```text
6 6
1 2
1 3
2 4
3 4
4 5
4 6
```

**Output**

```text
1 2 3 4 5 6
```

Course `1` is the only initial choice. After it, both `2` and `3` are available; the heap takes `2`, then `3`. Course `4` unlocks `5` and `6`, which are taken in increasing order.

**Complexity.** $O((n+m)\log n)$ time and $O(n+m)$ memory.

### The trap

The first trap is using a queue instead of a min-heap. A queue produces *a* valid order, not the lexicographically smallest one.

The second trap is decrementing the in-degree of a vertex more than once for parallel edges. The input may contain duplicate prerequisite pairs; the in-degree must count every edge, and Kahn handles that correctly, so do not deduplicate unless the statement asks for it.

The third trap is forgetting the cycle check. If `order.size() < n`, some vertices never reached in-degree zero. Printing the partial order as if it were complete is wrong.

</details>

---

## 5. The Longest Chain

> **Statement.** A project has $n$ tasks. Task $i$ takes $d_i$ days. There are $m$ dependencies $a \to b$, meaning task $a$ must finish before task $b$ starts. Find the minimum number of days needed to finish every task, assuming unlimited workers. If the dependencies contain a cycle, print `-1`.
>
> **Input.** The first line contains $n$ and $m$. The second line contains $d_1, \dots, d_n$. The next $m$ lines contain the dependencies.
>
> **Output.** One integer: the minimum completion time, or `-1`.
>
> **Constraints.** $1 \le n,m \le 2 \cdot 10^{5}$, $1 \le d_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

With unlimited workers, the completion time of a task is its own duration plus the latest completion time among its prerequisites. This is a longest-path DP on a DAG. Process tasks in topological order and relax every outgoing edge: `dp[v] = max(dp[v], dp[u] + d[v])`. The answer is the maximum `dp` value.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<ll> duration(n + 1);
    for (int i = 1; i <= n; ++i) scanf("%lld", &duration[i]);

    vector<vector<int>> adj(n + 1);
    vector<int> indeg(n + 1, 0);
    for (int i = 0; i < m; ++i) {
        int a, b;
        scanf("%d %d", &a, &b);
        adj[a].push_back(b);
        ++indeg[b];
    }

    queue<int> q;
    vector<ll> dp = duration;
    for (int i = 1; i <= n; ++i)
        if (indeg[i] == 0) q.push(i);

    int processed = 0;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        ++processed;
        for (size_t i = 0; i < adj[u].size(); ++i) {
            int v = adj[u][i];
            dp[v] = max(dp[v], dp[u] + duration[v]);
            if (--indeg[v] == 0) q.push(v);
        }
    }

    if (processed != n) {
        puts("-1");
    } else {
        ll answer = 0;
        for (int i = 1; i <= n; ++i) answer = max(answer, dp[i]);
        printf("%lld\n", answer);
    }
    return 0;
}
```

**Input**

```text
6 6
3 2 4 1 5 2
1 2
1 3
2 4
3 4
4 5
4 6
```

**Output**

```text
13
```

The critical chain is `1 -> 3 -> 4 -> 5`: durations `3 + 4 + 1 + 5 = 13`. The chain through `2` is shorter, and task `6` finishes at `10`, so the project takes `13` days.

**Complexity.** $O(n+m)$ time and $O(n+m)$ memory.

### The trap

The first trap is initialising `dp` to zero instead of the task duration. Every task costs at least its own duration; starting at zero loses the final task in each chain.

The second trap is using `dp[v] = max(dp[v], dp[u]) + duration[v]`. That adds `duration[v]` repeatedly when a task has several prerequisites, overcounting the task's own work. The correct transition is `dp[v] = max(dp[v], dp[u] + duration[v])`.

The third trap is overflow. A chain of $2 \cdot 10^{5}$ tasks with durations near $10^{9}$ reaches $2 \cdot 10^{14}$, so `int` is not enough.

</details>

---

## 6. The Courier's Count

> **Statement.** A courier network has $n$ offices and $m$ one-way roads. Road $i$ goes from $u_i$ to $v_i$ and has a positive travel time $w_i$. The courier starts at office `1` and wants to reach office `n`. Find the shortest travel time and the number of distinct shortest routes, modulo $10^{9}+7$.
>
> **Input.** The first line contains $n$ and $m$. The next $m$ lines contain $u_i$, $v_i$, and $w_i$.
>
> **Output.** Two integers: the shortest distance and the number of shortest routes modulo $10^{9}+7$. If office `n` is unreachable, print `-1 0`.
>
> **Constraints.** $1 \le n,m \le 2 \cdot 10^{5}$, $1 \le w_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Dijkstra gives the shortest distance. To count routes, keep `ways[v]`: the number of shortest paths from the source to `v`. When a relaxation finds a strictly shorter distance, replace the distance and copy `ways[u]`. When it finds an equal distance, add `ways[u]` because a second shortest way to `u` extends to a second shortest way to `v`.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = (1LL << 62);
const ll MOD = 1000000007LL;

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

    vector<ll> dist(n + 1, INF);
    vector<ll> ways(n + 1, 0);
    priority_queue<pair<ll, int>, vector<pair<ll, int>>, greater<pair<ll, int>>> pq;

    dist[1] = 0;
    ways[1] = 1;
    pq.push(make_pair(0, 1));

    while (!pq.empty()) {
        ll d = pq.top().first;
        int u = pq.top().second;
        pq.pop();
        if (d != dist[u]) continue;

        for (size_t i = 0; i < adj[u].size(); ++i) {
            int v = adj[u][i].first;
            ll w = adj[u][i].second;
            ll nd = d + w;
            if (nd < dist[v]) {
                dist[v] = nd;
                ways[v] = ways[u];
                pq.push(make_pair(nd, v));
            } else if (nd == dist[v]) {
                ways[v] = (ways[v] + ways[u]) % MOD;
            }
        }
    }

    if (dist[n] == INF) puts("-1 0");
    else printf("%lld %lld\n", dist[n], ways[n] % MOD);
    return 0;
}
```

**Input**

```text
5 6
1 2 1
1 3 2
2 4 2
3 4 1
4 5 1
2 5 5
```

**Output**

```text
4 2
```

There are two shortest routes, both of length `4`: `1 -> 2 -> 4 -> 5` and `1 -> 3 -> 4 -> 5`. The direct-looking route `1 -> 2 -> 5` costs `6`.

**Complexity.** $O((n+m)\log n)$ time and $O(n+m)$ memory.

### The trap

The first trap is counting routes without a modulus. The number of shortest paths can be exponential, far beyond 64 bits. Reduce on every addition.

The second trap is adding routes after a vertex has already been popped. With **positive** edge weights, a strictly shorter path to `v` always comes from a vertex with smaller distance, so `v` has not been finalised yet. Zero-weight edges break that argument, which is why the statement requires $w_i \ge 1$.

The third trap is forgetting the unreachable case. `dist[n]` stays at the sentinel and `ways[n]` stays zero.

</details>

---

## 7. The Free Road

> **Statement.** A delivery company has $n$ warehouses and $m$ one-way roads. Road $i$ goes from $u_i$ to $v_i$ and costs $w_i$. The company may make **at most one** road on a chosen route free of charge. Find the minimum cost of a route from warehouse `1` to warehouse `n`.
>
> **Input.** The first line contains $n$ and $m$. The next $m$ lines contain $u_i$, $v_i$, and $w_i$.
>
> **Output.** One integer: the minimum cost, or `-1` if no route exists.
>
> **Constraints.** $1 \le n,m \le 2 \cdot 10^{5}$, $1 \le w_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Run Dijkstra on a layered graph with two states for each warehouse: `0` means the free road has not been used, `1` means it has. From state `0`, every road can be traversed either at full cost (stay in layer `0`) or at zero cost (move to layer `1`). From state `1`, roads cost their normal weight. The answer is the smaller of the two states at warehouse `n`.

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

    vector<vector<ll>> dist(n + 1, vector<ll>(2, INF));
    priority_queue<pair<ll, int>, vector<pair<ll, int>>, greater<pair<ll, int>>> pq;

    dist[1][0] = 0;
    pq.push(make_pair(0, 1 * 2 + 0));

    while (!pq.empty()) {
        ll d = pq.top().first;
        int id = pq.top().second;
        pq.pop();
        int u = id / 2;
        int used = id % 2;
        if (d != dist[u][used]) continue;

        for (size_t i = 0; i < adj[u].size(); ++i) {
            int v = adj[u][i].first;
            ll w = adj[u][i].second;

            if (d + w < dist[v][used]) {
                dist[v][used] = d + w;
                pq.push(make_pair(dist[v][used], v * 2 + used));
            }
            if (used == 0 && d < dist[v][1]) {
                dist[v][1] = d;
                pq.push(make_pair(dist[v][1], v * 2 + 1));
            }
        }
    }

    ll answer = min(dist[n][0], dist[n][1]);
    printf("%lld\n", answer == INF ? -1 : answer);
    return 0;
}
```

**Input**

```text
4 4
1 2 5
2 4 5
1 3 1
3 4 10
```

**Output**

```text
1
```

Without the coupon the cheapest route is `1 -> 2 -> 4` at cost `10`. The best use of the coupon is to make the expensive `3 -> 4` road free: the route `1 -> 3 -> 4` then costs only `1` for the first road. Making `2 -> 4` free gives `5`, and making `1 -> 3` free gives `10`, so the minimum is `1`.

**Complexity.** $O((n+m)\log n)$ time and $O(n+m)$ memory. The factor of two in the layer count does not change the bound.

### The trap

The first trap is using the coupon more than once. From layer `1`, do not offer another zero-cost transition. The state must remember that the coupon is already spent.

The second trap is allowing the coupon to be used on a road that is not on the route. The layered graph only offers the zero-cost transition while traversing an actual road, so this cannot happen.

The third trap is initialising both layers at the source. Only `dist[1][0]` is zero; `dist[1][1]` must stay infinite because the coupon has not been used yet.

</details>

---

## 8. The Cheapest Backbone

> **Statement.** A country has $n$ cities and $m$ possible roads. Road $i$ connects $u_i$ and $v_i$ and costs $w_i$. The government wants to build a set of roads that connects every city, with minimum total cost. If the cities cannot all be connected, print `-1`.
>
> **Input.** The first line contains $n$ and $m$. The next $m$ lines contain $u_i$, $v_i$, and $w_i$.
>
> **Output.** One integer: the minimum total cost, or `-1`.
>
> **Constraints.** $1 \le n,m \le 2 \cdot 10^{5}$, $1 \le w_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

This is the minimum spanning tree problem. Sort the roads by cost and process them in increasing order. Add a road if its endpoints are in different DSU components; otherwise it would create a cycle and can be skipped. If exactly $n-1$ roads are added, they form an MST. Otherwise the graph is disconnected.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

struct DSU {
    vector<int> parent, sz;
    DSU(int n) : parent(n + 1), sz(n + 1, 1) {
        for (int i = 1; i <= n; ++i) parent[i] = i;
    }
    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        parent[b] = a;
        sz[a] += sz[b];
        return true;
    }
};

struct Edge { int u, v; ll w; };

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<Edge> edges(m);
    for (int i = 0; i < m; ++i)
        scanf("%d %d %lld", &edges[i].u, &edges[i].v, &edges[i].w);

    sort(edges.begin(), edges.end(), [](const Edge &a, const Edge &b) {
        return a.w < b.w;
    });

    DSU dsu(n);
    ll total = 0;
    int used = 0;
    for (int i = 0; i < m && used < n - 1; ++i) {
        if (dsu.unite(edges[i].u, edges[i].v)) {
            total += edges[i].w;
            ++used;
        }
    }

    if (used != n - 1) puts("-1");
    else printf("%lld\n", total);
    return 0;
}
```

**Input**

```text
5 6
1 2 4
2 3 3
3 4 2
4 5 1
1 4 5
2 5 7
```

**Output**

```text
10
```

Kruskal takes the roads of cost `1`, `2`, `3`, and `4`. The roads of cost `5` and `7` would close cycles, so they are skipped. The total is `10`.

**Complexity.** $O(m\log m)$ time and $O(n+m)$ memory.

### The trap

The first trap is stopping after $n$ edges instead of $n-1$. A tree on $n$ vertices has exactly $n-1$ edges; the extra edge creates a cycle and is never needed.

The second trap is forgetting the connectivity check. If fewer than $n-1$ edges are added, the graph is disconnected and no spanning tree exists.

The third trap is overflow. The total cost can reach $(n-1)\cdot 10^{9} \approx 2 \cdot 10^{14}$, so `long long` is required.

</details>

---

## 9. The Required Crossing

> **Statement.** An undirected road network has $n$ junctions and $m$ roads. Road $i$ connects $u_i$ and $v_i$ and has length $w_i$. A courier must travel from junction `s` to junction `t` and must use a specific road connecting `u` and `v`. Find the minimum possible total length. The required road appears exactly once in the input.
>
> **Input.** The first line contains $n$, $m$, $s$, $t$, $u$, and $v$. The next $m$ lines contain the roads.
>
> **Output.** One integer: the minimum length, or `-1` if no valid route exists.
>
> **Constraints.** $1 \le n,m \le 2 \cdot 10^{5}$, $1 \le w_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

A route that uses the required road crosses it in one of two directions. Run Dijkstra from `s` and from `t`. If the required road has length `w` and endpoints `u` and `v`, the two candidate answers are

$$
d_s[u] + w + d_t[v]
\quad\text{and}\quad
d_s[v] + w + d_t[u].
$$

Take the smaller valid candidate. Two Dijkstra runs are enough because the graph is undirected and the required road is traversed exactly once.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = (1LL << 62);

void dijkstra(int s, const vector<vector<pair<int, ll>>> &adj, vector<ll> &dist) {
    int n = (int)adj.size() - 1;
    dist.assign(n + 1, INF);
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
            if (d + w < dist[v]) {
                dist[v] = d + w;
                pq.push(make_pair(dist[v], v));
            }
        }
    }
}

int main() {
    int n, m, s, t, u, v;
    scanf("%d %d %d %d %d %d", &n, &m, &s, &t, &u, &v);
    vector<vector<pair<int, ll>>> adj(n + 1);
    ll requiredWeight = -1;

    for (int i = 0; i < m; ++i) {
        int a, b;
        ll w;
        scanf("%d %d %lld", &a, &b, &w);
        adj[a].push_back(make_pair(b, w));
        adj[b].push_back(make_pair(a, w));
        if ((a == u && b == v) || (a == v && b == u)) requiredWeight = w;
    }

    vector<ll> ds, dt;
    dijkstra(s, adj, ds);
    dijkstra(t, adj, dt);

    ll answer = INF;
    if (ds[u] != INF && dt[v] != INF)
        answer = min(answer, ds[u] + requiredWeight + dt[v]);
    if (ds[v] != INF && dt[u] != INF)
        answer = min(answer, ds[v] + requiredWeight + dt[u]);

    printf("%lld\n", answer == INF ? -1 : answer);
    return 0;
}
```

**Input**

```text
5 6 1 5 2 4
1 2 2
2 3 3
3 4 1
4 5 4
1 4 10
2 4 5
```

**Output**

```text
11
```

The shortest route that uses the road `2-4` is `1 -> 2 -> 4 -> 5`, with cost `2 + 5 + 4 = 11`. The ordinary shortest route `1 -> 2 -> 3 -> 4 -> 5` costs `10` but does not use the required road.

**Complexity.** $O((n+m)\log n)$ time and $O(n+m)$ memory.

### The trap

The first trap is adding the required weight twice or forgetting it once. The route enters one endpoint, crosses the required road, and leaves the other endpoint; the weight is counted exactly once.

The second trap is only checking one orientation. An undirected required road can be crossed from `u` to `v` or from `v` to `u`, and the two directions may have different shortest approaches.

The third trap is assuming the required road is on the ordinary shortest path. The sample deliberately shows that it is not.

</details>

---

## 10. The Grid Lock

> **Statement.** A warehouse is an $n \times m$ grid. A cell is a normal floor (`.`), a conveyor (`*`), a wall (`#`), the start (`S`), or the exit (`E`). Moving into a normal floor or the exit costs `1`; moving into a conveyor costs `0`; walls cannot be entered. Find the minimum cost from `S` to `E`, or `-1` if the exit is unreachable.
>
> **Input.** The first line contains $n$ and $m$. The next $n$ lines contain the grid.
>
> **Output.** One integer: the minimum cost, or `-1`.
>
> **Constraints.** $1 \le n,m \le 1000$.

<details>
<summary>Solution</summary>

### Why this approach

Every move costs either `0` or `1`. A deque-based 0-1 BFS processes zero-cost moves at the front and one-cost moves at the back, so the deque stays ordered by distance. When a cell is relaxed, push it to the front for a conveyor and to the back for a normal floor. The first time the exit is popped has the minimum cost.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<string> g(n);
    int sr = 0, sc = 0, tr = 0, tc = 0;
    for (int i = 0; i < n; ++i) {
        cin >> g[i];
        for (int j = 0; j < m; ++j) {
            if (g[i][j] == 'S') { sr = i; sc = j; }
            if (g[i][j] == 'E') { tr = i; tc = j; }
        }
    }

    const int INF = 1000000000;
    vector<vector<int>> dist(n, vector<int>(m, INF));
    deque<pair<int, int>> dq;
    dist[sr][sc] = 0;
    dq.push_back(make_pair(sr * m + sc, 0));

    const int dr[4] = {-1, 1, 0, 0};
    const int dc[4] = {0, 0, -1, 1};

    while (!dq.empty()) {
        int id = dq.front().first;
        int d = dq.front().second;
        dq.pop_front();
        int r = id / m;
        int c = id % m;
        if (d != dist[r][c]) continue;

        for (int dir = 0; dir < 4; ++dir) {
            int nr = r + dr[dir];
            int nc = c + dc[dir];
            if (nr < 0 || nr >= n || nc < 0 || nc >= m) continue;
            if (g[nr][nc] == '#') continue;
            int w = (g[nr][nc] == '*') ? 0 : 1;
            if (dist[r][c] + w < dist[nr][nc]) {
                dist[nr][nc] = dist[r][c] + w;
                if (w == 0) dq.push_front(make_pair(nr * m + nc, dist[nr][nc]));
                else dq.push_back(make_pair(nr * m + nc, dist[nr][nc]));
            }
        }
    }

    int answer = dist[tr][tc];
    printf("%d\n", answer == INF ? -1 : answer);
    return 0;
}
```

**Input**

```text
3 4
S**.
.#*.
...E
```

**Output**

```text
2
```

The path `S -> * -> * -> * -> . -> E` uses three conveyors and two normal moves, for a cost of `2`. The direct downward move costs more and hits the wall at row `1`, column `1`.

**Complexity.** $O(nm)$ time and $O(nm)$ memory. Each cell can be relaxed a constant number of times because there are only two edge weights.

### The trap

The first trap is pushing a zero-cost move to the back. That turns 0-1 BFS into ordinary BFS and destroys the ordering. Zero-cost moves go to the front; one-cost moves go to the back.

The second trap is marking a cell visited only once. A cell may first be reached at a higher cost and later at a lower cost. The algorithm must keep relaxing while the distance improves.

The third trap is assigning cost to the current cell instead of the destination cell. The move's cost is determined by the cell being entered, not the cell being left.

</details>

---

## 11. The Smallest Free Suite

> **Statement.** A hotel has a set of currently free suite numbers. The front desk performs $q$ operations:
>
> - `+ x` — suite `x` becomes free; it is currently occupied.
> - `- x` — suite `x` is occupied; it is currently free.
> - `? x` — print the smallest free suite number that is at least `x`, or `-1` if there is none.
>
> The first line contains $n$ and $q$. The second line contains the initial free suites. The next $q$ lines contain the operations.
>
> **Input.** See the statement. All suite numbers are distinct when free.
>
> **Output.** One line per `?` operation.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^{5}$, $1 \le x \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

A sorted set supports insertion, deletion, and the first element at least `x` in $O(\log n)$. The `lower_bound(x)` iterator is exactly the answer to a `?` query: if it is `end()`, no free suite is large enough; otherwise dereference it.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    set<ll> freeSuites;
    for (int i = 0; i < n; ++i) {
        ll x;
        scanf("%lld", &x);
        freeSuites.insert(x);
    }

    while (q--) {
        char op;
        ll x;
        scanf(" %c %lld", &op, &x);
        if (op == '+') {
            freeSuites.insert(x);
        } else if (op == '-') {
            freeSuites.erase(x);
        } else {
            set<ll>::iterator it = freeSuites.lower_bound(x);
            if (it == freeSuites.end()) puts("-1");
            else printf("%lld\n", *it);
        }
    }
    return 0;
}
```

**Input**

```text
6 9
10 20 30 40 50 60
? 25
+ 25
? 25
- 30
? 31
- 10
? 1
? 61
? 100
```

**Output**

```text
30
25
40
20
-1
-1
```

The first query skips `20` because it is below `25`. After `25` becomes free, it is the smallest free suite at least `25`. Occupying `30` makes `31` resolve to `40`. Occupying `10` leaves `20` as the smallest free suite for a request of `1`. Requests above `60` find nothing.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

The first trap is using `upper_bound` instead of `lower_bound`. The query asks for a suite at least `x`, so an exact match must be included.

The second trap is erasing a suite that is already occupied. The statement guarantees validity, but a defensive implementation should check `find(x)` before erasing.

The third trap is dereferencing `end()`. Always compare the iterator with `freeSuites.end()` before printing `*it`.

</details>

---

## 12. The Busy Harbor

> **Statement.** A harbor records $n$ ships. Ship $i$ arrives at time $l_i$ and departs at time $r_i$, occupying a berth during the half-open interval $[l_i, r_i)$. A ship that departs at time `t` and another that arrives at time `t` can share the berth. Find the maximum number of ships present at the same time.
>
> **Input.** The first line contains $n$. The next $n$ lines contain $l_i$ and $r_i$.
>
> **Output.** One integer: the maximum simultaneous occupancy.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^{5}$, $0 \le l_i < r_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Sort the ships by arrival time. Sweep through them and keep a multiset of departure times for the ships currently in the harbor. Before inserting the current ship, remove every departure time at most the current arrival time. The size of the multiset after insertion is the current occupancy; the maximum over all ships is the answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<pair<int, int>> ships(n);
    for (int i = 0; i < n; ++i)
        scanf("%d %d", &ships[i].first, &ships[i].second);

    sort(ships.begin(), ships.end());
    multiset<int> departures;
    int best = 0;

    for (int i = 0; i < n; ++i) {
        int arrival = ships[i].first;
        int departure = ships[i].second;
        while (!departures.empty() && *departures.begin() <= arrival)
            departures.erase(departures.begin());
        departures.insert(departure);
        best = max(best, (int)departures.size());
    }

    printf("%d\n", best);
    return 0;
}
```

**Input**

```text
7
1 10
2 4
3 5
6 9
7 8
11 12
12 13
```

**Output**

```text
3
```

At time `3`, the ships `[1,10)`, `[2,4)`, and `[3,5)` are all present, for an occupancy of `3`. No later instant reaches three.

**Complexity.** $O(n\log n)$ time and $O(n)$ memory.

### The trap

The first trap is removing departures with `< arrival` instead of `<= arrival`. Under the half-open convention, a ship departing exactly at the arrival time is already gone and must not be counted.

The second trap is `departures.erase(value)`. That removes every ship with that departure time. Erase the iterator returned by `begin()` to remove exactly one.

The third trap is assuming the input is sorted by arrival. It is not.

</details>

---

## 13. The Billboard Wall

> **Statement.** A wall is divided into $n$ adjacent columns of width `1`. Column $i$ has height $h_i$. A rectangular billboard must fit entirely inside the wall, with its bottom edge on the ground and its top edge horizontal. Find the maximum possible area of the billboard.
>
> **Input.** The first line contains $n$. The second line contains the heights.
>
> **Output.** One integer: the maximum area.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^{5}$, $1 \le h_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

For each column, the best rectangle whose minimum height is that column extends left and right until it meets a strictly shorter column. A monotonic increasing stack finds both boundaries in linear time. Zero-height sentinels at both ends force every column to be popped and make the width formula uniform.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n;
    scanf("%d", &n);
    vector<ll> h(n + 2, 0);
    for (int i = 1; i <= n; ++i) scanf("%lld", &h[i]);

    stack<int> st;
    st.push(0);
    ll best = 0;

    for (int i = 1; i <= n + 1; ++i) {
        while (h[st.top()] > h[i]) {
            int idx = st.top();
            st.pop();
            ll width = i - st.top() - 1;
            best = max(best, h[idx] * width);
        }
        st.push(i);
    }

    printf("%lld\n", best);
    return 0;
}
```

**Input**

```text
6
2 1 5 6 2 3
```

**Output**

```text
10
```

The best rectangle uses columns `3` and `4`, whose heights are `5` and `6`. The minimum is `5`, the width is `2`, and the area is `10`.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

The first trap is using `int` for the area. With $n = 2 \cdot 10^{5}$ and $h_i = 10^{9}$, the area can reach $2 \cdot 10^{14}$.

The second trap is the width formula. When a bar is popped, the new stack top is the nearest smaller bar on the left, so the width is `i - st.top() - 1`, not `i - idx`.

The third trap is omitting a sentinel. Without the right sentinel, bars still on the stack at the end are never evaluated; without the left sentinel, the first bar's width is off by one.

</details>

---

## 14. The Terraced Garden

> **Statement.** A terraced garden has $n$ columns of width `1`. Column $i$ has height $h_i$. After rain, water collects in the valleys. Find the total number of unit squares of water trapped above the terraces.
>
> **Input.** The first line contains $n$. The second line contains the heights.
>
> **Output.** One integer: the total trapped water.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^{5}$, $0 \le h_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Maintain a stack of indices with nonincreasing heights. When the current column is taller than the top, the top is the floor of a basin. The element below it is the left wall; the current column is the right wall. The water added is the basin width times the difference between the lower wall and the floor. Pop the floor and continue, because the current column may close several basins at different heights.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n;
    scanf("%d", &n);
    vector<ll> h(n);
    for (int i = 0; i < n; ++i) scanf("%lld", &h[i]);

    stack<int> st;
    ll water = 0;

    for (int i = 0; i < n; ++i) {
        while (!st.empty() && h[st.top()] < h[i]) {
            int bottom = st.top();
            st.pop();
            if (st.empty()) break;
            int left = st.top();
            ll width = i - left - 1;
            ll height = min(h[left], h[i]) - h[bottom];
            water += width * height;
        }
        st.push(i);
    }

    printf("%lld\n", water);
    return 0;
}
```

**Input**

```text
12
0 1 0 2 1 0 1 3 2 1 2 1
```

**Output**

```text
6
```

There are three basins: one unit above the zero at index `2`, four units in the long valley between heights `2` and `3`, and one unit between the two heights `2` on the right. The total is `6`.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

The first trap is reading `st.top()` after popping the floor without checking whether the stack is empty. If it is empty, there is no left wall and no basin.

The second trap is using `<=` in the while condition. Equal heights do not create a new boundary; `<=` pops the left wall and overcounts.

The third trap is forgetting to subtract the floor height. The water above the floor is `min(left, right) - bottom`, not just `min(left, right)`.

The fourth trap is overflow. The total can reach $n \cdot \max h = 2 \cdot 10^{14}$, so use `long long`.

</details>

---

## 15. The Longest Green Corridor

> **Statement.** A greenhouse records $n$ consecutive days. Each day is `1` if the crop was healthy and `0` if it was damaged. The manager wants the longest contiguous period containing at most $k$ damaged days. Find its length.
>
> **Input.** The first line contains $n$ and $k$. The second line contains the $n$ daily states.
>
> **Output.** One integer: the maximum length.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^{5}$, $0 \le k \le n$.

<details>
<summary>Solution</summary>

### Why this approach

Maintain a window `[l, r]` and the number of zeros inside it. When the zero count exceeds `k`, move `l` forward until it is at most `k` again. After the shrink, the window ending at `r` is valid, and its length is a candidate for the answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<int> a(n);
    for (int i = 0; i < n; ++i) scanf("%d", &a[i]);

    int left = 0, zeros = 0, best = 0;
    for (int right = 0; right < n; ++right) {
        if (a[right] == 0) ++zeros;
        while (zeros > k) {
            if (a[left] == 0) --zeros;
            ++left;
        }
        best = max(best, right - left + 1);
    }

    printf("%d\n", best);
    return 0;
}
```

**Input**

```text
10 2
1 1 0 1 0 0 1 1 1 1
```

**Output**

```text
7
```

The best window starts at day `4` and ends at day `10`, with the states `1 0 0 1 1 1 1`. It contains exactly two damaged days and has length `7`.

**Complexity.** $O(n)$ time and $O(1)$ extra memory.

### The trap

The first trap is updating the answer before shrinking. A window with too many zeros is invalid and will overestimate.

The second trap is forgetting to decrement `zeros` when the left end is removed. The counter then never recovers.

The third trap is sliding the left pointer by exactly one on every step. This is a variable window; the left pointer moves only while the window is invalid.

</details>

---

## 16. The Price Window

> **Statement.** A market records the price of a commodity for $n$ consecutive minutes. For every window of exactly $k$ consecutive minutes, report the maximum price in that window.
>
> **Input.** The first line contains $n$ and $k$. The second line contains the prices.
>
> **Output.** One line containing the $n-k+1$ window maxima, separated by spaces.
>
> **Constraints.** $1 \le k \le n \le 2 \cdot 10^{5}$, $|p_i| \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

A monotonic deque stores indices whose prices are decreasing from front to back. The front is the maximum of the current window. Before inserting a new index, pop smaller prices from the back: they are older and no larger, so they can never be the maximum of a future window. If the front index has left the window, pop it from the front.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<ll> a(n);
    for (int i = 0; i < n; ++i) scanf("%lld", &a[i]);

    deque<int> dq;
    for (int i = 0; i < n; ++i) {
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
        dq.push_back(i);
        if (dq.front() <= i - k) dq.pop_front();
        if (i >= k - 1)
            printf("%lld%c", a[dq.front()], i + 1 == n ? '\n' : ' ');
    }
    return 0;
}
```

**Input**

```text
8 3
1 3 -1 -3 5 3 6 7
```

**Output**

```text
3 3 5 5 6 7
```

The windows of length `3` have maxima `3`, `3`, `5`, `5`, `6`, and `7`.

**Complexity.** $O(n)$ time and $O(k)$ memory.

### The trap

The first trap is storing values instead of indices. Without indices, the deque cannot tell when the maximum has left the window.

The second trap is popping the expired front too early. Insert the new index first, then evict a front index `<= i-k`.

The third trap is printing before the first full window. The condition `i >= k-1` delays output until the window has exactly `k` elements.

</details>

---

## 17. The Inversion Audit

> **Statement.** An auditor records $n$ measurements. An inversion is a pair of indices $i < j$ with $a_i > a_j$. Count the number of inversions. Equal values are not inversions.
>
> **Input.** The first line contains $n$. The second line contains the measurements.
>
> **Output.** One integer: the number of inversions.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^{5}$, $|a_i| \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Process the array from left to right. For the current value, count how many already-seen values are strictly greater. Compress the values into ranks `1..m` and use a Fenwick tree to store frequencies. The number of seen values at most the current rank is `sum(rank)`; subtract that from the number already seen to count the strictly greater ones. Then insert the current rank.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

struct Fenwick {
    int n;
    vector<ll> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}

    void add(int i, ll delta) {
        for (; i <= n; i += i & -i) bit[i] += delta;
    }

    ll sum(int i) const {
        ll result = 0;
        for (; i > 0; i -= i & -i) result += bit[i];
        return result;
    }
};

int main() {
    int n;
    scanf("%d", &n);
    vector<ll> a(n);
    for (int i = 0; i < n; ++i) scanf("%lld", &a[i]);

    vector<ll> values = a;
    sort(values.begin(), values.end());
    values.erase(unique(values.begin(), values.end()), values.end());

    Fenwick fw((int)values.size());
    ll inversions = 0;

    for (int i = 0; i < n; ++i) {
        int rank = (int)(lower_bound(values.begin(), values.end(), a[i]) - values.begin()) + 1;
        ll notGreater = fw.sum(rank);
        inversions += (ll)i - notGreater;
        fw.add(rank, 1);
    }

    printf("%lld\n", inversions);
    return 0;
}
```

**Input**

```text
6
5 1 4 2 3 0
```

**Output**

```text
11
```

The inversions are `(5,1)`, `(5,4)`, `(5,2)`, `(5,3)`, `(5,0)`, `(1,0)`, `(4,2)`, `(4,3)`, `(4,0)`, `(2,0)`, and `(3,0)`, for a total of `11`.

**Complexity.** $O(n\log n)$ time and $O(n)$ memory.

### The trap

The first trap is forgetting compression. A Fenwick tree over values up to $10^{9}$ is impossible; compress to at most $n$ distinct values.

The second trap is counting equal values. `fw.sum(rank)` includes equals, so `seen - fw.sum(rank)` counts only strictly greater values.

The third trap is overflow. A decreasing array of $2 \cdot 10^{5}$ values has about $2 \cdot 10^{10}$ inversions.

</details>

---

## 18. The Dynamic Rank

> **Statement.** A competition keeps a multiset of scores. It performs $q$ operations:
>
> - `1 x` — insert one occurrence of score `x`.
> - `2 x` — remove one occurrence of score `x`; an occurrence is guaranteed to exist.
> - `3 k` — print the $k$-th smallest score currently present; `k` is valid.
>
> **Input.** The first line contains $q$. The next $q$ lines contain the operations.
>
> **Output.** One line per type-3 operation.
>
> **Constraints.** $1 \le q \le 2 \cdot 10^{5}$, $0 \le x \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Read all operations first, collect every score that can be inserted or removed, and compress them. A Fenwick tree stores how many times each compressed score is present. The k-th smallest is the first compressed position whose prefix count reaches `k`, found by Fenwick binary lifting in $O(\log n)$.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

struct Operation {
    int type;
    ll x;
    int k;
};

struct Fenwick {
    int n;
    vector<ll> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}

    void add(int i, ll delta) {
        for (; i <= n; i += i & -i) bit[i] += delta;
    }

    ll sum(int i) const {
        ll result = 0;
        for (; i > 0; i -= i & -i) result += bit[i];
        return result;
    }

    int kth(ll k) const {
        int idx = 0;
        int step = 1;
        while ((step << 1) <= n) step <<= 1;
        for (; step > 0; step >>= 1) {
            int next = idx + step;
            if (next <= n && bit[next] < k) {
                idx = next;
                k -= bit[next];
            }
        }
        return idx + 1;
    }
};

int main() {
    int q;
    scanf("%d", &q);
    vector<Operation> ops(q);
    vector<ll> values;

    for (int i = 0; i < q; ++i) {
        scanf("%d", &ops[i].type);
        if (ops[i].type == 1 || ops[i].type == 2) {
            scanf("%lld", &ops[i].x);
            values.push_back(ops[i].x);
        } else {
            scanf("%d", &ops[i].k);
        }
    }

    sort(values.begin(), values.end());
    values.erase(unique(values.begin(), values.end()), values.end());
    Fenwick fw((int)values.size());

    for (int i = 0; i < q; ++i) {
        if (ops[i].type == 1) {
            int rank = (int)(lower_bound(values.begin(), values.end(), ops[i].x) - values.begin()) + 1;
            fw.add(rank, 1);
        } else if (ops[i].type == 2) {
            int rank = (int)(lower_bound(values.begin(), values.end(), ops[i].x) - values.begin()) + 1;
            fw.add(rank, -1);
        } else {
            int rank = fw.kth(ops[i].k);
            printf("%lld\n", values[rank - 1]);
        }
    }
    return 0;
}
```

**Input**

```text
9
1 5
1 2
1 5
3 1
3 3
2 5
3 2
1 1
3 2
```

**Output**

```text
2
5
5
2
```

After inserting `5`, `2`, and `5`, the multiset is `{2,5,5}`. Removing one `5` leaves `{2,5}`. Inserting `1` leaves `{1,2,5}`.

**Complexity.** $O(q\log q)$ time and $O(q)$ memory.

### The trap

The first trap is using a plain `set` and walking forward to the k-th element. That is $O(k)$ per query and quadratic in the worst case.

The second trap is a negative Fenwick count. The binary-lifting `kth` assumes prefix counts are nondecreasing. A removal of an absent value breaks that assumption.

The third trap is starting the lifting step at `n` instead of at the largest power of two not exceeding `n`.

</details>

---

## 19. The Archive Query

> **Statement.** An archive contains $n$ documents. Document $i$ has size $a_i$. It performs $q$ operations:
>
> - `1 i x` — replace the size of document `i` with `x`.
> - `2 l r` — print the total size of documents `l` through `r`, inclusive.
>
> **Input.** The first line contains $n$ and $q$. The second line contains the initial sizes. The next $q$ lines contain the operations.
>
> **Output.** One line per type-2 operation.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^{5}$, $1 \le a_i,x \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

The update is a point assignment, so a segment tree fits directly: update the leaf and recompute the path to the root. A range query combines the nodes that cover the interval. The iterative tree uses a power-of-two size and zero padding, which is the identity for sums.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    int size = 1;
    while (size < n) size <<= 1;
    vector<ll> tree(2 * size, 0);

    for (int i = 0; i < n; ++i) {
        ll x;
        scanf("%lld", &x);
        tree[size + i] = x;
    }
    for (int i = size - 1; i >= 1; --i)
        tree[i] = tree[i * 2] + tree[i * 2 + 1];

    while (q--) {
        int type;
        scanf("%d", &type);
        if (type == 1) {
            int pos;
            ll value;
            scanf("%d %lld", &pos, &value);
            --pos;
            int p = size + pos;
            tree[p] = value;
            for (p >>= 1; p >= 1; p >>= 1)
                tree[p] = tree[p * 2] + tree[p * 2 + 1];
        } else {
            int l, r;
            scanf("%d %d", &l, &r);
            --l;
            --r;
            ll result = 0;
            for (l += size, r += size + 1; l < r; l >>= 1, r >>= 1) {
                if (l & 1) result += tree[l++];
                if (r & 1) result += tree[--r];
            }
            printf("%lld\n", result);
        }
    }
    return 0;
}
```

**Input**

```text
6 8
10 20 30 40 50 60
2 1 6
1 3 5
2 1 6
2 3 3
1 6 100
2 1 3
2 4 6
2 2 2
```

**Output**

```text
210
185
5
35
190
20
```

The initial total is `210`. Changing document `3` from `30` to `5` lowers it to `185`; changing document `6` from `60` to `100` raises it to `225`.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

The first trap is padding a sum tree with anything other than `0`. Padding leaves must not contribute to a query.

The second trap is the half-open query. For an inclusive input range `[l,r]`, the loop needs `r += size + 1`; forgetting the `+1` drops the last element.

The third trap is updating the leaf without recomputing its ancestors. Every node on the path to the root must be refreshed.

</details>

---

## 20. The Mandatory Backbone

> **Statement.** A country has $n$ cities and $m$ candidate roads. It must build a spanning tree that contains one specific road connecting `u` and `v` with cost `w`. Find the minimum total cost of such a tree, or `-1` if it is impossible.
>
> **Input.** The first line contains $n$, $m$, $u$, $v$, and $w$. The next $m$ lines contain the other candidate roads.
>
> **Output.** One integer: the minimum total cost, or `-1`.
>
> **Constraints.** $1 \le n,m \le 2 \cdot 10^{5}$, $1 \le w_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Add the mandatory road first with DSU, then run Kruskal on the remaining roads in increasing cost order. Adding the mandatory road cannot be skipped, and any other road that connects two already-connected components is discarded. If the resulting graph has one component, the total is optimal among all spanning trees containing the mandatory road.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

struct DSU {
    vector<int> parent, sz;
    DSU(int n) : parent(n + 1), sz(n + 1, 1) {
        for (int i = 1; i <= n; ++i) parent[i] = i;
    }
    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        parent[b] = a;
        sz[a] += sz[b];
        return true;
    }
};

struct Edge { int u, v; ll w; };

int main() {
    int n, m, u, v;
    ll w;
    scanf("%d %d %d %d %lld", &n, &m, &u, &v, &w);
    vector<Edge> edges(m);
    for (int i = 0; i < m; ++i)
        scanf("%d %d %lld", &edges[i].u, &edges[i].v, &edges[i].w);

    DSU dsu(n);
    dsu.unite(u, v);
    ll total = w;
    int components = n - 1;

    sort(edges.begin(), edges.end(), [](const Edge &a, const Edge &b) {
        return a.w < b.w;
    });

    for (int i = 0; i < m && components > 1; ++i) {
        if (dsu.unite(edges[i].u, edges[i].v)) {
            total += edges[i].w;
            --components;
        }
    }

    if (components != 1) puts("-1");
    else printf("%lld\n", total);
    return 0;
}
```

**Input**

```text
5 6 2 4 5
1 2 4
2 3 3
3 4 2
4 5 1
1 4 5
2 5 7
```

**Output**

```text
12
```

The mandatory road costs `5`. Kruskal then adds `4-5` for `1`, `3-4` for `2`, and `1-2` for `4`. The road `2-3` is skipped because it closes a cycle. The total is `5 + 1 + 2 + 4 = 12`.

**Complexity.** $O(m\log m)$ time and $O(n+m)$ memory.

### The trap

The first trap is letting Kruskal decide whether to keep the mandatory edge. Add it unconditionally before sorting the rest.

The second trap is adding the mandatory edge but not counting it in `components`. It merges two components, so the remaining number of merges decreases by one.

The third trap is overflow. The total can reach $2 \cdot 10^{14}$.

</details>

---

## Key Takeaways

1. BFS is the shortest-path algorithm when every edge costs one; `-1` in the distance array is both the unreachable marker and the visited marker.
2. Multi-source BFS starts with every source at distance zero; the answer is the maximum distance over all reachable cells.
3. DSU supports additions, not deletions. Offline reverse processing turns cuts into additions.
4. Kahn's algorithm with a min-heap produces the lexicographically smallest topological order.
5. A DAG longest-path DP initialises each task with its own duration and relaxes `dp[v] = max(dp[v], dp[u] + d[v])`.
6. Counting shortest paths needs a `ways` array; replace it on a strict improvement and add to it on an equal distance.
7. A layered Dijkstra with two coupon states solves “at most one free edge” in one run.
8. Kruskal sorts edges and adds one whenever the endpoints are in different DSU components.
9. A required edge reduces to two Dijkstra runs, one from each endpoint orientation.
10. 0-1 BFS uses a deque: zero-cost edges go to the front, one-cost edges to the back.
11. A sorted set answers “smallest value at least `x`” with `lower_bound`.
12. A sweep with a multiset of end times computes maximum interval overlap.
13. A monotonic stack computes the largest histogram rectangle in linear time.
14. Trapping rain water adds one basin whenever a taller bar closes a lower floor.
15. A variable sliding window shrinks only while its predicate is violated.
16. A monotonic deque keeps the sliding maximum in amortised $O(1)$ per element.
17. Inversion counting is a Fenwick tree over compressed values.
18. Fenwick binary lifting finds the k-th smallest value in $O(\log n)$.
19. A segment tree handles point assignments and range sums; padding must be the neutral element.
20. A mandatory-edge MST adds the edge first, then runs Kruskal on the rest.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| BFS returns `-1` for a reachable cell | target coordinates not stored | record `S` and `E` while reading |
| multi-source BFS too slow or wrong | ran one BFS per source | push all sources before the loop |
| offline DSU query answers reversed | printed while moving backwards | store and reverse, or index by query |
| topological order not lexicographically smallest | used a queue | use a min-heap |
| DAG DP overcounts a task | added `d[v]` on every prerequisite | use `max(dp[v], dp[u] + d[v])` |
| path count too small | reset `ways` on equal distance | add on equality |
| coupon used twice | allowed zero transition from layer `1` | only transition from layer `0` |
| MST misses a vertex | stopped after `n` edges | stop after `n-1` and verify connectivity |
| required-edge route wrong | checked only one direction | check both orientations |
| 0-1 BFS returns a larger cost | pushed zero-cost moves to the back | push them to the front |
| free-suite query returns the wrong room | used `upper_bound` | use `lower_bound` |
| harbor occupancy too high | used `<` instead of `<=` | remove departures `<= arrival` |
| histogram area too small | width `i - idx` | width `i - st.top() - 1` |
| water overcounted | used `<=` in the basin loop | use strict `<` |
| window invalid at update time | updated before shrinking | update after the `while` |
| sliding maximum expires | stored values, not indices | store indices and evict `<= i-k` |
| inversion count counts equals | used `sum(rank-1)` incorrectly | use `seen - sum(rank)` |
| k-th query returns a wrong value | Fenwick count went negative | never erase an absent value |
| segment tree query drops the last element | missing `+1` on `r` | use `r += size + 1` |
| mandatory edge not in the tree | let Kruskal skip it | add it unconditionally first |

---

## Practice Problems

| # | Problem | Main tool | Section |
|---|---|---|---|
| 1 | The Evacuation Order | BFS on a grid | 1 |
| 2 | The Contagion Clock | multi-source BFS | 2 |
| 3 | The Last Connection | offline reverse DSU | 3 |
| 4 | The Prerequisite Chain | Kahn + min-heap | 4 |
| 5 | The Longest Chain | DAG longest path | 5 |
| 6 | The Courier's Count | Dijkstra + path count | 6 |
| 7 | The Free Road | layered Dijkstra | 7 |
| 8 | The Cheapest Backbone | Kruskal MST | 8 |
| 9 | The Required Crossing | two Dijkstras | 9 |
| 10 | The Grid Lock | 0-1 BFS | 10 |
| 11 | The Smallest Free Suite | ordered set | 11 |
| 12 | The Busy Harbor | multiset sweep | 12 |
| 13 | The Billboard Wall | monotonic stack | 13 |
| 14 | The Terraced Garden | trapped water | 14 |
| 15 | The Longest Green Corridor | variable window | 15 |
| 16 | The Price Window | monotonic deque | 16 |
| 17 | The Inversion Audit | Fenwick + compression | 17 |
| 18 | The Dynamic Rank | Fenwick order statistics | 18 |
| 19 | The Archive Query | segment tree | 19 |
| 20 | The Mandatory Backbone | DSU + MST | 20 |

---

## Next Up

Topic 11 is the unsolved counterpart: fifty problems grouped by idea, each with published constraints and a difficulty, and none of them naming the technique. The twenty above are the worked examples; the fifty are the practice that turns recognition into speed.

