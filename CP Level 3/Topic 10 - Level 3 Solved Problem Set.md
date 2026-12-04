# Topic 10 — Level 3 Solved Problem Set

Twenty problems, one per section, drawn from everything in this chapter: number theory, modular arithmetic, combinatorics, knapsack, grids, LIS, bitmasks, interval DP, digit DP, and the classic string DPs. None of them needs a technique you have not seen; several of them need two of those techniques at once, and a few need the trick of noticing that the obvious state is one dimension too small.

Read the statement, close the page, and try it. The solution is behind a collapsible block for a reason - the value of these problems is in the twenty minutes you spend stuck, not in the answer you read.

> **Prerequisites:** Topics 01–09 of this chapter.
>
> **You will be able to:** recognise which of the chapter's tools a statement is asking for, build the state from the constraints, and avoid the specific bug each problem is designed to expose.

---

## 1. The Divisor Census

> **Statement.** A census office records, for each district, the number of ways its population can be split into equal-sized groups. A district with population $n$ can be split in as many ways as $n$ has divisors. Given $n$, report the number of divisors of $n$. Here $n \le 10^{12}$.
>
> **Input.** A single integer $n$.
>
> **Output.** The number of divisors of $n$.

<details>
<summary>Solution</summary>

### Why this approach

Divisors pair up: if $d$ divides $n$, so does $n/d$. So it is enough to scan $d \le \sqrt{n}$ and count both members of each pair, adding one instead of two when $d^2 = n$. The scan is $\sqrt{10^{12}} = 10^{6}$ iterations - instant.

Factorising instead would also work (multiply $e_i + 1$ over the prime factorisation), and is the better choice when $n$ reaches $10^{18}$, where $\sqrt{n}$ is $10^{9}$.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    long long n;
    cin >> n;

    long long divisors = 0;
    for (long long d = 1; d * d <= n; ++d)
        if (n % d == 0) divisors += (d * d == n ? 1 : 2);

    cout << divisors << '\n';
    return 0;
}
```

**Input**

```text
36
```

**Output**

```text
9
```

The divisors are $1, 2, 3, 4, 6, 9, 12, 18, 36$; the pair $(6, 6)$ is counted once.

**Complexity.** $O(\sqrt{n})$ time, $O(1)$ memory.

### The trap

`d * d <= n` overflows when $n$ is near $10^{18}$: $d$ can be $10^{9}$, and $d^2$ then overflows a signed 64-bit value only just - but write `d <= n / d` and the concern disappears for every input size. The same trick applies to `i * i` loops everywhere in this chapter.

The second trap is counting the square root twice. Without the `d * d == n` check, perfect squares report one divisor too many, and the sample $36$ would print $10$.

</details>

---

## 2. The Power Tower

> **Statement.** A cryptography exercise requires $a^{b} \bmod m$, where $b$ may be as large as $10^{18}$ and $m$ up to $10^{9}$. Compute the value. Here $0 \le a < 10^{9}$, $0 \le b \le 10^{18}$, and $1 \le m \le 10^{9}$.
>
> **Input.** Three integers $a$, $b$, $m$.
>
> **Output.** One integer: $a^{b} \bmod m$.

<details>
<summary>Solution</summary>

### Why this approach

Binary exponentiation: every exponent halves, so the loop runs $\lceil \log_2 b \rceil \le 60$ times. Multiply after reducing both factors modulo $m$, and reduce the base first - `a %= m` - because the products $a \cdot r$ would otherwise overflow before the modulus is applied.

Two base cases matter. $b = 0$ gives $a^0 = 1$, but the result must be taken modulo $m$, so the accumulator starts at `1 % m`, which is $0$ when $m = 1$. Getting this wrong makes $a^0 \bmod 1$ equal to $1$, which no judge will accept.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    long long a, b, m;
    cin >> a >> b >> m;

    long long result = 1 % m;
    a %= m;

    while (b > 0) {
        if (b & 1) result = result * a % m;
        a = a * a % m;
        b >>= 1;
    }

    cout << result << '\n';
    return 0;
}
```

**Input**

```text
2 10 1000
```

**Output**

```text
24
```

$2^{10} = 1024$, and $1024 \bmod 1000 = 24$.

**Complexity.** $O(\log b)$ time, $O(1)$ memory.

### The trap

Multiplying before reducing. With $m = 10^{9}$, both factors are below $10^{9}$, so the product reaches $10^{18}$ - just inside a signed 64-bit integer, but only just: one more multiplication by a value that was not reduced, and the result is negative. Keep every intermediate reduced, and prefer `result = result * a % m` on a single line so the reduction cannot be forgotten.

The second trap is $m = 1$. Every answer must be $0$, and only an accumulator initialised as `1 % m` produces that.

</details>

---

## 3. The Coprime Census

> **Statement.** Two villages are *compatible* if their populations are coprime. Given $n$, count the unordered pairs $(a, b)$ with $1 \le a < b \le n$ and $\gcd(a, b) = 1$. Here $n \le 10^{6}$.
>
> **Input.** A single integer $n$.
>
> **Output.** The number of coprime unordered pairs.

<details>
<summary>Solution</summary>

### Why this approach

Euler's totient function $\varphi(k)$ counts the integers in $[1, k]$ that are coprime to $k$. For each $b$, the number of valid $a < b$ is exactly $\varphi(b)$ - and $\varphi(1) = 1$ counts the pair $(0, 1)$, which is not in range, so the answer is

$$\sum_{b=1}^{n} \varphi(b) - 1 .$$

