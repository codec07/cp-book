# Topic 05 — Range Queries — Part 5 (Divide and Conquer & Square Root Decomposition)

The previous topics built a tree over the array. This topic builds two different structures: **blocks** and **recursion**.

Square-root decomposition splits the array into blocks of size about $\sqrt{n}$. A range operation touches two partial blocks and a run of full blocks, which is $O(\sqrt{n})$ per operation. Mo's algorithm orders offline queries so that moving between consecutive ranges touches only $O((n+q)\sqrt{n})$ positions in total.

Divide and conquer splits the array at a midpoint. A range answer is either entirely in the left half, entirely in the right half, or crosses the midpoint. The crossing case is computed in linear time, giving $O(n \log n)$.

> **Prerequisites:** Topic 01, sorting, and recursive thinking.
>
> **You will be able to:** implement block decomposition, answer point-update/range queries in $O(\sqrt{n})$, use Mo's algorithm for offline range queries, and write a divide-and-conquer maximum-subarray solution.

---

## 1. Square-root blocks

Choose a block size $B \approx \sqrt{n}$. Store:

- the raw array `a`;
- one aggregate per block, such as `blockSum` or `blockMin`.

A point update changes one array position and one block aggregate. A range query scans the two partial blocks element by element and combines the full blocks using their aggregates. The number of full blocks is at most $n/B$, and the partial work is at most $2B$. Choosing $B=\sqrt{n}$ balances the two at $O(\sqrt{n})$.

This is slower than a segment tree, but it is often simpler to extend. When the merge is hard to make lazy, or when the query needs a frequency table, blocks and Mo's algorithm remain practical.

---

## 2. Solved Problem 1 — The Block Ledger

> **Statement.** An array supports point additions and range-sum queries.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ integers. Each operation is `1 i x` (add $x$ to position $i$) or `2 l r` (range sum).
>
> **Output.** For each type-`2` operation, print the sum.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|a_i|,|x| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Store the sum of each block. A point update changes one element and one block sum. A range query scans the partial blocks and adds the sums of the full blocks.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    int B = max(1, (int)sqrt(n));
    int blocks = (n + B - 1) / B;
    vector<long long> sum(blocks, 0);
    for (int i = 0; i < n; ++i) sum[i / B] += a[i];

    while (q--) {
        int type;
        cin >> type;
        if (type == 1) {
            int i;
            long long x;
            cin >> i >> x;
            --i;
            a[i] += x;
            sum[i / B] += x;
        } else {
            int l, r;
            cin >> l >> r;
            --l; --r;
            long long answer = 0;
            int bl = l / B, br = r / B;
            if (bl == br) {
                for (int i = l; i <= r; ++i) answer += a[i];
            } else {
                for (int i = l; i < (bl + 1) * B; ++i) answer += a[i];
                for (int b = bl + 1; b < br; ++b) answer += sum[b];
                for (int i = br * B; i <= r; ++i) answer += a[i];
            }
            cout << answer << '\n';
        }
    }
    return 0;
}
```

**Input**

```text
5 4
1 2 3 4 5
2 1 5
1 2 5
2 2 4
2 1 2
```

**Output**

```text
15
14
8
```

After adding $5$ to position $2$, the array is $1,7,3,4,5$. The range $2..4$ sums to $14$.

**Complexity.** $O(n)$ preprocessing and $O(\sqrt{n})$ per operation.

### The trap

Using `i / B` for a 1-based index after converting to 0-based. The block index must match the array's indexing convention.

The second trap is scanning the full block that contains `l` or `r` twice. The partial loops stop at the block boundaries; the full-block loop starts after `bl` and ends before `br`.

</details>

---

## 3. Solved Problem 2 — The Block Trough

> **Statement.** An array supports point assignments and range-minimum queries.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ integers. Each operation is `1 i x` (set position $i$ to $x$) or `2 l r`.
>
> **Output.** For each type-`2` operation, print the minimum.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|a_i|,|x| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Store the minimum of each block. A point assignment changes one element and one block minimum. A range query scans the partial blocks and takes the minimum over the full blocks.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = (1LL << 62);
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    int B = max(1, (int)sqrt(n));
    int blocks = (n + B - 1) / B;
    vector<long long> mn(blocks, INF);
    for (int i = 0; i < n; ++i) mn[i / B] = min(mn[i / B], a[i]);

    while (q--) {
        int type;
        cin >> type;
        if (type == 1) {
            int i;
            long long x;
            cin >> i >> x;
            --i;
            a[i] = x;
            int b = i / B;
            mn[b] = INF;
            for (int j = b * B; j < min(n, (b + 1) * B); ++j)
                mn[b] = min(mn[b], a[j]);
        } else {
            int l, r;
            cin >> l >> r;
            --l; --r;
            long long answer = INF;
            int bl = l / B, br = r / B;
            if (bl == br) {
                for (int i = l; i <= r; ++i) answer = min(answer, a[i]);
            } else {
                for (int i = l; i < (bl + 1) * B; ++i) answer = min(answer, a[i]);
                for (int b = bl + 1; b < br; ++b) answer = min(answer, mn[b]);
                for (int i = br * B; i <= r; ++i) answer = min(answer, a[i]);
            }
            cout << answer << '\n';
        }
    }
    return 0;
}
```

