# Topic 11 — Level 3 Unsolved Problem Set

Fifty problems. Every one is solvable with the material of this chapter, and not one of them says which technique it wants. That is deliberate: by now the technique should be inferred from the shape of the constraint, the words "exactly once", "at most", "modulo", "in order" - not from a chapter heading.

The set is grouped by the idea each group drills, but the grouping is not the answer key. Within a group, the five problems deliberately vary: one is the template, one changes the constraint, one changes the objective, one adds a second dimension, one hides the technique behind a story. If you can name the invariant in each of the five, the group has done its job.

> **Prerequisites:** Topics 01–10 of this chapter.
>
> **You will be able to:** place a fresh problem into the right family within a minute of reading it; choose between two plausible approaches on constraint grounds; and estimate whether your solution will pass before you write it.

---

## 1. How to use this set

Each problem gives a **statement**, the **constraints** a judge would publish, and a **difficulty**:

- **A** - a direct application of one pattern. Target: twenty minutes.
- **B** - one twist, or two patterns combined. Target: forty-five minutes.
- **C** - a contest problem. Target: ninety minutes, and not every attempt should succeed first time.

Nothing here is a hint. The constraints are the only honest signal, and they are always sufficient - in each case there is exactly one technique whose complexity fits comfortably inside the bound, and at least one plausible technique that does not.

Work in sittings of five, one group at a time, and keep a notebook: for each problem write down the invariant before writing code. If the notebook entry is vague, the solution will be too.

---

## 2. The fifty at a glance

| # | Problem | Group | Difficulty |
|---|---|---|---|
| 1 | Divisor Census at Scale | A - number theory | B |
| 2 | Divisor Sum | A - number theory | B |
| 3 | Totient Prefix | A - number theory | B |
| 4 | Inverse or Nothing | A - number theory | B |
| 5 | Linear Diophantine | A - number theory | C |
| 6 | Bracket Sequences | B - combinatorics | B |
| 7 | Exactly k Lucky Guests | B - combinatorics | C |
| 8 | Bounded Stars and Bars | B - combinatorics | C |
| 9 | Coupon Collector | B - combinatorics | B |
| 10 | Inversions in a Random Permutation | B - combinatorics | B |
| 11 | Subarrays Divisible by k | C - residues | B |
| 12 | All Inverses | C - residues | B |
| 13 | Fibonacci at $10^{18}$ | C - residues | B |
| 14 | Overflow-Safe Product | C - residues | B |
| 15 | Floor Sum Blocks | C - residues | B |
| 16 | Packing, Again | D - knapsack | A |
| 17 | Bounded Parcels | D - knapsack | B |
| 18 | Counting Subsets | D - knapsack | B |
| 19 | Equal Halves | D - knapsack | A |
| 20 | Fewest Trucks | D - knapsack | B |
| 21 | Rooftop at Scale | E - grids | B |
| 22 | Cheapest Corridor | E - grids | A |
| 23 | Twin Harvesters | E - grids | C |
| 24 | Pyramid Ascent | E - grids | A |
| 25 | Mine Cart | E - grids | B |
| 26 | Long Stretch | F - sequences | A |
| 27 | Equal Heights | F - sequences | B |
| 28 | Envelope Stack | F - sequences | B |
| 29 | Mountain Parade | F - sequences | C |
| 30 | Fewest Chutes | F - sequences | C |
| 31 | Night Round | G - bitmasks | B |
| 32 | Shift Roster | G - bitmasks | B |
| 33 | Grand Tour | G - bitmasks | C |
| 34 | Inspection Teams | G - bitmasks | B |
| 35 | Subset Ledger | G - bitmasks | B |
| 36 | Pipeline Order | H - intervals | B |
| 37 | Row of Coins | H - intervals | B |
| 38 | Mirror Sequence | H - intervals | B |
| 39 | Palindrome Repair | H - intervals | B |
| 40 | Bursting Balloons | H - intervals | C |
| 41 | Digit Sum Ledger | I - digits | B |
| 42 | Adjacent Rule | I - digits | B |
| 43 | Rising Digits | I - digits | B |
| 44 | Seven-Free Sum | I - digits | C |
| 45 | Exactly k Zeros | I - digits | C |
| 46 | Shared Archive at Scale | J - mixed | C |
| 47 | Manuscript Repair at Scale | J - mixed | C |
| 48 | One Bad Day | J - mixed | B |
| 49 | Counting Longest Chains | J - mixed | C |
| 50 | Minimum Jumps | J - mixed | B |

