# Topic 03 — Graph Theory Intermediate Part 3: Topological Sort

A topological order is what you get when you take a partial order and refuse to leave anything unordered. Courses have prerequisites, build steps have dependencies, and spreadsheet cells have formulas that must be evaluated first. None of these relations says which of two unrelated items comes first; a topological order picks an arbitrary but consistent answer for all of them at once.

The question "does such an order exist?" is the question "is the graph acyclic?". The two algorithms that answer it — Kahn's indegree peeling and the DFS finishing-time order — are different views of the same induction. Kahn's is the one to reach for in contests because it detects cycles without recursion and because its queue can be turned into a priority queue when the problem asks for the lexicographically smallest schedule.

> **Prerequisites:** directed graphs, indegree and outdegree, the queue, and the BFS layer argument from Topic 01. Basic induction and the idea of a partial order.
>
> **You will be able to:** produce a topological order in $O(n+m)$; detect and extract a directed cycle; choose the lexicographically smallest or largest order; run dynamic programming on a DAG in topological order; and decide whether the order is unique.

---

## 1. Partial orders and linear extensions

A **directed graph** has edges with a direction. A **directed acyclic graph** (DAG) is a directed graph with no directed cycle. A **topological order** of a DAG is a permutation $v_1, \dots, v_n$ of its vertices such that for every edge $u \to v$, the index of $u$ is smaller than the index of $v$: every prerequisite appears before the thing that depends on it.

Three facts are worth stating precisely, because every proof in this topic uses them.

1. **Every DAG has a source.** A source is a vertex with indegree $0$. If every vertex had indegree at least $1$, following incoming edges backwards would never stop, and since the graph is finite it would eventually repeat a vertex — a directed cycle.
2. **Removing a source leaves a DAG.** Deleting a vertex and its outgoing edges cannot create a cycle.
3. **A topological order exists if and only if the graph is acyclic.** If a cycle exists, its vertices require each to come before the next and the last before the first, which is impossible. If no cycle exists, repeatedly removing a source produces an order.

The order is rarely unique. In a graph with no edges at all, every permutation is a topological order. The interesting problems are therefore not "find an order" but "find the one the statement prefers", "prove there is exactly one", or "use the order to compute something".

---

## 2. Kahn's algorithm

Kahn's algorithm is fact 1 turned into a loop. Maintain the indegree of every vertex. Put all sources in a queue. Repeatedly remove a source, append it to the order, and decrement the indegree of each of its out-neighbours; a neighbour that reaches indegree $0$ becomes a source and joins the queue.

```cpp
vector<int> indeg(n + 1, 0);
for (int u = 1; u <= n; ++u)
    for (int v : adj[u]) ++indeg[v];

queue<int> q;
for (int v = 1; v <= n; ++v)
    if (indeg[v] == 0) q.push(v);

vector<int> order;
while (!q.empty()) {
    int u = q.front();
    q.pop();
    order.push_back(u);
    for (int v : adj[u])
        if (--indeg[v] == 0) q.push(v);
}
```

If `order.size() == n`, the order is valid. If it is smaller, the remaining vertices form a subgraph in which every vertex has indegree at least $1$, so a cycle exists.

**Correctness.** At every step, the queue contains exactly the vertices whose predecessors have all been placed in the order. The algorithm places one such vertex and updates its successors. By induction, every edge points forward in the final order. If the algorithm stalls before placing all vertices, the unplaced vertices have no source among them, which by fact 1 means they contain a cycle.

**Complexity.** $O(n+m)$ time and memory: each vertex enters the queue once, and each edge is examined once.

---

## 3. Many orders, and the lexicographic one

The queue can hold several sources at once. The order in which they are popped is a free choice, and different choices produce different valid topological orders. A plain FIFO queue gives the order induced by the input; a stack gives a different one; a priority queue gives the smallest available label at every step.

The **lexicographically smallest** topological order is produced by a min-heap: always remove the smallest-labelled current source. This greedy choice is correct by an exchange argument. Suppose an optimal order starts with $x$ but the smallest available source is $y < x$. Since $y$ is a source, it has no prerequisites, so moving $y$ to the front and shifting the rest cannot violate any edge; the resulting order is lexicographically smaller, contradicting optimality. Hence the smallest source must come first, and the argument repeats on the remaining graph.

