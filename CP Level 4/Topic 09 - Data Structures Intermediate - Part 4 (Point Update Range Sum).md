# Topic 09 — Data Structures Intermediate Part 4: Point Update, Range Sum

Prefix sums answer range sums in $O(1)$, but only if the array never changes. Change one element and every prefix after it is wrong. Recomputing the prefix array costs $O(n)$, and with $2 \cdot 10^{5}$ updates that is $4 \cdot 10^{10}$ operations.

The Fenwick tree — also called a binary indexed tree — keeps the prefix sums under point updates in $O(\log n)$. It is a small array, a one-line `lowbit`, and two loops. The segment tree is the more general structure: it also supports point updates and range queries, but its nodes can store a sum, a product, a minimum, a maximum, or any associative aggregate.

This topic builds both, then uses them for the three problems that appear constantly: range sums with updates, inversion counting over compressed values, and order statistics ("what is the k-th smallest value currently present?").

> **Prerequisites:** prefix sums, binary representation, sorting, coordinate compression, and the idea of a tree stored in an array.
>
> **You will be able to:** implement a Fenwick tree and a segment tree; choose between them; count inversions in $O(n\log n)$; find the k-th smallest value under insertions and deletions; handle point assignments and range products; and recognise when a two-dimensional structure is needed.

---

## 1. Why prefix sums stop working

For a static array, `pref[i] = a[0] + ... + a[i-1]` gives

$$
\text{sum}(l,r) = \text{pref}[r+1] - \text{pref}[l]
$$

in constant time. An update at position `p` changes every prefix from `p` onward, so maintaining the prefix array costs $O(n)$ per update.

A Fenwick tree stores partial sums over ranges whose lengths are powers of two. An update touches only $O(\log n)$ of those ranges, and a prefix query combines only $O(\log n)$ of them. The result is $O(\log n)$ for both operations, with a very small constant.

The same trade-off appears in the previous topics: a sorted array is excellent until it changes; a balanced tree pays a logarithmic factor to stay dynamic. The Fenwick tree is the specialised, faster version of that idea for sums.

---

## 2. The Fenwick tree

Index the array from $1$ to $n$. Define

$$
\text{lowbit}(i) = i \mathbin{\&} (-i),
$$

the largest power of two that divides $i$. A Fenwick tree `bit` stores at index $i$ the sum of the original array over the range

$$
(i - \text{lowbit}(i) + 1) \ldots i.
$$

For example, `bit[12]` covers positions $9$ through $12$, because `lowbit(12) = 4`. `bit[8]` covers positions $1$ through $8$, because `lowbit(8) = 8`.

**Point update.** To add `delta` at position `i`, add it to `bit[i]`, then to `bit[i + lowbit(i)]`, and so on while the index is at most $n$. Each step moves to the next range that contains `i`.

```cpp
void add(int i, long long delta) {
    for (; i <= n; i += i & -i) bit[i] += delta;
}
```

**Prefix sum.** To compute the sum of positions $1$ through `i`, start at `i`, add `bit[i]`, then jump to `i - lowbit(i)`, and repeat until the index is zero.

```cpp
long long sum(int i) {
    long long result = 0;
    for (; i > 0; i -= i & -i) result += bit[i];
    return result;
}
```

**Range sum.** `sum(r) - sum(l-1)`.

The loops are short because they follow the binary representation of the index. An update at `i` visits the indices obtained by repeatedly adding the lowest set bit; a query visits the indices obtained by repeatedly removing it. Each path has at most $\lfloor \log_2 n \rfloor + 1$ steps.

**Building.** Insert every element with `add`, which costs $O(n\log n)$. A linear build is also possible: copy the array into `bit`, then for each `i` add `bit[i]` to `bit[i + lowbit(i)]`. The $O(n\log n)$ build is fast enough for $2 \cdot 10^{5}$ elements and is less error-prone.

**Memory.** The tree is one `vector<long long>` of size $n+1$. No pointers, no nodes. This is why a Fenwick tree is often several times faster than a `set` or a segment tree with the same asymptotic complexity.

