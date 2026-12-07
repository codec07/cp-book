# Topic 07 — Hashmaps

A hash map stores key–value pairs and answers “what is the value for this key?” in average $O(1)$ time. In competitive programming, that one operation replaces a nested loop surprisingly often. Frequencies, prefix-sum counts, last occurrences, pair counts, and grouping all become a single pass with a map.

This topic is about the **patterns**, not the implementation of the hash table. The C++ `unordered_map` is enough for most problems. The hard part is recognising when a map should store a count, an index, a prefix sum, or a position.

> **Prerequisites:** arrays, prefix sums, strings, and the average-case behaviour of `unordered_map`.
>
> **You will be able to:** count frequencies, count subarrays with a given sum, find the longest zero-sum subarray, count pairs with a target sum, and find the longest substring without repeats.

---

## 1. What a hash map buys you

Without a map, counting frequencies takes a nested loop or a sort. With a map:

```cpp
unordered_map<long long, int> count;
for (long long x : a) ++count[x];
```

Each insertion or lookup is average $O(1)$, so the whole pass is $O(n)$. The map stores only the distinct keys, not one slot per possible value.

The worst case is $O(n)$ per operation if every key collides. Standard library hash functions are good for normal data, but adversarial tests can target them. For integer keys, a custom hash with a random seed is a common defence:

```cpp
struct CustomHash {
    size_t operator()(long long x) const {
        x += 0x9e3779b97f4a7c15ULL;
        x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL;
        x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL;
        return x ^ (x >> 31);
    }
};
```

For most problems, the default is fine. Know that the guarantee is average-case, not worst-case.

---

## 2. Frequency maps

The simplest pattern is counting occurrences. The map key is the value; the map value is how many times it appeared. The same pattern handles modes, duplicates, anagram signatures, and majority candidates.

```cpp
unordered_map<string, int> freq;
for (const string& w : words) ++freq[w];
```

If the problem asks for the most frequent element, scan the map after building it. If it asks for the first element to reach a frequency, update the answer during insertion.

---

## 3. Solved Problem 1 — The Census of Names

> **Statement.** A registry contains $n$ names. Find the most frequent name and its frequency. If several names tie, report the one that reached the maximum frequency first in the input order.
>
> The first line contains $n$. The next $n$ lines each contain one name, consisting of lower-case letters. Here $1 \le n \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Store the frequency of each name in an `unordered_map`. After incrementing a name's count, compare it with the current best. Updating only on a strict improvement preserves the first name that reached the maximum, which implements the tie-break.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    unordered_map<string, int> freq;
    string best;
    int bestCount = 0;
    for (int i = 0; i < n; ++i) {
        string name;
        cin >> name;
        int c = ++freq[name];
        if (c > bestCount) {
            bestCount = c;
            best = name;
        }
    }
    cout << best << ' ' << bestCount << '\n';
    return 0;
}
```

**Input**

```text
7
red
blue
red
green
blue
red
green
```

**Output**

```text
red 3
```

`red` appears three times, `blue` and `green` twice each.

**Complexity.** $O(n)$ expected time and $O(n)$ memory.

### The trap

Using `>=` when updating the best. On a tie, that replaces the earlier name with a later one, violating the “first in input order” rule.

The second trap is sorting the names and counting runs when the problem asks for the first to reach a frequency. Sorting destroys the input order.

</details>

---

## 4. Prefix sums plus a map

The most important hash-map pattern in competitive programming is **prefix sum counting**. For an array $a$, define

$$P[0]=0, \qquad P[i]=a_1+\cdots+a_i.$$

The sum of the subarray $l..r$ is $P[r]-P[l-1]$. To count subarrays with sum $k$, rewrite the condition:

$$P[r]-P[l-1]=k \quad\Longleftrightarrow\quad P[l-1]=P[r]-k.$$

As you scan left to right, keep a map from each prefix sum to how many times it has occurred. At position $r$, the number of valid subarrays ending at $r$ is the count of `P[r] - k` already in the map.

```cpp
unordered_map<long long, int> count;
count[0] = 1;
long long sum = 0, answer = 0;
for (long long x : a) {
    sum += x;
    answer += count[sum - k];
    ++count[sum];
}
```

The initial `count[0] = 1` represents the empty prefix. Without it, subarrays starting at index $1$ are missed.

This pattern works with negative numbers, unlike a sliding window. It counts subarrays, not just the longest one.

---

## 5. Solved Problem 2 — The Budget Window

> **Statement.** A company records daily profit or loss for $n$ days. Count the number of contiguous periods whose total profit is exactly $k$. The values may be negative.
>
> The first line contains $n$ and $k$. The second line contains $n$ integers. Here $1 \le n \le 2 \cdot 10^{5}$ and $|a_i|,|k| \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Use prefix sums and a hash map from prefix sum to frequency. At each day, the number of earlier prefixes equal to the current prefix minus $k$ is the number of valid periods ending at that day. Add that count to the answer, then record the current prefix.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long k;
    cin >> n >> k;
    unordered_map<long long, int> count;
    count[0] = 1;
    long long sum = 0, answer = 0;
    for (int i = 0; i < n; ++i) {
        long long x;
        cin >> x;
        sum += x;
        auto it = count.find(sum - k);
        if (it != count.end()) answer += it->second;
        ++count[sum];
    }
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
5 3
1 2 3 -2 2
```

