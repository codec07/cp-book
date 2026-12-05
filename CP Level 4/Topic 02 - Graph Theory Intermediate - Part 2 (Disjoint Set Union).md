# Topic 02 — Graph Theory Intermediate Part 2: Disjoint Set Union

There is a question so common that a data structure was built around it: **are these two things in the same group?** The groups only ever merge. Villages build roads, people form friendships, cells of land join as water recedes. Nothing splits. That one-sidedness is not a limitation to work around; it is the reason the structure can be almost free.

Disjoint Set Union — also called Union-Find — maintains a partition of $n$ elements under merges and answers membership queries in amortised time so small that the inverse Ackermann function $\alpha(n)$ appears in the complexity. For every $n$ that fits in memory, $\alpha(n) \le 4$. The structure is a forest, deliberately kept flat, and the two tricks that flatten it are the whole topic.

> **Prerequisites:** trees and forests, the parent representation of a tree, adjacency lists, and Chapter 2's amortised analysis. The parity variant assumes comfort with xor and modular arithmetic.
>
> **You will be able to:** implement DSU with union by size and path compression; maintain component counts and sizes; detect inconsistency in "same/different" constraints with a parity DSU; process deletions offline by reversing time; and activate grid cells incrementally while counting components.

---

## 1. The connectivity problem

Suppose a graph grows by adding edges, and between additions someone asks whether two vertices are connected. The graph has $n$ vertices and $q$ operations; both can reach $2 \cdot 10^5$.

Three naive approaches, and why each fails:

- **Recompute connected components after every edge.** A DFS is $O(n+m)$; with $q$ operations this is $O(q(n+m))$, which is $4 \cdot 10^{10}$ at the limits.
- **Keep a component label per vertex and relabel on union.** A union of two large components may require relabelling the smaller one, which is $O(n)$ per operation in the worst case. The total can still be quadratic if the merges are balanced.
- **Store an adjacency list and run BFS per query.** Same $O(n+m)$ per query.

DSU takes the third idea and makes the expensive part incremental. Each component is a tree; a merge hangs one root under the other; a query compares roots. With two flattening tricks, both operations become effectively constant.

The abstraction is a **partition**: a collection of disjoint sets whose union is all $n$ elements. DSU supports exactly three operations:

- `find(x)` — return the representative of the set containing $x$;
- `unite(a, b)` — merge the sets containing $a$ and $b$;
- `same(a, b)` — test whether $a$ and $b$ share a representative.

There is no `split`. If a problem needs splitting, DSU is either the wrong tool or the operations must be reversed offline.

---

## 2. The parent forest

Represent each set as a rooted tree. Every vertex stores one integer:

```cpp
vector<int> parent(n + 1);
for (int i = 1; i <= n; ++i) parent[i] = i;
```

A vertex is a **root** exactly when `parent[x] == x`; the root is the set's representative. To find the representative, follow parent pointers until they stop:

```cpp
int find(int x) {
    while (parent[x] != x) x = parent[x];
    return x;
}
```

To merge two sets, find both roots and attach one under the other:

```cpp
void unite(int a, int b) {
    a = find(a);
    b = find(b);
    if (a != b) parent[a] = b;
}
```

This is correct and fast on random data, and catastrophically slow on adversarial data. Consider the operations

```text
unite(1, 2), unite(2, 3), unite(3, 4), ..., unite(n-1, n)
```

with the attachment rule above. The first call sets `parent[1] = 2`; the second sets `parent[2] = 3`; and so on. The result is a chain of length $n$, and `find(1)` walks the entire chain. Repeating that query $q$ times is $O(nq)$.

The chain is the reason both optimisations exist.

---

## 3. Union by size or rank

The first fix is to decide which root becomes the child. Always attach the **smaller** tree under the larger one, using either the number of vertices (`size`) or the height (`rank`) as the measure.

```cpp
vector<int> sz(n + 1, 1);

void unite(int a, int b) {
    a = find(a);
    b = find(b);
    if (a == b) return;
    if (sz[a] < sz[b]) swap(a, b);
    parent[b] = a;
    sz[a] += sz[b];
}
```

