# Topic 02 — Basic Trees Part 2: DP for Every Root

The previous topic rooted the tree at vertex $1$ and never looked back. That was convenient, but many problems do not have a privileged vertex. A postal company may want to open a hub at the best city; a network engineer may want the best server location; a king may want to know how far every city is from the farthest border. In each case, the answer depends on the choice of root, and the root can be any vertex.

The naive solution is to rerun the tree DP once for every root. That costs $O(n)$ per root and $O(n^2)$ in total, which is hopeless for $n = 2 \cdot 10^{5}$. The **rerooting technique** computes the answer for one root, then moves the root across a single edge at a time. Moving the root changes only a small amount of information, so all $n$ answers can be computed in $O(n)$ total.

This topic builds the technique in five steps: component sizes, distance sums, eccentricities, weighted distance sums, and the best connected subtree containing each vertex.

> **Prerequisites:** Topic 01, especially rooting, preorder/postorder, and two-state tree DP.
>
> **You will be able to:** derive a reroot transition, compute all-root subtree sizes, compute the sum of distances from every vertex, find the eccentricity of every vertex, handle vertex weights, and reroot a maximum-subtree DP.

---

## 1. The rerooting idea

Suppose we have computed an answer $f(u)$ for the tree rooted at $u$. We want $f(v)$ for a neighbour $v$. The edge $u$–$v$ splits the tree into two components:

- the component on $v$'s side, which we call $S_v$;
- the component on $u$'s side, which is everything else.

When the root moves from $u$ to $v$, every vertex in $S_v$ becomes one edge **closer** to the root, and every vertex outside $S_v$ becomes one edge **farther**. If $f$ is a sum of distances, the change is

$$f(v) = f(u) - |S_v| + (n - |S_v|) = f(u) + n - 2|S_v|.$$

That is the entire reroot formula for distance sums. The hard part is not the formula; it is knowing the size of $S_v$ for every directed edge. But that is exactly the subtree size from the first root, plus the complement for the parent side.

For a general DP, the same idea applies with a different update. We compute a **down** value for each subtree (information flowing toward the root) and an **up** value for the rest of the tree (information flowing away from the root). The answer at a vertex combines both directions.

```text
        up[u]  (everything above u)
          |
        u
       / \
   down[v] down[w]
```

The down pass is the ordinary postorder DP. The up pass is a preorder DP: for each child $v$, combine the parent's up value with the down values of all **other** children. The combination must exclude $v$'s own contribution, or the child would be counted twice.

---

## 2. All-root component sizes

The first example is the simplest reroot. For every vertex $u$, remove $u$ and look at the connected components that remain. Report the size of the largest component. This is the **centroid score** of $u$: a centroid is a vertex whose largest remaining component is as small as possible.

Root the tree at $1$ and compute ordinary subtree sizes. For a vertex $u$:

- every child $v$ contributes a component of size `sz[v]`;
- if $u$ is not the root, the parent side contributes a component of size `n - sz[u]`;
- if $u$ is the root, there is no parent side.

The largest of these is the answer for $u$. No second pass is needed beyond the subtree sizes, because the parent side is just the complement of the subtree.

```cpp
int largest = (u == 1 ? 0 : n - sz[u]);
for (int v : adj[u])
    if (v != parent[u])
        largest = max(largest, sz[v]);
```

This is already an $O(n)$ all-root algorithm. It works because the component sizes after removing $u$ are exactly the child subtrees plus the complement of $u$'s own subtree.

---

## 3. Solved Problem 1 — The Fragile Hub

