# Topic 08 — Meet in the Middle

Some search spaces are just small enough to split. If $n=40$, enumerating all $2^{40}$ subsets is impossible: about one trillion states. But $2^{20}$ is only about one million. Meet-in-the-middle enumerates two halves separately and combines them, turning an exponential problem into two smaller exponential problems plus a logarithmic or linear merge.

The technique is not a general algorithm. It is a way to reorganise a brute force:

1. split the input into two halves;
2. enumerate every state of each half;
3. sort, hash, or two-pointer the second half;
4. for each state of the first half, find the compatible states of the second.

This topic uses the pattern for subset sums, knapsack, four-array sums, range counting, and balanced partitioning.

> **Prerequisites:** recursion, bitmasks, sorting, binary search, and `unordered_map`.
>
> **You will be able to:** enumerate all subset sums of a half, combine two halves with `lower_bound`, count subsets in a range, solve a four-array sum, and find the best partition of up to 40 items.

---

## 1. Why splitting works

For $n$ items, there are $2^n$ subsets. The identity

$$2^n = 2^{n/2} \cdot 2^{n/2}$$

is not useful by itself: the product is still $2^n$. The gain comes from **combining** the two halves without comparing every pair.

If the target is a sum, sort the second half. For each sum from the first half, binary search the second half for the complement. The cost becomes

$$O(2^{n/2} \log 2^{n/2}) = O(n \cdot 2^{n/2}),$$

which is practical for $n \le 40$. For $n=40$, $2^{20} \approx 1.05 \cdot 10^{6}$, and sorting a million numbers is routine.

The same idea applies to counting, maximising, minimising, and range queries. The merge step changes; the split does not.

---

## 2. Enumerating subset sums

The simplest generator is recursive. At each index, either exclude the item or include it.

```cpp
void gen(const vector<long long>& a, int l, int r,
         vector<long long>& out, long long sum = 0) {
    if (l == r) {
        out.push_back(sum);
        return;
    }
    gen(a, l + 1, r, out, sum);
    gen(a, l + 1, r, out, sum + a[l]);
}
```

The empty subset is included: it corresponds to taking the `sum` branch at every level. That is usually correct for subset-sum problems, but read the statement. If the problem asks for non-empty subsets, remove the zero after generation.

For $n \le 40$, each half has at most $2^{20}$ sums. A `vector<long long>` with a million entries is about 8 MB, which is fine. Two halves together are about 16 MB, plus sorting overhead.

A bitmask generator is also possible:

```cpp
for (int mask = 0; mask < (1 << len); ++mask) {
    long long sum = 0;
    for (int i = 0; i < len; ++i)
        if (mask & (1 << i)) sum += a[l + i];
    out.push_back(sum);
}
```

This is $O(2^{len} \cdot len)$, slower than the recursive generator but easier to modify for non-sum states.

---

## 3. Counting subsets with a target sum

Split the array at `mid`. Generate all sums of the left half and the right half. Sort the right half. For each left sum $x$, the right sums that complete the target are exactly $target-x$. The number of such sums is

```cpp
upper_bound(right, target - x) - lower_bound(right, target - x)
```

because equal values form a contiguous range in a sorted vector. Add this count for every left sum.

The total is the number of pairs of subsets, one from each half, whose sums add to the target. Each pair corresponds to exactly one subset of the original array, so the count is correct.

---

## 4. Solved Problem 1 — The Lock Combination

> **Statement.** A lock has $n$ switches. Switch $i$ contributes $a_i$ to the lock's total. The lock opens when the total contribution is exactly $k$. Count the number of switch settings that open the lock. Each switch is either off or on, and the empty setting is allowed.
>
> The first line contains $n$ and $k$. The second line contains $n$ integers. Here $1 \le n \le 40$ and $|a_i|,|k| \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Enumerate all subset sums of the first half and the second half. Sort the second half. For each first-half sum, binary search how many second-half sums equal `k - first`. Summing those counts gives the number of valid full subsets.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

