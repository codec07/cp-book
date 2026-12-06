# Topic 11 — Level 4 Unsolved Problem Set

Fifty problems. Every one is solvable with the material of this chapter, and not one of them says which technique it wants. That is deliberate: by now the technique should be inferred from the shape of the constraint, the words "at most", "exactly", "minimum", "connected", "ordered" — not from a chapter heading.

The set is grouped by the idea each group drills, but the grouping is not the answer key. Within a group, the five problems deliberately vary: one is the template, one changes the constraint, one changes the objective, one adds a second dimension, one hides the technique behind a story. If you can name the invariant in each of the five, the group has done its job.

> **Prerequisites:** Topics 01–10 of this chapter.
>
> **You will be able to:** place a fresh problem into the right family within a minute of reading it; choose between two plausible approaches on constraint grounds; and estimate whether your solution will pass before you write it.

---

## 1. How to use this set

Each problem gives a **statement**, the **constraints** a judge would publish, and a **difficulty**:

- **A** — a direct application of one pattern. Target: twenty minutes.
- **B** — one twist, or two patterns combined. Target: forty-five minutes.
- **C** — a contest problem. Target: ninety minutes, and not every attempt should succeed first time.

Nothing here is a hint. The constraints are the only honest signal, and they are always sufficient: in each case there is exactly one technique whose complexity fits comfortably inside the bound, and at least one plausible technique that does not.

Work in sittings of five, one group at a time, and keep a notebook: for each problem write down the invariant before writing code. If the notebook entry is vague, the solution will be too.

---

## 2. The fifty at a glance

| # | Problem | Group | Difficulty |
|---|---|---|---|
| 1 | The Shortest Corridor | A — BFS | A |
| 2 | The Many Doors | A — BFS | B |
| 3 | The Knight's Ledger | A — BFS | B |
| 4 | The Key Ring | A — BFS | C |
| 5 | The Two-Way Meeting | A — BFS | B |
| 6 | The Village Roll | B — DSU | A |
| 7 | The Last Cable | B — DSU | B |
| 8 | The Parity Pact | B — DSU | B |
| 9 | The Grid Alliance | B — DSU | C |
| 10 | The Component Ledger | B — DSU | A |
| 11 | The Course Order | C — topo | A |
| 12 | The Lexicographic Schedule | C — topo | B |
| 13 | The Cycle Inspector | C — topo | B |
| 14 | The Longest Project | C — topo | B |
| 15 | The Path Census | C — topo | B |
| 16 | The Weighted Courier | D — Dijkstra | A |
| 17 | The Coupon Again | D — Dijkstra | B |
| 18 | The Required Road | D — Dijkstra | B |
| 19 | The Edge Budget | D — Dijkstra | C |
| 20 | The Time Window | D — Dijkstra | C |
| 21 | The Backbone | E — MST | A |
| 22 | The Free Bridge | E — MST | B |
| 23 | The Bottleneck Route | E — MST | C |
| 24 | The Second Backbone | E — MST | C |
| 25 | The Mandatory Road | E — MST | B |
| 26 | The Nearest Tower | F — ordered sets | A |
| 27 | The Free Room | F — ordered sets | A |
| 28 | The Busy Terminal | F — ordered sets | B |
| 29 | The Calendar Audit | F — ordered sets | B |
| 30 | The Painted Fence | F — ordered sets | B |
| 31 | The Bracket Gate | G — stacks | A |
| 32 | The Next Taller | G — stacks | A |
| 33 | The Largest Poster | G — stacks | B |
| 34 | The Rain Catcher | G — stacks | B |
| 35 | The Subarray Minimums | G — stacks | C |
| 36 | The Delivery Window | H — windows | A |
| 37 | The Longest Fresh Streak | H — windows | B |
| 38 | The Distinct Route | H — windows | B |
| 39 | The Price Watch | H — windows | B |
| 40 | The Shortest Cover | H — windows | C |
| 41 | The Ledger | I — Fenwick | A |
| 42 | The Inversion Census | I — Fenwick | B |
| 43 | The Dynamic Rank | I — Fenwick | B |
| 44 | The Archive | I — segment tree | A |
| 45 | The Product Vault | I — segment tree | B |
| 46 | The Fire Escape | J — mixed | C |
| 47 | The Three-Terminal Relay | J — mixed | C |
| 48 | The Critical Path Count | J — mixed | C |
| 49 | The Sliding Median | J — mixed | C |
| 50 | The Grid of Queries | J — mixed | C |