> **Statement.** A delivery company has $n$ depots connected by $n-1$ two-way roads, forming a tree. The company wants to choose one depot as a temporary hub. If the hub is removed from the road network, the remaining depots split into several disconnected regions. To keep service disruption small, the company wants to know, for every possible hub, the number of depots in the largest remaining region. Report that number for each depot.
>
> The first line contains $n$. Each of the next $n-1$ lines contains two depots joined by a road. Here $1 \le n \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Root the tree at depot $1$ and compute subtree sizes. Removing a depot $u$ leaves one component for each child, of size `sz[child]`, and possibly one component on the parent side, of size `n - sz[u]`. The largest of these is the answer for $u$. The parent side is absent only when $u$ is the root.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        scanf("%d %d", &u, &v);
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    vector<int> parent(n + 1, 0), order;
    vector<int> stack;
    parent[1] = -1;
    stack.push_back(1);
    while (!stack.empty()) {
        int u = stack.back();
        stack.pop_back();
        order.push_back(u);
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            parent[v] = u;
            stack.push_back(v);
        }
    }

    vector<int> sz(n + 1, 1);
    for (int i = (int)order.size() - 1; i >= 0; --i) {
        int u = order[i];
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            sz[u] += sz[v];
        }
    }

    for (int u = 1; u <= n; ++u) {
        int largest = (u == 1 ? 0 : n - sz[u]);
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            largest = max(largest, sz[v]);
        }
        printf("%d%c", largest, u == n ? '\n' : ' ');
    }
    return 0;
}
```

**Input**

```text
5
1 2
1 3
2 4
2 5
```

**Output**

```text
3 2 4 4 4
```

Removing depot $1$ leaves components of sizes $3$ (through $2$) and $1$ (through $3$), so the largest is $3$. Removing depot $2$ leaves the child leaves $4$ and $5$, each of size $1$, and the parent side of size $2$ (depots $1$ and $3$), so the largest is $2$. Removing leaf $3$ leaves one component of size $4$, and the same happens for leaves $4$ and $5$.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

Forgetting the parent-side component. If you only take the maximum child subtree, a leaf always gets score $0$, which is obviously wrong: removing a leaf leaves the other $n-1$ vertices connected. The parent side is `n - sz[u]` for every non-root vertex.

The second trap is using `n - sz[u]` for the root. The root has no parent side; using $n - n = 0$ is harmless in this formula, but it is clearer to special-case it. In other problems, the complement may not be zero, and special-casing prevents a subtle error.

</details>

---

## 4. Sum of distances from every vertex

Now consider a real reroot. For every vertex $u$, compute

$$S(u) = \sum_{v=1}^{n} \operatorname{dist}(u,v).$$

The first root is easy. Let `sz[u]` be the subtree size and `down[u]` be the sum of distances from $u$ to all vertices in its subtree. Then

$$down[u] = \sum_{\text{child } v} \big(down[v] + sz[v]\big).$$

The extra `sz[v]` appears because every vertex in $v$'s subtree is one edge farther from $u$ than from $v$.

For the root, `S(1) = down[1]`. To move the root from $u$ to a child $v$, the vertices in $v$'s subtree become one edge closer, and the other $n - sz[v]$ vertices become one edge farther:

$$S(v) = S(u) - sz[v] + (n - sz[v]) = S(u) + n - 2sz[v].$$

Process the preorder from the root so that `S(u)` is known before `S(v)`. One pass computes all answers.

```cpp
vector<long long> ans(n + 1, 0);
ans[1] = down[1];
for (int u : order) {
    for (int v : adj[u]) {
        if (v == parent[u]) continue;
        ans[v] = ans[u] + (long long)n - 2LL * sz[v];
    }
}
```

The formula is worth memorising. It appears in facility-location problems, tree centroids, and any problem that asks for the total distance from every vertex.

---

## 5. Solved Problem 2 — The Postal Hub

> **Statement.** A postal service has $n$ towns connected by $n-1$ roads, forming a tree. Every road takes one hour to travel. The service wants to open a sorting hub in one town. For each possible hub, the operating cost is the sum of travel times from the hub to every town. Report the cost for every town.
>
> The first line contains $n$. Each of the next $n-1$ lines contains two towns joined by a road. Here $1 \le n \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Root the tree at town $1$. A postorder pass computes subtree sizes and the sum of distances from each town to the towns in its subtree. The root's value is the answer for town $1$. Moving the hub from a parent $u$ to a child $v$ moves `sz[v]` towns one hour closer and the other `n - sz[v]` towns one hour farther, giving the reroot formula `ans[v] = ans[u] + n - 2 * sz[v]`. A preorder pass fills every answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        scanf("%d %d", &u, &v);
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    vector<int> parent(n + 1, 0), order;
    vector<int> stack;
    parent[1] = -1;
    stack.push_back(1);
    while (!stack.empty()) {
        int u = stack.back();
        stack.pop_back();
        order.push_back(u);
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            parent[v] = u;
            stack.push_back(v);
        }
    }

    vector<int> sz(n + 1, 1);
    vector<long long> down(n + 1, 0);
    for (int i = (int)order.size() - 1; i >= 0; --i) {
        int u = order[i];
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            sz[u] += sz[v];
            down[u] += down[v] + sz[v];
        }
    }

    vector<long long> ans(n + 1, 0);
    ans[1] = down[1];
    for (int u : order) {
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            ans[v] = ans[u] + (long long)n - 2LL * sz[v];
        }
    }

    for (int u = 1; u <= n; ++u)
        printf("%lld%c", ans[u], u == n ? '\n' : ' ');
    return 0;
}
```

