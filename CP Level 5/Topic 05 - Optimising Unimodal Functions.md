# Topic 05 — Optimising Unimodal Functions

Binary search works when the answer is a threshold: everything before a point is false, everything after is true. Many optimisation problems do not have that shape. Instead, the value rises, reaches a peak or a valley, and then falls. The predicate “is this better than the previous point?” changes sign exactly once. That is enough for a search.

A function is **unimodal** on an interval if it has one peak or one valley and is monotone on each side. A convex function is unimodal in the valley sense; a concave function is unimodal in the peak sense. Ternary search and slope binary search find the turning point without evaluating every candidate.

This topic covers continuous ternary search, discrete ternary search, convex cost functions, and the plateau case where equality must be handled deliberately.

> **Prerequisites:** binary search, loops with a fixed iteration count, and basic convexity intuition.
>
> **You will be able to:** minimise a convex function on a real interval, maximise a bitonic array, handle integer domains, find the leftmost maximum on a plateau, and recognise when a function is not unimodal.

---

## 1. The shape we can search

A function $f$ is **strictly unimodal** on $[L,R]$ if there is a point $p$ such that $f$ decreases (or increases) up to $p$ and then reverses. The minimum version looks like a valley:

```text
        \        /
         \      /
          \    /
           \  /
            \/
```

The maximum version looks like a mountain:

```text
            /\
           /  \
          /    \
         /      \
```

Ternary search evaluates two interior points $m_1 < m_2$ and discards one third of the interval. For a valley:

- if $f(m_1) < f(m_2)$, the minimum cannot be to the right of $m_2$;
- otherwise, the minimum cannot be to the left of $m_1$.

For a peak, reverse the comparison. The interval shrinks by a factor of $2/3$ per iteration, so about 100 iterations reduce a range of $10^{18}$ to far below any meaningful precision.

The method is not a general global optimiser. If the function has two valleys, ternary search can discard the better one. The unimodal assumption is the entire contract.

---

## 2. Continuous ternary search

For a real-valued function, use a fixed number of iterations rather than a `while (hi - lo > eps)` loop. Fixed iterations avoid precision stalls and make the runtime predictable.

```cpp
double lo = L, hi = R;
for (int it = 0; it < 200; ++it) {
    double m1 = lo + (hi - lo) / 3.0;
    double m2 = hi - (hi - lo) / 3.0;
    if (f(m1) < f(m2)) hi = m2;
    else lo = m1;
}
double answer = f((lo + hi) / 2.0);
```

The two points are one third and two thirds of the interval. If the left value is smaller, the minimum is not in the right third, so move `hi` to `m2`. Otherwise, move `lo` to `m1`. After 200 iterations the interval is essentially a point in double precision.

For a maximum, change `<` to `>`.

---

## 3. Solved Problem 1 — The Valley

> **Statement.** A landscape is modelled by $f(x)=ax^2+bx+c$ with $a>0$. Find the minimum value of $f$ on the real line. The coefficients are integers with $1 \le a \le 10^{6}$ and $|b|,|c| \le 10^{9}$.
>
> The first line contains $a$, $b$, and $c$.

<details>
<summary>Solution</summary>

### Why this approach

A quadratic with positive leading coefficient is convex, so it has one valley. Ternary search on a sufficiently wide interval finds the vertex. The vertex is at $-b/(2a)$, which is at most $5 \cdot 10^{8}$ in absolute value under the constraints, so $[-10^{12},10^{12}]$ is safely wide.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    double a, b, c;
    if (scanf("%lf %lf %lf", &a, &b, &c) != 3) return 0;
    auto f = [&](double x) { return a * x * x + b * x + c; };
    double lo = -1e12, hi = 1e12;
    for (int it = 0; it < 200; ++it) {
        double m1 = lo + (hi - lo) / 3.0;
        double m2 = hi - (hi - lo) / 3.0;
        if (f(m1) < f(m2)) hi = m2;
        else lo = m1;
    }
    printf("%.10f\n", f((lo + hi) / 2.0));
    return 0;
}
```

**Input**

```text
1 -4 7
```

**Output**

```text
3.0000000000
```

The vertex is at $x=2$, where $f(2)=4-8+7=3$.

**Complexity.** $O(200)$ evaluations, effectively $O(1)$.

### The trap

Using a `while (hi - lo > 1e-12)` loop. Near the minimum, `f(m1)` and `f(m2)` can become equal in floating point, and the interval may stop shrinking. A fixed iteration count is safer.

The second trap is a search interval that does not contain the vertex. Compute a safe bound from the coefficients or use a generous range.

</details>

---

## 4. Discrete ternary search

For an integer domain, the same comparison works, but the loop must stop when the interval is small. Then scan the remaining few integers directly.

```cpp
long long lo = L, hi = R;
while (hi - lo > 3) {
    long long m1 = lo + (hi - lo) / 3;
    long long m2 = hi - (hi - lo) / 3;
    if (f(m1) < f(m2)) hi = m2;
    else lo = m1;
}
long long best = f(lo);
for (long long x = lo + 1; x <= hi; ++x)
    best = min(best, f(x));
