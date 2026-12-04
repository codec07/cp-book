# Topic 08 — Dynamic Programming Part 5: Bitmask DP

Every DP so far had a small state: a position, a cell, an index, a last element. Bitmask DP is what happens when the state is a *set* - which people have already been served, which cities have already been visited, which tasks are already done. A set of up to about twenty things fits in one machine word, and suddenly the exponential search becomes a table.

The signature is unmistakable once you have seen it: a constraint of the form $n \le 20$, and a statement that says "each" and "exactly once". A Hamiltonian path, an assignment of workers to jobs, a partition into groups, a subset-sum over all masks - all of them live here.

The price is honest: $2^{n} n$ states means about $20$ million for $n = 20$, and each state costs a loop over $n$ candidates. That is why the bound is twenty and not fifty.

> **Prerequisites:** Topic 04 (state design), Topic 06 (grid DP as a warm-up in "state explosion"), Chapter 1's bitwise operators.
>
> **You will be able to:** read a set-valued state off a statement; write the assignment DP, the travelling-salesman DP, and the counting version; enumerate submasks in $O(3^{n})$; run a sum-over-subsets (SOS) DP; and judge when $2^{n}$ is too large and something else is needed.

---

## 1. When the state is a set

Compare three problems that look different and are the same:

- *Assign $n$ workers to $n$ jobs, one each, minimising total cost.* The state must say which jobs are taken.
- *Visit $n$ cities exactly once and return to the start, minimising distance.* The state must say which cities are visited.
- *Split $n$ people into the fewest buses, where some pairs refuse to travel together.* The state must say which people are placed.

In each case the future depends on the *set* already handled, not on a position. If $n \le 20$, that set is an integer:

$$mask = \sum_{i \in S} 2^{i}, \qquad S \subseteq \{0, \dots, n-1\}.$$

Storing it as an integer gives an array index, so the DP table is a plain C++ array of size $2^{n}$. That is the whole idea: **exponential state space, but each state computed once**.

When $n > 25$, the approach is dead regardless of how clever the transitions are. Contest setters know this, so the bound in the statement is the signal. When you see $n \le 20$ together with a "one each" or "exactly once" condition, look for a bitmask DP before anything else.

---

## 2. The bitmask vocabulary

Five operations carry almost all bitmask code. Learn them as reflexes:

| Operation | Code | Meaning |
|---|---|---|
| Test bit $i$ | `mask >> i & 1` or `mask & (1 << i)` | is $i$ in the set |
| Add $i$ (when absent) | `mask + (1 << i)` | union with $\{i\}$ |
| Remove $i$ | `mask & ~(1 << i)` or `mask ^ (1 << i)` | set difference when $i$ is present |
| Lowest set bit | `mask & -mask` | the smallest element, as a power of two |
| Its index | `__builtin_ctz(mask)` | position of that bit |
| Size | `__builtin_popcount(mask)` | the number of elements |

Two hazards deserve a paragraph each.

**Precedence.** `mask & 1 << i` parses as `mask & (1 << i)` because `<<` binds tighter than `&` - but `mask & 1 << i == 0` parses as `mask & (1 << (i == 0))`, which is not what anyone means. Parenthesise every shift.

**Width.** `1 << n` overflows a 32-bit signed integer at $n = 31$, and 20 is already the practical ceiling for DP. If you find yourself with $n$ near $30$, the problem is not a bitmask DP problem. For literal masks of up to 64 bits, use `1LL << i` and `unsigned long long`.

A third, subtler hazard: `mask ^ (1 << i)` removes bit $i$ only if it is present. When the bit is absent it *adds* it, which is exactly the kind of silent inversion that makes a DP table look plausible and wrong. Use `mask & ~(1 << i)` when removal is unconditional.

---

## 3. Solved Problem 1 — The Job Board

> **Statement.** A staffing agency has $n$ workers and $n$ jobs. Assigning worker $i$ to job $j$ costs $c_{ij}$. Every worker takes exactly one job and every job is taken by exactly one worker. Find the minimum total cost. Here $n \le 20$ and each $c_{ij} \le 10^{6}$.