Now a tree of height $h$ has at least $2^h$ vertices, because a root is only made a child when its tree is no larger than the other, so its size at least doubles along every promotion. Therefore $h \le \log_2 n$, and `find` is $O(\log n)$ even without path compression.

The `size` array is meaningful only at a root. After a merge, the old root's `sz` is stale; reading it gives a number that looks plausible and is wrong. Always call `find` before reading a size, or read it only in the loop over roots.

Union by rank stores the height instead of the size. It gives the same bound and never needs updating on a merge unless two trees of equal rank meet. Size is usually easier to reason about because it doubles as the component size, which many problems need anyway.

---

## 4. Path compression

The second fix is to flatten the tree during `find`. Once you have walked from $x$ to the root, every vertex on that path can point directly at the root; their old parents are no longer needed.

The recursive version is the clearest:

```cpp
int find(int x) {
    if (parent[x] == x) return x;
    return parent[x] = find(parent[x]);
}
```

The iterative version avoids recursion depth and is what most contestants use:

```cpp
int find(int x) {
    int root = x;
    while (parent[root] != root) root = parent[root];
    while (parent[x] != x) {
        int nxt = parent[x];
        parent[x] = root;
        x = nxt;
    }
    return root;
}
```

A shorter variant, **path halving**, compresses every other edge and is usually fast enough:

```cpp
int find(int x) {
    while (parent[x] != x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
    }
    return x;
}
```

With both union by size and path compression, the amortised cost of a sequence of $m$ operations is $O(m \alpha(n))$, where $\alpha$ is the inverse Ackermann function. The proof is long and the result is what matters: $\alpha(n) \le 4$ for any $n$ below $2^{65536}$. Treat the operations as constant time, but say "amortised" when you write the complexity, because a single `find` can still cost $O(\log n)$ before compression.

---

## 5. The implementation worth memorising

```cpp
struct DSU {
    vector<int> parent, sz;
    int components;

    DSU(int n) : parent(n + 1), sz(n + 1, 1), components(n) {
        for (int i = 0; i <= n; ++i) parent[i] = i;
    }

    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }

    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        parent[b] = a;
        sz[a] += sz[b];
        --components;
        return true;
    }

    bool same(int a, int b) {
        return find(a) == find(b);
    }

    int size(int x) {
        return sz[find(x)];
    }
};
```

The constructor uses $1$-indexed storage with a dummy slot at $0$. For $0$-indexed input, allocate `n` instead of `n + 1` and loop from $0$; the rest is unchanged. `components` starts at $n$ and decreases only on a successful merge, which is why `unite` returns a boolean.

The `unite` order matters: call `find` **before** comparing sizes. Comparing the sizes of non-roots compares stale values and can attach a large tree under a small one, destroying the height bound.

---

## 6. Solved Problem 1 — The Village Network

> **Statement.** A provincial council maintains a network of villages connected by dirt roads. It receives a sequence of $q$ messages. A message of the form `u a b` means that a new road has been built between villages $a$ and $b$. A message of the form `? a b` comes from the census office and asks whether the two villages are currently connected by some sequence of roads. For every question, answer `yes` or `no`.
>
> The council never demolishes a road, and a road may be built between villages that are already connected. Here $1 \le n \le 2 \cdot 10^{5}$ and $1 \le q \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

