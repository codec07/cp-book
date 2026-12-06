# Chapter 5 - CP Level 4

> **Part 3 of 4 complete · 9 of 11 topics · 7,523 lines · 59,108 words · 101 code blocks · 45 complete programs · ≈ 4.7 hours of reading**

Chapter 5 is where graph theory stops being "BFS and DFS" and becomes a toolbox, and where the standard containers stop being incidental. The first half is about **structure**: how distance behaves when every edge costs one, how to maintain a partition under merges, and how to linearise a set of dependencies. The second half is about **weights and ordered data**: Dijkstra, minimum spanning trees, sorted sets, stacks, sliding windows, Fenwick trees, and segment trees.

Part 3 completes the data-structures section. Topic 06 makes order dynamic with `set`, `multiset`, and `map`, including custom comparators and interval merging. Topic 07 turns the stack into a linear-time engine for next-greater, largest-rectangle, and trapped-water problems. Topic 08 moves a window instead of rescanning it. Topic 09 makes range sums survive point updates, then uses the same trees for inversions and order statistics.

Every solved problem is written as contest prose — a story, decoys, one paragraph that matters — with the solution folded behind a disclosure triangle. The constraints are the only hint, which is exactly what a judge gives you.

> **Status.** Topics 01–09 are complete, compiled, and verified. The twenty-problem Level 4 solved set and the fifty-problem Level 4 unsolved set follow in Part 4. The chapter README will be rewritten once more at the end of Part 4.

---

## What the chapter contains so far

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

**Totals:** 9 topics · 165 sections · 7,523 lines · 59,108 words · 101 `cpp` blocks · **45 complete programs compiled and run against the output shown** · 45 collapsible solutions · 45 unsolved problems.

Part 3 alone adds 4 topics · 68 sections · 3,131 lines · 23,530 words · 49 `cpp` blocks · 20 complete programs · 20 solved problems · 20 unsolved problems.

---

## What Part 3 adds

### Topic 06 — Sorted sets and custom comparators

A sorted array is optimal until it changes. Topic 06 replaces it with `set`, `multiset`, and `map`, then spends its length on the details that actually break solutions:

- **`lower_bound` and `upper_bound`** for predecessor, successor, and nearest-neighbour queries.
- **Duplicates**: `multiset.erase(value)` removes every copy; erase an iterator to remove one.
- **Strict weak ordering**: custom comparators for structs, descending order, and tie-breaking.
- **Updates by erase and reinsert**, because keys in a set are const.
- **Interval maps**: merging overlapping or touching segments and maintaining the total covered length.
- **A set plus a multiset** for the minimum gap under insertions and deletions.

The five solved problems are a nearest-tower query, a terminal occupancy sweep, a priority ticket desk, a painted-fence union, and a dynamic minimum gap. The five unsolved problems are a dynamic median, a calendar overlap audit, a duplicate threshold, a k-th bid, and a rank board.

### Topic 07 — Stacks

The stack is the simplest container and the most reusable pattern in the topic:

- **Bracket matching** with exact type checks and a final empty-stack test.
- **Monotonic stacks** for next greater, previous smaller, and stock span.
- **Largest rectangle in a histogram**, with sentinels and the `right - left - 1` width.
- **Trapped rain water**, adding one basin at a time when a taller bar closes it.
- **Postfix evaluation**, including operand order for subtraction and division.
- **Queue from two stacks**, minimum stack, adjacent-duplicate removal, and iterative DFS.

The five solved problems are a balanced ledger, a next-taller-tower query, a largest poster, a rain catcher, and a postfix machine. The five unsolved problems are a stock span, a sum of subarray minima, a bracket repair, a two-stack queue, and an adjacent purge.

### Topic 08 — Sliding window

A window turns an $O(n^2)$ scan into an $O(n)$ scan by never moving the left pointer backward:

- **Fixed windows** with prefix sums, including negative values.
- **Variable windows** with at most $K$ zeros or at most $K$ distinct values.
- **Counting**: the number of valid subarrays ending at `r` is `r - l + 1`.
- **Exactly $K$** as `atMost(K) - atMost(K-1)`.
- **Monotonic deques** for the sliding maximum and minimum.
- **Two pointers over sorted event times** for the busiest interval of length $T$.

The five solved problems are a delivery window, a longest fresh streak, a distinct route, a price watch, and a busiest interval. The five unsolved problems are a shortest cover, an at-most-K count, an exactly-K count, a temperature band, and a circular window.

### Topic 09 — Point update, range sum

Static prefix sums answer queries in $O(1)$ and die on the first update. Topic 09 builds the two structures that survive:

- **Fenwick trees**: `lowbit`, point add, prefix sum, and range sum in $O(\log n)$.
- **Coordinate compression** before a tree over values.
- **Inversion counting** as a left-to-right Fenwick scan.
- **Order statistics**: the k-th smallest value via Fenwick binary lifting.
- **Segment trees**: point assignment, range sum, range product, and the choice between iterative and recursive forms.
- **Fenwick versus segment tree**, including why minima and products without inverses need the tree.

The five solved problems are a bank ledger, an inversion census, a dynamic rank, an archive, and a product vault. The five unsolved problems are a dynamic median, a doubled inversion test, a 2D ledger, an alternating ledger, and a range k-th query.

---

## Still to come

| Part | Topics | Material |
|---|---|---|
| 4 | 10–11 | Level 4 Solved Set (20 detailed problems), Level 4 Unsolved Set (50 problems) |

Part 4 closes the chapter with problems that combine the graph material from Topics 01–05 with the ordered structures from Topics 06–09. The chapter README will then be rewritten with the final table of contents, dependency graph, study plans, and statistics for all eleven topics.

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

If BFS is not yet automatic, read Topic 01 before anything else in this chapter. Topics 04 and 05 both assume that you can write a queue-based search and a DSU without thinking. Topics 06–09 assume that `sort`, `lower_bound`, and a frequency array are already familiar tools.

---

## What you will be able to do after Part 3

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

- Every complete program in the nine topics was compiled with `g++ -std=c++11 -O2` and run against the input shown.
- Every output block is the actual stdout of that run, not a hand-computed guess.
- The five solved problems per topic use original contest-style statements with constraints, decoys, and no technique hints in the statement.
- Each solution includes **Why this approach**, the full program, the verified input/output, the complexity, and **The trap** — the mistake that produces a plausible wrong answer.
- All LaTeX was checked for doubled backslashes, and every topic was checked for balanced math delimiters.
- Part 3 adds 20 complete programs, all verified; the chapter total is 45.
- The five unsolved problems per topic are listed with constraints and an intended shape, without full solutions.

---

## Study plan for Parts 1–3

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
| 19 | Review | Re-solve every problem you got wrong; write the pitfall tables from memory |

If you only have one day, read the **Key Takeaways** and **Common Mistakes & Pitfalls** sections of all nine topics, then solve one problem from each. The tables are the compressed form of the material.

---

## Next

Part 4 closes the chapter with the Level 4 problem sets: twenty detailed solved problems that combine graphs with ordered structures, and fifty unsolved problems with constraints and intended shapes. The nine topics here are the toolkit; Part 4 is the practice of recognising which tool a statement is asking for.

Until then, these nine topics cover the material that appears most often in Div. 2 C–E and Div. 1 A–B: BFS and state search, DSU, topological order, Dijkstra, MST, ordered sets, stacks, sliding windows, Fenwick trees, and segment trees.

[Back to the book](../README.md) · [Open MDCP](../MDCP/README.md)
