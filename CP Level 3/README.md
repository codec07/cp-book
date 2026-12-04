# Chapter 4 - CP Level 3

> **11 topics · ~66,200 words · 115 code blocks · 8,308 lines · ≈ 5.5 hours of reading**

This is the chapter where the two hardest things in contest programming arrive together. The first is **arithmetic that must stay exact** while the numbers grow to $10^{18}$: primes, totients, modular inverses, binomial coefficients, and expectations. The second is **dynamic programming as a way of thinking** rather than a trick for stairs and coins: choosing a state, proving the order, and knowing when the state must gain a dimension.

The chapter is deliberately split three ways. Topics 01–03 build the arithmetic toolkit and never touch a table. Topics 04–09 build DP from "what is a state?" to bitmasks, intervals and digit prefixes. Topics 10–11 are where the two halves become skill: twenty problems solved end to end, then fifty with nothing but a statement and a constraint list.

Every solved problem in Topics 04–11 is written as contest prose - a story, some decoys, one paragraph that matters - with the solution folded behind a disclosure triangle. The constraints are the only hint you get, which is exactly the situation a judge puts you in.

> **Prerequisites:** [Chapter 3 - CP Level 2](../CP%20Level%202/README.md) in full, especially:
>
> - prefix sums and difference arrays as reflexes,
> - binary search on the answer, with both `lo`/`hi` conventions,
> - sorting with custom comparators and coordinate compression,
> - BFS, DFS, flood fill, and the habit of building a graph from a grid,
> - bitwise operators and subset masks from Topic 07 of that chapter.
>
> If binary search on the answer is not yet automatic, go back. Half of the DP problems here are binary search problems in disguise, and the other half need the graph instinct.

---

## What you will be able to do

By the end of Chapter 4:

- [ ] Factorise any $n \le 10^{12}$ in a few thousand operations, and explain why $10^{18}$ needs a different method.
- [ ] Compute $\gcd$, $\operatorname{lcm}$, and extended Euclid's coefficients without looking them up.
- [ ] Compute $\varphi(n)$ by factorisation and by sieve, and use $\sum \varphi$ to count coprime pairs.
- [ ] Raise any base to a $10^{18}$ exponent modulo $m$, including $m = 1$.
- [ ] Invert a number modulo a prime with Fermat, with a table, and with Euclid.
- [ ] Evaluate $\binom{n}{k} \bmod p$ in $O(1)$ after $O(n)$ preprocessing.
- [ ] Count derangements, compositions, lattice paths, and bounded stars-and-bars.
- [ ] Use linearity of expectation to avoid computing a distribution.
- [ ] Write the 0/1, unbounded, counting and reconstruction knapsacks from one table.
- [ ] Count routes on a grid, minimise path costs, and run two walkers in lockstep.
- [ ] Compute LIS in $O(n \log n)$, reconstruct one, and recognise Dilworth problems.
- [ ] Build a $2^{n}$ state from a set, and know when $3^{n}$ is the intended bound.
- [ ] Write interval DP filled by length, and digit DP with a `tight` flag.
- [ ] Read a constraint list and name the intended complexity before writing any code.

---

## Table of contents

