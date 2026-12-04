# Topic 09 — Dynamic Programming Part 6: Range DP and Digit DP

Two DP families share this topic because they share a habit of mind: the state is not a position in an array, but a **prefix** of something. For range DP the prefix is an interval $[l, r]$; for digit DP it is a prefix of the decimal representation of a number, together with a flag saying whether that prefix is still glued to the target.

Both are small, mechanical, and extremely common in Olympiad sets. Both are also easy to get subtly wrong - range DP through a missing base case or a wrong fill order, digit DP through leading zeros. The two sample programs here are the ones worth memorising, because almost every variation is a two-line change.

> **Prerequisites:** Topic 04 (states and order), Topic 06 (grid DP, which is a range DP in disguise when the range is a rectangle), Chapter 1's digit arithmetic.
>
> **You will be able to:** recognise interval states and choose the correct fill order; write matrix-chain multiplication and interval game DP; handle nested-interval string problems; and count numbers in a range with arbitrary digit conditions using the tight-and-started flags.

---

## 1. Two families, one idea

Look at the two recurrences side by side:

$$dp[l][r] = \min_{l \le k < r} \big( dp[l][k] + dp[k+1][r] + \text{cost}(l,k,r) \big),$$

$$\text{count}(pos, \text{tight}) = \sum_{d = 0}^{\text{limit}} \text{count}(pos+1, \text{tight} \wedge [d = \text{limit}]).$$

The first builds an answer over an interval by splitting it; the second builds an answer over a digit position by choosing the next digit. Neither has a "position in the input" state in the usual sense: the first's state is a *sub-problem of the input*, the second's is a *prefix of a number that is not in the input at all*.

That is the common skill: recognising when the natural sub-problem is "a piece of the original object" rather than "a prefix of the original sequence".

---

## 2. Range DP: the split point

The generic interval DP has three parts:

- **State.** $dp[l][r]$ - the answer for the sub-object consisting of positions $l \dots r$.
- **Split.** Choose the *last* operation performed on the interval, or the position at which it is cut. The sub-problems are then strictly smaller intervals.
- **Base.** Intervals of length $0$ or $1$, which cannot be split.

For matrix-chain multiplication the split is the last multiplication performed: the final product is $(A_l \cdots A_k)(A_{k+1} \cdots A_r)$, and the cost of joining them is $p_l p_{k+1} p_{r+1}$. For an interval game the split is which end is taken first. For a palindrome the split is whether the two ends match.

The recurrence is always $O(n^{2})$ states times $O(n)$ split points, so $O(n^{3})$ time - which caps $n$ at a few hundred, or a few thousand with care.

---

## 3. Why intervals are filled by length, not by endpoints

A common first attempt is

```cpp
for (int l = 0; l < n; ++l)
    for (int r = l; r < n; ++r)
        dp[l][r] = ...;      // WRONG order
```

This reads $dp[l+1][r]$ before it is computed when $l$ is small, and reads $dp[l][r-1]$ before it is computed when $r$ is large. The result is a table of zeros or of garbage that happens to look plausible.

The dependency graph is a lattice ordered by interval length: $dp[l][r]$ depends only on intervals strictly shorter than $r-l+1$. So fill by increasing length:

```cpp
for (int len = 2; len <= n; ++len)
    for (int l = 0; l + len - 1 < n; ++l) {
        int r = l + len - 1;
        // dp[l][k] and dp[k+1][r] are both shorter, hence ready
    }
```

The same lattice explains the alternative fill orders you may see in other people's code: by decreasing $l$ with increasing $r$, or by anti-diagonals. All of them are topological orders of the same DAG; increasing length is the one that is hardest to get wrong.

---

## 4. Solved Problem 1 — The Chain of Matrices

> **Statement.** A computing cluster must multiply a chain of $n$ matrices with dimensions $p_0 \times p_1, p_1 \times p_2, \dots, p_{n-1} \times p_n$. Matrices can be parenthesised in any order, but two matrices of sizes $a \times b$ and $b \times c$ cost $abc$ scalar multiplications to join. Find the minimum total cost. Here $n \le 300$ and every $p_i \le 1000$.

<details>
<summary>Solution</summary>

