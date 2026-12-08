# Topic 02 — Range Queries — Part 2 (Range Queries with Sweep Line)

Some range queries are easier when they are answered out of order. Instead of building a structure that handles every query independently, sort the queries by an endpoint and **sweep** a one-dimensional structure across the array. Each element enters and leaves the structure once, and each query is answered at the moment its endpoint is reached.

The sweep is usually paired with a Fenwick tree. The Fenwick tree stores something about the prefix seen so far: the last occurrence of each value, the number of points below a coordinate, or the number of active intervals. The hard part is deciding what to insert and when.

> **Prerequisites:** prefix sums, Fenwick trees, sorting, and coordinate compression.
>
> **You will be able to:** answer distinct-value queries offline, reduce rectangle counts to prefix counts, sweep interval events, and count contained intervals with a Fenwick tree.

---

## 1. Why offline is allowed

A sweep-line solution reorders the queries. That is legal when the queries are independent and the output can be stored by original index. It is not legal when a later query depends on an earlier answer, or when the problem requires online updates.

The general recipe:

1. Turn each query into one or more **events** at a coordinate.
2. Sort the events by that coordinate.
3. Sweep the coordinate, updating a Fenwick tree.
4. At each event, query the Fenwick tree and store the answer by original index.

The Fenwick tree handles point updates and prefix sums in $O(\log n)$, so a sweep with $m$ events costs $O((n+m)\log n)$.

---

## 2. Solved Problem 1 — The Distinct Census

> **Statement.** An array has $n$ values. Answer $q$ queries, each asking how many distinct values occur in the subarray $[l,r]$.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ integers. Each of the next $q$ lines contains $l$ and $r$.
>
> **Output.** For each query, print the number of distinct values.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|a_i| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Sweep the right endpoint. Keep exactly one active copy of each value: its **latest** occurrence. When a value appears again, remove the previous occurrence and insert the new one. For a query ending at $r$, the active positions in $[l,r]$ are exactly the last occurrences of the distinct values in that range. A Fenwick tree counts them.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Fenwick {
    int n;
    vector<int> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}
    void add(int i, int delta) {
        for (; i <= n; i += i & -i) bit[i] += delta;
    }
    int sum(int i) const {
        int s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }
    int range(int l, int r) const {
        return sum(r) - sum(l - 1);
    }
};

struct Query {
    int l, r, idx;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> a(n + 1);
    for (int i = 1; i <= n; ++i) cin >> a[i];
    vector<Query> queries(q);
    for (int i = 0; i < q; ++i) {
        cin >> queries[i].l >> queries[i].r;
        queries[i].idx = i;
    }
    sort(queries.begin(), queries.end(), [](const Query& x, const Query& y) {
        return x.r < y.r;
    });