Computing each $\varphi(b)$ by trial division is $O(n \sqrt{n})$, too slow at $n = 10^{6}$. The sieve form is linear in practice: initialise $\varphi(i) = i$, then for every prime $p$ subtract $\varphi(i)/p$ from all multiples. An $O(n \log \log n)$ loop.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;

    vector<long long> phi(n + 1);
    for (int i = 0; i <= n; ++i) phi[i] = i;

    for (int p = 2; p <= n; ++p)
        if (phi[p] == p)                       // p is prime
            for (int multiple = p; multiple <= n; multiple += p)
                phi[multiple] -= phi[multiple] / p;

    long long total = 0;
    for (int i = 1; i <= n; ++i) total += phi[i];

    cout << total - 1 << '\n';
    return 0;
}
```

**Input**

```text
10
```

**Output**

```text
31
```

The values $\varphi(1..10)$ are $1,1,2,2,4,2,6,4,6,4$, summing to $32$; removing the pair $(0,1)$ leaves $31$.

**Complexity.** $O(n \log \log n)$ time, $O(n)$ memory.

### The trap

The `phi[p] == p` prime test. It is valid only because $\varphi(p) = p$ for primes and every composite has already been reduced below itself. If you initialise the array differently - say to $1$ - every number looks prime and the sieve subtracts garbage.

The second trap is the final subtraction. The sum $\sum \varphi(b)$ counts ordered pairs $(a,b)$ with $1 \le a \le b$ and $\gcd(a,b)=1$, including $(1,1)$; the statement wants $a < b$, so exactly one pair must go. Forgetting it gives an answer one too large, which is the kind of error that a sample with a small $n$ will catch if you check the sample.

</details>

---

## 4. The Lattice Routes

> **Statement.** A drone moves across a warehouse floor of $r$ rows and $c$ columns, starting at the north-west cell and finishing at the south-east cell, moving only east or south. How many routes are there? The answer may be huge, so report it modulo $10^{9}+7$. Here $r, c \le 10^{6}$.
>
> **Input.** Two integers $r$ and $c$.
>
> **Output.** The number of routes modulo $10^{9}+7$.

<details>
<summary>Solution</summary>

### Why this approach

Every route consists of exactly $r-1$ south moves and $c-1$ east moves, in some order, so the count is the binomial coefficient $\binom{r+c-2}{r-1}$. With $r, c \le 10^{6}$ the coefficient has about $2 \times 10^{6}$ terms in its factorial expansion, so precompute factorials and inverse factorials modulo $p$ and evaluate in $O(1)$.

The inverse factorial comes from one modular exponentiation, $\text{invfact}[N] = \text{fact}[N]^{p-2}$, then downwards with a single multiplication each.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007LL;

long long power(long long base, long long e) {
    long long r = 1;
    base %= MOD;
    while (e > 0) {
        if (e & 1) r = r * base % MOD;
        base = base * base % MOD;
        e >>= 1;
    }
    return r;
}

int main() {
    int r, c;
    cin >> r >> c;

    int N = r + c - 2;
    vector<long long> fact(N + 1), invfact(N + 1);
    fact[0] = 1;
    for (int i = 1; i <= N; ++i) fact[i] = fact[i - 1] * i % MOD;

    invfact[N] = power(fact[N], MOD - 2);
    for (int i = N; i > 0; --i) invfact[i - 1] = invfact[i] * i % MOD;

    long long answer = fact[N] * invfact[r - 1] % MOD * invfact[c - 1] % MOD;
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
4 3
```

**Output**

```text
10
```

The route needs $3$ south moves and $2$ east moves: $\binom{5}{2} = 10$.

**Complexity.** $O(r+c)$ time and memory.

### The trap

Using $p-2$ as the exponent for a modulus that is not prime. Fermat's little theorem needs a prime $p$ and a base that is not a multiple of $p$; here both hold, but if the statement says "modulo $10^{9}+9$" the same code is fine (that is also prime), while "modulo $10^{8}$" would require a different inverse.

The second trap is array bounds: $N = r+c-2$ can be $2 \times 10^{6} - 2$, so indexing `fact[r + c - 1]` reads past the end. The two factorial arrays dominate memory at $16$ MB each with `long long`; with `int` they halve.

</details>

---

## 5. The Staircase Partitions

> **Statement.** A staircase of $n$ steps must be built from exactly $k$ blocks of consecutive steps, each block at least one step long. How many staircases are possible? Report the count modulo $10^{9}+7$. Here $1 \le k \le n \le 10^{6}$.
>
> **Input.** Two integers $n$ and $k$.
>
> **Output.** The number of compositions of $n$ into exactly $k$ positive parts, modulo $10^{9}+7$.

<details>
<summary>Solution</summary>

### Why this approach

A composition of $n$ into $k$ positive parts corresponds to placing $k-1$ dividers in the $n-1$ gaps between $n$ unit steps: choose which gaps get dividers, and the parts are the runs between them. So the answer is $\binom{n-1}{k-1}$.

Same factorial machinery as the previous problem, with $N = n-1$. The edge case $k = n$ gives $\binom{n-1}{n-1} = 1$, and $k = 1$ gives $\binom{n-1}{0} = 1$ - both correct, one staircase.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007LL;

long long power(long long base, long long e) {
    long long r = 1;
    base %= MOD;
    while (e > 0) {
        if (e & 1) r = r * base % MOD;
        base = base * base % MOD;
        e >>= 1;
    }
    return r;
}