**Input**

```text
5
1 2
1 3
2 4
2 5
```

**Output**

```text
6 5 9 8 8
```

From town $1$, the distances are $0,1,1,2,2$, summing to $6$. From town $2$, they are $1,0,2,1,1$, summing to $5$. Town $3$ is far from the two leaves under $2$: its distances are $1,2,0,3,3$, summing to $9$. The leaves $4$ and $5$ each have sum $8$.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

Forgetting the `+ sz[v]` term in `down[u]`. The sum of distances from $u$ to the vertices in $v$'s subtree is not `down[v]`; every one of those vertices is one edge farther. Omitting the term makes the root's answer too small and every rerooted answer wrong.

The second trap is integer overflow. The sum of distances can be about $n^2/2$, which is $2 \cdot 10^{10}$ for $n = 2 \cdot 10^{5}$. Use `long long`.

</details>

---

## 6. Eccentricity of every vertex

The **eccentricity** of a vertex $u$ is the distance to the farthest vertex:

$$e(u) = \max_{v} \operatorname{dist}(u,v).$$

For a fixed root, the farthest vertex is either in $u$'s subtree or outside it. We need two downward values and one upward value:

- `down1[u]`: longest distance from $u$ to a vertex in its subtree;
- `down2[u]`: second-longest such distance, from a different child;
- `up[u]`: longest distance from $u$ to a vertex outside its subtree.

The downward values come from the usual postorder merge. For the upward value, when moving from $u$ to a child $v$, the best path through $u$ either goes further up (`up[u]`) or down through a child **other than $v$**. If $v$ supplied `down1[u]`, the best alternative is `down2[u]`; otherwise it is `down1[u]`.

```cpp
up[v] = 1 + max(up[u], bestOtherChild(u, v));
e(u) = max(down1[u], up[u]);
```

The `bestChild` array records which child produced `down1[u]`, so the exclusion is $O(1)$.

---

## 7. Solved Problem 3 — The Watchtower