<details>
<summary>Solution</summary>

### Why this approach

Process the workers in order $0, 1, \dots, n-1$. After $k$ workers are placed, only two facts matter: which jobs are taken, and that $k$ of them are. The second is implied by the first, because $k = \text{popcount}(mask)$.

So the state is a single mask:

$$dp[mask] = \text{minimum cost of assigning workers } 0 \dots \text{popcount}(mask)-1 \text{ to the jobs in } mask .$$

The next worker to place is $k = \text{popcount}(mask)$, and the transition tries every job $j$ not in the mask:

$$dp[mask \mid 2^{j}] = \min\big(dp[mask \mid 2^{j}],\; dp[mask] + c_{k j}\big).$$

There are $2^{n}$ masks and $n$ candidates each: $n 2^{n}$ transitions, about twenty million at $n = 20$.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;

    vector<vector<int>> cost(n, vector<int>(n));
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < n; ++j) cin >> cost[i][j];

    const int INF = 1000000000;
    int full = 1 << n;

    vector<int> dp(full, INF);
    dp[0] = 0;

    for (int mask = 0; mask < full; ++mask) {
        if (dp[mask] == INF) continue;
        int worker = __builtin_popcount(mask);
        if (worker == n) continue;

        for (int job = 0; job < n; ++job)
            if (!(mask >> job & 1)) {
                int nxt = mask | (1 << job);
                dp[nxt] = min(dp[nxt], dp[mask] + cost[worker][job]);
            }
    }

    cout << dp[full - 1] << '\n';
    return 0;
}
```

**Input**

```text
3
9 2 7
6 4 3
5 8 1
```

**Output**

```text
9
```

The cheapest assignment is worker $0 \to$ job $1$ (cost $2$), worker $1 \to$ job $2$ (cost $3$), worker $2 \to$ job $0$ (cost $5$), total $9$. The greedy of "each worker takes the cheapest remaining job" gives $2 + 3 + 8 = 13$ here, which is why this is a DP and not a greedy.

**Complexity.** $O(n 2^{n})$ time, $O(2^{n})$ memory - about $4$ MB at $n = 20$.

### The trap

The `worker = popcount(mask)` line. It is what makes one dimension serve for both "how many are placed" and "which ones", and it is only valid because workers are placed in a fixed order. If the statement allows workers to be placed in any order, this DP silently misses assignments - you would need to think about whether the order-independence is genuine (here it is: any assignment has exactly one canonical order of placement).

The second trap is the reachability check. `if (dp[mask] == INF) continue;` is not an optimisation; without it, an unreachable mask with `INF` propagates `INF + cost` into the table, and since `INF + cost > INF`, `min` leaves the destination at `INF` - seemingly harmless, but with `long long` and a bigger `INF` it overflows to negative and the minimum becomes garbage.

</details>

---

## 4. Iterating masks and submasks

Two loops appear so often that they deserve names.

**All masks in increasing order.** Because adding a bit always increases the integer, `for (int mask = 0; mask < (1 << n); ++mask)` is a valid topological order for any DP whose transitions only *add* elements. That is why the assignment DP above needs no sorting.

**All submasks of a mask.** The standard idiom is

```cpp
for (int sub = mask; sub; sub = (sub - 1) & mask) {
    // sub runs through every non-empty subset of mask, descending
}
```

`sub - 1` borrows through the low bits and `& mask` re-restricts the result to subsets of `mask`; the sequence visits every subset exactly once, in decreasing integer order, and stops at zero. Including the empty set costs one extra iteration: start at `mask` after handling `0` explicitly, or use `for (int sub = mask; ; sub = (sub - 1) & mask) { ... if (sub == 0) break; }`.

Across all masks, the total number of (mask, submask) pairs is

$$\sum_{mask} 2^{\text{popcount}(mask)} = \sum_{k} \binom{n}{k} 2^{k} = 3^{n}.$$

So an algorithm that enumerates all submasks of every mask is $O(3^{n})$: fine at $n = 15$ ($14$ million), marginal at $n = 17$ ($129$ million), dead at $n = 20$ ($3.5$ billion). Recognising $3^{n}$ in the constraint ($n \le 15$ rather than $n \le 20$) is part of reading the problem.

---

## 5. Solved Problem 2 — The Delivery Loop

> **Statement.** A courier must visit $n$ depots, starting and ending at depot $0$, and visit every depot exactly once. The travel time from depot $i$ to depot $j$ is $d_{ij}$, not necessarily symmetric. Find the minimum total time of such a tour. Here $n \le 18$ and each travel time is at most $10^{6}$.

<details>
<summary>Solution</summary>

### Why this approach

The set of visited depots is not enough: the cost of continuing depends on where the courier currently is. So the state needs both:

$$dp[mask][last] = \text{minimum time to start at } 0,\ \text{visit exactly } mask,\ \text{and finish at } last .$$

Transition: from $(mask, last)$, move to any $v \notin mask$:

$$dp[mask \mid 2^{v}][v] = \min\big(dp[\ldots][v],\; dp[mask][last] + d_{last,v}\big).$$

Initialise $dp[1][0] = 0$ and everything else to infinity; the answer is

$$\min_{last \ne 0} \big(dp[2^{n}-1][last] + d_{last,0}\big).$$

State count is $2^{n} n$; at $n = 18$ that is $4.7$ million `int`s, about $19$ MB.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;

    vector<vector<int>> d(n, vector<int>(n));
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < n; ++j) cin >> d[i][j];

    const int INF = 1000000000;
    int full = 1 << n;

    vector<vector<int>> dp(full, vector<int>(n, INF));
    dp[1][0] = 0;

    for (int mask = 0; mask < full; ++mask) {
        if (!(mask & 1)) continue;                  // tours always contain depot 0
        for (int last = 0; last < n; ++last) {
            if (dp[mask][last] == INF) continue;
            for (int v = 0; v < n; ++v) {
                if (mask >> v & 1) continue;
                int nxt = mask | (1 << v);
                dp[nxt][v] = min(dp[nxt][v], dp[mask][last] + d[last][v]);
            }
        }
    }

    int best = INF;
    for (int last = 1; last < n; ++last)
        if (dp[full - 1][last] != INF)
            best = min(best, dp[full - 1][last] + d[last][0]);

    cout << best << '\n';
    return 0;
}
```

