# Topic 07 — Advanced Trees — Part 2 (Small-To-Large Merging & Heavy-Light Decomposition)

Two tree techniques solve most “information from every subtree” and “information on a path” problems.

**Small-to-large merging** answers a query for every subtree by keeping one container per vertex and always merging the smaller container into the larger one. Each element moves only $O(\log n)$ times, so the total work is near-linear even though a naive merge is quadratic.

**Heavy-light decomposition** (HLD) turns a tree path into $O(\log n)$ contiguous intervals. Each vertex chooses its largest child as the heavy child. Following heavy edges forms chains; any root-to-vertex path crosses only $O(\log n)$ chains, so a path query becomes a small number of segment-tree range queries.

> **Prerequisites:** Topic 06, segment trees, and hash maps.
>
> **You will be able to:** merge subtree sets/maps in $O(n \log n)$ or expected $O(n)$, build HLD iteratively, and answer path or subtree queries with a segment tree.

---

## 1. Small-to-large in one paragraph

For each vertex, keep a container of answers for its subtree. To merge a child into the parent, iterate over the **smaller** container and insert its elements into the **larger** one. If a vertex has two children of sizes $a \le b$, the smaller one's elements move into a container of size at least $b$. Every time an element moves, the container containing it at least doubles. Therefore an element moves at most $O(\log n)$ times.

The same argument works for sets of colors, frequency maps, and ordered maps. The only requirement is that moving an element costs $O(1)$ or $O(\log n)$ and that the large container can absorb the small one.

---

## 2. Solved Problem 1 — Distinct Subtree Colors