---

## 3. Group A - Number theory and modular arithmetic

Every problem here asks for a function of an integer that is too large to loop over. The work is deciding which factorisation, which identity, or which logarithm removes the loop.

**1. Divisor Census at Scale** - For each of $t$ integers $n$, print the number of divisors of $n$.
*Constraints:* $t \le 10^{4}$, $n \le 10^{12}$. *Difficulty:* B.

**2. Divisor Sum** - For each of $t$ integers $n$, print $\sigma(n) = \sum_{d \mid n} d$, modulo $10^{9}+7$.
*Constraints:* $t \le 10^{4}$, $n \le 10^{12}$. *Difficulty:* B.

**3. Totient Prefix** - Compute $\sum_{i=1}^{n} \varphi(i)$ modulo $10^{9}+7$, where $\varphi$ is Euler's totient function.
*Constraints:* $n \le 10^{7}$. *Difficulty:* B.

**4. Inverse or Nothing** - Given $a$ and $m$, find the smallest $x \ge 1$ with $a x \equiv 1 \pmod{m}$, or print `-1` if none exists.
*Constraints:* $1 \le a, m \le 10^{9}$. *Difficulty:* B.

**5. Linear Diophantine** - Given integers $a, b, c$, find any integers $x, y$ with $a x + b y = c$ and $\lvert x \rvert, \lvert y \rvert \le 10^{18}$, or print `NO`.
*Constraints:* $\lvert a \rvert, \lvert b \rvert \le 10^{9}$, $\lvert c \rvert \le 10^{18}$. *Difficulty:* C.

---

## 4. Group B - Combinatorics and expectation

Four of the five reduce to a closed form once you find the right bijection; the fifth needs inclusion-exclusion. None of them needs a DP table, which is the trap: a $O(n^{2})$ DP will be correct, too slow, and will feel like progress.

**6. Bracket Sequences** - Count the strings of $n$ opening and $n$ closing brackets such that every prefix has at least as many openings as closings, modulo $10^{9}+7$.
*Constraints:* $n \le 10^{6}$. *Difficulty:* B.

**7. Exactly k Lucky Guests** - Count the permutations of $n$ items with exactly $k$ fixed points, modulo $10^{9}+7$.
*Constraints:* $n \le 10^{6}$, $0 \le k \le n$. *Difficulty:* C.

**8. Bounded Stars and Bars** - Count the integer solutions of $x_1 + \cdots + x_n = S$ with $0 \le x_i \le c_i$, modulo $10^{9}+7$.
*Constraints:* $n \le 20$, $S \le 10^{9}$, $c_i \le 10^{9}$. *Difficulty:* C.

**9. Coupon Collector** - A box contains $n$ equally likely coupons, drawn with replacement. Print the expected number of draws needed to see every coupon, with six decimal places.
*Constraints:* $n \le 10^{6}$. *Difficulty:* B.

**10. Inversions in a Random Permutation** - Print the expected number of inversions of a uniformly random permutation of $n$ distinct values, with six decimal places.
*Constraints:* $n \le 10^{9}$. *Difficulty:* B.

---

## 5. Group C - Prefix sums, residues and number tricks

The common thread is that a naive loop is one order of magnitude too slow, and the fix is a change of representation: a residue class instead of a value, a block instead of an index, a closed form instead of an iteration.

**11. Subarrays Divisible by k** - Count the contiguous subarrays whose sum is divisible by $k$.
*Constraints:* $n \le 2 \times 10^{5}$, $k \le 10^{9}$, $\lvert a_i \rvert \le 10^{9}$. *Difficulty:* B.