**Output**

```text
4
```

The valid periods are `1 2`, `3`, `2 3 -2`, and `3 -2 2`, each summing to $3$.

**Complexity.** $O(n)$ expected time and $O(n)$ memory.

### The trap

Forgetting `count[0] = 1`. Then a period starting at the first element is never counted, because its preceding prefix is the empty prefix.

The second trap is using a sliding window. Negative values break the monotonicity that a window relies on; the prefix-map method has no such requirement.

</details>

---

## 6. Longest subarray with a given sum

The same prefix map finds the **longest** subarray with sum $k$. Instead of storing frequencies, store the **first** index where each prefix sum appears. For a current prefix at index $i$, if `sum - k` appeared first at index $j$, then the subarray from $j+1$ to $i$ has sum $k$ and length $i-j$.

```cpp
unordered_map<long long, int> first;
first[0] = 0;
long long sum = 0;
int answer = 0;
for (int i = 1; i <= n; ++i) {
    sum += a[i];
    if (first.count(sum - k))
        answer = max(answer, i - first[sum - k]);
    if (!first.count(sum))
        first[sum] = i;
}
```

Only the first occurrence is stored. A later occurrence would produce a shorter subarray with the same sum.

---

## 7. Solved Problem 3 — The Longest Neutral Stretch

> **Statement.** A sensor records a sequence of positive and negative changes. Find the length of the longest contiguous stretch whose total change is zero.
>
> The first line contains $n$. The second line contains $n$ integers. Here $1 \le n \le 2 \cdot 10^{5}$ and $|a_i| \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

