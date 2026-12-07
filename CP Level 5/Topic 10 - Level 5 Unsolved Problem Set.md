# Topic 10 — Level 5 Unsolved Problem Set

Fifty problems. Every one is solvable with the material of this chapter, and not one of them says which technique it wants. That is deliberate: by now the technique should be inferred from the shape of the constraint, the words “at most”, “exactly”, “minimum”, “connected”, “substring” — not from a chapter heading.

The set is grouped by the idea each group drills, but the grouping is not the answer key. Within a group, the five or seven problems deliberately vary: one is the template, one changes the constraint, one changes the objective, one adds a second dimension, one hides the technique behind a story. If you can name the invariant in each problem, the group has done its job.

> **Prerequisites:** Topics 01–09 of this chapter.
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
| 1 | The Loyalty Audit | A — tree DP | A |
| 2 | The Longest Trail | A — tree DP | A |
| 3 | The Guard Post | A — tree DP | B |
| 4 | The Balanced Cut | A — tree DP | B |
| 5 | The Robbery Route | A — tree DP | B |
| 6 | The Delivery Hub | B — rerooting | A |
| 7 | The Farthest Depot | B — rerooting | B |
| 8 | The Weighted Hub | B — rerooting | B |
| 9 | The Component Ledger | B — rerooting | C |
| 10 | The Connected Profit | B — rerooting | C |
| 11 | The Orchard Audit | C — Euler tour | A |
| 12 | The Subtree Grant | C — Euler tour | A |
| 13 | The Harvest Range | C — Euler tour | B |
| 14 | The Flip Orchard | C — Euler tour | B |
| 15 | The Static Census | C — Euler tour | A |
| 16 | The Courier Route | D — LCA | A |
| 17 | The Path Sum | D — LCA | B |
| 18 | The Three Depots | D — LCA | B |
| 19 | The Path Increment | D — LCA | C |
| 20 | The Ancestor Ledger | D — LCA | B |
| 21 | The Valley Depot | E — unimodal | A |
| 22 | The Flat Summit | E — unimodal | A |
| 23 | The Convex Factory | E — unimodal | B |
| 24 | The Bitonic Beacon | E — unimodal | A |
| 25 | The Cost Curve | E — unimodal | C |
| 26 | The Twin Inscriptions | F — hashing | A |
| 27 | The Pattern Ledger | F — hashing | A |
| 28 | The Shared Prefix | F — hashing | B |
| 29 | The Distinct Scrolls | F — hashing | B |
| 30 | The Mirror Code | F — hashing | B |
| 31 | The Longest Repeat | F — hashing | C |
| 32 | The Cyclic Shift | F — hashing | B |
| 33 | The Budget Window | G — hash maps | A |
| 34 | The Longest Neutral Stretch | G — hash maps | A |
| 35 | The Pair Contract | G — hash maps | A |
| 36 | The Longest Unique Run | G — hash maps | B |
| 37 | The Divisible Budget | G — hash maps | B |
| 38 | The Majority Ledger | G — hash maps | A |
| 39 | The Window Census | G — hash maps | B |
| 40 | The Lock Combination | H — meet-in-the-middle | A |
| 41 | The Cargo Limit | H — meet-in-the-middle | A |
| 42 | The Four-Way Pact | H — meet-in-the-middle | B |
| 43 | The Scholarship Range | H — meet-in-the-middle | B |
| 44 | The Balanced Cargo | H — meet-in-the-middle | B |
| 45 | The Target Sum | H — meet-in-the-middle | B |
| 46 | The Three-Way Split | H — meet-in-the-middle | C |
| 47 | The Ancestor Budget | I — mixed | C |
| 48 | The Weighted Valley | I — mixed | B |
| 49 | The Longest Mirror | I — mixed | C |
| 50 | The Forest Partition | I — mixed | B |

---

## 3. Group A — Tree DP

Every problem here roots the tree, processes vertices in reverse DFS order, and merges child states into the parent. The only decisions are the state and the merge.

**1. The Loyalty Audit** — A kingdom has $n$ houses connected by $n-1$ roads, forming a tree. Each house has a loyalty value. Choose an independent set of houses (no two connected by a road) with maximum total loyalty. Print the maximum total.
*Constraints:* $1 \le n \le 2 \cdot 10^5$, $1 \le loyalty_i \le 10^9$. *Difficulty:* A.

**2. The Longest Trail** — A park has $n$ watchtowers connected by $n-1$ weighted trails. Find the length of the longest simple path between any two towers.
*Constraints:* $1 \le n \le 2 \cdot 10^5$, $1 \le w \le 10^9$. *Difficulty:* A.