| # | Topic | What it gives you | §§ | Lines | ~Time |
|---|---|---|---|---|---|
| 01 | [Math for CP Part 1](Topic%2001%20-%20Math%20for%20CP%20Part%201%20%28Divisibility%2C%20Prime%20Factorization%2C%20GCD%20and%20LCM%2C%20Eulers%20Totient%20Function%29.md) | Divisibility, prime factorisation, GCD/LCM, extended Euclid, totient | 18 | 865 | 41 min |
| 02 | [Math for CP Part 2](Topic%2002%20-%20Math%20for%20CP%20Part%202%20%28Modular%20Arithmetic%2C%20Modular%20Exponentiation%2C%20Modular%20Inverse%2C%20Modular%20Inverse%20with%20Exponentiation%2C%20Modular%20Inverse%20with%20Euclidean%20Division%29.md) | Modular arithmetic, binary exponentiation, four ways to invert | 17 | 734 | 34 min |
| 03 | [Math for CP Part 3](Topic%2003%20-%20Math%20for%20CP%20Part%203%20%28Combinatorics%2C%20Binomial%20Coefficients%2C%20Derangements%2C%20Stars%20and%20Bars%2C%20Expected%20Value%2C%20Linearity%20of%20Expectation%2C%20Expected%20Products%29.md) | Binomials, derangements, stars and bars, expectation and its linearity | 17 | 730 | 31 min |
| 04 | [Dynamic Programming Part 1](Topic%2004%20-%20Dynamic%20Programming%20-%20Part%201%20%28Introduction%20to%20Dynamic%20Programming%29.md) | What a state is, order and dependencies, memo vs tabulation | 16 | 723 | 29 min |
| 05 | [Dynamic Programming Part 2](Topic%2005%20-%20Dynamic%20Programming%20-%20Part%202%20%28Knapsack%20DP%29.md) | 0/1, unbounded, counting, bounded by binary splitting, reconstruction | 16 | 609 | 26 min |
| 06 | [Dynamic Programming Part 3](Topic%2006%20-%20Dynamic%20Programming%20-%20Part%203%20%28Paths%20on%20Grids%29.md) | Obstacles, costs, triangles, two walkers, one-bit extra state | 16 | 676 | 27 min |
| 07 | [Dynamic Programming Part 4](Topic%2007%20-%20Dynamic%20Programming%20-%20Part%204%20%28Longest%20Increasing%20Subsequence%29.md) | $O(n^{2})$, patience sorting, reconstruction, Dilworth duality | 16 | 631 | 26 min |
| 08 | [Dynamic Programming Part 5](Topic%2008%20-%20Dynamic%20Programming%20-%20Part%205%20%28Bitmask%20DP%29.md) | Set states, TSP, assignment, submask enumeration, SOS DP | 16 | 708 | 28 min |
| 09 | [Dynamic Programming Part 6](Topic%2009%20-%20Dynamic%20Programming%20-%20Part%206%20%28Range%20DP%20and%20Digit%20DP%29.md) | Interval DP by length, digit DP with tight and started flags | 16 | 652 | 26 min |
| 10 | [Level 3 Solved Problem Set](Topic%2010%20-%20Level%203%20Solved%20Problem%20Set.md) | 20 problems solved end to end, each with its trap | 20 | 1,599 | 43 min |
| 11 | [Level 3 Unsolved Problem Set](Topic%2011%20-%20Level%203%20Unsolved%20Problem%20Set.md) | 50 problems with constraints, grouped by family, with a grading rubric | 14 | 381 | 21 min |

**Totals:** 11 topics · 182 sections · 8,308 lines · 66,227 words · 115 `cpp` blocks · **65 complete programs compiled and run against the output shown** · 65 collapsible solutions.

Of the solved problems, **45** are worked examples inside Topics 01–09 (five per topic) and **20** are in Topic 10; the ninety-eight unsolved problems are five to six per topic plus the fifty in Topic 11.

---

## Dependency graph

The two halves of the chapter are independent until the problem sets, which draw on both.

```
01 Divisibility / Primes / GCD-LCM / Totient
 └─→ 02 Modular Arithmetic / Exponentiation / Inverses
      └─→ 03 Combinatorics / Expectation
           │
           │        04 Introduction to DP
           │         └─→ 05 Knapsack
           │              └─→ 06 Paths on Grids
           │                   └─→ 07 LIS
           │                        └─→ 08 Bitmask DP
           │                             └─→ 09 Range DP & Digit DP
           │                                  │
           └──────────────┬───────────────────┘
                          │
                          ├─→ 10 Level 3 Solved Set (20)
                          └─→ 11 Level 3 Unsolved Set (50)
```

**If you are short on time**, the highest-leverage four are **02 (modular arithmetic)**, **03 (combinatorics)**, **08 (bitmask DP)** and **10 (the problem set)**. Topic 02 is used in almost every later problem that prints an answer modulo something; Topic 08 is the first place where the constraint, not the story, tells you the state; Topic 10 is where the chapter's two halves finally meet.

Topics 10 and 11 are not new material - they are where the material becomes skill. Arriving at Chapter 5 without attempting the fifty is the most common way to arrive at Level 4 unprepared.

---

## Three ways to read this chapter

### Sprint - 5 days

