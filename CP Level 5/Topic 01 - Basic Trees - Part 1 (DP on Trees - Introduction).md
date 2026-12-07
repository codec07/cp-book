# Topic 01 — Basic Trees Part 1: DP on Trees

A tree is the simplest graph that still has structure. It has no cycles, so every pair of vertices is joined by exactly one simple path. That single fact changes the way we think about algorithms. There is no need to worry about revisiting a vertex through a different route, no need for a priority queue to escape a cycle, and no need for a general shortest-path algorithm. A tree already tells us how its pieces fit together.

The price of that simplicity is that a tree can be enormous. A chain of $2 \cdot 10^{5}$ vertices is a perfectly valid tree. So is a star with one centre and $2 \cdot 10^{5}-1$ leaves. Any algorithm that stores a table of all pairs, or that walks the whole tree once per vertex, is too slow. We need to compute local information once and combine it upward.

That is the subject of this topic: **dynamic programming on a rooted tree**. We choose a root, turn every undirected edge into a parent–child relation, process vertices from the leaves toward the root, and store one or two values per vertex. The same skeleton solves subtree sums, independent sets, vertex covers, diameters, and edge-cut problems. Once you recognise the skeleton, most tree DP problems become a question of deciding what each vertex must remember about its children.

> **Prerequisites:** adjacency lists, depth-first search, recursion, and the idea of a DP state.
>
> **You will be able to:** root a tree without recursion, compute subtree information in one pass, write tree DP with two states, find a tree diameter, solve minimum vertex cover on a tree, and reason about cutting edges.

---

## 1. Rooting a tree without fighting the stack

A tree has no natural top. We invent one. Choose vertex $1$ as the root. For every other vertex, the neighbour on the unique path to the root is its **parent**; all remaining neighbours are its **children**. This turns the tree into a directed structure:

- every vertex except the root has exactly one parent;
- every vertex may have any number of children;
- following parent pointers always reaches the root;
- the subtree of $u$ is the set of vertices whose path to the root passes through $u$.

The subtree of $u$ includes $u$ itself. In the picture below, rooting at $1$ makes $2$ and $3$ children of $1$, while $4$ and $5$ are children of $2$.

```text
        1
       / \
      2   3
     / \
    4   5
```

A recursive DFS is the usual way to build this orientation. It is also a trap. A chain of $2 \cdot 10^{5}$ vertices produces recursion depth $2 \cdot 10^{5}$, which can overflow the call stack before the program prints anything. Competitive programming judges do not guarantee a generous stack. We will use an explicit stack instead.

The following routine computes `parent`, `depth`, and a preorder `order`:

```cpp
vector<int> parent(n + 1, 0), depth(n + 1, 0), order;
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
        depth[v] = depth[u] + 1;
        stack.push_back(v);
    }
}
```

Because the graph is a tree, the only already-visited neighbour of $u$ is its parent. There is no need for a separate `visited` array. The `order` is a preorder: every vertex appears before its children. Reversing it gives a postorder: every child appears before its parent.

That reverse order is the engine of tree DP. We process vertices from the end of `order` to the beginning. When a vertex is processed, all of its children have already been processed, so their DP values are ready to be merged.

```cpp
for (int i = (int)order.size() - 1; i >= 0; --i) {
    int u = order[i];
    // merge children into u
}
```

---

## 2. The subtree DP skeleton

Most tree DP problems fit the same three-step pattern.

1. **Choose a state.** What does the parent need to know about this subtree? Usually one or two numbers: its size, its best value under a condition, or both.
2. **Merge children.** For each child $v$, combine the child's state into the parent's state. The combination is often a sum, a maximum, or a minimum.
3. **Answer at the root.** After the reverse pass, the root contains the answer for the whole tree.

The first example is deliberately small: compute the size and depth of every subtree.

**State.** `sz[u]` is the number of vertices in the subtree of $u$. `depth[u]` is the number of edges from the root to $u$.

**Merge.** Start with `sz[u] = 1` for the vertex itself. For every child $v$, add `sz[v]`.

**Answer.** The root's size is $n$; the depth array is already the answer for the second part.

```cpp
vector<int> sz(n + 1, 1);
for (int i = (int)order.size() - 1; i >= 0; --i) {
    int u = order[i];
    for (int v : adj[u]) {
        if (v == parent[u]) continue;
        sz[u] += sz[v];
    }
}
```