### Why this approach

Let $dp[l][r]$ be the minimum cost of multiplying matrices $l \dots r$ (inclusive). The last multiplication performed joins a left block $l \dots k$ to a right block $k+1 \dots r$, so

$$dp[l][r] = \min_{l \le k < r} \big( dp[l][k] + dp[k+1][r] + p_l \, p_{k+1} \, p_{r+1} \big).$$

The dimensions of the product of $l \dots k$ are $p_l \times p_{k+1}$ and of $k+1 \dots r$ are $p_{k+1} \times p_{r+1}$, which is where the $p_l p_{k+1} p_{r+1}$ term comes from.

Base: $dp[i][i] = 0$, because a single matrix needs no multiplication. The answer is $dp[0][n-1]$. Cost is $O(n^{3})$, about $2.7 \times 10^{7}$ operations at $n = 300$.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;

    vector<long long> p(n + 1);
    for (int i = 0; i <= n; ++i) cin >> p[i];

    const long long INF = (long long)4e18;
    vector<vector<long long>> dp(n, vector<long long>(n, 0));

    for (int len = 2; len <= n; ++len)
        for (int l = 0; l + len - 1 < n; ++l) {
            int r = l + len - 1;
            dp[l][r] = INF;
            for (int k = l; k < r; ++k) {
                long long cost = dp[l][k] + dp[k + 1][r] + p[l] * p[k + 1] * p[r + 1];
                dp[l][r] = min(dp[l][r], cost);
            }
        }

    cout << dp[0][n - 1] << '\n';
    return 0;
}
```

**Input**

```text
3
10 20 30 40
```

**Output**

```text
18000
```

Parenthesising as $(A B) C$ costs $10 \cdot 20 \cdot 30 = 6000$ for the first join and $10 \cdot 30 \cdot 40 = 12000$ for the second, total $18000$. The alternative $A (B C)$ costs $24000 + 8000 = 32000$, so the DP has a real choice to make.

**Complexity.** $O(n^{3})$ time, $O(n^{2})$ memory.

### The trap

Initialising `dp[l][r]` to `INF` outside the length loop. Because `dp` starts as all zeros, forgetting the reset makes `min(dp[l][r], cost)` return $0$ for every interval - the table then reports that multiplying matrices is free, which is only true for $n = 1$.

The second trap is the index $p_{r+1}$. The right block ends at matrix $r$, whose second dimension is $p_{r+1}$, so the array must have $n+1$ entries. Reading only $n$ dimensions is an off-by-one that produces a tiny answer through an out-of-bounds read - or a crash, if you are lucky.

</details>

---

## 5. Interval games: the difference trick

Two-player games on a line - take from the left end or the right end, both players optimal - have a standard transformation. Instead of tracking two scores, track the **advantage**:

$$dp[l][r] = \text{(current player's score)} - \text{(other player's score)}$$

over the interval $[l, r]$, assuming it is the current player's turn. Then

$$dp[l][r] = \max\big( a_l - dp[l+1][r],\ a_r - dp[l][r-1] \big).$$

Taking the left coin gives $a_l$ now, and then the roles swap, so the opponent's advantage on the remainder is subtracted. The base case is $dp[i][i] = a_i$.

If $S$ is the total sum, the first player's score is $(S + dp[0][n-1])/2$. This works because the two scores sum to $S$ and differ by the advantage - and it is much less error-prone than keeping two interdependent tables.

---

## 6. Solved Problem 2 — The Last Coin

> **Statement.** A row of $n$ coins with values $a_1, \dots, a_n$ lies on a table. Two players alternate; on each turn a player takes either the leftmost or the rightmost remaining coin and adds its value to their score. Both play to maximise their own total. What is the largest total the first player can guarantee? Here $n \le 2000$ and each coin is worth at most $10^{6}$.

<details>
<summary>Solution</summary>

### Why this approach

The parity of the whole game means the first player always takes $\lceil n/2 \rceil$ coins, so "maximise my total" and "maximise my advantage" are the same objective. Tracking the advantage collapses two scores into one table:

$$dp[l][r] = \max\big( a_l - dp[l+1][r],\ a_r - dp[l][r-1] \big), \qquad dp[i][i] = a_i .$$

Then the first player's score is $(S + dp[0][n-1])/2$, where $S$ is the sum of all coins. Filling by increasing length gives $O(n^{2})$ states and $O(1)$ work each.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;

    vector<long long> a(n);
    long long total = 0;
    for (int i = 0; i < n; ++i) { cin >> a[i]; total += a[i]; }

    vector<vector<long long>> dp(n, vector<long long>(n, 0));
    for (int i = 0; i < n; ++i) dp[i][i] = a[i];

    for (int len = 2; len <= n; ++len)
        for (int l = 0; l + len - 1 < n; ++l) {
            int r = l + len - 1;
            dp[l][r] = max(a[l] - dp[l + 1][r], a[r] - dp[l][r - 1]);
        }

    cout << (total + dp[0][n - 1]) / 2 << '\n';
    return 0;
}
```