    Fenwick fw(n);
    unordered_map<long long, int> last;
    vector<int> answer(q, 0);
    int ptr = 0;
    for (int i = 1; i <= n; ++i) {
        auto it = last.find(a[i]);
        if (it != last.end()) fw.add(it->second, -1);
        fw.add(i, 1);
        last[a[i]] = i;
        while (ptr < q && queries[ptr].r == i) {
            answer[queries[ptr].idx] = fw.range(queries[ptr].l, i);
            ++ptr;
        }
    }
    for (int i = 0; i < q; ++i) cout << answer[i] << '\n';
    return 0;
}
```

**Input**

```text
6 3
1 2 1 3 2 1
1 3
2 6
1 6
```

**Output**

```text
2
3
3
```

For $[1,3]$, the values are $1,2,1$, so two distinct values. For $[2,6]$, they are $2,1,3,2,1$, so three. The whole array also has three.

**Complexity.** $O((n+q)\log n)$ time and $O(n+q)$ memory.

### The trap

Keeping every occurrence active. Then a repeated value is counted several times. Removing the previous occurrence is what makes the active set exactly the last occurrences.

The second trap is processing a query before all elements up to `r` are inserted, or after inserting beyond `r`. Advance the sweep exactly to the query's right endpoint.

</details>

---

## 3. Solved Problem 2 — The Rectangle Census

> **Statement.** There are $n$ points with integer coordinates. Answer $q$ queries, each asking how many points lie inside the axis-aligned rectangle $[x_1,x_2] \times [y_1,y_2]$, including the boundary.
>
> **Input.** The first line contains $n$ and $q$. Each of the next $n$ lines contains a point. Each of the next $q$ lines contains $x_1,y_1,x_2,y_2$.
>
> **Output.** For each query, print the number of points inside.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|coordinate| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

A rectangle count is a difference of prefix counts:

$$F(x_2,y_1,y_2)-F(x_1-1,y_1,y_2),$$

where $F(X,y_1,y_2)$ counts points with $x \le X$ and $y \in [y_1,y_2]$. Sweep $X$ upward, insert points by $x$, and use a Fenwick tree over compressed $y$ coordinates.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Fenwick {
    int n;
    vector<int> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}
    void add(int i, int delta) {
        for (; i <= n; i += i & -i) bit[i] += delta;
    }
    int sum(int i) const {
        int s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }
};

struct Point {
    long long x, y;
};
struct Event {
    long long x, y1, y2;
    int idx, sign;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<Point> points(n);
    vector<long long> ys;
    ys.reserve(n);
    for (int i = 0; i < n; ++i) {
        cin >> points[i].x >> points[i].y;
        ys.push_back(points[i].y);
    }
    sort(ys.begin(), ys.end());
    ys.erase(unique(ys.begin(), ys.end()), ys.end());

    vector<Event> events;
    events.reserve(2 * q);
    for (int i = 0; i < q; ++i) {
        long long x1, y1, x2, y2;
        cin >> x1 >> y1 >> x2 >> y2;
        events.push_back(Event{x2, y1, y2, i, 1});
        events.push_back(Event{x1 - 1, y1, y2, i, -1});
    }
    sort(points.begin(), points.end(), [](const Point& a, const Point& b) {
        return a.x < b.x;
    });
    sort(events.begin(), events.end(), [](const Event& a, const Event& b) {
        return a.x < b.x;
    });

    auto countLE = [&](Fenwick& fw, long long y) {
        int k = (int)(upper_bound(ys.begin(), ys.end(), y) - ys.begin());
        return fw.sum(k);
    };

    Fenwick fw((int)ys.size());
    vector<int> answer(q, 0);
    int ptr = 0;
    for (const Event& e : events) {
        while (ptr < n && points[ptr].x <= e.x) {
            int rank = (int)(lower_bound(ys.begin(), ys.end(), points[ptr].y) - ys.begin()) + 1;
            fw.add(rank, 1);
            ++ptr;
        }
        int inside = countLE(fw, e.y2) - countLE(fw, e.y1 - 1);
        answer[e.idx] += e.sign * inside;
    }
    for (int i = 0; i < q; ++i) cout << answer[i] << '\n';
    return 0;
}
```

**Input**

```text
4 3
1 1
2 3
3 2
5 5
1 1 3 3
2 2 5 5
4 4 6 6
```

**Output**

```text
3
3
1
```

The first rectangle contains $(1,1),(2,3),(3,2)$. The second contains $(2,3),(3,2),(5,5)$. The third contains only $(5,5)$.

**Complexity.** $O((n+q)\log n)$ time and $O(n+q)$ memory.

### The trap

Forgetting the $-1$ in `x1-1`. A rectangle count is a difference of two prefix counts; using `x1` includes points on the left boundary twice or excludes them incorrectly.

The second trap is compressing query $y$ values that do not appear in the point set. Compression is over the points; query bounds are compared with `upper_bound`/`lower_bound`, not inserted as ranks.

</details>

---

## 4. Solved Problem 3 — The Busy Hour

> **Statement.** There are $n$ time intervals $[l_i,r_i]$. Answer $q$ queries, each giving a time $x$; report how many intervals contain $x$, including endpoints.
>
> **Input.** The first line contains $n$ and $q$. Each of the next $n$ lines contains $l_i$ and $r_i$. The next line contains $q$ query times.
>
> **Output.** For each query, print the number of covering intervals.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $1 \le l_i \le r_i \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Turn each interval into two events: `+1` at $l_i$ and `-1` at $r_i+1$. Sort the events and the queries by coordinate. Sweep upward, applying events with coordinate at most the current query time. The running sum is the coverage.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Event {
    long long x;
    int delta;
};
struct Query {
    long long x;
    int idx;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<Event> events;
    events.reserve(2 * n);
    for (int i = 0; i < n; ++i) {
        long long l, r;
        cin >> l >> r;
        events.push_back(Event{l, 1});
        events.push_back(Event{r + 1, -1});
    }
    sort(events.begin(), events.end(), [](const Event& a, const Event& b) {
        return a.x < b.x;
    });
    vector<Query> queries(q);
    for (int i = 0; i < q; ++i) {
        cin >> queries[i].x;
        queries[i].idx = i;
    }
    sort(queries.begin(), queries.end(), [](const Query& a, const Query& b) {
        return a.x < b.x;
    });

