# Topic 07 — Dynamic Programming Part 4: Longest Increasing Subsequence

The longest increasing subsequence is the most quoted algorithm in competitive programming, and also the most misquoted. Almost everyone can write the $O(n^{2})$ DP from memory. Far fewer can explain why the $O(n \log n)$ version is correct, why the array it maintains is not itself the answer, or why "longest non-decreasing" is a different algorithm with the same shape.

This topic fixes all three. It also makes the connection that turns LIS from a party trick into a tool: increasing subsequences are *chains in a partial order*, and the length of the longest chain decides how many chains you need to cover everything. That is Dilworth's theorem, and it is the reason a problem about scheduling parcels and a problem about a sequence of numbers have the same answer.

> **Prerequisites:** Topic 04 (states and transitions), Topic 06 (the habit of choosing a state that makes transitions local), Chapter 2's binary search topic.
>
> **You will be able to:** write the $O(n^{2})$ DP and justify its state; write the $O(n \log n)$ patience version and explain `tails`; choose `lower_bound` or `upper_bound` by reading whether ties are allowed; reconstruct an actual subsequence; and recognise chain-cover problems as LIS in disguise.

---

## 1. The question LIS answers

Given a sequence $a_1, \dots, a_n$, a **subsequence** is any selection of indices $i_1 < i_2 < \dots < i_k$; nothing about the values is required except that the selection order is the original order. The **longest increasing subsequence (LIS)** is the largest $k$ such that

$$a_{i_1} < a_{i_2} < \dots < a_{i_k}, \qquad i_1 < i_2 < \dots < i_k .$$

Two details decide half of the problems you will meet:

- **Subsequence, not substring.** The chosen indices need not be consecutive. If they must be, the problem is "longest increasing *run*" and the answer comes from a single scan.
- **Increasing, not non-decreasing.** With distinct values the two agree; with duplicates they do not, and the difference is exactly which binary search you call.

The naive state is the reason LIS is a DP problem at all. If you try $dp[i] = $ "best answer using the first $i$ elements", you cannot extend: knowing the best length so far tells you nothing about which value the best subsequence ended on, and that value is what constrains the next choice. The state must include the endpoint.

---

## 2. The $O(n^{2})$ DP: states defined by "ends here"

Define

$$dp[i] = \text{length of the longest increasing subsequence that ends exactly at position } i .$$

Then

$$dp[i] = 1 + \max\{\, dp[j] \;:\; j < i \text{ and } a_j < a_i \,\},$$

with the maximum over an empty set read as $0$, so $dp[i] \ge 1$. The answer is $\max_i dp[i]$.

Why this state works: any increasing subsequence ending at $i$ has a previous element $j$ that is smaller and earlier, and dropping $i$ leaves an optimal subsequence ending at $j$ - the same exchange argument as every other DP. Making the state "ends exactly here" removes the ambiguity that made the naive state fail.

The cost is $\Theta(n^{2})$, which is fine to about $n = 5000$ and hopeless beyond that.

```cpp
vector<int> dp(n, 1), parent(n, -1);
for (int i = 0; i < n; ++i)
    for (int j = 0; j < i; ++j)
        if (a[j] < a[i] && dp[j] + 1 > dp[i]) {
            dp[i] = dp[j] + 1;
            parent[i] = j;          // remember the predecessor, for reconstruction
        }
```

The `parent` array costs nothing and is what §9 needs.

---

## 3. Solved Problem 1 — The Block Wall

> **Statement.** An engineer is stacking numbered blocks in the order they arrive. She must choose a subset of them, keeping the arrival order, so that each block's number is strictly larger than the one before it. What is the largest number of blocks she can keep? There are at most $5000$ blocks, and numbers fit in a 32-bit integer.

<details>
<summary>Solution</summary>

### Why this approach

The state must record the last block chosen, because that is the only fact that restricts the next choice. With "ends exactly at $i$", each state looks backwards at every earlier position, giving $\Theta(n^{2})$ transition work and $O(n)$ memory.