**Input**

```text
4
0 10 15 20
10 0 35 25
15 35 0 30
20 25 30 0
```

**Output**

```text
80
```

Both $0 \to 1 \to 3 \to 2 \to 0$ and $0 \to 2 \to 3 \to 1 \to 0$ cost $80$.

**Complexity.** $O(2^{n} n^{2})$ time, $O(2^{n} n)$ memory.

### The trap

The `if (!(mask & 1)) continue;` filter. It is not just an optimisation: without it, masks that exclude depot $0$ are still scanned, and although their entries stay `INF`, the loop wastes time and - more importantly - invites the bug of initialising `dp[0][0] = 0`, which allows a tour to start at depot $0$ *without* registering it as visited and then "visit" it again at the end. That variant produces a tour of $n+1$ edges and a cost that is too low.

The second trap is the closing edge. Answering with `dp[full-1][0]` is meaningless, because the mask `full-1` includes depot $0$ and `last = 0` would mean the tour ended where it started without travelling. The loop over `last` plus `d[last][0]` is the correct closing.

</details>

---

## 6. Counting instead of minimising

Swap `min` for `+` and the same table counts objects instead of optimising them. The counting version is often the harder problem, because it removes the pruning that `min` provides: every state is reachable in principle, so the table must be exact everywhere.

Two rules keep counting DPs honest:

- **One canonical order.** Each object must be generated exactly once. For paths, the canonical description is "the sequence of vertices", which the mask-plus-last state represents uniquely.
- **Reduce on every addition.** With counts modulo $10^{9}+7$, accumulate in `long long` and take the modulus after each sum; leaving residues un-reduced across a loop of $n$ additions still fits in `long long`, but mixing reduced and unreduced values is where overflow creeps in.

The next problem is the direct counting analogue of §5.

---

## 7. Solved Problem 3 — The Relay Race

> **Statement.** A relay course has $n$ checkpoints. Runners may travel only along the $m$ directed tracks given. A route starts at checkpoint $1$, ends at checkpoint $n$, and visits every checkpoint exactly once. Count the routes, modulo $10^{9}+7$. Here $n \le 18$ and $m \le n(n-1)$.

<details>
<summary>Solution</summary>

### Why this approach

Same state as the travelling salesman - `dp[mask][last]` - but the value is a count:

$$dp[mask][last] = \text{number of routes from } 1 \text{ that visit exactly } mask \text{ and end at } last .$$

Transition along each outgoing edge: if $last \to v$ exists and $v \notin mask$, then `dp[mask | (1<<v)][v] += dp[mask][last]`. The answer is `dp[full-1][n-1]`, because a route that visits everything and ends at $n$ is exactly what is asked for.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007LL;

int main() {
    int n, m;
    cin >> n >> m;

    vector<vector<char>> edge(n, vector<char>(n, 0));
    for (int i = 0; i < m; ++i) {
        int u, v;
        cin >> u >> v;
        --u; --v;
        edge[u][v] = 1;
    }

    int full = 1 << n;
    vector<vector<long long>> dp(full, vector<long long>(n, 0));
    dp[1][0] = 1;

    for (int mask = 0; mask < full; ++mask) {
        if (!(mask & 1)) continue;
        for (int last = 0; last < n; ++last) {
            if (dp[mask][last] == 0) continue;
            for (int v = 0; v < n; ++v) {
                if (!edge[last][v]) continue;
                if (mask >> v & 1) continue;
                int nxt = mask | (1 << v);
                dp[nxt][v] = (dp[nxt][v] + dp[mask][last]) % MOD;
            }
        }
    }

    cout << dp[full - 1][n - 1] << '\n';
    return 0;
}
```

**Input**

```text
4 6
1 2
1 3
2 3
2 4
3 2
3 4
```

**Output**

```text
2
```

The two routes are $1 \to 2 \to 3 \to 4$ and $1 \to 3 \to 2 \to 4$. Note that $1 \to 3 \to 4$ is not counted: it leaves checkpoint $2$ unvisited.

**Complexity.** $O(2^{n} n^{2})$ time, $O(2^{n} n)$ memory.

### The trap

Starting the DP with `dp[0][0] = 1` instead of `dp[1][0] = 1`. Then the mask never registers checkpoint $1$ as visited, and routes are allowed to "visit" it again - or, with the `mask & 1` filter, the DP simply never runs.

The second trap is using `int` for the count. The number of Hamiltonian paths can exceed $2^{31}$ long before the modulus matters ($18! \approx 6.4 \times 10^{15}$ paths in the complete graph), so the accumulator must be 64-bit even though each stored value is reduced.

</details>

---

## 8. Minimum cover by valid groups

A different flavour of bitmask DP partitions the set rather than ordering it: choose a first group, then solve the rest. If `valid[mask]` says whether a subset forms a legal group, then

$$dp[mask] = \min_{\substack{s \subseteq mask \\ valid[s]}} \big(1 + dp[mask \setminus s]\big),$$

with $dp[0] = 0$. Every partition is generated once, because the group containing the lowest set bit of `mask` is unique and the recurrence strips it in one step.

Cost: $O(3^{n})$ for the submask enumeration, plus $O(2^{n} n)$ to precompute validity. At $n = 15$ that is $14$ million - the reason such problems have tighter bounds than assignment problems.

The same recurrence with `min` replaced by `+` counts partitions; with `valid` replaced by a weight it optimises.

---

## 9. Solved Problem 4 — The Bus Fleet

> **Statement.** A school has $n$ pupils and $m$ pairs who refuse to sit on the same bus. Each bus may carry any set of pupils containing no refusing pair, and the fleet must carry everyone. What is the smallest number of buses needed? Here $n \le 15$.

<details>
<summary>Solution</summary>

### Why this approach

A legal bus is an **independent set** of the conflict graph. So precompute `ok[mask]`: true when the set contains no conflicting pair. Then the partition DP of §8 gives the minimum number of legal subsets covering everything.

Precomputing `ok` in $O(2^{n} n)$ uses the recurrence "a set is independent iff it is independent without its lowest element, and that element has no conflict with the rest":

```cpp
int low = mask & -mask;
int v = __builtin_ctz(mask);
ok[mask] = ok[mask ^ low] && ((conflict[v] & (mask ^ low)) == 0);
```

Then the main DP enumerates submasks. With $n \le 15$ the worst case is $3^{15} \approx 14.3$ million submask visits, which is fast.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;

    vector<int> conflict(n, 0);
    for (int i = 0; i < m; ++i) {
        int u, v;
        cin >> u >> v;
        --u; --v;
        conflict[u] |= 1 << v;
        conflict[v] |= 1 << u;
    }

    int full = 1 << n;
    vector<char> ok(full, 0);
    ok[0] = 1;
    for (int mask = 1; mask < full; ++mask) {
        int low = mask & -mask;
        int v = __builtin_ctz(mask);
        ok[mask] = ok[mask ^ low] && ((conflict[v] & (mask ^ low)) == 0);
    }

    const int INF = 1000000000;
    vector<int> dp(full, INF);
    dp[0] = 0;

    for (int mask = 1; mask < full; ++mask)
        for (int sub = mask; sub; sub = (sub - 1) & mask)
            if (ok[sub] && dp[mask ^ sub] + 1 < dp[mask])
                dp[mask] = dp[mask ^ sub] + 1;

    cout << dp[full - 1] << '\n';
    return 0;
}
```