> **Statement.** A rooted tree has $n$ vertices, each with a color. For every vertex $v$, report the number of distinct colors in the subtree of $v$.
>
> **Input.** The first line contains $n$. The second line contains $n$ colors. The next $n-1$ lines contain undirected edges.
>
> **Output.** For each vertex $1,\ldots,n$, print its distinct-color count.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^5$, $1 \le \text{color} \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Keep a set of colors for each subtree. At vertex $v$, take the largest child's set as the base, insert $v$'s color, and merge every other child's set into it. The answer for $v$ is the final set size.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> color(n + 1), vals;
    vals.reserve(n);
    for (int i = 1; i <= n; ++i) {
        cin >> color[i];
        vals.push_back(color[i]);
    }
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());
    for (int i = 1; i <= n; ++i)
        color[i] = lower_bound(vals.begin(), vals.end(), color[i]) - vals.begin();

    vector<vector<int>> g(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    vector<int> par(n + 1, 0), order;
    order.reserve(n);
    order.push_back(1);
    for (int i = 0; i < (int)order.size(); ++i) {
        int v = order[i];
        for (int to : g[v]) {
            if (to == par[v]) continue;
            par[to] = v;
            order.push_back(to);
        }
    }

    vector<unordered_set<int>> bag(n + 1);
    vector<int> answer(n + 1, 0);
    for (int idx = (int)order.size() - 1; idx >= 0; --idx) {
        int v = order[idx];
        int big = -1;
        for (int to : g[v]) {
            if (par[to] != v) continue;
            if (big == -1 || bag[to].size() > bag[big].size()) big = to;
        }
        if (big != -1) bag[v].swap(bag[big]);
        bag[v].insert((int)color[v]);
        for (int to : g[v]) {
            if (par[to] != v || to == big) continue;
            for (int x : bag[to]) bag[v].insert(x);
        }
        answer[v] = (int)bag[v].size();
    }
    for (int v = 1; v <= n; ++v) cout << answer[v] << '\n';
    return 0;
}
```

**Input**

```text
7
1 1 2 2 3 3 4
1 2
1 3
2 4
2 5
3 6
3 7
```

**Output**

```text
4
3
3
1
1
1
1
```

The whole tree has colors $1,2,3,4$. The subtree of $2$ has $1,2,3$, and the subtree of $3$ has $2,3,4$. Leaves have one color each.

**Complexity.** Expected $O(n)$ time and $O(n)$ memory with hash sets; $O(n \log^2 n)$ with ordered sets.

### The trap

Always merging the first child into the parent. If the first child is large and the parent later receives a larger child, the large set is moved repeatedly. Choose the largest child as the base.

The second trap is clearing a child's set after merging. The set is no longer needed after its parent is processed, so moving or swapping is safe; unnecessary copies are what make the solution slow.

</details>

---

## 3. Solved Problem 2 — The Dominant Subtree Color

> **Statement.** A rooted tree has $n$ vertices, each with a color. For every vertex $v$, report the most frequent color in its subtree and its frequency. If several colors tie, choose the smallest color number.
>
> **Input.** The first line contains $n$. The second line contains $n$ colors. The next $n-1$ lines contain undirected edges.
>
> **Output.** For each vertex, print the chosen color and its frequency.
>
> **Constraints.** $1 \le n \le 2 \cdot 10^5$, $1 \le \text{color} \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Keep a frequency map for each subtree plus the current best `(color, count)`. Merge the smaller map into the larger one and update the best whenever a frequency increases or a tie is broken by a smaller color.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct Bag {
    unordered_map<int, int> cnt;
    int bestColor;
    int bestCount;
    Bag() : bestColor(INT_MAX), bestCount(0) {}
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> raw(n + 1), vals;
    vals.reserve(n);
    for (int i = 1; i <= n; ++i) {
        cin >> raw[i];
        vals.push_back(raw[i]);
    }
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());
    vector<int> color(n + 1);
    for (int i = 1; i <= n; ++i)
        color[i] = (int)(lower_bound(vals.begin(), vals.end(), raw[i]) - vals.begin()) + 1;

    vector<vector<int>> g(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    vector<int> par(n + 1, 0), order;
    order.reserve(n);
    order.push_back(1);
    for (int i = 0; i < (int)order.size(); ++i) {
        int v = order[i];
        for (int to : g[v]) {
            if (to == par[v]) continue;
            par[to] = v;
            order.push_back(to);
        }
    }

    vector<Bag> bag(n + 1);
    auto addColor = [&](Bag& b, int c, int add) {
        int now = b.cnt[c] + add;
        b.cnt[c] = now;
        if (now > b.bestCount || (now == b.bestCount && c < b.bestColor)) {
            b.bestCount = now;
            b.bestColor = c;
        }
    };

    vector<int> ansColor(n + 1), ansCount(n + 1);
    for (int idx = (int)order.size() - 1; idx >= 0; --idx) {
        int v = order[idx];
        int big = -1;
        for (int to : g[v]) {
            if (par[to] != v) continue;
            if (big == -1 || bag[to].cnt.size() > bag[big].cnt.size()) big = to;
        }
        if (big != -1) {
            bag[v].cnt.swap(bag[big].cnt);
            swap(bag[v].bestColor, bag[big].bestColor);
            swap(bag[v].bestCount, bag[big].bestCount);
        }
        addColor(bag[v], color[v], 1);
        for (int to : g[v]) {
            if (par[to] != v || to == big) continue;
            for (const auto& it : bag[to].cnt) addColor(bag[v], it.first, it.second);
        }
        ansColor[v] = (int)vals[bag[v].bestColor - 1];
        ansCount[v] = bag[v].bestCount;
    }
    for (int v = 1; v <= n; ++v) cout << ansColor[v] << ' ' << ansCount[v] << '\n';
    return 0;
}
```

**Input**

```text
7
1 1 2 2 3 3 4
1 2
1 3
2 4
2 5
3 6
3 7
```

**Output**

```text
1 2
1 1
2 1
2 1
3 1
3 1
4 1
```

In the whole tree, colors $1,2,3$ all occur twice; the smallest is $1$. In the subtree of $3$, the colors are $2,3,4$, each occurring once, so the smallest wins. The leaves each have frequency one.

**Complexity.** Expected $O(n)$ time and $O(n)$ memory.

### The trap

