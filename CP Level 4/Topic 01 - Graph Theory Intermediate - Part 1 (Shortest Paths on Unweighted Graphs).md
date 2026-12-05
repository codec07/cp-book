# Topic 01 — Graph Theory Intermediate Part 1: Shortest Paths on Unweighted Graphs

A graph without edge weights is not a graph where distance is easy. It is a graph where distance is counted in **moves**: every edge costs exactly one, so the arithmetic disappears and only structure remains. That sounds like a simplification, and for the queue it is. For the contestant it is not, because the hard part was never the arithmetic — it was deciding what a node is.

Breadth-first search is the entire algorithm. The skill is in the state: a cell, a word, a chessboard square, a position together with a set of keys, or two walkers considered at once. Once the state is right, BFS is fifteen lines and a proof by induction. Once it is wrong, no amount of tuning will save the answer.

> **Prerequisites:** Chapter 3's BFS and DFS, grid traversal, the queue, and the adjacency-list representation. Chapter 2's $O(n+m)$ analysis. Comfort with proof by induction will make Section 2 short.
>
> **You will be able to:** prove why BFS returns shortest distances; reconstruct a shortest route; run multi-source BFS; recognise when the state must include more than a position; and solve meeting-point problems with two searches instead of one.

---

## 1. Distance is the number of edges

Let $G = (V, E)$ be an undirected graph, and fix a source $s$. The **distance** $\operatorname{dist}(s, v)$ is the smallest number of edges on any path from $s$ to $v$, or $\infty$ if no path exists. In an unweighted graph this is exactly the number of moves a token needs to travel from $s$ to $v$.

Depth-first search does not compute this. Consider a graph that is a long path $s = a_0, a_1, \dots, a_{99} = t$ plus one shortcut edge $s \to t$. A DFS that visits the long path first marks $t$ as visited after $99$ steps; when it later sees the shortcut, $t$ is already visited and the shorter distance is lost. The visited flag answers "have I been here?", not "is this the shortest way here?".

BFS answers the second question by construction. It explores the graph in **layers**:

- layer $0$ is $\{s\}$;
- layer $1$ is every unvisited neighbour of layer $0$;
- layer $k+1$ is every unvisited neighbour of layer $k$.

Every vertex in layer $k$ has distance exactly $k$, and no vertex appears in two layers. The queue is the machine that keeps the layers in order.

```cpp
vector<int> dist(n + 1, -1);
queue<int> q;
dist[s] = 0;
q.push(s);
while (!q.empty()) {
    int u = q.front();
    q.pop();
    for (int v : adj[u]) {
        if (dist[v] != -1) continue;
        dist[v] = dist[u] + 1;
        q.push(v);
    }
}
```

The check happens **before** enqueueing, not when popping. If you wait until the pop to test `dist[v] == -1`, the same vertex can be pushed many times, and the queue grows to $O(m)$ entries of duplicated work. The version above pushes each vertex at most once.

---

## 2. The invariant that proves BFS

The correctness argument is short enough to keep in your head, and it is worth keeping because every variant in this topic inherits it.

**Invariant.** At the moment a vertex $u$ is popped, the queue contains vertices with distances $\operatorname{dist}[u]$ and $\operatorname{dist}[u]+1$ only, in that order, and every vertex already discovered has its true distance.

**Base.** Initially the queue holds $s$ with distance $0$.

**Step.** Suppose $u$ is popped with distance $d$. Every undiscovered neighbour $v$ is assigned $d+1$. No shorter path to $v$ can exist: such a path would have to arrive from some vertex $w$ with distance at most $d-1$, and $w$ would have been popped earlier, at which point $v$ would already have been discovered. So $d+1$ is optimal, and $v$ joins the back of the queue behind all distance-$d$ vertices. The invariant is restored.

**Conclusion.** Every reachable vertex is discovered once, with its true distance; unreachable vertices keep $-1$.

The same argument shows the BFS **tree**: the edges $(u, \operatorname{parent}[v])$ used at discovery form a spanning tree of the reachable component, and the tree path from $s$ to $v$ has length $\operatorname{dist}[v]$. There may be other shortest paths; the tree remembers one of them.

The cost is $O(n + m)$ time and $O(n + m)$ memory for an adjacency list. For a grid with $n \cdot m$ cells and four moves each, that is $O(nm)$.

---

## 3. Reconstructing the route

Distances alone do not tell you *which* roads to take. Store the vertex that discovered each vertex:

```cpp
vector<int> parent(n + 1, 0);
// inside the BFS, when v is discovered from u:
parent[v] = u;
```

Then walk backwards from the target:

```cpp
vector<int> path;
for (int v = t; v != 0; v = parent[v]) path.push_back(v);
reverse(path.begin(), path.end());
```

The loop stops at $s$ because `parent[s]` is $0$ and no vertex is numbered $0$. If vertices are $0$-indexed, initialise `parent[s] = -1` and loop while `v != -1`.

Two details are easy to miss. First, the path is built **backwards**, so it must be reversed before printing. Second, the particular shortest path depends on the order of the adjacency lists: if two shortest paths exist, BFS returns whichever it discovers first. If a problem demands the lexicographically smallest shortest path, ordinary BFS does not guarantee it — you need a tie-breaking rule, or a BFS from the target combined with a greedy walk from the source. We return to that idea in the exercises.

---

## 4. Solved Problem 1 — The Courier's Route

> **Statement.** The northern provinces are connected by two-way roads, and every road takes exactly one day to travel regardless of its length. A courier must carry a sealed ledger from the capital to the port. She will not waste a day, so she wants a route using the fewest roads; if several such routes exist, any one of them is acceptable. The border office also needs the list of cities on the route, in travel order, so that the checkpoints can be staffed.
>
> The first line contains $n$ and $m$. The next $m$ lines each contain two cities joined by a road. The last line contains the capital $s$ and the port $t$. It is possible that the port cannot be reached at all. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le m \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Every road costs one day, so the answer is the unweighted distance from $1$ to $n$. BFS discovers vertices in nondecreasing distance, so the first time it reaches $n$ it has the minimum number of roads. The `parent` array records the edge by which each city was discovered; following parents from $n$ back to $1$ and reversing gives one shortest route.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v;
        scanf("%d %d", &u, &v);
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    int s, t;
    scanf("%d %d", &s, &t);

    vector<int> dist(n + 1, -1), par(n + 1, 0);
    queue<int> q;
    dist[s] = 0;
    q.push(s);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            if (dist[v] != -1) continue;
            dist[v] = dist[u] + 1;
            par[v] = u;
            q.push(v);
        }
    }

    if (dist[t] == -1) {
        puts("-1");
        return 0;
    }
    printf("%d\n", dist[t]);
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
9 11
1 2
1 3
2 4
3 4
4 5
5 6
6 7
7 8
8 9
2 5
3 6
1 9
```

**Output**

```text
5
1 3 6 7 8 9
```

There is no direct road from $1$ to $9$; the shortest route uses five roads. The tempting route through $2$ and $5$, namely $1, 2, 5, 6, 7, 8, 9$, uses six, because from $5$ the only way onward is back through $6$. The route through $3$ reaches $6$ in two roads and then follows the chain $6, 7, 8, 9$, for five in total. BFS finds it because it discovers $6$ at distance $2$, before any longer route can reach the same city.

**Complexity.** $O(n + m)$ time and memory.

### The trap

Marking a vertex visited when it is **popped** instead of when it is discovered. The queue then contains duplicates, and more importantly a vertex can be assigned a distance from a later, longer path if the first assignment is overwritten. The version above assigns the distance exactly once, at discovery.

The second trap is printing the path without reversing it. The parent chain runs from the target back to the source; printed as-is, it is a valid route read backwards, which is not a route at all. The third is forgetting that the source has no parent: if city numbers start at $1$, `parent[s] = 0` is a safe sentinel; if they start at $0$, it is not.

</details>

---

## 5. Multi-source BFS

Sometimes the search does not start from one vertex. A fire has several ignition points; a delivery company has several warehouses; a grid has several rotten oranges. Running a separate BFS from every source costs $O(k(n+m))$, which is far too much when $k$ is large.

The fix is a **virtual source**. Add a new vertex $X$ with a zero-cost edge to every real source, and run ordinary BFS from $X$. The first layer after $X$ is the set of sources, all at distance $0$; the rest of the search proceeds normally. In code you do not even build $X$: push every source into the queue with distance $0$ before the loop starts.

```cpp
queue<int> q;
for (int s : sources) {
    dist[s] = 0;
    q.push(s);
}
// ordinary BFS follows
```

This computes, for every vertex, the distance to the **nearest** source. The proof is the same layer argument: the queue begins with the union of all layer-$0$ sets, and each subsequent layer is the set of vertices at distance one more from the nearest source.

Multi-source BFS is also the right way to model **simultaneous propagation**. Fire, water, infection, and signal coverage all spread one edge per time step from every active vertex at once. The BFS distance is the arrival time.

---

## 6. Solved Problem 2 — The Fire Drill

> **Statement.** An underground archive is a rectangular grid of cells. Some cells are solid rock, some are floor, one holds the night archivist, one is the emergency exit, and one or more hold fires that started when a lamp fell. Every minute the archivist moves first, stepping to an adjacent floor cell (up, down, left, or right); then the fire spreads to every floor cell adjacent to a burning cell. She cannot step into a cell that is already burning when she starts her move, and she must be out of the archive before the fire reaches the exit. If she can escape, report the number of minutes; otherwise report `impossible`.
>
> The grid is given with `#` for rock, `.` for floor, `S` for the archivist, `E` for the exit, and `F` for a fire. Here $1 \le n, m \le 1000$.