int main() {
    int n, k;
    cin >> n >> k;

    int N = n - 1;
    vector<long long> fact(N + 1);
    fact[0] = 1;
    for (int i = 1; i <= N; ++i) fact[i] = fact[i - 1] * i % MOD;

    auto binom = [&](int a, int b) -> long long {
        if (b < 0 || b > a) return 0;
        long long num = fact[a];
        long long den = fact[b] * fact[a - b] % MOD;
        return num * power(den, MOD - 2) % MOD;
    };

    cout << binom(n - 1, k - 1) << '\n';
    return 0;
}
```

**Input**

```text
7 3
```

**Output**

```text
15
```

The compositions of $7$ into three positive parts are counted by $\binom{6}{2} = 15$: $1+1+5$, $1+2+4$, and so on up to $5+1+1$.

**Complexity.** $O(n)$ preprocessing, $O(\log p)$ per query.

### The trap

Calling `power` inside a loop over many queries. Each call is $O(\log p) \approx 30$ multiplications, which is fine for one query and fatal for $10^{6}$ of them; the inverse factorial table of the previous problem exists precisely to make each query $O(1)$.

The second trap is the range check inside `binom`. Without `b > a` returning $0$, `fact[a - b]` indexes a negative position when $k > n$ - and the statement allows $k \le n$, but a defensive check costs nothing.

</details>

---

## 6. The Hat Check

> **Statement.** At a cloakroom, $n$ guests leave their hats, and the attendant hands them back in a random order. A guest is *lucky* if they get their own hat. Count the permutations in which *no* guest is lucky. Report the count modulo $10^{9}+7$. Here $n \le 10^{6}$.
>
> **Input.** A single integer $n$.
>
> **Output.** The number of derangements of $n$ items, modulo $10^{9}+7$.

<details>
<summary>Solution</summary>

### Why this approach

A permutation with no fixed points is a derangement, and derangements satisfy

$$D(n) = (n-1)\big(D(n-1) + D(n-2)\big), \qquad D(0) = 1,\ D(1) = 0 .$$

The recurrence comes from considering guest $1$, who must receive some hat $j \ne 1$: there are $n-1$ choices, and then either guest $j$ receives hat $1$ (leaving $n-2$ guests to derange) or does not (leaving $n-1$ guests to derange).

An $O(n)$ loop suffices; the values are reduced modulo $p$ at every step, which is valid because the recurrence uses only addition and multiplication.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007LL;

int main() {
    int n;
    cin >> n;

    vector<long long> d(n + 2, 0);
    d[0] = 1;
    d[1] = 0;

    for (int i = 2; i <= n; ++i)
        d[i] = (long long)(i - 1) * ((d[i - 1] + d[i - 2]) % MOD) % MOD;

    cout << d[n] << '\n';
    return 0;
}
```

**Input**

```text
4
```

**Output**

```text
9
```

The nine derangements of four items are the permutations with no fixed point; of the $24$ permutations, $9$ qualify.

**Complexity.** $O(n)$ time, $O(n)$ memory - reducible to $O(1)$ with two rolling variables.

### The trap

`D(1) = 0` and `D(0) = 1`. Initialising $D(1)$ to $1$ (the intuition "one guest, one hat, they get it" is the *opposite* of a derangement) makes every value from $D(2)$ upwards wrong, and $D(2) = 1$ is the first honest check: with two guests, exactly one of the two permutations swaps both hats.

The second trap is the multiplication order. `(i - 1) * (d[i-1] + d[i-2])` reaches about $10^{6} \cdot 2 \cdot 10^{9}$, which overflows 32-bit; the cast to `long long` must be on the left factor.

</details>

---

## 7. The Coin Drawer

> **Statement.** A cash drawer must produce exactly $A$ units using coins of $n$ denominations, with unlimited coins of each. Every denomination may be used any number of times. Find the fewest coins that sum to $A$, or report that it is impossible. Here $n \le 100$, $A \le 10^{6}$, and each denomination is at most $10^{6}$.
>
> **Input.** The first line has $n$ and $A$; the second line has the $n$ denominations.
>
> **Output.** The minimum number of coins, or `-1` if $A$ cannot be formed.

<details>
<summary>Solution</summary>

### Why this approach

Unbounded knapsack with every item's cost equal to one. Let $dp[x]$ be the minimum number of coins summing to $x$, with $dp[0] = 0$ and everything else infinite. For each amount in increasing order, try every denomination:

$$dp[x] = \min_{c \le x} \big(dp[x-c] + 1\big).$$

Increasing order is what makes it *unbounded*: when $dp[x]$ consults $dp[x-c]$, that entry may already have used the same coin, which is allowed. Iterating denominations outside the amount loop would give the same result here but is a habit worth breaking - it silently becomes the 0/1 pattern if you later move the loop.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, amount;
    cin >> n >> amount;

    vector<int> coin(n);
    for (int i = 0; i < n; ++i) cin >> coin[i];

    const int INF = 1000000000;
    vector<int> dp(amount + 1, INF);
    dp[0] = 0;

    for (int x = 1; x <= amount; ++x)
        for (int i = 0; i < n; ++i)
            if (coin[i] <= x && dp[x - coin[i]] + 1 < dp[x])
                dp[x] = dp[x - coin[i]] + 1;

    cout << (dp[amount] == INF ? -1 : dp[amount]) << '\n';
    return 0;
}
```

**Input**

```text
3 11
1 2 5
```

**Output**

```text
3
```

$5 + 5 + 1$ uses three coins; no two coins sum to $11$.

**Complexity.** $O(nA)$ time, $O(A)$ memory.

### The trap

The `INF + 1` addition. When `dp[x - coin[i]]` is `INF`, the comparison `INF + 1 < dp[x]` is false, so the value is not copied - correct, but only by luck of the comparison. If the code instead wrote `dp[x] = min(dp[x], dp[x-c] + 1)` with `dp[x]` initialised to `INT_MAX`, the addition overflows to a negative number and `min` selects it. Use a sentinel like $10^{9}$ that cannot overflow when incremented.

The second trap is the greedy. "Take the largest coin that fits" fails on denominations $\{1, 3, 4\}$ and amount $6$: greedy takes $4 + 1 + 1$, while $3 + 3$ is better.

</details>

---

## 8. The Vault Combination

> **Statement.** A vault opens when a subset of $n$ weighted discs has total weight exactly $T$. Every disc may be used at most once. Decide whether such a subset exists. Here $n \le 2000$, $T \le 10^{6}$, and each weight is at most $10^{6}$.
>
> **Input.** The first line has $n$ and $T$; the second line has the $n$ weights.
>
> **Output.** `YES` if some subset sums to $T$, otherwise `NO`.

<details>
<summary>Solution</summary>

### Why this approach

Boolean 0/1 knapsack: `reach[x]` is true when some subset of the discs processed so far sums to $x$. Process discs one at a time, and for each disc update the reachable set by shifting it:

$$reach[x] \mathrel{|}= reach[x - w]$$

The critical detail is the **direction** of the inner loop. Descending from $T$ to $w$ ensures `reach[x-w]` still refers to the previous disc, so each disc is used at most once. Ascending makes it unbounded.

The bitset version is the same recurrence with the loop hidden in hardware: `bs |= bs << w`. It is $64$ times faster and shorter, but it loses the ability to answer "which subset", so the array version is worth understanding first.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, target;
    cin >> n >> target;

    vector<char> reach(target + 1, 0);
    reach[0] = 1;

    for (int i = 0; i < n; ++i) {
        int w;
        cin >> w;
        if (w > target) continue;
        for (int x = target; x >= w; --x)
            if (reach[x - w]) reach[x] = 1;
    }

    cout << (reach[target] ? "YES" : "NO") << '\n';
    return 0;
}
```

