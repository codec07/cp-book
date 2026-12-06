# Topic 08 — Data Structures Intermediate Part 3: Sliding Window

A sliding window is a promise: everything outside the current interval has already been decided. The left pointer moves forward, the right pointer moves forward, and neither ever moves back. That monotonicity is what turns an $O(n^2)$ scan over all subarrays into an $O(n)$ scan over a changing interval.

The pattern has two faces. In a **fixed** window, the length is given and the window slides one step at a time. In a **variable** window, the right end expands and the left end shrinks until the window satisfies a property. The first is mostly prefix sums and deques; the second is frequency maps and a proof that shrinking never destroys a better answer.

This topic builds both, then adds the counting trick that turns "at most $K$" into "exactly $K$", and the monotonic deque that keeps a window's maximum in constant time.

> **Prerequisites:** arrays, prefix sums, frequency arrays, and the two-pointer idea from sorting and binary search.
>
> **You will be able to:** compute fixed-window sums with prefix sums; maintain a variable window with an add/remove invariant; count subarrays with at most or exactly $K$ distinct values; keep a sliding maximum or minimum with a deque; and run two pointers over sorted event times.

---

## 1. The moving window

A window is a contiguous interval $[l, r]$. The algorithm maintains it with two indices:

- `r` expands the window by including `a[r]`;
- `l` shrinks the window by excluding `a[l]`.

The invariant is a predicate $P(l,r)$ that must hold after every shrink. In a variable-window problem, the loop is:

```cpp
int l = 0;
for (int r = 0; r < n; ++r) {
    add(a[r]);
    while (!valid(l, r)) {
        remove(a[l]);
        ++l;
    }
    answer = max(answer, r - l + 1);
}
```

The crucial property is that `l` never moves backward. If a window ending at `r` is invalid, every window that starts before `l` and ends at `r` is also invalid — otherwise shrinking would not restore validity. For the common predicates (at most $K$ distinct, at most $K$ zeros, sum at most $S$ with positive values), this monotonicity holds.

When the predicate does **not** monotone in that way, the simple two-pointer loop is wrong. A window with negative numbers and a sum constraint is the classic counterexample: removing an element can increase the sum, so a window that is too small may become valid again after more removals. The next sections use only predicates that behave.

The total work is $O(n)$ because each index is added once and removed at most once. The frequency map operations cost $O(1)$ expected time, or $O(\log n)$ if a `map` is used instead of an array.

---

## 2. Fixed windows and prefix sums

When the window length is exactly $k$, the window at position $i$ is $[i-k+1, i]$. Its sum is

$$
S(i) = \text{pref}[i+1] - \text{pref}[i-k+1],
$$

where `pref[j] = a[0] + ... + a[j-1]`. Compute all prefix sums once, then evaluate every window in $O(1)$. The total is $O(n)$.

```cpp
vector<long long> pref(n + 1, 0);
for (int i = 0; i < n; ++i) pref[i + 1] = pref[i] + a[i];

long long best = LLONG_MIN;
for (int i = k; i <= n; ++i) {
    best = max(best, pref[i] - pref[i - k]);
}
```

The same idea computes a fixed-window average, a fixed-window count of a value, or a fixed-window XOR if you replace subtraction with the inverse operation. For sums, subtraction is the inverse; for XOR, it is XOR again; for products, it is division only when the values are invertible, which is why products usually need a segment tree instead.

**Negative values are fine for a fixed window.** The prefix-sum formula does not care about signs. It is the *variable* window with a sum constraint that breaks when values can be negative.

**A running sum instead of a prefix array.** If you only need the current window, add the entering element and subtract the leaving element. This uses $O(1)$ extra memory.

```cpp
long long window = 0;
for (int i = 0; i < n; ++i) {
    window += a[i];
    if (i >= k) window -= a[i - k];
    if (i >= k - 1) best = max(best, window);
}
```