The total work is $O(n)$: each edge is inspected once from the parent side. The memory is $O(n)$ for the adjacency list and the arrays.

---

## 3. Solved Problem 1 — The Census

> **Statement.** A remote island has $n$ settlements connected by $n-1$ two-way trails. The trail network is connected and has no cycles. The governor's office is in settlement $1$, and it wants a census table. For every settlement, report how many settlements lie in its district, where the district of a settlement consists of the settlement itself and every settlement reachable from it without passing through the settlement's parent on the unique route to the office. Also report how many trails lie on the route from the office to the settlement.
>
> The first line contains $n$. Each of the next $n-1$ lines contains two settlements joined by a trail. Here $1 \le n \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

The office is the root. The district of a settlement is exactly its rooted subtree. A single postorder pass computes every district size: a vertex starts with itself and adds the sizes of its children. The depth of a vertex is the number of trails from the office, which is one more than the depth of its parent. Both values are available in one traversal.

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

    vector<int> parent(n + 1, 0), depth(n + 1, 0), order;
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
            depth[v] = depth[u] + 1;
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

    for (int u = 1; u <= n; ++u)
        printf("%d %d %d\n", u, sz[u], depth[u]);
    return 0;
}
```

**Input**

```text
7
1 2
1 3
2 4
2 5
3 6
6 7
```

**Output**

```text
1 7 0
2 3 1
3 3 1
4 1 2
5 1 2
6 2 2
7 1 3
```

Settlement $1$ owns the whole island. Settlement $2$ owns $\{2,4,5\}$, while settlement $3$ owns $\{3,6,7\}$. Settlement $4$ is a leaf, so its district has size $1$. The depths are the trail distances from the office: $4$ is two trails away through $2$, and $7$ is three trails away through $3$ and $6$.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

Using recursion and assuming the judge has a large stack. A chain of $2 \cdot 10^{5}$ vertices is enough to crash a typical recursive DFS. The iterative preorder above avoids the problem and also gives the reverse order needed for the DP.

The second trap is adding the parent into the subtree. The parent is not a child. The check `if (v == parent[u]) continue;` is not optional. Without it, every edge is counted twice and the sizes explode.

</details>

---

## 4. Two states are often enough

Many tree problems ask for a choice at each vertex. A vertex can be selected or not selected, painted black or white, opened or closed. The choice at a vertex usually constrains its children, so the DP state must remember the choice.

The classic example is the **maximum weight independent set** on a tree. We are given a weight for every vertex and must choose a set of vertices with no edge between two chosen vertices, maximising the total weight.

Define two values for each vertex $u$:

- `dp0[u]`: the best total weight in the subtree of $u$ when $u$ is **not** chosen.
- `dp1[u]`: the best total weight in the subtree of $u$ when $u$ **is** chosen.

If $u$ is not chosen, each child may be chosen or not, so the child contributes $\max(dp0[v], dp1[v])$. If $u$ is chosen, no child may be chosen, so each child contributes $dp0[v]$ and $u$ contributes its own weight.

```cpp
dp0[u] = 0;
dp1[u] = weight[u];
for (int v : children[u]) {
    dp0[u] += max(dp0[v], dp1[v]);
    dp1[u] += dp0[v];
}
```

The answer is $\max(dp0[root], dp1[root])$. The transition is a sum of independent child choices, which is why the DP is correct: once the state of $u$ is fixed, the subtrees of different children do not interact.

This pattern generalises. For minimum vertex cover, the states are “$u$ is in the cover” and “$u$ is not in the cover”, and the transition uses a minimum instead of a maximum. For colouring with two colours, the states are the two colours. For a tree with a budget, the state may be the budget itself. The tree only decides how states are combined; the DP decides what the states mean.

---

## 5. Solved Problem 2 — The Festival Banner

> **Statement.** A mountain village is preparing for a festival. The village has $n$ houses connected by $n-1$ lanes, forming a tree. Each house has a decorative value. The organisers want to hang banners on a set of houses. Two houses joined by a lane cannot both receive a banner, because the lane is too narrow for two crews to work at once. Find the maximum possible total decorative value of the chosen houses.
>
> The first line contains $n$. The second line contains $n$ integers, the value of each house. Each of the next $n-1$ lines contains two houses joined by a lane. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le value_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

This is a maximum weight independent set on a tree. Root the tree at house $1$. For each house, keep two values: the best total when the house is not chosen, and the best total when it is chosen. The first state allows each child to be chosen or not; the second forbids every child. A postorder pass computes both values for every house, and the answer is the better state at the root.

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

    vector<long long> dp0(n + 1, 0), dp1(n + 1, 0);
    for (int i = (int)order.size() - 1; i >= 0; --i) {
        int u = order[i];
        dp1[u] = w[u];
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            dp0[u] += max(dp0[v], dp1[v]);
            dp1[u] += dp0[v];
        }
    }
    printf("%lld\n", max(dp0[1], dp1[1]));
    return 0;
}
```