void gen(const vector<long long>& a, int l, int r,
         vector<long long>& out, long long sum = 0) {
    if (l == r) {
        out.push_back(sum);
        return;
    }
    gen(a, l + 1, r, out, sum);
    gen(a, l + 1, r, out, sum + a[l]);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long k;
    cin >> n >> k;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    int mid = n / 2;
    vector<long long> left, right;
    gen(a, 0, mid, left);
    gen(a, mid, n, right);
    sort(right.begin(), right.end());

    long long answer = 0;
    for (long long x : left) {
        long long need = k - x;
        answer += upper_bound(right.begin(), right.end(), need)
                - lower_bound(right.begin(), right.end(), need);
    }
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
5 5
1 2 3 4 5
```

**Output**

```text
3
```

The subsets summing to $5$ are $\{5\}$, $\{1,4\}$, and $\{2,3\}$.

**Complexity.** $O(2^{n/2} \log 2^{n/2})$ time and $O(2^{n/2})$ memory.

### The trap

Forgetting the empty subset. It is generated by both halves and is a valid setting if $k=0$. If the problem excludes empty subsets, subtract one from the answer when $k=0$.

The second trap is using `int` for the count. There can be up to $2^{40}$ valid subsets, which fits in `long long` but not in `int`.

</details>

---

## 5. Maximising a subset sum under a limit

A 0/1 knapsack with $n \le 40$ and no useful value dimension is a subset-sum optimisation. Generate both halves, sort the right half, and for each left sum find the largest right sum that does not exceed the remaining capacity.

```cpp
for (long long x : left) {
    auto it = upper_bound(right.begin(), right.end(), capacity - x);
    if (it != right.begin()) {
        --it;
        best = max(best, x + *it);
    }
}
```

The `upper_bound` returns the first value greater than the limit. Decrementing gives the largest value at most the limit. The `it != begin()` check avoids dereferencing before the start when every right sum is too large.

---

## 6. Solved Problem 2 — The Cargo Limit

> **Statement.** A cargo plane can carry at most $S$ kilograms. There are $n$ containers, each with a weight. Choose a subset of containers whose total weight is as large as possible without exceeding $S$. Report the maximum total weight.
>
> The first line contains $n$ and $S$. The second line contains $n$ integers. Here $1 \le n \le 40$ and $0 \le weight_i, S \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Enumerate all subset weights of both halves. Sort the right half. For each left weight, binary search the largest right weight that fits in the remaining capacity. The maximum of `left + right` over all left weights is the answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

void gen(const vector<long long>& a, int l, int r,
         vector<long long>& out, long long sum = 0) {
    if (l == r) {
        out.push_back(sum);
        return;
    }
    gen(a, l + 1, r, out, sum);
    gen(a, l + 1, r, out, sum + a[l]);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long S;
    cin >> n >> S;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    int mid = n / 2;
    vector<long long> left, right;
    gen(a, 0, mid, left);
    gen(a, mid, n, right);
    sort(right.begin(), right.end());

    long long best = 0;
    for (long long x : left) {
        auto it = upper_bound(right.begin(), right.end(), S - x);
        if (it != right.begin()) {
            --it;
            best = max(best, x + *it);
        }
    }
    cout << best << '\n';
    return 0;
}
```

**Input**

```text
5 10
4 8 3 5 2
```

**Output**

```text
10
```

The subset $\{8,2\}$ has total $10$. The subset $\{3,5,2\}$ also has total $10$.

**Complexity.** $O(2^{n/2} \log 2^{n/2})$ time and $O(2^{n/2})$ memory.

### The trap

Using `lower_bound` instead of `upper_bound`. `lower_bound` returns the first value **at least** the limit, which may be too large. You want the largest value **at most** the limit, so `upper_bound` followed by a decrement is correct.

The second trap is not checking `it != begin()`. If all right sums exceed the remaining capacity, the decrement is invalid.

</details>

---

## 7. Four-array sums

Meet-in-the-middle is not limited to subsets. Given four arrays $A,B,C,D$ of length $n$, count quadruples with

$$A[i]+B[j]+C[k]+D[l]=0.$$

Generate all pair sums $A[i]+B[j]$ and all pair sums $C[k]+D[l]$. Sort the second list. For each sum $x$ in the first list, count occurrences of $-x$ in the second. The cost is $O(n^2 \log n)$ instead of $O(n^4)$.

The same trick solves four-variable equations, four-sum problems, and pair-of-pairs counting. The split is by **variables**, not by array halves.

---

## 8. Solved Problem 3 — The Four-Way Pact

> **Statement.** Four guilds each have $n$ members with a skill value. A pact is a choice of one member from each guild such that the four skill values sum to zero. Count the number of pacts.
>
> The first line contains $n$. The next four lines each contain $n$ integers, the skill values of one guild. Here $1 \le n \le 1000$ and $|value| \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Split the four guilds into two pairs. Enumerate all $n^2$ sums of the first pair and all $n^2$ sums of the second pair. Sort the second list. For each first-pair sum, binary search how many second-pair sums equal its negation. The total is the number of zero-sum quadruples.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> A(n), B(n), C(n), D(n);
    for (int i = 0; i < n; ++i) cin >> A[i];
    for (int i = 0; i < n; ++i) cin >> B[i];
    for (int i = 0; i < n; ++i) cin >> C[i];
    for (int i = 0; i < n; ++i) cin >> D[i];

    vector<long long> ab, cd;
    ab.reserve(n * n);
    cd.reserve(n * n);
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < n; ++j) {
            ab.push_back(A[i] + B[j]);
            cd.push_back(C[i] + D[j]);
        }
    sort(cd.begin(), cd.end());

    long long answer = 0;
    for (long long x : ab) {
        long long need = -x;
        answer += upper_bound(cd.begin(), cd.end(), need)
                - lower_bound(cd.begin(), cd.end(), need);
    }
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
2
1 2
-1 -2
0 1
0 -1
```

**Output**

```text
6
```

The six pacts are the combinations whose four values cancel. Pair sums make the count immediate: the first-pair sums are $0,-1,1,0$, and the second-pair sums are $0,-1,1,0$.

**Complexity.** $O(n^2 \log n)$ time and $O(n^2)$ memory.

### The trap

Sorting only one pair list but still scanning the other list linearly for each element. That is $O(n^4)$. The binary search is what reduces the merge to $O(n^2 \log n)$.

The second trap is overflow in the answer. There can be $n^4$ pacts; for $n=1000$ that is $10^{12}$, which needs `long long`.

</details>

---

## 9. Counting sums in a range

The same sorted-half technique counts subsets whose sum lies in $[L,R]$. For each left sum $x$, the valid right sums are in `[L - x, R - x]`. The count is the difference of two `upper_bound`/`lower_bound` positions.

```cpp
answer += upper_bound(right, R - x) - lower_bound(right, L - x);
```

This is a small change to the target-sum count and a useful template for “at least” and “at most” variants.

---

## 10. Solved Problem 4 — The Scholarship Range

> **Statement.** A scholarship fund has $n$ donations. A grant is a subset of donations whose total is between $L$ and $R$ inclusive. Count the number of possible grants. The empty subset is allowed.
>
> The first line contains $n$, $L$, and $R$. The second line contains $n$ positive integers. Here $1 \le n \le 40$ and $0 \le L \le R \le 10^{12}$.

<details>
<summary>Solution</summary>

### Why this approach

Generate all subset sums of both halves and sort the right half. For each left sum $x$, the right sums that keep the total in $[L,R]$ lie in `[L-x, R-x]`. Two binary searches count them. Summing over all left sums gives the answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

void gen(const vector<long long>& a, int l, int r,
         vector<long long>& out, long long sum = 0) {
    if (l == r) {
        out.push_back(sum);
        return;
    }
    gen(a, l + 1, r, out, sum);
    gen(a, l + 1, r, out, sum + a[l]);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long L, R;
    cin >> n >> L >> R;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    int mid = n / 2;
    vector<long long> left, right;
    gen(a, 0, mid, left);
    gen(a, mid, n, right);
    sort(right.begin(), right.end());

    long long answer = 0;
    for (long long x : left) {
        long long low = L - x;
        long long high = R - x;
        answer += upper_bound(right.begin(), right.end(), high)
                - lower_bound(right.begin(), right.end(), low);
    }
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
5 3 5
1 2 3 4 5
```

