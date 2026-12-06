# Topic 06 — Data Structures Intermediate Part 1: Sorted Sets and Custom Comparators

A hash table answers "is this value present?" A sorted set answers the harder and more useful question: "what is the nearest value that is at least this one?" That single operation — `lower_bound` — powers nearest-neighbour queries, sweep lines, interval maps, event simulations, and a surprising number of contest problems that never mention a set in the statement.

This topic is about the ordered containers that ship with C++: `set`, `multiset`, and `map`. The algorithms are not complicated. The difficulty is in the details: duplicates, iterator invalidation, erasing by value instead of by position, and comparators that are almost strict weak orderings but not quite. Get those right and a large class of "maintain a collection under insertions and deletions" problems becomes a short program.

> **Prerequisites:** arrays, sorting, binary search, pairs, and the idea of an iterator.
>
> **You will be able to:** use `set`, `multiset`, and `map` for dynamic ordered data; find predecessors and successors with `lower_bound`; handle duplicates without erasing the wrong occurrence; write correct custom comparators for structs; maintain disjoint intervals with a `map`; and combine a set with a multiset to track the minimum gap in a changing collection.

---

## 1. Why a sorted array is not enough

If the collection never changes, sorting it once and using `lower_bound` is the best solution. The query is $O(\log n)$, the memory is contiguous, and the constant factor is tiny.

The trouble starts when the collection changes. Inserting into the middle of a sorted array costs $O(n)$ because every later element must move. Deleting from the middle costs the same. With $2 \cdot 10^5$ operations, an $O(n)$ update per operation is $4 \cdot 10^{10}$ shifts, far beyond any contest time limit.

A balanced binary search tree supports insertion, deletion, and search in $O(\log n)$ while keeping the elements in sorted order. C++ exposes this tree through `set` and `map`. The standard does not require a particular tree, but every mainstream implementation uses a red-black tree, and the complexity guarantees are what matter:

| Operation | Cost |
|---|---|
| insert one element | $O(\log n)$ |
| erase one element | $O(\log n)$ |
| find an exact value | $O(\log n)$ |
| first element $\ge x$ | $O(\log n)$ |
| first element $> x$ | $O(\log n)$ |
| move to the next or previous element | $O(1)$ amortised |
| iterate over all elements | $O(n)$ |

The last row is important. Once you have an iterator to one element, stepping to its neighbour is constant time. That is why `prev(it)` and `next(it)` are the natural tools for predecessor and successor queries, and why a sweep over a set costs $O(n)$, not $O(n\log n)$.

The price is memory and constant factor. Each node stores pointers and colour bits, so a set of $10^6$ integers uses several times the memory of a vector. When the data is static, use a sorted vector. When the data changes, use a set.

---

## 2. The four operations that matter

Almost every ordered-set solution is built from four operations.

**Insert.** `s.insert(x)` adds `x` if it is not already present. For `set`, the return value is a pair: an iterator to the element and a Boolean saying whether the insertion happened. For `multiset`, it always inserts another copy.

**Erase by iterator.** `s.erase(it)` removes exactly the element at `it` and returns an iterator to the next element (since C++11). This is the safe way to delete while iterating:

```cpp
for (set<int>::iterator it = s.begin(); it != s.end(); ) {
    if (should_remove(*it)) it = s.erase(it);
    else ++it;
}
```

**Erase by value.** `s.erase(x)` removes every element equal to `x` from a `set` (there is at most one) but removes **all** equal elements from a `multiset`. If you want to remove one occurrence from a multiset, find an iterator first:

```cpp
multiset<int>::iterator it = ms.find(x);
if (it != ms.end()) ms.erase(it);
```

This distinction is the source of more bugs than any other part of the topic. A multiset with five copies of `7` loses all five to `ms.erase(7)`.

**Order queries.** `lower_bound(x)` returns the first element that is not less than `x`. `upper_bound(x)` returns the first element that is strictly greater than `x`. If no such element exists, both return `end()`.

```cpp
set<int> s = {2, 5, 9, 14};

set<int>::iterator it = s.lower_bound(6);   // points to 9
set<int>::iterator jt = s.upper_bound(9);   // points to 14
```