**What can it store?** Any associative operation with an inverse: sums, XOR, counts. It cannot directly store a minimum or maximum, because removing an element from a range requires an inverse, and min/max has none. For those aggregates, use a segment tree.

---

## 3. Solved Problem 1 — The Ledger

> **Statement.** A ledger contains $n$ accounts. Account $i$ starts with balance $a_i$. The bank performs $q$ operations:
>
> - `1 i x` — add $x$ to account $i$; $x$ may be negative.
> - `2 l r` — print the total balance of accounts $l$ through $r$, inclusive.
>
> The first line contains $n$ and $q$. The second line contains the initial balances. The next $q$ lines contain the operations. Here $1 \le n,q \le 2 \cdot 10^{5}$ and $|a_i|, |x| \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

The operations are point additions and range sums. A prefix array would need $O(n)$ work after each addition. A Fenwick tree supports both operations in $O(\log n)$: add the delta at the position, and answer a range sum as the difference of two prefix sums.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

struct Fenwick {
    int n;
    vector<ll> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}

    void add(int i, ll delta) {
        for (; i <= n; i += i & -i) bit[i] += delta;
    }

    ll sum(int i) const {
        ll result = 0;
        for (; i > 0; i -= i & -i) result += bit[i];
        return result;
    }

    ll rangeSum(int l, int r) const {
        return sum(r) - sum(l - 1);
    }
};

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    Fenwick fw(n);
    for (int i = 1; i <= n; ++i) {
        ll x;
        scanf("%lld", &x);
        fw.add(i, x);
    }

    while (q--) {
        int type;
        scanf("%d", &type);
        if (type == 1) {
            int i;
            ll x;
            scanf("%d %lld", &i, &x);
            fw.add(i, x);
        } else {
            int l, r;
            scanf("%d %d", &l, &r);
            printf("%lld\n", fw.rangeSum(l, r));
        }
    }
    return 0;
}
```

**Input**

```text
5 7
1 2 3 4 5
2 1 5
1 3 10
2 3 3
1 5 -20
2 1 5
2 4 4
2 1 2
```

**Output**

```text
15
13
5
4
3
```

The initial total is `15`. Adding `10` to account `3` makes its balance `13`. Adding `-20` to account `5` makes the total `5`. The final two queries return the single account `4` and the pair of accounts `1` and `2`.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

The first trap is 0-based indexing. A Fenwick tree uses indices $1$ through $n$; passing `0` to `add` creates an infinite loop because `0 & -0` is `0`. Convert input positions to 1-based before calling.

The second trap is overflow. The balances and their sums can reach $2 \cdot 10^{14}$, so `long long` is required. The tree itself can hold negative values; that is fine.

The third trap is `sum(0)`. The loop condition `i > 0` handles it and returns zero, which is exactly what `rangeSum(l,r)` needs when `l = 1`.

</details>

---

## 4. Fenwick order statistics

A Fenwick tree can also find the smallest index whose prefix sum is at least $k$, provided every stored count is nonnegative. This is the **k-th smallest** query: if `bit[i]` counts how many times value `i` appears, the position with prefix count at least `k` is the value at rank $k$.

The naive search does a binary search over prefix sums, costing $O(\log^2 n)$. The Fenwick tree can do it in $O(\log n)$ by walking the binary representation of the index from the largest power of two downward.

```cpp
int kth(long long k) const {
    int idx = 0;
    int step = 1;
    while ((step << 1) <= n) step <<= 1;
    for (; step > 0; step >>= 1) {
        int next = idx + step;
        if (next <= n && bit[next] < k) {
            idx = next;
            k -= bit[next];
        }
    }
    return idx + 1;
}
```

The algorithm maintains the largest index `idx` whose prefix sum is strictly less than `k`. It tries to extend `idx` by `step`; if the block at `next` contains fewer than `k` remaining elements, it skips that block and subtracts its count. At the end, `idx + 1` is the first position whose prefix count reaches the original `k`.

This requires the counts to be nonnegative. If an element is deleted, add `-1` at its position. As long as no count becomes negative, the prefix counts are nondecreasing and the binary lifting is valid.

---

## 5. Solved Problem 2 — The Inversion Census

> **Statement.** An array of $n$ integers is given. An inversion is a pair of indices $i < j$ with $a_i > a_j$. Count the number of inversions. Equal values are not inversions.
>
> The first line contains $n$. The second line contains $a_1, \dots, a_n$. Here $1 \le n \le 2 \cdot 10^{5}$ and $|a_i| \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Process the array from left to right and count how many already-seen values are strictly greater than the current one. A Fenwick tree over compressed values stores the frequency of each value. For the current rank `r`, the number of seen values greater than `a[i]` is `seen - prefix(r)`, where `prefix(r)` counts values at most `a[i]`. Add that to the answer, then insert the current value.

Coordinate compression maps the up to $n$ distinct values into the range $1 \ldots m$, so the Fenwick tree stays small even when the values are as large as $10^{9}$.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

struct Fenwick {
    int n;
    vector<ll> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}
    void add(int i, ll delta) {
        for (; i <= n; i += i & -i) bit[i] += delta;
    }
    ll sum(int i) const {
        ll result = 0;
        for (; i > 0; i -= i & -i) result += bit[i];
        return result;
    }
};

int main() {
    int n;
    scanf("%d", &n);
    vector<ll> a(n);
    for (int i = 0; i < n; ++i) scanf("%lld", &a[i]);

    vector<ll> values = a;
    sort(values.begin(), values.end());
    values.erase(unique(values.begin(), values.end()), values.end());

    Fenwick fw((int)values.size());
    ll inversions = 0;
    for (int i = 0; i < n; ++i) {
        int rank = (int)(lower_bound(values.begin(), values.end(), a[i]) - values.begin()) + 1;
        ll notGreater = fw.sum(rank);
        inversions += (ll)i - notGreater;
        fw.add(rank, 1);
    }
    printf("%lld\n", inversions);
    return 0;
}
```

