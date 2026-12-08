# Topic 03 — Range Queries — Part 3 (Range Update Range Query)

A point update touches one leaf. A range update can touch $O(n)$ leaves, so visiting them all is too slow. **Lazy propagation** stores the pending update at a node and applies it to the children only when someone later enters that node.

The node still stores the same aggregate. The new part is a **tag**: a description of an update that has been applied to the whole interval but not yet pushed to its children. A range-add tag is a number; a range-assign tag needs a “has value” flag; a flip tag is a bit.

> **Prerequisites:** Topic 01, segment-tree build/query/update, and the idea of a function composition.
>
> **You will be able to:** implement range add/range sum, range assign/range sum, range add/range min or max, and range flip/range sum.

---

## 1. The lazy contract

Each node stores:

- `tree[p]`: the aggregate of its interval, already including every tag applied at `p`;
- `lazy[p]`: the update that must still be applied to the children.

When a full interval is updated, apply the update to `tree[p]` and compose it into `lazy[p]` in $O(1)$. When a query or a smaller update needs to enter the children, **push** the tag down first.

Two functions must be correct:

1. `apply(p, l, r, value)` — update the node's aggregate and its tag.
2. `push(p, l, r)` — send the parent's tag to both children, then clear it.

The composition order matters. For range add, tags add. For range assign, a new assign overwrites the old one. For a mix of add and assign, the later operation must be applied to the earlier tag in the right order.

---

## 2. Solved Problem 1 — The Range Budget

> **Statement.** An array supports two operations: add $x$ to every element in $[l,r]$, and report the sum of $[l,r]$.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ integers. Each operation is `1 l r x` or `2 l r`.
>
> **Output.** For each type-`2` operation, print the sum.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|a_i|,|x| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