For the **predecessor** of `x` — the largest element strictly less than `x` — call `lower_bound(x)` and step back if the iterator is not `begin()`. For the predecessor that may equal `x`, use `upper_bound(x)` and step back.

```cpp
set<int>::iterator it = s.lower_bound(x);
if (it != s.begin()) {
    --it;
    // *it is the largest element < x
}
```

The check order matters. Calling `prev(s.begin())` is undefined behaviour. Always compare with `begin()` first.

**Nearest neighbour.** To find the element closest to `x`, examine two candidates: the first element $\ge x$ and the last element $< x$. One of them is the answer. If both exist, compare their distances; if only one exists, it is the answer; if neither exists, the set is empty or all elements lie on one side.

```cpp
set<long long>::iterator it = s.lower_bound(x);
long long best = INF;
if (it != s.end()) best = min(best, *it - x);
if (it != s.begin()) {
    --it;
    best = min(best, x - *it);
}
```

This pattern appears in the first solved problem and in dozens of variants: nearest tower, closest price, smallest free room at least `k`, and the next event after a given time.

---

## 3. `set`, `multiset`, and `map`

`set<Key>` stores each key at most once, in sorted order. `multiset<Key>` stores duplicates. Both require the key type to be comparable with `<`, or a custom comparator.

`map<Key, Value>` stores unique keys and an associated value. It is an ordered dictionary: `m[key]` inserts a default value if the key is absent, while `m.find(key)` does not. `m.lower_bound(key)` and `m.upper_bound(key)` work exactly as they do for sets, and dereferencing the iterator gives a `pair<const Key, Value>`.

A `map` is the right container when every key carries data, such as an interval start carrying its end, a timestamp carrying an event count, or a name carrying a score. A `set` is the right container when only the key matters.

**Iteration order.** All three containers iterate in increasing key order. That is not an implementation detail; it is part of the interface. If you need descending order, either use `rbegin()` and `rend()`, or supply a comparator that reverses the order.

**Do not modify a key through an iterator.** The key in a `set` or `map` is const for a reason. Changing it would break the tree's ordering. To "update" a key, erase the old element and insert the new one. This is exactly what the third solved problem does with a task priority.

**Memory and speed.** A `set` of $2 \cdot 10^5$ integers is fine. A `set` of $10^6$ integers is usually fine too, but a hash set would be faster if you only need membership. Use the ordered container when you need order, and an unordered container when you do not.

---

## 4. Custom comparators

The default comparator is `less<Key>`, which uses `operator<`. For a `pair<int,int>`, that orders by the first coordinate and breaks ties by the second. For a struct, there is no default unless you provide `operator<` or a separate comparator.

A comparator is any callable that returns `true` when the first argument must come **before** the second. It must be a **strict weak ordering**:

1. `cmp(a, a)` is false.
2. If `cmp(a, b)` is true, then `cmp(b, a)` is false.
3. If `cmp(a, b)` and `cmp(b, c)` are true, then `cmp(a, c)` is true.
4. If neither `cmp(a, b)` nor `cmp(b, a)` is true, then `a` and `b` are equivalent, and that equivalence must be transitive.

Using `<=` instead of `<` violates the first rule. The tree may then behave unpredictably: duplicate inserts, lost elements, or infinite loops. This is not a theoretical warning. It is the most common comparator bug in contests.

For a task with a priority and an identifier, highest priority first and smaller identifier on ties:

```cpp
struct Task {
    int id;
    long long priority;
};

struct TaskCmp {
    bool operator()(const Task &a, const Task &b) const {
        if (a.priority != b.priority) return a.priority > b.priority;
        return a.id < b.id;
    }
};

set<Task, TaskCmp> tasks;
```

The comparator must be `const` and should take its arguments by const reference. The expression `a.priority > b.priority` gives descending priority; `a.id < b.id` gives ascending id as the tie-breaker.

For a set of pairs ordered by second coordinate and then first:

```cpp
struct BySecond {
    bool operator()(const pair<int,int> &a, const pair<int,int> &b) const {
        if (a.second != b.second) return a.second < b.second;
        return a.first < b.first;
    }
};

set<pair<int,int>, BySecond> events;
```

If two different keys compare equivalent, the set treats them as the same element. That is why the tie-breaker matters whenever the keys are not unique. For a `multiset`, equivalent keys are allowed and their relative order is unspecified but stable for the lifetime of the elements.