**Input**

```text
4
8 15 3 7
```

**Output**

```text
22
```

The first player takes the $7$ on the right. Whatever the second player does - $8$ or $3$ - the first player then takes the $15$, ending with $22$. The total is $33$, so the second player gets $11$ and the advantage is indeed $11$.

**Complexity.** $O(n^{2})$ time and memory - $32$ MB at $n = 2000$ with `long long`.

### The trap

The division. `(total + dp[0][n-1]) / 2` is exact only because the advantage and the total have the same parity; integer division then truncates nothing. Writing `total / 2 + dp[0][n-1] / 2` breaks that, because each half may round down independently.

The second trap is assuming the first player's advantage is non-negative. On $8, 15$ the first player takes $15$, leaving $8$: advantage $7$. On $1, 100, 1$ the first player takes $1$, the second takes $100$, and the advantage is $1 + 1 - 100 = -98$ - the first player loses despite moving first. The DP handles it; a "greedy take the larger end" does not.

</details>

---

## 7. Palindromes and nested intervals

A palindrome is the canonical nested structure: if $s[l] = s[r]$, then the best answer on $[l, r]$ wraps the best answer on $[l+1, r-1]$; otherwise it drops one end. That gives

$$dp[l][r] = \begin{cases} dp[l+1][r-1] + 2 & s_l = s_r \\ \max\big(dp[l+1][r],\ dp[l][r-1]\big) & s_l \ne s_r \end{cases}$$

for the longest palindromic subsequence, with $dp[i][i] = 1$ and $dp[l][r] = 0$ when $l > r$.

The structure generalises immediately:

- **Minimum insertions to make a palindrome** $= n - \text{LPS}(s)$ - the characters outside the longest palindromic subsequence each need a partner.
- **Longest palindromic substring** is *not* this recurrence, because substrings must be contiguous; it needs a different state (expand around centres, or a boolean table).
- **Counting palindromic subsequences** needs a third term for double counting when $s_l = s_r$, and is easy to get wrong by one.

The nested-interval pattern is the same as the split-point pattern of §2, with the split replaced by "peel both ends".

---

## 8. Solved Problem 3 — The Mirror Sequence

> **Statement.** A security system logs a string of $n$ symbols. To build a valid key, a subsequence of the log must be a palindrome - readable the same forwards and backwards. Symbols may be skipped but not reordered. What is the length of the longest such subsequence? Here $n \le 2000$ and the string uses upper-case letters only.

<details>
<summary>Solution</summary>

### Why this approach

The recurrence of §7, filled by increasing length:

- Length $1$: any single symbol is a palindrome of length $1$.
- Length $2$: matching symbols give $2$, otherwise $1$.
- Longer: if the ends match, wrap the inner interval and add two; otherwise discard one end and take the better side.