<details>
<summary>Solution</summary>

### Why this approach

The fire does not care about the archivist, so its arrival time at every cell can be computed first, with one multi-source BFS from all `F` cells. Call that `fire[r][c]`. Then the archivist's problem is a BFS in which a cell is enterable at time $t$ only if $t < \text{fire}[r][c]$. Because she moves first and the fire spreads after her move, equality is death: if she and the fire arrive in the same minute, she is still in the cell when it ignites.

Both searches are $O(nm)$.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<string> g(n);
    for (int i = 0; i < n; ++i) cin >> g[i];

    int sr = -1, sc = -1, er = -1, ec = -1;
    vector<pair<int, int>> fires;
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < m; ++j) {
            if (g[i][j] == 'S') { sr = i; sc = j; }
            else if (g[i][j] == 'E') { er = i; ec = j; }
            else if (g[i][j] == 'F') fires.push_back(make_pair(i, j));
        }

    const int INF = 1000000000;
    vector<vector<int>> ft(n, vector<int>(m, INF));
    queue<pair<int, int>> q;
    for (size_t i = 0; i < fires.size(); ++i) {
        ft[fires[i].first][fires[i].second] = 0;
        q.push(fires[i]);
    }
    int dr[4] = {1, -1, 0, 0};
    int dc[4] = {0, 0, 1, -1};
    while (!q.empty()) {
        int r = q.front().first, c = q.front().second;
        q.pop();
        for (int d = 0; d < 4; ++d) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= n || nc < 0 || nc >= m) continue;
            if (g[nr][nc] == '#') continue;
            if (ft[nr][nc] > ft[r][c] + 1) {
                ft[nr][nc] = ft[r][c] + 1;
                q.push(make_pair(nr, nc));
            }
        }
    }

    vector<vector<int>> pt(n, vector<int>(m, -1));
    pt[sr][sc] = 0;
    q.push(make_pair(sr, sc));
    while (!q.empty()) {
        int r = q.front().first, c = q.front().second;
        q.pop();
        for (int d = 0; d < 4; ++d) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= n || nc < 0 || nc >= m) continue;
            if (g[nr][nc] == '#' || pt[nr][nc] != -1) continue;
            int nt = pt[r][c] + 1;
            if (nt >= ft[nr][nc]) continue;
            pt[nr][nc] = nt;
            q.push(make_pair(nr, nc));
        }
    }

    if (pt[er][ec] == -1) puts("impossible");
    else printf("%d\n", pt[er][ec]);
    return 0;
}
```

**Input**

```text
11 11
###########
#S........#
#.#.#####.#
#.#.F...#.#
#.#.###.#.#
#.#.#.#.#.#
#.#.###.#.#
#.#.....#.#
#.#######.#
#........E#
###########
```

**Output**

```text
16
```

The fire is sealed inside the inner chamber except for one gap near the top-left. It escapes and races along the top corridor, but the archivist started two cells ahead of the gap and keeps that lead all the way around the right-hand side. The fire reaches the exit in minute $17$; she reaches it in minute $16$. A one-minute difference is all the margin there is, which is exactly why the strict comparison matters.

**Complexity.** $O(nm)$ time and memory.

### The trap

Using `nt <= ft[nr][nc]` instead of `nt < ft[nr][nc]`. With equality allowed, the archivist steps into a cell at the same minute the fire arrives and is burned; the answer comes out one minute too optimistic, often on exactly the test that separates the two versions.

The second trap is the order of the two searches. If the archivist's BFS is run while the fire times are still `INF`, every cell looks safe. The fire BFS must finish first. The third is the start cell: if a fire starts on or next to `S`, the archivist may be dead at time $0$; the code handles this because the first move checks the destination's fire time, but a careless version that checks only after moving can step out and back into danger.

</details>

---

## 7. BFS on an implicit graph

Many BFS problems never build an adjacency list. The graph is defined by a **move rule**: from a state, a small set of next states is generated on the fly. The algorithm is unchanged; only the neighbour loop is replaced by a generator.

Two examples set the pattern.

**A knight on a board.** The state is a square $(r, c)$. The neighbours are the eight squares reachable by a knight move that stay on the board and are not blocked. There is no edge list; the rule is the edge list.

**A word ladder.** The state is a word. Two words are adjacent if they have the same length and differ in exactly one letter, and every intermediate word must be in a given dictionary. Generating neighbours by trying all $26$ letters in every position costs $O(L \cdot 26)$ per state; with a hash set of dictionary words, each candidate is checked in $O(L)$ or $O(1)$ depending on the representation.

The size of the state space is the budget. A knight on an $n \times n$ board has $n^2$ states; a word ladder with $10^4$ words of length $5$ has $10^4$ states; a board with keys has $n m 2^k$ states. BFS is linear in states times transitions, so the first thing to estimate is that product, not the number of input lines.

---

## 8. Solved Problem 3 — The Knight's Errand

> **Statement.** A ruined castle has a square courtyard of $n \times n$ flagstones. A knight enters at flagstone $(r_1, c_1)$ and must reach the messenger at $(r_2, c_2)$. The knight moves in the usual chess pattern: two stones in one direction and one in the perpendicular direction. Some flagstones have collapsed and cannot be landed on, including possibly the destination. Find the minimum number of moves, or report `-1` if the messenger cannot be reached.
>
> The first line contains $n$ and $k$, the number of collapsed flagstones. The next $k$ lines contain their coordinates. The last line contains $r_1, c_1, r_2, c_2$. Here $1 \le n \le 1000$, $0 \le k \le 10^{5}$, and all coordinates are $1$-indexed.

<details>
<summary>Solution</summary>

### Why this approach

The board has at most $10^6$ squares, and every square has at most eight neighbours. That is small enough for a plain BFS over the implicit graph. A `blocked` grid marks the collapsed stones; the destination is unreachable if it is blocked or never discovered.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<vector<char>> blocked(n, vector<char>(n, 0));
    for (int i = 0; i < k; ++i) {
        int r, c;
        scanf("%d %d", &r, &c);
        --r; --c;
        blocked[r][c] = 1;
    }
    int sr, sc, tr, tc;
    scanf("%d %d %d %d", &sr, &sc, &tr, &tc);
    --sr; --sc; --tr; --tc;

    vector<vector<int>> d(n, vector<int>(n, -1));
    queue<pair<int, int>> q;
    d[sr][sc] = 0;
    q.push(make_pair(sr, sc));
    int dr[8] = {2, 2, -2, -2, 1, 1, -1, -1};
    int dc[8] = {1, -1, 1, -1, 2, -2, 2, -2};
    while (!q.empty()) {
        int r = q.front().first, c = q.front().second;
        q.pop();
        for (int i = 0; i < 8; ++i) {
            int nr = r + dr[i], nc = c + dc[i];
            if (nr < 0 || nr >= n || nc < 0 || nc >= n) continue;
            if (blocked[nr][nc] || d[nr][nc] != -1) continue;
            d[nr][nc] = d[r][c] + 1;
            q.push(make_pair(nr, nc));
        }
    }
    printf("%d\n", d[tr][tc]);
    return 0;
}
```