**Descending order.** `set<int, greater<int>>` orders from largest to smallest. `lower_bound` still means "first element not less than `x`" under the comparator, which in a descending set is the first element $\le x$ in the usual numeric sense. The names do not change; the order does. Read the comparator before trusting your intuition about `lower_bound`.

---

## 5. Ordered maps as interval stores

A particularly useful pattern is a `map<long long,long long>` that stores disjoint intervals. The key is the left endpoint, the value is the right endpoint, and the intervals are sorted by left endpoint. This structure answers:

- which interval contains position `x`?
- which intervals overlap `[l, r]`?
- what is the total length covered by at least one interval?
- after inserting `[l, r]`, which old intervals must be merged?

The insertion routine is the same every time:

1. Find the first interval whose start is at least `l`.
2. Step back once to catch an interval that starts before `l` but reaches into it.
3. Walk forward while intervals overlap or touch `[l, r]`.
4. Remove each absorbed interval, subtract its length from the total, and widen `[l, r]`.
5. Insert the merged interval and add its length to the total.

The fourth solved problem implements exactly this. The same skeleton solves "paint the fence", "merge overlapping meetings", "maintain covered segments", and "find the union of intervals after each update" with only small changes to the aggregate being maintained.

The key detail is the first step. `lower_bound(l)` gives the first interval starting at or after `l`, but the interval that contains `l` may start before it. That is why the code checks `prev(it)` before the merge loop. Forgetting that check creates gaps in the merged result that are visible only when a new interval starts inside an existing one.

---

## 6. Solved Problem 1 — The Nearest Signal

> **Statement.** A telecom company has $n$ signal towers on a straight road. Tower $i$ stands at position $x_i$, and all positions are distinct. The operations team performs $q$ operations:
>
> - `+ x` — install a new tower at position $x$; the position is guaranteed to be empty.
> - `- x` — remove the tower at position $x$; the tower is guaranteed to exist.
> - `? x` — report the distance from position $x$ to the nearest current tower, or `-1` if there are no towers.
>
> The first line contains $n$ and $q$. The second line contains the $n$ initial positions. The next $q$ lines contain one operation each. Here $0 \le n \le 2 \cdot 10^{5}$, $1 \le q \le 2 \cdot 10^{5}$, and $|x_i|, |x| \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

The set of tower positions changes, so a sorted array would make every insertion and deletion linear. A `set<long long>` keeps the positions ordered in $O(\log n)$ per update. For a query at `x`, the nearest tower is either the first position at least `x` or the last position below `x`. Those are exactly the two iterators around `lower_bound(x)`.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = (1LL << 62);

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    set<ll> pos;
    for (int i = 0; i < n; ++i) {
        ll x;
        scanf("%lld", &x);
        pos.insert(x);
    }

    while (q--) {
        char op;
        ll x;
        scanf(" %c %lld", &op, &x);
        if (op == '+') {
            pos.insert(x);
        } else if (op == '-') {
            pos.erase(x);
        } else {
            if (pos.empty()) {
                puts("-1");
                continue;
            }
            set<ll>::iterator it = pos.lower_bound(x);
            ll best = INF;
            if (it != pos.end()) best = min(best, *it - x);
            if (it != pos.begin()) {
                --it;
                best = min(best, x - *it);
            }
            printf("%lld\n", best);
        }
    }
    return 0;
}
```

**Input**

```text
5 10
-10 0 3 9 25
? 1
+ 5
? 1
- 0
? 1
? 100
- 25
? 100
+ 101
? 100
```

**Output**

```text
1
1
2
75
91
1
```

The first query sees a tower at `0`, one unit from position `1`; the tower at `3` is two units away. Adding `5` does not change that. Removing `0` makes `3` the nearest, at distance `2`. Position `100` is closest to `25` before the removal and to `9` after it, with distances `75` and `91`. Adding `101` makes the last query return `1`.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

The first trap is the empty set. `lower_bound` on an empty set returns `end()`, and stepping back from `begin()` is undefined behaviour. Check `pos.empty()` first, or check both iterator boundaries before dereferencing.

The second trap is the predecessor calculation. `*it - x` is non-negative for the successor, but `x - *it` is the correct non-negative distance for the predecessor. Writing `*it - x` after stepping back produces a negative answer. The two sides of `x` need different subtraction orders.

The third trap is erasing by value in a `multiset`; this problem uses a `set`, where erasing by value is fine because positions are unique. If the statement allowed two towers at the same position, the container would need to be a `multiset`, and `erase(x)` would remove every tower at `x` instead of one.

</details>

---

## 7. Solved Problem 2 — The Busy Terminal

> **Statement.** A bus terminal records $n$ buses. Bus $i$ arrives at time $l_i$ and leaves at time $r_i$; it occupies a platform during the half-open interval $[l_i, r_i)$. A bus that leaves at time $t$ and another that arrives at time $t$ can use the same platform, because the first is gone at the instant the second appears. Find the maximum number of buses that are present at the terminal at the same time.
>
> The first line contains $n$. The next $n$ lines contain $l_i$ and $r_i$. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le l_i < r_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Sort the buses by arrival time. Sweep through them in that order and keep a multiset of departure times for the buses currently at the terminal. Before adding the current bus, remove every departure time that is at most the current arrival time; those buses have already left. The size of the multiset after the insertion is the number of buses present at that instant, and the maximum over all insertions is the answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<pair<int, int>> buses(n);
    for (int i = 0; i < n; ++i)
        scanf("%d %d", &buses[i].first, &buses[i].second);
    sort(buses.begin(), buses.end());

    multiset<int> leaving;
    int best = 0;
    for (int i = 0; i < n; ++i) {
        int start = buses[i].first;
        int finish = buses[i].second;
        while (!leaving.empty() && *leaving.begin() <= start) {
            leaving.erase(leaving.begin());
        }
        leaving.insert(finish);
        best = max(best, (int)leaving.size());
    }
    printf("%d\n", best);
    return 0;
}
```

