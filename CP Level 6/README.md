# Chapter 7 - CP Level 6

> **Batch 2 of 3 complete · 9 of 11 topics · 6,837 lines · 32,612 words · 50 code blocks · 45 complete programs · 45 solved + 45 unsolved problems · ≈ 2.7 hours of reading**

Chapter 7 is the advanced-tree and range-query chapter. The first five topics cover range queries from segment trees to sparse and persistent structures. The next four topics cover advanced trees: binary jumping, small-to-large merging, heavy-light decomposition, centroid decomposition, virtual trees, and Kruskal reconstruction trees.

- **Topic 01** changes the value stored in a segment-tree node: sum, minimum with count, maximum for a descent, maximum subarray, and a frequency tree for inversions.
- **Topic 02** answers offline range queries by sweeping a Fenwick tree over sorted endpoints.
- **Topic 03** adds lazy propagation so a range update never visits every leaf.
- **Topic 04** removes the dense coordinate assumption with sparse and persistent trees, then moves to 2D prefix sums and 2D Fenwick trees.
- **Topic 05** replaces the tree with square-root blocks, Mo's algorithm, and divide and conquer.
- **Topic 06** builds the binary-lifting table for k-th ancestors, LCA, path distance, path aggregates, and k-th vertex on a path.
- **Topic 07** merges subtree containers small-to-large and flattens tree paths into HLD intervals.
- **Topic 08** repeatedly removes centroids, giving distance-counting and nearest-active-vertex structures with logarithmic depth.
- **Topic 09** compresses query sets into virtual trees and turns connectivity thresholds into Kruskal reconstruction trees.

Every solved problem is written as contest prose. The technique stays hidden until the solution disclosure. Every complete program was compiled and run against the input and output shown.

> **Status.** Batch 2 is complete: Topics 06–09 are written, all 45 complete programs are verified, and the exercises contain 45 solved and 45 unsolved problems. Batch 3 will contain the Level 6 solved and unsolved problem sets.

---

## What this chapter contains

| # | Topic | What it gives you | Sections | Lines | ~Time |
|---|---|---|---|---|---|
| 01 | [Applications of Segment Trees](Topic%2001%20-%20Range%20Queries%20-%20Part%201%20%28Applications%20of%20Segment%20Trees%29.md) | Segment-tree merge contract, range sum, minimum with count, first position above a threshold, maximum subarray, inversion counting | 10 | 713 | 18 min |
| 02 | [Range Queries with Sweep Line](Topic%2002%20-%20Range%20Queries%20-%20Part%202%20%28Range%20Queries%20with%20Sweep%20Line%29.md) | Offline queries, distinct values by last occurrence, rectangle point counts, interval coverage events, contained intervals | 10 | 665 | 15 min |
| 03 | [Range Update Range Query](Topic%2003%20-%20Range%20Queries%20-%20Part%203%20%28Range%20Update%20Range%20Query%29.md) | Lazy propagation, range add/sum, range assign/sum, range add/min, range flip/sum, range add/max | 10 | 735 | 18 min |
| 04 | [Sparse Segment Tree & 2D Range Queries](Topic%2004%20-%20Range%20Queries%20-%20Part%204%20%28Sparse%20Segment%20Tree%20%26%202D%20Range%20Queries%29.md) | Sparse allocation over $10^9$, 2D prefix sums, 2D Fenwick trees, persistent segment trees and k-th smallest | 10 | 667 | 16 min |
| 05 | [Divide and Conquer & Square Root Decomposition](Topic%2005%20-%20Range%20Queries%20-%20Part%205%20%28Divide%20and%20Conquer%20%26%20Square%20Root%20Decomposition%29.md) | Block decomposition, point-update block queries, Mo's algorithm, frequency-of-frequency, divide-and-conquer maximum subarray | 10 | 602 | 14 min |
| 06 | [Quick Recap & Binary Jumping](Topic%2006%20-%20Advanced%20Trees%20-%20Part%201%20%28Quick%20Recap%20%26%20Binary%20Jumping%29.md) | Iterative rooting, ancestor jumps, LCA, distance, maximum edge on a path, k-th vertex on a path | 10 | 742 | 16 min |
| 07 | [Small-To-Large Merging & Heavy-Light Decomposition](Topic%2007%20-%20Advanced%20Trees%20-%20Part%202%20%28Small-To-Large%20Merging%20%26%20Heavy-Light%20Decomposition%29.md) | Subtree set/map merging, dominant colors, HLD path sum/max, subtree sums | 10 | 861 | 19 min |
| 08 | [Centroid Decomposition](Topic%2008%20-%20Advanced%20Trees%20-%20Part%203%20%28Centroid%20Decomposition%29.md) | Centroid finding, pair distance counts, total distance sum, nearest active vertex, centroid tree | 10 | 941 | 18 min |
| 09 | [Virtual Trees & Kruskal Reconstruction Tree](Topic%2009%20-%20Advanced%20Trees%20-%20Part%204%20%28Virtual%20Trees%20%26%20Kruskals%20Reconstruction%20Tree%29.md) | Virtual-tree edge sum, diameter, pairwise distances, minimax paths, reachability thresholds | 10 | 911 | 21 min |