**Input**

```text
6
3 2 5 4 1 6
1 2
1 3
2 4
2 5
3 6
```

**Output**

```text
14
```

One optimal set is $\{1,4,5,6\}$ with total $3+4+1+6=14$. Choosing house $1$ forces houses $2$ and $3$ out, but their children are still free: house $4$ and $5$ can both be chosen under the excluded $2$, and house $6$ can be chosen under the excluded $3$. The DP captures exactly this distinction: `dp1[1]` adds `dp0[2]` and `dp0[3]`, and those states already contain the best choices among the grandchildren.

The set $\{2,3,4\}$ has total $2+5+4=11$, which is smaller. The apparent conflict at house $1$ is resolved by leaving $1$ out and taking both branches below it.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

The most common mistake is to think that choosing $u$ forces the entire subtrees of its children to be empty. It only forces the children themselves out. The grandchildren are still free. In the transition, that is why `dp1[u]` adds `dp0[v]` rather than $0$: `dp0[v]` already contains the best choices among $v$'s descendants.

The second trap is using `int`. A path of $2 \cdot 10^{5}$ vertices with weights up to $10^{9}$ can sum to $2 \cdot 10^{14}$, which overflows a 32-bit integer. Use `long long`.

</details>

---

## 6. The diameter of a tree

The **diameter** of a tree is the number of edges on its longest simple path. It is not necessarily through the root, and it is not necessarily between two leaves that are deepest from the root. A tree can have two long branches that meet far below the root.

There are two standard algorithms.

**Two BFS/DFS passes.** Pick any vertex $a$. Find a farthest vertex $x$ from $a$. Then find a farthest vertex $y$ from $x$. The path $x \to y$ is a diameter. The proof uses the fact that a farthest vertex from any starting point is an endpoint of some diameter. This method is simple and works for unweighted trees; for weighted trees, replace BFS with Dijkstra or a DFS that accumulates distances.

**Tree DP.** For each vertex $u$, compute the two largest downward depths among its children. The longest path whose highest vertex is $u$ has length `best1[u] + best2[u]`. The maximum of that quantity over all $u$ is the diameter. This method is more flexible because it can be combined with other DP states.

The DP version:

```cpp
vector<int> down1(n + 1, 0), down2(n + 1, 0);
int diameter = 0;
for (int i = n - 1; i >= 0; --i) {
    int u = order[i];
    for (int v : children[u]) {
        int cand = down1[v] + 1;
        if (cand > down1[u]) {
            down2[u] = down1[u];
            down1[u] = cand;
        } else if (cand > down2[u]) {
            down2[u] = cand;
        }
    }
    diameter = max(diameter, down1[u] + down2[u]);
}
```

The two values `down1` and `down2` are the longest and second-longest distances from $u$ to a leaf in its subtree. They must come from different children; the update order guarantees that, because a new candidate replaces `down1` and pushes the old `down1` into `down2`.

---

## 7. Solved Problem 3 — The Longest Corridor