**Input**

```text
7
1 10
2 4
3 5
6 9
7 8
11 12
12 13
```

**Output**

```text
3
```

At time `3`, the buses `[1,10)`, `[2,4)`, and `[3,5)` are all present, so the answer is `3`. The later buses overlap at most two at a time.

**Complexity.** $O(n\log n)$ time and $O(n)$ memory.

### The trap

The endpoint convention is the first trap. This statement uses half-open intervals, so a bus leaving at `t` does not overlap one arriving at `t`. The removal condition is therefore `<= start`, not `< start`. Flip it and the sample may still pass while the judge fails on a chain of touching intervals.

The second trap is `leaving.erase(*leaving.begin())`. That erases **every** bus with that departure time, not just one. When several buses leave at the same time, the multiset loses all of them and the count becomes too small. Erase the iterator: `leaving.erase(leaving.begin())`.

The third trap is assuming the input is sorted. It is not. Sorting by arrival time is necessary.

</details>

---

## 8. Solved Problem 3 — The Priority Desk

> **Statement.** A support desk has $n$ open tickets. Ticket $i$ has identifier $i$ and priority $p_i$; a larger priority is more urgent. The desk performs $q$ operations:
>
> - `1 id p` — change the priority of ticket `id` to `p`; the ticket exists.
> - `2` — remove the most urgent open ticket and print its identifier; break ties by choosing the smaller identifier. If no ticket remains, print `-1`.
> - `3 id` — close ticket `id`; the ticket exists.
>
> The first line contains $n$ and $q$. The next $n$ lines contain `id` and its initial priority. The next $q$ lines contain the operations. Here $1 \le n,q \le 2 \cdot 10^{5}$ and $|p_i|, |p| \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

The desk always needs the maximum-priority ticket, but priorities can change and tickets can be deleted. A `priority_queue` cannot update or delete an arbitrary ticket without lazy tricks. A `set` with a custom comparator stores the tickets in exactly the required order and supports erase and insert in $O(\log n)$.

Keep an array `current[id]` with the priority currently stored in the set. To change a priority, erase the old `Task{id, current[id]}` and insert the new one. To close a ticket, erase its current task. To process the most urgent ticket, take `*tasks.begin()` and erase it.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

struct Task {
    int id;
    ll priority;
};

