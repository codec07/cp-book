# Topic 04 — Range Queries — Part 4 (Sparse Segment Tree & 2D Range Queries)

The segment trees so far allocate a node for every interval of the coordinate range. That is fine when coordinates are at most $2 \cdot 10^5$, but not when they reach $10^9$. A **sparse segment tree** creates a node only when an update actually visits it.

The second half of the topic moves to two dimensions. A 2D prefix sum answers static rectangles; a 2D Fenwick tree handles point updates; a persistent segment tree answers order-statistic queries on a range by storing every prefix version.

> **Prerequisites:** Topics 01 and 03, coordinate compression, and the idea of a persistent data structure.
>
> **You will be able to:** implement a sparse segment tree over a huge coordinate range, build 2D prefix sums, use a 2D Fenwick tree, and answer k-th-smallest queries with a persistent segment tree.

---

## 1. Sparse allocation

A normal segment tree on $[1,10^9]$ would need about $4 \cdot 10^9$ nodes. A sparse tree starts with one empty node and allocates a child only when an update enters it. One point update creates $O(\log C)$ nodes, where $C$ is the coordinate range. With $q$ updates, the total is $O(q \log C)$.

```cpp
struct Node {
    int left, right;
    long long sum;
};
vector<Node> tree;       // tree[0] is the empty node
int root = 0;

int add(int p, long long l, long long r, long long idx, long long val) {
    if (p == 0) {
        p = (int)tree.size();
        tree.push_back(Node{0, 0, 0});
    }
    tree[p].sum += val;
    if (l == r) return p;
    long long m = (l + r) / 2;
    if (idx <= m) {
        int child = add(tree[p].left, l, m, idx, val);
        tree[p].left = child;
    } else {
        int child = add(tree[p].right, m + 1, r, idx, val);
        tree[p].right = child;
    }
    return p;
}
```

The function returns the index of the node it used. This is important: passing a reference to a `vector` element is unsafe, because a recursive `push_back` can reallocate the vector and invalidate that reference. Return the child index and assign it after the recursive call.

For $q = 2 \cdot 10^5$ and $C = 10^9$, the tree has about $q \cdot 30 \approx 6 \cdot 10^6$ nodes in the worst case. That is large but manageable with compact nodes; in practice, far fewer nodes are created when updates share prefixes.

---

## 2. Solved Problem 1 — The Sparse Ledger

> **Statement.** An array is indexed from $1$ to $10^9$ and initially contains zeros. Support point additions and range-sum queries.
>
> **Input.** The first line contains $q$. Each operation is `1 idx x` (add $x$ at `idx`) or `2 l r` (sum from $l$ to $r$).
>
> **Output.** For every type-`2` operation, print the sum.
>
> **Constraints.** $1 \le q \le 2 \cdot 10^5$, $1 \le idx,l,r \le 10^9$, $|x| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

The coordinate range is too large for a dense tree. Use a sparse segment tree over $[1,10^9]$. Each point update allocates only the nodes on one root-to-leaf path. A range query returns zero for an unallocated node, because every value in that interval is still zero.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Node {
    int left, right;
    long long sum;
};