The subtlety is the length-$2$ case, where `dp[l+1][r-1]` would refer to an empty or reversed interval. Handling `len == 2` explicitly avoids the problem entirely.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int n = (int)s.size();

    vector<vector<int>> dp(n, vector<int>(n, 0));
    for (int i = 0; i < n; ++i) dp[i][i] = 1;

    for (int len = 2; len <= n; ++len)
        for (int l = 0; l + len - 1 < n; ++l) {
            int r = l + len - 1;
            if (s[l] == s[r])
                dp[l][r] = (len == 2 ? 2 : dp[l + 1][r - 1] + 2);
            else
                dp[l][r] = max(dp[l + 1][r], dp[l][r - 1]);
        }

    cout << dp[0][n - 1] << '\n';
    return 0;
}
```

**Input**

```text
bbabcbcab
```

**Output**

```text
7
```

The subsequence $babcbcb$ - positions $1,2,3,5,6,7,8$ - is a palindrome of length $7$; the whole string is not, because the final `a` has no partner after it.

**Complexity.** $O(n^{2})$ time and memory - $16$ MB at $n = 2000$ with `int`.

### The trap

The `len == 2` special case. If it is omitted, `dp[l+1][r-1]` becomes `dp[l+1][l]`, which is an out-of-range or transposed cell; on a square table it reads a valid-looking zero and the answer is off by two for every matched pair. This bug is invisible on strings like `aba` (length $3$, handled by the general branch) and appears on `aa`.

The second trap is reading the statement as "substring". Substrings must be contiguous, and the answer for `bbabcbcab` as a substring is $3$ (`bcb`). The word *subsequence* is the licence to skip characters, and it is the reason this is a DP at all.

</details>

---

## 9. Digit DP: counting with a tight flag

Digit DP answers questions of the form *how many integers in $[0, N]$ satisfy a condition on their decimal digits?* The trick is to build the number one digit at a time, from the most significant, while tracking how much freedom remains.

Two flags are enough:

- **`tight`** - true when the prefix built so far is exactly the prefix of $N$. While tight, the next digit may not exceed $N$'s corresponding digit; once the prefix is smaller, every remaining digit is free.
- **`started`** - true when a non-zero digit has been placed. This distinguishes the number $5$ from the string `0005`, which matters for conditions about zeros and adjacency.

The state is therefore $(pos, \text{flags}, \text{extra})$ where *extra* is whatever the condition needs: last digit, digit sum, count of sevens, remainder modulo $k$, and so on.

```cpp
// generic shape
long long go(int pos, /* extra state */, int tight) {
    if (pos == (int)D.size()) return 1;             // one complete number
    int lim = tight ? D[pos] - '0' : 9;
    long long res = 0;
    for (int d = 0; d <= lim; ++d)
        res += go(pos + 1, /* updated extra */, tight && d == lim);
    return res;
}
```

The memo key must contain *everything* that affects the future: `pos`, the extra state, and `tight`. It must **not** contain `started` separately when `last == -1` already encodes it - and it must not omit it when it is a genuine third state.

Ranges come for free: the answer for $[L, R]$ is `countUpTo(R) - countUpTo(L-1)`, with `countUpTo(-1) = 0`. This is the standard "prefix subtraction" and it works for any condition that is a property of the number alone.

Complexity: positions $\times$ states $\times$ 10 digit choices, and for $N \le 10^{18}$ that is at most $19 \times 19 \times 10 \times 10 \approx 3.6 \times 10^{4}$ - trivially fast. Digit DP is almost never a performance problem; it is entirely a correctness problem.

---

## 10. Solved Problem 4 — The Adjacent Rule

> **Statement.** A ticket number is called *steady* if no two adjacent digits are equal: $1231$ is steady, $1221$ is not, and single digits are always steady. Given $L$ and $R$, count the steady numbers in $[L, R]$. Here $1 \le L \le R \le 10^{18}$.

<details>
<summary>Solution</summary>

### Why this approach

The condition is local - it only looks at the previous digit - so the extra state is the last digit placed, or $-1$ if nothing has been placed yet. Leading zeros use the `last == -1` encoding: while the number has not started, a $0$ keeps `last == -1`, which both avoids the false constraint $0 \ne 0$ and lets numbers of different lengths share the memo.

Then `countUpTo(R) - countUpTo(L-1)` gives the answer. Note that $0$ counts as steady under this definition, which is harmless because the subtraction removes it whenever $L \ge 1$.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

string D;
long long memo[20][11][2];

long long go(int pos, int last, int tight) {
    if (pos == (int)D.size()) return 1;

    long long &res = memo[pos][last + 1][tight];
    if (res != -1) return res;

    res = 0;
    int lim = tight ? D[pos] - '0' : 9;

    for (int d = 0; d <= lim; ++d) {
        int nt = tight && (d == lim);
        if (last == -1) {
            if (d == 0) res += go(pos + 1, -1, nt);   // still in the leading zeros
            else res += go(pos + 1, d, nt);
        } else if (d != last) {
            res += go(pos + 1, d, nt);
        }
    }
    return res;
}

long long countUpTo(long long x) {
    if (x < 0) return 0;
    D = to_string(x);
    memset(memo, -1, sizeof memo);
    return go(0, -1, 1);
}

int main() {
    long long L, R;
    cin >> L >> R;
    cout << countUpTo(R) - countUpTo(L - 1) << '\n';
    return 0;
}
```