> **Statement.** An underground facility has $n$ chambers connected by $n-1$ tunnels. The tunnels form a tree. Security wants to place two guards at chambers so that the number of tunnels on the unique route between them is as large as possible. The guards may be placed at the same chamber, in which case the route has length zero. Find the maximum number of tunnels on such a route.
>
> The first line contains $n$. Each of the next $n-1$ lines contains two chambers joined by a tunnel. Here $1 \le n \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Root the tree anywhere. For each chamber, compute the two largest downward depths to leaves in its subtree. A longest path that passes through the chamber uses two different child branches, so its length is the sum of those two depths. Taking the maximum over all chambers gives the diameter. The DP also handles the case where the best path does not pass through the root.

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

    vector<int> down1(n + 1, 0), down2(n + 1, 0);
    int diameter = 0;
    for (int i = (int)order.size() - 1; i >= 0; --i) {
        int u = order[i];
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            int cand = down1[v] + 1;
            if (cand > down1[u]) {
                down2[u] = down1[u];
                down1[u] = cand;
            } else if (cand > down2[u]) {
                down2[u] = cand;
            }
        }
        diameter = max(diameter, down1[u] + down2[u]);
    }
    printf("%d\n", diameter);
    return 0;
}
```

**Input**

```text
8
1 2
2 3
3 4
2 5
5 6
6 7
6 8
```

**Output**

```text
5
```

The longest route is $4 \to 3 \to 2 \to 5 \to 6 \to 7$, which uses five tunnels. The route from $4$ to $8$ also uses five. The root $1$ is not on either longest route, which is why a DP that only looks at root-to-leaf paths would fail.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

Taking the maximum child depth and calling it the diameter. The diameter is a path between two leaves, not a path from the root to a leaf. You need the sum of the two best downward branches. The second trap is using the same child twice: a path cannot leave a vertex through one child and return through the same child. The two-value update keeps the branches distinct.

</details>

---

## 8. Minimum vertex cover

A **vertex cover** of a graph is a set of vertices such that every edge has at least one endpoint in the set. On a general graph, minimum vertex cover is NP-hard. On a tree, it is a two-state DP.

For each vertex $u$:

- `cover0[u]`: minimum cover size in the subtree of $u$ when $u$ is **not** in the cover.
- `cover1[u]`: minimum cover size in the subtree of $u$ when $u$ **is** in the cover.

If $u$ is not in the cover, every child must be in the cover, because the edge $u$–$v$ needs an endpoint. If $u$ is in the cover, each child may be in or out, so each child contributes the better of its two states.

```cpp
cover0[u] = 0;
cover1[u] = 1;
for (int v : children[u]) {
    cover0[u] += cover1[v];
    cover1[u] += min(cover0[v], cover1[v]);
}
```

The answer is $\min(cover0[root], cover1[root])$.

The same DP with “selected” meaning “in the independent set” gives the independent-set DP from §4. The two problems are duals on a tree, and the transitions are mirror images.

---

## 9. Solved Problem 4 — The Royal Guard

> **Statement.** A palace has $n$ halls connected by $n-1$ corridors, forming a tree. Every corridor must be watched by at least one guard standing in one of the two halls it connects. A guard can watch every corridor incident to the hall where they stand. Find the minimum number of guards needed.
>
> The first line contains $n$. Each of the next $n-1$ lines contains two halls joined by a corridor. Here $1 \le n \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

This is minimum vertex cover on a tree. Root the palace at hall $1$. For each hall, store the minimum number of guards in its subtree when the hall has a guard and when it does not. If the hall has no guard, every child must have one; if it has a guard, each child can choose its better state. A postorder pass evaluates both states.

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

    vector<int> cover0(n + 1, 0), cover1(n + 1, 0);
    for (int i = (int)order.size() - 1; i >= 0; --i) {
        int u = order[i];
        cover1[u] = 1;
        for (int v : adj[u]) {
            if (v == parent[u]) continue;
            cover0[u] += cover1[v];
            cover1[u] += min(cover0[v], cover1[v]);
        }
    }
    printf("%d\n", min(cover0[1], cover1[1]));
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
2
```

Placing guards at halls $1$ and $2$ covers every corridor: $1$ covers $1$–$2$ and $1$–$3$, while $2$ covers $2$–$4$ and $2$–$5$. One guard is not enough because the three edges incident to $1$ and $2$ cannot all share a single endpoint.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

Using the independent-set transition by accident. If $u$ is not in the cover, its children are forced into the cover; if $u$ is in the cover, its children are free. Swapping the two lines produces a plausible-looking number that is wrong on the first branching tree.

The second trap is forgetting the guard at $u$ itself. `cover1[u]` must start at $1$, not $0$.

