# Chapter 7 - CP Level 6

> **Batch 1 of 3 complete · 5 of 11 topics · 3,382 lines · 16,970 words · 27 code blocks · 25 complete programs · 25 solved + 25 unsolved problems · ≈ 1.4 hours of reading**

Chapter 7 is the range-query chapter. It begins with the segment tree and then changes one assumption at a time: queries become offline, updates become ranges, coordinates become huge, and the array becomes two-dimensional. The first five topics are the complete *Range Queries* sequence.

- **Topic 01** changes the value stored in a segment-tree node: sum, minimum with count, maximum for a descent, maximum subarray, and a frequency tree for inversions.
- **Topic 02** stops answering queries in order and sweeps a Fenwick tree across sorted query endpoints.
- **Topic 03** adds lazy propagation so a range update never visits every leaf.
- **Topic 04** removes the dense coordinate assumption with sparse and persistent trees, then moves to 2D prefix sums and 2D Fenwick trees.
- **Topic 05** replaces the tree with square-root blocks, Mo's algorithm, and divide and conquer.

Every solved problem is written as contest prose. The technique stays hidden until the solution disclosure. Every complete program was compiled and run against the input and output shown.

> **Status.** Batch 1 is complete: Topics 01–05 are written, all 25 complete programs are verified, and the exercises contain 25 solved and 25 unsolved problems. Batch 2 will cover Advanced Trees, and Batch 3 will contain the Level 6 problem sets.

---

## What this batch contains

| # | Topic | What it gives you | Sections | Lines | ~Time |
|---|---|---|---|---|---|
| 01 | [Applications of Segment Trees](Topic%2001%20-%20Range%20Queries%20-%20Part%201%20%28Applications%20of%20Segment%20Trees%29.md) | Segment-tree merge contract, range sum, minimum with count, first position above a threshold, maximum subarray, inversion counting | 10 | 713 | 18 min |
| 02 | [Range Queries with Sweep Line](Topic%2002%20-%20Range%20Queries%20-%20Part%202%20%28Range%20Queries%20with%20Sweep%20Line%29.md) | Offline queries, distinct values by last occurrence, rectangle point counts, interval coverage events, contained intervals | 10 | 665 | 15 min |
| 03 | [Range Update Range Query](Topic%2003%20-%20Range%20Queries%20-%20Part%203%20%28Range%20Update%20Range%20Query%29.md) | Lazy propagation, range add/sum, range assign/sum, range add/min, range flip/sum, range add/max | 10 | 735 | 18 min |
| 04 | [Sparse Segment Tree & 2D Range Queries](Topic%2004%20-%20Range%20Queries%20-%20Part%204%20%28Sparse%20Segment%20Tree%20%26%202D%20Range%20Queries%29.md) | Sparse allocation over $10^9$, 2D prefix sums, 2D Fenwick trees, persistent segment trees and k-th smallest | 10 | 667 | 16 min |
| 05 | [Divide and Conquer & Square Root Decomposition](Topic%2005%20-%20Range%20Queries%20-%20Part%205%20%28Divide%20and%20Conquer%20%26%20Square%20Root%20Decomposition%29.md) | Block decomposition, point-update block queries, Mo's algorithm, frequency-of-frequency, divide-and-conquer maximum subarray | 10 | 602 | 14 min |

**Batch totals:** 5 topics · 50 sections · 3,382 lines · 16,970 words · 27 `cpp` blocks · **25 complete programs compiled and run against the output shown** · 25 collapsible solutions · 25 unsolved problems.

---

## What each topic teaches

### Topic 01 — Applications of Segment Trees

A segment tree is not one data structure; it is a shape parameterised by an associative merge. The topic starts with range sum, then stores a minimum-and-count pair, a maximum for a first-position descent, and a four-field maximum-subarray node. It ends with coordinate compression and a frequency tree for inversion counting. The recurring lesson is that the tree does not change when the problem changes; the node and the merge do.

### Topic 02 — Range Queries with Sweep Line

Many range queries are easier offline. The topic sorts queries by right endpoint and sweeps a Fenwick tree across the array. It solves distinct-value counting by keeping only the latest occurrence of each value, rectangle point counts by reducing a rectangle to two prefix counts, interval coverage with start/end events, static range sums, and contained-interval counts. The hard part is deciding what the Fenwick tree stores and exactly when an element enters or leaves it.

### Topic 03 — Range Update Range Query

Lazy propagation stores a pending update at a node and pushes it to the children only when someone enters that node. The topic builds the additive tag for range add/range sum, the value-plus-flag tag for range assign, the additive tag for range minimum and maximum, and the XOR tag for range flip. It also explains why an assign tag needs a separate “has value” flag and why tag composition order matters.

### Topic 04 — Sparse Segment Tree & 2D Range Queries

A sparse segment tree allocates a node only when an update visits it, so a coordinate range of $10^9$ costs $O(q \log C)$ nodes instead of $O(C)$. The topic then moves to two dimensions: static rectangle sums with 2D prefix sums, dynamic rectangle sums with a 2D Fenwick tree, and k-th-smallest-in-range with a persistent segment tree. The persistent tree is the first structure in the book that stores every prefix version by path copying.

