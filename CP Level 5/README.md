# Chapter 6 - CP Level 5

> **Batch 1 of 3 complete · 4 topics live · 3,497 lines · 22,902 words · 44 code blocks · 20 complete programs · 20 solved + 20 unsolved problems · ≈ 1.8 hours of reading**

Chapter 6 begins the transition from “I know the standard algorithms” to “I can choose the right representation.” The first four topics are all about trees, but they are not four variations of the same idea. They are four different ways of looking at the same object:

- **Topic 01** roots the tree and merges information upward.
- **Topic 02** changes the root and updates the answer in $O(1)$ per edge.
- **Topic 03** flattens the tree into an array so subtree operations become range operations.
- **Topic 04** walks the tree and turns lowest common ancestor into a range-minimum query.

Together they cover most of the tree material that appears in contests before heavy-light decomposition and centroid decomposition. Every solved problem is written as contest prose, with the technique hidden until the solution disclosure. Every complete program was compiled and run against the input and output shown.

> **Status.** Batch 1 is complete: Topics 01–04 are written, all 20 complete programs are verified, and each topic has five solved and five unsolved problems. Batch 2 will add the next group of topics.

---

## What this batch contains

| # | Topic | What it gives you | Sections | Lines | ~Time |
|---|---|---|---|---|---|
| 01 | [Basic Trees Part 1](Topic%2001%20-%20Basic%20Trees%20-%20Part%201%20%28DP%20on%20Trees%20-%20Introduction%29.md) | Rooting without recursion, subtree sizes, two-state DP, independent set, diameter, vertex cover, edge cuts | 17 | 781 | 26 min |
| 02 | [Basic Trees Part 2](Topic%2002%20-%20Basic%20Trees%20-%20Part%202%20%28DP%20on%20Trees%20-%20Solving%20for%20all%20Roots%29.md) | Rerooting, all-root component sizes, distance sums, eccentricity, weighted distances, maximum connected subtree | 17 | 787 | 26 min |
| 03 | [Basic Trees Part 3](Topic%2003%20-%20Basic%20Trees%20-%20Part%203%20%28Euler%20Tour%20Technique%29.md) | Euler flattening, subtree intervals, static sums, Fenwick point/range operations, subtree flip | 18 | 952 | 28 min |
| 04 | [Basic Trees Part 4](Topic%2004%20-%20Basic%20Trees%20-%20Part%204%20%28LCA%20with%20Euler%20Tour%29.md) | Euler walk, sparse table RMQ, LCA, distances, path sums, LCA of a set, three-node median | 18 | 977 | 29 min |

**Batch totals:** 4 topics · 70 sections · 3,497 lines · 22,902 words · 44 `cpp` blocks · **20 complete programs compiled and run against the output shown** · 20 collapsible solutions · 20 unsolved problems.

---

## What each topic teaches

### Topic 01 — DP on Trees

The chapter starts with the most reusable tree pattern: choose a root, compute a preorder, reverse it, and merge child information into the parent. The topic covers subtree sizes, maximum weight independent set, tree diameter, minimum vertex cover, and balanced edge cuts. The emphasis is on the **state**: what does a parent need to know about a child's subtree, and what changes when the parent is selected or excluded?

### Topic 02 — Solving for All Roots

A tree has no natural root, so many problems ask for an answer at every vertex. Rerooting computes the first answer normally, then moves the root across one edge at a time. The topic derives the distance-sum formula, the eccentricity update with the best and second-best child, the weighted variant, and a general “total gain minus excluded branch” pattern for maximum connected subtrees.

### Topic 03 — Euler Tour Technique

Flattening a tree turns every subtree into a contiguous interval. The topic uses that interval for static subtree sums, point updates, subtree additions, subtree sums, and subtree flips. It also explains the difference between the flattening sequence and the Euler walk, a distinction that matters immediately in Topic 04.

### Topic 04 — LCA with Euler Tour

The Euler walk records a vertex on entry and after every child return. The lowest common ancestor of two vertices is the minimum-depth vertex between their first occurrences. A sparse table answers that range-minimum query in $O(1)$ after $O(n \log n)$ preprocessing. The topic then builds distances, vertex path sums, LCA of a set, and the median of three vertices.

---

## Prerequisites