---

## 3. Group A — Unweighted graphs and BFS

Every problem here has unit edges. The only decisions are the shape of the state and the number of sources. If the state is a single cell or vertex, ordinary BFS is enough; if it includes keys, time, or two walkers, the state graph is larger than the input graph.

**1. The Shortest Corridor** — A floor is an $n \times m$ grid of open cells (`.`) and walls (`#`). A guard starts at `S` and must reach `T`, moving up, down, left, or right. Print the minimum number of moves, or `-1`.
*Constraints:* $1 \le n,m \le 2000$. *Difficulty:* A.

**2. The Many Doors** — A museum is an $n \times m$ grid. Several cells are entrances (`*`), the rest are open (`.`) or walls (`#`). A visitor may enter from any entrance at time `0`. Print the last minute at which any open cell can be first reached, or `-1` if some open cell is unreachable.
*Constraints:* $1 \le n,m \le 1000$. *Difficulty:* B.

**3. The Knight's Ledger** — A knight moves on an $n \times m$ board. Some cells are blocked (`#`). Given `S` and `T`, print the minimum number of knight moves from `S` to `T`, or `-1`.
*Constraints:* $1 \le n,m \le 500$. *Difficulty:* B.

**4. The Key Ring** — A dungeon is an $n \times m$ grid. Keys are `a`–`e`, doors are `A`–`E`, walls are `#`, the start is `@`, and the exit is `+`. A door can be entered only if the matching key has been collected. Print the minimum number of moves to reach the exit, or `-1`.
*Constraints:* $1 \le n,m \le 100$. *Difficulty:* C.

**5. The Two-Way Meeting** — An undirected unweighted graph has $n$ vertices and $m$ edges. Two walkers start at vertices $a$ and $b$ and move one edge per minute. Find a vertex $v$ that minimises $\max(\operatorname{dist}(a,v), \operatorname{dist}(b,v))$. Print the minimum value and the smallest such vertex, or `-1` if no vertex is reachable from both.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$. *Difficulty:* B.

---

## 4. Group B — DSU and connectivity

The common shape is a growing or shrinking undirected graph. If edges are only added, a DSU is enough. If edges are removed, the timeline must be reversed. If the relation is “same or different”, the DSU must carry parity.

**6. The Village Roll** — A province has $n$ villages and $m$ roads. Print the number of connected components after all roads are built.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$. *Difficulty:* A.

**7. The Last Cable** — A network has $n$ servers and $m$ numbered cables. Events either cut a cable or ask whether two servers are connected. Print `YES` or `NO` for every query.
*Constraints:* $1 \le n,m,q \le 2 \cdot 10^{5}$. *Difficulty:* B.

**8. The Parity Pact** — There are $n$ people and $m$ statements. Each statement says two people belong to the same group or to different groups. Determine whether all statements can be true.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$. *Difficulty:* B.

**9. The Grid Alliance** — A grid of $n \times m$ cells starts completely inactive. Cells are activated one at a time, and only up, down, left, right adjacency counts. After each activation, print the number of connected components of active cells.
*Constraints:* $1 \le n,m \le 1000$, $1 \le q \le nm$. *Difficulty:* C.

**10. The Component Ledger** — A graph starts with $n$ isolated vertices. Edges are added one at a time. After each addition, print the number of connected components and the size of the component containing vertex `1`.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$. *Difficulty:* A.

---

## 5. Group C — Topological order and DAGs

A directed graph with no cycle admits an order in which every edge points forward. Once that order exists, every DP that follows the edges becomes a single linear pass. The work is producing the order, detecting the cycle, and choosing the right tie-breaker.

**11. The Course Order** — Given $n$ courses and $m$ prerequisites $a \to b$, print any valid order of all courses, or `-1` if no order exists.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$. *Difficulty:* A.

**12. The Lexicographic Schedule** — Same as Problem 11, but print the lexicographically smallest valid order.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$. *Difficulty:* B.

**13. The Cycle Inspector** — Given a directed graph, print the vertices of any directed cycle in order, or `-1` if the graph is acyclic.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$. *Difficulty:* B.