struct TaskCmp {
    bool operator()(const Task &a, const Task &b) const {
        if (a.priority != b.priority) return a.priority > b.priority;
        return a.id < b.id;
    }
};

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    vector<ll> current(n + 1, 0);
    vector<char> alive(n + 1, 0);
    set<Task, TaskCmp> tasks;

    for (int i = 0; i < n; ++i) {
        int id;
        ll p;
        scanf("%d %lld", &id, &p);
        current[id] = p;
        alive[id] = 1;
        tasks.insert(Task{id, p});
    }

    while (q--) {
        int type;
        scanf("%d", &type);
        if (type == 1) {
            int id;
            ll p;
            scanf("%d %lld", &id, &p);
            tasks.erase(Task{id, current[id]});
            current[id] = p;
            tasks.insert(Task{id, p});
        } else if (type == 2) {
            if (tasks.empty()) {
                puts("-1");
            } else {
                Task top = *tasks.begin();
                printf("%d\n", top.id);
                tasks.erase(tasks.begin());
                alive[top.id] = 0;
            }
        } else {
            int id;
            scanf("%d", &id);
            if (alive[id]) {
                tasks.erase(Task{id, current[id]});
                alive[id] = 0;
            }
        }
    }
    return 0;
}
```

**Input**

```text
4 8
1 50
2 70
3 70
4 20
2
1 2 90
2
3 1
2
2
2
2
```

**Output**

```text
2
2
3
4
-1
-1
```

Tickets `2` and `3` both have priority `70`, so the smaller identifier `2` is served first. Raising ticket `2` to `90` keeps it at the front. After closing ticket `1`, the desk serves `3`, then `4`, and then reports that the queue is empty twice.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

A comparator that returns `true` for equal elements — for example `a.priority <= b.priority` — violates strict weak ordering. The set can then lose elements or fail to find them. Use `>` for descending priority and a strict `<` tie-breaker.

The second trap is changing `current[id]` before erasing the old task. The set is ordered by the old priority, so erasing with the new value looks for an element that is not there; the old element survives and the desk serves the same ticket twice. Erase first, then update the array, then insert.

The third trap is modifying a key through an iterator. Keys in a set are const; `it->id = newId` does not compile, and casting away const would corrupt the tree. Erase and reinsert.

</details>

---

## 9. Solved Problem 4 — The Painted Fence

> **Statement.** A fence is marked with coordinates from $0$ to $10^{9}$. The painter performs $n$ operations. Operation $i$ paints every point in the half-open interval $[l_i, r_i)$. After each operation, report the total length of fence that has been painted at least once.
>
> The first line contains $n$. The next $n$ lines contain $l_i$ and $r_i$. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le l_i < r_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Maintain a map from the start of each painted segment to its end. The segments are disjoint and sorted by start. When a new segment arrives, find the first stored segment that could overlap it, step back once to catch a segment that starts earlier but reaches into the new one, and then absorb every segment that overlaps or touches. Keep a running `total` equal to the sum of the lengths of the stored segments.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n;
    scanf("%d", &n);
    map<ll, ll> segment;
    ll total = 0;

    for (int i = 0; i < n; ++i) {
        ll l, r;
        scanf("%lld %lld", &l, &r);

        map<ll, ll>::iterator it = segment.lower_bound(l);
        if (it != segment.begin()) {
            map<ll, ll>::iterator before = it;
            --before;
            if (before->second >= l) it = before;
        }

        while (it != segment.end() && it->first <= r) {
            l = min(l, it->first);
            r = max(r, it->second);
            total -= it->second - it->first;
            it = segment.erase(it);
        }

        segment[l] = r;
        total += r - l;
        printf("%lld\n", total);
    }
    return 0;
}
```

**Input**

```text
5
1 5
8 10
3 7
10 12
20 25
```

**Output**

```text
4
6
8
10
15
```

The first interval covers length `4`. The second brings the total to `6`. The third fills the gap between `1` and `5` and extends to `7`, so the union becomes `[1,7)` and the total is `8`. The fourth touches `[8,10)` at `10`, merging into `[8,12)` and raising the total to `10`. The last interval is disjoint, adding `5` for a final total of `15`.

**Complexity.** Each stored segment is inserted once and erased once, so the total work is $O(n\log n)$ time and $O(n)$ memory.

### The trap

The first trap is skipping the `prev` check. `lower_bound(l)` returns the first segment starting at or after `l`; if an existing segment starts before `l` and ends after `l`, it contains the new start and must be merged first. Without the check, the new segment is inserted inside the old one and the map no longer represents a disjoint union.