</details>

---

## 10. Cutting an edge

Removing one edge from a tree splits it into two components. If the edge connects a parent $u$ to a child $v$, the component on $v$'s side has exactly `sz[v]` vertices; the other side has $n - sz[v]$. This is the reason subtree sizes are so useful.

Many problems ask for the edge whose removal creates the most balanced split, or for the number of edges whose removal creates a component of a given size. All of them reduce to computing subtree sizes once and scanning the non-root vertices.

```cpp
int best = n;
for (int v = 2; v <= n; ++v)
    best = min(best, abs(n - 2 * sz[v]));
```

The expression $|n - 2sz[v]|$ is the absolute difference between the two component sizes. It is zero when the edge splits the tree perfectly in half.

---

## 11. Solved Problem 5 — The Orchard Split

> **Statement.** An orchard has $n$ trees connected by $n-1$ irrigation channels, forming a tree. The owner wants to close exactly one channel for maintenance, splitting the orchard into two parts. To minimise disruption, the absolute difference between the numbers of trees in the two parts should be as small as possible. Find the minimum possible difference.
>
> The first line contains $n$. Each of the next $n-1$ lines contains two trees joined by a channel. Here $2 \le n \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Root the orchard at tree $1$ and compute every subtree size. Closing the channel from a parent to a child $v$ leaves `sz[v]` trees on one side and `n - sz[v]` on the other. The difference is the absolute value of `n - 2 * sz[v]`. Scanning every non-root vertex gives the best split.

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

    int best = n;
    for (int v = 2; v <= n; ++v)
        best = min(best, abs(n - 2 * sz[v]));
    printf("%d\n", best);
    return 0;
}
```

**Input**

```text
5
1 2
2 3
3 4
4 5
```

**Output**

```text
1
```

The chain has five trees. Closing the channel between $2$ and $3$ leaves components of sizes $2$ and $3$, for a difference of $1$. Closing the channel between $3$ and $4$ also gives $3$ and $2$. No channel can split five trees evenly, so the minimum difference is $1$.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

Scanning only the root's children. Every non-root vertex corresponds to exactly one edge to its parent, so every edge is represented by exactly one non-root vertex. Starting the loop at $2$ is a convenient way to skip the root, whose `sz[1] = n` would produce a meaningless difference of $n$.

The second trap is using `n - sz[v]` as the size of the child side. It is the size of the parent side. The difference is symmetric, so the absolute value hides the mistake, but any later computation that needs the two sides separately will be wrong.

</details>

---

## 12. Complexity and practical limits

| Task | Time | Memory | What is stored |
|---|---|---|---|
| Rooting and order | $O(n)$ | $O(n)$ | parent, depth, preorder |
| Subtree sizes | $O(n)$ | $O(n)$ | size |
| Independent set | $O(n)$ | $O(n)$ | two DP values |
| Diameter | $O(n)$ | $O(n)$ | two downward depths |
| Vertex cover | $O(n)$ | $O(n)$ | two cover values |
| Edge split | $O(n)$ | $O(n)$ | subtree sizes |

Under a two-second limit, $2 \cdot 10^{5}$ vertices and edges are comfortable for all of these. The adjacency list uses about $2n$ integers; the DP arrays add a few more. Avoid `vector<vector<int>>` with a large initial capacity per vertex if memory is tight, but for $2 \cdot 10^{5}$ it is usually fine.

The real danger is recursion depth, not memory. Use an explicit stack for long chains. If you prefer recursion for readability, at least know that a chain test can kill the program.

---

## 13. Unsolved problems

Five problems: two subtree DPs, one diameter variant, one cover variant, and one that asks you to reason about cuts.

### 13.1 The Scholarship Distribution

> A university has $n$ departments connected by $n-1$ collaboration channels, forming a tree. Each department has a number of students. A scholarship committee wants to choose a connected set of departments containing department $1$ and distribute scholarships to every student in those departments. The set may not be empty. Find the maximum number of students that can be covered. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le students_i \le 10^{9}$.

### 13.2 The Forest Fire

> A forest has $n$ clearings connected by $n-1$ trails, forming a tree. A fire starts at clearing $1$ and spreads one trail per minute. A clearing is considered saved if it is at distance at least $d$ from clearing $1$. Find the number of saved clearings. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le d \le n$.

### 13.3 The Twin Towers

> A kingdom has $n$ cities connected by $n-1$ roads, forming a tree. The king wants to build two watchtowers at distinct cities. A city is covered if it lies on the unique route between the two towers. Find the maximum number of cities that can be covered. Here $2 \le n \le 2 \cdot 10^{5}$.

### 13.4 The Minimum Patrol

> A city has $n$ junctions connected by $n-1$ streets, forming a tree. A patrol unit placed at a junction can monitor every street incident to that junction. Find the minimum number of units needed so that every street is monitored. Here $1 \le n \le 2 \cdot 10^{5}$.

### 13.5 The Balanced Province

> A country has $n$ cities connected by $n-1$ highways, forming a tree. The government wants to remove exactly one highway so that the largest resulting component is as small as possible. Report the minimum possible size of the largest component. Here $2 \le n \le 2 \cdot 10^{5}$.

Problem 13.1 is a maximum connected-subtree sum; negative values may be excluded, but the root must stay. Problem 13.2 is a depth-counting problem, not a DP over choices. Problem 13.3 is a diameter in disguise. Problem 13.4 is vertex cover again, and 13.5 asks you to minimise a maximum over edge cuts.

---

## Key Takeaways

1. A tree has no cycles, so rooting it turns every edge into a parent–child relation and makes subtree DP possible.
2. Use an explicit stack for long chains; recursive DFS can overflow at $2 \cdot 10^{5}$ vertices.
3. A preorder lets you process children before parents by iterating in reverse.
4. The subtree DP skeleton is: choose a state, merge children, read the answer at the root.
5. Two-state DP handles choices: selected/not selected, covered/not covered, coloured/not coloured.
6. Maximum independent set and minimum vertex cover on a tree use mirror transitions.
7. Tree diameter is the sum of the two best downward branches, not the best single branch.
8. Removing an edge splits a tree into `sz[v]` and `n - sz[v]` vertices.
9. Use `long long` for sums of weights; $2 \cdot 10^{5} \cdot 10^{9}$ exceeds 32 bits.
10. The tree structure is the algorithm. Once the parent and order are known, most transitions are local.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| program crashes on a chain | recursive DFS stack overflow | use an explicit stack |
| subtree sizes are too large | parent counted as a child | skip `parent[u]` |
| independent set misses leaves | choosing a vertex zeroes the whole subtree | use `dp0[child]`, not zero |
| answer overflows | 32-bit sum of large weights | use `long long` |
| diameter too small | only one downward branch used | keep two best branches |
| diameter uses one child twice | same child fills both branches | update `down1`/`down2` carefully |
| vertex cover too small | child not forced when parent is out | `cover0 += cover1[child]` |
| edge split scans root | root has no parent edge | loop from $2$ to $n$ |
| order is wrong | children processed after parent | reverse the preorder |
| `parent[1]` collides with a real vertex | sentinel `0` used | use `-1` or a separate check |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Census | subtree sizes and depths | §3 |
| 2 | The Festival Banner | maximum weight independent set | §5 |
| 3 | The Longest Corridor | tree diameter by DP | §7 |
| 4 | The Royal Guard | minimum vertex cover | §9 |
| 5 | The Orchard Split | edge cut balance | §11 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Scholarship Distribution | $n \le 2 \cdot 10^{5}$ | maximum connected subtree containing the root |
| 2 | The Forest Fire | $n \le 2 \cdot 10^{5}$ | count nodes by depth |
| 3 | The Twin Towers | $n \le 2 \cdot 10^{5}$ | diameter endpoints and path length |
| 4 | The Minimum Patrol | $n \le 2 \cdot 10^{5}$ | minimum vertex cover |
| 5 | The Balanced Province | $n \le 2 \cdot 10^{5}$ | minimise the largest component after one cut |

---

## Next Up

Topic 02 asks a harder question: what happens if the root can be **any** vertex? Recomputing the whole DP for every root costs $O(n^2)$. The rerooting technique computes the answer for the first root, then moves the root across one edge at a time, updating only the two endpoints. It turns an $O(n^2)$ algorithm into $O(n)$ and is the standard tool for “solve for all roots” problems.