**Input**

```text
8 3
3 3
3 4
4 3
1 1 8 8
```

**Output**

```text
6
```

One shortest route is $(1,1) \to (2,3) \to (4,4) \to (6,5) \to (8,6) \to (6,7) \to (8,8)$, which avoids all three collapsed stones. Six moves is the known minimum on an empty $8 \times 8$ board, so the obstacles did not lengthen the answer here; they only make the example less trivial.

**Complexity.** $O(n^2)$ time and memory. At $n = 1000$ the distance table is $4$ MB as `int`, which is comfortable; at $n = 5000$ it is $100$ MB and a different representation is needed.

### The trap

Mixing $1$-indexed input with $0$-indexed arrays. The subtraction must happen exactly once, at input, and nowhere else. A second trap is checking `blocked` only when popping: a blocked destination can then be "reached" and printed as a distance. Check it when generating the neighbour, as above.

The third trap is memory. `vector<vector<int>>` of size $1000 \times 1000$ allocates a thousand separate vectors, which is slower and more fragmented than one flat array of $10^6$ entries. For a single BFS it usually passes; for a hundred test cases it does not.

</details>

---

## 9. When the state is more than a position

The moment a problem has a resource that changes what is possible later, the cell is no longer the state. A vault with six keys is the standard example. Reaching the same cell with key $a$ and without it are different situations: the first can open door $A$, the second cannot. A BFS that marks the cell visited on the first arrival may permanently discard the only route that had the right key.