**14. The Longest Project** — A project has $n$ tasks with durations and $m$ dependencies $a \to b$. With unlimited workers, find the minimum time needed to finish every task, or `-1` if the dependencies contain a cycle.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$, $1 \le d_i \le 10^{9}$. *Difficulty:* B.

**15. The Path Census** — A DAG has $n$ vertices and $m$ edges. Count the number of distinct paths from vertex `1` to vertex `n`, modulo $10^{9}+7$.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$. *Difficulty:* B.

---

## 6. Group D — Dijkstra and weighted paths

The edges are no longer unit. The priority queue replaces the FIFO queue, and the state may need an extra dimension: a coupon, an edge budget, or a release time. The proof of Dijkstra depends on nonnegative weights; every problem here respects that.

**16. The Weighted Courier** — A directed graph has $n$ vertices and $m$ roads with nonnegative lengths. Print the shortest distance from vertex `1` to every vertex, using `-1` for unreachable vertices.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$, $0 \le w_i \le 10^{9}$. *Difficulty:* A.

**17. The Coupon Again** — A directed graph has positive road costs. You may make at most one road on your route free. Find the minimum cost from `1` to `n`.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$, $1 \le w_i \le 10^{9}$. *Difficulty:* B.

**18. The Required Road** — An undirected graph has positive road lengths. Find the shortest route from `s` to `t` that uses a specified road connecting `u` and `v`.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$, $1 \le w_i \le 10^{9}$. *Difficulty:* B.

**19. The Edge Budget** — A directed graph has positive road costs. Find the minimum cost from `s` to `t` using at most $k$ roads.
*Constraints:* $1 \le n \le 500$, $1 \le m \le 2 \cdot 10^{5}$, $1 \le k \le 500$, $1 \le w_i \le 10^{9}$. *Difficulty:* C.

**20. The Time Window** — An undirected road network has release times. Road $i$ connects $u_i$ and $v_i$, takes $w_i$ minutes, and cannot be entered before time $r_i$. Waiting at a vertex is free. Find the earliest arrival time at vertex `n` starting from vertex `1` at time `0`.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$, $0 \le r_i,w_i \le 10^{9}$. *Difficulty:* C.

---

## 7. Group E — Minimum spanning trees

The cheapest way to connect everything is a minimum spanning tree. The five problems change what “connect” means: one free edge, a bottleneck between two vertices, a second-best tree, or a tree forced to contain a particular road.

**21. The Backbone** — Given $n$ cities and $m$ undirected roads with costs, find the minimum cost of a spanning tree, or `-1` if the graph is disconnected.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$, $1 \le w_i \le 10^{9}$. *Difficulty:* A.

**22. The Free Bridge** — Given $n$ cities and $m$ undirected roads with costs, you may make one road in the spanning tree free. Find the minimum possible total cost of a spanning tree after this discount.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$, $1 \le w_i \le 10^{9}$. *Difficulty:* B.

**23. The Bottleneck Route** — An undirected weighted graph is given, followed by $q$ vertex pairs. For each pair, find the minimum possible maximum edge weight along any path connecting them.
*Constraints:* $1 \le n,m,q \le 2 \cdot 10^{5}$, $1 \le w_i \le 10^{9}$. *Difficulty:* C.

**24. The Second Backbone** — Given a connected undirected weighted graph, find the total cost of a spanning tree whose cost is strictly greater than the minimum and as small as possible.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$, $1 \le w_i \le 10^{9}$. *Difficulty:* C.

**25. The Mandatory Road** — Given $n$ cities, $m$ candidate roads, and one specific road, find the minimum cost of a spanning tree that contains the specific road, or `-1` if impossible.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$, $1 \le w_i \le 10^{9}$. *Difficulty:* B.

---

## 8. Group F — Sorted sets and intervals

The data is dynamic and the question is always about order: the nearest value, the first free value, the maximum overlap, or the union of intervals. A hash table cannot answer these; a balanced ordered container can.

**26. The Nearest Tower** — A set of tower positions is maintained under insertions and deletions. For each query position $x$, print the distance to the nearest tower, or `-1` if there are no towers.
*Constraints:* $1 \le n,q \le 2 \cdot 10^{5}$, $|x| \le 10^{9}$. *Difficulty:* A.