A zero-sum subarray occurs when two prefix sums are equal. Store the first index at which each prefix sum appears. When the same prefix sum appears again at index $i$, the stretch between the two occurrences has sum zero; its length is `i - first[sum]`. Keep the maximum.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    unordered_map<long long, int> first;
    first[0] = 0;
    long long sum = 0;
    int answer = 0;
    for (int i = 1; i <= n; ++i) {
        long long x;
        cin >> x;
        sum += x;
        auto it = first.find(sum);
        if (it != first.end()) answer = max(answer, i - it->second);
        else first[sum] = i;
    }
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
7
1 2 -3 3 -3 2 -2
```

**Output**

```text
7
```

The entire sequence sums to zero, so the longest stretch is the whole array.

**Complexity.** $O(n)$ expected time and $O(n)$ memory.

### The trap

Overwriting the first occurrence with a later index. That shortens every future stretch that uses the same prefix. Store only the first index.

The second trap is using a frequency map when the problem asks for the longest. Frequencies count subarrays; first occurrences measure lengths.

</details>

---

## 8. Pair counting

To count pairs $i<j$ with $a_i+a_j=k$, scan left to right and keep a frequency map of the values already seen. For the current value $x$, every earlier occurrence of $k-x$ forms a valid pair.

```cpp
long long answer = 0;
unordered_map<long long, int> seen;
for (long long x : a) {
    answer += seen[k - x];
    ++seen[x];
}
```

This is $O(n)$ expected. The same idea counts pairs with a given difference, product, or xor, as long as the inverse operation is easy to compute.

---

## 9. Solved Problem 4 — The Pair Contract

> **Statement.** A company has $n$ contracts with values. Count the number of unordered pairs of distinct contracts whose values sum to exactly $k$.
>
> The first line contains $n$ and $k$. The second line contains $n$ integers. Here $1 \le n \le 2 \cdot 10^{5}$ and $|a_i|,|k| \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Scan left to right and store how many times each value has appeared. For the current value $x$, the number of earlier values equal to $k-x$ is the number of valid pairs ending at this position. Add that count, then insert $x$.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long k;
    cin >> n >> k;
    unordered_map<long long, long long> seen;
    long long answer = 0;
    for (int i = 0; i < n; ++i) {
        long long x;
        cin >> x;
        answer += seen[k - x];
        ++seen[x];
    }
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
6 5
1 4 2 3 3 2
```

**Output**

```text
5
```

The pairs are $(1,4)$, $(2,3)$ for the first $3$, $(2,3)$ for the second $3$, and the two cross-pairs between the two $3$s and the two $2$s, giving five in total.

**Complexity.** $O(n)$ expected time and $O(n)$ memory.

### The trap

Inserting the current value before counting. That allows a value to pair with itself, counting each pair twice or counting invalid self-pairs. Count first, then insert.

The second trap is using `int` for the answer. With $n = 2 \cdot 10^{5}$, the number of pairs can be about $2 \cdot 10^{10}$.

</details>

---

## 10. Last occurrence and sliding windows

A map from value to last index supports “longest substring without repeating characters.” Keep a left boundary. When the current character was last seen at or after the boundary, move the boundary to one past that occurrence. The window `[left, right]` always contains distinct characters.

```cpp
unordered_map<char, int> last;
int left = 0, answer = 0;
for (int right = 0; right < n; ++right) {
    char c = s[right];
    if (last.count(c) && last[c] >= left)
        left = last[c] + 1;
    last[c] = right;
    answer = max(answer, right - left + 1);
}
```

The condition `last[c] >= left` is essential. An occurrence before the current window does not constrain the window.

---

## 11. Solved Problem 5 — The Longest Unique Run