Both versions are correct. The prefix array is easier when you also need arbitrary range sums; the running sum is smaller.

---

## 3. Solved Problem 1 — The Delivery Window

> **Statement.** A courier records the profit of each of $n$ consecutive days. On day $i$ the profit is $a_i$, which may be negative. The courier wants to choose exactly $k$ consecutive days and maximise the total profit over those days. Find that maximum total.
>
> The first line contains $n$ and $k$. The second line contains $a_1, \dots, a_n$. Here $1 \le k \le n \le 2 \cdot 10^{5}$ and $|a_i| \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Every window of length $k$ is determined by its right endpoint. With prefix sums, the sum of the window ending at position `i` is `pref[i+1] - pref[i+1-k]`. Compute all prefix sums once and take the maximum over the $n-k+1$ windows.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll NEG_INF = -(1LL << 62);

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<ll> pref(n + 1, 0);
    for (int i = 0; i < n; ++i) {
        ll x;
        scanf("%lld", &x);
        pref[i + 1] = pref[i] + x;
    }

    ll best = NEG_INF;
    for (int i = k; i <= n; ++i) {
        best = max(best, pref[i] - pref[i - k]);
    }
    printf("%lld\n", best);
    return 0;
}
```

**Input**

```text
8 3
2 -1 4 5 -3 2 6 -2
```

**Output**

```text
8
```

The windows of length `3` have sums `5`, `8`, `6`, `4`, `5`, and `6`. The maximum is `8`, from the days with profits `-1`, `4`, and `5`.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

The first trap is initialising the best sum to zero. If every window is negative, the correct answer is negative, but zero is larger. Use a very small sentinel or initialise with the first window.

The second trap is an off-by-one in the prefix indices. The window ending at array index `i` is `[i-k+1, i]`, which is `pref[i+1] - pref[i-k+1]`. Writing `pref[i] - pref[i-k]` shifts the window one position left.

The third trap is overflow. A window of $2 \cdot 10^{5}$ values near $10^{9}$ can reach $2 \cdot 10^{14}$, which fits `long long` but not `int`.

</details>

---

## 4. Variable windows

A variable window is used when the length is not given; the problem asks for the longest, shortest, or number of windows that satisfy a property. The standard loop expands `r` and shrinks `l` until the property holds.

For "longest subarray with at most $K$ zeros":

```cpp
int l = 0, zeros = 0, best = 0;
for (int r = 0; r < n; ++r) {
    if (a[r] == 0) ++zeros;
    while (zeros > k) {
        if (a[l] == 0) --zeros;
        ++l;
    }
    best = max(best, r - l + 1);
}
```

The invariant after the `while` is `zeros <= k`. Every window ending at `r` with start at least `l` also has at most `k` zeros, and the longest one starts exactly at `l` (or earlier, if the shrink stopped early). The answer is the maximum length seen.

For "longest substring with at most $K$ distinct characters", the same loop uses a frequency array and a `distinct` counter:

```cpp
int l = 0, distinct = 0, best = 0;
vector<int> cnt(26, 0);
for (int r = 0; r < n; ++r) {
    int c = s[r] - 'a';
    if (cnt[c] == 0) ++distinct;
    ++cnt[c];
    while (distinct > k) {
        int d = s[l] - 'a';
        --cnt[d];
        if (cnt[d] == 0) --distinct;
        ++l;
    }
    best = max(best, r - l + 1);
}
```

The `distinct` counter must be updated exactly when a frequency changes between zero and one. Incrementing it on every character, or decrementing it on every removal, produces a count that drifts away from the truth.

**Longest versus shortest.** For the longest window, the answer is updated after the shrink. For the shortest window that satisfies a covering condition, the loop is different: expand until valid, then shrink while still valid and update the answer during the shrink. The direction of the update follows the direction of the optimisation.

**Exactly $K$.** A window with exactly $K$ distinct values is a window with at most $K$ minus a window with at most $K-1$. This is the counting trick of Section 7.

---

## 5. Solved Problem 2 — The Longest Fresh Streak

> **Statement.** A warehouse records $n$ consecutive days. On day $i$, the status is `1` if the delivery was fresh and `0` if it was spoiled. The manager wants the longest contiguous streak of days that contains at most $k$ spoiled days. Find its length.
>
> The first line contains $n$ and $k$. The second line contains $n$ integers, each `0` or `1`. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le k \le n$.

<details>
<summary>Solution</summary>

### Why this approach

Maintain a window `[l, r]` and a count of zeros inside it. When the count exceeds `k`, move `l` forward until the count is at most `k` again. Every window that ends at `r` and starts at or after `l` is valid, and the longest one starts at `l`, so the current length is a candidate for the answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<int> a(n);
    for (int i = 0; i < n; ++i) scanf("%d", &a[i]);

    int left = 0, zeros = 0, best = 0;
    for (int right = 0; right < n; ++right) {
        if (a[right] == 0) ++zeros;
        while (zeros > k) {
            if (a[left] == 0) --zeros;
            ++left;
        }
        best = max(best, right - left + 1);
    }
    printf("%d\n", best);
    return 0;
}
```