**12. All Inverses** - Print $1^{-1}, 2^{-1}, \dots, n^{-1}$ modulo the prime $p$, one per line.
*Constraints:* $n \le 10^{7}$, $n < p \le 10^{9}+7$. *Difficulty:* B.

**13. Fibonacci at $10^{18}$** - Print $F_n$ modulo $10^{9}+7$, where $F_0 = 0$, $F_1 = 1$ and $F_n = F_{n-1} + F_{n-2}$.
*Constraints:* $n \le 10^{18}$. *Difficulty:* B.

**14. Overflow-Safe Product** - Compute $(a \cdot b) \bmod m$ when the product itself does not fit in a signed 64-bit integer.
*Constraints:* $0 \le a, b < m \le 10^{18}$. *Difficulty:* B.

**15. Floor Sum Blocks** - Compute $\sum_{i=1}^{n} \lfloor n / i \rfloor$.
*Constraints:* $n \le 10^{12}$. *Difficulty:* B.

---

## 6. Group D - Knapsack and partitions

All five are the same table with different loop directions and different questions asked of it. Before coding, write down three things: what the index means, which direction the inner loop runs, and what the base row contains.

**16. Packing, Again** - Choose a subset of $n$ parcels, each with weight $w_i$ and value $v_i$, so that the total weight is at most $W$ and the total value is maximal.
*Constraints:* $n \le 100$, $W \le 10^{5}$, $w_i \le W$, $v_i \le 10^{9}$. *Difficulty:* A.

**17. Bounded Parcels** - As above, but parcel type $i$ has weight $w_i$, value $v_i$ and may be taken at most $c_i$ times.
*Constraints:* $n \le 100$, $W \le 10^{5}$, $c_i \le 100$. *Difficulty:* B.

**18. Counting Subsets** - Count the subsets of $n$ given values whose sum is exactly $T$, modulo $10^{9}+7$.
*Constraints:* $n \le 100$, $T \le 10^{4}$, each value at most $T$. *Difficulty:* B.

**19. Equal Halves** - Decide whether a multiset of $n$ positive integers can be split into two parts of equal sum.
*Constraints:* $n \le 100$, total sum $\le 2 \times 10^{5}$. *Difficulty:* A.

**20. Fewest Trucks** - A road of $n$ warehouses, in order, must be divided into $k$ contiguous stretches, each served by one truck. A truck's load is the sum of its stretch. Minimise the largest load.
*Constraints:* $n \le 10^{5}$, $k \le n$, each load at most $10^{9}$. *Difficulty:* B.

---

## 7. Group E - Grids

The recurring decision is whether a cell is a state or a node: monotone movement makes it a state, free movement makes it a graph. Two of these are monotone and three are not, and the constraints tell you which in each case.

**21. Rooftop at Scale** - Count the monotone routes from the north-west to the south-east corner of an $r \times c$ grid with blocked cells, moving only east or south, modulo $10^{9}+7$.
*Constraints:* $r, c \le 2000$. *Difficulty:* B.

**22. Cheapest Corridor** - Each cell of an $r \times c$ grid has a toll, charged on entry. Find the cheapest monotone route from the north-west to the south-east corner.
*Constraints:* $r, c \le 1000$, tolls at most $10^{9}$. *Difficulty:* A.

**23. Twin Harvesters** - Two machines cross an $r \times c$ field together, both from the north-west to the south-east, both moving only east or south, at the same speed. A cell's crop is collected once however many machines cross it. Maximise the total collected.
*Constraints:* $r, c \le 50$, crop values at most $10^{6}$. *Difficulty:* C.

**24. Pyramid Ascent** - A triangle has $n$ rows, row $i$ containing $i$ numbers. A token starts at the apex, steps to one of the two numbers below, and continues to the bottom row. Maximise the sum collected.
*Constraints:* $n \le 1000$, numbers at most $10^{6}$. *Difficulty:* A.

**25. Mine Cart** - A cart crosses an $r \times c$ mine from the north-west to the south-east cell, moving east, south, or diagonally south-east. Every cell costs its toll on entry. Find the cheapest route.
*Constraints:* $r, c \le 1000$, tolls at most $10^{9}$. *Difficulty:* B.