> **Statement.** A border region has $n$ outposts connected by $n-1$ roads, forming a tree. The commander wants to build a watchtower at one outpost. The tower's range must be at least the distance to the farthest outpost, so the commander needs to know that distance for every possible location. Report, for each outpost, the distance to the farthest other outpost. The distance from an outpost to itself is zero, but there is always another outpost because $n \ge 2$.
>
> The first line contains $n$. Each of the next $n-1$ lines contains two outposts joined by a road. Here $2 \le n \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Root the tree at outpost $1$. A postorder pass computes the two longest downward distances from each outpost and remembers which child produced the longest one. A preorder pass computes `up[u]`, the longest distance to an outpost outside $u$'s subtree, using the parent's up value and the best sibling branch. The eccentricity is the maximum of the downward and upward values.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        scanf("%d %d", &u, &v);
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    vector<int> parent(n + 1, 0), order;
    vector<int> stack;
    parent[1] = -1;
    stack.push_back(1);
    while (!stack.empty()) {
        int u = stack.back();
        stack.pop_back();
        order.push_back(u);
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            parent[v] = u;
            stack.push_back(v);
        }
    }

    vector<int> down1(n + 1, 0), down2(n + 1, 0), bestChild(n + 1, 0);
    for (int i = (int)order.size() - 1; i >= 0; --i) {
        int u = order[i];
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            int cand = down1[v] + 1;
            if (cand > down1[u]) {
                down2[u] = down1[u];
                down1[u] = cand;
                bestChild[u] = v;
            } else if (cand > down2[u]) {
                down2[u] = cand;
            }
        }
    }

    vector<int> up(n + 1, 0), ans(n + 1, 0);
    for (int u : order) {
        ans[u] = max(down1[u], up[u]);
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            int other = (bestChild[u] == v ? down2[u] : down1[u]);
            up[v] = 1 + max(up[u], other);
        }
    }

    for (int u = 1; u <= n; ++u)
        printf("%d%c", ans[u], u == n ? '\n' : ' ');
    return 0;
}
```

**Input**

```text
5
1 2
1 3
2 4
2 5
```

**Output**

```text
2 2 3 3 3
```

Outpost $1$ is two roads from the leaves $4$ and $5$. Outpost $2$ is two roads from $3$ and one from each leaf, so its eccentricity is $2$. Outpost $3$ is three roads from both $4$ and $5$. The leaves $4$ and $5$ are three roads from $3$ and two from each other, so their eccentricity is $3$.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

Using `down1[u] + 1` for the child's up value even when the child itself supplied `down1[u]`. That counts the child's own branch as an escape route, which would let the path leave $u$ and immediately return to $v$. The `bestChild` check forces the alternative branch `down2[u]`.

The second trap is forgetting the parent's up value. The farthest vertex from $v$ may be above $u$, not in a sibling subtree. `max(up[u], other)` handles both.

</details>

---

## 8. Weighted distance sums

The distance-sum formula generalises to vertex weights. Suppose each vertex $v$ has a weight $w_v$, representing the number of people living there. Define

$$F(u) = \sum_v w_v \operatorname{dist}(u,v).$$

The downward DP becomes

$$down[u] = \sum_{\text{child } v} \big(down[v] + W[v]\big),$$

where $W[v]$ is the total weight in $v$'s subtree. Moving the root from $u$ to $v$ moves the subtree weight $W[v]$ closer and the remaining weight $W_{total} - W[v]$ farther:

$$F(v) = F(u) + W_{total} - 2W[v].$$

The only change from the unweighted case is that `sz` becomes a sum of weights, and `n` becomes the total weight. The code is otherwise identical.

This variant appears when facilities serve populations, when each node has a demand, or when edge lengths are not all one. For edge weights, the same derivation works with the edge length multiplied into the change.

---

## 9. Solved Problem 4 — The Relief Route

> **Statement.** A district has $n$ villages connected by $n-1$ roads, forming a tree. Every road takes one hour to travel. Village $i$ has $p_i$ residents. A relief centre will be built in one village, and every resident must travel to it. For each possible village, report the total travel time of all residents. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le p_i \le 10^{9}$.
>
> The first line contains $n$. The second line contains $n$ integers $p_i$. Each of the next $n-1$ lines contains two villages joined by a road.

<details>
<summary>Solution</summary>

### Why this approach

This is the weighted version of the postal-hub problem. Root at village $1$. A postorder pass computes the total population in each subtree and the total weighted distance from each village to its subtree. The root's value is the answer for village $1$. Moving the centre across an edge shifts the subtree population closer and the rest farther, giving `ans[v] = ans[u] + totalPopulation - 2 * subtreePopulation[v]`.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    vector<long long> p(n + 1);
    for (int i = 1; i <= n; ++i) scanf("%lld", &p[i]);
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        scanf("%d %d", &u, &v);
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    vector<int> parent(n + 1, 0), order;
    vector<int> stack;
    parent[1] = -1;
    stack.push_back(1);
    while (!stack.empty()) {
        int u = stack.back();
        stack.pop_back();
        order.push_back(u);
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            parent[v] = u;
            stack.push_back(v);
        }
    }

    vector<long long> sub(n + 1, 0), down(n + 1, 0);
    for (int i = (int)order.size() - 1; i >= 0; --i) {
        int u = order[i];
        sub[u] = p[u];
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            sub[u] += sub[v];
            down[u] += down[v] + sub[v];
        }
    }

    long long total = sub[1];
    vector<long long> ans(n + 1, 0);
    ans[1] = down[1];
    for (int u : order) {
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            ans[v] = ans[u] + total - 2LL * sub[v];
        }
    }

    for (int u = 1; u <= n; ++u)
        printf("%lld%c", ans[u], u == n ? '\n' : ' ');
    return 0;
}
```