**3. The Guard Post** — A tree has $n$ vertices. Place guards on vertices so that every edge has at least one guarded endpoint. Find the minimum number of guards.
*Constraints:* $1 \le n \le 2 \cdot 10^5$. *Difficulty:* B.

**4. The Balanced Cut** — A tree has $n$ vertices. Count the edges whose removal splits the tree into two components, each with at most $2n/3$ vertices.
*Constraints:* $1 \le n \le 2 \cdot 10^5$. *Difficulty:* B.

**5. The Robbery Route** — A tree has $n$ vertices with integer weights. Find the maximum total weight of a simple path. The path must contain at least one vertex and may use vertex weights once.
*Constraints:* $1 \le n \le 2 \cdot 10^5$, $|weight_i| \le 10^9$. *Difficulty:* B.

---

## 4. Group B — Rerooting

The first answer is computed at one root. Then the root moves across an edge, and the answer is updated from the size or contribution of the branch that changed sides.

**6. The Delivery Hub** — A tree has $n$ depots. For every depot, compute the sum of distances from it to all other depots.
*Constraints:* $1 \le n \le 2 \cdot 10^5$. *Difficulty:* A.

**7. The Farthest Depot** — For every vertex of a tree, compute the distance to the farthest other vertex.
*Constraints:* $1 \le n \le 2 \cdot 10^5$. *Difficulty:* B.

**8. The Weighted Hub** — A tree has $n$ vertices. Vertex $i$ has weight $w_i$. For every vertex $u$, compute $\sum_v w_v \cdot dist(u,v)$.
*Constraints:* $1 \le n \le 2 \cdot 10^5$, $1 \le w_i \le 10^9$. *Difficulty:* B.

**9. The Component Ledger** — For every vertex of a tree, remove it and report the size of the largest remaining connected component.
*Constraints:* $1 \le n \le 2 \cdot 10^5$. *Difficulty:* C.

**10. The Connected Profit** — A tree has $n$ vertices with integer weights. For every vertex $u$, find the maximum total weight of a connected subgraph that contains $u$.
*Constraints:* $1 \le n \le 2 \cdot 10^5$, $|weight_i| \le 10^9$. *Difficulty:* C.

---

## 5. Group C — Euler tour

Flatten the tree so that every subtree is a contiguous interval. Then choose the range structure that matches the operation: prefix sums, one Fenwick tree, two Fenwick trees, or a XOR Fenwick tree.

**11. The Orchard Audit** — A rooted tree has $n$ vertices with values. Support point additions and subtree-sum queries.
*Constraints:* $1 \le n,q \le 2 \cdot 10^5$. *Difficulty:* A.

**12. The Subtree Grant** — A rooted tree has $n$ vertices. Support subtree additions and point queries.
*Constraints:* $1 \le n,q \le 2 \cdot 10^5$. *Difficulty:* A.

**13. The Harvest Range** — A rooted tree has $n$ vertices. Support subtree additions and subtree-sum queries.
*Constraints:* $1 \le n,q \le 2 \cdot 10^5$. *Difficulty:* B.

**14. The Flip Orchard** — A rooted tree has $n$ vertices, each with a bit. Support flipping every bit in a subtree and querying one vertex.
*Constraints:* $1 \le n,q \le 2 \cdot 10^5$. *Difficulty:* B.

**15. The Static Census** — A rooted tree has $n$ vertices with fixed values. Answer $q$ subtree-sum queries with no updates.
*Constraints:* $1 \le n,q \le 2 \cdot 10^5$. *Difficulty:* A.

---

## 6. Group D — LCA

The Euler walk plus a range-minimum structure gives the lowest common ancestor. From the LCA, distances, path sums, path updates, and three-node medians follow.

**16. The Courier Route** — A tree has $n$ offices. Answer $q$ queries for the number of edges on the path between two offices.
*Constraints:* $1 \le n,q \le 2 \cdot 10^5$. *Difficulty:* A.

**17. The Path Sum** — A tree has $n$ vertices with values. Answer $q$ queries for the sum of values on the path between two vertices, including both endpoints.
*Constraints:* $1 \le n,q \le 2 \cdot 10^5$, $|value_i| \le 10^9$. *Difficulty:* B.

**18. The Three Depots** — Given three vertices of a tree, find a vertex $x$ minimising the sum of distances from $x$ to the three given vertices. Print the minimum sum and the smallest such vertex.
*Constraints:* $1 \le n,q \le 2 \cdot 10^5$. *Difficulty:* B.

**19. The Path Increment** — A tree has $n$ vertices, initially zero. Process $q$ operations, each adding $x$ to every vertex on the path between $u$ and $v$. Print the final value of every vertex.
*Constraints:* $1 \le n,q \le 2 \cdot 10^5$, $|x| \le 10^9$. *Difficulty:* C.