**Input**

```text
1 100
```

**Output**

```text
90
```

Of the hundred numbers from $1$ to $100$, nine are of the form $11, 22, \dots, 99$, and $100$ repeats its zeros, leaving $90$.

**Complexity.** $O(19 \cdot 11 \cdot 2 \cdot 10)$ per call, with $O(19 \cdot 11 \cdot 2)$ memory.

### The trap

The `tight` update. `nt = tight && (d == lim)` is correct only because `lim` is $N$'s digit exactly when `tight` is true. Writing `nt = tight && (d == D[pos] - '0')` is equivalent and clearer; writing `nt = tight && (d == 9)` keeps the state tight forever and undercounts every number.

The second trap is forgetting `last + 1` in the memo index. `last` ranges over $-1 \dots 9$, and indexing `memo[pos][last]` writes to `memo[pos][-1]` - memory corruption that may silently work on some compilers. The `+ 1` shift is not decoration.

</details>

---

## 11. Leading zeros and the started flag

The leading-zero problem is the single largest source of digit-DP bugs, because it changes the *meaning* of the digits.

- For "no two adjacent digits equal", a leading zero is not a digit of the number: $5$ must not be treated as `005`.
- For "digit sum", a leading zero contributes nothing, so it is harmless - no flag needed.
- For "the number contains at least one $7$", a leading zero is harmless but the *number zero itself* needs a decision.
- For "all digits are even", a leading zero is harmless because zero is even.
- For "the number is divisible by $3$", a leading zero is harmless.

The rule of thumb: if the condition is insensitive to adding zeros on the left, you can skip the flag; if the condition distinguishes numbers of different lengths, you need it.

There are two standard encodings of "not started":

1. **Sentinel value.** `last == -1` (or `last == 10`) means "nothing placed yet". Compact, and the memo index needs the $+1$ shift. This is the encoding used in §10.
2. **Explicit flag.** `started` is a separate boolean in the state, and `last` is meaningless when it is false. Clearer to read, one more memo dimension.

Both work; mixing them is what breaks. If you use the sentinel, never write `d != last` before checking for the sentinel - that is exactly the $0 \ne 0$ false constraint that rejects $5$.

A third option avoids the issue entirely: run the DP separately for each length $\ell < \text{len}(N)$ with the first digit restricted to $1 \dots 9$, then handle $\text{len}(N)$ with the tight flag. More code, no sentinel, and it is the version I recommend when the condition is complicated enough that a stray zero would be hard to spot.

---

## 12. Solved Problem 5 — The Digit Sum Ledger

> **Statement.** An auditor is interested in numbers whose digits add up to a given total $S$. Given $N$ and $S$, count the integers in $[0, N]$ whose decimal digits sum to exactly $S$. Zeros in the representation contribute nothing. Here $0 \le N \le 10^{18}$ and $0 \le S \le 162$.

<details>
<summary>Solution</summary>

### Why this approach

The extra state is the sum used so far. Leading zeros contribute $0$, so no `started` flag is needed - but the bound $S \le 162$ exists precisely because a nineteen-digit number has digit sum at most $9 \cdot 18 = 162$, and any state with `sum > S` is dead and can be pruned immediately.

State: `memo[pos][sum][tight]`. Transition: try each digit up to the tight limit, adding it to the sum. Accept a completed number only when the sum equals $S$ exactly.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

string D;
int targetSum;
long long memo[20][200][2];