> **Statement.** A message is a string of characters. Find the length of the longest contiguous substring with no repeated character.
>
> The first line contains the message. Here $1 \le |message| \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Maintain a sliding window with distinct characters. Store the last index of each character. When the current character's last occurrence is inside the window, move the left boundary past it. The maximum window length seen is the answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    cin >> s;
    unordered_map<char, int> last;
    int left = 0, answer = 0;
    for (int right = 0; right < (int)s.size(); ++right) {
        char c = s[right];
        auto it = last.find(c);
        if (it != last.end() && it->second >= left)
            left = it->second + 1;
        last[c] = right;
        answer = max(answer, right - left + 1);
    }
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
abcabcbb
```

**Output**

```text
3
```

The longest distinct window is `abc`, of length $3$. The later repeats force the left boundary forward.

**Complexity.** $O(n)$ expected time and $O(n)$ memory.

### The trap

Moving `left` to `last[c]` instead of `last[c] + 1`. That keeps the repeated character inside the window.

The second trap is ignoring whether the previous occurrence is still inside the window. An occurrence before `left` is harmless; only `last[c] >= left` requires a move.

</details>

---

## 12. Choosing the right map value

| Problem shape | Key | Value |
|---|---|---|
| frequency | element | count |
| count subarrays with sum $k$ | prefix sum | count of prefixes |
| longest subarray with sum $k$ | prefix sum | first index |
| longest zero-sum subarray | prefix sum | first index |
| pair count with target | element | count seen |
| longest distinct window | character | last index |
| grouping anagrams | sorted string / frequency signature | list or count |

The key is the thing you need to look up; the value is the information you need to retrieve. Getting that choice right is most of the solution.

---

## 13. Unsolved problems

Five problems: two prefix-sum maps, one frequency map, one window map, and one grouping problem.

### 13.1 The Divisible Budget

> Given an array of $n$ integers and an integer $k$, count the subarrays whose sum is divisible by $k$. Here $1 \le n \le 2 \cdot 10^{5}$ and $1 \le k \le 10^{9}$.

### 13.2 The Longest Balanced Stretch

> Given an array of $n$ integers, find the length of the longest subarray with sum exactly $k$. Here $1 \le n \le 2 \cdot 10^{5}$.

### 13.3 The Majority Ledger

> Given $n$ integers, find the value that appears more than $\lfloor n/2 \rfloor$ times, or report `none`. Here $1 \le n \le 2 \cdot 10^{5}$.

### 13.4 The Window Census

> Given an array of $n$ integers and a window size $k$, report the number of distinct values in every window of length $k$. Here $1 \le k \le n \le 2 \cdot 10^{5}$.

### 13.5 The Anagram Groups

> Given $n$ words, group the words that are anagrams of each other. Report the number of groups and the size of the largest group. Here $1 \le n \le 2 \cdot 10^{5}$ and the total length of all words is at most $2 \cdot 10^{5}$.

Problem 13.1 uses prefix sums modulo $k$. Problem 13.2 stores the first index of each prefix sum. Problem 13.3 is a frequency map with a majority check. Problem 13.4 needs a window frequency map with a distinct counter. Problem 13.5 uses a sorted word or a frequency signature as the key.

---

## Key Takeaways

1. `unordered_map` gives average $O(1)$ insert and lookup, not worst-case.
2. Frequency maps count occurrences and support mode/majority queries.
3. Prefix sums plus a map count subarrays with a given sum, even with negatives.
4. Store the first index of a prefix sum to find the longest subarray.
5. Pair counting scans left to right and looks up the complement.
6. Last-occurrence maps maintain distinct sliding windows.
7. `count[0] = 1` represents the empty prefix and is easy to forget.
8. Count before inserting when counting pairs to avoid self-pairs.
9. Use `long long` for pair counts and prefix sums.
10. Choose the map value based on what the query needs: count, index, or list.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| subarray count misses prefix | `count[0]` omitted | initialise `count[0] = 1` |
| zero-sum length too short | first index overwritten | store only the first occurrence |
| pair count double | current value inserted too early | count then insert |
| pair count overflows | `int` answer | use `long long` |
| window moves too little | `left = last[c]` | `left = last[c] + 1` |
| window moves too much | old occurrence used | check `last[c] >= left` |
| slow on adversarial keys | default hash collisions | custom/random hash |
| wrong majority | frequency not compared to $n/2$ | check the threshold |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Census of Names | frequency map and tie-break | §3 |
| 2 | The Budget Window | count subarrays with sum $k$ | §5 |
| 3 | The Longest Neutral Stretch | longest zero-sum subarray | §7 |
| 4 | The Pair Contract | count pairs with target sum | §9 |
| 5 | The Longest Unique Run | longest distinct window | §11 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Divisible Budget | $n \le 2 \cdot 10^{5}$ | prefix sums modulo $k$ |
| 2 | The Longest Balanced Stretch | $n \le 2 \cdot 10^{5}$ | first index of prefix sum |
| 3 | The Majority Ledger | $n \le 2 \cdot 10^{5}$ | frequency map |
| 4 | The Window Census | $n \le 2 \cdot 10^{5}$ | window frequency map |
| 5 | The Anagram Groups | total length $2 \cdot 10^{5}$ | signature key |

---

## Next Up

Topic 08 attacks search spaces that are too large for brute force but small enough to split. Meet-in-the-middle enumerates two halves of about $2^{n/2}$ states and combines them with sorting, binary search, or a hash map. It turns $2^{40}$ into roughly $2^{20}$, which is the difference between impossible and routine.