**27. The Free Room** — A hotel maintains the set of free room numbers. Operations make a room free, make a room occupied, or ask for the smallest free room at least $x$. Print `-1` if none exists.
*Constraints:* $1 \le n,q \le 2 \cdot 10^{5}$, $1 \le x \le 10^{9}$. *Difficulty:* A.

**28. The Busy Terminal** — Given $n$ half-open intervals $[l_i,r_i)$, find the maximum number of intervals that contain a common point.
*Constraints:* $1 \le n \le 2 \cdot 10^{5}$, $0 \le l_i < r_i \le 10^{9}$. *Difficulty:* B.

**29. The Calendar Audit** — A calendar stores non-overlapping meetings. It receives proposed half-open intervals. For each proposal, report whether it overlaps an existing meeting; if not, add it. Two meetings overlap if they share a point; touching endpoints do not overlap.
*Constraints:* $1 \le n,q \le 2 \cdot 10^{5}$, $0 \le l < r \le 10^{9}$. *Difficulty:* B.

**30. The Painted Fence** — A fence is painted by a sequence of half-open intervals. After each operation, print the total length painted at least once.
*Constraints:* $1 \le n \le 2 \cdot 10^{5}$, $0 \le l < r \le 10^{9}$. *Difficulty:* B.

---

## 9. Group G — Stacks and monotonic structures

The stack remembers the most recent unresolved element. A monotonic stack remembers only the elements that can still become an answer. The five problems ask for the next greater element, the largest rectangle, trapped water, and sums of subarray minima.

**31. The Bracket Gate** — Given a string of `()[]{}`, determine whether it is correctly balanced.
*Constraints:* $1 \le n \le 10^{6}$. *Difficulty:* A.

**32. The Next Taller** — Given $n$ tower heights, print for each tower the 1-based index of the nearest tower to the right that is strictly taller, or `0`.
*Constraints:* $1 \le n \le 2 \cdot 10^{5}$, $1 \le h_i \le 10^{9}$. *Difficulty:* A.

**33. The Largest Poster** — Given a histogram of $n$ columns with heights $h_i$, find the largest rectangular area that fits inside it.
*Constraints:* $1 \le n \le 2 \cdot 10^{5}$, $1 \le h_i \le 10^{9}$. *Difficulty:* B.

**34. The Rain Catcher** — Given $n$ terrain columns of width `1`, find the total number of unit squares of water trapped after rain.
*Constraints:* $1 \le n \le 2 \cdot 10^{5}$, $0 \le h_i \le 10^{9}$. *Difficulty:* B.

**35. The Subarray Minimums** — Given an array of $n$ positive integers, compute the sum of the minimum value over every contiguous subarray, modulo $10^{9}+7$.
*Constraints:* $1 \le n \le 2 \cdot 10^{5}$, $1 \le a_i \le 10^{9}$. *Difficulty:* C.

---

## 10. Group H — Sliding windows

A window is a promise that nothing left of the left pointer matters. The fixed window uses prefix sums; the variable window uses an add/remove invariant; the maximum window uses a monotonic deque. The counting versions multiply the idea by the number of valid suffixes.

**36. The Delivery Window** — Given $n$ daily profits and an integer $k$, find the maximum sum of exactly $k$ consecutive days.
*Constraints:* $1 \le k \le n \le 2 \cdot 10^{5}$, $|a_i| \le 10^{9}$. *Difficulty:* A.

**37. The Longest Fresh Streak** — Given a binary array and an integer $k$, find the longest contiguous segment containing at most $k$ zeros.
*Constraints:* $1 \le n \le 2 \cdot 10^{5}$, $0 \le k \le n$. *Difficulty:* B.

**38. The Distinct Route** — Given a string and an integer $k$, find the longest contiguous substring containing at most $k$ distinct characters.
*Constraints:* $1 \le n \le 2 \cdot 10^{5}$, $1 \le k \le 26$. *Difficulty:* B.

**39. The Price Watch** — Given $n$ prices and a window size $k$, print the maximum price in every window of exactly $k$ consecutive minutes.
*Constraints:* $1 \le k \le n \le 2 \cdot 10^{5}$, $|p_i| \le 10^{9}$. *Difficulty:* B.

**40. The Shortest Cover** — Given strings $s$ and $p$, find the length of the shortest contiguous substring of $s$ that contains every character of $p$ with at least the required frequency. Print `-1` if no such substring exists.
*Constraints:* $1 \le |p| \le |s| \le 2 \cdot 10^{5}$. *Difficulty:* C.