The fix is to make the resource part of the state:

$$\text{state} = (r, c, \text{mask}), \qquad \text{mask} \in \{0, 1\}^{k}.$$

Here bit $i$ of the mask is set if key $i$ has been collected. The transition rule changes in two places:

- stepping on a lower-case key sets its bit;
- stepping on an upper-case door is allowed only if the corresponding bit is already set.

The visited array gains a third dimension of size $2^k$. For $k \le 6$ that is at most $64$ layers, so a $30 \times 30$ grid has $57{,}600$ states — still tiny. For $k = 20$ the same grid has $18$ million states, which is usually the intended limit of a different technique, or a sign that the problem wants something else.

The same pattern handles any finite resource: the number of teleports used, the parity of a switch, the number of monsters defeated, the colour of the last edge. The state must contain **everything the future depends on**, and nothing else. That sentence is the whole of state design.

---

## 10. Solved Problem 4 — The Locked Rooms

> **Statement.** A vault is a rectangular grid of rooms. Some walls are solid, one room holds the entrance, one holds the prize, and six locked doors are labelled `A` through `F`. The matching keys are labelled `a` through `f` and lie somewhere on the floor. A door opens only while its key is being carried, and a key is never consumed. The entrance is marked `@`, the prize `+`, walls `#`, and open floor `.`. Find the minimum number of steps from the entrance to the prize, or report `-1`.
>
> Here $1 \le n, m \le 30$. There are at most six distinct keys, and every door has a matching key somewhere in the grid.

<details>
<summary>Solution</summary>

### Why this approach