**Input**

```text
5 9
3 34 4 12 5
```

**Output**

```text
YES
```

The discs $4$ and $5$ sum to $9$. The disc of weight $34$ exceeds the target and is skipped.

**Complexity.** $O(nT)$ time, $O(T)$ memory.

### The trap

The loop direction, as above. Ascending order turns this into unbounded knapsack, and on the sample it would still print `YES` (because $4+5$ works either way) - which is exactly why this bug survives local testing and fails on the judge.

The second trap is the `w > target` skip. It is not an optimisation: without it, `reach[x - w]` indexes a negative position when $w > T$.

</details>

---

## 9. The Scaffolding Detour

> **Statement.** A maintenance robot crosses a rooftop of $r$ rows and $c$ columns from the north-west corner to the south-east corner, moving only east or south. Some cells are occupied by scaffolding and cannot be crossed. Count the routes, modulo $10^{9}+7$. Here $r, c \le 1000$.
>
> **Input.** The first line has $r$ and $c$; the next $r$ lines each contain $c$ characters, `.` for a free cell and `#` for scaffolding.
>
> **Output.** The number of routes modulo $10^{9}+7$.

<details>
<summary>Solution</summary>

### Why this approach

Grid DP with a forced zero on blocked cells:

$$dp[i][j] = \begin{cases} 0 & \text{blocked} \\ dp[i-1][j] + dp[i][j-1] & \text{otherwise} \end{cases}$$

with $dp[0][0] = 1$ when the start is free. The blocked test must come *before* the start assignment, or a blocked start still produces a route.

Since only the current and previous row are ever read, two rows of length $c$ suffice; at $c = 1000$ that is $16$ KB.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007LL;

int main() {
    int r, c;
    cin >> r >> c;

    vector<string> grid(r);
    for (int i = 0; i < r; ++i) cin >> grid[i];

    vector<long long> prev(c, 0), cur(c, 0);

    for (int i = 0; i < r; ++i) {
        for (int j = 0; j < c; ++j) {
            if (grid[i][j] == '#') { cur[j] = 0; continue; }
            if (i == 0 && j == 0) { cur[j] = 1; continue; }
            long long fromAbove = (i > 0) ? prev[j] : 0;
            long long fromLeft = (j > 0) ? cur[j - 1] : 0;
            cur[j] = (fromAbove + fromLeft) % MOD;
        }
        swap(prev, cur);
    }

    cout << prev[c - 1] << '\n';
    return 0;
}
```

**Input**

```text
3 4
....
.#..
....
```

**Output**

```text
4
```

There are $\binom{5}{2} = 10$ routes on an empty $3 \times 4$ grid, and $6$ of them pass through the blocked cell at row $2$, column $2$ - two routes reach it and three continue - leaving $4$.

**Complexity.** $O(rc)$ time, $O(c)$ memory.

### The trap

Reading the answer from `cur` instead of `prev`. After the final `swap`, the last row lives in `prev`; `cur` holds the row before it. On a one-row grid the two differ completely, and on larger grids the difference is one row of routes - plausible-looking and wrong.

The second trap is the order of the blocked check and the start assignment. If `dp[0][0] = 1` runs first and the cell is a wall, the zeroing never happens.

</details>

---

## 10. The Altitude Survey

> **Statement.** A survey records altitudes along a trail in the order they were measured. Find the longest group of measurements that can be kept in order while strictly increasing. Here $n \le 200{,}000$.
>
> **Input.** The first line has $n$; the second line has the $n$ altitudes.
>
> **Output.** The length of the longest strictly increasing subsequence.

<details>
<summary>Solution</summary>

### Why this approach

At $n = 200{,}000$ the $O(n^{2})$ DP is hopeless, so use patience sorting: maintain `tails`, where `tails[k]` is the smallest achievable tail of an increasing subsequence of length $k+1$. For each value, `lower_bound` finds the first tail that is at least as large, and replacing it keeps every tail as small as possible. If no such tail exists, the element extends the longest chain.

`lower_bound` (not `upper_bound`) is what makes it *strict*: a tail equal to the current value is replaced, not extended.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;

    vector<int> tails;
    tails.reserve(n);

    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        auto it = lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }

    cout << tails.size() << '\n';
    return 0;
}
```

**Input**

```text
7
3 1 4 1 5 9 2
```

**Output**

```text
4
```

$3, 4, 5, 9$ is increasing and has length four; $1, 4, 5, 9$ also works. No length-five subsequence exists.

**Complexity.** $O(n \log n)$ time, $O(n)$ memory.

### The trap

Printing the array instead of its size. `tails` after this input is `1 2 5 9`, which happens to be increasing here - but it is not a subsequence of the input, and printing it would produce the right count with the wrong meaning.

The second trap is `upper_bound`. With the duplicate $1$ in the input, `upper_bound` permits two equal elements in a "strictly increasing" chain and returns $5$; `lower_bound` returns $4$.

</details>

---

## 11. The Shift Roster

> **Statement.** A hospital must assign $n$ doctors to $n$ wards, one each. Assigning doctor $i$ to ward $j$ costs $c_{ij}$ in overtime. Find the cheapest assignment. Here $n \le 20$ and $c_{ij} \le 10^{6}$.
>
> **Input.** The first line has $n$; the next $n$ lines each contain $n$ integers.
>
> **Output.** The minimum total cost.