For $n = 5000$ that is $12.5$ million comparisons - comfortably inside a second.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;

    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    vector<int> dp(n, 1);
    int best = 0;

    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < i; ++j)
            if (a[j] < a[i]) dp[i] = max(dp[i], dp[j] + 1);
        best = max(best, dp[i]);
    }

    cout << best << '\n';
    return 0;
}
```

**Input**

```text
8
10 9 2 5 3 7 101 18
```

**Output**

```text
4
```

The subsequence $2, 3, 7, 101$ has length four; no longer one exists.

**Complexity.** $O(n^{2})$ time, $O(n)$ memory.

### The trap

Initialising `dp` to `0` instead of `1`. Then a position with no valid predecessor gets length $0$, and the answer for a strictly decreasing input becomes $0$ instead of $1$ - a bug that hides on every input with at least one increasing pair.

The second trap is the strictness of the comparison. `a[j] <= a[i]` silently turns this into the non-decreasing version, which gives a larger answer on any input with duplicates.

</details>

---

## 4. Strict, non-decreasing, and other orderings

Every variant is the same DP with a different comparison, and the corresponding fast version is the same patience algorithm with a different binary search:

| Variant | Comparison in the $O(n^{2})$ DP | Search in the patience version |
|---|---|---|
| Longest strictly increasing | `a[j] < a[i]` | `lower_bound` |
| Longest non-decreasing | `a[j] <= a[i]` | `upper_bound` |
| Longest strictly decreasing | `a[j] > a[i]` | negate values, then `lower_bound` |
| Longest non-increasing | `a[j] >= a[i]` | negate values, then `upper_bound` |

Negation works because $a_j > a_i \iff -a_j < -a_i$, and equality is preserved. That single line saves you from writing four versions of the fast algorithm.

There is one more variant worth naming: the **longest increasing subsequence of a permutation** is the same problem, and its length is also the number of piles that patience sorting produces - a fact that resurfaces in §6 and again in §10.

---

## 5. Solved Problem 2 — The Tolerant Parade

> **Statement.** A parade of marchers is given in order, each with a height. The organisers want the longest group that can be selected while keeping the original order and never requiring a marcher to be strictly taller than the one before - equal heights are allowed. How many marchers can be selected? There are at most $5000$ marchers.

<details>
<summary>Solution</summary>

### Why this approach

This is the non-decreasing variant, so the comparison becomes `a[j] <= a[i]`. Everything else is identical to §2; the DP table is the same size and the same shape.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;

    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    vector<int> dp(n, 1);
    int best = 0;

    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < i; ++j)
            if (a[j] <= a[i]) dp[i] = max(dp[i], dp[j] + 1);
        best = max(best, dp[i]);
    }

    cout << best << '\n';
    return 0;
}
```

**Input**

```text
8
1 3 2 2 3 3 4 1
```

**Output**

```text
6
```

Selecting $1, 2, 2, 3, 3, 4$ gives six; the strict version would only manage $1, 2, 3, 4$ and return four.

**Complexity.** $O(n^{2})$ time, $O(n)$ memory.

### The trap

The word "never strictly taller" is easy to read as "strictly shorter", which is the opposite problem. When a statement uses negation, rewrite the condition as a plain comparison before writing any code - here "each marcher at most as tall as the next" is `a[i] >= a[j]`, which is the same as `a[j] <= a[i]`.

</details>

---

## 6. Patience sorting: the `tails` array

Consider placing each element on a pile. Go left to right; place the current element on the **leftmost pile whose top element is at least as large** as it; if no pile qualifies, start a new pile on the right. The number of piles at the end equals the LIS length.

The proof has two halves, and both are short enough to keep in your head:

- **At most LIS piles.** A pile is non-increasing from bottom to top (each element placed on a pile is at most that pile's current top), so a pile cannot contain two members of an increasing subsequence. With $L$ piles and each pile contributing at most one element, the LIS has length at most $L$.
- **At least LIS piles.** When an element starts a new pile, every existing pile top is strictly smaller than it, and those tops themselves form an increasing subsequence (one representative per pile, in pile order). So a new pile at position $k+1$ witnesses an increasing subsequence of length $k+1$.

Only the pile *tops* matter for future decisions, so they are all you store - and they are kept sorted. Replacing a top is a binary search:

```cpp
vector<int> tails;
for (int i = 0; i < n; ++i) {
    auto it = lower_bound(tails.begin(), tails.end(), a[i]);   // strict LIS
    if (it == tails.end()) tails.push_back(a[i]);
    else *it = a[i];
}
cout << tails.size() << '\n';
```

Two facts about `tails` are worth stating precisely, because they explain most of the confusion around this algorithm:

- `tails[k]` is the **smallest possible tail value** of any increasing subsequence of length $k+1$ found so far. Smaller is always better, so overwriting is never harmful.
- `tails` is **not** an increasing subsequence of the input. It is a summary of which tails are achievable. On the input `3 1 2`, `tails` ends as `1 2` - which happens to be valid - but on `2 3 1` it also ends as `1 3`, and `1 3` is not a subsequence of `2 3 1`.

That second point is §8's problem.

`lower_bound` versus `upper_bound` is the entire difference between the strict and non-decreasing versions:

- `lower_bound(x)` finds the first top $\ge x$. Replacing it means "an element equal to a top may **not** extend that pile", which is the strict rule.
- `upper_bound(x)` finds the first top $> x$. Replacing it means equal elements are allowed to stack, which is the non-decreasing rule.

---

## 7. Solved Problem 3 — The Long Parade

> **Statement.** A scout records the arrival order of $n$ hikers by altitude. She wants the longest group she can pick out, in arrival order, with strictly rising altitudes. There are up to $200{,}000$ hikers, so anything quadratic will time out.

<details>
<summary>Solution</summary>

### Why this approach

$n^{2}$ at $200{,}000$ is $4 \times 10^{10}$ - two orders of magnitude too slow. The patience version runs in $O(n \log n)$: one binary search per element, plus an $O(1)$ append or overwrite.

`tails` stays sorted by construction, which is what allows `lower_bound`. The answer is its final length, not its contents.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;

    vector<int> tails;
    tails.reserve(n);

    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        auto it = lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }

    cout << tails.size() << '\n';
    return 0;
}
```

**Input**

```text
10
5 1 6 2 7 3 8 4 9 0
```

**Output**

```text
5
```

Two subsequences achieve five: $5, 6, 7, 8, 9$ and $1, 2, 3, 4, 9$.

**Complexity.** $O(n \log n)$ time, $O(n)$ memory.

### The trap

Printing `tails` instead of its size. On this sample `tails` ends as `0 1 2 3 4 9`, which is not a subsequence of the input at all - the array shrank in value as later, smaller elements replaced earlier tops. The length is the answer; the contents are a bookkeeping artifact.

The second trap is `upper_bound` here. With distinct values it gives the same length, so the bug survives every small test and only appears on duplicates, where it returns the non-decreasing answer.

</details>

---

## 8. Why `tails` is not the answer

Reconstruction needs to know *which indices* formed each candidate subsequence, and that information is exactly what `tails` throws away. Two facts make this concrete:

- When `tails[k]` is overwritten, the previous value is gone, and with it the subsequence that achieved it. The length remains correct because the new tail is at least as good for the future, but the route disappears.
- The positions that produce `tails` are not monotone in index. On `2 3 1`, the final `tails = 1 3` comes from positions $3$ and $2$ - in that order, which is impossible for a subsequence.

There are three honest ways to get an actual subsequence:

1. **$O(n^{2})$ DP with parents.** Store `parent[i]` when `dp[i]` is improved, then walk backwards from the best index. Simple, and the right answer whenever $n \le 5000$.
2. **$O(n \log n)$ with parents and positions.** Keep a parallel array of indices and a `parent` chain that records, for each element, the position that preceded it in its best chain. The subtlety: when element $i$ extends a chain of length $k$, its parent is the element currently occupying `tails[k-1]`'s slot *as an index*, not the value. This is correct but needs care.
3. **Segment tree / Fenwick over compressed values.** `dp[i] = 1 + max dp[j]` over values smaller than $a_i$; a Fenwick tree maintaining prefix maxima answers that in $O(\log n)$, and parents come for free. This is the version to reach for when weights or extra conditions are involved (§12).

If the problem only wants *a* valid subsequence - not a specific one - option 1 is almost always the cheapest correct choice, and it is what §9 uses.

---

## 9. Solved Problem 4 — The Parade Route

> **Statement.** The scout from §7 now has to report the hikers, not just the count: print the altitudes of one longest strictly rising group, in arrival order. If several groups are longest, any one is accepted. There are at most $2000$ hikers.

<details>
<summary>Solution</summary>

### Why this approach

With $n \le 2000$, the $O(n^{2})$ DP costs four million operations, and it stores `parent[i]`: the position that precedes $i$ in an optimal subsequence ending at $i$. Reconstruction is then a walk backwards from the index achieving the maximum, followed by a reversal.

The one decision is *which* maximum to pick. Taking the **first** index with the maximum `dp` is stable and easy to reason about; taking the last is equally valid. Both produce a genuine subsequence, which the patience version cannot promise.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;

    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    vector<int> dp(n, 1), parent(n, -1);
    int best = 0, bestEnd = 0;

    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < i; ++j)
            if (a[j] < a[i] && dp[j] + 1 > dp[i]) {
                dp[i] = dp[j] + 1;
                parent[i] = j;
            }
        if (dp[i] > best) { best = dp[i]; bestEnd = i; }
    }

    vector<int> route;
    for (int i = bestEnd; i != -1; i = parent[i]) route.push_back(a[i]);
    reverse(route.begin(), route.end());

    for (size_t i = 0; i < route.size(); ++i)
        cout << route[i] << (i + 1 == route.size() ? '\n' : ' ');

    return 0;
}
```