```

The final scan is not optional. Integer division can leave the true optimum in a small interval that the ternary comparisons no longer resolve. Scanning four or five values costs nothing and removes an entire class of off-by-one errors.

---

## 5. Solved Problem 2 — The Signal Peak

> **Statement.** A sensor array records $n$ readings. The readings strictly increase up to a peak and then strictly decrease. Find the peak reading. Here $3 \le n \le 2 \cdot 10^{5}$ and all readings fit in a 32-bit integer.
>
> The first line contains $n$. The second line contains $n$ integers.

<details>
<summary>Solution</summary>

### Why this approach

The array is unimodal in the peak sense. Discrete ternary search compares two interior readings and discards the third that cannot contain the peak. A final scan over the remaining few positions returns the exact maximum.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) scanf("%d", &a[i]);

    int lo = 0, hi = n - 1;
    while (hi - lo > 3) {
        int m1 = lo + (hi - lo) / 3;
        int m2 = hi - (hi - lo) / 3;
        if (a[m1] < a[m2]) lo = m1;
        else hi = m2;
    }
    int best = a[lo];
    for (int i = lo + 1; i <= hi; ++i) best = max(best, a[i]);
    printf("%d\n", best);
    return 0;
}
```

**Input**

```text
9
1 3 5 8 12 9 7 4 2
```

**Output**

```text
12
```

The readings rise through $1,3,5,8,12$ and fall through $9,7,4,2$, so the peak is $12$.

**Complexity.** $O(\log n)$ time and $O(n)$ memory.

### The trap

Using a continuous ternary search with `double` indices on an integer array. The comparisons can land between indices, and the final answer may be off by one. Keep the indices as integers and scan the last small interval.

</details>

---

## 6. Convex cost functions

A function is **convex** if the segment between any two points on its graph lies above the graph. Convex functions have one valley, so ternary search applies. Two common convex costs are:

$$f(x)=\sum_i |x-a_i|, \qquad g(x)=\sum_i (x-a_i)^2.$$

The first is minimised at a median of the $a_i$; the second at their mean. Ternary search is not the fastest way to find either, but it is a useful sanity check and it generalises to costs that have no closed form.

For integer $x$, the search interval is `[min a_i, max a_i]`. Outside that interval, moving toward the data always improves the cost.

---

## 7. Solved Problem 3 — The Relay Station

> **Statement.** A road has $n$ villages at integer positions. A relay station must be placed at an integer position. The daily cost is the sum of distances from the station to every village. Find the minimum possible cost.
>
> The first line contains $n$. The second line contains $n$ integer positions. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le position_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

