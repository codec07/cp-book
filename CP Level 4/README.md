# Chapter 5 - CP Level 4

> **Part 2 of 4 complete · 5 of 11 topics · 4,392 lines · 35,578 words · 52 code blocks · 25 complete programs · ≈ 2.8 hours of reading**

Chapter 5 is where graph theory stops being "BFS and DFS" and becomes a toolbox. The first half is about **structure**: how distance behaves when every edge costs one, how to maintain a partition under merges, and how to linearise a set of dependencies. The second half is about **weights and data structures**: Dijkstra, minimum spanning trees, sorted sets, stacks, sliding windows, and Fenwick trees.

Part 2 completes the graph-theory section. Topic 04 replaces the BFS queue with a priority queue and shows exactly where non-negative weights enter the proof. Topic 05 asks for the cheapest way to connect everything, and answers it twice — Kruskal with DSU, Prim with a heap — before using the tree for uniqueness, bottleneck paths, and free-edge problems.

Every solved problem is written as contest prose — a story, decoys, one paragraph that matters — with the solution folded behind a disclosure triangle. The constraints are the only hint, which is exactly what a judge gives you.

> **Status.** Topics 01–05 are complete, compiled, and verified. Topics 06–09 — sorted sets with custom comparators, stacks, sliding window, and point-update/range-sum — are scheduled for Part 3. The twenty-problem solved set and the fifty-problem unsolved set follow in Part 4.

---

## What the chapter contains so far

| # | Topic | What it gives you | Sections | Lines | ~Time |
|---|---|---|---|---|---|
| 01 | [Graph Theory Intermediate Part 1](Topic%2001%20-%20Graph%20Theory%20Intermediate%20-%20Part%201%20%28Shortest%20Paths%20on%20Unweighted%20Graphs%29.md) | BFS distance and proof, path reconstruction, multi-source BFS, state BFS with keys, two-source meeting | 19 | 774 | 32 min |
| 02 | [Graph Theory Intermediate Part 2](Topic%2002%20-%20Graph%20Theory%20Intermediate%20-%20Part%202%20%28Disjoint%20Set%20Union%29.md) | Union by size, path compression, component counts, parity DSU, offline reverse time, grid activation | 20 | 931 | 30 min |
| 03 | [Graph Theory Intermediate Part 3](Topic%2003%20-%20Graph%20Theory%20Intermediate%20-%20Part%203%20%28Topological%20Sort%29.md) | Kahn's algorithm, cycle extraction, lexicographic order, DP on a DAG, uniqueness | 19 | 773 | 28 min |
| 04 | [Graph Theory Intermediate Part 4](Topic%2004%20-%20Graph%20Theory%20Intermediate%20-%20Part%204%20%28Shortest%20Paths%20with%20Non-Negative%20Weights%29.md) | Dijkstra and its proof, lazy deletion, path reconstruction, state layers, grids, required edges, time windows | 19 | 896 | 37 min |
| 05 | [Graph Theory Intermediate Part 5](Topic%2005%20-%20Graph%20Theory%20Intermediate%20-%20Part%205%20%28Minimum%20Spanning%20Trees%29.md) | Kruskal, Prim, cut and cycle properties, MST uniqueness, bottleneck paths, one free edge, dense Prim | 20 | 1,018 | 43 min |

**Totals:** 5 topics · 97 sections · 4,392 lines · 35,578 words · 52 `cpp` blocks · **25 complete programs compiled and run against the output shown** · 25 collapsible solutions · 25 unsolved problems.

Part 2 alone adds 2 topics · 39 sections · 1,914 lines · 16,758 words · 18 `cpp` blocks · 10 complete programs · 10 solved problems · 10 unsolved problems.

---

## What Part 2 adds

### Topic 04 — Shortest paths with non-negative weights

BFS minimizes edges; Dijkstra minimizes a sum. The topic proves the greedy invariant, shows the exact step where a negative edge breaks it, and then spends the rest of its length on the variants that contests actually ask for:

- **Lazy deletion** with a binary heap, without decrease-key.
- **Parent arrays** for path reconstruction.
- **Layered state graphs**: one coupon, two coupons, fuel, bounded edge counts.
- **Grids**, where edges are generated on demand.
- **Required edges**, solved with two Dijkstras and both orientations.
- **Time-dependent roads**, where waiting turns `d + w` into `max(d, r) + w`.

The five solved problems are a freight route, a courier's coupon, a weighted maze, a mandatory bridge, and a night convoy. The five unsolved problems are a shortest cycle, a fuel tank, two coupons, a second-best walk, and a bounded-edge path.