**Output**

```text
7
```

The subsets with sums $3,4,5$ are: sum $3$: $\{3\}$, $\{1,2\}$; sum $4$: $\{4\}$, $\{1,3\}$; sum $5$: $\{5\}$, $\{1,4\}$, $\{2,3\}$. That is seven.

**Complexity.** $O(2^{n/2} \log 2^{n/2})$ time and $O(2^{n/2})$ memory.

### The trap

Using an inclusive lower bound with `upper_bound`. The lower endpoint must use `lower_bound` (first value at least $L-x$); the upper endpoint must use `upper_bound` (first value greater than $R-x$). Swapping them off by one is the most common range-count bug.

</details>

---

## 11. Balanced partitioning

Given $n$ numbers, split them into two groups with the smallest possible absolute difference. The total is $T$. If one group sums to $x$, the difference is $|T-2x|$. Minimising the difference is equivalent to finding a subset sum as close to $T/2$ as possible.

For $n \le 40$, generate both halves, sort the right half, and for each left sum find the largest right sum that does not exceed $T/2 - left$. The best total is the closest subset sum to $T/2$. The answer is $T - 2 \cdot best$.

---

## 12. Solved Problem 5 — The Balanced Cargo

> **Statement.** A shipment has $n$ containers with weights. Split the containers into two groups so that the absolute difference between the group weights is as small as possible. Report the minimum difference.
>
> The first line contains $n$. The second line contains $n$ positive integers. Here $1 \le n \le 40$ and $1 \le weight_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Let $T$ be the total weight. A partition is determined by the subset assigned to one side. If that subset sums to $x$, the difference is $|T-2x|$, so we want $x$ as close to $T/2$ as possible. Meet-in-the-middle finds the best subset sum not exceeding $T/2$.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