**Input**

```text
5 5
1 2
2 3
3 4
4 5
5 1
```

**Output**

```text
3
```

The conflicts form a five-cycle, whose independence number is $2$, so at least $\lceil 5/2 \rceil = 3$ buses are needed; three suffice, for example $\{1, 3\}$, $\{2, 4\}$, $\{5\}$.

**Complexity.** $O(3^{n})$ time, $O(2^{n})$ memory.

### The trap

The `ok` recurrence is only valid for the *lowest* element: the test `conflict[v] & (mask ^ low)` checks whether the newly added element conflicts with anything already present, and `ok[mask ^ low]` guarantees the rest is independent. Testing an arbitrary element instead of the lowest still works logically, but only if you remove that same element - mixing them is the bug.

The second trap is `sub = 0`. Starting the submask loop at `mask` and stopping when `sub` becomes `0` excludes the empty group, which is what you want; a loop that includes `0` recurses on `dp[mask]` itself and either loops forever or silently keeps the current value.

</details>

---

## 10. Sum over subsets: SOS DP

A very common sub-problem: given an array $a$ indexed by masks, compute for every mask

$$f[mask] = \sum_{sub \subseteq mask} a[sub].$$

Doing it with the submask loop of §4 costs $O(3^{n})$. The **SOS** (sum over subsets) DP does it in $O(n 2^{n})$ by adding one *bit* at a time:

```cpp
vector<long long> f(a.begin(), a.end());      // f starts as a
for (int b = 0; b < n; ++b)
    for (int mask = 0; mask < (1 << n); ++mask)
        if (mask >> b & 1)
            f[mask] += f[mask ^ (1 << b)];
```

After processing bit $b$, `f[mask]` is the sum of `a[sub]` over all submasks that may differ from `mask` only in bits $0..b$. After all $n$ bits, that is every submask. Each of the $n$ passes touches $2^{n}$ entries, hence $n 2^{n}$.

The same loop shape computes:

- **sum over supersets** - flip the condition: process masks that *lack* bit $b$ and add `f[mask | (1<<b)]`;
- **count of subsets with a property** - replace `+` with the property's own merge (for maximum: `max`, for counts: conditional add);
- **subset convolution** - the advanced version, $O(n^{2} 2^{n})$, used when the answer must combine two disjoint subsets.

The key insight is that subset summation is a *product* over bits, and each bit can be handled independently. That is the same reason the fast Walsh-Hadamard transform works, and the reason SOS DP is sometimes called "the zeta transform on the subset lattice".

---

## 11. Solved Problem 5 — The Subset Ledger

> **Statement.** A warehouse records $2^{n}$ ledger entries, one per subset of $n$ item types; entry $mask$ is the weight stored for that exact subset. For reporting, the auditor needs, for every subset, the total weight of that subset together with all of its subsets. Here $n \le 20$ and every entry is at most $10^{6}$; print the $2^{n}$ totals in increasing order of mask.

<details>
<summary>Solution</summary>

### Why this approach

This is exactly $f[mask] = \sum_{sub \subseteq mask} a[sub]$, so SOS DP applies directly: $n$ passes over the table, each adding one bit's contribution. Total work is $20 \cdot 2^{20} \approx 2 \times 10^{7}$ additions - a fraction of a second.