```cpp
priority_queue<int, vector<int>, greater<int>> ready;
// ... push all sources ...
while (!ready.empty()) {
    int u = ready.top();
    ready.pop();
    // ... append u, relax successors, push new sources ...
}
```

Replacing `greater<int>` with `less<int>` gives the lexicographically **largest** order. The cost rises to $O((n+m)\log n)$ because of the heap, which is still fine at $2 \cdot 10^5$.

A warning: the lexicographically smallest topological order is not necessarily the order produced by a DFS that visits neighbours in sorted order, and it is not the lexicographically smallest sequence of labels along any path. It is a global greedy choice over the set of currently available vertices.

---

## 4. Solved Problem 1 — The Course Planner

> **Statement.** A university offers $n$ courses numbered $1$ to $n$. The curriculum committee has approved $m$ prerequisite rules, each of the form "course $a$ must be taken before course $b$". A student wants a study plan containing every course exactly once and respecting every rule. Among all valid plans, the dean insists on the lexicographically smallest one, so that the plan looks orderly in the handbook. Output that plan, or `impossible` if the rules contradict each other.
>
> Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le m \le 2 \cdot 10^{5}$. The same rule may appear more than once.

<details>
<summary>Solution</summary>

### Why this approach

Kahn's algorithm with a min-heap always takes the smallest course whose prerequisites are already satisfied. The exchange argument in Section 3 shows this greedy choice is optimal. If the heap empties before all $n$ courses are placed, the remaining rules contain a cycle, and no plan exists.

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
    for (int v = 1; v <= n; ++v)
        if (indeg[v] == 0) ready.push(v);

    vector<int> order;
    while (!ready.empty()) {
        int u = ready.top();
        ready.pop();
        order.push_back(u);
        for (int v : adj[u])
            if (--indeg[v] == 0) ready.push(v);
    }

    if ((int)order.size() != n) {
        puts("impossible");
        return 0;
    }
    for (int i = 0; i < n; ++i)
        printf("%d%c", order[i], i + 1 == n ? '\n' : ' ');
    return 0;
}
```

**Input**

```text
6 6
2 1
3 1
1 4
4 5
3 5
5 6
```

**Output**

```text
2 3 1 4 5 6
```

Courses $2$ and $3$ have no prerequisites, so the plan starts with $2$. Course $1$ still needs $3$, so $3$ comes next; then $1$, then $4$, then $5$, then $6$. A FIFO queue would also produce a valid plan, but not necessarily this one; the heap is what enforces the lexicographic condition.

**Complexity.** $O((n+m)\log n)$ time, $O(n+m)$ memory.

### The trap

Using a plain queue and assuming the output is the lexicographically smallest. On the sample, a queue seeded in increasing order happens to give the same answer, which hides the bug; a graph with sources $2$ and $3$ where $2$'s successors unlock $1$ early will expose it.

The second trap is duplicate rules. If `1 2` appears twice, the indegree of $2$ is $2$, and both copies decrement it; the vertex still becomes available exactly once, so duplicates are harmless for Kahn. The same is not true for counting paths, where parallel edges are genuinely different routes.

</details>

---

## 5. Cycles: detection and extraction

Kahn's algorithm already detects a cycle: if fewer than $n$ vertices are placed, the unplaced part contains one. Extracting an actual cycle is a small extra step.

Every unplaced vertex has indegree at least $1$ **within the unplaced subgraph**, because any vertex whose remaining indegree reached $0$ would have been pushed and placed. So from any unplaced vertex you can always step to an unplaced predecessor. Walk backwards until a vertex repeats:

```cpp
vector<int> seen(n + 1, -1), back;
int cur = firstUnplaced;
while (seen[cur] == -1) {
    seen[cur] = (int)back.size();
    back.push_back(cur);
    int nxt = -1;
    for (int v : radj[cur])
        if (!removed[v]) { nxt = v; break; }
    cur = nxt;
}
```

The repeated vertex marks the start of the cycle in `back`; reverse that segment to get the edges in forward order. The walk visits each vertex at most once before the repeat, so it is $O(n+m)$ overall.

The alternative is a DFS with three colours: white (unvisited), grey (on the current stack), black (finished). An edge to a grey vertex closes a cycle; the recursion stack from that vertex to the current one is the cycle. The DFS version is natural if you already have a recursive DFS, but it needs care with stack depth at $2 \cdot 10^{5}$.

---

## 6. Solved Problem 2 — The Circular Dependency

> **Statement.** A package manager has $n$ packages and $m$ dependency rules. A rule `a b` means package $a$ must be installed before package $b$. If the rules contain a circular dependency, the installer must report one such cycle so that the maintainers can break it; otherwise it should report that the set is installable. Output the number of packages on the cycle followed by their labels in dependency order, or `acyclic` if no cycle exists.
>
> Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le m \le 2 \cdot 10^{5}$. If several cycles exist, any one of them is accepted.

<details>
<summary>Solution</summary>

### Why this approach

Run Kahn's algorithm and mark every vertex it removes. If all vertices are removed, the graph is acyclic. Otherwise, every remaining vertex has a remaining predecessor, so walking backwards along remaining edges must eventually revisit a vertex. The segment between the two visits is a cycle; reversing it puts the edges in forward order.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<vector<int>> adj(n + 1), radj(n + 1);
    vector<int> indeg(n + 1, 0);
    for (int i = 0; i < m; ++i) {
        int a, b;
        scanf("%d %d", &a, &b);
        adj[a].push_back(b);
        radj[b].push_back(a);
        ++indeg[b];
    }

    queue<int> q;
    for (int v = 1; v <= n; ++v)
        if (indeg[v] == 0) q.push(v);

    vector<char> removed(n + 1, 0);
    int processed = 0;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        removed[u] = 1;
        ++processed;
        for (int v : adj[u])
            if (--indeg[v] == 0) q.push(v);
    }

    if (processed == n) {
        puts("acyclic");
        return 0;
    }

    int start = 1;
    while (removed[start]) ++start;

    vector<int> seen(n + 1, -1), back;
    int cur = start;
    while (seen[cur] == -1) {
        seen[cur] = (int)back.size();
        back.push_back(cur);
        int nxt = -1;
        for (int v : radj[cur])
            if (!removed[v]) { nxt = v; break; }
        cur = nxt;
    }

    vector<int> cycle(back.begin() + seen[cur], back.end());
    reverse(cycle.begin(), cycle.end());
    printf("%d\n", (int)cycle.size());
    for (size_t i = 0; i < cycle.size(); ++i)
        printf("%d%c", cycle[i], i + 1 == cycle.size() ? '\n' : ' ');
    return 0;
}
```