**Input**

```text
6
5 1 4 2 3 0
```

**Output**

```text
11
```

Reading left to right, the inversions are `(5,1)`, `(5,4)`, `(5,2)`, `(5,3)`, `(5,0)`, `(1,0)`, `(4,2)`, `(4,3)`, `(4,0)`, `(2,0)`, and `(3,0)`, for a total of `11`.

**Complexity.** $O(n\log n)$ time and $O(n)$ memory.

### The trap

The first trap is forgetting coordinate compression. A Fenwick tree over values up to $10^{9}$ would need an array of that size. Compress to the number of distinct values, which is at most $n$.

The second trap is comparing with `>=` instead of `>`. Equal values are not inversions. Counting `seen - prefix(rank-1)` would count equal values as greater; the code above uses `prefix(rank)`, which includes equals in `notGreater`, so they are excluded correctly.

The third trap is overflow in the answer. An array of $2 \cdot 10^{5}$ decreasing values has about $2 \cdot 10^{10}$ inversions, which exceeds a signed 32-bit `int`. Use `long long`.

</details>

---

## 6. Solved Problem 3 — The Dynamic Rank

> **Statement.** A competition keeps a multiset of scores. It performs $q$ operations:
>
> - `1 x` — insert one occurrence of score $x$.
> - `2 x` — remove one occurrence of score $x$; an occurrence is guaranteed to exist.
> - `3 k` — print the $k$-th smallest score currently in the multiset; $k$ is valid.
>
> The first line contains $q$. The next $q$ lines contain the operations. Here $1 \le q \le 2 \cdot 10^{5}$ and $0 \le x \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

A plain `multiset` can find the smallest element but not the k-th smallest in logarithmic time. Read all operations first, collect every score that can be inserted or removed, and compress them. A Fenwick tree then stores how many times each compressed score is present. The k-th smallest is the first compressed position whose prefix count reaches `k`, found by the Fenwick binary-lifting routine from Section 4.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

struct Operation {
    int type;
    ll x;
    int k;
};

