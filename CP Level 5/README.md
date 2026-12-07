# Chapter 6 - CP Level 5

> **Batch 2 of 3 complete · 8 topics live · 5,983 lines · 36,962 words · 87 code blocks · 40 complete programs · 40 solved + 40 unsolved problems · ≈ 2.9 hours of reading**

Chapter 6 begins the transition from “I know the standard algorithms” to “I can choose the right representation.” The first four topics are all about trees, but they are not four variations of the same idea. They are four different ways of looking at the same object:

- **Topic 01** roots the tree and merges information upward.
- **Topic 02** changes the root and updates the answer in $O(1)$ per edge.
- **Topic 03** flattens the tree into an array so subtree operations become range operations.
- **Topic 04** walks the tree and turns lowest common ancestor into a range-minimum query.

The next four topics change the representation again:

- **Topic 05** searches a function whose value rises to one peak or falls to one valley.
- **Topic 06** turns a substring into a number so equality becomes an integer comparison.
- **Topic 07** stores counts, prefix sums, and last occurrences in a hash map.
- **Topic 08** splits an exponential search space into two halves and merges them.

Together they cover most of the tree, string, and search material that appears in contests before heavy-light decomposition, suffix automata, and advanced divide-and-conquer. Every solved problem is written as contest prose, with the technique hidden until the solution disclosure. Every complete program was compiled and run against the input and output shown.

> **Status.** Batch 2 is complete: Topics 01–08 are written, all 40 complete programs are verified, and each topic has five solved and five unsolved problems. Batch 3 adds the Level 5 solved and unsolved problem sets.

---

## What this batch contains

| # | Topic | What it gives you | Sections | Lines | ~Time |
|---|---|---|---|---|---|
| 01 | [Basic Trees Part 1](Topic%2001%20-%20Basic%20Trees%20-%20Part%201%20%28DP%20on%20Trees%20-%20Introduction%29.md) | Rooting without recursion, subtree sizes, two-state DP, independent set, diameter, vertex cover, edge cuts | 17 | 781 | 26 min |
| 02 | [Basic Trees Part 2](Topic%2002%20-%20Basic%20Trees%20-%20Part%202%20%28DP%20on%20Trees%20-%20Solving%20for%20all%20Roots%29.md) | Rerooting, all-root component sizes, distance sums, eccentricity, weighted distances, maximum connected subtree | 17 | 787 | 26 min |
| 03 | [Basic Trees Part 3](Topic%2003%20-%20Basic%20Trees%20-%20Part%203%20%28Euler%20Tour%20Technique%29.md) | Euler flattening, subtree intervals, static sums, Fenwick point/range operations, subtree flip | 18 | 952 | 28 min |
| 04 | [Basic Trees Part 4](Topic%2004%20-%20Basic%20Trees%20-%20Part%204%20%28LCA%20with%20Euler%20Tour%29.md) | Euler walk, sparse table RMQ, LCA, distances, path sums, LCA of a set, three-node median | 18 | 977 | 29 min |
| 05 | [Optimising Unimodal Functions](Topic%2005%20-%20Optimising%20Unimodal%20Functions.md) | Continuous and discrete ternary search, convex costs, bitonic peaks, plateaus, leftmost maxima | 16 | 572 | 17 min |
| 06 | [Hashing](Topic%2006%20-%20Hashing.md) | Polynomial hashes, substring equality, Rabin–Karp, LCP, distinct substrings, palindrome queries | 18 | 679 | 18 min |
| 07 | [Hashmaps](Topic%2007%20-%20Hashmaps.md) | Frequency maps, prefix-sum counts, zero-sum stretches, pair counting, distinct windows | 17 | 582 | 15 min |
| 08 | [Meet in the Middle](Topic%2008%20-%20Meet%20in%20the%20Middle.md) | Subset-sum counting, capacity maximisation, four-array sums, range counts, balanced partition | 18 | 653 | 17 min |

**Batch totals:** 8 topics · 139 sections · 5,983 lines · 36,962 words · 87 `cpp` blocks · **40 complete programs compiled and run against the output shown** · 40 collapsible solutions · 40 unsolved problems.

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

### Topic 05 — Optimising Unimodal Functions

Ternary search evaluates two interior points and discards the third of the interval that cannot contain the extremum. The topic covers continuous search with a fixed iteration count, discrete search with a final scan, convex costs such as sum of absolute and squared distances, bitonic arrays, and the plateau case where equality must move toward the requested side. It also explains when the unimodal assumption fails and the search becomes unsafe.

### Topic 06 — Hashing

A polynomial hash evaluates a string as a number. Prefix hashes then give any substring hash by subtraction, so two substrings can be compared in $O(1)$ after $O(n)$ preprocessing. The topic builds substring equality, Rabin–Karp pattern matching, longest common prefix by binary search, distinct-substring counting, and palindrome queries with a reverse hash. Collision probability, randomised bases, and double hashing are treated as part of the technique, not an afterthought.

### Topic 07 — Hashmaps

An `unordered_map` turns a nested loop into one pass. The topic separates the patterns by **what the map value should be**: a frequency, a first index, a last occurrence, or a count of earlier prefixes. It solves subarray-sum counting, longest zero-sum stretches, pair counting, and the longest substring without repeats. The prefix-sum-plus-map pattern is the one to memorise; it works with negative numbers and counts subarrays rather than just finding one.