The operations are exactly DSU's vocabulary: build a road is `unite`, ask about connectivity is `same`. Union by size keeps the trees shallow; path halving flattens them on every query. The total time is $O((n+q)\alpha(n))$, which is linear for practical purposes.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct DSU {
    vector<int> parent, sz;
    DSU(int n) : parent(n + 1), sz(n + 1, 1) {
        for (int i = 0; i <= n; ++i) parent[i] = i;
    }
    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        parent[b] = a;
        sz[a] += sz[b];
        return true;
    }
    bool same(int a, int b) { return find(a) == find(b); }
};

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    DSU dsu(n);
    while (q--) {
        char op;
        int a, b;
        scanf(" %c %d %d", &op, &a, &b);
        if (op == 'u') dsu.unite(a, b);
        else puts(dsu.same(a, b) ? "yes" : "no");
    }
    return 0;
}
```

**Input**

```text
6 8
? 1 2
u 1 2
? 1 2
u 2 3
? 1 3
u 4 5
? 1 5
? 3 6
```

**Output**

```text
no
yes
yes
no
no
```

The first question arrives before any road exists. After `u 1 2` the two villages are connected; after `u 2 3` all of $\{1,2,3\}$ is one component. The road `u 4 5` creates a second component, so $1$ and $5$ remain separate, and village $6$ is still alone.

**Complexity.** $O((n+q)\alpha(n))$ time, $O(n)$ memory.

### The trap

Using `parent[a] = b` instead of `parent[find(a)] = find(b)`. If `a` is not a root, this cuts its subtree out of its old tree and attaches it under `b`, silently losing the rest of the old component. The symptom is a `no` where the graph clearly says `yes`.

The second trap is recursion in `find` on a long chain. Even with union by size the depth is logarithmic, so recursion is usually safe, but a chain built before the optimisations, or a deliberately adversarial test, can overflow the stack at $n = 2 \cdot 10^{5}$. The iterative loop has no such failure mode.

</details>

---

## 7. Counting components and sizes

Two quantities are asked for so often that they belong in the structure.

**Number of components.** Start at $n$; decrement on every successful merge. A merge of two vertices already in the same set changes nothing. If you recompute by counting roots at the end, you get the same number at $O(n)$ cost, which is fine once but wasteful after every operation.

**Size of a component.** Maintain `sz` at the root and update it on merge. The size of any vertex's component is `sz[find(x)]`. Do not read `sz[x]` directly unless `x` is known to be a root.

A subtle point: after path compression, a non-root's `parent` may point directly at the root, but its `sz` is still the size it had when it was a root. That stale value is harmless as long as every read goes through `find`. The invariant is "`sz[r]` is correct for roots $r$; all other values are irrelevant".

---

## 8. Solved Problem 2 — The Rumor Mill

> **Statement.** A tabloid has mapped $m$ friendships among $n$ people. A rumour travels between friends, so it reaches exactly the connected component of the person who starts it. Before publishing, the editor wants three numbers: how many separate friendship groups exist, how large the largest group is, and, for each of $q$ people, the size of that person's group.
>
> A person with no friends forms a group of size one. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $1 \le q \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Union every friendship, then scan the vertices once. A vertex is a root exactly when it represents a group; count those roots and take the maximum of their sizes. Each query is `size(v)`, which is `sz[find(v)]`.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct DSU {
    vector<int> parent, sz;
    DSU(int n) : parent(n + 1), sz(n + 1, 1) {
        for (int i = 0; i <= n; ++i) parent[i] = i;
    }
    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
    void unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return;
        if (sz[a] < sz[b]) swap(a, b);
        parent[b] = a;
        sz[a] += sz[b];
    }
    int size(int x) { return sz[find(x)]; }
};

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    DSU dsu(n);
    for (int i = 0; i < m; ++i) {
        int a, b;
        scanf("%d %d", &a, &b);
        dsu.unite(a, b);
    }
    int components = 0, largest = 0;
    for (int v = 1; v <= n; ++v)
        if (dsu.find(v) == v) {
            ++components;
            largest = max(largest, dsu.sz[v]);
        }
    printf("%d %d\n", components, largest);

    int q;
    scanf("%d", &q);
    while (q--) {
        int v;
        scanf("%d", &v);
        printf("%d\n", dsu.size(v));
    }
    return 0;
}
```

**Input**

```text
7 4
1 2
2 3
5 6
1 3
3
1
4
5
```

**Output**

```text
4 3
3
1
2
```

The friendships form groups $\{1,2,3\}$, $\{4\}$, $\{5,6\}$, and $\{7\}$: four groups, the largest of size three. The duplicate edge `1 3` merges two people already connected and changes nothing, which is why `unite` must be idempotent.

**Complexity.** $O((n+m)\alpha(n) + q\alpha(n))$ time, $O(n)$ memory.

### The trap

Reading `sz[v]` instead of `sz[find(v)]`. After the merge that attaches $2$ under $1$, the value `sz[2]` is frozen at $1$ or $2$ even though the group has three members. The query for person $2$ would answer $1$, not $3$.

The second trap is counting components by `parent[v] == v` **before** all unions are complete, or after path compression has changed parents. Counting roots after the unions is safe; counting during them is not.