---

## 8. Group F - Sequences and LIS

The whole group rests on one fact: `tails[k]` is the smallest achievable tail of an increasing subsequence of length $k+1$, and the array it lives in stays sorted. Every variant is a different binary search over that array, or a second pass in the opposite direction.

**26. Long Stretch** - Find the length of the longest strictly increasing subsequence of an array of $n$ integers.
*Constraints:* $n \le 2 \times 10^{5}$, $\lvert a_i \rvert \le 10^{9}$. *Difficulty:* A.

**27. Equal Heights** - Find the length of the longest non-decreasing subsequence.
*Constraints:* $n \le 5 \times 10^{5}$, $\lvert a_i \rvert \le 10^{9}$. *Difficulty:* B.

**28. Envelope Stack** - Each of $n$ envelopes has a width and a height; one fits inside another only if both dimensions are strictly smaller. Envelopes may be reordered. Find the largest nestable stack.
*Constraints:* $n \le 2 \times 10^{5}$, dimensions at most $10^{9}$. *Difficulty:* B.

**29. Mountain Parade** - Find the longest subsequence that strictly increases and then strictly decreases, with the peak belonging to both halves and either half possibly empty.
*Constraints:* $n \le 2 \times 10^{5}$, $\lvert a_i \rvert \le 10^{9}$. *Difficulty:* C.

**30. Fewest Chutes** - Parcels arrive in a fixed order and must be split among chutes, where each chute holds a strictly increasing sequence of weights in arrival order. Find the minimum number of chutes.
*Constraints:* $n \le 2 \times 10^{5}$, weights at most $10^{9}$. *Difficulty:* C.

---

## 9. Group G - Bitmasks

Five problems, five different questions asked of a $2^{n}$ table. The bound $n \le 20$ (or tighter) appears in every one, and in every one it is the whole hint.

**31. Night Round** - A bus leaves the depot, visits each of $n$ stops exactly once, and returns. Travel times are given and are not symmetric. Find the minimum tour length.
*Constraints:* $n \le 16$, times at most $10^{6}$. *Difficulty:* B.

**32. Shift Roster** - Assign $n$ doctors to $n$ wards, one each, with cost $c_{ij}$ for doctor $i$ in ward $j$. Minimise the total cost.
*Constraints:* $n \le 20$, costs at most $10^{9}$. *Difficulty:* B.

**33. Grand Tour** - Count the directed paths from junction $1$ to junction $n$ that visit every junction exactly once, modulo $10^{9}+7$.
*Constraints:* $n \le 18$, at most $n(n-1)$ roads. *Difficulty:* C.

**34. Inspection Teams** - Split $n$ workers into the fewest teams so that no team contains a forbidden pair. Report the number of teams.
*Constraints:* $n \le 16$. *Difficulty:* B.

**35. Subset Ledger** - An array has $2^{n}$ entries, one per subset. For every mask, print the sum of the entries over all its submasks.
*Constraints:* $n \le 20$, entries at most $10^{6}$. *Difficulty:* B.

---

## 10. Group H - Interval DP

All five are filled by increasing length, and all five have a base case that is easy to omit. The differences are what the split means: a multiplication boundary, a first move, a pair of matching ends, or the last balloon to burst.

**36. Pipeline Order** - Choose the parenthesisation of a chain of $n$ matrices with dimensions $p_0 \times p_1, \dots, p_{n-1} \times p_n$ that minimises the total scalar multiplications.
*Constraints:* $n \le 300$, $p_i \le 10^{4}$. *Difficulty:* B.

**37. Row of Coins** - Two players alternately take the leftmost or rightmost coin of a row, each maximising their own total. Report the first player's maximum guaranteed total.
*Constraints:* $n \le 2000$, coin values at most $10^{6}$. *Difficulty:* B.

**38. Mirror Sequence** - Find the length of the longest palindromic subsequence of a string.
*Constraints:* $n \le 2000$, upper-case letters. *Difficulty:* B.