### Topic 05 — Divide and Conquer & Square Root Decomposition

Square-root decomposition splits the array into blocks and answers a range operation from two partial blocks plus a run of full blocks. Mo's algorithm orders offline queries so that consecutive ranges move only a small total distance. Divide and conquer splits a range at a midpoint and handles the crossing case in linear time. The topic uses these ideas for block range sum, block range minimum, distinct counting, exactly-twice counting, and maximum subarray.

---

## Prerequisites

- [Chapter 3 - CP Level 2](../CP%20Level%202/README.md): arrays, sorting, binary search, and prefix sums.
- [Chapter 4 - CP Level 3](../CP%20Level%203/README.md): the Fenwick tree and the basic segment-tree idea.
- [Chapter 5 - CP Level 4](../CP%20Level%204/README.md): range queries over arrays and trees.
- [Chapter 6 - CP Level 5](../CP%20Level%205/README.md): Euler flattening, LCA, hashing, and offline thinking.
- Comfort with `vector`, `pair`, `long long`, 0-based versus 1-based indexing, and recursion depth.
- For Topic 03: the idea of a function applied to a whole interval.
- For Topic 04: coordinate compression and the prefix-version idea.
- For Topic 05: sorting by a custom key and recursive divide and conquer.

If recursion depth is still a habit, review the iterative tree traversals in Chapter 6 before starting Topic 05.

---

## What you will be able to do after Batch 1

- [ ] Build a segment tree over any associative merge.
- [ ] Store multi-field nodes such as minimum-with-count and maximum-subarray.
- [ ] Descend a segment tree to the first position satisfying a predicate.
- [ ] Compress coordinates and count inversions with a frequency tree.
- [ ] Answer distinct-value queries offline by keeping last occurrences.
- [ ] Reduce a rectangle count to two prefix counts and sweep by $x$.
- [ ] Sweep interval events for coverage-at-a-point queries.
- [ ] Count intervals contained in a query interval with a Fenwick tree.
- [ ] Implement range add/range sum and range assign/range sum.
- [ ] Implement range add/range minimum or maximum.
- [ ] Implement range flip/range sum with an XOR lazy tag.
- [ ] Allocate a sparse segment tree over a coordinate range of $10^9$.
- [ ] Build 2D prefix sums and a 2D Fenwick tree.
- [ ] Answer k-th-smallest-in-range with a persistent segment tree.
- [ ] Use square-root blocks for point-update/range queries.
- [ ] Order offline queries with Mo's algorithm and maintain a frequency table.
- [ ] Solve maximum subarray with divide and conquer.
- [ ] Recognise when a problem needs offline sorting, lazy propagation, persistence, or blocks.

---

## Verification notes

- All 25 complete programs were compiled with **MinGW.org GCC 6.3.0**, `-std=c++11 -O2`.
- Each program was run on the input shown in its **Input** block, and the **Output** block is the actual stdout.
- The code avoids C++14/17 features such as `std::clamp`, structured bindings, and `__int128`.
- The five topic files contain 27 `cpp` blocks. Twenty-five are complete programs; two are short illustrative snippets.
- The 25 solved problems each have a collapsible `<details><summary>Solution</summary>` block.
- The 25 unsolved problems include constraints and difficulty guidance, but no solutions.

---

## Suggested study plan for Batch 1

| Day | Work | Goal |
|---|---|---|
| 1 | Topic 01, §1–§6 | Segment-tree merge, sum, minimum-with-count |
| 2 | Topic 01, §7 | Descent, maximum subarray, inversions |
| 3 | Topic 02, §1–§6 | Distinct values, rectangle counts, interval events |
| 4 | Topic 02, §7 | Static sums and contained intervals |
| 5 | Topic 03, §1–§4 | Lazy add and lazy assign |
| 6 | Topic 03, §5–§6 | Lazy minimum, maximum, and flip |
| 7 | Topic 04, §1–§6 | Sparse trees, 2D prefix, 2D Fenwick, persistent trees |
| 8 | Topic 05, §1–§6 | Blocks, Mo's algorithm, divide and conquer |
| 9 | Review | Re-write one template from each topic from a blank file |

The reading time is about 1.4 hours, but the exercises are the real work. Do not count a topic as finished until you can state its complexity and its main trap without notes.

---

## Remaining batches

| Batch | Topics | Scope | Status |
|---|---|---|---|
| 1 | 01–05 | Entire Range Queries sequence | **Complete** |
| 2 | 06–09 | Advanced Trees: binary jumping, small-to-large, HLD, centroid decomposition | Planned |
| 3 | 10–11 | Level 6 solved and unsolved problem sets | Planned |

---

## Next chapter

Batch 2 moves from arrays to trees. Binary jumping answers ancestor and path queries by storing powers of two; small-to-large merging combines subtree maps without quadratic copying; heavy-light decomposition turns a path into $O(\log n)$ array intervals; centroid decomposition balances a tree by removing its centre; virtual trees compress a set of important vertices; and Kruskal reconstruction trees turn connectivity thresholds into a tree.