**Input**

```text
3
1 2 3
1 2
1 3
```

**Output**

```text
5 7 5
```

From village $1$, the residents of $2$ travel one hour and the residents of $3$ travel one hour, for $2+3=5$. From village $2$, the resident of $1$ travels one hour, the two residents of $2$ travel zero, and the three residents of $3$ travel two hours, for $1+6=7$. From village $3$, the total is $1+4=5$.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

Using the number of vertices instead of the total population. The reroot change is proportional to the **weight** on the moving side. With `n` in place of `total` and `sz` in place of `sub`, the code silently computes the unweighted answer, which can be very different when populations are uneven.

The second trap is overflow. If $p_i = 10^{9}$ and $n = 2 \cdot 10^{5}$, the total weighted distance can reach about $10^{9} \cdot 2 \cdot 10^{10} = 2 \cdot 10^{19}$, which exceeds a signed 64-bit integer. In practice, contest constraints usually keep the answer within `long long`; if not, the problem must specify a modulus or a wider type. Check the constraints before assuming 64-bit is enough.

</details>

---

## 10. Rerooting a maximum-subtree DP

The previous examples had reroot formulas that could be written in closed form. Not every DP is so forgiving. Consider the maximum total weight of a connected subgraph that contains a given vertex $u$. This is a classic **maximum connected subtree** problem.

For a fixed root, define

$$down[u] = w_u + \sum_{\text{child } v} \max(0, down[v]).$$

A child subtree is included only if it improves the total. The answer for the root is `down[root]`, but for another vertex $u$, the “parent side” is not a simple complement: it is the best connected piece coming from above.

Define an **up** value:

$$up[v] = w_u + \max(0, up[u]) + \sum_{\text{child } x \ne v} \max(0, down[x]).$$

This is the best connected subtree containing $u$ when the branch through $v$ is excluded. Then the answer for $v$ is

$$ans[v] = w_v + \max(0, up[v]) + \sum_{\text{child } x} \max(0, down[x]).$$

The sum over children is the same for every child except for the exclusion. Precompute the total gain at $u$:

$$gain[u] = \max(0, up[u]) + \sum_{\text{child } x} \max(0, down[x]).$$

Then

$$up[v] = w_u + gain[u] - \max(0, down[v]),$$
$$ans[u] = w_u + gain[u].$$

The subtraction removes $v$'s contribution before passing the message upward. This is the reroot pattern in its general form: compute a total, subtract the excluded branch, and add the vertex's own weight.

---

## 11. Solved Problem 5 — The Best Connected District