**39. Palindrome Repair** - Find the minimum number of characters that must be inserted anywhere to turn a string into a palindrome.
*Constraints:* $n \le 2000$, lower-case letters. *Difficulty:* B.

**40. Bursting Balloons** - A row of $n$ balloons has values $a_1 \dots a_n$. Bursting balloon $i$ earns $a_{i-1} \cdot a_i \cdot a_{i+1}$, where the neighbours are the nearest balloons still standing, and virtual balloons of value $1$ sit at both ends. Maximise the total earned.
*Constraints:* $n \le 300$, values at most $100$. *Difficulty:* C.

---

## 11. Group I - Digit DP

Each of these is a prefix count with a `tight` flag, and each fails in a different way if leading zeros are handled carelessly. Write the state down before writing the recursion: position, tight, and whatever else the condition needs.

**41. Digit Sum Ledger** - Count the integers in $[0, N]$ whose digits sum to exactly $S$.
*Constraints:* $N \le 10^{18}$, $S \le 162$. *Difficulty:* B.

**42. Adjacent Rule** - Count the integers in $[L, R]$ with no two adjacent digits equal.
*Constraints:* $1 \le L \le R \le 10^{18}$. *Difficulty:* B.

**43. Rising Digits** - Count the integers in $[L, R]$ whose digits never decrease from left to right.
*Constraints:* $1 \le L \le R \le 10^{18}$. *Difficulty:* B.

**44. Seven-Free Sum** - Compute the sum of all integers in $[L, R]$ that do not contain the digit $7$, modulo $10^{9}+7$.
*Constraints:* $1 \le L \le R \le 10^{18}$. *Difficulty:* C.

**45. Exactly k Zeros** - Count the integers in $[L, R]$ whose decimal representation contains exactly $k$ zeros, where leading zeros are not part of the representation.
*Constraints:* $1 \le L \le R \le 10^{18}$, $0 \le k \le 18$. *Difficulty:* C.

---

## 12. Group J - Mixed and harder

These five combine families, or add a constraint that breaks the textbook loop. They are the ones worth returning to a week later: if the idea is still there, it is learned.

**46. Shared Archive at Scale** - Find the length of the longest common subsequence of two strings, under a 64 MB memory limit.
*Constraints:* lengths at most $5000$. *Difficulty:* C.

**47. Manuscript Repair at Scale** - Find the minimum number of single-character insertions, deletions and substitutions turning one string into another, under a 64 MB memory limit.
*Constraints:* lengths at most $5000$. *Difficulty:* C.

**48. One Bad Day** - Given an array of $n$ integers, you may delete at most one element. Find the maximum sum of a non-empty contiguous subarray of what remains.
*Constraints:* $n \le 10^{5}$, $\lvert a_i \rvert \le 10^{9}$. *Difficulty:* B.

**49. Counting Longest Chains** - Count the number of longest strictly increasing subsequences of an array, modulo $10^{9}+7$. Two subsequences that use different index sets count separately even if their values coincide.
*Constraints:* $n \le 2000$, values at most $10^{9}$. *Difficulty:* C.

**50. Minimum Jumps** - A token starts at position $0$ and must reach position $n$. From position $i$ it may jump to $i + a_i$ for any $i$ with $0 < a_i \le n - i$. Find the minimum number of jumps, or print `-1`.
*Constraints:* $n \le 10^{5}$, $a_i \le 10^{5}$. *Difficulty:* B.

---

## 13. Suggested schedule

| Sitting | Problems | Focus |
|---|---|---|
| 1 | 1–5 | factorisation, Euclid, identities |
| 2 | 6–10 | closed forms and linearity |
| 3 | 11–15 | residues, blocks, fast doubling |
| 4 | 16–20 | one table, five questions |
| 5 | 21–25 | grids, monotone vs free movement |
| 6 | 26–30 | patience sorting and its duals |
| 7 | 31–35 | $2^{n}$ states |
| 8 | 36–40 | interval splits |
| 9 | 41–45 | prefix counting with flags |
| 10 | 46–50 | combinations and limits |