**Input**

```text
10 2
1 1 0 1 0 0 1 1 1 1
```

**Output**

```text
7
```

The longest valid streak starts at day `4` and ends at day `10`: `1 0 0 1 1 1 1`. It contains exactly two spoiled days and has length `7`. Any longer streak includes the zero at day `3` or the zero at day `5`, pushing the count above two.

**Complexity.** $O(n)$ time and $O(1)$ extra memory apart from the input array.

### The trap

The first trap is updating `best` before shrinking. A window with too many zeros is not valid, and using its length overestimates the answer. Update after the `while`.

The second trap is forgetting to decrement `zeros` when the left end is removed. Then the counter never recovers and the window collapses to length zero or one.

The third trap is a fixed-size assumption. This is a variable window; the left pointer moves only when the zero count exceeds `k`. Do not slide it by exactly one on every step.

</details>

---

## 6. Frequency maps and distinct counts

For a window over a small alphabet, a fixed-size frequency array is faster than a map. For an arbitrary integer alphabet, use an array after coordinate compression, or a hash map. The operations are always the same:

- `add(x)`: increment `freq[x]`; if it was zero, increment `distinct`.
- `remove(x)`: decrement `freq[x]`; if it becomes zero, decrement `distinct`.

The order matters. Increment the frequency first, then test whether the old value was zero. On removal, test the new value.

**At most $K$ distinct.** The variable window from Section 4. For each right endpoint, after shrinking, every start from `l` to `r` is valid. The number of valid subarrays ending at `r` is `r - l + 1`. Summing over all `r` gives the total count:

```cpp
long long countAtMost(const vector<int> &a, int k) {
    int n = (int)a.size(), l = 0, distinct = 0;
    vector<int> freq(*max_element(a.begin(), a.end()) + 1, 0);
    long long total = 0;
    for (int r = 0; r < n; ++r) {
        if (freq[a[r]]++ == 0) ++distinct;
        while (distinct > k) {
            if (--freq[a[l]] == 0) --distinct;
            ++l;
        }
        total += r - l + 1;
    }
    return total;
}
```

**Exactly $K$ distinct.** Count at most $K$ and subtract count at most $K-1$. This works because every subarray with at most $K$ distinct is either exactly at most $K-1$ or has exactly $K$.

$$
\#\{\text{exactly } K\} = \#\{\le K\} - \#\{\le K-1\}.
$$

The same difference trick applies to "at most $K$ zeros" and "exactly $K$ zeros", provided the predicate is monotone under shrinking.

**Why the count is `r - l + 1`.** For a fixed right endpoint, the valid starts form a suffix `[l, r]` of the possible starts `[0, r]`. Every start in that suffix produces a valid subarray, and no start before `l` does. The number of starts is `r - l + 1`.