**20. The Ancestor Ledger** — A rooted tree has $n$ vertices. Answer $q$ queries of the form: is $u$ an ancestor of $v$?
*Constraints:* $1 \le n,q \le 2 \cdot 10^5$. *Difficulty:* B.

---

## 7. Group E — Unimodal functions

Each function here rises to one peak or falls to one valley. The work is in choosing the right domain, handling a plateau, and avoiding a bad stopping condition.

**21. The Valley Depot** — Place a depot at an integer point to minimise the sum of absolute distances to $n$ given points.
*Constraints:* $1 \le n \le 2 \cdot 10^5$, $0 \le position_i \le 10^9$. *Difficulty:* A.

**22. The Flat Summit** — An array never decreases and then never increases. Find the leftmost index of the maximum value.
*Constraints:* $1 \le n \le 2 \cdot 10^5$. *Difficulty:* A.

**23. The Convex Factory** — Choose an integer $x$ minimising $\sum_i (x-a_i)^2$.
*Constraints:* $1 \le n \le 10^5$, $0 \le a_i \le 10^6$. *Difficulty:* B.

**24. The Bitonic Beacon** — An array strictly increases and then strictly decreases. Find the peak value.
*Constraints:* $3 \le n \le 2 \cdot 10^5$. *Difficulty:* A.

**25. The Cost Curve** — Given $n$ lines $y=a_i x+b_i$, find the minimum value of $\max_i(a_i x+b_i)$ over real $x$. Print the minimum with six decimal places.
*Constraints:* $1 \le n \le 2 \cdot 10^5$, $|a_i|,|b_i| \le 10^9$. *Difficulty:* C.

---

## 8. Group F — Hashing

A substring becomes an integer. The decisions are the base, the collision defence, and whether the problem needs forward hashes, reverse hashes, or both.

**26. The Twin Inscriptions** — Answer $q$ queries asking whether two substrings of a string are equal.
*Constraints:* $1 \le |s|,q \le 2 \cdot 10^5$. *Difficulty:* A.

**27. The Pattern Ledger** — Count the occurrences of a pattern in a text, including overlaps.
*Constraints:* $1 \le |pattern| \le |text| \le 2 \cdot 10^5$. *Difficulty:* A.

**28. The Shared Prefix** — Answer $q$ queries for the longest common prefix of two suffixes.
*Constraints:* $1 \le |s|,q \le 2 \cdot 10^5$. *Difficulty:* B.

**29. The Distinct Scrolls** — Count the distinct non-empty substrings of a string.
*Constraints:* $1 \le |s| \le 2000$. *Difficulty:* B.

**30. The Mirror Code** — Answer $q$ queries asking whether a substring is a palindrome.
*Constraints:* $1 \le |s|,q \le 2 \cdot 10^5$. *Difficulty:* B.

**31. The Longest Repeat** — Find the length of the longest substring that occurs at least twice, allowing overlaps.
*Constraints:* $1 \le |s| \le 2 \cdot 10^5$. *Difficulty:* C.

**32. The Cyclic Shift** — Given two strings of equal length, decide whether one is a cyclic shift of the other.
*Constraints:* $1 \le |a| \le 2 \cdot 10^5$. *Difficulty:* B.

---

## 9. Group G — Hash maps

The map value is the whole design: a frequency, a first index, a last occurrence, or a count of earlier prefixes. Choose it before writing the loop.

**33. The Budget Window** — Count subarrays with sum exactly $k$. Values may be negative.
*Constraints:* $1 \le n \le 2 \cdot 10^5$, $|a_i|,|k| \le 10^9$. *Difficulty:* A.

**34. The Longest Neutral Stretch** — Find the longest subarray with sum zero.
*Constraints:* $1 \le n \le 2 \cdot 10^5$, $|a_i| \le 10^9$. *Difficulty:* A.

**35. The Pair Contract** — Count unordered pairs of distinct indices whose values sum to $k$.
*Constraints:* $1 \le n \le 2 \cdot 10^5$, $|a_i|,|k| \le 10^9$. *Difficulty:* A.

**36. The Longest Unique Run** — Find the longest substring with no repeated character.
*Constraints:* $1 \le |s| \le 2 \cdot 10^5$. *Difficulty:* B.

**37. The Divisible Budget** — Count subarrays whose sum is divisible by $k$.
*Constraints:* $1 \le n \le 2 \cdot 10^5$, $1 \le k \le 10^9$. *Difficulty:* B.

**38. The Majority Ledger** — Find the value that appears more than $\lfloor n/2 \rfloor$ times, or report `none`.
*Constraints:* $1 \le n \le 2 \cdot 10^5$. *Difficulty:* A.