---

## 11. Group I — Fenwick and segment trees

The array changes and the query is a range. A Fenwick tree handles sums, counts, and order statistics; a segment tree handles sums, products, minima, and maxima. The five problems cover the two structures and the compression that makes them fit.

**41. The Ledger** — An array supports point additions and range-sum queries.
*Constraints:* $1 \le n,q \le 2 \cdot 10^{5}$, $|a_i|,|x| \le 10^{9}$. *Difficulty:* A.

**42. The Inversion Census** — Given an array of $n$ integers, count the pairs $i<j$ with $a_i>a_j$.
*Constraints:* $1 \le n \le 2 \cdot 10^{5}$, $|a_i| \le 10^{9}$. *Difficulty:* B.

**43. The Dynamic Rank** — A multiset supports insertions, deletions, and queries for the $k$-th smallest value.
*Constraints:* $1 \le q \le 2 \cdot 10^{5}$, $0 \le x \le 10^{9}$. *Difficulty:* B.

**44. The Archive** — An array supports point assignments and range-sum queries.
*Constraints:* $1 \le n,q \le 2 \cdot 10^{5}$, $1 \le a_i,x \le 10^{9}$. *Difficulty:* A.

**45. The Product Vault** — An array supports point assignments and range-product queries modulo $10^{9}+7$.
*Constraints:* $1 \le n,q \le 2 \cdot 10^{5}$, $0 \le a_i,x < 10^{9}+7$. *Difficulty:* B.

---

## 12. Group J — Mixed capstones

These five combine two or more ideas from the chapter. The statement never says which two; the constraints and the objective have to point at the combination. They are meant to be attempted after the first nine groups.

**46. The Fire Escape** — An $n \times m$ grid contains walls (`#`), open cells (`.`), one person (`S`), one fire source (`F`), and several exits (`E`). Each minute, the person and the fire spread to adjacent open cells. The person may leave through an exit only if they reach it strictly before the fire does. Print the earliest possible escape minute, or `-1`.
*Constraints:* $1 \le n,m \le 1000$. *Difficulty:* C.

**47. The Three-Terminal Relay** — An undirected weighted graph has three special vertices $a,b,c$. Find the minimum total length of a connected subgraph that contains all three terminals.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$, $1 \le w_i \le 10^{9}$. *Difficulty:* C.

**48. The Critical Path Count** — A DAG has $n$ tasks with durations and $m$ dependencies. Find the length of the longest path and the number of distinct longest paths, modulo $10^{9}+7$.
*Constraints:* $1 \le n,m \le 2 \cdot 10^{5}$, $1 \le d_i \le 10^{9}$. *Difficulty:* C.

**49. The Sliding Median** — Given an array of $n$ integers and an odd window size $k$, print the median of every window of exactly $k$ consecutive elements.
*Constraints:* $1 \le k \le n \le 2 \cdot 10^{5}$, $k$ is odd, $|a_i| \le 10^{9}$. *Difficulty:* C.

**50. The Grid of Queries** — An $n \times m$ grid starts at zero. Operations either add $x$ to one cell or ask for the sum of a rectangle. Process all operations online.
*Constraints:* $1 \le n,m \le 1000$, $1 \le q \le 2 \cdot 10^{5}$, $|x| \le 10^{9}$. *Difficulty:* C.

---

## 13. Suggested schedule

| Sitting | Problems | Target |
|---|---|---|
| 1 | 1–5 | BFS and state BFS; two BFS runs for meeting point |
| 2 | 6–10 | DSU from memory; offline reverse; parity |
| 3 | 11–15 | Topological order, cycle extraction, DAG DP |
| 4 | 16–20 | Dijkstra, coupon layer, edge budget, release times |
| 5 | 21–25 | Kruskal, Prim, minimax, second-best, forced edge |
| 6 | 26–30 | Ordered sets, sweeps, interval maps |
| 7 | 31–35 | Stack matching, monotonic stack, water, contributions |
| 8 | 36–40 | Fixed and variable windows, deque, minimum cover |
| 9 | 41–45 | Fenwick, compression, order statistics, segment tree |
| 10 | 46–50 | Mixed capstones under contest time |