</details>

---

## 9. DSU with parity

Some problems do not ask "connected?" but "related in a specific way?". The canonical version: every person belongs to one of two gangs, and a statement says that two people are in **different** gangs. Is the collection of statements consistent? This is bipartiteness in disguise, but it also appears with "same team", "opposite colour", "one year apart", and "the sum of the two values is fixed".

The trick is to store one extra bit per vertex: the **parity** from that vertex to its parent.

```cpp
vector<int> parent, rank_, xr;
// xr[x] = 0 if x and parent[x] are in the same gang
// xr[x] = 1 if they are in different gangs
```

`find(x)` returns both the root and the parity from $x$ to the root. When the path is compressed, the parities compose by xor:

```cpp
pair<int, int> find(int x) {
    if (parent[x] == x) return make_pair(x, 0);
    pair<int, int> up = find(parent[x]);
    xr[x] ^= up.second;
    parent[x] = up.first;
    return make_pair(parent[x], xr[x]);
}
```

Now suppose a statement says $a$ and $b$ must have parity $w$: $0$ for "same gang", $1$ for "different gangs". Let `find(a)` return $(r_a, p_a)$ and `find(b)` return $(r_b, p_b)$. If $r_a = r_b$, the statement is consistent exactly when $p_a \oplus p_b = w$. If the roots differ, merge them. Attaching $r_b$ under $r_a$ requires

$$\text{xr}[r_b] = p_a \oplus p_b \oplus w,$$

because the parity from $r_b$ to $r_a$ must make the two paths agree. The derivation is one line: the parity from $a$ to $r_a$ is $p_a$, from $b$ to $r_b$ is $p_b$, and the constraint is $p_a \oplus \text{xr}[r_b] \oplus p_b = w$.

Union by rank still applies; the parity does not affect the height argument. The complexity is the same $O(\alpha(n))$ amortised, with one xor per pointer followed.

A two-colouring of a graph is exactly this structure with $w = 1$ for every edge. If every edge is accepted, the graph is bipartite; the first contradiction is an odd cycle.

---

## 10. Solved Problem 3 — The Suspicious Alibi

> **Statement.** A city is divided between two rival gangs, and every resident belongs to exactly one of them. Detectives collect $m$ statements, each naming two residents who, according to a witness, belong to **different** gangs. The statements are read in order. The first statement that contradicts the previous ones is the one the detectives want; after that, the rest are ignored. Report `contradiction i` for the first inconsistent statement, or `consistent` if all of them can be true at once.
>
> Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le m \le 2 \cdot 10^{5}$. No resident appears in a statement with themselves.

<details>
<summary>Solution</summary>

### Why this approach