long long go(int pos, int sum, int tight) {
    if (sum > targetSum) return 0;
    if (pos == (int)D.size()) return sum == targetSum;

    long long &res = memo[pos][sum][tight];
    if (res != -1) return res;

    res = 0;
    int lim = tight ? D[pos] - '0' : 9;
    for (int d = 0; d <= lim; ++d)
        res += go(pos + 1, sum + d, tight && d == lim);

    return res;
}

int main() {
    long long N;
    cin >> N >> targetSum;

    D = to_string(N);
    memset(memo, -1, sizeof memo);

    cout << go(0, 0, 1) << '\n';
    return 0;
}
```

**Input**

```text
20 2
```

**Output**

```text
3
```

The qualifying numbers are $2$, $11$ and $20$.

**Complexity.** $O(19 \cdot 163 \cdot 2 \cdot 10)$ states-times-digits, with about $6$ KB of memo.

### The trap

Reusing `memo` across two calls without clearing it. Here there is one call, but the moment you extend this to an $[L, R]$ range, the second call sees the first call's cached values - which were computed for a different `D` - and the answer is silently wrong. Always `memset` after setting `D`.

The second trap is the sum bound. `memo[pos][sum]` with `sum` up to $9 \cdot 19 = 171$ needs a dimension of at least $172$; a table of size $163$ overflows for large $N$ even though the *target* is at most $162$, because the recursion visits sums above the target before the prune at the top of the function takes effect. The prune must come first, and the table must be sized for unreachable-but-visited states.

</details>

---

## 13. Memory: diagonals and rolling layers

Range DP is $O(n^{2})$ memory by default, and at $n = 5000$ that is already $100$ MB for `int`. Two observations reduce it:

**Only the previous diagonal matters, sometimes.** If $dp[l][r]$ depends only on intervals of length $L-1$ or $L-2$ - as in the palindrome recurrence and the coin game - then only two diagonals are alive, and the table collapses to $O(n)$ memory. Write it as

```cpp
vector<int> prevDiag(n), curDiag(n);
```

with careful index shifts. This is the same trick as the two-row grid DP of Topic 06, applied to intervals.

**All shorter intervals matter, sometimes.** Matrix-chain multiplication needs every shorter interval, because the split point can be anywhere. There, $O(n^{2})$ is unavoidable - but the *time* can drop from $O(n^{3})$ to $O(n^{2})$ with Knuth's optimisation, when the optimal split points are monotone in $l$ and $r$ (they are for matrix chain). That is an advanced technique: it requires a proof of the quadrangle inequality for the specific cost function, and it is not safe to assume.

For digit DP, memory is never the issue. The table is at most a few tens of thousands of entries and can be a plain static array.

---

## 14. Complexity at a glance

| Problem | States | Transition | Total |
|---|---|---|---|
| Matrix chain | $n^{2}$ | $n$ splits | $O(n^{3})$ |
| Interval game (coins) | $n^{2}$ | $2$ | $O(n^{2})$ |
| Longest palindromic subsequence | $n^{2}$ | $2$ | $O(n^{2})$ |
| Count numbers with a digit property | $19 \cdot S \cdot 2$ | $10$ | $O(19 \cdot S \cdot 10)$ |
| Count in $[L, R]$ | two calls | - | same, twice |
| Sum of qualifying numbers | $19 \cdot S \cdot 2$ | $10$ | same, with a second accumulator |

Practical limits: $n \le 500$ for $O(n^{3})$ interval DP under a two-second limit; $n \le 5000$ for $O(n^{2})$; digit DP is limited only by the number of states, not by $N$.

---

## 15. Unsolved problems

Five problems: three range DP of increasing subtlety, two digit DP with extra state.

### 15.1 The Long Chain

> A pipeline multiplies $n$ matrices with dimensions $p_0 \times p_1, \dots, p_{n-1} \times p_n$. Joining an $a \times b$ and a $b \times c$ matrix costs $abc$ multiplications. Find the cheapest parenthesisation. Here $n \le 200$ and $p_i \le 10^{4}$.

### 15.2 The Coin Race

> A row of $n$ coins lies on a table. Two players alternate taking the leftmost or rightmost coin, both playing optimally to maximise their own total. Report the first player's maximum guaranteed total. Here $n \le 1500$ and each coin is at most $10^{6}$.

### 15.3 The Palindrome Repair

> A string of $n$ lower-case letters must be turned into a palindrome by inserting characters anywhere. Each insertion costs one operation. Find the minimum number of insertions. Here $n \le 2000$.

### 15.4 The Rising Digits

> A number is called *rising* if its digits never decrease, reading left to right: $1123$ and $7$ are rising, $321$ and $101$ are not. Given $L$ and $R$, count the rising numbers in $[L, R]$. Here $1 \le L \le R \le 10^{18}$.

### 15.5 The Weighted Ledger

> A ticket is *steady* if no two adjacent digits are equal. Given $L$ and $R$, compute the sum of all steady numbers in $[L, R]$, modulo $10^{9}+7$. Here $1 \le L \le R \le 10^{18}$.

Problem 15.5 is the one that separates people who understand digit DP from people who have memorised a template: counting is not enough, because the answer needs the *sum*, which means the memoised value must carry both how many numbers and what they add up to. Work out how a completing suffix contributes to the total before writing code.

---

## Key Takeaways

1. Range DP states are intervals; the transition picks the last operation or the split point; the fill order is by increasing length.
2. Filling by $(l, r)$ in nested loops reads uncomputed cells and produces plausible-looking zeros.
3. Interval games are best solved on the *difference* of scores, not on two separate totals.
4. Nested-interval problems (palindromes) peel both ends when they match and drop one end when they do not.
5. Minimum insertions to make a palindrome equals $n$ minus the longest palindromic subsequence.
6. Digit DP counts numbers by walking digits from the most significant, with a `tight` flag that is released once the prefix drops below $N$.
7. Leading zeros need a `started` flag whenever the condition distinguishes numbers of different lengths.
8. The memo key must include every fact the future depends on, and the table must be sized for states the recursion visits, not just for states that can be valid.
9. Ranges are prefix differences: `countUpTo(R) - countUpTo(L-1)`.
10. Digit DP is fast and error-prone; range DP is slow and error-prone. Both reward a hand-checked small case.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| interval answers are zero | table filled by $l$ then $r$ | fill by increasing length |
| matrix chain returns $0$ | `dp[l][r]` not reset to `INF` | reset inside the length loop |
| palindrome off by two on `aa` | `len == 2` not special-cased | handle it explicitly |
| coin game reports a fraction | divided halves separately | `(total + advantage) / 2` |
| digit DP counts too few numbers | leading zero treated as a digit | `started` flag or sentinel |
| digit DP counts too many numbers | `tight` never released | `tight && d == lim` |
| digit DP crashes at `last = -1` | memo indexed by `last` | index by `last + 1` |
| second range query wrong | memo not cleared between calls | `memset` after setting `D` |
| digit DP array overflow | memo sized for the target, not the maximum visited sum | size for `9 * len` |
| substring vs subsequence | statement misread | contiguous ⇒ different DP |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Chain of Matrices | matrix-chain interval DP | §4 |
| 2 | The Last Coin | interval game on the advantage | §6 |
| 3 | The Mirror Sequence | longest palindromic subsequence | §8 |
| 4 | The Adjacent Rule | digit DP with a last-digit state | §10 |
| 5 | The Digit Sum Ledger | digit DP with a sum state | §12 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Long Chain | $n \le 200$ | matrix chain, $O(n^{3})$ |
| 2 | The Coin Race | $n \le 1500$ | interval game, advantage DP |
| 3 | The Palindrome Repair | $n \le 2000$ | $n$ minus LPS |
| 4 | The Rising Digits | $R \le 10^{18}$ | digit DP, non-decreasing digits |
| 5 | The Weighted Ledger | $R \le 10^{18}$ | digit DP carrying counts *and* sums |

---

## Next Up

Topic 10 is the Level 3 solved problem set: twenty full problems drawn from every part of this chapter, each with a story, constraints, a complete solution, and the reasoning that leads to it. Bring the whole toolbox - number theory, knapsack, grids, LIS, bitmasks, and the two families from this topic.