**Input**

```text
4 4
1 2
2 3
3 1
3 4
```

**Output**

```text
3
2 3 1
```

The graph has the cycle $1 \to 2 \to 3 \to 1$ and the extra edge $3 \to 4$. Kahn removes nothing, because every vertex has indegree at least one. Starting from $1$ and walking backwards gives $1, 3, 2$, which reverses to the forward cycle $2 \to 3 \to 1 \to 2$.

**Complexity.** $O(n+m)$ time and memory.

### The trap

Using a forward walk instead of a backward one. Every remaining vertex has a remaining **predecessor**, not necessarily a remaining successor; walking forward can reach a dead end even though a cycle exists. The reverse adjacency list is what makes the walk total.

The second trap is printing the `back` vector without reversing it. The vertices are in reverse cycle order, so consecutive pairs are edges in the wrong direction. The third is the sentinel when every vertex is removed: the `while (removed[start])` loop would run past $n$ if the acyclic case were not handled first.

</details>

---

## 7. DFS finishing times

The second topological sort uses depth-first search. Run DFS from every unvisited vertex; when a vertex finishes — after all its descendants have finished — push it onto a stack. The reverse of the finishing order is a topological order.

Why it works: consider an edge $u \to v$ and the moment DFS first explores $u$. If $v$ is still white, DFS descends into $v$ and finishes it before returning to $u$, so $v$ finishes first. If $v$ is black, it finished earlier still. If $v$ is grey, it is an ancestor of $u$ on the current recursion stack, so the edge $u \to v$ closes a cycle — impossible in a DAG. Hence in a DAG every edge has $v$ finishing before $u$, and the **decreasing** finish order places $u$ before $v$. Reversing the finish order therefore gives a topological order.

The DFS version detects cycles with the grey state: an edge to a grey vertex is a back edge. It also produces the finishing times used by strongly connected components (Topic 06), which is why it is worth knowing even if Kahn's algorithm is easier for pure ordering.