Maintain a parity DSU. Each accepted statement fixes the relative gang of two residents. A statement is contradictory exactly when its two endpoints are already in the same component and their parities imply they are in the **same** gang, not different ones. Union by rank keeps the trees shallow; the xor values record the relative colours.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct ParityDSU {
    vector<int> parent, rank_, xr;   // xr[x] = parity from x to parent[x]

    ParityDSU(int n) : parent(n + 1), rank_(n + 1, 0), xr(n + 1, 0) {
        for (int i = 0; i <= n; ++i) parent[i] = i;
    }

    pair<int, int> find(int x) {
        if (parent[x] == x) return make_pair(x, 0);
        pair<int, int> up = find(parent[x]);
        xr[x] ^= up.second;
        parent[x] = up.first;
        return make_pair(parent[x], xr[x]);
    }

    // Returns false if the constraint parity(a) xor parity(b) = w contradicts
    // what the structure already knows.
    bool unite(int a, int b, int w) {
        pair<int, int> pa = find(a), pb = find(b);
        if (pa.first == pb.first) return (pa.second ^ pb.second) == w;
        if (rank_[pa.first] < rank_[pb.first]) swap(pa, pb);
        parent[pb.first] = pa.first;
        xr[pb.first] = pa.second ^ pb.second ^ w;
        if (rank_[pa.first] == rank_[pb.first]) ++rank_[pa.first];
        return true;
    }
};

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    ParityDSU dsu(n);
    for (int i = 1; i <= m; ++i) {
        int a, b;
        scanf("%d %d", &a, &b);
        if (!dsu.unite(a, b, 1)) {
            printf("contradiction %d\n", i);
            return 0;
        }
    }
    puts("consistent");
    return 0;
}
```

**Input**

```text
4 5
1 2
2 3
3 4
4 1
1 3
```

**Output**

```text
contradiction 5
```

The first four statements force $1$ and $3$ into the same gang: $1$ differs from $2$, $2$ differs from $3$, so $1$ and $3$ agree; the fourth statement is consistent with that. The fifth says $1$ and $3$ differ, which is impossible. The answer is therefore the fifth statement, not the fourth.

**Complexity.** $O(m\alpha(n))$ time, $O(n)$ memory.

### The trap

Attaching the roots without updating the parity, or updating it as `w` alone. The correct value is $p_a \oplus p_b \oplus w$; dropping either parity makes the structure report contradictions that do not exist, usually after a path compression has changed one of the $p$ values.

The second trap is recursive `find` on a deep tree. Union by rank bounds the depth, so it is safe here, but a version without rank can build a chain of length $n$ and overflow the stack. The third is the interpretation of `w`: this code uses $1$ for "different"; a problem that phrases the relation as "same" must pass $0$, and mixing the two conventions flips every answer.

</details>

---

## 11. Offline processing: run time backwards

DSU merges; it does not split. A problem with edge **deletions** therefore looks impossible at first. The resolution is to read the entire operation sequence first, build the graph as it exists at the **end**, and process the operations in reverse. A deletion in forward time is an addition in reverse time, and additions are exactly what DSU does.

The pattern:

1. Read all operations. Record which edges are deleted, and when.
2. Build a DSU containing every edge that is never deleted.
3. Walk the operations from last to first. For a deletion, add the edge to the DSU; for a query, answer it with the current DSU.
4. Reverse the collected answers so they appear in the original order.

This is called **offline** processing because it needs the whole input before answering the first query. It cannot be used in an interactive problem, where the next operation depends on your answer. It also requires that every deletion is known in advance; if an edge can be deleted twice, you need a count per edge rather than a boolean.

The same reversal handles "a road is closed for repairs", "a server goes down", "a wall is built", and "a connection is cut". Whenever the forward process only destroys, the backward process only builds.

---

## 12. Solved Problem 4 — The Collapsing Bridge

> **Statement.** An archipelago has $n$ islands connected by $m$ bridges. A relief agency tracks $q$ events in order. An event `r e` means bridge $e$ has collapsed and is gone forever; an event `? a b` asks whether a person can travel from island $a$ to island $b$ using the bridges that remain. For every question, answer `yes` or `no`.
>
> Each bridge collapses at most once, and no question asks about a bridge that has already collapsed. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $1 \le q \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Forward time only removes edges, which DSU cannot do. Reverse time only adds them. Read every event, mark the bridges that will collapse, build the final graph from the survivors, and then replay the events backwards: a collapse becomes a union, and a question is answered against the graph at that moment. The answers come out in reverse order and are flipped at the end.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct DSU {
    vector<int> parent, sz;
    DSU(int n) : parent(n + 1), sz(n + 1, 1) {
        for (int i = 0; i <= n; ++i) parent[i] = i;
    }
    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
    void unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return;
        if (sz[a] < sz[b]) swap(a, b);
        parent[b] = a;
        sz[a] += sz[b];
    }
    bool same(int a, int b) { return find(a) == find(b); }
};

int main() {
    int n, m, q;
    scanf("%d %d %d", &n, &m, &q);
    vector<pair<int, int>> edge(m + 1);
    for (int i = 1; i <= m; ++i)
        scanf("%d %d", &edge[i].first, &edge[i].second);

    vector<char> type(q);
    vector<int> x(q), y(q);
    vector<char> removed(m + 1, 0);
    for (int i = 0; i < q; ++i) {
        scanf(" %c %d", &type[i], &x[i]);
        if (type[i] == 'r') {
            removed[x[i]] = 1;
        } else {
            scanf("%d", &y[i]);
        }
    }

    DSU dsu(n);
    for (int i = 1; i <= m; ++i)
        if (!removed[i]) dsu.unite(edge[i].first, edge[i].second);

    vector<char> answer;
    for (int i = q - 1; i >= 0; --i) {
        if (type[i] == 'r') {
            int e = x[i];
            dsu.unite(edge[e].first, edge[e].second);
        } else {
            answer.push_back(dsu.same(x[i], y[i]) ? '1' : '0');
        }
    }
    reverse(answer.begin(), answer.end());
    for (size_t i = 0; i < answer.size(); ++i)
        puts(answer[i] == '1' ? "yes" : "no");
    return 0;
}
```