<details>
<summary>Solution</summary>

### Why this approach

The set of filled wards is the state, and the number of doctors already placed is its popcount:

$$dp[mask] = \text{minimum cost of the first } \text{popcount}(mask) \text{ doctors filling } mask .$$

The transition places doctor $k = \text{popcount}(mask)$ into any free ward. That single line is why the table is one-dimensional: the doctor index does not need its own dimension.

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
        int doctor = __builtin_popcount(mask);
        if (doctor == n) continue;
        for (int ward = 0; ward < n; ++ward)
            if (!(mask >> ward & 1)) {
                int nxt = mask | (1 << ward);
                dp[nxt] = min(dp[nxt], dp[mask] + cost[doctor][ward]);
            }
    }

    cout << dp[full - 1] << '\n';
    return 0;
}
```

**Input**

```text
3
4 1 3
2 0 5
3 2 2
```

**Output**

```text
5
```

Doctor $1$ takes ward $2$ (cost $1$), doctor $2$ takes ward $1$ (cost $2$), doctor $3$ takes ward $3$ (cost $2$), total $5$.

**Complexity.** $O(n 2^{n})$ time, $O(2^{n})$ memory.

### The trap

Assigning "cheapest ward first" greedily. On this matrix the greedy takes doctor $1 \to$ ward $2$ (cost $1$), then doctor $2 \to$ ward $1$ (cost $2$), then doctor $3 \to$ ward $2$ - already taken - so it falls back to ward $3$ (cost $2$), total $5$. Greedy survives this sample and dies on others; the DP is the only reliable answer.

The second trap is the reachability check. Without it, `INF + cost` is computed for unreachable masks, and with a larger sentinel that sum overflows to negative and becomes the new minimum.

</details>

---

## 12. The Guest List

> **Statement.** A host has $n$ guests and knows which pairs dislike each other. An invitation set is *peaceful* if it contains no disliking pair; the empty set counts. Count the peaceful sets. Here $n \le 20$.
>
> **Input.** The first line has $n$ and $m$; the next $m$ lines each contain two integers describing a disliking pair.
>
> **Output.** The number of peaceful invitation sets.

<details>
<summary>Solution</summary>

### Why this approach

A peaceful set is an independent set of the conflict graph. With $n \le 20$ there are $2^{n}$ sets, and each can be tested in $O(n)$ using a bitmask of neighbours per vertex: `mask` is peaceful iff no vertex in it has a neighbour in it.

Testing all masks is $O(n 2^{n}) = 2 \times 10^{7}$ operations at $n = 20$ - acceptable, and simpler than an incremental DP. An incremental version, `ok[mask] = ok[mask ^ low] && (adj[v] & (mask ^ low)) == 0`, is $O(2^{n})$ and is the better habit.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;

    vector<int> adj(n, 0);
    for (int i = 0; i < m; ++i) {
        int u, v;
        cin >> u >> v;
        --u; --v;
        adj[u] |= 1 << v;
        adj[v] |= 1 << u;
    }

    int full = 1 << n;
    vector<char> ok(full, 0);
    ok[0] = 1;

    for (int mask = 1; mask < full; ++mask) {
        int low = mask & -mask;
        int v = __builtin_ctz(mask);
        ok[mask] = ok[mask ^ low] && ((adj[v] & (mask ^ low)) == 0);
    }

    long long total = 0;
    for (int mask = 0; mask < full; ++mask) total += ok[mask];

    cout << total << '\n';
    return 0;
}
```

**Input**

```text
4 3
1 2
2 3
3 4
```

**Output**

```text
8
```

The eight peaceful sets are $\{\}$, $\{1\}$, $\{2\}$, $\{3\}$, $\{4\}$, $\{1,3\}$, $\{1,4\}$ and $\{2,4\}$. Sets like $\{1,2\}$ or $\{3,4\}$ contain a disliking pair.

**Complexity.** $O(2^{n})$ time and memory.

### The trap

Dividing the edge count by two or otherwise "correcting" for double counting. The adjacency is symmetric, but the test only asks whether a neighbour is present - a symmetric mask produces the same boolean either way - so no correction is needed. Applying one silently converts every pair into a non-conflict.

The second trap is counting only non-empty sets, or forgetting that the empty set is peaceful. The sample is designed to catch both: the answer $8$ includes $\{\}$.

</details>

---

## 13. The Pipeline Order

> **Statement.** A pipeline multiplies $n$ matrices with dimensions $p_0 \times p_1, \dots, p_{n-1} \times p_n$. Multiplying an $a \times b$ by a $b \times c$ matrix costs $abc$ scalar multiplications. Choose the parenthesisation with the smallest cost. Here $n \le 300$.
>
> **Input.** The first line has $n$; the second line has $n+1$ integers $p_0 \dots p_n$.
>
> **Output.** The minimum number of scalar multiplications.

<details>
<summary>Solution</summary>

### Why this approach

Interval DP. The last multiplication performed splits the chain at some $k$:

$$dp[l][r] = \min_{l \le k < r} \big(dp[l][k] + dp[k+1][r] + p_l p_{k+1} p_{r+1}\big),$$