---

## 7. Solved Problem 3 — The Distinct Route

> **Statement.** A delivery route is described by a string of $n$ lowercase letters, one per stop. A manager wants the longest contiguous block of stops that contains at most $k$ distinct letters. Find the length of that block.
>
> The first line contains $n$ and $k$. The second line contains the string. Here $1 \le k \le 26$ and $1 \le n \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Keep a window and a frequency array for the 26 letters. Track how many letters currently have a positive frequency. When the number of distinct letters exceeds `k`, move the left end forward, decrementing the frequency of the leaving letter and reducing the distinct count when it reaches zero. The longest valid window is the answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    char s[200005];
    scanf("%s", s);

    vector<int> freq(26, 0);
    int left = 0, distinct = 0, best = 0;
    for (int right = 0; right < n; ++right) {
        int c = s[right] - 'a';
        if (freq[c] == 0) ++distinct;
        ++freq[c];

        while (distinct > k) {
            int d = s[left] - 'a';
            --freq[d];
            if (freq[d] == 0) --distinct;
            ++left;
        }
        best = max(best, right - left + 1);
    }
    printf("%d\n", best);
    return 0;
}
```

**Input**

```text
9 2
abacccaba
```

**Output**

```text
5
```

The longest block is `accca`, of length `5`, using only the letters `a` and `c`. The block `abac` has three distinct letters and is rejected. Extending `accca` rightward adds `b`, which is a third letter, so the window must shrink before the next candidate can grow.

**Complexity.** $O(n)$ time and $O(1)$ extra memory for the 26 frequencies.

### The trap

The first trap is incrementing `distinct` on every character instead of only when the frequency was zero. The counter must reflect the number of **distinct** letters, not the number of letters.

The second trap is decrementing `distinct` unconditionally on removal. Only the transition from frequency one to frequency zero removes a distinct letter.

The third trap is updating the answer before the shrink. The window may still contain `k+1` distinct letters. Update after the `while`.

The fourth trap is the alphabet size. The statement says lowercase letters, so 26 slots are enough. A string with arbitrary characters needs a map or a compressed array, not a 26-slot array.

</details>

---

## 8. Monotonic deque

A deque (double-ended queue) supports push and pop at both ends in $O(1)$. For a sliding-window maximum, store **indices** in decreasing order of value:

- before pushing `i`, pop from the back while `a[back] <= a[i]`; those values can never be the maximum of a future window because `a[i]` is newer and at least as large;
- push `i`;
- if the front index is outside the window, pop it from the front;
- the front is the maximum of the current window.

```cpp
deque<int> dq;
for (int i = 0; i < n; ++i) {
    while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
    dq.push_back(i);
    if (dq.front() <= i - k) dq.pop_front();
    if (i >= k - 1) answer.push_back(a[dq.front()]);
}
```

Each index is pushed once and popped at most once, so the total time is $O(n)$ and the memory is $O(k)$.

**Minimum instead of maximum.** Reverse the comparison: pop from the back while `a[back] >= a[i]`. The front is then the minimum.

**Why the deque is monotonic.** The values from front to back are decreasing. A new value removes every smaller value behind it because those values are dominated: they are older and no larger, so they can never be the maximum of any window that contains the new value. The remaining values are the only candidates.

**Two deques for max and min.** To maintain a window whose maximum minus minimum is at most $K$, keep one decreasing deque for the maximum and one increasing deque for the minimum. When the difference exceeds $K$, move the left end forward and remove indices that fall outside the window.

---

## 9. Solved Problem 4 — The Price Watch

> **Statement.** An analyst records the price of a stock for $n$ consecutive minutes. For every window of exactly $k$ consecutive minutes, report the maximum price in that window.
>
> The first line contains $n$ and $k$. The second line contains the $n$ prices. Here $1 \le k \le n \le 2 \cdot 10^{5}$ and $|p_i| \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

A monotonic deque stores indices whose prices are decreasing from front to back. The front is the maximum of the current window. When a new price arrives, remove smaller prices from the back because they are dominated. When the front index leaves the window, remove it from the front. Each index enters and leaves once.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<ll> a(n);
    for (int i = 0; i < n; ++i) scanf("%lld", &a[i]);

    deque<int> dq;
    for (int i = 0; i < n; ++i) {
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
        dq.push_back(i);
        if (dq.front() <= i - k) dq.pop_front();
        if (i >= k - 1) {
            printf("%lld%c", a[dq.front()], i + 1 == n ? '\n' : ' ');
        }
    }
    return 0;
}
```