The alternative - enumerating submasks of each mask - is $3^{20} \approx 3.5 \times 10^{9}$, which would time out by two orders of magnitude.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;

    int full = 1 << n;
    vector<long long> f(full);
    for (int mask = 0; mask < full; ++mask) cin >> f[mask];

    for (int b = 0; b < n; ++b)
        for (int mask = 0; mask < full; ++mask)
            if (mask >> b & 1)
                f[mask] += f[mask ^ (1 << b)];

    for (int mask = 0; mask < full; ++mask)
        cout << f[mask] << (mask + 1 == full ? '\n' : ' ');
    return 0;
}
```

**Input**

```text
3
1 2 3 4 5 6 7 8
```

**Output**

```text
1 3 4 10 6 14 16 36
```

Check the last entry: mask $111$ contains subsets $000, 001, 010, 011, 100, 101, 110, 111$, and their weights $1+2+3+4+5+6+7+8 = 36$.

**Complexity.** $O(n 2^{n})$ time, $O(2^{n})$ memory.

### The trap

Loop order. The bit loop must be **outer** and the mask loop **inner**. Reversing them means each mask accumulates contributions from several bits in one pass, but later masks then read partially updated values from earlier bits, and the result double-counts subsets. The invariant in §10 - "after pass $b$, entries may differ only in bits $0..b$" - is precisely what the outer bit loop enforces.

The second trap is overflow. Sums reach $2^{20} \cdot 10^{6} \approx 10^{12}$, which does not fit in `int`; the table must be `long long` (about $8$ MB at $n = 20$, still fine).

</details>

---

## 12. Memory, constants, and rolling layers

Bitmask DP dies by memory before it dies by time. At $n = 20$:

| Table | Size | Verdict |
|---|---|---|
| `int dp[1<<n]` | $4$ MB | fine |
| `long long dp[1<<n]` | $8$ MB | fine |
| `int dp[1<<n][n]` | $80$ MB | usually too much |
| `long long dp[1<<n][n]` | $160$ MB | no |
| `unsigned char dp[1<<n]` | $1$ MB | fine, when values are small |

Three techniques buy headroom:

- **Flat arrays.** `vector<vector<int>>` adds a pointer indirection per state and often 2x memory from allocator overhead. Use `vector<int> dp(full * n)` with index `mask * n + last`, or a `static int dp[1<<18][18]` when the bound is known.
- **Narrow types.** For "minimum number of groups" the value never exceeds $n$, so `unsigned char` suffices; for reachability, a `bitset` or `char` flag suffices.
- **Answer-only states.** If the final answer does not need `last`, and the transition can be arranged so that the last element is recoverable from the mask, the `n` dimension disappears - that is why the assignment DP of §3 is one-dimensional while TSP is not.

There is no general rolling trick for the mask dimension: masks are not ordered in a way that lets you discard layers, because all $2^{n}$ of them are alive at once. The one exception is processing by popcount, where only layers $k$ and $k+1$ are needed - occasionally useful, rarely worth the trouble.

Timing constants also matter: `__builtin_popcount` compiles to a single instruction, but a hand-written loop over bits costs $n$ operations and can triple the runtime of an $O(n 2^{n})$ DP.

---

## 13. Beyond $2^{n}$: meet in the middle and profile DP

When the statement gives $n \le 40$ rather than $n \le 20$, bitmask DP is not the answer, but its ideas still are.

**Meet in the middle.** Split the elements into two halves of about $n/2$. Enumerate all $2^{n/2}$ subsets of each half, then combine: for a subset-sum target, sort the second half's sums and binary search the complement. Cost $O(2^{n/2} \log 2^{n/2})$ instead of $2^{n}$ - the difference between $10^{6}$ and $10^{12}$ at $n = 40$. The catch is that it answers *existence or count of a total*, not a state-by-state DP.

**Profile DP** (also called broken-profile or plug DP). For a grid with one dimension up to $10^{2}$ and the other up to $10$, the state is "which cells in the last few columns are occupied", a mask of width at most $10$. That is bitmask DP where the mask lives on a frontier that sweeps the grid, not on a fixed set of items. Recognising it: small width, huge length, and a tiling or covering condition.

**Bitset subset-sum.** For $n$ items and a target up to $10^{5}$, `bitset` gives $O(n \cdot W / 64)$: `bs |= bs << w`. This is not bitmask DP over subsets at all, but it solves the same subset-sum story and is far faster when the target is the smaller parameter.

The general lesson: the exponential is in the parameter you *have* to remember, so shrink that parameter - by splitting it, by sweeping it, or by replacing it with a numeric bound.

---

## 14. Complexity at a glance

| Problem | State | Transition | Total |
|---|---|---|---|
| Assignment | $2^{n}$ | $n$ | $O(n 2^{n})$ |
| Travelling salesman | $2^{n} n$ | $n$ | $O(n^{2} 2^{n})$ |
| Count Hamiltonian paths | $2^{n} n$ | $n$ | $O(n^{2} 2^{n})$ |
| Partition into legal groups | $2^{n}$ | all submasks | $O(3^{n})$ |
| Sum over subsets | $2^{n}$ | $1$, $n$ passes | $O(n 2^{n})$ |
| Subset-sum, target $W$ | - | shift | $O(n W / 64)$ |
| Subset-sum, $n \le 40$ | - | halves | $O(2^{n/2} \log)$ |

Practical ceilings with a two-second limit: $n \le 20$ for the first two rows, $n \le 16$ for $3^{n}$, $n \le 22$ for SOS if memory allows, $n \le 40$ for meet in the middle.

---

## 15. Unsolved problems

Five problems. The first three are the core patterns with different stories; the fourth pushes $3^{n}$; the fifth pushes $n 2^{n}$.

### 15.1 The Exam Seating

> An exam hall has $n$ students and $n$ desks. Assigning student $i$ to desk $j$ produces a noise level $c_{ij}$. Each student must take exactly one desk and each desk must hold exactly one student. Minimise the total noise. Here $n \le 20$ and $c_{ij} \le 10^{9}$.

### 15.2 The Night Round

> A night bus must leave the depot, visit $n$ stops exactly once each, and return to the depot. Travel times $t_{ij}$ are given and are not symmetric. Find the minimum total travel time. Here $n \le 16$ and $t_{ij} \le 10^{6}$.

### 15.3 The Grand Tour

> A directed map has $n$ junctions and $m$ one-way roads. A tour starts at junction $1$, ends at junction $n$, and passes through every junction exactly once. Count the tours modulo $10^{9}+7$. Here $n \le 18$ and $m \le n(n-1)$.

### 15.4 The Inspection Teams

> A factory has $n$ workers and a list of pairs who cannot inspect together. Split the workers into the fewest teams such that no team contains a forbidden pair. Report the number of teams. Here $n \le 16$.

### 15.5 The Subset Ledger, Extended

> A ledger has $2^{n}$ entries indexed by subsets of $n$ item types, with weights between $0$ and $10^{6}$. For every subset $mask$, report how many of its subsets have total weight at most $K$. Here $n \le 20$ and $K \le 10^{9}$.

Problem 15.5 needs a merge rule other than plain addition: for each mask you need a *distribution* of subset sums, which does not fit in one number. The trick is that the answer for a superset can be built from the answers for its subsets only if you keep more than a count - think about whether you need the count of sums, a sorted list, or a different parameterisation before writing code.

---

## Key Takeaways

1. Bitmask DP is the tool for "each element exactly once" with $n \le 20$; the set of handled elements becomes an array index.
2. `popcount(mask)` often supplies a second dimension for free - that is why the assignment DP needs only one dimension.
3. TSP is the canonical $2^{n} n$ state: the mask says what is visited, `last` says where you are.
4. Counting variants keep the same state and replace `min` with `+`; they are usually harder because no pruning hides an error.
5. The submask idiom `for (sub = mask; sub; sub = (sub-1) & mask)` enumerates subsets in decreasing order and costs $3^{n}$ across all masks.
6. Partition DP strips the group containing the lowest set bit, which is what makes each partition counted exactly once.
7. SOS DP replaces $3^{n}$ by $n 2^{n}$ for subset sums; the bit loop must be outside the mask loop.
8. Memory, not time, is the usual killer: $2^{n} n$ `long long` is $160$ MB at $n = 20$.
9. At $n = 40$ the answer is meet in the middle, not a bigger table.
10. `1 << n` is only safe while $n < 31$; parenthesise every shift, and use `mask & ~(1 << i)` to clear a bit.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| answer off by one path | `dp[0][0]` used as start | start from `dp[1][0]` |
| tours that skip the start | masks without bit $0$ scanned | `if (!(mask & 1)) continue;` |
| infinite loop in partition DP | submask loop reaches `0` | loop while `sub` is nonzero |
| wrong partition count | same partition generated many times | strip the lowest bit's group |
| SOS double counts | mask loop outer, bit loop inner | bit loop outer |
| negative minimum | `INF` plus cost overflowed | keep `INF` below `LLONG_MAX/4` |
| `1 << n` is zero or negative | $n \ge 31$ | impossible for DP; check the bound |
| bit removal adds a bit | `mask ^ (1<<i)` on an absent bit | `mask & ~(1<<i)` |
| count wraps to negative | `int` accumulator | `long long` accumulator |
| memory limit exceeded | `dp[1<<n][n]` as `long long` | flat array, narrower type, or meet in the middle |
| table too slow by 10x | hand-written popcount | `__builtin_popcount` |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Job Board | assignment in $O(n 2^{n})$ | §3 |
| 2 | The Delivery Loop | TSP, $2^{n} n$ state | §5 |
| 3 | The Relay Race | counting Hamiltonian paths | §7 |
| 4 | The Bus Fleet | partition DP, $3^{n}$ | §9 |
| 5 | The Subset Ledger | SOS DP | §11 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Exam Seating | $n \le 20$ | assignment DP |
| 2 | The Night Round | $n \le 16$ | TSP cycle |
| 3 | The Grand Tour | $n \le 18$ | counting Hamiltonian paths |
| 4 | The Inspection Teams | $n \le 16$ | partition into independent sets |
| 5 | The Subset Ledger, Extended | $n \le 20$ | SOS with a richer merge |

---

## Next Up

Topic 09 covers the two remaining DP families of this chapter. **Range DP** builds answers over intervals - `dp[l][r]` - and is the standard tool for matrix-chain-style optimisation and for games on a line. **Digit DP** counts numbers in a range by walking the decimal digits with a "tight" flag, which turns questions like "how many numbers up to $N$ satisfy this digit condition" into a twenty-state DP.