| Day | Topics | Focus |
|---|---|---|
| 1 | 01, 02 | Factorisation, Euclid, modpow, inverses - write all four from memory |
| 2 | 03, 04 | Counting formulas, then the DP state discipline |
| 3 | 05, 06, 07 | The three table families that appear most often |
| 4 | 08, 09 | Bitmasks and intervals; both are pattern-recognition |
| 5 | 10, then start 11 | Twenty solved problems, then the first group of unsolved |

### Standard - 3 weeks

One topic per weekday, one solved problem from Topic 10 per evening, and one group of five unsolved problems at the weekend. Ten weekends gets you through Topic 11 with time to re-solve failures.

### Reference

Every file opens with a `Prerequisites` block and closes with `Key Takeaways` → `Common Mistakes & Pitfalls` → `Practice Problems` → `Next Up`. When a later chapter uses a formula you have forgotten, read that file's `Common Mistakes` table first - it is the compressed form of the topic.

---

## Self-check before Chapter 5

If you can answer all twelve without looking, you are ready.

1. Why does trial division stop at $\sqrt{n}$, and what changes when $n = 10^{18}$?
2. Why is $\sum_{i=1}^{n} \varphi(i)$ one more than the number of coprime pairs $a < b \le n$?
3. When is Fermat's little theorem valid for computing an inverse, and what do you do when it is not?
4. Why must a modular exponentiation accumulator start at `1 % m` rather than `1`?
5. What does the factor $p_l p_{k+1} p_{r+1}$ in matrix-chain DP represent, and why that index?
6. State the derangement recurrence and both base cases, and explain the case split.
7. Why is expectation additive even when the variables are dependent?
8. In 0/1 knapsack, why does the capacity loop run downwards, and what does upwards compute instead?
9. Why is "state = current cell" enough for a monotone grid but not for two simultaneous walkers?
10. What exactly is `tails[k]` in patience sorting, and why is `tails` not a subsequence?
11. What does `popcount(mask)` replace in the assignment DP, and why is that valid?
12. Why does digit DP need a `started` flag for "no two adjacent digits equal" but not for "digit sum"?

---

## What this chapter deliberately leaves out

Scope discipline matters as much as coverage. These belong to later chapters and are only *teased* here:

| Deferred topic | Where it lives |
|---|---|
| BFS shortest paths, DSU, topological sort, Dijkstra, MST | Chapter 5, *Graph Theory Intermediate* |
| Sorted sets, stacks, sliding window, point-update range sum | Chapter 5, *Data Structures Intermediate* |
| Tree DP, Euler tour technique, LCA | Chapter 6, *Basic Trees* |
| Hashing, hash maps, meet in the middle, unimodal optimisation | Chapter 6 |
| Segment trees, sparse tables, sweep line, sqrt decomposition | Chapter 7, *Range Queries* |
| Heavy-light, centroid decomposition, virtual trees | Chapter 7, *Advanced Trees* |

This chapter gives you the arithmetic and the state-design instinct. Those chapters give you the structures that make both fast enough.

---

## Conventions in this chapter

- C++17, contest style: `#include <bits/stdc++.h>`, `using namespace std;`, fast I/O.
- Every complete program was compiled with `g++ -std=c++17 -O2` and run against the input shown; the output shown is the output it produced. Where a compiler-specific feature would differ (for example `__int128` on 32-bit builds), the text says so.
- `$...$` is inline maths, `$$...$$` is display maths - both render on GitHub.
- Solved problems are written as contest prose with the solution behind `<details>`; the constraints are the only hint.
- Each file closes with `Key Takeaways` → `Common Mistakes & Pitfalls` → `Practice Problems` → `Next Up`.
- Topic 10 is the heaviest file in the chapter and is best read in three sittings of seven problems.

---

## Where to go next

→ [Chapter 5 - CP Level 4](../README.md#chapter-map), starting with **graph theory intermediate**.

Chapter 5 turns the DP ordering argument into graph algorithms: BFS for unweighted shortest paths, disjoint set union for incremental connectivity, topological order as a DP order, Dijkstra for non-negative weights, and minimum spanning trees. It then adds the first structures that answer range queries with updates.

Before starting it, hit the target in [Topic 11](Topic%2011%20-%20Level%203%20Unsolved%20Problem%20Set.md): **attempt all fifty, solve thirty without an editorial, and re-solve every failure from scratch a day later.** Below that, the gap is recognition - and Chapter 5 will expose it quickly.