**Input**

```text
8 3
1 3 -1 -3 5 3 6 7
```

**Output**

```text
3 3 5 5 6 7
```

The windows of length `3` are `[1,3,-1]`, `[3,-1,-3]`, `[-1,-3,5]`, `[-3,5,3]`, `[5,3,6]`, and `[3,6,7]`. Their maxima are `3`, `3`, `5`, `5`, `6`, and `7`.

**Complexity.** $O(n)$ time and $O(k)$ memory.

### The trap

The first trap is popping from the front before pushing or before checking the back. The order above is safe: remove dominated values from the back, insert the new index, then evict an expired front. The front can expire only after the new index is inserted.

The second trap is storing values instead of indices. Without indices, there is no way to know when the maximum has left the window.

The third trap is using `<` instead of `<=` when removing dominated values. With duplicates, either convention can be made correct, but the eviction condition must match. The version above keeps the newest equal value, which is the safer choice for sliding windows.

The fourth trap is printing the maximum before the first full window. The condition `i >= k - 1` delays output until the window has exactly `k` elements.

</details>

---

## 10. Two pointers over sorted events

Some window problems are not about arrays in input order but about points on a line. If the points are sorted, a window of length $T$ can be maintained with two pointers:

```cpp
sort(t.begin(), t.end());
int j = 0, best = 0;
for (int i = 0; i < n; ++i) {
    while (j < n && t[j] - t[i] < T) ++j;
    best = max(best, j - i);
}
```

For each left endpoint `i`, `j` is the first event that is too far away. The events `i..j-1` fit in a half-open window of length `T`. Both pointers move forward only, so the total time after sorting is $O(n)$.

The same skeleton answers "maximum points covered by an interval of length $T$", "minimum interval covering at least $k$ points", and "number of pairs with distance at most $D$". The only change is what the inner condition compares and what the answer records.

**Why sorting is allowed.** A window on a line depends only on the set of points, not on their input order. Sorting does not change the answer, and it makes the distance condition monotone: if `t[j] - t[i] < T`, then every earlier point also fits.

---

## 11. Solved Problem 5 — The Busiest Interval