with $dp[i][i] = 0$. Fill by increasing interval length so both sub-intervals are ready. The $O(n^{3})$ cost is $2.7 \times 10^{7}$ at $n = 300$.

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
            for (int k = l; k < r; ++k)
                dp[l][r] = min(dp[l][r],
                               dp[l][k] + dp[k + 1][r] + p[l] * p[k + 1] * p[r + 1]);
        }

    cout << dp[0][n - 1] << '\n';
    return 0;
}
```

**Input**

```text
3
2 3 4 5
```

**Output**

```text
64
```

$(A B) C$ costs $2 \cdot 3 \cdot 4 = 24$ for the first join and $2 \cdot 4 \cdot 5 = 40$ for the second, total $64$, beating $A (B C)$ at $90$.

**Complexity.** $O(n^{3})$ time, $O(n^{2})$ memory.

### The trap

Filling the table with two nested loops over $l$ and $r$ instead of by length. `dp[l][k]` and `dp[k+1][r]` must already be computed, and only the length order guarantees that.

The second trap is the third factor's index: the right block spans matrices $k+1 \dots r$, whose combined size is $p_{k+1} \times p_{r+1}$. Writing `p[r]` instead of `p[r+1]` undercounts every join and still produces a monotone-looking table.

</details>

---

## 14. The Digit Sums

> **Statement.** An auditor wants to know how many integers from $0$ to $N$ have digits summing to exactly $S$. Leading zeros are not digits, but they contribute nothing, so they may be ignored. Here $N \le 10^{18}$ and $S \le 162$.
>
> **Input.** Two integers $N$ and $S$.
>
> **Output.** The count of integers in $[0, N]$ with digit sum $S$.

<details>
<summary>Solution</summary>

### Why this approach

Digit DP over the decimal representation, with the sum as the extra state and a `tight` flag released once the prefix drops below $N$'s prefix:

```text
go(pos, sum, tight)
```

Each call tries every digit up to `D[pos]` when tight, or up to $9$ otherwise. Leading zeros add $0$ to the sum, so no `started` flag is needed - this is one of the cases where the condition is insensitive to them.

The table must be sized for the sums the recursion actually visits, which can exceed $S$ before the prune takes effect - $9 \cdot 19 = 171$ is the safe bound.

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
50 5
```

**Output**

```text
6
```

The numbers are $5$, $14$, $23$, $32$, $41$ and $50$.

**Complexity.** $O(19 \cdot 171 \cdot 2 \cdot 10)$ time, about $60$ KB of memo.

### The trap

The `tight && d == lim` expression. When tight, `lim` is $N$'s digit and the test is correct; when not tight, `lim` is $9$ and the test would wrongly keep the state tight if the digit happened to be $9$. The `tight &&` guard is what prevents that.

The second trap is `sum > targetSum` placed after the base case. It must come first: a state that has already overshot can never recover, and pruning it early also guarantees the memo never indexes beyond `targetSum`.

</details>

---

## 15. The Row of Coins

> **Statement.** A row of $n$ coins lies on a table, values $a_1 \dots a_n$. Two players alternate; each takes either the leftmost or the rightmost remaining coin. Both play optimally for their own total. What is the largest total the first player can guarantee? Here $n \le 2000$ and each value is at most $10^{6}$.
>
> **Input.** The first line has $n$; the second line has the $n$ values.
>
> **Output.** The maximum total obtainable by the first player.

<details>
<summary>Solution</summary>

### Why this approach

Track the **advantage** rather than two totals. With $dp[l][r]$ the advantage of the player to move on the interval $[l, r]$,

$$dp[l][r] = \max\big(a_l - dp[l+1][r],\ a_r - dp[l][r-1]\big), \qquad dp[i][i] = a_i .$$

If $S$ is the total, the first player's score is $(S + dp[0][n-1])/2$: the two scores sum to $S$ and differ by the advantage. One table, $O(n^{2})$.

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
3 9 1 2
```

**Output**

```text
11
```

The first player takes the $2$, leaving $3, 9, 1$; whatever the second player takes, the first takes the $9$, finishing with $11$ of the $15$ available.

**Complexity.** $O(n^{2})$ time and memory.

### The trap

Reading "both play optimally" as "both maximise the number of coins". Optimising the count is trivially $\lceil n/2 \rceil$ coins and says nothing about which ones; the DP must optimise value.

The second trap is the divide. `(total + dp[0][n-1]) / 2` is exact because both terms have the same parity; splitting the division as `total/2 + dp[0][n-1]/2` truncates twice and can lose one.

</details>

---

## 16. The Shared Archive

> **Statement.** Two backup tapes contain strings of symbols of lengths up to $5000$. A *common subsequence* is a sequence of symbols appearing in both tapes in the same order, not necessarily contiguously. Find the length of the longest one. Here both lengths are at most $5000$.
>
> **Input.** Two lines, each a string without spaces.
>
> **Output.** The length of the longest common subsequence.

<details>
<summary>Solution</summary>

### Why this approach

The classic two-string DP:

$$dp[i][j] = \begin{cases} dp[i-1][j-1] + 1 & s_i = t_j \\ \max\big(dp[i-1][j],\ dp[i][j-1]\big) & \text{otherwise} \end{cases}$$

with $dp[0][\cdot] = dp[\cdot][0] = 0$. The prefix pair $(i, j)$ is the state because the only thing that matters about the past is how much of each string has been consumed - a fact worth pausing on, since it is what makes the problem two-dimensional rather than exponential.

At $5000 \times 5000$ the table has $25$ million entries; with `short` that is $50$ MB, with `int` $100$ MB. Two rows of $O(n)$ also work, since row $i$ depends only on row $i-1$.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    string s, t;
    cin >> s >> t;

    int n = (int)s.size(), m = (int)t.size();
    vector<vector<short>> dp(n + 1, vector<short>(m + 1, 0));

    for (int i = 1; i <= n; ++i)
        for (int j = 1; j <= m; ++j) {
            if (s[i - 1] == t[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
            else dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
        }

    cout << dp[n][m] << '\n';
    return 0;
}
```

**Input**

```text
ABCBDAB
BDCABA
```

**Output**

```text
4
```

`BCBA` occurs in both, and no length-five common subsequence exists.

**Complexity.** $O(nm)$ time, $O(nm)$ memory (or $O(m)$ with two rows).

### The trap

Indexing `s[i]` instead of `s[i-1]`. With one-based DP dimensions and zero-based strings, the off-by-one is invisible on samples where all characters differ (the answer is $0$ either way) and produces shifted matches on real data.

The second trap is the memory choice at the stated bounds: $25$ million `int` entries is $100$ MB, which many judges reject at a $64$ MB limit. Either use `short` (lengths are at most $5000$, which fits) or keep only two rows.