The state is $(r, c, \text{mask})$, where the mask records which of the six keys have been collected. BFS over this state space explores every reachable combination of position and key set. The first time it pops the prize cell, the distance is minimal because all edges still cost one.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<string> g(n);
    for (int i = 0; i < n; ++i) cin >> g[i];

    int sr = -1, sc = -1;
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < m; ++j)
            if (g[i][j] == '@') { sr = i; sc = j; }

    vector<vector<vector<int>>> d(n, vector<vector<int>>(m, vector<int>(64, -1)));
    queue<array<int, 3>> q;
    d[sr][sc][0] = 0;
    array<int, 3> start = {{sr, sc, 0}};
    q.push(start);

    int dr[4] = {1, -1, 0, 0};
    int dc[4] = {0, 0, 1, -1};
    int ans = -1;
    while (!q.empty()) {
        array<int, 3> cur = q.front();
        q.pop();
        int r = cur[0], c = cur[1], mask = cur[2];
        if (g[r][c] == '+') { ans = d[r][c][mask]; break; }
        for (int i = 0; i < 4; ++i) {
            int nr = r + dr[i], nc = c + dc[i];
            if (nr < 0 || nr >= n || nc < 0 || nc >= m) continue;
            char ch = g[nr][nc];
            if (ch == '#') continue;
            int nm = mask;
            if (ch >= 'a' && ch <= 'f') nm |= 1 << (ch - 'a');
            if (ch >= 'A' && ch <= 'F' && !(mask & (1 << (ch - 'A')))) continue;
            if (d[nr][nc][nm] != -1) continue;
            d[nr][nc][nm] = d[r][c][mask] + 1;
            array<int, 3> nxt = {{nr, nc, nm}};
            q.push(nxt);
        }
    }
    printf("%d\n", ans);
    return 0;
}
```

**Input**

```text
7 9
#########
#@..#...#
#.#.#.#.#
#.#...#.#
#.#####.#
#a..A..+#
#########
```

**Output**

```text
10
```

The key `a` sits directly below the entrance, and the route down the left column, through the door `A`, and along the bottom row costs ten steps. There is a longer route around the top and down the right side that never touches the door; it costs fourteen. The key route wins, which is why the mask has to be part of the state: a search that marks `(5, 5)` visited on the long route would never discover that the same cell is more useful after collecting `a`.

**Complexity.** $O(n m 2^k)$ time and memory, with $k \le 6$.

### The trap

Dropping the mask from the visited array. With `d[r][c]` only, the first arrival at a cell wins, and the search loses every route that reaches the same cell with a different key set. The symptom is an answer that is too large or `-1` on a map that is clearly solvable.

The second trap is checking the door against `nm` instead of `mask`. If the key is on the same cell as the door — impossible here, but common in variants — the order matters. The third is the bit shift: `1 << (ch - 'a')` for keys and `1 << (ch - 'A')` for doors must use the same numbering, or door `A` will accept key `b`.

</details>

---

## 11. Two searches and a meeting point

A different use of BFS appears when two agents move at once. Suppose two people start at $s_1$ and $s_2$, each walks one edge per minute, and both may wait. They want to be at the same vertex as early as possible. Running BFS from each source gives $d_1[v]$ and $d_2[v]$. If they meet at $v$, the first can be there at $d_1[v]$ and the second at $d_2[v]$; with waiting allowed, the meeting time is

$$T(v) = \max\big(d_1[v], d_2[v]\big).$$

The answer is the minimum of $T(v)$ over all vertices reachable from both. This is **not** $(d_1[v] + d_2[v])/2$: they move simultaneously, so the slower one determines the time, and the faster one simply waits.

If waiting is forbidden, the problem changes. The two walkers must arrive at $v$ at the same minute, so $d_1[v]$ and $d_2[v]$ must have the same parity; if they do not, they can meet in the middle of an edge at a half-integer time, or they can loop around a cycle to adjust parity. That variant needs either a parity-augmented state or an edge-based analysis, and it is a favourite source of wrong answers.

Tie-breaking also matters. If several vertices give the same minimum time, the statement usually asks for the smallest index, the first in input order, or any of them. Read that sentence before writing the output.

---

## 12. Solved Problem 5 — The Meeting Point

> **Statement.** Two inspectors must meet in a city network of $n$ junctions and $m$ two-way streets. Every street takes one minute to walk. Inspector $A$ starts at junction $a$, inspector $B$ at junction $b$. At each minute both may either walk along one street or wait where they are. They want to stand at the same junction as early as possible. Report the junction and the earliest minute; if several junctions achieve the same earliest minute, report the smallest-numbered one. If they can never meet, report `unreachable`.
>
> Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $1 \le a, b \le n$.

<details>
<summary>Solution</summary>

### Why this approach

Two BFS runs give the distance from each inspector to every junction. For a candidate meeting junction $v$, the earlier inspector can wait, so the meeting time is the larger of the two distances. Minimising that maximum over all junctions gives the answer; scanning junctions in increasing order and replacing the best only on a strict improvement implements the smallest-index tie-break.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

vector<int> bfs(int s, const vector<vector<int>>& adj) {
    int n = (int)adj.size() - 1;
    vector<int> d(n + 1, -1);
    queue<int> q;
    d[s] = 0;
    q.push(s);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            if (d[v] != -1) continue;
            d[v] = d[u] + 1;
            q.push(v);
        }
    }
    return d;
}

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v;
        scanf("%d %d", &u, &v);
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    int a, b;
    scanf("%d %d", &a, &b);

    vector<int> da = bfs(a, adj), db = bfs(b, adj);
    int best = -1, bestTime = INT_MAX;
    for (int v = 1; v <= n; ++v) {
        if (da[v] < 0 || db[v] < 0) continue;
        int t = max(da[v], db[v]);
        if (t < bestTime) { bestTime = t; best = v; }
    }
    if (best == -1) puts("unreachable");
    else printf("%d %d\n", best, bestTime);
    return 0;
}
```

**Input**

```text
7 7
1 2
1 3
2 4
3 4
4 5
5 6
6 7
1 7
```

**Output**

```text
4 3
```

Junction $4$ is three minutes from both inspectors: $1 \to 2 \to 4$ and $7 \to 6 \to 5 \to 4$. Junction $5$ is also reachable in three minutes from both, but $4$ is smaller, so it wins the tie. The sum of the distances at $4$ is $5$, not $6$, which is a useful reminder that the meeting time is a maximum and not half the sum.

**Complexity.** $O(n + m)$ time and memory for the two BFS runs.

### The trap