For a range add, a node's sum increases by `x * length`. Store that increase in the node's lazy tag. If a later query only partially covers the node, push the tag to both children before descending.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct SegTree {
    int n;
    vector<long long> t, lazy;
    SegTree(const vector<long long>& a) {
        n = (int)a.size();
        t.assign(4 * n, 0);
        lazy.assign(4 * n, 0);
        build(1, 0, n - 1, a);
    }
    void build(int p, int l, int r, const vector<long long>& a) {
        if (l == r) { t[p] = a[l]; return; }
        int m = (l + r) / 2;
        build(2 * p, l, m, a);
        build(2 * p + 1, m + 1, r, a);
        t[p] = t[2 * p] + t[2 * p + 1];
    }
    void apply(int p, int l, int r, long long x) {
        t[p] += x * (r - l + 1);
        lazy[p] += x;
    }
    void push(int p, int l, int r) {
        if (lazy[p] == 0) return;
        int m = (l + r) / 2;
        apply(2 * p, l, m, lazy[p]);
        apply(2 * p + 1, m + 1, r, lazy[p]);
        lazy[p] = 0;
    }
    void add(int p, int l, int r, int ql, int qr, long long x) {
        if (qr < l || r < ql) return;
        if (ql <= l && r <= qr) { apply(p, l, r, x); return; }
        push(p, l, r);
        int m = (l + r) / 2;
        add(2 * p, l, m, ql, qr, x);
        add(2 * p + 1, m + 1, r, ql, qr, x);
        t[p] = t[2 * p] + t[2 * p + 1];
    }
    long long query(int p, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return t[p];
        push(p, l, r);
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
            int l, r;
            long long x;
            cin >> l >> r >> x;
            --l; --r;
            st.add(1, 0, n - 1, l, r, x);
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
5 5
1 2 3 4 5
1 1 3 10
2 1 5
1 2 2 -5
2 1 3
2 2 2
```

**Output**

```text
45
31
7
```

After the first update the array is $11,12,13,4,5$, summing to $45$. After subtracting $5$ from position $2$, the range $1..3$ is $11,7,13$, summing to $31$.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

Updating `t[p] += x` instead of `t[p] += x * (r-l+1)`. A range add changes every element in the interval, so the sum changes by the length times $x$.

The second trap is forgetting to push before a partial descent. Then the children's values are stale and the query is wrong.

</details>

---

## 3. Solved Problem 2 — The Uniform Window

> **Statement.** An array supports two operations: assign every element in $[l,r]$ to $x$, and report the sum of $[l,r]$.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ integers. Each operation is `1 l r x` or `2 l r`.
>
> **Output.** For each type-`2` operation, print the sum.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|a_i|,|x| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

An assign tag needs a value and a boolean “has tag”. Applying an assign sets the node's sum to `x * length` and overwrites any older pending assignment. When pushing, send the value to both children and clear the flag.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct SegTree {
    int n;
    vector<long long> t, lazy;
    vector<char> has;
    SegTree(const vector<long long>& a) {
        n = (int)a.size();
        t.assign(4 * n, 0);
        lazy.assign(4 * n, 0);
        has.assign(4 * n, 0);
        build(1, 0, n - 1, a);
    }
    void build(int p, int l, int r, const vector<long long>& a) {
        if (l == r) { t[p] = a[l]; return; }
        int m = (l + r) / 2;
        build(2 * p, l, m, a);
        build(2 * p + 1, m + 1, r, a);
        t[p] = t[2 * p] + t[2 * p + 1];
    }
    void apply(int p, int l, int r, long long x) {
        t[p] = x * (r - l + 1);
        lazy[p] = x;
        has[p] = 1;
    }
    void push(int p, int l, int r) {
        if (!has[p] || l == r) return;
        int m = (l + r) / 2;
        apply(2 * p, l, m, lazy[p]);
        apply(2 * p + 1, m + 1, r, lazy[p]);
        has[p] = 0;
    }
    void assignRange(int p, int l, int r, int ql, int qr, long long x) {
        if (qr < l || r < ql) return;
        if (ql <= l && r <= qr) { apply(p, l, r, x); return; }
        push(p, l, r);
        int m = (l + r) / 2;
        assignRange(2 * p, l, m, ql, qr, x);
        assignRange(2 * p + 1, m + 1, r, ql, qr, x);
        t[p] = t[2 * p] + t[2 * p + 1];
    }
    long long query(int p, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return t[p];
        push(p, l, r);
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
            int l, r;
            long long x;
            cin >> l >> r >> x;
            --l; --r;
            st.assignRange(1, 0, n - 1, l, r, x);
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
1 2 4 7
2 1 5
2 2 3
```

**Output**

```text
15
27
14
```

After assigning $7$ to positions $2..4$, the array is $1,7,7,7,5$. The whole sum is $27$, and positions $2..3$ sum to $14$.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

Using `lazy[p] = 0` to mean “no assignment”. Zero is a valid assigned value, so a separate `has` flag is required.

The second trap is applying an assignment as an addition. Assign overwrites, add accumulates; their lazy compositions are different.

</details>

---

## 4. Solved Problem 3 — The Lowest Trough

> **Statement.** An array supports adding $x$ to every element in $[l,r]$ and querying the minimum of $[l,r]$.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ integers. Each operation is `1 l r x` or `2 l r`.
>
> **Output.** For each type-`2` operation, print the minimum.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|a_i|,|x| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

For a range add, every element in the interval increases by the same amount, so the minimum also increases by that amount. Store the minimum and an additive lazy tag. The merge is `min`.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = (1LL << 62);
struct SegTree {
    int n;
    vector<long long> t, lazy;
    SegTree(const vector<long long>& a) {
        n = (int)a.size();
        t.assign(4 * n, INF);
        lazy.assign(4 * n, 0);
        build(1, 0, n - 1, a);
    }
    void build(int p, int l, int r, const vector<long long>& a) {
        if (l == r) { t[p] = a[l]; return; }
        int m = (l + r) / 2;
        build(2 * p, l, m, a);
        build(2 * p + 1, m + 1, r, a);
        t[p] = min(t[2 * p], t[2 * p + 1]);
    }
    void apply(int p, long long x) {
        t[p] += x;
        lazy[p] += x;
    }
    void push(int p) {
        if (lazy[p] == 0) return;
        apply(2 * p, lazy[p]);
        apply(2 * p + 1, lazy[p]);
        lazy[p] = 0;
    }
    void add(int p, int l, int r, int ql, int qr, long long x) {
        if (qr < l || r < ql) return;
        if (ql <= l && r <= qr) { apply(p, x); return; }
        push(p);
        int m = (l + r) / 2;
        add(2 * p, l, m, ql, qr, x);
        add(2 * p + 1, m + 1, r, ql, qr, x);
        t[p] = min(t[2 * p], t[2 * p + 1]);
    }
    long long query(int p, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return INF;
        if (ql <= l && r <= qr) return t[p];
        push(p);
        int m = (l + r) / 2;
        return min(query(2 * p, l, m, ql, qr),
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
            int l, r;
            long long x;
            cin >> l >> r >> x;
            --l; --r;
            st.add(1, 0, n - 1, l, r, x);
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
6 5
5 2 7 2 5 2
2 1 6
1 2 4 3
2 1 6
1 5 6 -10
2 1 6
```

**Output**

```text
2
2
-8
```

The initial minimum is $2$. Adding $3$ to positions $2..4$ raises them but leaves the last position at $2$, so the minimum stays $2$. Subtracting $10$ from positions $5..6$ makes position $6$ equal to $-8$.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

Adding $x$ to the node's minimum but not to its lazy tag. Then a later partial query pushes zero and loses the update.

The second trap is using a small neutral value. For minimum, the neutral is a very large number; for maximum, a very small one.

</details>

---

## 5. Solved Problem 4 — The Flip Orchard

> **Statement.** A binary array supports flipping every bit in $[l,r]$ and querying the number of ones in $[l,r]$.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ bits. Each operation is `1 l r` (flip) or `2 l r` (count ones).
>
> **Output.** For each type-`2` operation, print the count.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$.

<details>
<summary>Solution</summary>

### Why this approach

A flip changes a segment of length $L$ with $k$ ones into $L-k$ ones. Store the count of ones and a lazy flip bit. Applying a flip changes `sum` to `length - sum` and toggles the tag. Two flips cancel, which is exactly XOR.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct SegTree {
    int n;
    vector<int> t, lazy;
    SegTree(const vector<int>& a) {
        n = (int)a.size();
        t.assign(4 * n, 0);
        lazy.assign(4 * n, 0);
        build(1, 0, n - 1, a);
    }
    void build(int p, int l, int r, const vector<int>& a) {
        if (l == r) { t[p] = a[l]; return; }
        int m = (l + r) / 2;
        build(2 * p, l, m, a);
        build(2 * p + 1, m + 1, r, a);
        t[p] = t[2 * p] + t[2 * p + 1];
    }
    void apply(int p, int l, int r) {
        t[p] = (r - l + 1) - t[p];
        lazy[p] ^= 1;
    }
    void push(int p, int l, int r) {
        if (!lazy[p] || l == r) return;
        int m = (l + r) / 2;
        apply(2 * p, l, m);
        apply(2 * p + 1, m + 1, r);
        lazy[p] = 0;
    }
    void flip(int p, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return;
        if (ql <= l && r <= qr) { apply(p, l, r); return; }
        push(p, l, r);
        int m = (l + r) / 2;
        flip(2 * p, l, m, ql, qr);
        flip(2 * p + 1, m + 1, r, ql, qr);
        t[p] = t[2 * p] + t[2 * p + 1];
    }
    int query(int p, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return t[p];
        push(p, l, r);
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
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    SegTree st(a);
    while (q--) {
        int type, l, r;
        cin >> type >> l >> r;
        --l; --r;
        if (type == 1) st.flip(1, 0, n - 1, l, r);
        else cout << st.query(1, 0, n - 1, l, r) << '\n';
    }
    return 0;
}
```

**Input**

```text
6 4
1 0 1 0 1 0
2 1 6
1 2 5
2 1 6
2 1 2
```

**Output**

```text
3
3
2
```

The array starts with three ones. Flipping positions $2..5$ changes $0,1,0,1$ to $1,0,1,0$, so the total stays $3$. The first two positions become $1,1$.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

Storing a flip as an addition of $1$. A second flip must undo the first, so the tag must be XOR, not a counter.

The second trap is forgetting the length in `length - ones`. The new number of ones depends on how many elements were flipped.

</details>

---

## 6. Solved Problem 5 — The Highest Shelf

> **Statement.** An array supports adding $x$ to every element in $[l,r]$ and querying the maximum of $[l,r]$.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ integers. Each operation is `1 l r x` or `2 l r`.
>
> **Output.** For each type-`2` operation, print the maximum.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|a_i|,|x| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

This is the maximum version of Problem 3. A range add shifts every value in the interval, so the maximum shifts by the same amount. The merge is `max`.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long NEG = -(1LL << 62);
struct SegTree {
    int n;
    vector<long long> t, lazy;
    SegTree(const vector<long long>& a) {
        n = (int)a.size();
        t.assign(4 * n, NEG);
        lazy.assign(4 * n, 0);
        build(1, 0, n - 1, a);
    }
    void build(int p, int l, int r, const vector<long long>& a) {
        if (l == r) { t[p] = a[l]; return; }
        int m = (l + r) / 2;
        build(2 * p, l, m, a);
        build(2 * p + 1, m + 1, r, a);
        t[p] = max(t[2 * p], t[2 * p + 1]);
    }
    void apply(int p, long long x) {
        t[p] += x;
        lazy[p] += x;
    }
    void push(int p) {
        if (lazy[p] == 0) return;
        apply(2 * p, lazy[p]);
        apply(2 * p + 1, lazy[p]);
        lazy[p] = 0;
    }
    void add(int p, int l, int r, int ql, int qr, long long x) {
        if (qr < l || r < ql) return;
        if (ql <= l && r <= qr) { apply(p, x); return; }
        push(p);
        int m = (l + r) / 2;
        add(2 * p, l, m, ql, qr, x);
        add(2 * p + 1, m + 1, r, ql, qr, x);
        t[p] = max(t[2 * p], t[2 * p + 1]);
    }
    long long query(int p, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return NEG;
        if (ql <= l && r <= qr) return t[p];
        push(p);
        int m = (l + r) / 2;
        return max(query(2 * p, l, m, ql, qr),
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
            int l, r;
            long long x;
            cin >> l >> r >> x;
            --l; --r;
            st.add(1, 0, n - 1, l, r, x);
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
-1 2 -3 4 0
2 1 5
1 1 3 5
2 1 5
2 1 3
```

**Output**

```text
4
7
7
```

The initial maximum is $4$. Adding $5$ to positions $1..3$ makes them $4,7,2$, so the maximum is $7$; the whole array is $4,7,2,4,0$.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

Using a neutral value of `0` for maximum. All-negative ranges then incorrectly return $0$. Use a very negative value.

The second trap is a lazy tag that is not pushed before a partial query, which leaves the children stale.

</details>

---

## 7. Unsolved problems

Five problems: two additive lazy trees, one assignment tree, one flip tree, and one mixed-tag problem.

### 7.1 The Range Product

> An array supports multiplying every element in $[l,r]$ by $x$ modulo $10^9+7$ and querying the product of $[l,r]$. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.2 The Range Assign Minimum

> An array supports assigning every element in $[l,r]$ to $x$ and querying the minimum of $[l,r]$. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.3 The Range Assign Maximum

> An array supports assigning every element in $[l,r]$ to $x$ and querying the maximum of $[l,r]$. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.4 The Range Flip Count

> A binary array supports flipping $[l,r]$ and querying the number of zeros in $[l,r]$. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.5 The Add and Assign

> An array supports both `add x` and `assign x` on ranges, and range-sum queries. The operations must compose in the order they arrive. Here $1 \le n,q \le 2 \cdot 10^5$.

Problem 7.5 is the important one: an assign tag must overwrite an old add tag, while an add tag must accumulate on top of an existing assign.

---

## Key Takeaways

1. A lazy tag describes an update already applied to the node but not to its children.
2. Apply a full-cover update in $O(1)$; push before descending.
3. The node aggregate must be updated with the interval length when the update is additive.
4. Assign needs a separate “has value” flag because zero is a valid value.
5. Flip is XOR, not addition; two flips cancel.
6. The merge function determines the neutral value.
7. Composition order matters when several tag types are mixed.
8. A range update plus a range query is still $O(\log n)$ per operation.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| range add changes sum by `x` | ignored length | `x * (r-l+1)` |
| stale children | push omitted | push before partial descent |
| assign of zero ignored | zero used as “no tag” | separate `has` flag |
| double flip behaves like add | tag is a counter | tag is XOR |
| all-negative max returns 0 | neutral is wrong | use negative infinity |
| assign and add compose wrong | tag order | assign overwrites, add accumulates |
| overflow | `int` aggregate | use `long long` |
| infinite recursion | invalid range | check no-overlap first |

---

## Next Up

Topic 04 removes the assumption that the coordinate range is small. A sparse segment tree creates nodes only where updates occur, and a 2D structure answers queries over two dimensions.