</details>

---

## 17. The Manuscript Repair

> **Statement.** Two versions of a manuscript are given as strings. One edit is an insertion, a deletion, or a substitution of a single character. Find the fewest edits that turn the first string into the second. Here both strings have length at most $5000$.
>
> **Input.** Two lines, each a string without spaces.
>
> **Output.** The minimum number of edits.

<details>
<summary>Solution</summary>

### Why this approach

Same state as the previous problem - a prefix pair - but now the transitions are the three edit operations:

$$dp[i][j] = \begin{cases} dp[i-1][j-1] & s_i = t_j \\ 1 + \min\big(dp[i-1][j-1],\ dp[i-1][j],\ dp[i][j-1]\big) & s_i \ne t_j \end{cases}$$

with $dp[i][0] = i$ and $dp[0][j] = j$. The three terms are substitution, deletion and insertion respectively, and the base cases are "delete everything" and "insert everything".

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    string s, t;
    cin >> s >> t;

    int n = (int)s.size(), m = (int)t.size();
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));

    for (int i = 0; i <= n; ++i) dp[i][0] = i;
    for (int j = 0; j <= m; ++j) dp[0][j] = j;

    for (int i = 1; i <= n; ++i)
        for (int j = 1; j <= m; ++j) {
            if (s[i - 1] == t[j - 1]) dp[i][j] = dp[i - 1][j - 1];
            else dp[i][j] = 1 + min(dp[i - 1][j - 1],
                                    min(dp[i - 1][j], dp[i][j - 1]));
        }

    cout << dp[n][m] << '\n';
    return 0;
}
```

**Input**

```text
kitten
sitting
```

**Output**

```text
3
```

Substitute `k` $\to$ `s`, substitute `e` $\to$ `i`, insert `g`: three edits.

**Complexity.** $O(nm)$ time and memory.

### The trap

Omitting the substitution term. With only insertions and deletions the answer becomes $n + m - 2 \cdot \text{LCS}$, which for `kitten`/`sitting` is $12 - 8 = 4$ rather than $3$ - a difference that only appears when substitution actually helps, so short samples often agree.

The second trap is the base cases. Leaving `dp[0][j]` at zero makes the algorithm believe an empty string already equals any prefix, and the answer collapses toward $0$.

</details>

---

## 18. The Best Stretch

> **Statement.** A sensor records a sequence of temperature changes, positive or negative. Find the largest possible sum of a contiguous stretch of the sequence. Here $n \le 10^{6}$ and values are between $-10^{9}$ and $10^{9}$.
>
> **Input.** The first line has $n$; the second line has the $n$ values.
>
> **Output.** The maximum sum of a non-empty contiguous subarray.

<details>
<summary>Solution</summary>

### Why this approach

Kadane's algorithm: keep `best` = the best sum ending exactly at the current position, and extend or restart:

$$best[i] = \max(a_i,\ best[i-1] + a_i).$$

The whole answer is the maximum over $i$. The state is one number because a subarray ending at $i$ either contains a subarray ending at $i-1$ or is just $a_i$; there is no third option. Total $O(n)$, $O(1)$ memory.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;

    long long best = 0, answer = LLONG_MIN;
    bool any = false;

    for (int i = 0; i < n; ++i) {
        long long x;
        cin >> x;
        best = any ? max(x, best + x) : x;
        any = true;
        answer = max(answer, best);
    }

    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
9
-2 1 -3 4 -1 2 1 -5 4
```

**Output**

```text
6
```

The stretch $4, -1, 2, 1$ sums to $6$.

**Complexity.** $O(n)$ time, $O(1)$ memory.

### The trap

Initialising `answer` to $0$. That is correct only if the empty subarray is allowed; when every value is negative the answer is the largest single value, and $0$ is wrong. The `any` flag above exists precisely to handle the first element without assuming anything.

The second trap is overflow: with $n = 10^{6}$ and values near $10^{9}$, the sum of a whole array reaches $10^{15}$, which needs `long long`.

</details>

---

## 19. The Night Watch

> **Statement.** A street has $n$ houses in a row, each with a valuables total. A thief may rob houses, but cannot rob two adjacent houses on the same night. Maximise the total taken. Here $n \le 10^{6}$ and values are non-negative.
>
> **Input.** The first line has $n$; the second line has the $n$ values.
>
> **Output.** The maximum total.

<details>
<summary>Solution</summary>

### Why this approach

Two states per house: `take` (rob it) and `skip` (do not). Then

```text
take = skip + value
skip = max(skip, take)     // using the previous values
```

computed with two rolling variables. Equivalently, `dp[i] = max(dp[i-1], dp[i-2] + a[i])`, which is the same recurrence written over a longer window.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;

    long long takePrev = 0, skipPrev = 0;

    for (int i = 0; i < n; ++i) {
        long long value;
        cin >> value;

        long long take = skipPrev + value;
        long long skip = max(skipPrev, takePrev);

        takePrev = take;
        skipPrev = skip;
    }

    cout << max(takePrev, skipPrev) << '\n';
    return 0;
}
```

**Input**

```text
5
2 7 9 3 1
```

**Output**

```text
12
```

Houses $1$, $3$ and $5$ give $2 + 9 + 1 = 12$.

**Complexity.** $O(n)$ time, $O(1)$ memory.

### The trap

Updating `skipPrev` before `take` is computed. `take` needs the *previous* `skip`, so the order of the two assignments matters, and swapping them gives a recurrence that quietly allows two adjacent houses.

The second trap is assuming the answer is `max(takePrev, skipPrev)` without considering that a house may be skipped for a better later house - which the recurrence does handle, but only if `skip` takes the maximum over both previous states rather than just `skipPrev`.

</details>

---

## 20. The Packing Problem

> **Statement.** A courier has a bag of capacity $W$ and $n$ parcels, each with a weight and a value. Each parcel may be taken at most once, and the total weight must not exceed $W$. Maximise the total value. Here $n \le 2000$, $W \le 10^{6}$, weights up to $W$, values up to $10^{6}$.
>
> **Input.** The first line has $n$ and $W$; the next $n$ lines each contain a weight and a value.
>
> **Output.** The maximum total value.

<details>
<summary>Solution</summary>

### Why this approach

0/1 knapsack, one-dimensional: `dp[c]` is the best value achievable with capacity exactly at most $c$. For each parcel, scan capacities **downwards** so the parcel is used at most once:

```text
for c = W down to weight:
    dp[c] = max(dp[c], dp[c - weight] + value)