struct Fenwick {
    int n;
    vector<ll> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}
    void add(int i, ll delta) {
        for (; i <= n; i += i & -i) bit[i] += delta;
    }
    ll sum(int i) const {
        ll result = 0;
        for (; i > 0; i -= i & -i) result += bit[i];
        return result;
    }
    int kth(ll k) const {
        int idx = 0;
        int step = 1;
        while ((step << 1) <= n) step <<= 1;
        for (; step > 0; step >>= 1) {
            int next = idx + step;
            if (next <= n && bit[next] < k) {
                idx = next;
                k -= bit[next];
            }
        }
        return idx + 1;
    }
};

int main() {
    int q;
    scanf("%d", &q);
    vector<Operation> ops(q);
    vector<ll> values;

    for (int i = 0; i < q; ++i) {
        scanf("%d", &ops[i].type);
        if (ops[i].type == 1 || ops[i].type == 2) {
            scanf("%lld", &ops[i].x);
            values.push_back(ops[i].x);
        } else {
            scanf("%d", &ops[i].k);
        }
    }

    sort(values.begin(), values.end());
    values.erase(unique(values.begin(), values.end()), values.end());
    Fenwick fw((int)values.size());

    for (int i = 0; i < q; ++i) {
        if (ops[i].type == 1) {
            int rank = (int)(lower_bound(values.begin(), values.end(), ops[i].x) - values.begin()) + 1;
            fw.add(rank, 1);
        } else if (ops[i].type == 2) {
            int rank = (int)(lower_bound(values.begin(), values.end(), ops[i].x) - values.begin()) + 1;
            fw.add(rank, -1);
        } else {
            int rank = fw.kth(ops[i].k);
            printf("%lld\n", values[rank - 1]);
        }
    }
    return 0;
}
```

**Input**

```text
9
1 5
1 2
1 5
3 1
3 3
2 5
3 2
1 1
3 2
```

**Output**

```text
2
5
5
2
```

After inserting `5`, `2`, and `5`, the multiset is `{2,5,5}`; the first and third smallest are `2` and `5`. Removing one `5` leaves `{2,5}`, whose second smallest is `5`. Inserting `1` leaves `{1,2,5}`, whose second smallest is `2`.

**Complexity.** $O(q\log q)$ time for compression and operations, and $O(q)$ memory.

### The trap

The first trap is trying to use a plain `set` for order statistics. `set` iterators are bidirectional, so advancing to the k-th element costs $O(k)$. With $2 \cdot 10^{5}$ queries, that becomes quadratic.

The second trap is a negative count in the Fenwick tree. The binary-lifting `kth` assumes every prefix count is nondecreasing. If a removal is applied to a value that is not present, a count becomes negative and `kth` can return an index that does not exist. The statement guarantees valid removals, but a defensive implementation should check.

The third trap is compressing only the inserted values, not the removed ones. A removal of a value that was never inserted is impossible by the statement, but if you collect only type `1` values, every type `2` value is present in the compression anyway. Collecting both is safer and costs nothing.

The fourth trap is the `kth` step size. The loop starts at the largest power of two at most `n`, not at `n`. Starting at `n` and halving can skip valid blocks.

</details>

---

## 7. Segment trees

A segment tree is a binary tree over the array. Each leaf is one element; each internal node stores an aggregate of its children. For range sums, the aggregate is the sum. For range minimum, it is the minimum. For range products, it is the product.

A recursive tree uses an array of size $4n$:

```cpp
void build(int node, int l, int r) {
    if (l == r) { tree[node] = a[l]; return; }
    int mid = (l + r) / 2;
    build(node * 2, l, mid);
    build(node * 2 + 1, mid + 1, r);
    tree[node] = tree[node * 2] + tree[node * 2 + 1];
}

void update(int node, int l, int r, int pos, long long value) {
    if (l == r) { tree[node] = value; return; }
    int mid = (l + r) / 2;
    if (pos <= mid) update(node * 2, l, mid, pos, value);
    else update(node * 2 + 1, mid + 1, r, pos, value);
    tree[node] = tree[node * 2] + tree[node * 2 + 1];
}