**Input**

```text
8
10 9 2 5 3 7 101 18
```

**Output**

```text
2 5 7 101
```

Either $2, 3, 7, 101$ or $2, 5, 7, 101$ is a valid answer, and the statement accepts any longest one. This implementation happens to report the second, because when it reaches $7$ it scans predecessors in index order and the last improvement comes from $5$; the choice is deterministic, which is what makes the sample reproducible.

**Complexity.** $O(n^{2})$ time, $O(n)$ memory.

### The trap

Forgetting to `reverse`. The walk collects the subsequence from the end backwards, so printing it directly gives `101 7 5 2` - still increasing if you read it right to left, which is why a careless check of "is the output sorted?" passes while the judge rejects the order.

The second trap is updating `parent[i]` when `dp[j] + 1 == dp[i]` instead of only when strictly greater. That overwrites a valid predecessor with an equally good one, which is harmless for the length but can break tie-breaking rules that later problems in this chapter depend on. Keep the `>`.

</details>

---

## 10. Chains and antichains: Dilworth's theorem

Write $i \prec j$ when $i < j$ and $a_i < a_j$. This relation is a **partial order**: it is transitive ($i \prec j \prec k$ gives $a_i < a_j < a_k$ and $i < k$) and antisymmetric. In this language:

- An increasing subsequence is a **chain**: a set whose elements are pairwise comparable.
- A non-increasing subsequence is an **antichain**: a set whose elements are pairwise incomparable, because for any two of them the earlier value is at least the later one.

**Dilworth's theorem** says that in a finite partial order, the minimum number of chains needed to cover all elements equals the size of the largest antichain. Applied here:

> The minimum number of strictly increasing subsequences into which a sequence can be partitioned equals the length of its longest non-increasing subsequence.