The second trap is forgetting to subtract the absorbed lengths before adding the merged length. The running total then counts the old segments twice. Subtract each erased segment's length, then add the length of the final merged interval.

The third trap is the endpoint convention. This statement uses half-open intervals, so `[1,5)` and `[5,8)` can merge into `[1,8)` and the length is still `7`. Using `it->first < r` instead of `<= r` keeps two touching segments separate. The length is still correct, but the map accumulates more nodes than necessary; in problems that also query containment, the separate pieces can produce wrong answers.

The fourth trap is `it = segment.erase(it)` versus `segment.erase(it)`. The latter invalidates `it`, and the next loop iteration dereferences a dead iterator.

</details>

---

## 10. Solved Problem 5 — The Tightest Gap

> **Statement.** A laboratory places $n$ sensors at distinct integer positions on a line. It performs $q$ operations:
>
> - `+ x` — add a sensor at position `x`; the position is guaranteed to be empty.
> - `- x` — remove the sensor at position `x`; the sensor is guaranteed to exist.
> - `?` — report the smallest distance between any two current sensors, or `-1` if fewer than two sensors remain.
>
> The first line contains $n$ and $q$. The second line contains the initial positions. The next $q$ lines contain one operation each. Here $1 \le n \le 2 \cdot 10^{5}$, $1 \le q \le 2 \cdot 10^{5}$, and $|x| \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Maintain two containers:

- `set<long long> points` — the current positions, kept sorted;
- `multiset<long long> gaps` — the distances between consecutive points, with duplicates allowed.

When a point is inserted between a left neighbour and a right neighbour, the gap between those neighbours disappears and two new gaps appear. When a point is deleted, the reverse happens. Because each update touches only the immediate neighbours, the total work is $O(\log n)$ per operation, and the answer to `?` is the smallest element of `gaps`.

The multiset is essential. Two different pairs of sensors can have the same distance, and removing one pair must not remove the other. Erase with `gaps.find(value)` and then `gaps.erase(iterator)`.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