### Topic 08 — Meet in the Middle

When $n$ is around 40, $2^n$ is too large but $2^{n/2}$ is routine. Meet-in-the-middle enumerates both halves, sorts one, and binary searches the complement from the other. The topic applies the pattern to subset-sum counting, maximum subset sum under a capacity, four-array zero-sum counting, range counting, and balanced partitioning. It also marks the practical limit: the method is for $n \le 40$, not $n \ge 50$.

---

## Prerequisites

- [Chapter 3 - CP Level 2](../CP%20Level%202/README.md): adjacency lists, DFS, BFS, and recursive thinking.
- [Chapter 4 - CP Level 3](../CP%20Level%203/README.md), Topics 04–09: DP states, transitions, and evaluation order.
- [Chapter 5 - CP Level 4](../CP%20Level%204/README.md): graph traversal, prefix sums, and the basic Fenwick/segment-tree idea.
- Comfort with `vector`, `pair`, `long long`, and 0-based versus 1-based indexing.
- For Topic 02: the idea that a subtree has a complement when the root moves.
- For Topic 03: prefix sums and the Fenwick tree update/query pattern.
- For Topic 04: range-minimum queries and the sparse-table idea, or willingness to learn it from the topic.
- For Topic 05: the shape of a convex function and the binary-search loop invariant.
- For Topic 06: strings, prefix sums, and modular arithmetic.
- For Topic 07: prefix sums and average-case hash-table behaviour.
- For Topic 08: recursion, bitmasks, sorting, and binary search.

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
- [ ] Minimise a convex function with continuous or discrete ternary search.
- [ ] Handle a plateau and return the leftmost maximum.
- [ ] Build prefix hashes and compare substrings in $O(1)$.
- [ ] Run Rabin–Karp and binary-search a longest common prefix.
- [ ] Count distinct substrings and answer palindrome queries with a reverse hash.
- [ ] Use a hash map for frequencies, prefix-sum counts, pair counts, and distinct windows.
- [ ] Count subarrays with sum $k$, including negative values.
- [ ] Split a 40-item search space and merge the halves with binary search.
- [ ] Solve subset-sum counting, capacity maximisation, four-array sums, range counts, and balanced partition.

---

## Verification notes

- All 40 complete programs were compiled with **MinGW.org GCC 6.3.0**, `-std=c++11 -O2`.
- Each program was run on the input shown in its **Input** block, and the **Output** block is the actual stdout, not a hand-written guess.
- The code avoids C++14/17 features such as `std::clamp`, structured bindings, and `__int128`, so it matches the book's toolchain.
- The eight topic files contain 87 `cpp` blocks in total. Forty of them are complete programs; the rest are short illustrative snippets.
- The 40 solved problems each have a collapsible `<details><summary>Solution</summary>` block.
- The 40 unsolved problems are grouped by topic and include constraints, but no solutions.

---

## Suggested study plan for Batch 2

| Day | Work | Goal |
|---|---|---|
| 1 | Topic 01, §1–§6 | Rooting, subtree DP, independent set |
| 2 | Topic 01, §7–§13 | Diameter, vertex cover, edge cuts |
| 3 | Topic 02, §1–§6 | Reroot formula, component sizes, distance sums |
| 4 | Topic 02, §7–§13 | Eccentricity, weighted distances, maximum subtree |
| 5 | Topic 03, §1–§6 | Euler flattening, intervals, point updates |
| 6 | Topic 03, §7–§14 | Range add, range sum, flips |
| 7 | Topic 04, §1–§7 | Euler walk, sparse table, LCA, distances |
| 8 | Topic 04, §8–§14 | Path sums, set LCA, median |
| 9 | Topic 05, §1–§8 | Ternary search, convex costs, peaks |
| 10 | Topic 05, §9–§12 | Plateaus, leftmost maxima, unsolved problems |
| 11 | Topic 06, §1–§7 | Prefix hashes, substring equality, Rabin–Karp |
| 12 | Topic 06, §8–§14 | LCP, distinct substrings, palindromes, collisions |
| 13 | Topic 07, §1–§7 | Frequencies, prefix-sum maps, zero-sum stretches |
| 14 | Topic 07, §8–§13 | Pair counting, distinct windows, unsolved problems |
| 15 | Topic 08, §1–§8 | Subset sums, knapsack, four-array sums |
| 16 | Topic 08, §9–§14 | Range counts, balanced partition, limits |
| 17 | Review | Re-solve one unsolved problem from each topic without notes |

The reading time is about 2.9 hours, but the exercises are the real work. Do not count a topic as finished until you can write the iterative DFS, the reroot transition, and the prefix-hash subtraction from a blank file.

---

## Next batch

Batch 3 covers Topics 09–10, the Level 5 solved and unsolved problem sets. Those sets combine trees, unimodal optimisation, hashing, hash maps, and meet-in-the-middle into longer contest-style problems. The templates from the first eight topics are assumed, so keep the iterative DFS, the prefix-hash struct, and the subset-sum generator close.

> **Note on numbering.** The chapter syllabus lists eight technique topics before the two problem sets. Topics 01–08 are now all written, so the earlier gap around *Optimising Unimodal Functions* is resolved; it is Topic 05.
