# Topic 01 — Range Queries — Part 1 (Applications of Segment Trees)

A segment tree stores an aggregate for every interval in a divide-and-conquer decomposition of an array. It answers range queries and point updates in $O(\log n)$, but its real power is the **merge function**: once a problem can be expressed as “combine the answers of two adjacent intervals”, the same tree shape solves it.

This topic starts with the standard sum tree, then changes the stored value: minimum and count, maximum for a descent, maximum subarray, and a frequency tree for inversions. The tree shape never changes. Only the node and the merge change.

> **Prerequisites:** arrays, prefix sums, binary search, and the segment-tree idea from Chapter 5.
>
> **You will be able to:** build a segment tree over any associative merge, answer range queries, descend to the first position satisfying a predicate, store multi-field nodes, and use coordinate compression.

---

## 1. The contract

A segment tree works when the query operation is **associative**:

$$(a \circ b) \circ c = a \circ (b \circ c).$$

Sum, minimum, maximum, gcd, matrix product, and “maximum subarray” all qualify. Subtraction and division generally do not, which is why prefix sums can answer range sums but cannot answer range minimums.

Each node stores the aggregate of its interval. A query splits the requested range into $O(\log n)$ disjoint nodes and merges their values in order. A point update changes one leaf and recomputes its ancestors.

```cpp
struct SegTree {
    int n;
    vector<long long> t;
    SegTree(const vector<long long>& a) {
        n = (int)a.size();
        t.assign(4 * n, 0);
        build(1, 0, n - 1, a);
    }
    void build(int p, int l, int r, const vector<long long>& a) {
        if (l == r) { t[p] = a[l]; return; }
        int m = (l + r) / 2;
        build(2 * p, l, m, a);
        build(2 * p + 1, m + 1, r, a);
        t[p] = t[2 * p] + t[2 * p + 1];
    }
    void add(int p, int l, int r, int idx, long long val) {
        if (l == r) { t[p] += val; return; }
        int m = (l + r) / 2;
        if (idx <= m) add(2 * p, l, m, idx, val);
        else add(2 * p + 1, m + 1, r, idx, val);
        t[p] = t[2 * p] + t[2 * p + 1];
    }
    long long query(int p, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return t[p];
        int m = (l + r) / 2;
        return query(2 * p, l, m, ql, qr)
             + query(2 * p + 1, m + 1, r, ql, qr);
    }
};
```

The tree uses $4n$ nodes, $O(n)$ memory, and $O(\log n)$ per operation.

---

## 2. Solved Problem 1 — The Dynamic Ledger