**39. The Window Census** — For every window of length $k$, report the number of distinct values in it.
*Constraints:* $1 \le k \le n \le 2 \cdot 10^5$. *Difficulty:* B.

---

## 10. Group H — Meet in the middle

Split the input, enumerate both halves, and merge. The split may be by items, by pairs of arrays, or by a transformed objective.

**40. The Lock Combination** — Count subsets with sum exactly $k$. The empty subset is allowed.
*Constraints:* $1 \le n \le 40$, $|a_i|,|k| \le 10^9$. *Difficulty:* A.

**41. The Cargo Limit** — Find the maximum subset sum not exceeding $S$.
*Constraints:* $1 \le n \le 40$, $0 \le weight_i,S \le 10^9$. *Difficulty:* A.

**42. The Four-Way Pact** — Given four arrays of length $n$, count quadruples with sum zero.
*Constraints:* $1 \le n \le 1000$, $|value| \le 10^9$. *Difficulty:* B.

**43. The Scholarship Range** — Count subsets with sum in $[L,R]$.
*Constraints:* $1 \le n \le 40$, $0 \le L \le R \le 10^{12}$. *Difficulty:* B.

**44. The Balanced Cargo** — Split $n$ weights into two groups minimising the absolute difference of their sums.
*Constraints:* $1 \le n \le 40$, $1 \le weight_i \le 10^9$. *Difficulty:* B.

**45. The Target Sum** — Assign each of $n$ integers a sign $+$ or $-$ so that the signed sum is $T$. Count the assignments.
*Constraints:* $1 \le n \le 40$, $|a_i|,|T| \le 10^9$. *Difficulty:* B.

**46. The Three-Way Split** — Count subsets of size exactly $m$ whose sum is exactly $k$.
*Constraints:* $1 \le n \le 40$, $0 \le m \le n$, $|a_i|,|k| \le 10^9$. *Difficulty:* C.

---

## 11. Group I — Mixed

These combine two chapter ideas. The statement will not tell you which two; the constraints and the output shape will.

**47. The Ancestor Budget** — A rooted tree has $n$ vertices with integer weights. Count pairs $(u,v)$ such that $u$ is an ancestor of $v$, possibly $u=v$, and the sum of vertex weights on the path from $u$ to $v$ is exactly $k$.
*Constraints:* $1 \le n \le 2 \cdot 10^5$, $|weight_i|,|k| \le 10^9$. *Difficulty:* C.

**48. The Weighted Valley** — Place a depot at an integer point to minimise $\sum_i w_i |x-a_i|$, where $w_i$ is the number of people at position $a_i$.
*Constraints:* $1 \le n \le 2 \cdot 10^5$, $1 \le w_i \le 10^9$, $0 \le a_i \le 10^9$. *Difficulty:* B.

**49. The Longest Mirror** — Find the length of the longest palindromic substring of a string.
*Constraints:* $1 \le |s| \le 2 \cdot 10^5$. *Difficulty:* C.

**50. The Forest Partition** — A tree has $n$ vertices with positive weights. Remove exactly one edge to minimise the absolute difference between the total weights of the two resulting components. Print the minimum difference.
*Constraints:* $1 \le n \le 2 \cdot 10^5$, $1 \le weight_i \le 10^9$. *Difficulty:* B.

---

## 12. Suggested order

If you want a single path through the set, work it in this order:

1. **A and B** — tree DP and rerooting are the backbone of the chapter.
2. **C and D** — Euler and LCA turn tree queries into array and ancestor queries.
3. **E** — ternary search is short but easy to get wrong at the boundaries.
4. **F and G** — hashing and hash maps are the two string/pass patterns.
5. **H** — meet-in-the-middle is the only group where the input size itself is the hint.
6. **I** — mixed problems last, because they assume you can recognise the other groups without a label.

A problem is finished when you can state the invariant in one sentence, write the code from a blank file, and explain the complexity without looking at your notes. A problem is not finished because the sample passes.

---

## 13. What to write in the notebook

For each problem, record:

- the **state** or **key** that makes the problem smaller;
- the **transition** or **merge** that combines two smaller answers;
- the **invariant** that makes the greedy or binary-search step safe;
- the **bound** that rules out the obvious slower approach;
- the **overflow type** and the **index convention** before writing the first line.

If any of those five entries is missing, the code will probably pass the sample and fail the hidden tests. That is the failure mode this set is designed to train out of you.

---

## Next Up

Chapter 7 moves to range queries and segment trees. The tree flattening and prefix-sum habits from this chapter carry over directly: a subtree becomes a range, a path becomes a sequence of ranges, and a lazy tag becomes the next representation to learn.