- [Chapter 3 - CP Level 2](../CP%20Level%202/README.md): adjacency lists, DFS, BFS, and recursive thinking.
- [Chapter 4 - CP Level 3](../CP%20Level%203/README.md), Topics 04–09: DP states, transitions, and evaluation order.
- [Chapter 5 - CP Level 4](../CP%20Level%204/README.md): graph traversal, prefix sums, and the basic Fenwick/segment-tree idea.
- Comfort with `vector`, `pair`, `long long`, and 0-based versus 1-based indexing.
- For Topic 02: the idea that a subtree has a complement when the root moves.
- For Topic 03: prefix sums and the Fenwick tree update/query pattern.
- For Topic 04: range-minimum queries and the sparse-table idea, or willingness to learn it from the topic.

If recursion is still your default, read Topic 01's iterative DFS carefully. A chain of $2 \cdot 10^{5}$ vertices is a standard test, and recursive DFS can fail before the algorithm does.

---

## What you will be able to do after this batch

- [ ] Root a tree iteratively and produce a preorder/postorder without stack overflow.
- [ ] Compute subtree sizes, depths, and subtree sums in one pass.
- [ ] Write a two-state tree DP for independent set and vertex cover.
- [ ] Find a tree diameter with the two-best-branches DP.
- [ ] Decide whether an edge cut produces a balanced split.
- [ ] Compute the largest component after removing every vertex.
- [ ] Derive and apply the reroot formula for sum of distances.
- [ ] Compute the eccentricity of every vertex with `down1`, `down2`, and `up`.
- [ ] Handle vertex weights in a distance-sum reroot.
- [ ] Reroot a maximum connected-subtree DP by subtracting the excluded branch.
- [ ] Flatten a tree with `tin` and `tout` and map a subtree to `[tin, tout)`.
- [ ] Choose between a prefix sum, one Fenwick tree, two Fenwick trees, and a XOR Fenwick tree.
- [ ] Support point update/subtree sum, subtree add/point query, subtree add/subtree sum, and subtree flip/point query.
- [ ] Build the Euler walk and a sparse table over depths.
- [ ] Answer LCA, distance, vertex path sum, set LCA, and three-node median queries.

---

## Verification notes

- All 20 complete programs were compiled with **MinGW.org GCC 6.3.0**, `-std=c++11 -O2`.
- Each program was run on the input shown in its **Input** block, and the **Output** block is the actual stdout, not a hand-written guess.
- The code avoids C++14/17 features such as `std::clamp`, structured bindings, and `__int128`, so it matches the book's toolchain.
- The four topic files contain 44 `cpp` blocks in total. Twenty of them are complete programs; the rest are short illustrative snippets.
- The 20 solved problems each have a collapsible `<details><summary>Solution</summary>` block.
- The 20 unsolved problems are grouped by topic and include constraints, but no solutions.

---

## Suggested study plan for Batch 1

| Day | Work | Goal |
|---|---|---|
| 1 | Topic 01, §1–§6 | Rooting, subtree DP, independent set |
| 2 | Topic 01, §7–§13 | Diameter, vertex cover, edge cuts, unsolved problems |
| 3 | Topic 02, §1–§6 | Reroot formula, component sizes, distance sums |
| 4 | Topic 02, §7–§13 | Eccentricity, weighted distances, maximum subtree |
| 5 | Topic 03, §1–§6 | Euler flattening, intervals, point updates |
| 6 | Topic 03, §7–§14 | Range add, range sum, flips, unsolved problems |
| 7 | Topic 04, §1–§7 | Euler walk, sparse table, LCA, distances |
| 8 | Topic 04, §8–§14 | Path sums, set LCA, median, unsolved problems |
| 9 | Review | Re-solve one unsolved problem from each topic without notes |

The reading time is about 1.8 hours, but the exercises are the real work. Do not count a topic as finished until you can write the iterative DFS and the reroot transition from a blank file.

---

## Next batch

Batch 2 covers the next three topics in the chapter. Batch 3 adds the solved and unsolved problem sets. The tree foundation from this batch is assumed by the later range-query and advanced-tree chapters, so keep the four templates close.

> **Note on numbering.** The chapter syllabus also lists *Optimising Unimodal Functions* as a topic. The current three-batch plan groups Topics 01–04, then 06–08, then 09–10. That leaves the unimodal-functions topic unassigned; it can be added as a separate topic or folded into Batch 2 if desired.