Ninety minutes per sitting, five problems, twenty minutes each before moving on. If a problem resists, write down which state you were missing and move on - the notebook entry is worth more than the solved problem.

---

## 14. Grading yourself

| Band | What it means | What to do next |
|---|---|---|
| 4–5 of 5 at target time | the group is learned | move to the next sitting |
| 3 of 5 | the pattern is there, the edges are not | redo the two failures after a day |
| 1–2 of 5 | the invariant was not found | reread the corresponding topic's solved examples |
| 0 of 5 | the group was attempted too early | return after the next sitting and try again |

A wrong solution that runs in the right complexity is a better sign than a right solution that is too slow: the first is an implementation gap, the second is a state-design gap.

---

## Key Takeaways

1. Read the constraints before the story: $10^{12}$ implies $\sqrt{n}$ or factorisation, $10^{18}$ implies digits or logarithm, $n \le 20$ implies bitmasks.
2. "Exactly once" and "one each" are set state; "in order" and "contiguous" are sequence state; "interval" and "substring" are range state.
3. Modular answers need a sentinel that survives an increment, and reduction after every product, not at the end.
4. Loop direction is semantics, not style: descending is 0/1, ascending is unbounded.
5. Closed forms beat tables when a bijection exists - Catalan, derangements, stars and bars.
6. Expectation is additive: split the quantity into indicators before computing anything.
7. Every LIS variant is one binary search choice away from the template; every Dilworth problem is the same array read backwards.
8. Interval DP fills by length; digit DP fills by position with a tight flag; both fail silently when a base case is omitted.
9. Memory limits are part of the constraint list: a $5000^{2}$ `int` table is $100$ MB and will not be accepted.
10. When two techniques both seem to fit, compute both complexities against the bound - the statement is telling you which one it wants.

---

## Common Mistakes & Pitfalls

| Symptom | Likely cause | Fix |
|---|---|---|
| correct but too slow | state chosen from the story instead of the constraint | recompute the state count from the bound |
| runtime error on one large test | 32-bit index or product | `long long`, or reduce before multiplying |
| answer off by one | zero or the empty case double counted | check $n = 0$, $n = 1$, empty set |
| passes samples, fails system tests | duplicate values or ties | test with all-equal input |
| very slow on the last subtask | $O(n^{2})$ where $O(n \log n)$ is expected | look for monotonicity or a Fenwick tree |
| negative results | overflow in a sum or product | sentinel below `LLONG_MAX / 4` |
| memory limit exceeded | full table when two rows suffice | roll the dimension |
| digit DP wrong at round numbers | `tight` not released correctly | test $N = 999$, $N = 1000$ |
| interval DP reads zeros | wrong fill order | fill by increasing length |
| bitmask DP misses cases | state missing the "last visited" fact | add the dimension, not the check |

---

## Practice Problems

| Group | Problems | What it trains |
|---|---|---|
| A | 1–5 | factorisation at scale, Euclid, Diophantine |
| B | 6–10 | bijections, inclusion-exclusion, linearity |
| C | 11–15 | residues, blocks, fast doubling, safe multiply |
| D | 16–20 | one table, five objectives |
| E | 21–25 | monotone grids and synchronised walkers |
| F | 26–30 | patience sorting and Dilworth duality |
| G | 31–35 | $2^{n}$ states and submask enumeration |
| H | 36–40 | interval splits and games |
| I | 41–45 | prefix counting with flags |
| J | 46–50 | combined techniques under tight limits |

Fifty problems, ten sittings. When three consecutive groups fall inside their target times, Chapter 4 is finished - and the next chapter starts from a different place entirely, with graphs that have weights and structures that need querying.

---

## Next Up

Chapter 5 (`CP Level 4`) leaves DP behind for **graph theory intermediate and data structures**: shortest paths in unweighted graphs, disjoint set union, topological sorting, Dijkstra, minimum spanning trees, and the first data structures that answer range queries - sorted sets, stacks, sliding windows, and point-update range-sum trees. The techniques in this chapter reappear there constantly: DSU is a set-state idea, topological order is the same ordering argument as interval DP, and Dijkstra is a DP over a graph where the state is a node.