At $n = 2 \cdot 10^{5}$, a recursive DFS can overflow the stack. Either write it iteratively with an explicit stack and a state array, or use Kahn's algorithm and avoid the issue entirely.

---

## 8. Dynamic programming on a DAG

A topological order is a **computation schedule**. If a value at $v$ depends only on values at its predecessors, then processing vertices in topological order guarantees that every dependency is ready when $v$ is reached. This is the bridge between graph theory and dynamic programming.

The general shape:

```cpp
for (int u : order) {
    for (int v : adj[u]) {
        dp[v] = combine(dp[v], dp[u]);
    }
}
```

Two standard instantiations:

**Longest path in edges.** Set $dp[v] = 0$ for all $v$. For each edge $u \to v$, `dp[v] = max(dp[v], dp[u] + 1)`. The answer is the maximum over all vertices. This is the length of the longest directed path; in a general graph it would be NP-hard, but the DAG makes it linear.

**Number of paths.** Set `ways[source] = 1`. For each edge $u \to v$, `ways[v] += ways[u]`. The answer is `ways[target]`. Every path is counted exactly once because each path has a unique last edge into the target, and the recurrence partitions paths by that edge.

Both run in $O(n+m)$ after the topological order. The same pattern solves longest path with vertex weights, minimum cost path, reachability, and any other recurrence whose dependencies follow the edges.

---

## 9. Solved Problem 3 — The Longest Chain

> **Statement.** A research group has $n$ experiments and $m$ precedence rules. A rule `a b` means experiment $a$ must finish before experiment $b$ can start, and each experiment takes one day. The group wants the longest possible chain of experiments where each depends on the previous one, because that chain determines the project's minimum duration. Output the number of experiments in the longest chain and one such chain in execution order.
>
> Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and the rules are guaranteed to be acyclic.

<details>
<summary>Solution</summary>

### Why this approach

In a DAG, the longest path is a linear-time DP once the vertices are topologically ordered. `dist[v]` is the length in edges of the longest path ending at $v$; relaxing an edge $u \to v$ sets `dist[v] = max(dist[v], dist[u] + 1)` and records $u$ as the predecessor. The maximum `dist` over all vertices is the answer, and following predecessors reconstructs the chain.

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

    queue<int> q;
    for (int v = 1; v <= n; ++v)
        if (indeg[v] == 0) q.push(v);

    vector<int> dist(n + 1, 0), par(n + 1, 0), order;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        order.push_back(u);
        for (int v : adj[u]) {
            if (dist[u] + 1 > dist[v]) {
                dist[v] = dist[u] + 1;
                par[v] = u;
            }
            if (--indeg[v] == 0) q.push(v);
        }
    }

    int best = 1;
    for (int v = 1; v <= n; ++v)
        if (dist[v] > dist[best]) best = v;

    printf("%d\n", dist[best]);
    vector<int> path;
    for (int v = best; v != 0; v = par[v]) path.push_back(v);
    reverse(path.begin(), path.end());
    for (size_t i = 0; i < path.size(); ++i)
        printf("%d%c", path[i], i + 1 == path.size() ? '\n' : ' ');
    return 0;
}
```

**Input**

```text
8 9
1 2
1 3
2 4
3 4
4 5
5 6
6 7
3 7
7 8
```

**Output**

```text
6
1 2 4 5 6 7 8
```

The chain $1 \to 2 \to 4 \to 5 \to 6 \to 7 \to 8$ uses six edges and seven experiments. The shortcut $3 \to 7$ creates a shorter alternative, $1 \to 3 \to 7 \to 8$, of length three; the DP keeps the longer one because it relaxes every incoming edge and takes the maximum.

**Complexity.** $O(n+m)$ time and memory.

### The trap

Initialising `dist` to a large negative number and then reading it for sources. Here every vertex can start a chain, so $0$ is the correct initial value; a negative infinity would make sources unreachable in the DP. Conversely, if the problem requires the path to start at a specific source, unreachable vertices must stay at $-\infty$ so they are not used.

The second trap is using DFS without memoisation. A DFS that explores all paths enumerates exponentially many in a DAG with many merges. The topological order is what makes each vertex's value computed once.

</details>

---

## 10. Solved Problem 4 — The Number of Routes

> **Statement.** A city has $n$ junctions and $m$ one-way streets. A cyclist starts at junction $1$ and wants to reach junction $n$. The streets form no directed cycle, so the cyclist never has to worry about looping forever. Two routes are different if their sequence of streets differs. Count the routes modulo $10^{9}+7$.
>
> Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$. There may be more than one street from $a$ to $b$; such streets are distinct and count as different choices.

<details>
<summary>Solution</summary>

### Why this approach

Topologically order the junctions. Every route into $v$ ends with exactly one incoming street $u \to v$, and the number of routes ending with that street equals the number of routes to $u$. Summing over incoming streets gives

$$\text{ways}[v] = \sum_{u \to v} \text{ways}[u],$$

with `ways[1] = 1`. Processing in topological order guarantees that every `ways[u]` is final before it contributes.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

const int MOD = 1000000007;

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

    queue<int> q;
    for (int v = 1; v <= n; ++v)
        if (indeg[v] == 0) q.push(v);

    vector<long long> ways(n + 1, 0);
    ways[1] = 1;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            ways[v] = (ways[v] + ways[u]) % MOD;
            if (--indeg[v] == 0) q.push(v);
        }
    }
    printf("%lld\n", ways[n]);
    return 0;
}
```