**Input**

```text
6 4
4 2 7 2 5 2
2 1 6
1 2 9
2 1 6
2 2 3
```

**Output**

```text
2
2
7
```

After position $2$ becomes $9$, the array is $4,9,7,2,5,2$. The whole minimum is still $2$, and the minimum of $2..3$ is $7$.

**Complexity.** $O(n)$ preprocessing and $O(B + n/B)$ per operation, $O(\sqrt{n})$ with $B=\sqrt{n}$.

### The trap

Recomputing the block minimum over the whole array after a point assignment. Only the block containing the changed position needs recomputation.

The second trap is using `0` as the neutral for minimum. All-positive ranges then return $0$ incorrectly. Use a very large value.

</details>

---

## 4. Solved Problem 3 — The Distinct Window

> **Statement.** An array has $n$ values. Answer $q$ offline queries, each asking for the number of distinct values in $[l,r]$.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ integers. Each of the next $q$ lines contains $l$ and $r$.
>
> **Output.** For each query, print the number of distinct values.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|a_i| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Use Mo's algorithm. Sort queries by the block of `l`, then by `r` with alternating direction. Maintain a current range and a frequency array. Adding a value with frequency zero increases the distinct count; removing a value with frequency one decreases it.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Query {
    int l, r, idx, block;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<int> a(n);
    vector<int> vals;
    vals.reserve(n);
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
        vals.push_back(a[i]);
    }
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());
    for (int i = 0; i < n; ++i)
        a[i] = (int)(lower_bound(vals.begin(), vals.end(), a[i]) - vals.begin());

    int B = max(1, (int)sqrt(n));
    vector<Query> queries(q);
    for (int i = 0; i < q; ++i) {
        cin >> queries[i].l >> queries[i].r;
        --queries[i].l; --queries[i].r;
        queries[i].idx = i;
        queries[i].block = queries[i].l / B;
    }
    sort(queries.begin(), queries.end(), [](const Query& x, const Query& y) {
        if (x.block != y.block) return x.block < y.block;
        if (x.block & 1) return x.r > y.r;
        return x.r < y.r;
    });

    int distinct = 0;
    int curL = 0, curR = -1;
    vector<int> freq(vals.size(), 0);
    vector<int> answer(q);
    auto add = [&](int pos) {
        if (freq[a[pos]]++ == 0) ++distinct;
    };
    auto remove = [&](int pos) {
        if (--freq[a[pos]] == 0) --distinct;
    };

    for (const Query& qu : queries) {
        while (curL > qu.l) add(--curL);
        while (curR < qu.r) add(++curR);
        while (curL < qu.l) remove(curL++);
        while (curR > qu.r) remove(curR--);
        answer[qu.idx] = distinct;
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

The first range contains $1,2,1$, so two distinct values. The second contains $2,1,3,2,1$, so three. The whole array also has three.

**Complexity.** $O((n+q)\sqrt{n})$ time and $O(n+q)$ memory.

### The trap

Sorting by `l` block and then by `r` in the same direction for every block. Alternating the direction reduces the movement between blocks; it is not required for correctness but is much faster.

The second trap is updating `distinct` on every add instead of only when the frequency becomes one. The distinct count changes only at frequency transitions.

</details>

---

## 5. Solved Problem 4 — The Double Frequency

> **Statement.** An array has $n$ values. Answer $q$ offline queries, each asking how many distinct values occur exactly twice in $[l,r]$.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ integers. Each of the next $q$ lines contains $l$ and $r$.
>
> **Output.** For each query, print the count of values with frequency exactly two.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|a_i| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Use Mo's algorithm and maintain two arrays: `freq[v]` is the frequency of value $v$, and `countFreq[f]` is how many values currently have frequency $f$. When `freq[v]` changes from $f$ to $f+1$, decrement `countFreq[f]` and increment `countFreq[f+1]`. The answer is `countFreq[2]`.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Query {
    int l, r, idx, block;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<int> a(n), vals;
    vals.reserve(n);
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
        vals.push_back(a[i]);
    }
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());
    for (int i = 0; i < n; ++i)
        a[i] = (int)(lower_bound(vals.begin(), vals.end(), a[i]) - vals.begin());

    int B = max(1, (int)sqrt(n));
    vector<Query> queries(q);
    for (int i = 0; i < q; ++i) {
        cin >> queries[i].l >> queries[i].r;
        --queries[i].l; --queries[i].r;
        queries[i].idx = i;
        queries[i].block = queries[i].l / B;
    }
    sort(queries.begin(), queries.end(), [](const Query& x, const Query& y) {
        if (x.block != y.block) return x.block < y.block;
        if (x.block & 1) return x.r > y.r;
        return x.r < y.r;
    });

    vector<int> freq(vals.size(), 0), countFreq(n + 1, 0);
    auto add = [&](int pos) {
        int v = a[pos];
        int f = freq[v];
        if (f > 0) --countFreq[f];
        ++freq[v];
        ++countFreq[f + 1];
    };
    auto remove = [&](int pos) {
        int v = a[pos];
        int f = freq[v];
        --countFreq[f];
        --freq[v];
        if (f - 1 > 0) ++countFreq[f - 1];
    };

    int curL = 0, curR = -1;
    vector<int> answer(q);
    for (const Query& qu : queries) {
        while (curL > qu.l) add(--curL);
        while (curR < qu.r) add(++curR);
        while (curL < qu.l) remove(curL++);
        while (curR > qu.r) remove(curR--);
        answer[qu.idx] = countFreq[2];
    }
    for (int i = 0; i < q; ++i) cout << answer[i] << '\n';
    return 0;
}
```

**Input**

```text
6 3
1 1 2 2 2 3
1 6
1 4
2 5
```

**Output**

```text
1
2
0
```

In the whole array, value $2$ occurs three times and values $1,3$ occur once, so only value $2$ is not exactly twice. In $1..4$, both $1$ and $2$ occur twice. In $2..5$, value $2$ occurs three times and value $1$ once.

**Complexity.** $O((n+q)\sqrt{n})$ time and $O(n+q)$ memory.

### The trap

Updating only `freq[v]` and then scanning all frequencies per query. That makes each query $O(n)$. The `countFreq` array maintains the answer incrementally.

The second trap is forgetting the `-1` case when removing a value whose frequency becomes zero. `countFreq[0]` is not part of the answer, but the transition still must be consistent.

</details>

---

## 6. Solved Problem 5 — The Best Crossing

> **Statement.** An array has $n$ integers. Find the maximum sum of a non-empty contiguous subarray.
>
> **Input.** The first line contains $n$. The second line contains $n$ integers.
>
> **Output.** One integer: the maximum subarray sum.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^5$, $|a_i| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Divide the array at the midpoint. The best subarray is either entirely in the left half, entirely in the right half, or crosses the midpoint. The crossing case is the best suffix of the left half plus the best prefix of the right half, both computed in linear time. Recurrence: $T(n)=2T(n/2)+O(n)=O(n\log n)$.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long NEG = -(1LL << 62);

long long solve(const vector<long long>& a, int l, int r) {
    if (l == r) return a[l];
    int m = (l + r) / 2;
    long long best = max(solve(a, l, m), solve(a, m + 1, r));

    long long sum = 0, leftBest = NEG;
    for (int i = m; i >= l; --i) {
        sum += a[i];
        leftBest = max(leftBest, sum);
    }
    sum = 0;
    long long rightBest = NEG;
    for (int i = m + 1; i <= r; ++i) {
        sum += a[i];
        rightBest = max(rightBest, sum);
    }
    best = max(best, leftBest + rightBest);
    return best;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    cout << solve(a, 0, n - 1) << '\n';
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

The best subarray is $4,-1,2,1$, summing to $6$.

**Complexity.** $O(n \log n)$ time and $O(\log n)$ recursion depth.

### The trap

Initialising the crossing best to `0`. If every element is negative, the best subarray is the least negative element, not the empty subarray. Use negative infinity for the crossing suffix and prefix.

The second trap is including the midpoint in both halves. The left suffix ends at `m`, the right prefix starts at `m+1`; together they cover each element once.

</details>

---

## 7. Unsolved problems

Five problems: two block decompositions, two Mo variants, and one divide-and-conquer problem.

### 7.1 The Block Maximum

> An array supports point assignments and range-maximum queries. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.2 The Block Count

> A binary array supports point flips and range-count queries. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.3 The Mode Window

> Answer offline queries for the most frequent value in $[l,r]$, and report its frequency. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.4 The Sum Window

> Answer offline queries for the number of pairs $i<j$ in $[l,r]$ with $a_i=a_j$. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.5 The Maximum Crossing With Updates

> An array supports point updates and range maximum-subarray queries. Here $1 \le n,q \le 2 \cdot 10^5$.

Problem 7.3 and 7.4 are Mo problems where the add/remove transition needs more than one counter. Problem 7.5 is not a divide-and-conquer problem after updates; it needs a segment tree with the four-field node from Topic 01.

---

## Key Takeaways

1. Square-root decomposition stores one aggregate per block.
2. A point update touches one element and one block.
3. A range query scans two partial blocks and combines the full blocks.
4. Mo's algorithm orders offline queries to minimise range movement.
5. Add/remove transitions must update every derived counter.
6. Alternating the right-endpoint order reduces Mo movement.
7. Divide and conquer handles the left, right, and crossing cases separately.
8. The maximum-subarray crossing case is a best suffix plus a best prefix.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| block index wrong | mixed 0-based and 1-based | convert before dividing |
| double-counted boundary | partial/full loops overlap | stop at block boundaries |
| block minimum wrong | recomputed over whole array | recompute one block |
| Mo too slow | same-direction sort | alternate `r` order |
| distinct count wrong | updated on every add | update at frequency transitions |
| exactly-two count wrong | only `freq` maintained | maintain `countFreq` too |
| all-negative answer is 0 | crossing initialised to 0 | use negative infinity |
| crossing double-counts midpoint | both sides include `m` | left ends at `m`, right starts at `m+1` |

---

## Next Up

Batch 1 ends here. Batch 2 covers Advanced Trees: binary jumping, small-to-large merging, heavy-light decomposition, centroid decomposition, virtual trees, and Kruskal reconstruction trees.
