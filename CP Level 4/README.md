# Chapter 5 - CP Level 4

> **Part 4 of 4 complete · 11 of 11 topics · 10,033 lines · 74,533 words · 121 code blocks · 65 complete programs · ≈ 5.9 hours of reading**

Chapter 5 is where graph theory stops being "BFS and DFS" and becomes a toolbox, and where the standard containers stop being incidental. The first half is about **structure**: how distance behaves when every edge costs one, how to maintain a partition under merges, and how to linearise a set of dependencies. The second half is about **weights and ordered data**: Dijkstra, minimum spanning trees, sorted sets, stacks, sliding windows, Fenwick trees, and segment trees.

Part 4 closes the chapter. Topic 10 is the twenty-problem solved set: one worked example for every major tool, with the full program and the verified output. Topic 11 is the fifty-problem unsolved set: ten groups of five, each with published constraints and a difficulty, and none of them naming the technique.

Every solved problem is written as contest prose — a story, decoys, one paragraph that matters — with the solution folded behind a disclosure triangle. The constraints are the only hint, which is exactly what a judge gives you.

> **Status.** Chapter 5 is complete. All eleven topics are written, all 65 complete programs are compiled and verified, and the fifty unsolved problems are grouped and constrained.

---

## What the chapter contains

| # | Topic | What it gives you | Sections | Lines | ~Time |
|---|---|---|---|---|---|
| 01 | [Graph Theory Intermediate Part 1](Topic%2001%20-%20Graph%20Theory%20Intermediate%20-%20Part%201%20%28Shortest%20Paths%20on%20Unweighted%20Graphs%29.md) | BFS distance and proof, path reconstruction, multi-source BFS, state BFS with keys, two-source meeting | 19 | 774 | 32 min |
| 02 | [Graph Theory Intermediate Part 2](Topic%2002%20-%20Graph%20Theory%20Intermediate%20-%20Part%202%20%28Disjoint%20Set%20Union%29.md) | Union by size, path compression, component counts, parity DSU, offline reverse time, grid activation | 20 | 931 | 30 min |
| 03 | [Graph Theory Intermediate Part 3](Topic%2003%20-%20Graph%20Theory%20Intermediate%20-%20Part%203%20%28Topological%20Sort%29.md) | Kahn's algorithm, cycle extraction, lexicographic order, DP on a DAG, uniqueness | 19 | 773 | 28 min |
| 04 | [Graph Theory Intermediate Part 4](Topic%2004%20-%20Graph%20Theory%20Intermediate%20-%20Part%204%20%28Shortest%20Paths%20with%20Non-Negative%20Weights%29.md) | Dijkstra and its proof, lazy deletion, path reconstruction, state layers, grids, required edges, time windows | 19 | 896 | 37 min |
| 05 | [Graph Theory Intermediate Part 5](Topic%2005%20-%20Graph%20Theory%20Intermediate%20-%20Part%205%20%28Minimum%20Spanning%20Trees%29.md) | Kruskal, Prim, cut and cycle properties, MST uniqueness, bottleneck paths, one free edge, dense Prim | 20 | 1,018 | 43 min |
| 06 | [Data Structures Intermediate Part 1](Topic%2006%20-%20Data%20Structures%20Intermediate%20-%20Part%201%20%28Operations%20on%20Sorted%20Set%20and%20Sorted%20Sets%20with%20Custom%20Comparators%29.md) | Sorted sets and multisets, predecessor/successor, custom comparators, interval maps, dynamic minimum gap | 16 | 850 | 30 min |
| 07 | [Data Structures Intermediate Part 2](Topic%2007%20-%20Data%20Structures%20Intermediate%20-%20Part%202%20%28Stacks%29.md) | Bracket matching, monotonic stacks, next greater, largest rectangle, trapped water, postfix evaluation | 19 | 750 | 29 min |
| 08 | [Data Structures Intermediate Part 3](Topic%2008%20-%20Data%20Structures%20Intermediate%20-%20Part%203%20%28Sliding%20Window%29.md) | Fixed and variable windows, distinct counts, at-most/exactly-K counting, monotonic deque, event windows | 17 | 680 | 25 min |
| 09 | [Data Structures Intermediate Part 4](Topic%2009%20-%20Data%20Structures%20Intermediate%20-%20Part%204%20%28Point%20Update%20Range%20Sum%29.md) | Fenwick trees, segment trees, coordinate compression, inversion counting, order statistics, range products | 16 | 851 | 28 min |
| 10 | [Level 4 Solved Problem Set](Topic%2010%20-%20Level%204%20Solved%20Problem%20Set.md) | Twenty worked problems across BFS, DSU, topo, Dijkstra, MST, sets, stacks, windows, Fenwick, and segment trees | 24 | 2,119 | 51 min |
| 11 | [Level 4 Unsolved Problem Set](Topic%2011%20-%20Level%204%20Unsolved%20Problem%20Set.md) | Fifty grouped problems with constraints and difficulty, from templates to mixed capstones | 18 | 391 | 22 min |