That is a genuinely useful identity, because it converts a partitioning problem - which looks like it needs a search - into a sequence problem with a known $O(n \log n)$ algorithm. The greedy that realises the partition is the same leftmost-fit rule as patience sorting, with the comparison reversed: place each element on the chute whose last element is the largest one still strictly smaller than the current element.

The mirror statement is equally true and equally useful: the minimum number of non-decreasing subsequences needed to cover the sequence equals the longest strictly increasing subsequence. Whenever a statement says "minimum number of groups such that each group is monotone in this direction", check whether the answer is an LIS in the other direction before writing any DP at all.

---

## 11. Solved Problem 5 — The Parcel Chutes

> **Statement.** Parcels arrive on a conveyor in a fixed order, each with a weight. The depot has chutes, and each chute must hold a strictly increasing sequence of weights: a parcel may follow another on the same chute only if it is heavier. Parcels cannot be reordered. What is the smallest number of chutes that can handle all parcels? There are at most $2000$ parcels.

<details>
<summary>Solution</summary>

### Why this approach

By Dilworth's theorem of §10, the minimum number of strictly increasing subsequences covering the sequence equals the length of its longest non-increasing subsequence. So the answer is an LNDS length, computed with the comparison `a[j] >= a[i]`:

$$dp[i] = 1 + \max\{\, dp[j] : j < i,\ a_j \ge a_i \,\}.$$