long long query(int node, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return tree[node];
    int mid = (l + r) / 2;
    return query(node * 2, l, mid, ql, qr) +
           query(node * 2 + 1, mid + 1, r, ql, qr);
}
```

An **iterative** segment tree is shorter and faster when the aggregate is commutative (sum, product, XOR) and the operation has an identity element. Pad the array to a power of two, store leaves at `size + i`, and build internal nodes from the bottom up.

```cpp
int size = 1;
while (size < n) size <<= 1;
vector<long long> tree(2 * size, 0);
for (int i = 0; i < n; ++i) tree[size + i] = a[i];
for (int i = size - 1; i >= 1; --i) tree[i] = tree[i * 2] + tree[i * 2 + 1];

void update(int pos, long long value) {
    int p = size + pos;
    tree[p] = value;
    for (p >>= 1; p >= 1; p >>= 1)
        tree[p] = tree[p * 2] + tree[p * 2 + 1];
}

long long query(int l, int r) {   // inclusive
    long long result = 0;
    for (l += size, r += size + 1; l < r; l >>= 1, r >>= 1) {
        if (l & 1) result += tree[l++];
        if (r & 1) result += tree[--r];
    }
    return result;
}
```

The iterative tree is the default for point update and range query. Use the recursive version when the tree needs lazy propagation, non-commutative aggregates, or more complex merges.

**Point update versus range update.** This topic covers **point update**. A range update with a lazy tag is a different technique: the update is stored at a node and pushed down only when needed. A Fenwick tree can also handle range add and range sum with two trees, but that is a separate pattern.

---

## 8. Solved Problem 4 — The Archive

> **Statement.** An archive contains $n$ documents. Document $i$ has size $a_i$. The archive performs $q$ operations:
>
> - `1 i x` — replace the size of document $i$ with $x$.
> - `2 l r` — print the total size of documents $l$ through $r$, inclusive.
>
> The first line contains $n$ and $q$. The second line contains the initial sizes. The next $q$ lines contain the operations. Here $1 \le n,q \le 2 \cdot 10^{5}$ and $1 \le a_i, x \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

The update is a point assignment, not an addition. A Fenwick tree stores differences, so assigning a value requires knowing the old value and adding the difference. That works, but a segment tree expresses the assignment directly: update the leaf and recompute the path to the root. The iterative segment tree is short and avoids recursion.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    int size = 1;
    while (size < n) size <<= 1;
    vector<ll> tree(2 * size, 0);

    for (int i = 0; i < n; ++i) {
        ll x;
        scanf("%lld", &x);
        tree[size + i] = x;
    }
    for (int i = size - 1; i >= 1; --i)
        tree[i] = tree[i * 2] + tree[i * 2 + 1];

    while (q--) {
        int type;
        scanf("%d", &type);
        if (type == 1) {
            int pos;
            ll value;
            scanf("%d %lld", &pos, &value);
            --pos;
            int p = size + pos;
            tree[p] = value;
            for (p >>= 1; p >= 1; p >>= 1)
                tree[p] = tree[p * 2] + tree[p * 2 + 1];
        } else {
            int l, r;
            scanf("%d %d", &l, &r);
            --l;
            --r;
            ll result = 0;
            for (l += size, r += size + 1; l < r; l >>= 1, r >>= 1) {
                if (l & 1) result += tree[l++];
                if (r & 1) result += tree[--r];
            }
            printf("%lld\n", result);
        }
    }
    return 0;
}
```

**Input**

```text
6 8
10 20 30 40 50 60
2 1 6
1 3 5
2 1 6
2 3 3
1 6 100
2 1 3
2 4 6
2 2 2
```

**Output**

```text
210
185
5
35
190
20
```

The initial total is `210`. Replacing the third document's size `30` with `5` lowers the total to `185`. Replacing the last size `60` with `100` raises it to `225`. The final ranges are `35`, `190`, and `20`.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

The first trap is the padding. The iterative tree has `size` leaves, where `size` is a power of two at least `n`. Indices beyond `n` are zero, which is the identity for sums. For products, the padding must be `1`, not `0`.

The second trap is the half-open query interval. The loop expects `r` to be one past the last included index: `r += size + 1` for an inclusive input range. Forgetting the `+1` drops the last element.