**Totals:** 11 topics · 207 sections · 10,033 lines · 74,533 words · 121 `cpp` blocks · **65 complete programs compiled and run against the output shown** · 65 collapsible solutions · 95 unsolved problems.

Part 4 alone adds 2 topics · 42 sections · 2,510 lines · 15,425 words · 20 `cpp` blocks · 20 complete programs · 20 solved problems · 50 unsolved problems.

---

## What Part 4 adds

### Topic 10 — Level 4 Solved Problem Set

Twenty problems, one per section. The set is ordered as a tour of the chapter, but each statement stands alone:

1. **The Evacuation Order** — grid BFS.
2. **The Contagion Clock** — multi-source BFS.
3. **The Last Connection** — offline reverse DSU.
4. **The Prerequisite Chain** — lexicographically smallest topological order.
5. **The Longest Chain** — longest path in a DAG.
6. **The Courier's Count** — Dijkstra with shortest-path counting.
7. **The Free Road** — layered Dijkstra with one free edge.
8. **The Cheapest Backbone** — Kruskal MST.
9. **The Required Crossing** — shortest path through a required edge.
10. **The Grid Lock** — 0-1 BFS with a deque.
11. **The Smallest Free Suite** — ordered-set `lower_bound`.
12. **The Busy Harbor** — multiset sweep for maximum overlap.
13. **The Billboard Wall** — largest rectangle in a histogram.
14. **The Terraced Garden** — trapped rain water with a stack.
15. **The Longest Green Corridor** — variable window with at most $k$ zeros.
16. **The Price Window** — sliding maximum with a monotonic deque.
17. **The Inversion Audit** — Fenwick tree plus coordinate compression.
18. **The Dynamic Rank** — Fenwick order statistics.
19. **The Archive Query** — segment tree point update and range sum.
20. **The Mandatory Backbone** — MST forced to contain a given road.

Each solution includes **Why this approach**, the full program, the verified input/output, the complexity, and **The trap** — the mistake that produces a plausible wrong answer.

### Topic 11 — Level 4 Unsolved Problem Set

Fifty problems in ten groups of five:

- **A — BFS:** shortest corridor, many doors, knight's ledger, key ring, two-way meeting.
- **B — DSU:** village roll, last cable, parity pact, grid alliance, component ledger.
- **C — Topological order:** course order, lexicographic schedule, cycle inspector, longest project, path census.
- **D — Dijkstra:** weighted courier, coupon again, required road, edge budget, time window.
- **E — MST:** backbone, free bridge, bottleneck route, second backbone, mandatory road.
- **F — Ordered sets:** nearest tower, free room, busy terminal, calendar audit, painted fence.
- **G — Stacks:** bracket gate, next taller, largest poster, rain catcher, subarray minimums.
- **H — Sliding windows:** delivery window, longest fresh streak, distinct route, price watch, shortest cover.
- **I — Fenwick and segment trees:** ledger, inversion census, dynamic rank, archive, product vault.
- **J — Mixed capstones:** fire escape, three-terminal relay, critical path count, sliding median, grid of queries.

Each problem gives a statement, constraints, and a difficulty of **A**, **B**, or **C**. No solution is included; the constraints are the only hint.

---

## Prerequisites

- [Chapter 3 - CP Level 2](../CP%20Level%202/README.md) in full, especially BFS, DFS, flood fill, grids, and adjacency lists.
- [Chapter 4 - CP Level 3](../CP%20Level%203/README.md), Topics 04–09: the DP discipline of state, order, and transition.
- Queues, priority queues, and the difference between $O(n)$ and $O(n\log n)$.
- For Topic 02's parity section: xor and modular arithmetic.
- For Topic 03's DP section: the idea that a topological order is a valid evaluation order.
- For Topic 04: the relaxation pattern from DP, and comfort with `long long` distances.
- For Topic 05: DSU from Topic 02, and the greedy exchange argument.
- For Topic 06: sorting, binary search, pairs, and iterators.
- For Topic 07: arrays, vectors, and index-based loops.
- For Topic 08: prefix sums, frequency arrays, and the two-pointer idea.
- For Topic 09: binary representation, coordinate compression, and the prefix-sum pattern.
- For Topics 10–11: every tool above, plus the discipline of reading constraints before choosing one.