### Topic 05 — Minimum spanning trees

The two algorithms are short; the surrounding theory is what makes them useful:

- The **cut property** and the **cycle property**, with exchange proofs.
- **Kruskal** with DSU, $O(m \log m)$.
- **Prim** with a heap and with an array, including the dense $O(n^2)$ version for implicit complete graphs.
- **Uniqueness**: the equal-weight group criterion, not the "all weights distinct" shortcut.
- **Bottleneck paths**: the minimax path is the heaviest edge on the MST path.
- **One free edge**: the saving is exactly the heaviest MST edge.
- **Dense Prim** on a set of points with Manhattan distances, without storing $O(n^2)$ edges.

The five solved problems are a village grid, a unique-network test, a bottleneck route, a free bridge, and a tower network. The five unsolved problems are a second-best MST, a power grid with existing lines, a maximum-profit tree, a mandatory road, and a three-terminal Steiner tree.

---

## Still to come

| Part | Topics | Material |
|---|---|---|
| 3 | 06–09 | Data Structures Intermediate: sorted sets and custom comparators, stacks, sliding window, point-update/range-sum |
| 4 | 10–11 | Level 4 Solved Set (20 detailed problems), Level 4 Unsolved Set (50 problems) |

The chapter README will be rewritten at the end of Part 4 with the full table of contents, dependency graph, study plans, and final statistics for all eleven topics.

---

## Prerequisites

- [Chapter 3 - CP Level 2](../CP%20Level%202/README.md) in full, especially BFS, DFS, flood fill, grids, and adjacency lists.
- [Chapter 4 - CP Level 3](../CP%20Level%203/README.md), Topics 04–09: the DP discipline of state, order, and transition.
- Queues, priority queues, and the difference between $O(n)$ and $O(n\log n)$.
- For Topic 02's parity section: xor and modular arithmetic.
- For Topic 03's DP section: the idea that a topological order is a valid evaluation order.
- For Topic 04: the relaxation pattern from DP, and comfort with `long long` distances.
- For Topic 05: DSU from Topic 02, and the greedy exchange argument.

If BFS is not yet automatic, read Topic 01 before anything else in this chapter. Topics 04 and 05 both assume that you can write a queue-based search and a DSU without thinking.

---

## What you will be able to do after Part 2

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

---

## Dependency graph

```
01 BFS / unweighted distances
 ├─→ 02 DSU ──────────────────────────→ 05 MST / Kruskal
 ├─→ 03 Topological sort
 │        └─→ 04 Dijkstra / weights ──→ 05 MST / Prim, bottleneck
 └────────────────────────────────────→ 06–09 data structures
                                              └─→ 10–11 Level 4 sets
```

Topic 01 is the only prerequisite for everything else in the chapter. Topic 02 and Topic 03 are independent of each other, but both feed later material: DSU is the engine of Kruskal, and topological order appears in every dependency or scheduling problem. Topic 04 is the bridge from unweighted to weighted graphs, and Topic 05 reuses both DSU (Kruskal) and the priority queue (Prim).

---

## How the chapter is verified

- Every complete program in the five topics was compiled with `g++ -std=c++11 -O2` and run against the input shown.
- Every output block is the actual stdout of that run, not a hand-computed guess.
- The five solved problems per topic use original contest-style statements with constraints, decoys, and no technique hints in the statement.
- Each solution includes **Why this approach**, the full program, the verified input/output, the complexity, and **The trap** — the mistake that produces a plausible wrong answer.
- All LaTeX was checked for doubled backslashes, and every topic was checked for balanced math delimiters.
- The two new topics add 10 complete programs, all verified; the chapter total is 25.

---

## Study plan for Parts 1–2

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
| 11 | Review | Re-solve every problem you got wrong; write both pitfall tables from memory |

If you only have one day, read the **Key Takeaways** and **Common Mistakes & Pitfalls** sections of all five topics, then solve one problem from each. The tables are the compressed form of the material.

---

## Next

Part 3 moves from graphs to data structures: sorted sets with custom comparators, stacks, sliding windows, and point-update/range-sum queries. The DSU and priority queue from Parts 1–2 are already ordered containers in disguise; Part 3 makes the ordering explicit and adds the two structures that carry most range problems — the Fenwick tree and its relatives.

Until then, the five topics here cover the graph material that appears most often in Div. 2 C–E: BFS and state search, DSU, topological order, Dijkstra, and MST.

[Back to the book](../README.md) · [Open MDCP](../MDCP/README.md)
