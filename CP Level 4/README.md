# Chapter 5 - CP Level 4

> **Part 1 of 3 complete · 3 of 11 topics · 2,478 lines · 18,785 words · 34 code blocks · 15 complete programs · ≈ 1.5 hours of reading**

Chapter 5 is where graph theory stops being "BFS and DFS" and becomes a toolbox. The first half is about **structure**: how distance behaves when every edge costs one, how to maintain a partition under merges, and how to linearise a set of dependencies. The second half is about **weights and data structures**: Dijkstra, minimum spanning trees, sorted sets, stacks, sliding windows, and Fenwick trees.

Part 1 covers the three foundations. Every solved problem is written as contest prose — a story, decoys, one paragraph that matters — with the solution folded behind a disclosure triangle. The constraints are the only hint, which is exactly what a judge gives you.

> **Status.** Topics 01–03 are complete, compiled, and verified. Topics 04–11 are scheduled for Parts 2 and 3: weighted shortest paths, minimum spanning trees, four data-structure topics, and the twenty-problem solved set plus the fifty-problem unsolved set.

---

## What Part 1 contains

| # | Topic | What it gives you | Sections | Lines | ~Time |
|---|---|---|---|---|---|
| 01 | [Graph Theory Intermediate Part 1](Topic%2001%20-%20Graph%20Theory%20Intermediate%20-%20Part%201%20%28Shortest%20Paths%20on%20Unweighted%20Graphs%29.md) | BFS distance and proof, path reconstruction, multi-source BFS, state BFS with keys, two-source meeting | 19 | 774 | 32 min |
| 02 | [Graph Theory Intermediate Part 2](Topic%2002%20-%20Graph%20Theory%20Intermediate%20-%20Part%202%20%28Disjoint%20Set%20Union%29.md) | Union by size, path compression, component counts, parity DSU, offline reverse time, grid activation | 20 | 931 | 31 min |
| 03 | [Graph Theory Intermediate Part 3](Topic%2003%20-%20Graph%20Theory%20Intermediate%20-%20Part%203%20%28Topological%20Sort%29.md) | Kahn's algorithm, cycle extraction, lexicographic order, DP on a DAG, uniqueness | 19 | 773 | 28 min |

**Totals:** 3 topics · 58 sections · 2,478 lines · 18,785 words · 34 `cpp` blocks · **15 complete programs compiled and run against the output shown** · 15 collapsible solutions · 15 unsolved problems.

---

## Still to come

| Part | Topics | Material |
|---|---|---|
| 2 | 04–07 | Dijkstra, minimum spanning trees, sorted sets with comparators, stacks |
| 3 | 08–11 | Sliding window, point-update/range-sum, Level 4 Solved Set (20), Level 4 Unsolved Set (50) |

The chapter README will be rewritten at the end of Part 3 with the full table of contents, dependency graph, study plans, and final statistics for all eleven topics.

---

## Prerequisites

- [Chapter 3 - CP Level 2](../CP%20Level%202/README.md) in full, especially BFS, DFS, flood fill, grids, and adjacency lists.
- [Chapter 4 - CP Level 3](../CP%20Level%203/README.md), Topics 04–09: the DP discipline of state, order, and transition.
- Queues, priority queues, and the difference between $O(n)$ and $O(n\log n)$.
- For Topic 02's parity section: xor and modular arithmetic.
- For Topic 03's DP section: the idea that a topological order is a valid evaluation order.

If BFS is not yet automatic, read Topic 01 before anything else in this chapter. Half of the problems in Parts 2 and 3 assume that you can write a queue-based search without thinking.

---

## What you will be able to do after Part 1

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

---

## Dependency graph

```
01 BFS / distances / state graphs
 ├─→ 02 DSU / parity / offline reverse
 │    └─→ 03 Topological sort / DAG DP
 │         └─→ 04 Dijkstra (Part 2)
 │              └─→ 05 MST (Part 2)
 └───────────────────────────────┐
                                 ├─→ 10 Level 4 Solved Set (Part 3)
                                 └─→ 11 Level 4 Unsolved Set (Part 3)
```

Topic 01 is the only prerequisite for everything else in the chapter. Topic 02 and Topic 03 are independent of each other, but both feed the problem sets: DSU appears in connectivity and offline problems, and topological order appears in every dependency or scheduling problem.

---

## How Part 1 is verified

- Every complete program in the three topics was compiled with `g++ -std=c++11 -O2` and run against the input shown.
- Every output block is the actual stdout of that run, not a hand-computed guess.
- The five solved problems per topic use original contest-style statements with constraints, decoys, and no technique hints in the statement.
- Each solution includes **Why this approach**, the full program, the verified input/output, the complexity, and **The trap** — the mistake that produces a plausible wrong answer.
- All LaTeX was checked for doubled backslashes, and every topic was checked for balanced math delimiters.

---

## Study plan for Part 1

| Day | Reading | Practice |
|---|---|---|
| 1 | Topic 01, §§1–6 | Re-derive the BFS invariant; solve the courier and fire problems from scratch |
| 2 | Topic 01, §§7–15 | Knight and keys problems; attempt the five unsolved |
| 3 | Topic 02, §§1–8 | Write DSU from memory; solve the village and rumour problems |
| 4 | Topic 02, §§9–16 | Parity and offline problems; attempt the five unsolved |
| 5 | Topic 03, §§1–9 | Kahn from memory; cycle extraction; longest chain |
| 6 | Topic 03, §§10–15 | Path counting, uniqueness, and the five unsolved |
| 7 | Review | Re-solve every problem you got wrong; write the pitfall table from memory |

If you only have one day, read the **Key Takeaways** and **Common Mistakes & Pitfalls** sections of all three topics, then solve one problem from each. The tables are the compressed form of the material.

---

## Next

Part 2 adds weights: Topic 04 (Dijkstra) and Topic 05 (minimum spanning trees), followed by the first two data-structure topics. Until then, the three topics here are enough to solve a large fraction of Div. 2 C–D graph problems.

[Back to the book](../README.md) · [Open MDCP](../MDCP/README.md)