If BFS is not yet automatic, read Topic 01 before anything else in this chapter. Topics 04 and 05 both assume that you can write a queue-based search and a DSU without thinking. Topics 06–09 assume that `sort`, `lower_bound`, and a frequency array are already familiar tools.

---

## What you will be able to do after Chapter 5

- [ ] Prove that BFS assigns shortest distances, and explain why DFS does not.
- [ ] Reconstruct one shortest path with a parent array and print it in the correct order.
- [ ] Recognise when the state must include a key mask, a budget, or a time residue.
- [ ] Run multi-source BFS and compute arrival times for a spreading hazard.
- [ ] Implement DSU with union by size and path compression, and state the amortised bound.
- [ ] Maintain component counts and sizes without reading stale roots.
- [ ] Detect contradictions in "same/different" constraints with a parity DSU.
- [ ] Turn deletions into additions by processing operations backwards.
- [ ] Count connected regions while activating grid cells one at a time.
- [ ] Produce a topological order with Kahn's algorithm, detect a cycle, and extract one.
- [ ] Choose the lexicographically smallest order with a min-heap.
- [ ] Run longest-path and path-counting DP on a DAG in linear time.
- [ ] Decide whether a topological order is unique from the ready set.
- [ ] Implement Dijkstra with lazy deletion and prove why settling the closest vertex is safe.
- [ ] Reconstruct a shortest path and handle unreachable targets without walking off the array.
- [ ] Add a coupon, a fuel tank, or a bounded edge count as a layer in the state graph.
- [ ] Run Dijkstra on a grid and choose between Dijkstra, 0-1 BFS, and BFS.
- [ ] Solve required-edge and required-vertex problems with two Dijkstras.
- [ ] Handle release times and waiting with `max(d, r) + w`.
- [ ] Implement Kruskal with DSU and Prim with a heap, and prove both from the cut property.
- [ ] Decide whether an MST is unique using equal-weight groups.
- [ ] Answer a minimax path query with Kruskal or with the MST path maximum.
- [ ] Compute the effect of one free edge from the heaviest MST edge.
- [ ] Run dense Prim on an implicit complete graph in $O(n^2)$ time and $O(n)$ memory.
- [ ] Use `lower_bound`, `upper_bound`, and iterator stepping for predecessor and successor queries.
- [ ] Remove one duplicate from a `multiset` without deleting every copy.
- [ ] Write a strict weak comparator for a struct with a tie-breaker.
- [ ] Maintain disjoint intervals and their total covered length in a `map`.
- [ ] Track the minimum gap in a changing set with a `set` plus a `multiset`.
- [ ] Match nested brackets with an explicit stack.
- [ ] Find the next greater element and the largest histogram rectangle in $O(n)$.
- [ ] Trap rain water with a monotonic stack and evaluate a postfix expression.
- [ ] Maintain a fixed or variable window with an add/remove invariant.
- [ ] Count subarrays with at most $K$ or exactly $K$ distinct values.
- [ ] Keep a sliding maximum with a monotonic deque.
- [ ] Implement a Fenwick tree for point add and range sum.
- [ ] Count inversions with coordinate compression and a Fenwick tree.
- [ ] Find the k-th smallest value with Fenwick binary lifting.
- [ ] Use a segment tree for point assignment, range sum, and range product.
- [ ] Choose between a Fenwick tree and a segment tree from the aggregate and the update type.
- [ ] Recognise when a statement needs multi-source BFS or a state BFS.
- [ ] Process deletions offline with reverse DSU.
- [ ] Count shortest paths, use a coupon, and force a required edge.
- [ ] Combine Kruskal with a mandatory edge.
- [ ] Build a 0-1 BFS around a deque.
- [ ] Choose between a set, a monotonic stack, a window, a Fenwick tree, and a segment tree from the constraints.
- [ ] Attempt a Level 4 problem under contest time and know which invariant to write down first.

---

## Dependency graph

```
01 BFS / unweighted distances
 ├─→ 02 DSU ──────────────────────────→ 05 MST / Kruskal
 ├─→ 03 Topological sort
 │        └─→ 04 Dijkstra / weights ──→ 05 MST / Prim, bottleneck
 └────────────────────────────────────→ 06 sorted sets
                                              ├─→ 07 stacks
                                              ├─→ 08 sliding window
                                              └─→ 09 Fenwick / segment tree
                                                       └─→ 10–11 Level 4 sets
```