> **Statement.** A city records $n$ events. Event $i$ happens at time $t_i$; several events may share a time. A festival interval is a half-open time range $[s, s+T)$. An event at time $t$ is covered if $s \le t < s+T$. Find the maximum number of events that can be covered by one festival interval.
>
> The first line contains $n$ and $T$. The second line contains the event times. Here $1 \le n \le 2 \cdot 10^{5}$, $1 \le T \le 10^{9}$, and $0 \le t_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Sort the event times. For each possible left endpoint `i`, advance `j` while `t[j] - t[i] < T`. The events from `i` to `j-1` all fit in a window of length `T` starting at `t[i]`. The maximum of `j-i` over all `i` is the answer. Both pointers move forward only, so the scan is linear after sorting.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long T;
    scanf("%d %lld", &n, &T);
    vector<long long> t(n);
    for (int i = 0; i < n; ++i) scanf("%lld", &t[i]);
    sort(t.begin(), t.end());

    int j = 0, best = 0;
    for (int i = 0; i < n; ++i) {
        if (j < i) j = i;
        while (j < n && t[j] - t[i] < T) ++j;
        best = max(best, j - i);
    }
    printf("%d\n", best);
    return 0;
}
```

**Input**

```text
8 4
1 1 2 6 7 8 8 9
```

**Output**

```text
5
```

The window `[6,10)` covers the events at times `6`, `7`, `8`, `8`, and `9`, for a total of `5`. The earlier cluster around time `1` has only three events, and no window of length `4` can cover both clusters.

**Complexity.** $O(n\log n)$ time for sorting and $O(n)$ extra memory.

### The trap

The first trap is using `<= T` instead of `< T`. The interval is half-open, so an event exactly `T` units after the start is outside. With integer times, the difference between the two conditions is a whole extra event.

The second trap is resetting `j` for every `i`. The pointer `j` never needs to move backward; resetting it makes the scan quadratic. The guard `if (j < i) j = i` is only for safety after a previous window.

The third trap is assuming the optimal window starts at an event. It does: if a window covers some events, sliding its start right until it touches the first covered event cannot lose any covered event and may make room on the right. So testing every event time as the start is sufficient.

The fourth trap is overflow in `t[j] - t[i]`. Times up to $10^{9}$ fit in `int`, but their difference can be up to $10^{9}$ and the addition `s + T` can reach $2 \cdot 10^{9}$, which exceeds a signed 32-bit `int`. Use `long long` for times and `T`.

</details>

---

## 12. Complexity at a glance

| Task | Technique | Time | Extra memory |
|---|---|---|---|
| Fixed-window sum | prefix sums or running sum | $O(n)$ | $O(n)$ or $O(1)$ |
| Longest window with at most $K$ zeros | two pointers | $O(n)$ | $O(1)$ |
| Longest substring with at most $K$ distinct | two pointers + frequencies | $O(n)$ | $O(\sigma)$ |
| Count subarrays with at most $K$ distinct | two pointers + `r-l+1` | $O(n)$ | $O(\sigma)$ |
| Count subarrays with exactly $K$ distinct | at most $K$ minus at most $K-1$ | $O(n)$ | $O(\sigma)$ |
| Sliding-window maximum | monotonic deque | $O(n)$ | $O(k)$ |
| Window with max minus min at most $K$ | two deques | $O(n)$ | $O(k)$ |
| Maximum points in an interval of length $T$ | sort + two pointers | $O(n\log n)$ | $O(n)$ |

Here $\sigma$ is the alphabet size or the number of distinct values. The two-pointer loops are linear because each index is added once and removed at most once, even though the inner `while` can run many times in a single iteration.

---

## 13. Unsolved problems

Five problems: a shortest cover, two counting problems, a temperature band, and a circular window.

### 13.1 The Shortest Cover

> Given a string $s$ of length $n$ and a pattern $p$ of length $m$, find the length of the shortest contiguous substring of $s$ that contains every character of $p$ at least as many times as it appears in $p$. If no such substring exists, print `-1`. Here $1 \le m \le n \le 2 \cdot 10^{5}$, and both strings contain uppercase and lowercase English letters.

### 13.2 The At-Most-K Count

> Given an array of $n$ integers and a value $k$, count the number of contiguous subarrays that contain at most $k$ distinct values. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le k \le n$, and $0 \le a_i \le 10^{9}$.

### 13.3 The Exactly-K Count

> Given an array of $n$ integers and a value $k$, count the number of contiguous subarrays that contain exactly $k$ distinct values. Here $1 \le n \le 2 \cdot 10^{5}$, $1 \le k \le n$, and $0 \le a_i \le 10^{9}$.

### 13.4 The Temperature Band

> A weather station records $n$ temperatures. Find the longest contiguous period whose maximum temperature minus minimum temperature is at most $k$. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le k \le 10^{9}$, and $0 \le t_i \le 10^{9}$.

### 13.5 The Circular Window

> An array of $n$ integers is arranged in a circle. Find the maximum sum of exactly $k$ consecutive elements, where the block may wrap around from the end to the beginning. Here $1 \le k \le n \le 2 \cdot 10^{5}$ and $|a_i| \le 10^{9}$.

Problem 13.1 is the variable-window cover pattern: expand until every required count is met, then shrink while the window remains valid, recording the minimum length. Problem 13.2 is the `countAtMost` function from Section 6. Problem 13.3 is `countAtMost(k) - countAtMost(k-1)`.

Problem 13.4 keeps two monotonic deques, one for the maximum and one for the minimum. When `max - min > k`, move the left end forward and evict expired indices from both deques. Problem 13.5 duplicates the array or uses the complement: the best wrapping block is the total sum minus the minimum-sum block of length `n-k` that does not wrap.

---

## Key Takeaways

1. A sliding window is a contiguous interval with two pointers; the left pointer never moves backward.
2. Fixed-window sums are prefix-sum differences; variable windows maintain an add/remove invariant.
3. A variable window is correct only when the predicate is monotone under shrinking.
4. For distinct counts, increment `distinct` when a frequency rises from zero to one and decrement it when it falls from one to zero.
5. The number of valid subarrays ending at `r` is `r - l + 1`.
6. Exactly $K$ distinct equals at most $K$ minus at most $K-1$.
7. A monotonic deque keeps the sliding maximum or minimum in $O(1)$ amortised per element.
8. Two deques maintain both the maximum and the minimum of a window.
9. Sorting event times turns a geometric window into a two-pointer scan.
10. Use `long long` for sums, differences, and coordinates that can exceed $2 \cdot 10^{9}$.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| negative answer treated as zero | initialised the maximum to `0` | use a very small sentinel |
| window one position off | wrong prefix indices | use `pref[i+1] - pref[i-k+1]` |
| window never shrinks | forgot to decrement the removed element's count | update the counter on every removal |
| distinct count drifts | incremented on every character | increment only on the zero-to-one transition |
| answer too large | updated before the shrink | update after the window is valid |
| count of subarrays wrong | used `r-l` instead of `r-l+1` | count the inclusive number of starts |
| exactly-K count wrong | subtracted the wrong threshold | use `atMost(k) - atMost(k-1)` |
| deque maximum expired | stored values instead of indices | store indices and evict `<= i-k` |
| deque not monotonic | popped from the wrong end | pop dominated values from the back |
| event window misses an event | used `<= T` for a half-open interval | use `< T` |
| max-minus-min window too large | only one deque | keep both max and min deques |
| overflow in coordinates | used `int` for `s + T` | use `long long` |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Delivery Window | fixed-window sum with prefix sums | 3 |
| 2 | The Longest Fresh Streak | variable window with at most $k$ zeros | 5 |
| 3 | The Distinct Route | longest window with at most $k$ distinct | 7 |
| 4 | The Price Watch | sliding-window maximum with a deque | 9 |
| 5 | The Busiest Interval | sort and two pointers over event times | 11 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Shortest Cover | $n \le 2 \cdot 10^{5}$ | expand and shrink with required counts |
| 2 | The At-Most-K Count | $n \le 2 \cdot 10^{5}$ | count valid suffixes |
| 3 | The Exactly-K Count | $n \le 2 \cdot 10^{5}$ | at most $k$ minus at most $k-1$ |
| 4 | The Temperature Band | $n \le 2 \cdot 10^{5}$ | two monotonic deques |
| 5 | The Circular Window | $n \le 2 \cdot 10^{5}$ | duplicate array or complement |

---

## Next Up

Every window problem so far recomputes an aggregate by moving one element at a time. Topic 09 makes the aggregate persistent: a Fenwick tree answers prefix sums after point updates in $O(\log n)$, and the same tree counts inversions, finds the k-th smallest value, and supports two-dimensional queries. The window becomes a special case of a range query.