The cost $f(x)=\sum |x-a_i|$ is convex, so it has one valley. Discrete ternary search on the range of positions finds the valley, and a final scan over the remaining few integers returns the exact minimum. The median gives the same answer, but the search method extends to costs without a closed form.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    vector<long long> a(n);
    long long lo = LLONG_MAX, hi = LLONG_MIN;
    for (int i = 0; i < n; ++i) {
        scanf("%lld", &a[i]);
        lo = min(lo, a[i]);
        hi = max(hi, a[i]);
    }

    auto cost = [&](long long x) {
        long long s = 0;
        for (long long v : a) s += llabs(x - v);
        return s;
    };

    while (hi - lo > 3) {
        long long m1 = lo + (hi - lo) / 3;
        long long m2 = hi - (hi - lo) / 3;
        if (cost(m1) < cost(m2)) hi = m2;
        else lo = m1;
    }
    long long best = LLONG_MAX;
    for (long long x = lo; x <= hi; ++x)
        best = min(best, cost(x));
    printf("%lld\n", best);
    return 0;
}
```

**Input**

```text
5
1 4 6 10 15
```

**Output**

```text
20
```

Placing the station at $6$ gives distances $5,2,0,4,9$, which sum to $20$. The median is $6$, and any position between $4$ and $6$ would give the same sum; the minimum cost is $20$.

**Complexity.** $O(n \log(\max a_i - \min a_i))$ time and $O(n)$ memory.

### The trap

Searching only between $0$ and $n$. The optimal position is in the range of the data, not the range of the indices. Use `min(a)` and `max(a)`.

The second trap is using `int` for the cost. With $n = 2 \cdot 10^{5}$ and positions up to $10^{9}$, the sum can reach $2 \cdot 10^{14}$.

</details>

---

## 8. Solved Problem 4 — The Balanced Load

> **Statement.** A power grid has $n$ substations at integer positions. A control centre must be placed at an integer position. The load imbalance is the sum of squared distances from the centre to every substation. Find the minimum possible imbalance.
>
> The first line contains $n$. The second line contains $n$ integer positions. Here $1 \le n \le 10^{5}$ and $0 \le position_i \le 10^{6}$.

<details>
<summary>Solution</summary>

### Why this approach

The squared-distance cost is convex, so ternary search finds its valley. The minimum is near the mean of the positions; the integer search checks the few candidates around it. The final scan removes any error from integer division.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    vector<long long> a(n);
    long long lo = LLONG_MAX, hi = LLONG_MIN;
    for (int i = 0; i < n; ++i) {
        scanf("%lld", &a[i]);
        lo = min(lo, a[i]);
        hi = max(hi, a[i]);
    }

    auto cost = [&](long long x) {
        long long s = 0;
        for (long long v : a) {
            long long d = x - v;
            s += d * d;
        }
        return s;
    };

    while (hi - lo > 3) {
        long long m1 = lo + (hi - lo) / 3;
        long long m2 = hi - (hi - lo) / 3;
        if (cost(m1) < cost(m2)) hi = m2;
        else lo = m1;
    }
    long long best = LLONG_MAX;
    for (long long x = lo; x <= hi; ++x)
        best = min(best, cost(x));
    printf("%lld\n", best);
    return 0;
}
```

**Input**

```text
3
1 2 10
```

**Output**

```text
49
```

The mean is $13/3 \approx 4.33$. At $x=4$, the squared distances are $9+4+36=49$; at $x=5$, they are $16+9+25=50$. The minimum is $49$.

**Complexity.** $O(n \log(\max a_i - \min a_i))$ time and $O(n)$ memory.

### The trap

Assuming the mean itself is an integer. The optimal integer point can be either floor or ceiling of the mean, and ternary search plus the final scan handles both.

The second trap is overflow in `d * d` when positions are large. The constraints above keep the total within `long long`; for larger values, the problem must specify a modulus or a wider type.

</details>

---

## 9. Plateaus and leftmost maxima

A function can be unimodal and still have a flat top. For example:

```text
1 3 5 5 5 4 2 0
```

The maximum is $5$, achieved at three consecutive positions. Ternary search may return any of them. If the statement asks for the **leftmost** maximum, equality must be handled by moving left, not right.

For a discrete array that is nondecreasing and then nonincreasing, the leftmost maximum can be found with a slope binary search:

```cpp
int lo = 0, hi = n - 1;
while (lo < hi) {
    int mid = (lo + hi) / 2;
    if (a[mid] < a[mid + 1]) lo = mid + 1;
    else hi = mid;
}
// lo is the leftmost index of the maximum
```

If `a[mid] < a[mid + 1]`, the maximum is strictly to the right, so `mid` cannot be the leftmost maximum. If `a[mid] >= a[mid + 1]`, the maximum is at `mid` or to the left, so `hi = mid`. The equality case moves left, which is exactly what “leftmost” requires.

---

## 10. Solved Problem 5 — The Plateau