Topic 01 is the only prerequisite for everything else in the graph section. Topic 02 and Topic 03 are independent of each other, but both feed later material: DSU is the engine of Kruskal, and topological order appears in every dependency or scheduling problem. Topic 04 is the bridge from unweighted to weighted graphs, and Topic 05 reuses both DSU (Kruskal) and the priority queue (Prim).

The data-structure topics are deliberately more independent. Topic 06 supplies the ordered-set operations that Topic 09 uses for compression and order statistics. Topic 07 supplies the monotonic discipline that Topic 08 extends to a deque. Topic 09 supplies the range-query tools that the Level 4 sets combine with the graph algorithms.

---

## How the chapter is verified

- Every complete program in the eleven topics was compiled with `g++ -std=c++11 -O2` and run against the input shown.
- Every output block is the actual stdout of that run, not a hand-computed guess.
- The solved problems use original contest-style statements with constraints, decoys, and no technique hints in the statement.
- Each solution includes **Why this approach**, the full program, the verified input/output, the complexity, and **The trap** — the mistake that produces a plausible wrong answer.
- All LaTeX was checked for doubled backslashes, and every topic was checked for balanced math delimiters.
- The chapter totals 65 complete programs; Topic 10 alone adds 20.
- The fifty unsolved problems are listed with constraints and an intended difficulty, without full solutions.

---

## Study plan for Chapter 5

| Day | Reading | Practice |
|---|---|---|
| 1 | Topic 01, §§1–6 | Re-derive the BFS invariant; solve the courier and fire problems from scratch |
| 2 | Topic 01, §§7–15 | Knight and keys problems; attempt the five unsolved |
| 3 | Topic 02, §§1–8 | Write DSU from memory; solve the village and rumour problems |
| 4 | Topic 02, §§9–16 | Parity and offline problems; attempt the five unsolved |
| 5 | Topic 03, §§1–9 | Kahn from memory; cycle extraction; longest chain |
| 6 | Topic 03, §§10–15 | Path counting, uniqueness, and the five unsolved |
| 7 | Topic 04, §§1–6 | Dijkstra from memory; the freight route and the coupon |
| 8 | Topic 04, §§7–15 | Grid, mandatory bridge, night convoy; attempt the five unsolved |
| 9 | Topic 05, §§1–8 | Kruskal and Prim from memory; the uniqueness test |
| 10 | Topic 05, §§9–16 | Bottleneck, free bridge, dense Prim; attempt the five unsolved |
| 11 | Topic 06, §§1–8 | Write nearest-neighbour and interval-map code; solve the tower and fence problems |
| 12 | Topic 06, §§9–12 | Priority updates, minimum gap; attempt the five unsolved |
| 13 | Topic 07, §§1–8 | Bracket matching and monotonic stack from memory; largest rectangle |
| 14 | Topic 07, §§9–15 | Rain water and postfix evaluation; attempt the five unsolved |
| 15 | Topic 08, §§1–8 | Fixed and variable windows; distinct route and fresh streak |
| 16 | Topic 08, §§9–13 | Sliding maximum, event windows; attempt the five unsolved |
| 17 | Topic 09, §§1–6 | Fenwick tree from memory; inversion counting; k-th smallest |
| 18 | Topic 09, §§7–12 | Segment tree, range product; attempt the five unsolved |
| 19 | Topic 10, problems 1–10 | BFS, DSU, topo, Dijkstra, MST, ordered sets |
| 20 | Topic 10, problems 11–20 | Stack, windows, Fenwick, segment tree, forced-edge MST |
| 21 | Topic 11, groups A–E | BFS, DSU, topo, Dijkstra, MST under time |
| 22 | Topic 11, groups F–J | Sets, stacks, windows, range trees, mixed capstones |
| 23 | Review | Re-solve every problem you got wrong; write the pitfall tables from memory |

If you only have one day, read the **Key Takeaways** and **Common Mistakes & Pitfalls** sections of all eleven topics, then solve one problem from each. The tables are the compressed form of the material.

---

## Next

Chapter 5 ends here. The graph tools — BFS, DSU, topological order, Dijkstra, MST — and the data-structure tools — ordered sets, stacks, sliding windows, Fenwick and segment trees — are now the working vocabulary. Chapter 6 begins with trees: rerooting, subtree DP, and the all-roots technique. The DSU and DFS from this chapter are the prerequisites; the range-query trees become the tools that make tree queries fast.

Until then, these eleven topics cover the material that appears most often in Div. 2 C–E and Div. 1 A–B: BFS and state search, DSU, topological order, Dijkstra, MST, ordered sets, stacks, sliding windows, Fenwick trees, and segment trees.

[Back to the book](../README.md) · [Open MDCP](../MDCP/README.md)