```

Downward order means `dp[c - weight]` still refers to the state before this parcel, which is exactly the 0/1 condition. Ascending order would allow the same parcel repeatedly.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, W;
    cin >> n >> W;

    vector<long long> dp(W + 1, 0);

    for (int i = 0; i < n; ++i) {
        int weight;
        long long value;
        cin >> weight >> value;
        if (weight > W) continue;
        for (int c = W; c >= weight; --c)
            dp[c] = max(dp[c], dp[c - weight] + value);
    }

    cout << dp[W] << '\n';
    return 0;
}
```

**Input**

```text
4 7
1 1
3 4
4 5
5 7
```

**Output**

```text
9
```

Taking the parcels of weight $3$ (value $4$) and weight $4$ (value $5$) fills the bag exactly and gives $9$.

**Complexity.** $O(nW)$ time, $O(W)$ memory.

### The trap

Confusing "capacity exactly $c$" with "capacity at most $c$". Initialising the whole table to $0$ and never using negative infinities is correct *only* for the "at most" formulation, which is what `dp[W]` answers. If the statement asks for an exact fill, unreachable capacities must be $-1$ or $-\infty$, and `dp[W]` may then be undefined.

The second trap is `dp[c]` being read after an update in the same parcel's loop - the ascending-order bug. It is the same mistake as §8, and the same two-line fix.

</details>

---

## Key Takeaways

1. The constraint list is the first thing to read: $10^{12}$ means $\sqrt{n}$ enumeration, $10^{6}$ means a linear sieve, $10^{18}$ means digit DP or binary exponentiation.
2. Modular answers need every intermediate reduced, and a sentinel that survives being incremented.
3. Binomial coefficients are a factorial table plus one modular inverse - and the inverse table is what makes repeated queries cheap.
4. Counting problems often reduce to a closed form (compositions, derangements, lattice routes) before any DP is needed.
5. Loop direction encodes the problem: descending = 0/1, ascending = unbounded.
6. When a set is the state, `popcount` can replace an entire dimension.
7. Interval DP is filled by length; digit DP is filled by position with a tight flag.
8. Interval games are best solved on the score *difference*, not on two scores.
9. String DPs are prefix-pair DPs; the only thing that matters about the past is how much of each string is consumed.
10. Every problem in this set has a one-line invariant that makes the recurrence obvious. Find the invariant before writing the loops.

---

## Common Mistakes & Pitfalls

| Symptom | Where it comes from | Fix |
|---|---|---|
| answer one too large | totient pair count includes $(1,1)$ | subtract the degenerate pair |
| `a^0 mod 1` returns $1$ | accumulator started at $1$ | start at `1 % m` |
| factorial query too slow | modular inverse recomputed per query | inverse factorial table |
| unbounded knapsack in a 0/1 problem | ascending capacity loop | loop downwards |
| routes through a wall | blocked check after the start assignment | check first |
| LIS off by one on duplicates | `upper_bound` used | `lower_bound` |
| bitmask DP misses assignments | worker index not derived from `popcount` | `popcount(mask)` |
| partition counted many times | group chosen arbitrarily | strip the lowest set bit |
| interval DP reads zeros | filled by $(l, r)$ instead of length | fill by length |
| digit DP overcounts | leading zeros treated as digits | `started` flag or sentinel |
| edit distance too large | substitution term missing | include all three transitions |
| maximum subarray wrong on all-negative input | `answer` initialised to $0$ | initialise to the first element |
| LCS memory limit | full `int` table at $5000^{2}$ | `short`, or two rows |
| overflow in products | multiplication before reduction | reduce after every operation |

---

## Practice Problems

**Solved in this topic**

| # | Problem | Core idea | Difficulty |
|---|---|---|---|
| 1 | The Divisor Census | divisor pairs up to $\sqrt{n}$ | easy |
| 2 | The Power Tower | binary exponentiation | easy |
| 3 | The Coprime Census | totient sieve, pair counting | medium |
| 4 | The Lattice Routes | binomial coefficients mod $p$ | medium |
| 5 | The Staircase Partitions | stars and bars | medium |
| 6 | The Hat Check | derangement recurrence | medium |
| 7 | The Coin Drawer | unbounded knapsack | easy |
| 8 | The Vault Combination | 0/1 subset sum | easy |
| 9 | The Scaffolding Detour | grid DP, rolling rows | easy |
| 10 | The Altitude Survey | LIS in $O(n \log n)$ | medium |
| 11 | The Shift Roster | assignment by bitmask | medium |
| 12 | The Guest List | independent-set counting | medium |
| 13 | The Pipeline Order | matrix-chain interval DP | medium |
| 14 | The Digit Sums | digit DP | medium |
| 15 | The Row of Coins | interval game on the advantage | medium |
| 16 | The Shared Archive | LCS, memory discipline | medium |
| 17 | The Manuscript Repair | edit distance | medium |
| 18 | The Best Stretch | Kadane | easy |
| 19 | The Night Watch | two-state house DP | easy |
| 20 | The Packing Problem | 0/1 knapsack | easy |

**Unsolved**

Topic 11 contains fifty further problems at the same level, with no solutions. Work through them in the order given: they are arranged by technique, and each group adds one idea to the group before it.

---

## Next Up

Topic 11 is the Level 3 unsolved set: fifty problems, constraints included, solutions deliberately absent. Treat it as a mock contest bank - ten problems per sitting, no editorial, and a written note of which invariant you found for each one.