struct SparseSeg {
    vector<Node> t;
    int root;
    SparseSeg() : root(0) {
        t.push_back(Node{0, 0, 0});
    }
    int add(int p, long long l, long long r, long long idx, long long val) {
        if (p == 0) {
            p = (int)t.size();
            t.push_back(Node{0, 0, 0});
        }
        t[p].sum += val;
        if (l == r) return p;
        long long m = (l + r) / 2;
        if (idx <= m) {
            int child = add(t[p].left, l, m, idx, val);
            t[p].left = child;
        } else {
            int child = add(t[p].right, m + 1, r, idx, val);
            t[p].right = child;
        }
        return p;
    }
    long long query(int p, long long l, long long r, long long ql, long long qr) const {
        if (p == 0 || qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return t[p].sum;
        long long m = (l + r) / 2;
        return query(t[p].left, l, m, ql, qr)
             + query(t[p].right, m + 1, r, ql, qr);
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> q;
    SparseSeg st;
    const long long MAXC = 1000000000LL;
    while (q--) {
        int type;
        cin >> type;
        if (type == 1) {
            long long idx, x;
            cin >> idx >> x;
            st.root = st.add(st.root, 1, MAXC, idx, x);
        } else {
            long long l, r;
            cin >> l >> r;
            cout << st.query(st.root, 1, MAXC, l, r) << '\n';
        }
    }
    return 0;
}
```

**Input**

```text
6
1 5 7
1 1000000000 3
2 1 10
2 5 1000000000
1 5 -2
2 5 5
```

**Output**

```text
7
10
5
```

Only positions $5$ and $10^9$ are nonzero. The range $1..10$ contains $7$; the range $5..10^9$ contains $7+3=10$; after subtracting $2$ from position $5$, that position is $5$.

**Complexity.** $O(q \log C)$ time and $O(q \log C)$ memory, where $C=10^9$.

### The trap

Passing the child pointer by value. The recursive call allocates a node, but the parent's `left` or `right` stays zero, so the value is lost.

The second trap is a dense `4 * n` allocation. With $n=10^9$ that is an immediate memory failure.

</details>

---

## 3. Solved Problem 2 — The Static Rectangle

> **Statement.** An $n \times m$ grid contains integers. Answer $q$ queries, each asking for the sum inside the rectangle with corners $(x_1,y_1)$ and $(x_2,y_2)$.
>
> **Input.** The first line contains $n$ and $m$. The next $n$ lines contain $m$ integers. The next line contains $q$. Each of the next $q$ lines contains $x_1,y_1,x_2,y_2$.
>
> **Output.** For each query, print the rectangle sum.
>
> **Constraints.** $1 \le n,m \le 1000$, $1 \le q \le 2 \cdot 10^5$, $|value| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Build a 2D prefix sum. The sum of any rectangle is the inclusion-exclusion of four prefix values. This is the 2D version of the prefix-sum formula.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<long long>> pref(n + 1, vector<long long>(m + 1, 0));
    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= m; ++j) {
            long long x;
            cin >> x;
            pref[i][j] = x + pref[i - 1][j] + pref[i][j - 1] - pref[i - 1][j - 1];
        }
    }
    int q;
    cin >> q;
    while (q--) {
        int x1, y1, x2, y2;
        cin >> x1 >> y1 >> x2 >> y2;
        long long answer = pref[x2][y2]
                         - pref[x1 - 1][y2]
                         - pref[x2][y1 - 1]
                         + pref[x1 - 1][y1 - 1];
        cout << answer << '\n';
    }
    return 0;
}
```

**Input**

```text
3 3
1 2 3
4 5 6
7 8 9
2
1 1 2 2
2 2 3 3
```

**Output**

```text
12
28
```

The first rectangle is $1+2+4+5=12$. The second is $5+6+8+9=28$.

**Complexity.** $O(nm+q)$ time and $O(nm)$ memory.

### The trap

Using 32-bit values. A $1000 \times 1000$ grid with values up to $10^9$ has a total near $10^{15}$.

The second trap is swapping the inclusion-exclusion signs. The lower-left and upper-right terms are subtracted; the top-left term is added back.

</details>

---

## 4. Solved Problem 3 — The Dynamic Rectangle

> **Statement.** An $n \times m$ grid supports point additions and rectangle-sum queries.
>
> **Input.** The first line contains $n$ and $m$. The next $n$ lines contain $m$ integers. The next line contains $q$. Each operation is `1 x y v` (add $v$ to cell $(x,y)$) or `2 x1 y1 x2 y2` (rectangle sum).
>
> **Output.** For every type-`2` operation, print the sum.
>
> **Constraints.** $1 \le n,m \le 1000$, $1 \le q \le 2 \cdot 10^5$, $|value|,|v| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

A 2D Fenwick tree stores a point update and answers a 2D prefix sum in $O(\log n \log m)$. The rectangle sum is inclusion-exclusion of four prefix sums.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Fenwick2D {
    int n, m;
    vector<vector<long long>> bit;
    Fenwick2D(int n, int m) : n(n), m(m), bit(n + 1, vector<long long>(m + 1, 0)) {}
    void add(int x, int y, long long val) {
        for (int i = x; i <= n; i += i & -i)
            for (int j = y; j <= m; j += j & -j)
                bit[i][j] += val;
    }
    long long sum(int x, int y) const {
        long long s = 0;
        for (int i = x; i > 0; i -= i & -i)
            for (int j = y; j > 0; j -= j & -j)
                s += bit[i][j];
        return s;
    }
    long long rect(int x1, int y1, int x2, int y2) const {
        return sum(x2, y2) - sum(x1 - 1, y2)
             - sum(x2, y1 - 1) + sum(x1 - 1, y1 - 1);
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    Fenwick2D fw(n, m);
    for (int i = 1; i <= n; ++i)
        for (int j = 1; j <= m; ++j) {
            long long x;
            cin >> x;
            fw.add(i, j, x);
        }
    int q;
    cin >> q;
    while (q--) {
        int type;
        cin >> type;
        if (type == 1) {
            int x, y;
            long long v;
            cin >> x >> y >> v;
            fw.add(x, y, v);
        } else {
            int x1, y1, x2, y2;
            cin >> x1 >> y1 >> x2 >> y2;
            cout << fw.rect(x1, y1, x2, y2) << '\n';
        }
    }
    return 0;
}
```

**Input**

```text
3 3
1 2 3
4 5 6
7 8 9
5
2 1 1 2 2
1 2 2 10
2 1 1 3 3
2 2 2 2 2
2 1 1 1 1
```

**Output**

```text
12
55
15
1
```

The initial $2 \times 2$ sum is $12$. Adding $10$ to the centre makes the whole grid sum $55$; the centre cell is $15$; the top-left cell is still $1$.

**Complexity.** $O((nm+q)\log n \log m)$ time and $O(nm)$ memory.

### The trap

Using a 2D prefix sum with point updates. Rebuilding after every update is $O(nm)$ per operation.

The second trap is an off-by-one in the rectangle. The 2D Fenwick uses 1-based coordinates, and the four-prefix formula needs `x1-1` and `y1-1`.

</details>

---

## 5. Solved Problem 4 — The K-th Archive

> **Statement.** An array has $n$ integers. Answer $q$ queries, each giving $l,r,k$; report the $k$-th smallest value in the subarray $a_l,\ldots,a_r$.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ integers. Each of the next $q$ lines contains $l,r,k$.
>
> **Output.** For each query, print the $k$-th smallest value.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|a_i| \le 10^9$, $1 \le k \le r-l+1$.

<details>
<summary>Solution</summary>

### Why this approach

Compress the values and build a persistent segment tree over ranks. Version $i$ contains the frequencies of the first $i$ elements. The multiset of $[l,r]$ is the difference between versions $r$ and $l-1$. Descend by comparing $k$ with the number of elements in the left rank interval.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Node {
    int left, right, sum;
};

vector<Node> tree;
vector<int> roots;

int update(int prev, int l, int r, int idx) {
    Node copy = tree[prev];
    int cur = (int)tree.size();
    tree.push_back(copy);
    ++tree[cur].sum;
    if (l != r) {
        int m = (l + r) / 2;
        if (idx <= m) {
            int child = update(tree[prev].left, l, m, idx);
            tree[cur].left = child;
        } else {
            int child = update(tree[prev].right, m + 1, r, idx);
            tree[cur].right = child;
        }
    }
    return cur;
}

int kth(int before, int after, int l, int r, int k) {
    if (l == r) return l;
    int m = (l + r) / 2;
    int leftCount = tree[tree[after].left].sum - tree[tree[before].left].sum;
    if (k <= leftCount)
        return kth(tree[before].left, tree[after].left, l, m, k);
    return kth(tree[before].right, tree[after].right, m + 1, r, k - leftCount);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> a(n + 1), vals;
    vals.reserve(n);
    for (int i = 1; i <= n; ++i) {
        cin >> a[i];
        vals.push_back(a[i]);
    }
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());
    int m = (int)vals.size();

    tree.push_back(Node{0, 0, 0});
    roots.assign(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        int rank = (int)(lower_bound(vals.begin(), vals.end(), a[i]) - vals.begin()) + 1;
        roots[i] = update(roots[i - 1], 1, m, rank);
    }

    while (q--) {
        int l, r, k;
        cin >> l >> r >> k;
        int rank = kth(roots[l - 1], roots[r], 1, m, k);
        cout << vals[rank - 1] << '\n';
    }
    return 0;
}
```

**Input**

```text
5 3
5 1 4 2 3
1 5 3
2 4 2
1 3 1
```

**Output**

```text
3
2
1
```

The whole array sorted is $1,2,3,4,5$, so the third is $3$. In $1,4,2$, the second smallest is $2$. In $5,1,4$, the smallest is $1$.

**Complexity.** $O((n+q)\log n)$ time and $O(n \log n)$ memory.

### The trap

Building a new segment tree from scratch for every prefix. That is $O(n^2)$ memory. A persistent update copies only the $O(\log n)$ nodes on one path.

The second trap is comparing against the total count instead of the left-child count. The k-th descent needs the number of elements in the left rank interval.

</details>

---

## 6. Solved Problem 5 — The Sparse Maximum

> **Statement.** An array is indexed from $1$ to $10^9$ and initially contains zeros. Support point additions and range-maximum queries.
>
> **Input.** The first line contains $q$. Each operation is `1 idx x` (add $x$ at `idx`) or `2 l r` (maximum from $l$ to $r$).
>
> **Output.** For every type-`2` operation, print the maximum.
>
> **Constraints.** $1 \le q \le 2 \cdot 10^5$, $1 \le idx,l,r \le 10^9$, $|x| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

The structure is the same sparse tree as Problem 1, but each node stores the maximum of its interval. An unallocated node has value zero because the initial array is all zeros. A range query merges with `max`.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Node {
    int left, right;
    long long mx;
};

struct SparseSeg {
    vector<Node> t;
    int root;
    SparseSeg() : root(0) {
        t.push_back(Node{0, 0, 0});
    }
    int add(int p, long long l, long long r, long long idx, long long val) {
        if (p == 0) {
            p = (int)t.size();
            t.push_back(Node{0, 0, 0});
        }
        if (l == r) {
            t[p].mx += val;
            return p;
        }
        long long m = (l + r) / 2;
        if (idx <= m) {
            int child = add(t[p].left, l, m, idx, val);
            t[p].left = child;
        } else {
            int child = add(t[p].right, m + 1, r, idx, val);
            t[p].right = child;
        }
        long long leftMax = t[p].left ? t[t[p].left].mx : 0;
        long long rightMax = t[p].right ? t[t[p].right].mx : 0;
        t[p].mx = max(leftMax, rightMax);
        return p;
    }
    long long query(int p, long long l, long long r, long long ql, long long qr) const {
        if (p == 0 || qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return t[p].mx;
        long long m = (l + r) / 2;
        return max(query(t[p].left, l, m, ql, qr),
                   query(t[p].right, m + 1, r, ql, qr));
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> q;
    SparseSeg st;
    const long long MAXC = 1000000000LL;
    while (q--) {
        int type;
        cin >> type;
        if (type == 1) {
            long long idx, x;
            cin >> idx >> x;
            st.root = st.add(st.root, 1, MAXC, idx, x);
        } else {
            long long l, r;
            cin >> l >> r;
            cout << st.query(st.root, 1, MAXC, l, r) << '\n';
        }
    }
    return 0;
}
```

**Input**

```text
5
1 7 10
1 1000000000 4
2 1 1000000000
1 7 -3
2 1 1000000000
```

**Output**

```text
10
7
```

After the first two updates, the maximum is $10$ at position $7$. Subtracting $3$ from that position leaves $7$, while position $10^9$ still has $4$.

**Complexity.** $O(q \log C)$ time and $O(q \log C)$ memory.

### The trap

Initialising an unallocated node's maximum to negative infinity. The initial array is zero, so an empty interval contributes zero to the maximum. Using negative infinity is correct only if the problem allows an empty query or starts with negative values.

The second trap is forgetting to recompute the parent's maximum after a point update. The leaf changes, but the ancestors must be pulled up.

</details>

---

## 7. Unsolved problems

Five problems: two sparse trees, one 2D prefix, one 2D Fenwick, and one persistent tree.

### 7.1 The Sparse Minimum

> An array indexed from $1$ to $10^9$ starts at zero. Support point additions and range-minimum queries. Here $1 \le q \le 2 \cdot 10^5$.

### 7.2 The Sparse Count

> An array indexed from $1$ to $10^9$ starts at zero. Support point assignments and count how many positions in a range are nonzero. Here $1 \le q \le 2 \cdot 10^5$.

### 7.3 The Static Maximum Rectangle

> An $n \times m$ grid is static. Answer $q$ queries for the maximum value inside a rectangle. Here $1 \le n,m \le 1000$, $1 \le q \le 2 \cdot 10^5$.

### 7.4 The Dynamic Diagonal

> An $n \times m$ grid supports point additions and queries for the sum on the main diagonal of a rectangle. Here $1 \le n,m \le 1000$.

### 7.5 The K-th With Duplicates

> An array has $n$ integers, possibly repeated. Answer $q$ queries for the $k$-th smallest value in a subarray, counting duplicates separately. Here $1 \le n,q \le 2 \cdot 10^5$.

Problem 7.2 needs a count tree rather than a sum tree. Problem 7.3 is not a 2D prefix problem because maximum has no inverse; a 2D sparse table or segment tree is required.

---

## Key Takeaways

1. A sparse segment tree allocates nodes only on visited paths.
2. Point updates create $O(\log C)$ nodes; unvisited intervals remain implicit.
3. A 2D prefix sum answers static rectangles by inclusion-exclusion.
4. A 2D Fenwick tree supports point updates and rectangle sums.
5. A persistent segment tree stores every prefix version with path copying.
6. The k-th smallest in $[l,r]$ is a descent on the difference of two versions.
7. Coordinate compression keeps persistent trees small.
8. Sparse structures trade memory for coordinate range.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| sparse update lost | reference invalidated by `push_back` | return and store child index |
| dense tree out of memory | `4 * 10^9` nodes | allocate lazily |
| empty sparse node wrong | neutral not matching initial value | use zero for zero-initialised arrays |
| 2D prefix overflow | `int` | use `long long` |
| rectangle sum off by one | missing `x1-1`/`y1-1` | inclusion-exclusion |
| 2D Fenwick update wrong | 0-based loop | use 1-based coordinates |
| persistent tree too large | rebuilt every prefix | path-copy one update |
| k-th query wrong side | compared total count | compare left-child count |

---

## Next Up

Topic 05 changes the shape of the algorithm rather than the tree. Square-root decomposition groups the array into blocks, and divide-and-conquer answers queries by splitting the range around a midpoint.