**Chapter totals:** 9 topics · 90 sections · 6,837 lines · 32,612 words · 50 `cpp` blocks · **45 complete programs compiled and run against the output shown** · 45 collapsible solutions · 45 unsolved problems.

---

## What each topic teaches

### Topic 01 — Applications of Segment Trees

A segment tree is a shape parameterised by an associative merge. The topic starts with range sum, then stores a minimum-and-count pair, a maximum for a first-position descent, and a four-field maximum-subarray node. It ends with coordinate compression and a frequency tree for inversion counting.

### Topic 02 — Range Queries with Sweep Line

Many range queries are easier offline. The topic sorts queries by right endpoint and sweeps a Fenwick tree across the array. It solves distinct-value counting by keeping only the latest occurrence, rectangle point counts by reducing a rectangle to two prefix counts, interval coverage with start/end events, static range sums, and contained-interval counts.

### Topic 03 — Range Update Range Query

Lazy propagation stores a pending update at a node and pushes it to the children only when someone enters that node. The topic builds the additive tag for range add/range sum, the value-plus-flag tag for range assign, the additive tag for range minimum and maximum, and the XOR tag for range flip.

### Topic 04 — Sparse Segment Tree & 2D Range Queries

A sparse segment tree allocates a node only when an update visits it, so a coordinate range of $10^9$ costs $O(q \log C)$ nodes. The topic then moves to static 2D prefix sums, dynamic 2D Fenwick trees, and k-th-smallest-in-range with a persistent segment tree.

### Topic 05 — Divide and Conquer & Square Root Decomposition

Square-root decomposition splits the array into blocks; Mo's algorithm orders offline queries to minimise range movement; divide and conquer splits a range at a midpoint. The topic uses these for block range sum, block range minimum, distinct counting, exactly-twice counting, and maximum subarray.

### Topic 06 — Quick Recap & Binary Jumping

Every advanced-tree technique in this chapter begins with a rooted tree, a depth array, and an iterative traversal. Binary jumping stores the $2^k$-th ancestor of every vertex. The topic uses that table for k-th ancestors, LCA, path distance, maximum edge on a path, and the k-th vertex on a path.

### Topic 07 — Small-To-Large Merging & Heavy-Light Decomposition

Small-to-large merging keeps one container per subtree and always merges the smaller into the larger, so each element moves only $O(\log n)$ times. HLD chooses the largest child as the heavy child and turns any tree path into $O(\log n)$ contiguous segment-tree intervals. The topic covers distinct and dominant subtree colors, path sum, path maximum, and subtree sum.

### Topic 08 — Centroid Decomposition

A centroid leaves every remaining component with at most half the vertices. Removing centroids recursively builds a tree of depth $O(\log n)$. Every original path is charged to the first centroid that separates its endpoints. The topic counts pairs within or exactly at a distance, sums all pairwise distances, maintains the nearest active vertex, and constructs the centroid tree.

### Topic 09 — Virtual Trees & Kruskal Reconstruction Tree

A virtual tree keeps only a query set and its pairwise LCAs, so a DP that would be $O(n)$ per query becomes $O(k)$ plus LCA time. A Kruskal reconstruction tree creates one internal node per successful union; LCA answers minimax paths, and subtree leaf counts answer connectivity-threshold queries. The topic solves Steiner edge sum, virtual diameter, pairwise distance sum, minimax path, and reachable count.

---

## Prerequisites