If a sitting takes longer than its target, stop and write down the invariant you missed. The next sitting will be faster because the same invariant usually appears again.

---

## 14. Grading yourself

- **A problem is done** when the code passes every sample and you can state the complexity without looking at the statement.
- **A problem is understood** when you can explain why the greedy choice, the window shrink, or the DP transition is safe.
- **A problem is mastered** when you can solve a variant with one constraint changed, without starting from the editorial.

Score each group out of five. A group at `4/5` is ready; a group at `2/5` means reread the matching topic's **Key Takeaways** and **Common Mistakes** before moving on.

---

## Key Takeaways

1. The constraints choose the technique: $10^{5}$ rules out $O(n^{2})$, $10^{3}$ may allow it.
2. BFS is for unit edges; multi-source BFS starts every source at distance zero.
3. A state BFS adds keys, time, or position to the queue entry.
4. DSU adds edges; deletions are handled by reversing the timeline.
5. Parity DSU stores a relation, not just a component.
6. A topological order turns DAG DP into one linear pass.
7. Dijkstra needs nonnegative weights; a coupon or budget becomes a layer.
8. Kruskal is sorting plus DSU; Prim is a priority queue over the cut.
9. Minimax paths and second-best trees reuse the MST structure.
10. Ordered sets answer predecessor, successor, and interval questions.
11. Monotonic stacks solve next-greater and largest-rectangle in linear time.
12. Sliding windows are correct only when the predicate is monotone under shrinking.
13. Fenwick trees handle sums and counts; segment trees handle products and extrema.
14. Coordinate compression is the bridge between large values and small trees.
15. Always check overflow before choosing `int`.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| BFS explores the same cell repeatedly | no visited or distance marker | mark when pushing |
| multi-source BFS too slow | one BFS per source | push all sources first |
| DSU answers reversed | printed during reverse processing | store and reverse |
| parity contradiction missed | union without propagating parity | xor the relation along the path |
| topological order misses vertices | did not check the processed count | compare with $n$ |
| DAG DP overcounts | added the duration on every edge | use `max(dp[v], dp[u]+d[v])` |
| shortest path wrong with zero weights | path-count argument assumes positive weights | state positive weights or count by distance layers |
| coupon used twice | transitioned from the used layer | only transition from the unused layer |
| MST disconnected | stopped without checking components | require $n-1$ accepted edges |
| second-best MST too large | only replaced one MST edge arbitrarily | consider every non-tree edge and the maximum on its path |
| interval map leaves gaps | skipped `prev(lower_bound(l))` | step back once before merging |
| stack width off by one | used `i - idx` | use `i - st.top() - 1` |
| window count wrong | used `r-l` | use `r-l+1` |
| sliding maximum stale | stored values | store indices |
| Fenwick infinite loop | passed index `0` | use 1-based indexing |
| k-th query wrong | negative counts | never delete an absent value |
| segment tree product zero | padded with `0` | pad products with `1` |
| 2D tree memory blowup | dense allocation | compress or sweep offline |

---

## Practice Problems

| Group | Problems | Focus | Target |
|---|---|---|---|
| A | 1–5 | BFS, multi-source, state search | 2 sittings |
| B | 6–10 | DSU, reverse time, parity | 1 sitting |
| C | 11–15 | Topological order and DAG DP | 2 sittings |
| D | 16–20 | Dijkstra and layered states | 2 sittings |
| E | 21–25 | MST variants | 2 sittings |
| F | 26–30 | Ordered sets and intervals | 2 sittings |
| G | 31–35 | Stacks and monotonic structures | 2 sittings |
| H | 36–40 | Sliding windows | 2 sittings |
| I | 41–45 | Fenwick and segment trees | 2 sittings |
| J | 46–50 | Mixed capstones | 3 sittings |

Work one group at a time. Do not read the next group until the current group is at least `3/5`; the later groups assume the earlier invariants are automatic.

---

## Next Up

Chapter 5 ends here. The graph tools — BFS, DSU, topological order, Dijkstra, MST — and the data-structure tools — ordered sets, stacks, sliding windows, Fenwick and segment trees — are now the working vocabulary. Chapter 6 begins with trees: rerooting, subtree DP, and the all-roots technique. The DSU and DFS from this chapter are the prerequisites; the range-query trees become the tools that make tree queries fast.