Minimising $d_1[v] + d_2[v]$ instead of $\max(d_1[v], d_2[v])$. The sum rewards junctions that are far from both; the maximum measures when the slower inspector actually arrives. On the sample, the sum at junction $4$ is $5$ and at junction $5$ is $5$, while the maximum is $3$ at both — the two criteria can agree by accident, which is exactly why the wrong one survives local testing.

The second trap is the tie-break. Using `if (t <= bestTime)` replaces the answer with the largest index, not the smallest. The third is assuming the graph is connected; if one BFS leaves a junction at $-1$, that junction cannot host the meeting, and `max(-1, x)` would silently become a valid-looking number.

</details>

---

## 13. When BFS is the wrong tool

BFS is exact for unweighted graphs and for graphs whose edges all cost the same. It is not a universal shortest-path algorithm. Three nearby cases are worth recognising now, because the next two topics are built on them.

**Weights $0$ and $1$.** A deque replaces the queue: a zero-cost edge pushes to the front, a one-cost edge pushes to the back. This is **0-1 BFS**, and it is still linear. Ordinary BFS breaks because a zero-cost edge should not increase the layer.

**Arbitrary nonnegative weights.** Use Dijkstra with a priority queue, $O((n+m)\log n)$. BFS is the special case where every weight is one; Dijkstra is the general case. Topic 04 builds it.

**Negative weights.** Dijkstra fails, because a vertex popped with a tentative distance may later be improved through a negative edge. Bellman-Ford, or SPFA in practice, handles negative edges and detects negative cycles. No unweighted problem needs this, but recognising the boundary prevents applying BFS to a weighted statement.

There is also a structural trick worth knowing: **bidirectional BFS**. If the branching factor is $b$ and the distance is $d$, a one-sided BFS explores about $b^d$ states, while two searches of depth $d/2$ explore about $2b^{d/2}$. For word ladders and large implicit graphs this is the difference between passing and timing out. The implementation is a BFS from each end that stops when the frontiers touch; the bookkeeping is fiddly, but the idea is one sentence.

---

## 14. Complexity at a glance

| Setting | States | Transitions per state | Time | Memory |
|---|---|---|---|---|
| Explicit graph | $n$ | degree | $O(n+m)$ | $O(n+m)$ |
| Grid, four moves | $nm$ | $4$ | $O(nm)$ | $O(nm)$ |
| Knight on $n \times n$ | $n^2$ | $8$ | $O(n^2)$ | $O(n^2)$ |
| Grid with $k$ keys | $nm2^k$ | $4$ | $O(nm2^k)$ | $O(nm2^k)$ |
| Two-source meeting | $n$ | degree | $O(n+m)$ | $O(n+m)$ |
| Word ladder, $w$ words | $w$ | $26L$ | $O(wL)$ with hashing | $O(wL)$ |
| 0-1 weights | $n$ | degree | $O(n+m)$ | $O(n+m)$ |

Practical limits under a two-second limit: about $10^7$ states and transitions in total. A $1000 \times 1000$ grid is $10^6$ states and $4 \cdot 10^6$ transitions, which is comfortable; a $3000 \times 3000$ grid is $9 \cdot 10^6$ states and $3.6 \cdot 10^7$ transitions, which is not, especially with a `vector<vector<int>>`.

---

## 15. Unsolved problems

Five problems: two state-space searches, one implicit graph, one directed-graph variation, and one that mixes time into the state.

### 15.1 The Night Watch

> A museum is an $n \times m$ grid of rooms. A guard starts at `S`, must reach the exit `E`, and carries a torch with a battery that lasts $B$ minutes. Moving to an adjacent room costs one minute of battery; standing still costs one minute and is allowed. Some rooms contain charging stations, marked `C`; entering one instantly restores the battery to $B$. Walls are `#`. Find the minimum number of minutes to reach the exit, or `-1`. Here $1 \le n, m \le 500$ and $1 \le B \le 20$.

### 15.2 The Shortest Loop

> A directed graph has $n$ vertices and $m$ arcs. Find the length of the shortest directed cycle that contains vertex $1$, or report `-1` if no such cycle exists. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le m \le 2 \cdot 10^{5}$.

### 15.3 The Word Chain

> A dictionary of $w$ words is given, all of the same length $L$ over lower-case letters. A chain starts at the word `start` and ends at `target`; each step changes exactly one letter, and every intermediate word must be in the dictionary. Both endpoints are guaranteed to be in the dictionary. Find the number of words in the shortest chain, including both endpoints, or `0` if no chain exists. Here $1 \le w \le 5000$ and $1 \le L \le 5$.