> **Statement.** A mountain range is described by $n$ readings that never decrease and then never increase. There may be a flat plateau at the top. Find the leftmost position of the maximum reading.
>
> The first line contains $n$. The second line contains $n$ integers. Here $1 \le n \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Compare each midpoint with its right neighbour. If the midpoint is strictly smaller, the maximum is to the right. Otherwise, the maximum is at the midpoint or to the left. Moving `hi` to `mid` on equality finds the leftmost position of a plateau.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) scanf("%d", &a[i]);

    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (a[mid] < a[mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    printf("%d %d\n", lo + 1, a[lo]);
    return 0;
}
```

**Input**

```text
8
1 3 5 5 5 4 2 0
```

**Output**

```text
3 5
```

The maximum value is $5$, and its leftmost position is the third reading.

**Complexity.** $O(\log n)$ time and $O(n)$ memory.

### The trap

Using `a[mid] <= a[mid + 1]` to move right. On a plateau, that skips over the leftmost maximum and returns the rightmost one. Equality must move left.

The second trap is using `lo < hi` with `mid = (lo + hi + 1) / 2` and the opposite branch. The pair of midpoint rounding and branch direction must match, or the loop can stall.

</details>

---

## 11. Complexity and when not to use ternary search

| Function | Method | Time |
|---|---|---|
| continuous convex | ternary search, 200 iterations | $O(1)$ evaluations |
| integer convex | discrete ternary + final scan | $O(\log R)$ evaluations |
| bitonic array | discrete ternary | $O(\log n)$ |
| plateau, leftmost max | slope binary search | $O(\log n)$ |
| arbitrary multimodal | ternary search fails | use DP, divide and conquer, or exhaustive search |

Ternary search is not a substitute for understanding the function. If the function has two local minima, the search can converge to the wrong one. If the function is not continuous, the comparisons may not be meaningful. If the domain is a graph or a set, ternary search does not apply at all.

The discrete final scan is the cheapest insurance in competitive programming. Keep it.

---

## 12. Unsolved problems

Five problems: one continuous, two integer convex, one peak, and one plateau.

### 12.1 The Parabola

> Find the minimum value of $f(x)=ax^2+bx+c$ on the real line, with $a>0$. Print the answer with six decimal places. Here $1 \le a \le 10^{6}$ and $|b|,|c| \le 10^{9}$.

### 12.2 The Temperature Curve

> A valley has a temperature that decreases to a minimum and then increases. The temperature at integer hour $x$ is $f(x)=\sum_i |x-a_i|$. Find the minimum temperature and the smallest hour that achieves it. Here $1 \le n \le 2 \cdot 10^{5}$.

### 12.3 The Warehouse

> A company has $n$ warehouses at integer positions. It wants to build a distribution centre at an integer position. The cost is $\sum_i (x-a_i)^2$. Find the minimum cost. Here $1 \le n \le 10^{5}$ and $0 \le a_i \le 10^{6}$.

### 12.4 The Bitonic Search

> An array first strictly increases and then strictly decreases. Find the index and value of the peak. Here $3 \le n \le 2 \cdot 10^{5}$.

### 12.5 The Flat Summit

> An array never decreases and then never increases. Find the leftmost index of the maximum value. Here $1 \le n \le 2 \cdot 10^{5}$.

Problem 12.2 needs the leftmost minimiser, not just the minimum value. Problem 12.4 is the strict version of the peak search. Problem 12.5 is the plateau case.

---

## Key Takeaways

1. Ternary search requires a unimodal function; it is not a general optimiser.
2. Compare two interior points and discard the third that cannot contain the extremum.
3. Use a fixed iteration count for continuous search.
4. Use discrete ternary search plus a final scan for integer domains.
5. Convex costs such as sum of absolute or squared distances are unimodal.
6. The sum of absolute distances is minimised at a median; the sum of squares near the mean.
7. On a plateau, equality must move toward the requested side.
8. A slope binary search finds the leftmost maximum when equality moves left.
9. The final scan is cheap and prevents off-by-one errors.
10. If the function has multiple peaks or valleys, ternary search can discard the answer.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| infinite loop | `while (hi - lo > eps)` with equal values | fixed iteration count |
| answer off by one | integer ternary without final scan | scan the last few values |
| wrong peak | comparison reversed | for maximum, discard the lower side |
| plateau returns rightmost | equality moves right | move left on equality |
| cost overflows | 32-bit sum | use `long long` |
| search range misses optimum | used index range instead of value range | use `[min a, max a]` |
| wrong on multimodal input | unimodal assumption violated | use a different algorithm |
| division by zero | continuous `(hi-lo)/3` with zero range | handle `L == R` |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Valley | continuous convex minimisation | §3 |
| 2 | The Signal Peak | discrete bitonic maximum | §5 |
| 3 | The Relay Station | sum of absolute distances | §7 |
| 4 | The Balanced Load | sum of squared distances | §8 |
| 5 | The Plateau | leftmost maximum with ties | §10 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Parabola | coefficients up to $10^{9}$ | continuous ternary search |
| 2 | The Temperature Curve | $n \le 2 \cdot 10^{5}$ | convex minimisation with leftmost tie |
| 3 | The Warehouse | $n \le 10^{5}$ | sum of squares |
| 4 | The Bitonic Search | $n \le 2 \cdot 10^{5}$ | peak search |
| 5 | The Flat Summit | $n \le 2 \cdot 10^{5}$ | plateau binary search |

---

## Next Up

Topic 06 moves from numeric search to string fingerprints. A rolling hash turns a substring into a number, so equality of two substrings becomes equality of two integers. The same idea powers pattern matching, longest common prefixes, distinct-substring counting, and palindrome checks — with a collision risk that must be understood.