void gen(const vector<long long>& a, int l, int r,
         vector<long long>& out, long long sum = 0) {
    if (l == r) {
        out.push_back(sum);
        return;
    }
    gen(a, l + 1, r, out, sum);
    gen(a, l + 1, r, out, sum + a[l]);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    long long total = 0;
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
        total += a[i];
    }

    int mid = n / 2;
    vector<long long> left, right;
    gen(a, 0, mid, left);
    gen(a, mid, n, right);
    sort(right.begin(), right.end());

    long long target = total / 2;
    long long best = 0;
    for (long long x : left) {
        auto it = upper_bound(right.begin(), right.end(), target - x);
        if (it != right.begin()) {
            --it;
            best = max(best, x + *it);
        }
    }
    cout << total - 2 * best << '\n';
    return 0;
}
```

**Input**

```text
5
1 2 3 4 5
```

**Output**

```text
1
```

The total is $15$. A subset summing to $7$ exists, for example $\{2,5\}$ or $\{3,4\}$, leaving a difference of $1$.

**Complexity.** $O(2^{n/2} \log 2^{n/2})$ time and $O(2^{n/2})$ memory.

### The trap

Using `target = (total + 1) / 2` and then forgetting that the subset can exceed the target. The method above searches only sums at most `total/2`; the complement then covers the other side. If you search both sides, you can double-count or mishandle the odd total.

The second trap is assuming the empty subset is invalid. It is valid for partitioning; it corresponds to putting everything in the other group.

</details>

---

## 13. Complexity and limits

| Problem | Brute force | Meet-in-the-middle |
|---|---|---|
| subset count | $O(2^n)$ | $O(2^{n/2} \log 2^{n/2})$ |
| subset max under limit | $O(2^n)$ | $O(2^{n/2} \log 2^{n/2})$ |
| four-array sum | $O(n^4)$ | $O(n^2 \log n)$ |
| range subset count | $O(2^n)$ | $O(2^{n/2} \log 2^{n/2})$ |
| balanced partition | $O(2^n)$ | $O(2^{n/2} \log 2^{n/2})$ |

For $n=40$, $2^{20} \approx 1.05 \cdot 10^{6}$. A vector of a million `long long` values is about 8 MB. Sorting it takes a fraction of a second. For $n=44$, each half has $2^{22} \approx 4.2 \cdot 10^{6}$ values, about 34 MB per half, which may still pass with a generous memory limit.

For $n=50$, each half has $2^{25} \approx 33$ million values, about 268 MB per half. That is usually too much. Meet-in-the-middle is a tool for $n$ around 40, not 50.

---

## 14. Unsolved problems

Five problems: two subset-sum variants, one four-array variant, one range count, and one optimisation.

### 14.1 The Exact Donation

> Given $n$ positive integers and a target $k$, count the subsets whose sum is exactly $k$. Here $1 \le n \le 40$.

### 14.2 The Best Fit

> Given $n$ items with weights and a capacity $S$, find the maximum total weight of a subset not exceeding $S$. Here $1 \le n \le 40$.

### 14.3 The Four Equations

> Given four arrays of length $n$, count the quadruples with sum zero. Here $1 \le n \le 1000$.

### 14.4 The Interval Count

> Given $n$ positive integers and bounds $L,R$, count the subsets with sum in $[L,R]$. Here $1 \le n \le 40$.

### 14.5 The Two Teams

> Given $n$ integers, split them into two groups minimizing the absolute difference of the group sums. Here $1 \le n \le 40$.

Problem 14.1 is the target-sum count. Problem 14.2 is the capacity maximisation. Problem 14.3 is the four-array pair-sum trick. Problem 14.4 is the range count. Problem 14.5 is the balanced partition.

---

## Key Takeaways

1. Meet-in-the-middle splits $2^n$ into two halves of about $2^{n/2}$.
2. Enumerate all subset sums of each half recursively or with bitmasks.
3. Sort one half and binary search for the complement from the other.
4. Counting uses `upper_bound - lower_bound`; maximising uses `upper_bound` then decrement.
5. Range counting uses `lower_bound` for the lower endpoint and `upper_bound` for the upper.
6. Four-array sums split by pairs of arrays, not by halves of one array.
7. Balanced partition is a subset sum closest to half the total.
8. The empty subset is generated by default; handle it explicitly if needed.
9. Use `long long` for sums and counts.
10. The method is practical for $n \le 40$, not for $n \ge 50$.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| answer misses empty subset | assumed non-empty | include or exclude deliberately |
| count too large | `int` overflow | use `long long` |
| best fit exceeds capacity | `lower_bound` used | `upper_bound` then decrement |
| range count off by one | endpoint predicates swapped | `lower_bound` low, `upper_bound` high |
| four-sum too slow | scanned both pair lists | sort one and binary search |
| memory limit exceeded | $n$ too large | MITM is for $n \le 40$ |
| duplicate subsets | generated twice | each half chooses each item once |
| partition answer negative | subset above total | search at most `total/2` |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Lock Combination | count subsets with target sum | §4 |
| 2 | The Cargo Limit | max subset sum under capacity | §6 |
| 3 | The Four-Way Pact | four-array zero-sum count | §8 |
| 4 | The Scholarship Range | count subset sums in a range | §10 |
| 5 | The Balanced Cargo | minimum partition difference | §12 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Exact Donation | $n \le 40$ | target-sum count |
| 2 | The Best Fit | $n \le 40$ | max subset under capacity |
| 3 | The Four Equations | $n \le 1000$ | pair sums |
| 4 | The Interval Count | $n \le 40$ | range count |
| 5 | The Two Teams | $n \le 40$ | balanced partition |

---

## Next Up

Batch 2 ends here. Batch 3 adds the Level 5 solved and unsolved problem sets, which combine trees, unimodal optimisation, hashing, hash maps, and meet-in-the-middle into full contest-style problems.