    vector<int> answer(q, 0);
    int ptr = 0, active = 0;
    for (const Query& qu : queries) {
        while (ptr < (int)events.size() && events[ptr].x <= qu.x) {
            active += events[ptr].delta;
            ++ptr;
        }
        answer[qu.idx] = active;
    }
    for (int i = 0; i < q; ++i) cout << answer[i] << '\n';
    return 0;
}
```

**Input**

```text
3 4
1 4
2 5
6 8
1 3 5 7
```

**Output**

```text
1
2
1
1
```

At time $1$ only $[1,4]$ is active. At time $3$, both $[1,4]$ and $[2,5]$ are active. At time $5$, only $[2,5]$ remains. At time $7$, only $[6,8]$ is active.

**Complexity.** $O((n+q)\log(n+q))$ time and $O(n+q)$ memory.

### The trap

Using `r_i` instead of `r_i+1` for the removal event. Then an interval is removed before the query at its right endpoint, so the endpoint is not counted.

The second trap is sorting the events but not the queries. The sweep must visit both in coordinate order.

</details>

---

## 5. Solved Problem 4 — The Archive Sum

> **Statement.** An array is static. Answer $q$ range-sum queries offline.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ integers. Each of the next $q$ lines contains $l$ and $r$.
>
> **Output.** For each query, print the sum of $a_l,\ldots,a_r$.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|a_i| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

This is the simplest sweep. Sort queries by right endpoint, append array elements to a Fenwick tree, and answer each query as a prefix difference. A prefix sum would also work, but this is the template that generalises to problems where elements cannot be precomputed into a static prefix.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Fenwick {
    int n;
    vector<long long> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}
    void add(int i, long long delta) {
        for (; i <= n; i += i & -i) bit[i] += delta;
    }
    long long sum(int i) const {
        long long s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }
};

struct Query {
    int l, r, idx;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> a(n + 1);
    for (int i = 1; i <= n; ++i) cin >> a[i];
    vector<Query> queries(q);
    for (int i = 0; i < q; ++i) {
        cin >> queries[i].l >> queries[i].r;
        queries[i].idx = i;
    }
    sort(queries.begin(), queries.end(), [](const Query& x, const Query& y) {
        return x.r < y.r;
    });

    Fenwick fw(n);
    vector<long long> answer(q);
    int ptr = 1;
    for (const Query& qu : queries) {
        while (ptr <= qu.r) {
            fw.add(ptr, a[ptr]);
            ++ptr;
        }
        answer[qu.idx] = fw.sum(qu.r) - fw.sum(qu.l - 1);
    }
    for (int i = 0; i < q; ++i) cout << answer[i] << '\n';
    return 0;
}
```

**Input**

```text
5 3
1 2 3 4 5
1 3
2 5
3 3
```

**Output**

```text
6
14
3
```

The first range sums to $1+2+3=6$, the second to $2+3+4+5=14$, and the third to $3$.

**Complexity.** $O((n+q)\log n)$ time and $O(n+q)$ memory.

### The trap

Advancing the pointer to `r` but not to `l`. A sweep by right endpoint appends everything up to `r`; the left endpoint is handled by subtracting the prefix at `l-1`.

The second trap is `int` for the prefix sum when values can be large and numerous.

</details>

---

## 6. Solved Problem 5 — The Contained Intervals

> **Statement.** There are $n$ intervals $[l_i,r_i]$. Answer $q$ queries, each giving $[L,R]$; count how many intervals satisfy $L \le l_i$ and $r_i \le R$.
>
> **Input.** The first line contains $n$ and $q$. Each of the next $n$ lines contains $l_i$ and $r_i$. Each of the next $q$ lines contains $L$ and $R$.
>
> **Output.** For each query, print the number of contained intervals.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $1 \le l_i \le r_i \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Sweep by the right endpoint. Sort intervals by $r_i$, queries by $R$. Before answering a query, insert every interval with $r_i \le R$ into a Fenwick tree keyed by its left endpoint. The intervals with $l_i \ge L$ are all inserted intervals except those with $l_i < L$. Compress the left endpoints to use the Fenwick tree.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Fenwick {
    int n;
    vector<int> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}
    void add(int i, int delta) {
        for (; i <= n; i += i & -i) bit[i] += delta;
    }
    int sum(int i) const {
        int s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }
};

