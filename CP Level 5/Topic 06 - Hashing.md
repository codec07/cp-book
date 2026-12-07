# Topic 06 — Hashing

Comparing two strings of length $L$ costs $O(L)$. If a problem asks thousands of substring-equality questions, direct comparison becomes quadratic. Hashing replaces each substring with a number, so equality of strings becomes equality of integers. The comparison is $O(1)$ after $O(n)$ preprocessing.

The idea is a **polynomial rolling hash**. Treat a string as the coefficients of a polynomial, evaluate it at a fixed base, and store the result modulo a large number. Prefix hashes then give the hash of any substring by subtraction, just like prefix sums give the sum of any range.

Hashing is probabilistic. Two different strings can collide, producing the same hash. A good base and a large modulus make collisions unlikely, and double hashing makes them negligible for contest purposes. But hashing is not a proof of equality, and an adversarial test can sometimes force collisions. This topic uses 64-bit overflow hashing and explains where the risk lies.

> **Prerequisites:** strings, prefix sums, binary search, and basic modular arithmetic.
>
> **You will be able to:** build prefix hashes, extract a substring hash, compare substrings, run Rabin–Karp, find longest common prefixes, count distinct substrings, and check palindromes with a reverse hash.

---

## 1. The polynomial hash

Fix a base $B$ and a modulus $M$. For a string $s$ of length $n$, define

$$H(s)=\sum_{i=0}^{n-1} s_i B^{n-1-i} \pmod M.$$

This is the value of the polynomial with coefficients $s_i$, evaluated at $B$. For example, with $B=10$ and digits, the string `123` hashes to $1 \cdot 10^2 + 2 \cdot 10 + 3 = 123$.

The choice of $B$ matters. A base larger than the alphabet avoids trivial collisions between anagrams. A prime base such as $911382323$ works well for lowercase strings. The modulus should be large; $2^{64}$ is convenient because unsigned 64-bit overflow implements it automatically.

```cpp
using ull = unsigned long long;
const ull BASE = 911382323ULL;

struct Hash {
    int n;
    vector<ull> h, p;
    Hash(const string& s) : n(s.size()), h(n + 1, 0), p(n + 1, 1) {
        for (int i = 0; i < n; ++i) {
            h[i + 1] = h[i] * BASE + (unsigned char)s[i];
            p[i + 1] = p[i] * BASE;
        }
    }
    ull get(int l, int r) const { // [l, r)
        return h[r] - h[l] * p[r - l];
    }
};
```

The prefix hash `h[i]` is the hash of `s[0..i)`. The power array `p[i]` is $B^i$. To get the hash of `s[l..r)`, shift the prefix hash at `l` by the length of the substring and subtract:

$$H(l,r)=h[r]-h[l]\cdot B^{r-l}.$$

All arithmetic is modulo $2^{64}$ through unsigned overflow. This is fast and needs no explicit `%`.

---

## 2. Substring equality

Two substrings are equal only if their lengths are equal and their hashes are equal. The length check is essential: different lengths can never represent the same string, and the hash formula assumes the same length.

```cpp
bool equal(const Hash& H, int l1, int r1, int l2, int r2) {
    if (r1 - l1 != r2 - l2) return false;
    return H.get(l1, r1) == H.get(l2, r2);
}
```

With one 64-bit hash, the collision probability for random strings is about $2^{-64}$ per comparison, which is tiny. With many comparisons, it grows linearly, but remains negligible for typical contest limits. For stronger guarantees, use two independent hashes or a large prime modulus.

---

## 3. Solved Problem 1 — The Twin Inscriptions

> **Statement.** An archaeologist has a stone inscription represented by a string of lower-case letters. She asks $q$ questions. Each question gives two substrings by their inclusive endpoints and asks whether the two substrings are identical.
>
> The first line contains the inscription. The second line contains $q$. Each of the next $q$ lines contains four integers $a,b,c,d$, meaning the substring from position $a$ to $b$ and the substring from $c$ to $d$, both 1-based and inclusive. Here $1 \le |s|, q \le 2 \cdot 10^{5}$ and the two substrings in each query have equal length.

<details>
<summary>Solution</summary>

### Why this approach

Build prefix hashes of the inscription. The hash of any substring is available in $O(1)$ by the prefix-hash subtraction formula. For each query, compare the two substring hashes; equal hashes mean equal strings with overwhelming probability.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
using ull = unsigned long long;
const ull BASE = 911382323ULL;