> **Statement.** An array of $n$ integers supports two operations: add $x$ to one position, and report the sum of a range.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ integers. Each of the next $q$ lines is either `1 i x` or `2 l r`.
>
> **Output.** For every type-`2` operation, print the range sum.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|a_i|,|x| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Sum is associative, so a segment tree stores the sum of every interval. A point update changes one leaf and recomputes its ancestors. A range query merges the fully covered nodes.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct SegTree {
    int n;
    vector<long long> t;
    SegTree(const vector<long long>& a) {
        n = (int)a.size();
        t.assign(4 * n, 0);
        build(1, 0, n - 1, a);
    }
    void build(int p, int l, int r, const vector<long long>& a) {
        if (l == r) { t[p] = a[l]; return; }
        int m = (l + r) / 2;
        build(2 * p, l, m, a);
        build(2 * p + 1, m + 1, r, a);
        t[p] = t[2 * p] + t[2 * p + 1];
    }
    void add(int p, int l, int r, int idx, long long val) {
        if (l == r) { t[p] += val; return; }
        int m = (l + r) / 2;
        if (idx <= m) add(2 * p, l, m, idx, val);
        else add(2 * p + 1, m + 1, r, idx, val);
        t[p] = t[2 * p] + t[2 * p + 1];
    }
    long long query(int p, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return t[p];
        int m = (l + r) / 2;
        return query(2 * p, l, m, ql, qr)
             + query(2 * p + 1, m + 1, r, ql, qr);
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    SegTree st(a);
    while (q--) {
        int type;
        cin >> type;
        if (type == 1) {
            int i;
            long long x;
            cin >> i >> x;
            --i;
            st.add(1, 0, n - 1, i, x);
        } else {
            int l, r;
            cin >> l >> r;
            --l; --r;
            cout << st.query(1, 0, n - 1, l, r) << '\n';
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

After adding $5$ to position $2$, the array is $1,7,3,4,5$. The range $2..4$ sums to $14$, and $1..2$ sums to $8$.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

Using inclusive internal indices but exclusive input indices, or the reverse. Convert once at input and keep one convention.

The second trap is a neutral value that is wrong for the merge. For sums the neutral is `0`; for minimum it is infinity; for maximum it is negative infinity.

</details>

---

## 3. Solved Problem 2 — The Minimum Census

> **Statement.** An array supports point assignments. For each query range, report the minimum value and how many times it occurs in the range.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ integers. Each operation is `1 i x` (set position $i$ to $x$) or `2 l r`.
>
> **Output.** For every type-`2` operation, print the minimum and its count.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|a_i|,|x| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Store a pair `(minimum, count)`. Merging two pairs takes the smaller minimum; if the minima are equal, add the counts. The pair is associative, so a segment tree works without modification.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

const int INF = 2000000000;
struct Node {
    int mn, cnt;
};
Node mergeNode(Node a, Node b) {
    if (a.mn < b.mn) return a;
    if (b.mn < a.mn) return b;
    return Node{a.mn, a.cnt + b.cnt};
}

struct SegTree {
    int n;
    vector<Node> t;
    SegTree(const vector<int>& a) {
        n = (int)a.size();
        t.assign(4 * n, Node{INF, 0});
        build(1, 0, n - 1, a);
    }
    void build(int p, int l, int r, const vector<int>& a) {
        if (l == r) { t[p] = Node{a[l], 1}; return; }
        int m = (l + r) / 2;
        build(2 * p, l, m, a);
        build(2 * p + 1, m + 1, r, a);
        t[p] = mergeNode(t[2 * p], t[2 * p + 1]);
    }
    void setValue(int p, int l, int r, int idx, int val) {
        if (l == r) { t[p] = Node{val, 1}; return; }
        int m = (l + r) / 2;
        if (idx <= m) setValue(2 * p, l, m, idx, val);
        else setValue(2 * p + 1, m + 1, r, idx, val);
        t[p] = mergeNode(t[2 * p], t[2 * p + 1]);
    }
    Node query(int p, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return Node{INF, 0};
        if (ql <= l && r <= qr) return t[p];
        int m = (l + r) / 2;
        return mergeNode(query(2 * p, l, m, ql, qr),
                         query(2 * p + 1, m + 1, r, ql, qr));
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    SegTree st(a);
    while (q--) {
        int type;
        cin >> type;
        if (type == 1) {
            int i, x;
            cin >> i >> x;
            --i;
            st.setValue(1, 0, n - 1, i, x);
        } else {
            int l, r;
            cin >> l >> r;
            --l; --r;
            Node res = st.query(1, 0, n - 1, l, r);
            cout << res.mn << ' ' << res.cnt << '\n';
        }
    }
    return 0;
}
```

**Input**

```text
6 5
4 2 7 2 5 2
2 1 6
2 2 4
2 3 5
1 2 9
2 1 6
```

**Output**

```text
2 3
2 2
2 1
2 2
```

After setting position $2$ to $9$, the array is $4,9,7,2,5,2$, whose minimum is $2$ and occurs twice.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

Returning only the minimum and then counting it with a second query. That doubles the work and is easy to get wrong at boundaries. Merge the count together with the minimum.

The second trap is using `INT_MAX` as the neutral and then adding counts for empty nodes. The empty node must be `{INF, 0}` so it never contributes a count.

</details>

---

## 4. Solved Problem 3 — The First Shelf Above

> **Statement.** An array of shelf heights supports point assignments. For each query `l r x`, find the first position in `[l,r]` whose height is at least $x$. Print its 1-based index, or `-1`.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ integers. Each operation is `1 i x` or `2 l r x`.
>
> **Output.** For every type-`2` operation, print the first valid index or `-1`.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $0 \le a_i,x \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Store the maximum of each interval. At a node, if its maximum is below $x$, no position inside can qualify. Otherwise descend: try the left child first, then the right. This is a segment-tree descent, not a binary search over a prefix, and it respects the query range.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct SegTree {
    int n;
    vector<int> t;
    SegTree(const vector<int>& a) {
        n = (int)a.size();
        t.assign(4 * n, 0);
        build(1, 0, n - 1, a);
    }
    void build(int p, int l, int r, const vector<int>& a) {
        if (l == r) { t[p] = a[l]; return; }
        int m = (l + r) / 2;
        build(2 * p, l, m, a);
        build(2 * p + 1, m + 1, r, a);
        t[p] = max(t[2 * p], t[2 * p + 1]);
    }
    void setValue(int p, int l, int r, int idx, int val) {
        if (l == r) { t[p] = val; return; }
        int m = (l + r) / 2;
        if (idx <= m) setValue(2 * p, l, m, idx, val);
        else setValue(2 * p + 1, m + 1, r, idx, val);
        t[p] = max(t[2 * p], t[2 * p + 1]);
    }
    int firstAtLeast(int p, int l, int r, int ql, int qr, int x) {
        if (qr < l || r < ql || t[p] < x) return -1;
        if (l == r) return l;
        int m = (l + r) / 2;
        int left = firstAtLeast(2 * p, l, m, ql, qr, x);
        if (left != -1) return left;
        return firstAtLeast(2 * p + 1, m + 1, r, ql, qr, x);
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    SegTree st(a);
    while (q--) {
        int type;
        cin >> type;
        if (type == 1) {
            int i, x;
            cin >> i >> x;
            --i;
            st.setValue(1, 0, n - 1, i, x);
        } else {
            int l, r, x;
            cin >> l >> r >> x;
            --l; --r;
            int pos = st.firstAtLeast(1, 0, n - 1, l, r, x);
            cout << (pos == -1 ? -1 : pos + 1) << '\n';
        }
    }
    return 0;
}
```

**Input**

```text
5 5
1 3 2 7 5
2 1 5 4
2 1 3 3
1 1 6
2 1 5 6
2 2 3 8
```

**Output**

```text
4
2
1
-1
```

The first height at least $4$ is at position $4$. After position $1$ becomes $6$, the first height at least $6$ is position $1$. No position in $2..3$ reaches $8$.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

Binary searching on a prefix maximum. A prefix maximum can be high because of an element outside the query range, so it does not answer “first inside `[l,r]`”. The descent must carry the query bounds.

The second trap is visiting the right child before the left. The left child contains earlier positions, so it must be tried first.

</details>

---

## 5. Solved Problem 4 — The Best Stretch

> **Statement.** An array supports point additions. For each query range, find the maximum sum of a non-empty contiguous subarray inside that range.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ integers. Each operation is `1 i x` (add $x$ to position $i$) or `2 l r`.
>
> **Output.** For every type-`2` operation, print the maximum subarray sum.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|a_i|,|x| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

For an interval store four values: total sum, best prefix, best suffix, and best subarray. When two intervals are concatenated, the best subarray is the best of the left, the right, or a suffix of the left plus a prefix of the right. These four values merge associatively.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Node {
    long long sum, pref, suff, best;
};
Node mergeNode(Node a, Node b) {
    Node c;
    c.sum = a.sum + b.sum;
    c.pref = max(a.pref, a.sum + b.pref);
    c.suff = max(b.suff, b.sum + a.suff);
    c.best = max(max(a.best, b.best), a.suff + b.pref);
    return c;
}

struct SegTree {
    int n;
    vector<Node> t;
    SegTree(const vector<long long>& a) {
        n = (int)a.size();
        t.assign(4 * n, Node{0, 0, 0, 0});
        build(1, 0, n - 1, a);
    }
    void build(int p, int l, int r, const vector<long long>& a) {
        if (l == r) {
            t[p] = Node{a[l], a[l], a[l], a[l]};
            return;
        }
        int m = (l + r) / 2;
        build(2 * p, l, m, a);
        build(2 * p + 1, m + 1, r, a);
        t[p] = mergeNode(t[2 * p], t[2 * p + 1]);
    }
    void add(int p, int l, int r, int idx, long long val) {
        if (l == r) {
            t[p].sum += val;
            t[p].pref += val;
            t[p].suff += val;
            t[p].best += val;
            return;
        }
        int m = (l + r) / 2;
        if (idx <= m) add(2 * p, l, m, idx, val);
        else add(2 * p + 1, m + 1, r, idx, val);
        t[p] = mergeNode(t[2 * p], t[2 * p + 1]);
    }
    Node query(int p, int l, int r, int ql, int qr) {
        if (ql <= l && r <= qr) return t[p];
        int m = (l + r) / 2;
        if (qr <= m) return query(2 * p, l, m, ql, qr);
        if (ql > m) return query(2 * p + 1, m + 1, r, ql, qr);
        return mergeNode(query(2 * p, l, m, ql, qr),
                         query(2 * p + 1, m + 1, r, ql, qr));
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    SegTree st(a);
    while (q--) {
        int type;
        cin >> type;
        if (type == 1) {
            int i;
            long long x;
            cin >> i >> x;
            --i;
            st.add(1, 0, n - 1, i, x);
        } else {
            int l, r;
            cin >> l >> r;
            --l; --r;
            cout << st.query(1, 0, n - 1, l, r).best << '\n';
        }
    }
    return 0;
}
```

**Input**

```text
5 4
-2 1 -3 4 -1
2 1 5
1 3 5
2 1 5
2 2 4
```

**Output**

```text
4
7
7
```

Initially the best subarray is `[4]`. After adding $5$ to position $3$, the array is $-2,1,2,4,-1$, and `1+2+4=7` is the best. The query `2..4` also gives $7$.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

Initialising a leaf's best prefix or suffix to `0`. The problem requires a non-empty subarray, so all four leaf values must be the element itself. Allowing empty subarrays changes the answer for all-negative ranges.

The second trap is a query that crosses the midpoint and returns only one side. Merge both sides in the crossing case.

</details>

---

## 6. Solved Problem 5 — The Inversion Ledger

> **Statement.** Count the number of pairs $i<j$ with $a_i>a_j$.
>
> **Input.** The first line contains $n$. The second line contains $n$ integers.
>
> **Output.** One integer: the inversion count.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^5$, $|a_i| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Compress the values to ranks. Scan left to right and maintain a segment tree of frequencies. Before inserting $a_i$, query how many inserted values are strictly greater than it. Each such value forms one inversion with $a_i$. Then insert $a_i$.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct SegTree {
    int n;
    vector<int> t;
    SegTree(int n) : n(n), t(4 * n, 0) {}
    void add(int p, int l, int r, int idx) {
        if (l == r) { ++t[p]; return; }
        int m = (l + r) / 2;
        if (idx <= m) add(2 * p, l, m, idx);
        else add(2 * p + 1, m + 1, r, idx);
        t[p] = t[2 * p] + t[2 * p + 1];
    }
    int query(int p, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return t[p];
        int m = (l + r) / 2;
        return query(2 * p, l, m, ql, qr)
             + query(2 * p + 1, m + 1, r, ql, qr);
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n), vals;
    vals.reserve(n);
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
        vals.push_back(a[i]);
    }
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());

    int m = (int)vals.size();
    SegTree st(m);
    long long answer = 0;
    for (int i = 0; i < n; ++i) {
        int rank = (int)(lower_bound(vals.begin(), vals.end(), a[i]) - vals.begin());
        if (rank + 1 < m)
            answer += st.query(1, 0, m - 1, rank + 1, m - 1);
        st.add(1, 0, m - 1, rank);
    }
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
5
2 4 1 3 5
```

**Output**

```text
3
```

The inversions are $(2,1)$, $(4,1)$, and $(4,3)$.

**Complexity.** $O(n \log n)$ time and $O(n)$ memory.

### The trap

Querying `rank..m-1` instead of `rank+1..m-1`. That counts equal values as inversions, but the definition is strict.

The second trap is using `int` for the answer. With $n=2 \cdot 10^5$, the number of inversions can be about $2 \cdot 10^{10}$.

</details>

---

## 7. Unsolved problems

Five problems: two monoid changes, one descent, one compressed frequency tree, and one tree of pairs.

### 7.1 The Product Shelf

> An array supports point assignments and range product queries modulo $10^9+7$. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.2 The Maximum Census

> An array supports point assignments. For each range, report the maximum and its count. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.3 The Last Shelf Above

> An array supports point assignments. For each query `l r x`, find the last position in `[l,r]` with value at least $x$. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.4 The Gcd Ledger

> An array supports point assignments and range gcd queries. Here $1 \le n,q \le 2 \cdot 10^5$, $1 \le a_i \le 10^9$.

### 7.5 The Decreasing Pairs

> Count pairs $i<j$ with $a_i \ge a_j$. Here $1 \le n \le 2 \cdot 10^5$.

Problem 7.3 reverses the descent order. Problem 7.5 changes the strict inequality to a non-strict one.

---

## Key Takeaways

1. A segment tree needs an associative merge, not a specific operation.
2. Store exactly what the answer needs; multi-field nodes are normal.
3. A descent uses the stored maximum/minimum to prune whole intervals.
4. The neutral value must match the merge and must not contribute to counts.
5. Coordinate compression turns large values into ranks.
6. Query bounds must travel with a descent.
7. Use `long long` for sums and inversion counts.
8. The tree shape stays the same; the node and merge change.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| empty query returns wrong value | neutral is wrong | choose identity for the merge |
| first-position search misses range | descent ignores `[l,r]` | carry query bounds |
| count includes empty node | empty node has count 1 | use count 0 |
| all-negative subarray returns 0 | empty subarray allowed by mistake | leaf values equal the element |
| equal values counted as inversions | queried `rank..` | query `rank+1..` |
| sum overflows | `int` tree | use `long long` |
| point update wrong branch | index convention | convert once |
| query crosses midpoint but returns one side | missing merge | merge both sides |

---

## Next Up

Topic 02 makes the queries offline. Instead of answering each range independently, it sorts the queries by an endpoint and sweeps a data structure across the array. That turns several two-dimensional-looking problems into one-dimensional Fenwick updates.