Updating only the frequency map and then scanning the entire map for every vertex. That can be $O(n^2)$ on a chain. Maintain the best pair incrementally.

The second trap is a tie. The statement chooses the smallest color, so the comparison must be `now == bestCount && c < bestColor`. Missing the tie-break gives an arbitrary answer.

</details>

---

## 4. Solved Problem 3 — The Path Sum

> **Statement.** A tree has a value at every vertex. Support two operations: set the value of one vertex, and report the sum of values on the path between $u$ and $v$.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ values. The next $n-1$ lines contain edges. Each operation is `1 u x` (set vertex $u$ to $x$) or `2 u v` (path sum).
>
> **Output.** For each type-`2` operation, print the path sum.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|value|,|x| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Build HLD. On a path, repeatedly jump the deeper chain head upward, querying the segment-tree interval from the head to the current vertex. When both vertices are on the same chain, query the interval between them.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct SegTree {
    int n;
    vector<long long> t;
    SegTree(const vector<long long>& a) {
        n = 1;
        while (n < (int)a.size()) n <<= 1;
        t.assign(2 * n, 0);
        for (int i = 0; i < (int)a.size(); ++i) t[n + i] = a[i];
        for (int i = n - 1; i >= 1; --i) t[i] = t[2 * i] + t[2 * i + 1];
    }
    void setValue(int pos, long long val) {
        int p = pos + n;
        t[p] = val;
        for (p >>= 1; p; p >>= 1) t[p] = t[2 * p] + t[2 * p + 1];
    }
    long long query(int l, int r) const {
        long long res = 0;
        l += n; r += n;
        while (l <= r) {
            if (l & 1) res += t[l++];
            if (!(r & 1)) res += t[r--];
            l >>= 1; r >>= 1;
        }
        return res;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> val(n + 1);
    for (int i = 1; i <= n; ++i) cin >> val[i];
    vector<vector<int>> g(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    vector<int> par(n + 1, 0), depth(n + 1, 0), sz(n + 1, 1), heavy(n + 1, 0), order;
    order.reserve(n);
    order.push_back(1);
    for (int i = 0; i < (int)order.size(); ++i) {
        int v = order[i];
        for (int to : g[v]) {
            if (to == par[v]) continue;
            par[to] = v;
            depth[to] = depth[v] + 1;
            order.push_back(to);
        }
    }
    for (int i = (int)order.size() - 1; i >= 0; --i) {
        int v = order[i];
        sz[v] = 1;
        for (int to : g[v]) {
            if (par[to] != v) continue;
            sz[v] += sz[to];
            if (heavy[v] == 0 || sz[to] > sz[heavy[v]]) heavy[v] = to;
        }
    }

    vector<int> head(n + 1), pos(n + 1);
    int timer = 0;
    vector<pair<int, int>> st;
    st.push_back({1, 1});
    while (!st.empty()) {
        int v = st.back().first;
        int h = st.back().second;
        st.pop_back();
        for (int u = v; u != 0; u = heavy[u]) {
            head[u] = h;
            pos[u] = timer++;
            for (int to : g[u]) {
                if (par[to] == u && to != heavy[u]) st.push_back({to, to});
            }
        }
    }

    vector<long long> base(n, 0);
    for (int v = 1; v <= n; ++v) base[pos[v]] = val[v];
    SegTree seg(base);

    while (q--) {
        int type;
        cin >> type;
        if (type == 1) {
            int u;
            long long x;
            cin >> u >> x;
            seg.setValue(pos[u], x);
        } else {
            int u, v;
            cin >> u >> v;
            long long answer = 0;
            while (head[u] != head[v]) {
                if (depth[head[u]] < depth[head[v]]) swap(u, v);
                answer += seg.query(pos[head[u]], pos[u]);
                u = par[head[u]];
            }
            if (depth[u] > depth[v]) swap(u, v);
            answer += seg.query(pos[u], pos[v]);
            cout << answer << '\n';
        }
    }
    return 0;
}
```

**Input**

```text
7 5
1 2 3 4 5 6 7
1 2
1 3
2 4
2 5
3 6
3 7
2 4 5
2 6 7
1 3 10
2 6 7
2 1 7
```

**Output**

```text
11
16
23
18
```

The path $4 \to 2 \to 5$ sums to $4+2+5=11$. After vertex $3$ becomes $10$, the path $6 \to 3 \to 7$ sums to $6+10+7=23$.

**Complexity.** $O((n+q)\log^2 n)$ time and $O(n)$ memory.

### The trap

Jumping `u = head[u]` instead of `u = par[head[u]]`. The head itself is already included in the query; the next vertex is its parent.

The second trap is the final same-chain query. It must be ordered by position, not by vertex number.

</details>

---

## 5. Solved Problem 4 — The Heaviest Path

> **Statement.** A tree has a value at every vertex. Support point assignments and path-maximum queries.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ values. The next $n-1$ lines contain edges. Each operation is `1 u x` or `2 u v`.
>
> **Output.** For each type-`2` operation, print the maximum value on the path.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|value|,|x| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

Use the same HLD decomposition. Replace the segment tree's sum with a maximum. The path decomposes into the same chain intervals; the merge is `max`.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long NEG = -(1LL << 62);
struct SegTree {
    int n;
    vector<long long> t;
    SegTree(const vector<long long>& a) {
        n = 1;
        while (n < (int)a.size()) n <<= 1;
        t.assign(2 * n, NEG);
        for (int i = 0; i < (int)a.size(); ++i) t[n + i] = a[i];
        for (int i = n - 1; i >= 1; --i) t[i] = max(t[2 * i], t[2 * i + 1]);
    }
    void setValue(int pos, long long val) {
        int p = pos + n;
        t[p] = val;
        for (p >>= 1; p; p >>= 1) t[p] = max(t[2 * p], t[2 * p + 1]);
    }
    long long query(int l, int r) const {
        long long res = NEG;
        l += n; r += n;
        while (l <= r) {
            if (l & 1) res = max(res, t[l++]);
            if (!(r & 1)) res = max(res, t[r--]);
            l >>= 1; r >>= 1;
        }
        return res;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> val(n + 1);
    for (int i = 1; i <= n; ++i) cin >> val[i];
    vector<vector<int>> g(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    vector<int> par(n + 1, 0), depth(n + 1, 0), sz(n + 1, 1), heavy(n + 1, 0), order;
    order.reserve(n);
    order.push_back(1);
    for (int i = 0; i < (int)order.size(); ++i) {
        int v = order[i];
        for (int to : g[v]) {
            if (to == par[v]) continue;
            par[to] = v;
            depth[to] = depth[v] + 1;
            order.push_back(to);
        }
    }
    for (int i = (int)order.size() - 1; i >= 0; --i) {
        int v = order[i];
        sz[v] = 1;
        for (int to : g[v]) {
            if (par[to] != v) continue;
            sz[v] += sz[to];
            if (heavy[v] == 0 || sz[to] > sz[heavy[v]]) heavy[v] = to;
        }
    }

    vector<int> head(n + 1), pos(n + 1);
    int timer = 0;
    vector<pair<int, int>> st;
    st.push_back({1, 1});
    while (!st.empty()) {
        int v = st.back().first;
        int h = st.back().second;
        st.pop_back();
        for (int u = v; u != 0; u = heavy[u]) {
            head[u] = h;
            pos[u] = timer++;
            for (int to : g[u]) {
                if (par[to] == u && to != heavy[u]) st.push_back({to, to});
            }
        }
    }

    vector<long long> base(n, 0);
    for (int v = 1; v <= n; ++v) base[pos[v]] = val[v];
    SegTree seg(base);

    while (q--) {
        int type;
        cin >> type;
        if (type == 1) {
            int u;
            long long x;
            cin >> u >> x;
            seg.setValue(pos[u], x);
        } else {
            int u, v;
            cin >> u >> v;
            long long answer = NEG;
            while (head[u] != head[v]) {
                if (depth[head[u]] < depth[head[v]]) swap(u, v);
                answer = max(answer, seg.query(pos[head[u]], pos[u]));
                u = par[head[u]];
            }
            if (depth[u] > depth[v]) swap(u, v);
            answer = max(answer, seg.query(pos[u], pos[v]));
            cout << answer << '\n';
        }
    }
    return 0;
}
```

**Input**

```text
7 5
1 2 3 4 5 6 7
1 2
1 3
2 4
2 5
3 6
3 7
2 4 5
2 6 7
1 2 9
2 4 5
2 1 2
```

**Output**

```text
5
7
9
9
```

The path $4 \to 2 \to 5$ has values $4,2,5$, whose maximum is $5$. After vertex $2$ becomes $9$, both test paths contain $9$.

**Complexity.** $O((n+q)\log^2 n)$ time and $O(n)$ memory.

### The trap

Using `0` as the maximum's neutral value. If all values are negative, a query that should return a negative number returns `0`. Use negative infinity.

The second trap is forgetting that the path query always contains at least one vertex, so no empty-path special case is needed. The neutral is only for unused segment-tree leaves.

</details>

---

## 6. Solved Problem 5 — The Subtree Update

> **Statement.** A tree has a value at every vertex. Support adding $x$ to one vertex and querying the sum of a subtree.
>
> **Input.** The first line contains $n$ and $q$. The second line contains $n$ values. The next $n-1$ lines contain edges. Each operation is `1 u x` (add $x$ to vertex $u$) or `2 u` (subtree sum).
>
> **Output.** For each type-`2` operation, print the subtree sum.
>
> **Constraints.** $1 \le n,q \le 2 \cdot 10^5$, $|value|,|x| \le 10^9$.

<details>
<summary>Solution</summary>

### Why this approach

HLD assigns positions so that every subtree is a contiguous interval `[pos[u], pos[u] + sz[u] - 1]`. This is the same interval property as the Euler tour, but it comes for free from the HLD ordering. A point addition and a range sum are enough.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct SegTree {
    int n;
    vector<long long> t;
    SegTree(const vector<long long>& a) {
        n = 1;
        while (n < (int)a.size()) n <<= 1;
        t.assign(2 * n, 0);
        for (int i = 0; i < (int)a.size(); ++i) t[n + i] = a[i];
        for (int i = n - 1; i >= 1; --i) t[i] = t[2 * i] + t[2 * i + 1];
    }
    void add(int pos, long long val) {
        int p = pos + n;
        t[p] += val;
        for (p >>= 1; p; p >>= 1) t[p] = t[2 * p] + t[2 * p + 1];
    }
    long long query(int l, int r) const {
        long long res = 0;
        l += n; r += n;
        while (l <= r) {
            if (l & 1) res += t[l++];
            if (!(r & 1)) res += t[r--];
            l >>= 1; r >>= 1;
        }
        return res;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> val(n + 1);
    for (int i = 1; i <= n; ++i) cin >> val[i];
    vector<vector<int>> g(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    vector<int> par(n + 1, 0), depth(n + 1, 0), sz(n + 1, 1), heavy(n + 1, 0), order;
    order.reserve(n);
    order.push_back(1);
    for (int i = 0; i < (int)order.size(); ++i) {
        int v = order[i];
        for (int to : g[v]) {
            if (to == par[v]) continue;
            par[to] = v;
            depth[to] = depth[v] + 1;
            order.push_back(to);
        }
    }
    for (int i = (int)order.size() - 1; i >= 0; --i) {
        int v = order[i];
        sz[v] = 1;
        for (int to : g[v]) {
            if (par[to] != v) continue;
            sz[v] += sz[to];
            if (heavy[v] == 0 || sz[to] > sz[heavy[v]]) heavy[v] = to;
        }
    }

    vector<int> head(n + 1), pos(n + 1);
    int timer = 0;
    vector<pair<int, int>> st;
    st.push_back({1, 1});
    while (!st.empty()) {
        int v = st.back().first;
        int h = st.back().second;
        st.pop_back();
        for (int u = v; u != 0; u = heavy[u]) {
            head[u] = h;
            pos[u] = timer++;
            for (int to : g[u]) {
                if (par[to] == u && to != heavy[u]) st.push_back({to, to});
            }
        }
    }

    vector<long long> base(n, 0);
    for (int v = 1; v <= n; ++v) base[pos[v]] = val[v];
    SegTree seg(base);

    while (q--) {
        int type;
        cin >> type;
        if (type == 1) {
            int u;
            long long x;
            cin >> u >> x;
            seg.add(pos[u], x);
        } else {
            int u;
            cin >> u;
            cout << seg.query(pos[u], pos[u] + sz[u] - 1) << '\n';
        }
    }
    return 0;
}
```

**Input**

```text
7 5
1 2 3 4 5 6 7
1 2
1 3
2 4
2 5
3 6
3 7
2 2
2 3
1 2 10
2 2
2 1
```

**Output**

```text
11
16
21
38
```

The subtree of $2$ contains $2,4,5$ and sums to $11$. Adding $10$ to vertex $2$ makes that subtree sum $21$. The whole tree then sums to $38$.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

Using `pos[u] + sz[u]` as the inclusive right endpoint. The interval is `[pos[u], pos[u] + sz[u] - 1]`.

The second trap is applying the subtree interval property to an arbitrary DFS order that does not process the heavy child first. HLD's ordering is chosen to make both paths and subtrees contiguous.

</details>

---

## 7. Unsolved problems

Five problems: two small-to-large merges and three HLD tasks.

### 7.1 The Subtree Majority

> For every vertex, report a color that occurs strictly more than half the time in its subtree, or `-1` if none exists. Here $1 \le n \le 2 \cdot 10^5$.

### 7.2 The Subtree Median

> For every vertex, report the median color in its subtree. Here $1 \le n \le 2 \cdot 10^5$.

### 7.3 The Path Product

> A tree has values at vertices. Support point assignments and path-product queries modulo $10^9+7$. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.4 The Path Minimum

> A tree has values at vertices. Support point assignments and path-minimum queries. Here $1 \le n,q \le 2 \cdot 10^5$.

### 7.5 The Subtree Maximum

> A tree has values at vertices. Support point assignments and subtree-maximum queries. Here $1 \le n,q \le 2 \cdot 10^5$.

Problem 7.1 can use a majority candidate and a verification count. Problem 7.2 needs an order-statistic structure inside the small-to-large merge, not just a hash map.

---

## Key Takeaways

1. Small-to-large always merges the smaller container into the larger one.
2. Each element moves $O(\log n)$ times, so the total is near-linear.
3. Maintain derived answers such as the best color during the merge.
4. HLD chooses the largest child as the heavy child.
5. Heavy chains partition the tree; a root path crosses $O(\log n)$ chains.
6. A path query is a series of chain intervals plus one final same-chain interval.
7. HLD positions also make every subtree a contiguous interval.
8. An iterative chain decomposition avoids recursion on long chains.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| quadratic merge | always merged first child | merge smaller into larger |
| wrong tie-break | best not updated on equal count | compare color |
| HLD path loop stuck | `u = head[u]` | use `u = par[head[u]]` |
| path sum misses a vertex | final interval wrong | query `pos[u]..pos[v]` |
| path max returns 0 | neutral is zero | use negative infinity |
| subtree interval off by one | included `pos[u]+sz[u]` | subtract one |
| subtree not contiguous | light children processed wrong | follow HLD order |
| deep recursion | recursive heavy decomposition | use a chain stack |

---

## Next Up

Topic 08 introduces centroid decomposition. Instead of splitting by heavy edges, it repeatedly removes a vertex whose largest remaining component is as small as possible. Every path then passes through one of $O(\log n)$ centroids.