struct Hash {
    int n;
    vector<ull> h, p;
    Hash(const string& s) : n(s.size()), h(n + 1, 0), p(n + 1, 1) {
        for (int i = 0; i < n; ++i) {
            h[i + 1] = h[i] * BASE + (unsigned char)s[i];
            p[i + 1] = p[i] * BASE;
        }
    }
    ull get(int l, int r) const {
        return h[r] - h[l] * p[r - l];
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    int q;
    cin >> s >> q;
    Hash H(s);
    while (q--) {
        int a, b, c, d;
        cin >> a >> b >> c >> d;
        --a; --c;
        cout << (H.get(a, b) == H.get(c, d) ? "YES" : "NO") << '\n';
    }
    return 0;
}
```

**Input**

```text
abacaba
4
1 3 5 7
2 4 4 6
1 7 1 7
1 1 3 3
```

**Output**

```text
YES
NO
YES
YES
```

The first query compares `aba` with `aba`. The second compares `bac` with `aca`, which differ. The whole string equals itself, and the single character `a` equals itself.

**Complexity.** $O(n + q)$ time and $O(n)$ memory.

### The trap

Using the hash of `s[l..r]` without multiplying by the correct power. The prefix hash at `l` is aligned to the start of the string, not to the start of the substring. The multiplication by $B^{r-l}$ shifts it into the right position.

The second trap is an off-by-one between inclusive input and half-open internal indices. The code converts `a` to 0-based and uses `b` directly as the exclusive endpoint because the input endpoint is inclusive.

</details>

---

## 4. Pattern matching with Rabin–Karp

Given a pattern $p$ of length $m$ and a text $t$ of length $n$, find every occurrence of $p$ in $t$. Compute the hash of the pattern once. Slide a window of length $m$ over the text and compare its hash with the pattern hash. Each window hash is $O(1)$ from the text prefix hash.

```cpp
for (int i = 0; i + m <= n; ++i)
    if (t.get(i, i + m) == p.get(0, m))
        // match at i
```

The total time is $O(n+m)$. A collision would produce a false match. In practice, a 64-bit hash is safe; for a deterministic guarantee, verify each hash match with a direct comparison, which costs $O(m)$ only on matches.

---

## 5. Solved Problem 2 — The Plagiarism Audit

> **Statement.** A publisher has a short phrase and a long manuscript, both strings of lower-case letters. Find how many times the phrase occurs in the manuscript, including overlapping occurrences.
>
> The first line contains the phrase. The second line contains the manuscript. Here $1 \le |phrase| \le |manuscript| \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Hash the phrase and the manuscript. Every length-$|phrase|$ window of the manuscript has an $O(1)$ hash. Count the windows whose hash equals the phrase hash. Overlapping windows are naturally counted because the window start advances by one each time.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
using ull = unsigned long long;
const ull BASE = 911382323ULL;

struct Hash {
    int n;
    vector<ull> h, p;
    Hash(const string& s) : n(s.size()), h(n + 1, 0), p(n + 1, 1) {
        for (int i = 0; i < n; ++i) {
            h[i + 1] = h[i] * BASE + (unsigned char)s[i];
            p[i + 1] = p[i] * BASE;
        }
    }
    ull get(int l, int r) const {
        return h[r] - h[l] * p[r - l];
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string pattern, text;
    cin >> pattern >> text;
    Hash hp(pattern), ht(text);
    int m = (int)pattern.size();
    int n = (int)text.size();
    ull target = hp.get(0, m);
    int answer = 0;
    for (int i = 0; i + m <= n; ++i)
        if (ht.get(i, i + m) == target) ++answer;
    cout << answer << '\n';
    return 0;
}
```

**Input**

```text
aba
abacabaaba
```

**Output**

```text
3
```

The phrase `aba` occurs at positions $1$, $5$, and $8$ in 1-based indexing, including the overlapping occurrence near the end.

**Complexity.** $O(n+m)$ time and $O(n+m)$ memory.

### The trap

Skipping by `m` after a match. That counts only non-overlapping occurrences. The loop above advances by one, so overlaps are included.

The second trap is a pattern longer than the text. The loop condition `i + m <= n` handles it and returns zero.

</details>

---

## 6. Longest common prefix with binary search

The longest common prefix of two suffixes is the largest length $L$ such that the first $L$ characters match. If a length $L$ matches, every shorter length also matches. That monotonicity allows binary search.

```cpp
int lo = 0, hi = min(n - i, n - j);
while (lo < hi) {
    int mid = (lo + hi + 1) / 2;
    if (H.get(i, i + mid) == H.get(j, j + mid)) lo = mid;
    else hi = mid - 1;
}
```

Each check is $O(1)$, so the LCP is found in $O(\log n)$. This is the hash equivalent of a suffix-array LCP, and it is much easier to implement.

---

## 7. Solved Problem 3 — The Longest Common Prefix

> **Statement.** A text is given. Answer $q$ queries, each giving two starting positions $i$ and $j$ (1-based). Find the length of the longest common prefix of the suffixes starting at $i$ and $j$.
>
> The first line contains the text. The second line contains $q$. Each of the next $q$ lines contains $i$ and $j$. Here $1 \le |text|, q \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Build prefix hashes. For a candidate length $L$, compare the hash of the two length-$L$ substrings in $O(1)$. The match predicate is monotone: if length $L$ matches, every shorter length matches. Binary search the largest matching length.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
using ull = unsigned long long;
const ull BASE = 911382323ULL;

struct Hash {
    int n;
    vector<ull> h, p;
    Hash(const string& s) : n(s.size()), h(n + 1, 0), p(n + 1, 1) {
        for (int i = 0; i < n; ++i) {
            h[i + 1] = h[i] * BASE + (unsigned char)s[i];
            p[i + 1] = p[i] * BASE;
        }
    }
    ull get(int l, int r) const {
        return h[r] - h[l] * p[r - l];
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    int q;
    cin >> s >> q;
    Hash H(s);
    int n = (int)s.size();
    while (q--) {
        int i, j;
        cin >> i >> j;
        --i; --j;
        int lo = 0, hi = min(n - i, n - j);
        while (lo < hi) {
            int mid = (lo + hi + 1) / 2;
            if (H.get(i, i + mid) == H.get(j, j + mid)) lo = mid;
            else hi = mid - 1;
        }
        cout << lo << '\n';
    }
    return 0;
}
```

**Input**

```text
abacaba
4
1 3
1 5
2 4
5 7
```

**Output**

```text
1
3
0
1
```

Suffix $1$ is `abacaba` and suffix $3$ is `acaba`; they share only `a`. Suffix $1$ and suffix $5$ share `aba`, length $3$. Suffixes starting at $b$ and $c$ share nothing. Suffix $5$ is `aba` and suffix $7$ is `a`, sharing one character.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

Binary searching with `mid = (lo + hi) / 2` while updating `lo = mid`. When the interval has two elements, that midpoint equals `lo`, and the loop can stall. Use the upper midpoint `(lo + hi + 1) / 2`.

</details>

---

## 8. Counting distinct substrings

Every substring is determined by its start and length. There are $O(n^2)$ substrings, which is fine for $n \le 2000$. Insert the hash of every substring into a hash set; the set size is the number of distinct substrings.

```cpp
unordered_set<ull> seen;
for (int i = 0; i < n; ++i)
    for (int len = 1; i + len <= n; ++len)
        seen.insert(H.get(i, i + len));
```

This is $O(n^2)$ expected time. For $n = 2 \cdot 10^{5}$, the number of substrings is too large; that problem needs a suffix automaton or suffix array.

---

## 9. Solved Problem 4 — The Distinct Scrolls

> **Statement.** An ancient scroll is represented by a string of lower-case letters. Count the number of distinct non-empty substrings of the scroll.
>
> The first line contains the string. Here $1 \le |s| \le 2000$.

<details>
<summary>Solution</summary>

### Why this approach

There are only $O(n^2)$ substrings at this size. Compute the hash of each substring in $O(1)$ using prefix hashes and insert it into a hash set. Duplicate substrings produce the same hash and are counted once. The set size is the answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
using ull = unsigned long long;
const ull BASE = 911382323ULL;

struct Hash {
    int n;
    vector<ull> h, p;
    Hash(const string& s) : n(s.size()), h(n + 1, 0), p(n + 1, 1) {
        for (int i = 0; i < n; ++i) {
            h[i + 1] = h[i] * BASE + (unsigned char)s[i];
            p[i + 1] = p[i] * BASE;
        }
    }
    ull get(int l, int r) const {
        return h[r] - h[l] * p[r - l];
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    cin >> s;
    Hash H(s);
    int n = (int)s.size();
    unordered_set<ull> seen;
    seen.reserve(n * n / 2 + 10);
    for (int i = 0; i < n; ++i)
        for (int len = 1; i + len <= n; ++len)
            seen.insert(H.get(i, i + len));
    cout << seen.size() << '\n';
    return 0;
}
```

**Input**

```text
ababa
```

**Output**

```text
9
```

The distinct substrings are `a`, `b`, `ab`, `ba`, `aba`, `bab`, `abab`, `baba`, and `ababa`.

**Complexity.** $O(n^2)$ expected time and $O(n^2)$ memory.

### The trap

Counting pairs `(start, length)` instead of distinct strings. Different starts can produce the same substring, and only the set removes duplicates.

The second trap is using this method for $n = 2 \cdot 10^{5}$. The number of substrings is about $2 \cdot 10^{10}$, which is far too large.

</details>

---

## 10. Palindrome checks with a reverse hash

A substring is a palindrome if it equals its reverse. Build a second hash over the reversed string. The reverse of `s[l..r]` corresponds to a contiguous range in the reversed string:

```text
reverse substring = rev[n - 1 - r .. n - 1 - l]
```

Both ranges have the same length. Compare their hashes in $O(1)$.

```cpp
ull forward = H.get(l, r + 1);
ull backward = R.get(n - 1 - r, n - l);
bool palindrome = (forward == backward);
```

This gives $O(1)$ palindrome queries after $O(n)$ preprocessing.

---

## 11. Solved Problem 5 — The Mirror Code

> **Statement.** A coded message is a string of lower-case letters. Answer $q$ queries, each giving a substring by inclusive endpoints; report whether the substring is a palindrome.
>
> The first line contains the message. The second line contains $q$. Each of the next $q$ lines contains $l$ and $r$. Here $1 \le |message|, q \le 2 \cdot 10^{5}$.

<details>
<summary>Solution</summary>

### Why this approach

Hash the message and its reverse. A substring is a palindrome exactly when its forward hash equals the hash of the corresponding reversed range. The reversed range is found by reflecting the endpoints through the end of the string. Each query is two hash extractions and one comparison.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
using ull = unsigned long long;
const ull BASE = 911382323ULL;

struct Hash {
    int n;
    vector<ull> h, p;
    Hash(const string& s) : n(s.size()), h(n + 1, 0), p(n + 1, 1) {
        for (int i = 0; i < n; ++i) {
            h[i + 1] = h[i] * BASE + (unsigned char)s[i];
            p[i + 1] = p[i] * BASE;
        }
    }
    ull get(int l, int r) const {
        return h[r] - h[l] * p[r - l];
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    int q;
    cin >> s >> q;
    string r = s;
    reverse(r.begin(), r.end());
    Hash F(s), R(r);
    int n = (int)s.size();
    while (q--) {
        int l, rr;
        cin >> l >> rr;
        --l; --rr;
        ull a = F.get(l, rr + 1);
        ull b = R.get(n - 1 - rr, n - l);
        cout << (a == b ? "YES" : "NO") << '\n';
    }
    return 0;
}
```

**Input**

```text
abacaba
5
1 3
1 7
2 4
4 6
3 5
```

**Output**

```text
YES
YES
NO
NO
YES
```

`aba`, `abacaba`, and `aca` are palindromes. `bac` and `cab` are not.

**Complexity.** $O(n+q)$ time and $O(n)$ memory.

### The trap

Reflecting the endpoints incorrectly. The reverse of `s[l..r]` is `r[n-1-r .. n-1-l]`, not `r[l..r]`. The reflection depends on the end of the string.

The second trap is forgetting to reverse the string before hashing it. Hashing the original twice gives no information about palindromes.

</details>

---

## 12. Collisions and double hashing

A 64-bit hash has $2^{64}$ possible values. For random strings, the chance that two different strings collide is about $2^{-64}$ per pair. With $10^{6}$ comparisons, the union bound is about $10^{6} \cdot 2^{-64} \approx 5 \cdot 10^{-14}$, which is negligible.

Adversarial tests are different. If the base and modulus are known, a malicious setter can construct collisions. In practice, randomise the base at runtime:

```cpp
ull BASE = chrono::steady_clock::now().time_since_epoch().count() | 1;
```

For stronger protection, use two independent hashes:

```cpp
pair<ull, ull> hash = {H1.get(l, r), H2.get(l, r)};
```

with different bases or moduli. The probability of a double collision is the product of the individual probabilities.

Hashing is still not a proof. If a problem requires deterministic correctness, verify hash matches with a direct comparison, or use a suffix array/automaton.

---

## 13. Complexity at a glance

| Operation | Preprocessing | Per query |
|---|---|---|
| substring hash | $O(n)$ | $O(1)$ |
| substring equality | $O(n)$ | $O(1)$ |
| Rabin–Karp | $O(n+m)$ | $O(n)$ total |
| LCP of two suffixes | $O(n)$ | $O(\log n)$ |
| distinct substrings, $n \le 2000$ | $O(n^2)$ | — |
| palindrome query | $O(n)$ | $O(1)$ |

---

## 14. Unsolved problems

Five problems: two substring comparisons, one pattern search, one longest repeat, and one cyclic-string problem.

### 14.1 The Repeated Phrase

> A text has $n$ characters. Answer $q$ queries, each giving two substrings; report whether they are equal. Here $1 \le n,q \le 2 \cdot 10^{5}$.

### 14.2 The Longest Repeat

> A text has $n$ characters. Find the length of the longest substring that occurs at least twice, allowing overlaps. Here $1 \le n \le 2 \cdot 10^{5}$.

### 14.3 The Forbidden Word

> A text and a pattern are given. Count the occurrences of the pattern in the text, including overlaps. Here $1 \le |pattern| \le |text| \le 2 \cdot 10^{5}$.

### 14.4 The Cyclic Shift

> Two strings $a$ and $b$ of equal length are given. Decide whether $b$ is a cyclic shift of $a$. Here $1 \le |a| \le 2 \cdot 10^{5}$.

### 14.5 The Palindrome Census

> A string has $n$ characters. Answer $q$ queries, each asking whether a substring is a palindrome. Here $1 \le n,q \le 2 \cdot 10^{5}$.

Problem 14.2 can be solved by binary searching the answer and checking whether any length-$L$ substring repeats, using hashes. Problem 14.4 checks whether $b$ occurs in $a+a$. Problem 14.5 is the reverse-hash query.

---

## Key Takeaways

1. A polynomial hash turns a string into a number using a base and a modulus.
2. Prefix hashes give any substring hash in $O(1)$.
3. Substring equality is length check plus hash equality.
4. 64-bit overflow is a convenient modulus, but collisions remain possible.
5. Rabin–Karp slides a pattern hash over a text in $O(n+m)$.
6. LCP can be binary searched with $O(1)$ hash checks.
7. Distinct substrings for small $n$ use a set of substring hashes.
8. A reverse hash answers palindrome queries.
9. Randomise the base or use double hashing against adversarial tests.
10. Hashing is probabilistic; verify when correctness must be deterministic.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| substring hashes never match | wrong power in subtraction | `h[r] - h[l] * p[r-l]` |
| off-by-one | inclusive input treated as half-open | convert once at input |
| pattern count too small | skipped overlaps | advance window by one |
| LCP binary search stalls | lower midpoint with `lo = mid` | use upper midpoint |
| distinct count too large | counting starts/lengths | insert hashes into a set |
| palindrome always false | reflected range wrong | `R.get(n-1-r, n-l)` |
| collision on adversarial test | fixed base and modulus | randomise base or double hash |
| `unsigned long long` signed mix | using `long long` for hash | use `unsigned long long` |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Twin Inscriptions | substring equality | §3 |
| 2 | The Plagiarism Audit | Rabin–Karp pattern matching | §5 |
| 3 | The Longest Common Prefix | LCP with binary search | §7 |
| 4 | The Distinct Scrolls | distinct substring count | §9 |
| 5 | The Mirror Code | palindrome queries | §11 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Repeated Phrase | $n,q \le 2 \cdot 10^{5}$ | substring equality |
| 2 | The Longest Repeat | $n \le 2 \cdot 10^{5}$ | binary search + hashing |
| 3 | The Forbidden Word | $n \le 2 \cdot 10^{5}$ | Rabin–Karp |
| 4 | The Cyclic Shift | $n \le 2 \cdot 10^{5}$ | search in `a + a` |
| 5 | The Palindrome Census | $n,q \le 2 \cdot 10^{5}$ | forward and reverse hashes |

---

## Next Up

Topic 07 uses hash tables rather than string hashes. An `unordered_map` stores frequencies, prefix-sum counts, last occurrences, and pair counts, turning many nested loops into one pass. The same average-$O(1)$ idea applies, but the key can be any integer, string, or pair.