- [Chapter 3 - CP Level 2](../CP%20Level%202/README.md): arrays, sorting, binary search, and prefix sums.
- [Chapter 4 - CP Level 3](../CP%20Level%203/README.md): Fenwick trees, segment trees, and DSU.
- [Chapter 5 - CP Level 4](../CP%20Level%204/README.md): graph traversal and basic tree algorithms.
- [Chapter 6 - CP Level 5](../CP%20Level%205/README.md): tree DP, Euler flattening, LCA, hashing, and offline thinking.
- Comfort with `vector`, `pair`, `long long`, 0-based versus 1-based indexing, and iterative DFS.
- For Topic 03: the idea of a function applied to a whole interval.
- For Topic 04: coordinate compression and the prefix-version idea.
- For Topic 06: adjacency lists and binary representation.
- For Topic 07: hash maps and segment trees.
- For Topic 08: sorting, two pointers, and multiset.
- For Topic 09: Kruskal's algorithm, DSU, and tree DP.

If recursion depth is still a habit, review the iterative traversals in Topic 06 before starting Topics 07–09. A chain of $2 \cdot 10^5$ vertices is a standard test.

---

## What you will be able to do after Batch 2

- [ ] Build a segment tree over any associative merge.
- [ ] Store multi-field nodes such as minimum-with-count and maximum-subarray.
- [ ] Descend a segment tree to the first position satisfying a predicate.
- [ ] Answer offline distinct, rectangle, coverage, and contained-interval queries.
- [ ] Implement range add, assign, min, max, and flip with lazy propagation.
- [ ] Build sparse, 2D, and persistent range structures.
- [ ] Use square-root blocks, Mo's algorithm, and divide and conquer.
- [ ] Root a tree iteratively and build the binary-lifting table.
- [ ] Answer k-th ancestor, LCA, distance, path maximum, and k-th path vertex.
- [ ] Merge subtree sets and maps small-to-large.
- [ ] Build HLD and answer path or subtree queries.
- [ ] Find centroids and build the centroid decomposition.
- [ ] Count pairs by distance and maintain nearest active vertices.
- [ ] Build virtual trees and run linear-time DPs on them.
- [ ] Build a Kruskal reconstruction tree and answer minimax/reachability queries.
- [ ] Recognise which advanced-tree technique a contest statement is hiding.

---

## Verification notes

- All 45 complete programs were compiled with **MinGW.org GCC 6.3.0**, `-std=c++11 -O2`.
- Each program was run on the input shown in its **Input** block, and the **Output** block is the actual stdout.
- The code avoids C++14/17 features such as `std::clamp`, structured bindings, and `__int128`.
- The nine topic files contain 50 `cpp` blocks. Forty-five are complete programs; five are short illustrative snippets.
- The 45 solved problems each have a collapsible `<details><summary>Solution</summary>` block.
- The 45 unsolved problems include constraints and difficulty guidance, but no solutions.

---

## Suggested study plan for Batch 2

| Day | Work | Goal |
|---|---|---|
| 1 | Topic 06, §1–§6 | Rooting, jumps, LCA, distance |
| 2 | Topic 06, §7 | Path maximum and k-th path vertex |
| 3 | Topic 07, §1–§4 | Small-to-large and subtree colors |
| 4 | Topic 07, §5–§6 | HLD path sum, path max, subtree sum |
| 5 | Topic 08, §1–§4 | Centroid finding and distance counts |
| 6 | Topic 08, §5–§6 | Nearest active vertex and centroid tree |
| 7 | Topic 09, §1–§4 | Virtual trees and their DPs |
| 8 | Topic 09, §5–§6 | Kruskal reconstruction trees |
| 9 | Review | Re-write one template from every topic |

The reading time is about 2.7 hours, but the exercises are the real work. Do not count a topic as finished until you can state its complexity and main trap without notes.

---

## Remaining batch

| Batch | Topics | Scope | Status |
|---|---|---|---|
| 1 | 01–05 | Entire Range Queries sequence | **Complete** |
| 2 | 06–09 | Advanced Trees: binary jumping, small-to-large, HLD, centroid, virtual trees, KRT | **Complete** |
| 3 | 10–11 | Level 6 solved and unsolved problem sets | Planned |

---

## Next chapter

Batch 3 contains the Level 6 problem sets. Topic 10 will provide twenty full solutions combining all nine techniques; Topic 11 will provide fifty unsolved contest-style problems with constraints and difficulty labels.