**Input**

```text
5 5 6
1 2
2 3
3 4
4 5
1 5
? 1 5
r 5
? 1 5
r 1
? 1 5
? 3 5
```

**Output**

```text
yes
yes
no
yes
```

The bridges form a cycle $1-2-3-4-5-1$. Removing bridge $5$ leaves the path $1-2-3-4-5$, so the first two questions are `yes`. Removing bridge $1$ then isolates island $1$, so the third is `no`; islands $3$ and $5$ are still connected through $4$, so the fourth is `yes`.

**Complexity.** $O((n+m+q)\alpha(n))$ time, $O(n+m+q)$ memory.

### The trap

Forgetting to mark **all** removed bridges before building the final graph. If the initial DSU still contains a bridge that collapses later, the early answers are too optimistic. The `removed` array must be filled in the first pass over the events, not during the replay.

The second trap is the order of the reverse replay. At reverse step $i$, the graph must contain exactly the edges present **after** event $i$. A removal at event $i$ is undone by adding the edge **before** answering any query at step $i-1$, which the loop above does because it processes index $i$ itself. Off-by-one here produces answers that are correct one event late.

</details>

---

## 13. DSU on grids and incremental activation

A grid of cells, some active and some not, with a count of connected active regions, is a classic flood-fill problem. If the grid never changes, one DFS per region is $O(nm)$. If cells are activated one at a time, recomputing the flood fill after each activation is $O(nm q)$, which is far too slow at $10^5$ updates.

DSU turns each activation into a constant number of merges. Give every cell an id $r \cdot m + c$. When a cell becomes active:

1. increment the component count by one (the new cell is a region of its own);
2. for each of its four neighbours that is already active, union the two cells;
3. every successful union merges two regions, so decrement the component count.

The order is important: increment first, then decrement once per **successful** union. If the neighbour is already in the same component — possible when a cell completes a cycle of active cells — the union does nothing and the count must not change.

The technique is sometimes called **incremental connectivity**. It works only for activation. Deactivation would require splitting components, which DSU cannot do; for that, reverse time (if the operations are known) or use a different structure.

The same idea handles "islands" in a rising sea, "rooms" in a dungeon being excavated, "wires" being soldered, and "territory" being claimed. The grid is incidental; the graph is the thing.

---

## 14. Solved Problem 5 — The Rising Tide

> **Statement.** A tidal flat is an $n \times m$ grid of cells. A cell is either still submerged (`0`) or exposed (`1`). As the tide recedes, cells are exposed one at a time; the $i$-th update names a cell that is currently submerged and makes it exposed. After each update, report the number of separate exposed land masses, where two exposed cells belong to the same mass if they share an edge.
>
> Here $1 \le n, m \le 1000$ and $1 \le q \le 10^{5}$. The initial grid and every update are guaranteed to be consistent with the description.

<details>
<summary>Solution</summary>

### Why this approach

Only activations occur, so a DSU over the $nm$ cells works. Initially, activate every cell that is already `1` and union it with its active neighbours. For each update, activate the cell, add one to the component count, and subtract one for every neighbour that merges into it. The count after each update is the answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