With $n \le 2000$ the $O(n^{2})$ table is four million operations, which is plenty. (At $n = 2 \times 10^{5}$ you would negate the values and run patience sorting with `upper_bound`.)

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;

    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    vector<int> dp(n, 1);
    int longest = 1;

    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < i; ++j)
            if (a[j] >= a[i]) dp[i] = max(dp[i], dp[j] + 1);
        longest = max(longest, dp[i]);
    }

    cout << longest << '\n';
    return 0;
}
```

**Input**

```text
8
3 1 4 1 5 9 2 6
```

**Output**

```text
3
```

The longest non-increasing subsequence is $3, 1, 1$, so three chutes are necessary. Three suffice: $3, 4, 5, 9$; $1, 2, 6$; $1$. Note that the `1` at position four cannot join the second chute, because that chute already holds a `1` and the rule is strictly increasing - which is exactly the point where a careless greedy would claim two chutes are enough.

**Complexity.** $O(n^{2})$ time, $O(n)$ memory.

### The trap

Direction. The chutes are *increasing*, so the obstruction is a *non-increasing* subsequence - the opposite comparison. Writing `a[j] < a[i]` computes the LIS, which on this sample returns $4$ (the chain $3, 4, 5, 9$), and four chutes is more than necessary. The sample is chosen so that both numbers are plausible.

The second trap is treating the answer as "the length of the longest chute". It is not an optimisation over chute contents; it is a covering number, and its value comes from the dual object.

</details>

---

## 12. Weighted and counting variants

**Weighted LIS.** Each element has a weight; maximise the total weight of an increasing subsequence. The $O(n^{2})$ DP becomes

$$dp[i] = w_i + \max\{\, dp[j] : j < i,\ a_j < a_i \,\},$$

and the patience trick no longer applies, because a longer chain is not automatically a better one. The standard fast solution compresses the values and keeps a Fenwick tree storing maximum $dp$ by value, giving $O(n \log n)$. That structure reappears whenever LIS is combined with anything numeric.

**Counting LIS.** Count the number of longest increasing subsequences. The state becomes a pair - length and count - and merging two states compares lengths first, adding counts only on equality:

```cpp
// merging candidate (len, cnt) into the running best
if (len > bestLen)      { bestLen = len; bestCnt = cnt; }
else if (len == bestLen){ bestCnt = (bestCnt + cnt) % MOD; }
```

Two warnings. First, if the input has duplicates, two different index sets may produce the same value sequence, and the problem's definition decides whether that counts once or twice - read the statement, do not guess. Second, when a Fenwick tree stores pairs, both components must be merged with the same rule; storing length in the tree and counting separately is a classic source of wrong answers.

**"At most $k$ changes" / "one exception".** These are LIS with an extra state dimension: `dp[i][used]`. The patience array generalises to $k+1$ sorted arrays, one per budget, but the bookkeeping becomes delicate - the $O(n^{2} k)$ DP is usually the safer contest choice.

---

## 13. LIS over pairs: envelopes and nesting

Many problems hide a second dimension: each item is a pair $(w, h)$ and one item nests inside another when both coordinates are strictly smaller. The reduction is a sorting trick worth memorising:

1. Sort by the first coordinate ascending.
2. For ties in the first coordinate, sort by the **second coordinate descending**.
3. Run LIS on the second coordinates with a strict comparison.

Step 2 is the entire subtlety. After sorting, a subsequence of the second coordinates corresponds to a nested chain - but only if two items with equal first coordinate cannot both be chosen. Sorting the tied group descending makes the second coordinates of that group decreasing, so a strictly increasing subsequence can pick at most one of them. Sorting ascending instead allows the whole tied group to be chained, which is wrong whenever equal first coordinates are not allowed to nest.

If the definition allows equal first coordinates (say "at most as wide"), reverse the tie direction *and* switch to `upper_bound`, keeping the two rules consistent.

The same idea extends to three dimensions, where the LIS step must respect all three orders; that is the CDQ divide-and-conquer technique, which is beyond this book but is exactly "LIS over a dominance order" done recursively.

---

## 14. Complexity at a glance

| Task | Method | Time | Practical limit |
|---|---|---|---|
| LIS length | $O(n^{2})$ DP | $O(n^{2})$ | $n \le 5000$ |
| LIS length | patience sorting | $O(n \log n)$ | $n \le 10^{6}$ |
| Non-decreasing length | patience, `upper_bound` | $O(n \log n)$ | $n \le 10^{6}$ |
| Reconstruct one LIS | $O(n^{2})$ with parents | $O(n^{2})$ | $n \le 5000$ |
| Weighted LIS | Fenwick over compressed values | $O(n \log n)$ | $n \le 10^{6}$ |
| Count LIS | pair-valued DP | $O(n^{2})$ or $O(n \log n)$ | depends on ties |
| Minimum increasing cover | LNDS length (Dilworth) | $O(n \log n)$ | $n \le 10^{6}$ |
| Nested pairs | sort + LIS on second | $O(n \log n)$ | $n \le 10^{6}$ |

The jump from $O(n^{2})$ to $O(n \log n)$ is the difference between $n = 5000$ and $n = 10^{6}$: at $n = 10^{6}$, exponential-looking constants do not save you. When a statement allows $10^{5}$ or more, the intended solution is patience sorting or a Fenwick tree, and the $O(n^{2})$ DP is a partial-credit answer at best.

---

## 15. Unsolved problems

Five problems, ordered by how much of this topic they use. The third and the fifth are the ones worth budgeting real time for.

### 15.1 The Long Stretch

> A sequence of $n$ integers is given in arrival order, with $n \le 200{,}000$. Find the length of the longest strictly increasing subsequence. Values are between $-10^{9}$ and $10^{9}$.

### 15.2 The Equal Heights

> A row of $n$ students is given in order, each with a height, with $n \le 500{,}000$. Select the largest possible group that keeps the original order and never decreases in height - equal heights are allowed. Report the group's size.

### 15.3 The Envelope Stack

> A stationery cupboard holds $n$ envelopes, each with a width and a height, with $n \le 200{,}000$. One envelope fits inside another only if both its width and its height are strictly smaller. Envelopes may be reordered freely. What is the largest number that can be nested into a single stack? Widths and heights are between $1$ and $10^{9}$, and two envelopes may share a width.

### 15.4 The Weighted Chain

> A sequence of $n$ items is given in order, each with a value and a score, with $n \le 2000$. Select a subsequence whose values strictly increase and whose total score is as large as possible. Scores are positive and at most $10^{9}$; report only the maximum total.

### 15.5 The Mountain Parade

> A sequence of $n$ altitudes is given in order, with $n \le 200{,}000$. Find the longest subsequence that first strictly increases and then strictly decreases - a single peak, where the peak belongs to both halves and either half may be empty. Report its length.

Problem 15.5 is the classic two-pass pattern: one LIS pass left to right, one right to left, and the answer combines them at the peak. Beware the double-counted peak and beware using `<=` where the statement says "strictly".

---

## Key Takeaways

1. The state must record the last chosen element; "best answer so far" cannot be extended.
2. $dp[i] = 1 + \max\{dp[j] : j < i,\ a_j < a_i\}$ is $\Theta(n^{2})$, and it is the right answer up to about $n = 5000$.
3. Patience sorting keeps `tails[k]` = the smallest achievable tail of a length-$k+1$ increasing subsequence, and `tails.size()` is the LIS length.
4. `lower_bound` implements the strict version; `upper_bound` implements the non-decreasing version. Nothing else changes.
5. `tails` is not a subsequence. Reconstruct with parents in the $O(n^{2})$ DP, or with index bookkeeping in the fast version.
6. Increasing subsequences are chains in the order $i < j \land a_i < a_j$; non-increasing subsequences are antichains.
7. Dilworth: the minimum number of increasing subsequences covering the sequence equals the longest non-increasing subsequence, and vice versa.
8. Weighted variants drop the patience trick and use a Fenwick tree of prefix maxima over compressed values.
9. For nested pairs, sort the first coordinate ascending and the tied second coordinate descending, then take a strict LIS on the second.
10. A constraint of $10^{5}$ or more is the statement telling you that $O(n^{2})$ is not the intended solution.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| answer $0$ on a decreasing array | `dp` initialised to $0$ | initialise to $1$ |
| answer too large on duplicates | `<` used where `<=` is required | match the statement's ordering |
| `tails` printed as the answer | `tails` is not a subsequence | print `tails.size()`, or reconstruct |
| `upper_bound`/`lower_bound` swapped | strictness mixed up | `lower_bound` = strict, `upper_bound` = non-decreasing |
| reconstruction reversed | parents walked from the end | `reverse` before printing |
| reconstruction invalid on ties | `parent` overwritten on `==` | only update on strict improvement |
| envelopes wrong on equal widths | second key sorted ascending | sort descending within the tie group |
| weighted LIS too slow | patience used on weights | Fenwick tree of prefix maxima |
| count LIS double counts | duplicate values counted twice | deduplicate by value, or follow the statement |
| minimum-cover answer is the wrong LIS | direction reversed | increasing chutes ⇒ non-increasing obstruction |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Block Wall | $O(n^{2})$ LIS length | §3 |
| 2 | The Tolerant Parade | non-decreasing variant | §5 |
| 3 | The Long Parade | patience sorting | §7 |
| 4 | The Parade Route | reconstruction with parents | §9 |
| 5 | The Parcel Chutes | Dilworth, minimum increasing cover | §11 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Long Stretch | $n \le 2 \cdot 10^{5}$ | patience, `lower_bound` |
| 2 | The Equal Heights | $n \le 5 \cdot 10^{5}$ | patience, `upper_bound` |
| 3 | The Envelope Stack | $n \le 2 \cdot 10^{5}$ | sort with ties reversed, then LIS |
| 4 | The Weighted Chain | $n \le 2000$ | $O(n^{2})$ weighted DP |
| 5 | The Mountain Parade | $n \le 2 \cdot 10^{5}$ | two-pass LIS, combine at the peak |

---

## Next Up

Topic 08 turns the state inside out: instead of a position, the state becomes a **set of visited elements**, encoded as an integer bitmask. That is the only way to solve Hamiltonian-path-style problems exactly, and the cost - $2^{n} n$ - makes the constraint $n \le 20$ a signature you will learn to recognise instantly.