**Input**

```text
6 7
1 2
1 3
2 4
3 4
4 5
4 6
5 6
```

**Output**

```text
4
```

The four routes are $1 \to 2 \to 4 \to 5 \to 6$, $1 \to 2 \to 4 \to 6$, $1 \to 3 \to 4 \to 5 \to 6$, and $1 \to 3 \to 4 \to 6$. The recurrence counts them by their last edge: two arrive at $6$ from $5$, and each of those is reachable in two ways through $4$, giving four.

**Complexity.** $O(n+m)$ time and memory.

### The trap

Initialising `ways` to $1$ for every vertex. That counts the empty path at every junction, so a junction with no route from $1$ contributes phantom routes. Only the source gets `ways[1] = 1`; every other vertex starts at $0$.

The second trap is taking the modulus only at the end. With $2 \cdot 10^{5}$ vertices the count can be astronomical, and `long long` overflows long before the final print. Reduce after every addition. The third is forgetting that parallel streets are distinct: the adjacency list stores both, and the recurrence adds `ways[u]` twice, which is the intended behaviour for this statement.

</details>

---

## 11. Is the order unique?

A topological order is **unique** exactly when, at every step of Kahn's algorithm, the ready set has size one. The proof is short.

If at some step there are two zero-indegree vertices $u$ and $v$, choose $u$ next and complete the order arbitrarily; then choose $v$ next and complete it. Both completions are valid, because removing either source leaves a DAG and the rest of the algorithm never needs the other to have been chosen. The two orders differ at the current position, so the order is not unique.

Conversely, if the ready set always has size one, there is no choice at any step, so exactly one order is produced.

This gives a linear test:

```cpp
while (!ready.empty()) {
    if (ready.size() > 1) return false;   // not unique
    int u = ready.top();
    ready.pop();
    // relax successors
}
return true;
```

The criterion is equivalent to saying that the DAG has a **Hamiltonian path** consistent with the order: a unique topological order exists iff there is a directed path through all $n$ vertices. If two consecutive vertices in the order had no edge between them, they could be swapped, contradicting uniqueness. The queue-size test is easier to implement than checking the Hamiltonian path directly, but the equivalence is a useful sanity check.

Do not confuse "unique order" with "unique answer to a DP on the DAG". A DAG can have many topological orders and still have a unique longest path or a unique shortest path. Uniqueness of the order is a statement about the partial order, not about the optimisation.

---

## 12. Solved Problem 5 — The Unique Schedule

> **Statement.** A factory has $n$ jobs and $m$ precedence rules. A rule `a b` says job $a$ must be completed before job $b$ can begin. The foreman wants to know whether the rules determine the order of the jobs completely. If they do, print that order; if more than one order satisfies the rules, print `ambiguous`.
>
> Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le m \le 2 \cdot 10^{5}$. The rules are guaranteed to be acyclic.

<details>
<summary>Solution</summary>

### Why this approach