The third trap is updating the leaf and forgetting to recompute the ancestors. The leaf alone is not enough; every node on the path to the root must be refreshed.

The fourth trap is using the iterative tree for a non-commutative operation. The query loop combines left and right segments in an order that assumes commutativity. For a non-commutative merge, use the recursive tree or keep separate left and right accumulators.

</details>

---

## 9. Solved Problem 5 — The Product Vault

> **Statement.** A vault stores $n$ integers. It performs $q$ operations:
>
> - `1 i x` — replace the value at position $i$ with $x$.
> - `2 l r` — print the product of the values at positions $l$ through $r$, modulo $10^{9}+7$.
>
> The first line contains $n$ and $q$. The second line contains the initial values. The next $q$ lines contain the operations. Here $1 \le n,q \le 2 \cdot 10^{5}$ and $0 \le a_i, x < 10^{9}+7$.

<details>
<summary>Solution</summary>

### Why this approach

Products modulo a prime do not have a safe inverse when a value is zero, so a Fenwick tree of products would need special handling. A segment tree stores the product of each segment directly. A point assignment updates one leaf and recomputes the root path; a range query multiplies the covered nodes. Multiplication is commutative modulo the prime, so the iterative tree works.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll MOD = 1000000007LL;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    int size = 1;
    while (size < n) size <<= 1;
    vector<ll> tree(2 * size, 1);

    for (int i = 0; i < n; ++i) {
        ll x;
        scanf("%lld", &x);
        tree[size + i] = x % MOD;
    }
    for (int i = size - 1; i >= 1; --i)
        tree[i] = (tree[i * 2] * tree[i * 2 + 1]) % MOD;

    while (q--) {
        int type;
        scanf("%d", &type);
        if (type == 1) {
            int pos;
            ll value;
            scanf("%d %lld", &pos, &value);
            --pos;
            int p = size + pos;
            tree[p] = value % MOD;
            for (p >>= 1; p >= 1; p >>= 1)
                tree[p] = (tree[p * 2] * tree[p * 2 + 1]) % MOD;
        } else {
            int l, r;
            scanf("%d %d", &l, &r);
            --l;
            --r;
            ll result = 1;
            for (l += size, r += size + 1; l < r; l >>= 1, r >>= 1) {
                if (l & 1) result = (result * tree[l++]) % MOD;
                if (r & 1) result = (result * tree[--r]) % MOD;
            }
            printf("%lld\n", result);
        }
    }
    return 0;
}
```

**Input**

```text
5 6
2 3 4 5 6
2 1 3
1 2 0
2 1 5
1 2 7
2 1 5
2 2 2
```

**Output**

```text
24
0
1680
7
```

The product of `2`, `3`, and `4` is `24`. Setting the second value to `0` makes every range that contains it zero. Setting it to `7` gives `2 * 7 * 4 * 5 * 6 = 1680`, and the single position `2` is `7`.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

The first trap is initialising the padded leaves to `0`. For products, the neutral element is `1`. A single padded zero makes every range that touches the padding zero.

The second trap is forgetting the modulo after multiplication. Two values near $10^{9}$ produce a product near $10^{18}$, which fits `long long`; the next multiplication would overflow if the intermediate were not reduced. Reduce at every merge.

The third trap is using a Fenwick tree with division. Modular division by zero is undefined, and even with a prime modulus, zero has no inverse. A segment tree avoids the problem entirely.

The fourth trap is the default value for an empty query. The result must start at `1`, not `0`. Starting at `0` makes every product zero.

</details>

---

## 10. Choosing between Fenwick and segment tree

| Requirement | Fenwick tree | Segment tree |
|---|---|---|
| Point update, prefix sum | yes, $O(\log n)$ | yes, $O(\log n)$ |
| Point update, range sum | yes, $O(\log n)$ | yes, $O(\log n)$ |
| Point update, range product | possible only with inverses | yes |
| Range minimum or maximum | no | yes |
| Range update with lazy propagation | limited | yes |
| Order statistics (k-th) | yes, with binary lifting | yes, with stored counts |
| Memory | $n+1$ values | $4n$ or $2 \cdot 2^{\lceil\log n\rceil}$ |
| Constant factor | small | larger |
| Code length | short | longer |

Use a Fenwick tree for sums, XOR, and counts. Use a segment tree when the aggregate has no inverse, when the query is a minimum or maximum, when lazy propagation is needed, or when the merge is not commutative.

**Two-dimensional queries.** A 2D Fenwick tree is an array of Fenwick trees: `bit[i][j]` covers a rectangle of the grid. A point update touches $O(\log^2 n)$ cells; a prefix query does the same. Memory is $O(n^2)$ unless the updates are known offline and can be compressed. For a grid with $2 \cdot 10^{5}$ points and $2 \cdot 10^{5}$ queries, coordinate compression per row or a sweep with a 1D tree is usually better than a dense 2D tree.

---

## 11. Complexity at a glance

| Task | Structure | Time per operation | Memory |
|---|---|---|---|
| Point add, prefix sum | Fenwick tree | $O(\log n)$ | $O(n)$ |
| Point add, range sum | two prefix sums | $O(\log n)$ | $O(n)$ |
| Point assignment, range sum | segment tree | $O(\log n)$ | $O(n)$ |
| Point assignment, range product | segment tree | $O(\log n)$ | $O(n)$ |
| Count inversions | Fenwick + compression | $O(n\log n)$ total | $O(n)$ |
| K-th smallest under insert/delete | Fenwick + binary lifting | $O(\log n)$ | $O(n)$ |
| 2D point update, rectangle sum | 2D Fenwick | $O(\log^2 n)$ | $O(n^2)$ dense |

The Fenwick loops have at most $\log_2 n + 1$ iterations. For $n = 2 \cdot 10^{5}$, that is at most 18 iterations per operation, with one array access per iteration. A Fenwick tree often runs in a few milliseconds for $2 \cdot 10^{5}$ operations.

The segment tree has the same asymptotic bound but a larger constant: each level does more work, and the iterative query touches at most $2\log n$ nodes. It is still fast enough for the usual limits, and it is the only option when the aggregate lacks an inverse.

---

## 12. Unsolved problems

Five problems: a dynamic median, a doubled inversion test, a 2D ledger, an alternating sum, and a range k-th query.

### 12.1 The Dynamic Median

> A multiset of integers supports three operations: insert $x$, erase one occurrence of $x$, and report the lower median (the $\lceil m/2 \rceil$-th smallest value, where $m$ is the current size). The first line contains $q$ operations. Every erase refers to a present value, and every median query is on a nonempty multiset. Here $1 \le q \le 2 \cdot 10^{5}$ and $0 \le x \le 10^{9}$.

### 12.2 The Doubled Inversion Test

> Given an array of $n$ integers, count the pairs $i < j$ with $a_i > 2a_j$. The first line contains $n$, followed by the array. Here $1 \le n \le 2 \cdot 10^{5}$ and $|a_i| \le 10^{9}$.

### 12.3 The 2D Ledger

> A grid has $n$ rows and $m$ columns, initially all zero. It supports two operations: add $x$ to one cell, and print the sum of a rectangle. The first line contains $n$, $m$, and $q$, followed by the operations. Here $1 \le n,m \le 1000$ and $1 \le q \le 2 \cdot 10^{5}$.

### 12.4 The Alternating Ledger

> An array supports point assignments and queries of the alternating sum $a_l - a_{l+1} + a_{l+2} - \cdots$ over a range $[l,r]$. The first line contains $n$ and $q$, followed by the initial array. Each operation either assigns one position or asks for the alternating sum of a range. Here $1 \le n,q \le 2 \cdot 10^{5}$ and $|a_i| \le 10^{9}$.

### 12.5 The Range K-Th

> An array of $n$ integers supports two operations: assign one position, and ask for the $k$-th smallest value in a range $[l,r]$. The first line contains $n$ and $q$, followed by the array. Here $1 \le n,q \le 2 \cdot 10^{5}$, $|a_i| \le 10^{9}$, and every query has a valid $k$.

Problem 12.1 is the order-statistics Fenwick tree from Section 6: the lower median is the element at rank `(size + 1) / 2`. Problem 12.2 is the inversion count with a different comparison; compress the values and the doubled values, and query the number of previous elements greater than `2*a[j]`.

Problem 12.3 is a 2D Fenwick tree, or a sweep over rows with a 1D Fenwick tree if the queries are offline. Problem 12.4 is two Fenwick trees, one for the even positions and one for the odd positions, with signs chosen by parity. Problem 12.5 is harder: a persistent segment tree, a merge-sort tree with updates, or a wavelet tree is needed; a single Fenwick tree is not enough for an arbitrary range k-th query.

---

## Key Takeaways

1. Static prefix sums are $O(1)$ per query but $O(n)$ per update; a Fenwick tree makes both $O(\log n)$.
2. `lowbit(i) = i & -i`; update adds lowbit, query subtracts it.
3. A Fenwick tree stores sums, XORs, and counts, but not minima or maxima, because those operations have no inverse.
4. Range sum is `sum(r) - sum(l-1)` with 1-based indices.
5. Coordinate compression maps large values to a small dense range before building the tree.
6. Inversion counting is a left-to-right Fenwick scan: count previous values greater than the current one.
7. Fenwick binary lifting finds the k-th smallest element in $O(\log n)$ when the stored counts are nonnegative.
8. A segment tree stores any associative aggregate; point update and range query are $O(\log n)$.
9. The iterative segment tree uses a power-of-two size and neutral padding: `0` for sums, `1` for products.
10. Use a Fenwick tree by default for sums and counts; use a segment tree for products, minima, maxima, and lazy range updates.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| infinite loop in `add` | index `0` passed to a Fenwick tree | convert to 1-based indexing |
| prefix sum off by one | mixed 0-based and 1-based positions | use 1-based throughout |
| negative or wrong total | 32-bit overflow | use `long long` |
| inversion count too small | counted `>=` but equal values are not inversions | count `seen - prefix(rank)` |
| inversion count too large | counted pairs in the wrong direction | count previous values strictly greater |
| k-th query returns the wrong value | Fenwick counts became negative | never remove a value that is absent |
| k-th query skips blocks | started the lifting step at `n` instead of a power of two | start at the largest power of two |
| segment tree query drops the last element | used a half-open range without `+1` | set `r += size + 1` for inclusive input |
| product query always zero | padded leaves initialised to `0` | initialise product padding to `1` |
| product overflows | reduced modulo only at the end | reduce after every multiplication |
| point update has no effect | updated the leaf but not its ancestors | recompute the path to the root |
| 2D tree is too large | allocated a dense $n^2$ tree for sparse points | compress or sweep offline |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Ledger | point add and range sum with a Fenwick tree | 3 |
| 2 | The Inversion Census | Fenwick plus coordinate compression | 5 |
| 3 | The Dynamic Rank | Fenwick order statistics | 6 |
| 4 | The Archive | point assignment and range sum with a segment tree | 8 |
| 5 | The Product Vault | point assignment and range product modulo a prime | 9 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Dynamic Median | $q \le 2 \cdot 10^{5}$ | Fenwick order statistics |
| 2 | The Doubled Inversion Test | $n \le 2 \cdot 10^{5}$ | compression plus Fenwick |
| 3 | The 2D Ledger | $n,m \le 1000$, $q \le 2 \cdot 10^{5}$ | 2D Fenwick or offline sweep |
| 4 | The Alternating Ledger | $n,q \le 2 \cdot 10^{5}$ | two parity Fenwick trees |
| 5 | The Range K-Th | $n,q \le 2 \cdot 10^{5}$ | persistent or wavelet tree |

---

## Next Up

Part 3 is complete: sorted sets, stacks, sliding windows, and the two range-query trees. Part 4 closes the chapter with the Level 4 problem sets — twenty detailed solved problems and fifty unsolved problems that combine these structures with the graph material from Topics 01–05. The tools are now in place; the remaining work is recognising which one a statement is asking for.