struct Interval {
    long long l, r;
};
struct Query {
    long long L, R;
    int idx;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<Interval> intervals(n);
    vector<long long> ls;
    ls.reserve(n);
    for (int i = 0; i < n; ++i) {
        cin >> intervals[i].l >> intervals[i].r;
        ls.push_back(intervals[i].l);
    }
    sort(ls.begin(), ls.end());
    ls.erase(unique(ls.begin(), ls.end()), ls.end());

    vector<Query> queries(q);
    for (int i = 0; i < q; ++i) {
        cin >> queries[i].L >> queries[i].R;
        queries[i].idx = i;
    }
    sort(intervals.begin(), intervals.end(), [](const Interval& a, const Interval& b) {
        return a.r < b.r;
    });
    sort(queries.begin(), queries.end(), [](const Query& a, const Query& b) {
        return a.R < b.R;
    });

    Fenwick fw((int)ls.size());
    vector<int> answer(q, 0);
    int ptr = 0, added = 0;
    for (const Query& qu : queries) {
        while (ptr < n && intervals[ptr].r <= qu.R) {
            int rank = (int)(lower_bound(ls.begin(), ls.end(), intervals[ptr].l) - ls.begin()) + 1;
            fw.add(rank, 1);
            ++ptr;
            ++added;
        }
        int lessThanL = (int)(lower_bound(ls.begin(), ls.end(), qu.L) - ls.begin());
        answer[qu.idx] = added - fw.sum(lessThanL);
    }
    for (int i = 0; i < q; ++i) cout << answer[i] << '\n';
    return 0;
}
```

**Input**

```text
3 3
1 3
2 4
3 5
2 4
1 5
3 5
```

**Output**

```text
1
3
1
```

Only $[2,4]$ is contained in $[2,4]$. All three are contained in $[1,5]$. Only $[3,5]$ is contained in $[3,5]$.

**Complexity.** $O((n+q)\log n)$ time and $O(n+q)$ memory.

### The trap

Counting intervals with $l_i \le L$ instead of $l_i \ge L$. The query asks for intervals inside `[L,R]`, so the left endpoint must be at least $L$.

The second trap is adding intervals with $r_i < R$ only. The condition is $r_i \le R$, so the comparison must be `<=`.

</details>

---

## 7. Unsolved problems

Five problems: one last-occurrence sweep, one dominance sweep, one event sweep, one offline prefix, and one nested-interval variant.

### 7.1 The Last Distinct

> Answer $q$ queries asking for the number of distinct values in a subarray, but process the queries online in the given order. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.2 The Triangle Count

> Given $n$ points, answer $q$ queries counting points with $x \le X$ and $y \le Y$. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.3 The Meeting Rooms

> Given $n$ intervals, answer $q$ queries asking the maximum number of intervals covering any point in $[L,R]$. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.4 The Weighted Archive

> An array is static. Answer $q$ queries for the sum of $a_i$ with $l \le i \le r$ and $a_i$ even. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.5 The Disjoint Pairs

> Given $n$ intervals, count pairs of intervals that do not overlap. Here $1 \le n \le 2 \cdot 10^5$.

Problem 7.1 is a warning: the sweep solution needs offline queries. Problems 7.2 and 7.5 are dominance counts. Problem 7.3 needs a segment tree over coverage, not just a running sum.

---

## Key Takeaways

1. A sweep answers queries offline by sorting them by one coordinate.
2. The Fenwick tree stores a one-dimensional summary of everything seen so far.
3. For distinct values, keep only the latest occurrence of each value.
4. A rectangle count is a difference of two prefix counts.
5. Interval coverage uses `+1` at the start and `-1` after the end.
6. For contained intervals, sweep by right endpoint and count left endpoints at least $L$.
7. Coordinate compression is usually needed because Fenwick indices are small integers.
8. Store answers by original index; the sweep reorders queries.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| distinct count too large | old occurrences still active | remove previous occurrence |
| rectangle count off by one | used `x1` instead of `x1-1` | subtract the prefix before `x1` |
| interval endpoint not counted | removal at `r` | remove at `r+1` |
| contained count wrong side | counted `l <= L` | count `l >= L` |
| Fenwick index out of range | no compression | compress coordinates |
| answers in wrong order | printed sweep order | store by original index |
| sweep misses elements | pointer not advanced | advance to query endpoint |
| overflow | `int` prefix sum | use `long long` |

---

## Next Up

Topic 03 adds lazy propagation. A range update can no longer touch every leaf, so the tree stores a pending tag and pushes it down only when a query or update enters the node.