Run Kahn's algorithm and inspect the ready set before every removal. If it ever contains more than one job, the next choice is not forced, so at least two valid orders exist. If it always contains exactly one, every step is forced and the order is unique.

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
    for (int v = 1; v <= n; ++v)
        if (indeg[v] == 0) ready.push(v);

    vector<int> order;
    while (!ready.empty()) {
        if (ready.size() > 1) {
            puts("ambiguous");
            return 0;
        }
        int u = ready.top();
        ready.pop();
        order.push_back(u);
        for (int v : adj[u])
            if (--indeg[v] == 0) ready.push(v);
    }

    for (int i = 0; i < n; ++i)
        printf("%d%c", order[i], i + 1 == n ? '\n' : ' ');
    return 0;
}
```

**Input**

```text
5 4
1 2
2 3
3 4
4 5
```

**Output**

```text
1 2 3 4 5
```

Every step has exactly one available job, so the chain is forced.

A second run shows the other branch:

**Input**

```text
4 2
1 2
3 4
```

**Output**

```text
ambiguous
```

At the start, jobs $1$ and $3$ are both available, and either can be scheduled first. The two orders $1,2,3,4$ and $3,4,1,2$ both satisfy the rules.

**Complexity.** $O((n+m)\log n)$ with the heap; a plain queue would give $O(n+m)$, because the uniqueness test does not need the smallest label, only the count. The heap is kept here so that the unique order is printed in increasing label order when it exists.

### The trap

Checking uniqueness only at the end, or counting the number of topological orders. The ready-set test is local and sufficient: one step with two choices already proves non-uniqueness, and there is no need to enumerate the orders.

The second trap is using a `set` and reading its size **after** pushing successors. The check must happen before removing the next vertex, on the current ready set. A third trap is returning early while input remains unread in an interactive setting; here the entire input is read before the algorithm starts, so the early return is safe.

</details>

---

## 13. Layers, rounds, and parallel time

Kahn's algorithm can be run **layer by layer**: take every vertex currently in the queue, process all of them as one round, and collect the next round's vertices. The number of rounds is the length of the longest path in vertices, also called the **critical path**.

This is the answer to a different scheduling question. If every job takes one day and there is no limit on how many jobs can run at once, the minimum project duration is the number of layers, because jobs in the same layer have no dependency between them and can all run together. If the problem asks for the minimum number of **semesters** in which a student can finish all courses, this is the quantity.

The layer count is not the number of topological orders, and it is not the lexicographically smallest order. Three different questions, three different algorithms:

| Question | Method |
|---|---|
| Any valid order | Kahn with a queue |
| Lexicographically smallest order | Kahn with a min-heap |
| Minimum number of rounds | Kahn by layers, or longest path |
| Number of valid orders | subset DP (exponential in $n$) |
| Is the order unique? | ready-set size at every step |

The layered version is also useful for **parallel processing** problems: each layer is a set of tasks that can be assigned to different machines. With a limited number of machines, the problem changes again and usually becomes harder; the layer count is only the unlimited-parallelism bound.

---

## 14. Complexity at a glance

| Task | Time | Memory |
|---|---|---|
| Kahn with a queue | $O(n+m)$ | $O(n+m)$ |
| Kahn with a min-heap | $O((n+m)\log n)$ | $O(n+m)$ |
| DFS finishing order | $O(n+m)$ | $O(n+m)$ |
| Cycle extraction after Kahn | $O(n+m)$ | $O(n+m)$ |
| Longest path / path count | $O(n+m)$ | $O(n+m)$ |
| Uniqueness test | $O(n+m)$ | $O(n+m)$ |
| Number of topological orders | $O(n2^{n})$ | $O(2^{n})$ |

At $n = 2 \cdot 10^{5}$ and $m = 2 \cdot 10^{5}$, the linear algorithms run in a few milliseconds. The heap version is slower by a logarithmic factor but still well within limits. The subset DP is only usable for $n \le 20$ or so; beyond that, counting topological orders is #P-complete and no polynomial algorithm is known.

---

## 15. Unsolved problems

Five problems: a scheduling variant, a lexicographic variant, a weighted DP, a counting problem, and a validation problem.

### 15.1 The Semester Plan

> A university has $n$ courses and $m$ prerequisite rules `a b`, meaning $a$ must be taken before $b$. A student may take any number of courses in one semester, but a course can only be taken after all its prerequisites are completed. Find the minimum number of semesters needed to finish every course. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le m \le 2 \cdot 10^{5}$; the rules are acyclic.

### 15.2 The Recipe Book

> A cookbook has $n$ recipes and $m$ rules `a b`, meaning recipe $a$ must be prepared before recipe $b$. The editor wants the lexicographically **largest** valid order of the recipes. Output it, or `impossible` if the rules contain a cycle. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le m \le 2 \cdot 10^{5}$.

### 15.3 The Critical Task

> A project has $n$ tasks and $m$ precedence rules `a b`. Each task $i$ has a duration $w_i$, and a task can start only after all its predecessors have finished. Tasks may run in parallel without limit. Find the minimum time needed to finish all tasks. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $1 \le w_i \le 10^{9}$.

### 15.4 The Two Watchers

> A DAG has $n$ vertices and $m$ edges. Count the number of distinct topological orders modulo $10^{9}+7$. Here $1 \le n \le 20$ and $0 \le m \le \frac{n(n-1)}{2}$.

### 15.5 The Claimed Order

> A DAG has $n$ vertices and $m$ edges. A sequence of all $n$ vertices is proposed as a topological order. Decide whether it is valid. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and the sequence is a permutation of the vertices.

Problem 15.3 is the weighted version of the critical path: replace the edge relaxation with `finish[v] = max(finish[v], finish[u] + w[v])`. Problem 15.4 cannot be solved by Kahn's algorithm; it needs a subset DP over the vertices already placed, with $2^{n}$ states. Problem 15.5 looks trivial until you notice that checking every edge against every pair is quadratic; a position array turns it into a single pass.

---

## Key Takeaways

1. A topological order places every edge's tail before its head; it exists exactly when the graph is acyclic.
2. Every DAG has a source, and removing a source preserves acyclicity; Kahn's algorithm is that observation in a loop.
3. Kahn's algorithm is $O(n+m)$ and detects cycles by leaving vertices unplaced.
4. A min-heap in place of the queue gives the lexicographically smallest order, at $O((n+m)\log n)$.
5. An unplaced vertex always has an unplaced predecessor, so walking backwards extracts a cycle.
6. DFS finishing times give another topological order; a grey neighbour signals a cycle.
7. A topological order is a computation schedule for any DP whose dependencies follow the edges.
8. Longest path and path counting in a DAG are linear; in a general graph, longest path is hard.
9. The order is unique exactly when the ready set has size one at every step.
10. Minimum rounds with unlimited parallelism is the longest path in vertices, not the number of orders.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| missing vertices in the order | cycle, but not detected | compare `order.size()` with $n$ |
| wrong lexicographic order | plain queue | min-heap of ready vertices |
| cycle walk reaches a dead end | walked forward | walk backwards along incoming edges |
| cycle printed in reverse | forgot to reverse the segment | reverse before printing |
| longest path too short | initialised `dist` to $-\infty$ | sources start at $0$ |
| path count inflated | every vertex initialised to $1$ | only the source gets $1$ |
| path count overflows | modulus applied late | reduce after every addition |
| uniqueness test fails | checked after pushing successors | check before popping |
| DFS stack overflow | recursion at $2 \cdot 10^{5}$ | iterative DFS or Kahn |
| duplicate edges break indegree | assumed simple graph | duplicates are harmless for Kahn |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Course Planner | Kahn with a min-heap for lexicographic order | §4 |
| 2 | The Circular Dependency | cycle extraction from the unplaced vertices | §6 |
| 3 | The Longest Chain | longest path DP in a DAG | §9 |
| 4 | The Number of Routes | path counting in topological order | §10 |
| 5 | The Unique Schedule | ready-set uniqueness test | §12 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Semester Plan | $n,m \le 2 \cdot 10^{5}$ | longest path in vertices |
| 2 | The Recipe Book | $n,m \le 2 \cdot 10^{5}$ | Kahn with a max-heap |
| 3 | The Critical Task | $n,m \le 2 \cdot 10^{5}$ | weighted longest path |
| 4 | The Two Watchers | $n \le 20$ | subset DP over placed vertices |
| 5 | The Claimed Order | $n,m \le 2 \cdot 10^{5}$ | position array, one pass |

---

## Next Up

Topic 04 puts the weights back. When edges cost different amounts, the layer argument collapses — a vertex reached in three cheap edges may be closer than one reached in two expensive ones — and the queue must be replaced by a priority queue. Dijkstra's algorithm restores order, at the price of requiring non-negative weights. It is the natural next step after BFS, and the first algorithm in this book where the choice of container is the algorithm.