### 15.4 The Teleport Budget

> A country has $n$ cities and $m$ two-way roads, each traversable in one day. The traveller may also use at most $k$ teleports; a teleport moves from any city to any other city in one day. Find the minimum number of days from city $1$ to city $n$. Here $1 \le n \le 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $0 \le k \le 10$.

### 15.5 The Patrol Route

> A city has $n$ junctions and $m$ one-way streets. Each street is open only during certain minutes: street $i$ can be used at minute $t$ exactly when $t \bmod p_i$ belongs to a given set of residues. A courier starts at junction $1$ at minute $0$ and needs junction $n$. Each move takes exactly one minute. Find the earliest arrival minute, or `-1`. Here $1 \le n \le 10^{4}$, $0 \le m \le 2 \cdot 10^{4}$, and $2 \le p_i \le 6$.

Problem 15.4 is the one that changes the state: the budget is part of the position, and the graph of states has $n(k+1)$ vertices. Problem 15.5 is harder than it looks, because the same junction at different minutes is not the same state — but the periods are small, so the state space is bounded.

---

## Key Takeaways

1. BFS computes shortest distances in an unweighted graph because it discovers vertices in nondecreasing distance.
2. The distance is assigned when a vertex is **discovered**, not when it is popped; assigning at pop allows duplicates and wrong distances.
3. The parent array reconstructs one shortest path; reverse it before printing.
4. Multi-source BFS is a virtual source with zero-cost edges to every source; push all sources at distance $0$.
5. When the future depends on a resource, the state must include the resource: $(r, c, \text{mask})$, $(v, \text{used})$, $(v, t \bmod p)$.
6. The cost of a state-space BFS is the number of states times the number of transitions, not the number of input lines.
7. Two-source meeting problems use two BFS runs and minimise $\max(d_1[v], d_2[v])$ when waiting is allowed.
8. Equality with a spreading hazard is death: the comparison is strict.
9. Implicit graphs need no adjacency list; the move rule is the graph, and the visited structure is the only memory.
10. BFS is not Dijkstra. Zero-one weights need a deque, general weights need a priority queue, and negative weights need Bellman-Ford.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| distances are one too large | distance assigned at pop, after a duplicate | assign at discovery |
| a shorter path is missed | DFS used instead of BFS | BFS for unweighted distance |
| path prints backwards | parent chain not reversed | `reverse(path.begin(), path.end())` |
| source has a parent | sentinel collision at vertex $0$ | use $-1$ for $0$-indexed input |
| multi-source answer too large | one BFS per source | push all sources at distance $0$ |
| fire problem too optimistic | `<=` instead of `<` | strict comparison |
| key problem returns `-1` | mask missing from visited | visited state $(r,c,\text{mask})$ |
| door opens without key | checked against `nm` | check against `mask` |
| meeting time wrong | summed distances | `max(d1[v], d2[v])` |
| tie-break picks largest | `<=` in the scan | strict `<` |
| grid BFS slow or memory-heavy | vector of vectors | flat array, reserve |
| knight off by one | mixed indexing | convert once at input |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Courier's Route | BFS distance and path reconstruction | §4 |
| 2 | The Fire Drill | multi-source BFS plus a time-dependent BFS | §6 |
| 3 | The Knight's Errand | BFS on an implicit board graph | §8 |
| 4 | The Locked Rooms | BFS with a key mask in the state | §10 |
| 5 | The Meeting Point | two BFS runs and a minimax meeting time | §12 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Night Watch | $n,m \le 500$, $B \le 20$ | BFS with battery in the state |
| 2 | The Shortest Loop | $n,m \le 2 \cdot 10^{5}$ | BFS from $1$ plus incoming arcs |
| 3 | The Word Chain | $w \le 5000$, $L \le 5$ | implicit word graph, hashing |
| 4 | The Teleport Budget | $n \le 10^{5}$, $k \le 10$ | BFS on $n(k+1)$ states |
| 5 | The Patrol Route | $n \le 10^{4}$, $p_i \le 6$ | BFS on (junction, minute mod period) |

---

## Next Up

Topic 02 changes the question from "how far is it?" to "are these two things in the same group?". Disjoint Set Union answers that question in almost constant amortised time, supports merging groups but not splitting them, and turns a surprising number of offline graph problems into a single pass. It is the first data structure in this book whose complexity is best described by an inverse Ackermann function — and the last one where that sentence needs to scare you.