> **Statement.** A province has $n$ towns connected by $n-1$ roads, forming a tree. Each town has an economic value, which may be negative. The governor wants to choose a connected set of towns containing a given town $u$ and maximise the sum of economic values in the set. The set must contain $u$ and may contain only $u$. For every town $u$, report the maximum possible sum.
>
> The first line contains $n$. The second line contains $n$ integers, the value of each town. Each of the next $n-1$ lines contains two towns joined by a road. Here $1 \le n \le 2 \cdot 10^{5}$ and $-10^{9} \le value_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Root the tree at town $1$. A postorder pass computes `down[u]`, the best connected sum inside $u$'s subtree that contains $u$: start with the town's value and add each child's `down` only if it is positive. A preorder pass computes `up[u]`, the best connected sum from the parent side, by taking the parent's value plus the parent's total gain minus the contribution of the branch containing $u$. The answer for $u$ is its value plus the positive gains from all directions.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    vector<long long> w(n + 1);
    for (int i = 1; i <= n; ++i) scanf("%lld", &w[i]);
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; ++i) {
        int u, v;
        scanf("%d %d", &u, &v);
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    vector<int> parent(n + 1, 0), order;
    vector<int> stack;
    parent[1] = -1;
    stack.push_back(1);
    while (!stack.empty()) {
        int u = stack.back();
        stack.pop_back();
        order.push_back(u);
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            parent[v] = u;
            stack.push_back(v);
        }
    }

    vector<long long> down(n + 1, 0);
    for (int i = (int)order.size() - 1; i >= 0; --i) {
        int u = order[i];
        down[u] = w[u];
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            if (down[v] > 0) down[u] += down[v];
        }
    }

    vector<long long> up(n + 1, 0), ans(n + 1, 0);
    for (int u : order) {
        long long gain = (u == 1 ? 0 : max(0LL, up[u]));
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            gain += max(0LL, down[v]);
        }
        ans[u] = w[u] + gain;
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            up[v] = w[u] + gain - max(0LL, down[v]);
        }
    }

    for (int u = 1; u <= n; ++u)
        printf("%lld%c", ans[u], u == n ? '\n' : ' ');
    return 0;
}
```

**Input**

```text
3
5 -2 4
1 2
1 3
```

**Output**

```text
9 7 9
```

For town $1$, the branch through $2$ has value $-2$, so it is excluded; the branch through $3$ has value $4$ and is included. The best sum is $5+4=9$, using $\{1,3\}$. For town $2$, the town itself is mandatory and contributes $-2$; the positive branch through $1$ brings $5+4=9$, so the best set is $\{2,1,3\}$ with sum $7$. For town $3$, the best set is $\{3,1\}$ with sum $9$. The answers are $9,7,9$.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

Subtracting `down[v]` instead of `max(0, down[v])`. If the branch through $v$ is negative, it was never added to `gain`, so subtracting it would incorrectly increase the parent-side value. The contribution to remove is exactly the contribution that was added: the positive part.

The second trap is assuming the parent side is a simple sum. It is a **connected** subtree containing the parent, so it must include the path from the parent upward. The `up` value captures that constraint; the complement of a subtree does not.

</details>

---

## 12. Complexity and implementation notes

| Task | Down pass | Up pass | Total |
|---|---|---|---|
| Largest component after removal | subtree sizes | none | $O(n)$ |
| Sum of distances | sizes + distance sums | reroot formula | $O(n)$ |
| Eccentricity | two depths | best sibling + up | $O(n)$ |
| Weighted distance sum | weights + distance sums | reroot formula | $O(n)$ |
| Maximum connected subtree | best downward sum | total gain minus branch | $O(n)$ |

All of these use $O(n)$ memory. The up pass is always a preorder traversal: a parent's up value must be ready before its children are processed.

When the tree is a chain, an explicit stack is essential. When the tree is a star, the root has $n-1$ children, so any per-child work must be $O(1)$; the `bestChild` trick and the `gain` subtraction are designed for exactly that.

---

## 13. Unsolved problems

Five problems: two distance reroots, one eccentricity variant, one weighted variant, and one that reroots a different DP.

### 13.1 The Emergency Center

> A region has $n$ towns connected by $n-1$ roads, forming a tree. Every road takes one hour. The emergency service wants to place a centre in a town that minimises the **maximum** travel time to any town. Report the minimum possible maximum travel time and the smallest-numbered town that achieves it. Here $1 \le n \le 2 \cdot 10^{5}$.

### 13.2 The Two-Way Delivery

> A courier company has $n$ depots connected by $n-1$ roads, forming a tree. Each road takes one hour. The company wants to know, for every depot, the sum of travel times to all other depots, excluding the depot itself. Report all $n$ sums. Here $1 \le n \le 2 \cdot 10^{5}$.

### 13.3 The Border Patrol

> A country has $n$ cities connected by $n-1$ roads, forming a tree. A patrol unit at a city can reach any city within distance $k$. For every city, find the number of cities within distance $k$, including the city itself. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le k \le n$.

### 13.4 The Weighted Library

> A city has $n$ neighbourhoods connected by $n-1$ streets, forming a tree. Neighbourhood $i$ has $p_i$ residents. A library will be built in one neighbourhood. Residents travel one hour per street. For every neighbourhood, report the total travel time of all residents to a library there. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le p_i \le 10^{9}$.

### 13.5 The Maximum Influence

> A network has $n$ servers connected by $n-1$ links, forming a tree. Server $i$ has an influence value $a_i$, which may be negative. For every server $u$, find the maximum total influence of a connected set of servers that contains $u$. Here $1 \le n \le 2 \cdot 10^{5}$ and $-10^{9} \le a_i \le 10^{9}$.

Problem 13.1 is eccentricity plus a tie-break. Problem 13.2 is the unweighted distance sum with the zero distance removed. Problem 13.3 is harder: the answer is not a simple reroot because the radius $k$ cuts off the sum; it needs a different technique such as centroid decomposition or offline depth counting. Problem 13.4 is the weighted distance sum. Problem 13.5 is the maximum connected subtree from §10.

---

## Key Takeaways

1. Rerooting computes an answer for every root in $O(n)$ by moving the root across one edge at a time.
2. Moving the root from $u$ to $v$ makes the $v$-side closer by one and the other side farther by one.
3. The distance-sum reroot formula is `ans[v] = ans[u] + n - 2 * sz[v]`.
4. For weighted vertices, replace `n` by the total weight and `sz` by the subtree weight.
5. Eccentricity needs the two best downward branches and one upward branch.
6. The `bestChild` array lets you exclude the child that produced the best downward value in $O(1)$.
7. For a general DP, compute a total gain at the parent, subtract the excluded child's contribution, and add the parent's own value.
8. Always subtract the same quantity that was added: `max(0, down[v])`, not `down[v]`.
9. Use `long long` for distance sums and weighted sums.
10. The up pass is a preorder; the down pass is a postorder.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| leaf has component size $0$ | parent side ignored | add `n - sz[u]` for non-root |
| distance sum too small | missing `+ sz[v]` in down DP | every subtree vertex is one edge farther |
| reroot answer drifts | wrong sign in formula | `+ n - 2 * sz[v]` |
| eccentricity too small | up value ignored | `max(down1[u], up[u])` |
| eccentricity uses child twice | best child not excluded | use `down2[u]` when `bestChild[u] == v` |
| weighted answer equals unweighted | `n` used instead of total weight | use total population |
| overflow | 32-bit distance sums | `long long` |
| maximum subtree subtracts a negative | `down[v]` instead of `max(0, down[v])` | subtract only the added part |
| up pass uses child before parent | wrong traversal order | process preorder |
| parent sentinel collides | `parent[1] = 0` with vertex $0$ | use `-1` |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Fragile Hub | largest component after removing each vertex | §3 |
| 2 | The Postal Hub | sum of distances from every vertex | §5 |
| 3 | The Watchtower | eccentricity of every vertex | §7 |
| 4 | The Relief Route | weighted sum of distances | §9 |
| 5 | The Best Connected District | maximum connected subtree containing each vertex | §11 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Emergency Center | $n \le 2 \cdot 10^{5}$ | eccentricity plus smallest-index tie-break |
| 2 | The Two-Way Delivery | $n \le 2 \cdot 10^{5}$ | distance sum excluding self |
| 3 | The Border Patrol | $n \le 2 \cdot 10^{5}$ | count nodes within distance $k$ |
| 4 | The Weighted Library | $n \le 2 \cdot 10^{5}$ | weighted distance reroot |
| 5 | The Maximum Influence | $n \le 2 \cdot 10^{5}$ | reroot a maximum connected-subtree DP |

---

## Next Up

Topic 03 changes the representation of the tree. Instead of storing parent and child pointers, we flatten the tree into an array using an **Euler tour**. Every subtree becomes a contiguous interval, so subtree queries become range queries. A Fenwick tree or segment tree can then support updates and sums in logarithmic time. The Euler tour is the bridge between tree problems and array problems.