void eraseOne(multiset<ll> &ms, ll value) {
    multiset<ll>::iterator it = ms.find(value);
    if (it != ms.end()) ms.erase(it);
}

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    set<ll> points;
    multiset<ll> gaps;

    for (int i = 0; i < n; ++i) {
        ll x;
        scanf("%lld", &x);
        points.insert(x);
    }
    for (set<ll>::iterator it = points.begin(); it != points.end(); ++it) {
        set<ll>::iterator nx = it;
        ++nx;
        if (nx != points.end()) gaps.insert(*nx - *it);
    }

    while (q--) {
        char op;
        scanf(" %c", &op);
        if (op == '?') {
            if (points.size() < 2) puts("-1");
            else printf("%lld\n", *gaps.begin());
            continue;
        }

        ll x;
        scanf("%lld", &x);
        set<ll>::iterator it = points.lower_bound(x);
        bool hasRight = (it != points.end());
        bool hasLeft = (it != points.begin());
        ll left = 0, right = 0;
        if (hasLeft) {
            set<ll>::iterator before = it;
            --before;
            left = *before;
        }
        if (hasRight) right = *it;

        if (op == '+') {
            if (hasLeft && hasRight) eraseOne(gaps, right - left);
            if (hasLeft) gaps.insert(x - left);
            if (hasRight) gaps.insert(right - x);
            points.insert(x);
        } else {
            set<ll>::iterator cur = points.find(x);
            set<ll>::iterator nx = cur;
            ++nx;
            bool hasNext = (nx != points.end());
            bool hasPrev = (cur != points.begin());
            ll prevValue = 0, nextValue = 0;
            if (hasPrev) {
                set<ll>::iterator pv = cur;
                --pv;
                prevValue = *pv;
            }
            if (hasNext) nextValue = *nx;

            if (hasPrev) eraseOne(gaps, x - prevValue);
            if (hasNext) eraseOne(gaps, nextValue - x);
            if (hasPrev && hasNext) gaps.insert(nextValue - prevValue);
            points.erase(cur);
        }
    }
    return 0;
}
```

**Input**

```text
4 9
1 10 20 30
?
+ 15
?
- 20
?
- 15
?
+ 40
?
```

**Output**

```text
9
5
5
9
9
```

The initial gaps are `9`, `10`, and `10`, so the minimum is `9`. Adding `15` splits the gap `10` between `10` and `20` into `5` and `5`, so the minimum becomes `5`. Removing `20` merges the gaps `5` and `10` into `15`; the minimum stays `5`. Removing `15` restores the gaps `9` and `20`, so the minimum is `9`. Adding `40` creates a gap of `10`, which is larger than `9`, so the final answer remains `9`.

**Complexity.** $O((n+q)\log n)$ time and $O(n)$ memory.

### The trap

The first trap is using `gaps.erase(value)` instead of erasing an iterator. If two pairs have the same distance, erasing by value removes both and the answer becomes too large. The helper `eraseOne` does the right thing.

The second trap is forgetting the gap between the new point's neighbours. When inserting `x` between `left` and `right`, the old gap `right-left` must be removed and both `x-left` and `right-x` must be added. When deleting `x`, the two adjacent gaps must be removed and `right-left` must be added. Missing any one of the three produces a multiset that no longer matches the points.

The third trap is the first and last point. A point at the beginning has no left neighbour; a point at the end has no right neighbour. Checking `hasLeft` and `hasRight` before dereferencing avoids walking off the set. The same care is needed when deleting the first or last element.

The fourth trap is answering `?` when there are fewer than two points. The gap multiset is empty, and `*gaps.begin()` is undefined behaviour. Check the size first.

</details>

---

## 11. Complexity at a glance

| Task | Structure | Time |
|---|---|---|
| Insert, erase, find one key | `set` / `map` | $O(\log n)$ |
| Predecessor or successor | `lower_bound` + iterator step | $O(\log n)$ |
| Nearest element to `x` | two candidates around `lower_bound` | $O(\log n)$ |
| Sweep with active end times | `multiset` | $O(n\log n)$ |
| Update a priority and extract the maximum | `set` with custom comparator | $O(\log n)$ per update |
| Maintain disjoint intervals | `map<start, end>` | $O(\log n)$ amortised per inserted interval |
| Dynamic minimum gap | `set` + `multiset` | $O(\log n)$ per update |

The amortised bound for the interval map is not per operation in the worst case if you count each absorbed interval separately, but each interval is inserted once and erased once, so the total over all operations is $O(n\log n)$.

At $n = 2 \cdot 10^{5}$, a set operation costs roughly a few hundred nanoseconds to a microsecond depending on the machine. The constant factor is larger than a sorted vector, but the asymptotic improvement is decisive once updates are interleaved with queries.

---

## 12. Unsolved problems

Five problems: a median, a calendar audit, a duplicate threshold, a k-th bid, and a rank board.

### 12.1 The Dynamic Median

> A stream of exam scores arrives one at a time. After each score, report the median of all scores seen so far. If the number of scores is even, report the smaller of the two middle values. The first line contains $n$, followed by $n$ integers. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le a_i \le 10^{9}$.

### 12.2 The Calendar Audit

> A calendar stores $n$ meetings, each as a half-open interval $[l_i, r_i)$. It then receives $q$ proposed meetings. For each proposal $[l, r)$, report whether it overlaps any existing meeting. Two meetings overlap if they share at least one point; touching endpoints do not overlap. A proposal that is accepted is added to the calendar. Here $1 \le n,q \le 2 \cdot 10^{5}$ and $0 \le l_i < r_i \le 10^{9}$.

### 12.3 The Duplicate Threshold

> A warehouse scans item codes one at a time. After each scan, report the largest number of times any single code has appeared. The first line contains $n$, followed by $n$ integer codes. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le a_i \le 10^{9}$.

### 12.4 The K-Th Bid

> An auction receives $n$ bids. Each bid is either an insertion of a value $x$, a deletion of one occurrence of $x$, or a query asking for the $k$-th smallest current bid. The first line contains $n$, followed by $n$ operations. Here $1 \le n \le 2 \cdot 10^{5}$, $0 \le x \le 10^{9}$, and every query has a valid $k$.

### 12.5 The Rank Board

> A competition has $n$ players. Each player has a score, and no two players have the same score. The board supports changing one player's score and asking for that player's rank, where rank $1$ is the highest score. The first line contains $n$ and $q$, followed by the initial scores. Each operation either updates a player's score or asks for a player's rank. Here $1 \le n,q \le 2 \cdot 10^{5}$ and all scores are distinct at all times.

Problem 12.1 is the two-heap or two-multiset pattern: keep the lower half in one ordered container and the upper half in another, and rebalance after every insertion. Problem 12.2 uses the interval map from Section 9: find the first interval starting at or after `l`, check its predecessor, and test overlap with at most two candidates. Problem 12.3 keeps a frequency map and a set of `(frequency, code)` pairs, updating both when a code is scanned.

Problem 12.4 needs order statistics, which a plain `multiset` does not provide. The standard contest options are a Fenwick tree over compressed values (Topic 09) or GNU's policy-based tree. Problem 12.5 is the same order-statistics idea with deletions and updates: a Fenwick tree over the current scores, or a policy-based tree keyed by score, answers each rank query in $O(\log n)$.

---

## Key Takeaways

1. A sorted array is optimal for static data; a balanced tree is the right choice when insertions and deletions are interleaved with queries.
2. `lower_bound(x)` gives the first element at least `x`; `upper_bound(x)` gives the first element greater than `x`.
3. The predecessor is one step before `lower_bound(x)`; check `begin()` before stepping back.
4. The nearest element to `x` is one of the two neighbours around `lower_bound(x)`.
5. `set` stores unique keys; `multiset` stores duplicates. `erase(value)` removes every copy from a multiset; erase an iterator to remove one.
6. Custom comparators must be strict weak orderings. Use `<` and a complete tie-breaker, never `<=`.
7. To update a key in a set or map, erase the old element and insert the new one.
8. A `map<start, end>` of disjoint intervals supports merging, containment, and total covered length in logarithmic time per inserted interval.
9. A set plus a multiset tracks the minimum gap under insertions and deletions by updating only the immediate neighbours.
10. When a problem needs the k-th smallest element under updates, a plain set is not enough; use a Fenwick tree or a policy-based tree.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| wrong nearest distance | subtracted in the wrong order for the predecessor | use `x - *it` on the left and `*it - x` on the right |
| crash on an empty set | dereferenced `end()` or `prev(begin())` | check `empty()` and compare with `begin()` |
| all duplicates disappeared | `multiset.erase(value)` | find an iterator and erase it |
| lost element after an update | changed the key before erasing the old one | erase old, update, insert new |
| set behaves unpredictably | comparator uses `<=` | use a strict `<` with a tie-breaker |
| interval contains a gap | skipped the `prev(lower_bound(l))` check | step back once before merging |
| total length too large | subtracted only the new overlap, not the absorbed intervals | subtract each erased interval's length |
| stale iterator after erase | used `erase(it)` and then `++it` | use `it = container.erase(it)` |
| minimum gap too large | erased all copies of a gap value | erase one iterator from the multiset |
| wrong answer on touching intervals | mixed `[l,r]` and `[l,r)` conventions | choose one convention and use it everywhere |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Nearest Signal | predecessor and successor around `lower_bound` | 6 |
| 2 | The Busy Terminal | sweep with a multiset of end times | 7 |
| 3 | The Priority Desk | custom comparator and erase/reinsert updates | 8 |
| 4 | The Painted Fence | interval map with union length | 9 |
| 5 | The Tightest Gap | set plus multiset under local updates | 10 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Dynamic Median | $n \le 2 \cdot 10^{5}$ | two ordered halves |
| 2 | The Calendar Audit | $n,q \le 2 \cdot 10^{5}$ | interval map with overlap test |
| 3 | The Duplicate Threshold | $n \le 2 \cdot 10^{5}$ | frequency map plus ordered pairs |
| 4 | The K-Th Bid | $n \le 2 \cdot 10^{5}$ | order-statistics tree or Fenwick |
| 5 | The Rank Board | $n,q \le 2 \cdot 10^{5}$ | order statistics with updates |

---

## Next Up

Sets order data by value. Stacks order data by **time**: the last thing pushed is the first thing popped, and that single rule produces monotonic stacks, bracket matching, expression evaluation, and the largest-rectangle algorithm. Topic 07 takes the container from this topic and changes the discipline from "sorted" to "most recent".