struct DSU {
    vector<int> parent, sz;
    DSU(int n) : parent(n), sz(n, 1) {
        for (int i = 0; i < n; ++i) parent[i] = i;
    }
    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        parent[b] = a;
        sz[a] += sz[b];
        return true;
    }
};

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<vector<int>> land(n, vector<int>(m, 0));
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < m; ++j)
            scanf("%d", &land[i][j]);

    DSU dsu(n * m);
    vector<char> active(n * m, 0);
    int components = 0;
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < m; ++j)
            if (land[i][j]) {
                active[i * m + j] = 1;
                ++components;
            }

    int dr[4] = {1, -1, 0, 0};
    int dc[4] = {0, 0, 1, -1};
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < m; ++j) {
            if (!active[i * m + j]) continue;
            for (int d = 0; d < 4; ++d) {
                int ni = i + dr[d], nj = j + dc[d];
                if (ni < 0 || ni >= n || nj < 0 || nj >= m) continue;
                if (!active[ni * m + nj]) continue;
                if (dsu.unite(i * m + j, ni * m + nj)) --components;
            }
        }

    int q;
    scanf("%d", &q);
    while (q--) {
        int r, c;
        scanf("%d %d", &r, &c);
        --r; --c;
        int id = r * m + c;
        if (!active[id]) {
            active[id] = 1;
            ++components;
            for (int d = 0; d < 4; ++d) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr < 0 || nr >= n || nc < 0 || nc >= m) continue;
                if (!active[nr * m + nc]) continue;
                if (dsu.unite(id, nr * m + nc)) --components;
            }
        }
        printf("%d\n", components);
    }
    return 0;
}
```

**Input**

```text
4 5
0 0 1 0 0
0 1 0 0 0
0 0 0 1 0
0 0 0 0 0
5
1 1
1 2
2 1
3 3
4 5
```

**Output**

```text
4
2
2
2
3
```

Initially there are three exposed cells, all isolated: three masses. Exposing $(1,1)$ adds a fourth. Exposing $(1,2)$ joins the new cell to $(1,1)$, to the original $(1,3)$, and to $(2,2)$, collapsing three masses into one; the count drops from four to two. The next two updates attach to existing masses without merging separate ones, and the final update at $(4,5)$ creates a new isolated mass, bringing the count to three.

**Complexity.** $O(nm + q)\alpha(nm)$ time, $O(nm)$ memory.

### The trap

Decrementing `components` for every neighbour instead of every **successful** union. When a new cell has two neighbours that are already connected around a cycle, both `unite` calls return false, and decrementing twice overcounts the merges. The count becomes too small, often negative on a dense grid.

The second trap is processing the initial grid in two separate passes without unioning the initial cells. If the starting `1`s are counted but never merged, the first update reports one mass per cell rather than one per region. The initial pass must activate and union before any query.

</details>

---

## 15. Complexity and limits

| Version | `find` worst case | `unite` | $m$ operations |
|---|---|---|---|
| Naive parent chain | $O(n)$ | $O(n)$ | $O(nm)$ |
| Union by size only | $O(\log n)$ | $O(\log n)$ | $O(m\log n)$ |
| Path compression only | $O(\log n)$ amortised | $O(\log n)$ amortised | $O(m\log n)$ |
| Both | $O(\alpha(n))$ amortised | $O(\alpha(n))$ amortised | $O(m\alpha(n))$ |

The inverse Ackermann function grows so slowly that it is indistinguishable from a constant for any input a contest can produce. The practical limits are therefore memory and the number of operations, not the tree height.

A DSU over $n$ elements uses two `int` arrays, about $8n$ bytes. At $n = 10^7$ that is $80$ MB, which is usually too much; at $n = 10^6$ it is $8$ MB, which is fine. A grid of $1000 \times 1000$ cells is $10^6$ elements and fits comfortably.

---

## 16. Unsolved problems

Five problems: one with rollback, one with three-way potentials, one offline deletion with sizes, one on a grid of walls, and one with weighted constraints.

### 16.1 The Sealed Caves

> A cave system has $n$ chambers and $m$ tunnels. Operations arrive in order: `u a b` opens a tunnel between $a$ and $b$, `q a b` asks whether the chambers are connected, and `z` undoes the most recent `u` operation that has not already been undone. For every `q`, answer `yes` or `no`. Here $1 \le n \le 2 \cdot 10^{5}$ and $1 \le m \le 2 \cdot 10^{5}$.

### 16.2 The Guild Ledger

> Every citizen belongs to one of three guilds, numbered $0, 1, 2$. A ledger contains statements of the form "the guild of $b$ is one greater than the guild of $a$, modulo three". Statements are read in order; report the first one that contradicts the earlier ones, or `consistent`. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le m \le 2 \cdot 10^{5}$.

### 16.3 The Broken Telegraph

> A telegraph network has $n$ stations and $m$ wires. Wires are cut one at a time, in a given order. After each cut, the operator asks for the number of stations in the connected component of a specified station. Report that number for every query. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and the number of cuts is at most $m$.

### 16.4 The Border Wall

> A rectangular fortress is an $n \times m$ grid of cells, each either wall or floor. Walls are removed one at a time. After each removal, report the number of connected floor regions, where two floor cells are connected if they share an edge. Here $1 \le n, m \le 1000$ and the number of removals is at most $10^{5}$.

### 16.5 The Weighted Alliance

> An alliance of $n$ merchants obeys constraints of the form "the debt of $b$ minus the debt of $a$ equals $w$". Given $m$ such constraints in order, report the first one that contradicts the earlier ones, or `consistent`. Debts are integers and may be negative. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le m \le 2 \cdot 10^{5}$, and $|w| \le 10^{9}$.

Problem 16.1 is the one that requires a different implementation: path compression is not compatible with undoing, so rollback DSU uses union by size **without** compression and restores the parent and size arrays from a stack. Problem 16.5 generalises the parity trick from bits to arbitrary integer potentials, and the merge formula becomes a subtraction rather than an xor.

---

## Key Takeaways

1. DSU maintains a partition under merges and answers connectivity in amortised $O(\alpha(n))$.
2. `find` follows parent pointers to the root; `unite` attaches one root under the other.
3. Union by size or rank bounds the height at $O(\log n)$ by itself.
4. Path compression flattens the tree during `find`; with union by size the amortised bound becomes $O(\alpha(n))$.
5. The `size` array is authoritative only at roots; always read it through `find`.
6. Component counts start at $n$ and decrease only on successful merges.
7. A parity DSU stores xor-to-parent and detects contradictions in "same/different" constraints.
8. Deletions become additions when the operations are replayed backwards; this is offline processing.
9. Grid activation is DSU with four neighbour checks; increment first, then decrement per successful union.
10. DSU cannot split. If a problem needs splitting, reverse time or change the structure.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| `no` where the graph says `yes` | attached a non-root | `parent[find(a)] = find(b)` |
| quadratic on a chain | no union by size | attach smaller under larger |
| stale component size | read `sz[v]` on a non-root | `sz[find(v)]` |
| components count negative | decremented per neighbour | decrement per successful union |
| contradiction reported too early | parity not updated on merge | `xr[rb] = pa ^ pb ^ w` |
| parity answer inverted | mixed $0$/ $1$ conventions | fix one convention at input |
| offline answers shifted | replayed one event late | undo event $i$ before query $i-1$ |
| deleted edge still present | final graph built before all removals marked | mark first, then build |
| recursion stack overflow | recursive `find` on a deep chain | iterative find, or union by rank |
| DSU used for deletions | structure cannot split | reverse time offline |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Village Network | online union and connectivity | §6 |
| 2 | The Rumor Mill | component count, largest size, per-vertex size | §8 |
| 3 | The Suspicious Alibi | parity DSU and first contradiction | §10 |
| 4 | The Collapsing Bridge | offline reverse processing of deletions | §12 |
| 5 | The Rising Tide | incremental grid activation and component count | §14 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Sealed Caves | $n,m \le 2 \cdot 10^{5}$ | rollback DSU without path compression |
| 2 | The Guild Ledger | $n,m \le 2 \cdot 10^{5}$ | DSU with potentials modulo $3$ |
| 3 | The Broken Telegraph | $n,m \le 2 \cdot 10^{5}$ | reverse time, component sizes |
| 4 | The Border Wall | $n,m \le 1000$ | DSU on grid cells, wall removal |
| 5 | The Weighted Alliance | $n,m \le 2 \cdot 10^{5}$ | weighted DSU, potential differences |

---

## Next Up

Topic 03 adds direction. A graph with one-way edges can represent prerequisites, dependencies, and precedence, and the first question is whether a valid order exists at all. Topological sort answers that in linear time, detects cycles as a by-product, and turns any DAG into a schedule for dynamic programming. It is the last piece of graph machinery before the weighted algorithms of Part 4.

