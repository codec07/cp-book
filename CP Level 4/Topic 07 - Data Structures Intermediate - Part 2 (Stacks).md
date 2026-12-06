# Topic 07 — Data Structures Intermediate Part 2: Stacks

A stack is the simplest container in the book: one end, last in, first out. That simplicity is the point. When a problem has a natural "most recent unfinished thing" — an opening bracket, a taller building that has not yet found its answer, a price that still dominates the current window — the stack is not just an implementation choice. It is the shape of the problem.

This topic starts with the mechanics, then spends most of its length on the **monotonic stack**. That one pattern answers next-greater, previous-smaller, stock span, largest rectangle, and trapping rain water, all in linear time. The final section covers the other roles a stack plays: expression evaluation, undo, and building a queue from two stacks.

> **Prerequisites:** arrays, vectors, loops, and the idea of an index. No previous data-structure chapter is required.
>
> **You will be able to:** implement a stack from scratch and with `std::stack`; validate nested brackets; find the next or previous greater element in $O(n)$; compute the largest rectangle in a histogram; trap rainwater with a stack; evaluate a postfix expression; and recognise when a stack is the wrong tool.

---

## 1. Last in, first out

A stack supports three operations:

- `push(x)` — put `x` on top;
- `pop()` — remove the top element;
- `top()` — read the top element without removing it.

The order is **last in, first out** (LIFO). If you push `1`, then `2`, then `3`, the first pop returns `3`, then `2`, then `1`.

This is exactly the order of nested structure. The last bracket opened must be the first one closed. The most recent unresolved building is the one a new building should compare against. The most recent operator in an expression is the one that binds tightest. A stack models "the current innermost context", and that is why it appears in so many different-looking problems.

The call stack of a recursive function is the same idea: each call pushes a frame, and the most recent call returns first. An iterative depth-first search replaces the recursion with an explicit stack of vertices. Even the undo history of an editor is a stack: the most recent action is undone first.

A stack is a **restricted** container. You cannot access the middle, search efficiently, or iterate in insertion order. The restriction is useful: it forces the algorithm to remember only what is still unresolved. If a piece of information can never be needed again, a stack lets you discard it.

---

## 2. Implementing a stack

The simplest implementation is an array with a size counter:

```cpp
const int MAXN = 1000005;
int st[MAXN];
int top = 0;                 // number of elements

void push(int x) { st[top++] = x; }
void pop() { --top; }
int peek() { return st[top - 1]; }
bool empty() { return top == 0; }
```

This is faster than `std::stack` because it avoids a wrapper and, in the common pattern, the array can be reused. The invariant is that the valid elements are `st[0]` through `st[top-1]`. Calling `pop` or `peek` when `top == 0` is a bug, exactly like dereferencing an empty vector.

The standard container adapter is:

```cpp
stack<int> st;
st.push(3);
st.push(7);
int x = st.top();   // 7
st.pop();
bool e = st.empty();
int s = (int)st.size();
```

`std::stack` is an adapter over `deque` by default. It has no iterators and no `operator[]`. That is deliberate: the interface prevents you from doing anything a stack should not do. If you need to inspect the whole contents, you probably need a vector or a different algorithm.

For a monotonic stack, store **indices**, not values. The index gives you both the value (`h[i]`) and the position needed to compute a width or a distance. Storing only the value loses the position, and reconstructing it later is usually impossible.

```cpp
stack<int> st;
for (int i = 0; i < n; ++i) {
    while (!st.empty() && h[st.top()] <= h[i]) st.pop();
    // st.top() is the nearest index to the left with height > h[i]
    st.push(i);
}
```

The stack is always sorted by the values it stores: increasing, decreasing, or nondecreasing depending on the comparison. That is the "monotonic" in monotonic stack. When a new element arrives, everything that can no longer be useful is popped, and the new element becomes the most recent candidate.

---

## 3. Matching and parsing

The canonical stack problem is bracket matching. Scan left to right:

- on an opening bracket, push it;
- on a closing bracket, the stack must be nonempty and its top must be the matching opening bracket; then pop.

If the stack is empty at the end, and every closing bracket found a partner, the sequence is balanced. If a closing bracket arrives with the wrong top or with an empty stack, it is not.

```cpp
bool balanced(const string &s) {
    stack<char> st;
    for (size_t i = 0; i < s.size(); ++i) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') {
            st.push(c);
        } else {
            if (st.empty()) return false;
            char open = st.top();
            st.pop();
            if (c == ')' && open != '(') return false;
            if (c == ']' && open != '[') return false;
            if (c == '}' && open != '{') return false;
        }
    }
    return st.empty();
}
```

The same skeleton validates XML tags, nested comments, and matched parentheses in an arithmetic expression. The only change is what counts as an opening token and what counts as its partner.

A useful alternative is to push the **expected closing** character instead of the opening one. On `'('`, push `')'`; on `'['`, push `']'`; on `'{'`, push `'}'`. Then every closing character only has to match the top, with no switch. This is shorter and less error-prone.

Parsing expressions uses the same discipline. In postfix notation, operands are pushed and an operator pops its two operands, computes, and pushes the result. In infix-to-postfix conversion, the stack holds operators whose precedence is still unresolved. The common idea is that the most recent unresolved symbol is on top.

---

## 4. Solved Problem 1 — The Balanced Ledger

> **Statement.** A ledger uses three kinds of brackets: round `()`, square `[]`, and curly `{}`. A line is **balanced** if every opening bracket has a matching closing bracket of the same kind, the pairs are properly nested, and no closing bracket appears without an opening one. Given a line of length $n$, print `YES` if it is balanced and `NO` otherwise.
>
> The first line contains the string. Here $1 \le n \le 10^{6}$, and the string contains only the six bracket characters.

<details>
<summary>Solution</summary>

### Why this approach

The most recently opened bracket must be the next one closed. That is exactly LIFO order. Push every opening bracket and, on a closing bracket, check the top of the stack. If the stack is empty or the top does not match, the line is invalid. At the end, a nonempty stack means some opening bracket was never closed.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    char s[1000005];
    scanf("%s", s);
    stack<char> st;
    bool ok = true;

    for (int i = 0; s[i] != '\0'; ++i) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') {
            st.push(c);
        } else {
            if (st.empty()) {
                ok = false;
                break;
            }
            char open = st.top();
            st.pop();
            if (c == ')' && open != '(') ok = false;
            if (c == ']' && open != '[') ok = false;
            if (c == '}' && open != '{') ok = false;
            if (!ok) break;
        }
    }
    if (!st.empty()) ok = false;
    puts(ok ? "YES" : "NO");
    return 0;
}
```

**Input**

```text
{[()()]}
```

**Output**

```text
YES
```

The opening sequence is `{`, `[`, `(`. The first `)` matches the `(`, the next `)` matches the second `(` after its own `(`, the `]` matches `[`, and the final `}` matches `{`. The stack is empty at the end.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

The first trap is checking the top before checking whether the stack is empty. A line that starts with `)` crashes or reads garbage. Test `st.empty()` first.

The second trap is ignoring the bracket type. A stack that only counts openings accepts `(]` as balanced. The top must match the closing character exactly.

The third trap is forgetting the final check. The line `((` has no invalid closing bracket, but two opening brackets remain. The stack must be empty after the scan.

The fourth trap is the input size. A recursive parser can overflow the call stack on $10^6$ nested brackets; the explicit stack is both simpler and safer.

</details>

---

## 5. The monotonic stack

The monotonic stack is the workhorse of this topic. It maintains a stack of indices whose values are monotonic — usually decreasing from bottom to top. When a new value arrives, pop every element that the new value dominates, because those elements have now found their answer or can never be the answer again.

The standard template for **next greater element to the right**:

```cpp
vector<int> nextGreater(const vector<int> &a) {
    int n = (int)a.size();
    vector<int> ans(n, -1);
    stack<int> st;
    for (int i = n - 1; i >= 0; --i) {
        while (!st.empty() && a[st.top()] <= a[i]) st.pop();
        if (!st.empty()) ans[i] = st.top();
        st.push(i);
    }
    return ans;
}
```

Why does this work? The stack contains indices to the right of `i` in decreasing order of value. Any index with value at most `a[i]` cannot be the next greater element for `i`, and it also cannot be the next greater element for any earlier position that sees `a[i]` first. Popping it is safe. The remaining top is the nearest index to the right with a strictly greater value.

The same template with the comparison reversed gives the next **smaller** element. Scanning left to right gives the **previous** greater or smaller element. The direction and the comparison are the only two decisions; the rest is identical.

**Each index is pushed once and popped at most once.** The inner `while` loop may look quadratic, but across the whole scan it performs at most $n$ pops. The total time is $O(n)$, not $O(n^2)$.

**Strict versus non-strict.** The comparison in the `while` decides how ties are handled. For "strictly greater", pop `<= a[i]`. For "greater or equal", pop `< a[i]`. The difference matters when equal values appear and the problem asks for the nearest strictly greater element versus the nearest element that is at least as large.

**Span.** The stock span of day `i` is the number of consecutive days ending at `i` whose price is at most `price[i]`. It is the distance to the previous strictly greater price. A monotonic stack of indices computes all spans in one pass:

```cpp
for (int i = 0; i < n; ++i) {
    while (!st.empty() && price[st.top()] <= price[i]) st.pop();
    span[i] = st.empty() ? i + 1 : i - st.top();
    st.push(i);
}
```

The same idea appears in "how many days until a warmer temperature", "the nearest smaller value to the left", and "the largest rectangle" in the next section.

---

## 6. Solved Problem 2 — The Next Taller Tower

> **Statement.** A city builds $n$ towers in a line. Tower $i$ has height $h_i$. For each tower, find the nearest tower to its right that is strictly taller. Print its 1-based index, or `0` if no such tower exists.
>
> The first line contains $n$. The second line contains $h_1, \dots, h_n$. Here $1 \le n \le 2 \cdot 10^{5}$ and $1 \le h_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Scan from right to left and maintain a stack of indices whose heights are strictly decreasing from bottom to top. Before pushing tower `i`, pop every tower whose height is at most `h_i`: it cannot be the next taller tower for `i`, and it cannot be the answer for any tower to the left of `i` either, because `i` is closer and at least as tall. The remaining top is the nearest tower to the right that is strictly taller.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> h(n);
    for (int i = 0; i < n; ++i) scanf("%d", &h[i]);

    vector<int> ans(n, 0);
    stack<int> st;
    for (int i = n - 1; i >= 0; --i) {
        while (!st.empty() && h[st.top()] <= h[i]) st.pop();
        if (!st.empty()) ans[i] = st.top() + 1;
        st.push(i);
    }

    for (int i = 0; i < n; ++i)
        printf("%d%c", ans[i], i + 1 == n ? '\n' : ' ');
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
3 3 5 5 6 0 8 0
```

For the first tower, height `3`, the nearest taller tower is the `4` at index `3`. For the second tower, height `1`, that same `4` is the answer. The `4` finds the `5` at index `5`, the next `1` also finds the `5`, and the `5` finds the `9`. The `9` has no taller tower, the `2` finds the `6` at index `8`, and the final `6` has nothing to its right.

**Complexity.** $O(n)$ time and $O(n)$ memory. Each index enters and leaves the stack once.

### The trap

The comparison must be `<=` for a **strictly** taller tower. If you pop only when `h[top] < h[i]`, a tower of equal height remains on the stack and the algorithm reports it as "taller", which is false. Conversely, if the problem asks for "at least as tall", the comparison should be `<`.

The second trap is scanning in the wrong direction. Scanning left to right with a decreasing stack gives the previous greater element, not the next one. Both are useful, but they answer different questions.

The third trap is storing heights instead of indices. The answer needs the position, and the distance or width calculations in the next problems need it too. Store indices.

</details>

---

## 7. Largest rectangle in a histogram

The largest-rectangle problem asks for the largest area of an axis-aligned rectangle that fits entirely under a histogram of unit-width bars. The rectangle's height is the minimum bar in its span, and its width is the span length.

For each bar `i`, the best rectangle whose minimum is exactly `h[i]` extends left to the first strictly smaller bar and right to the first strictly smaller bar. If those boundaries are `L[i]` and `R[i]`, the area is

$$
h[i] \cdot (R[i] - L[i] - 1).
$$

A monotonic increasing stack finds both boundaries in one pass. The standard implementation uses a sentinel bar of height `0` at both ends, which forces every remaining bar to be popped at the end.

```cpp
long long largestRectangle(vector<long long> h) {
    int n = (int)h.size();
    h.insert(h.begin(), 0);
    h.push_back(0);
    stack<int> st;
    long long best = 0;
    for (int i = 0; i < (int)h.size(); ++i) {
        while (!st.empty() && h[st.top()] > h[i]) {
            int heightIndex = st.top();
            st.pop();
            long long width = i - st.top() - 1;
            best = max(best, h[heightIndex] * width);
        }
        st.push(i);
    }
    return best;
}
```

The sentinels remove two special cases. Without them, the code needs separate handling for bars that are never popped and for the left boundary of the first bar. With them, every bar is popped by a strictly smaller bar and the width formula is uniform.

**Why the width is `i - st.top() - 1`.** When bar `heightIndex` is popped by bar `i`, the new top of the stack is the nearest bar to the left with height at most `h[heightIndex]`. The first strictly smaller bar on the right is `i`. The bars strictly between them form the widest rectangle of height `h[heightIndex]`.

**Equal heights.** Using `>` instead of `>=` keeps equal bars on the stack and lets the rightmost equal bar compute the full width. Both choices can be made correct, but the width formula and the boundary definition must agree. The sentinel version above is the least error-prone.

---

## 8. Solved Problem 3 — The Largest Poster

> **Statement.** A wall is divided into $n$ adjacent columns of width $1$. Column $i$ has height $h_i$. A rectangular poster must fit entirely inside the wall; its bottom edge lies on the ground and its top edge is horizontal. Find the maximum possible area of the poster.
>
> The first line contains $n$. The second line contains $h_1, \dots, h_n$. Here $1 \le n \le 2 \cdot 10^{5}$ and $1 \le h_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

For every column, consider the tallest rectangle whose minimum height is exactly that column's height. The rectangle can extend left and right until it meets a strictly shorter column. A monotonic increasing stack finds those two boundaries in linear time. Adding a zero-height sentinel at each end forces every column to be popped and keeps the width calculation uniform.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n;
    scanf("%d", &n);
    vector<ll> h(n + 2, 0);
    for (int i = 1; i <= n; ++i) scanf("%lld", &h[i]);

    stack<int> st;
    st.push(0);
    ll best = 0;
    for (int i = 1; i <= n + 1; ++i) {
        while (h[st.top()] > h[i]) {
            int idx = st.top();
            st.pop();
            ll width = i - st.top() - 1;
            best = max(best, h[idx] * width);
        }
        st.push(i);
    }
    printf("%lld\n", best);
    return 0;
}
```

**Input**

```text
6
2 1 5 6 2 3
```

**Output**

```text
10
```

The best rectangle uses columns `3` and `4`, whose heights are `5` and `6`. The minimum is `5`, the width is `2`, and the area is `10`. The rectangle of height `2` across columns `3` through `6` has area `8`, and the rectangle of height `1` across the whole wall has area `6`.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

The first trap is using a 32-bit integer for the area. With $n = 2 \cdot 10^{5}$ and $h_i = 10^{9}$, the area can reach $2 \cdot 10^{14}$. Use `long long`.

The second trap is the width formula. When a bar is popped, the new stack top is the nearest smaller bar on the left, not the popped bar itself. The width is `i - st.top() - 1`; using `i - idx` undercounts by the bars between the left boundary and the popped bar.

The third trap is the sentinel. Without the right sentinel, bars that are still on the stack at the end are never evaluated. Without the left sentinel, the width for the first bar is off by one. Add both and start the stack with index `0`.

The fourth trap is mixing `>` and `>=`. With duplicate heights, the wrong comparison can assign the full width to a bar that was popped too early or too late. Choose one convention and test it on a histogram where all bars have the same height.

</details>

---

## 9. Trapping rain water with a stack

Given a histogram of unit-width bars, water trapped after rain is the total volume above the bars and below the water line. At each position, the water height is the minimum of the tallest bar to the left and the tallest bar to the right, minus the bar's own height.

A stack of indices with decreasing heights computes the total directly. When the current bar is taller than the bar on top, water can be trapped above the popped bar between the current bar and the new top.

```cpp
long long trappedWater(const vector<long long> &h) {
    stack<int> st;
    long long water = 0;
    for (int i = 0; i < (int)h.size(); ++i) {
        while (!st.empty() && h[st.top()] < h[i]) {
            int bottom = st.top();
            st.pop();
            if (st.empty()) break;
            int left = st.top();
            long long width = i - left - 1;
            long long height = min(h[left], h[i]) - h[bottom];
            water += width * height;
        }
        st.push(i);
    }
    return water;
}
```

The stack stores a decreasing sequence of heights. When `h[i]` is taller than the top, the top becomes the bottom of a basin. The new top is the left wall, `i` is the right wall, and the water above `bottom` has height `min(left, right) - bottom`. The width is the number of columns between the walls.

Each bar is pushed once and popped once, so the total time is $O(n)$. The two-pointer solution is also $O(n)$ and uses $O(1)$ extra space; the stack version is easier to generalise to problems that ask for the volume of each basin or the number of filled cells.

---

## 10. Solved Problem 4 — The Rain Catcher

> **Statement.** A terrain is described by $n$ columns of width $1$. Column $i$ has height $h_i$. After heavy rain, water collects in the valleys. Find the total number of unit squares of water trapped above the terrain.
>
> The first line contains $n$. The second line contains $h_1, \dots, h_n$. Here $1 \le n \le 2 \cdot 10^{5}$ and $0 \le h_i \le 10^{9}$.

<details>
<summary>Solution</summary>

### Why this approach

Maintain a stack of indices with nonincreasing heights. When the current column is taller than the top, the top is the floor of a basin. The element below it on the stack is the left wall and the current column is the right wall. The water added is the basin width times the difference between the lower wall and the floor. Pop the floor and continue, because the current column may close several basins at different heights.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n;
    scanf("%d", &n);
    vector<ll> h(n);
    for (int i = 0; i < n; ++i) scanf("%lld", &h[i]);

    stack<int> st;
    ll water = 0;
    for (int i = 0; i < n; ++i) {
        while (!st.empty() && h[st.top()] < h[i]) {
            int bottom = st.top();
            st.pop();
            if (st.empty()) break;
            int left = st.top();
            ll width = i - left - 1;
            ll height = min(h[left], h[i]) - h[bottom];
            water += width * height;
        }
        st.push(i);
    }
    printf("%lld\n", water);
    return 0;
}
```

**Input**

```text
12
0 1 0 2 1 0 1 3 2 1 2 1
```

**Output**

```text
6
```

There are three basins. The single column at index `2` holds `1` unit between the bars of height `1` and `2`. The long valley between the bar of height `2` at index `3` and the bar of height `3` at index `7` holds `1 + 2 + 1 = 4` units. The small depression between the two bars of height `2` at indices `8` and `10` holds `1` unit. The total is `1 + 4 + 1 = 6`.

**Complexity.** $O(n)$ time and $O(n)$ memory.

### The trap

The first trap is adding water before checking that a left wall exists. After popping the bottom, the stack may be empty; there is no basin, and `st.top()` is invalid. Break or skip in that case.

The second trap is using `<=` instead of `<` in the while condition. Equal heights do not create a new basin boundary. Using `<=` pops equal bars and can overcount water that is already accounted for. The strict `<` keeps the left wall in place.

The third trap is the height formula. The water above the floor is `min(h[left], h[i]) - h[bottom]`, not `min(h[left], h[i])`. The floor itself occupies space and must be subtracted.

The fourth trap is overflow. The number of unit squares can be $O(n \cdot \max h)$, up to $2 \cdot 10^{14}$ here. Use `long long`.

</details>

---

## 11. Expression evaluation

Postfix notation writes the operator after its operands: `3 4 +` means `3 + 4`. It needs no parentheses, because the order of operations is encoded by the order of the tokens. A stack evaluates it in one left-to-right pass:

- a number is pushed;
- an operator pops the right operand, then the left operand, computes, and pushes the result.

The operand order matters for subtraction and division. If the stack top is `b` and the next element is `a`, the expression is `a - b`, not `b - a`.

```cpp
stack<long long> st;
for (each token) {
    if (token is a number) {
        st.push(value);
    } else {
        long long b = st.top(); st.pop();
        long long a = st.top(); st.pop();
        if (token == "+") st.push(a + b);
        if (token == "-") st.push(a - b);
        if (token == "*") st.push(a * b);
        if (token == "/") st.push(a / b);
    }
}
return st.top();
```

The same stack idea converts infix to postfix. Operators are pushed onto a stack, and before pushing a new operator, every operator on top with greater or equal precedence is popped to the output. Parentheses temporarily suspend the rule. This is the shunting-yard algorithm; it is worth knowing, but most contests give you postfix directly or ask only for evaluation.

**Division and negative numbers.** C++ integer division truncates toward zero. If the statement does not guarantee exact division, define the rounding rule explicitly. If negative operands are possible, token parsing must distinguish a minus sign from a subtraction operator; a whitespace-separated token format avoids the ambiguity entirely.

---

## 12. Solved Problem 5 — The Postfix Machine

> **Statement.** A calculator reads a postfix expression whose operands are non-negative integers and whose operators are `+`, `-`, `*`, and `/`. Division is exact: the dividend is always divisible by the divisor. Every intermediate value fits in a signed 64-bit integer. Evaluate the expression.
>
> The input is a single line of space-separated tokens. It contains at most $2 \cdot 10^{5}$ tokens, every operand is at most $10^{9}$, and no division by zero occurs.

<details>
<summary>Solution</summary>

### Why this approach

A stack holds the values of the operands seen so far. A number is pushed. An operator pops the right operand and then the left operand, applies the operation in the correct order, and pushes the result. At the end, the single remaining value is the answer.

### Solution

```cpp
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    stack<ll> st;
    string token;
    while (cin >> token) {
        if (token.size() == 1 &&
            (token[0] == '+' || token[0] == '-' ||
             token[0] == '*' || token[0] == '/')) {
            ll b = st.top(); st.pop();
            ll a = st.top(); st.pop();
            if (token[0] == '+') st.push(a + b);
            else if (token[0] == '-') st.push(a - b);
            else if (token[0] == '*') st.push(a * b);
            else st.push(a / b);
        } else {
            st.push((ll)atoll(token.c_str()));
        }
    }
    printf("%lld\n", st.top());
    return 0;
}
```

**Input**

```text
15 7 1 1 + - / 3 * 2 1 1 + + -
```

**Output**

```text
5
```

The inner `1 1 +` becomes `2`; `7 - 2` becomes `5`; `15 / 5` becomes `3`; `3 * 3` becomes `9`. The second inner `1 1 +` becomes `2`; `2 + 2` becomes `4`; and `9 - 4` becomes `5`.

**Complexity.** $O(t)$ time and $O(t)$ memory for $t$ tokens.

### The trap

The first trap is operand order. For `-` and `/`, the first pop is the right operand and the second is the left. Swapping them produces `b - a` or `b / a`, which is a different answer. The sample is designed so that the mistake changes the result.

The second trap is token classification. A negative number such as `-5` begins with `-`, but it is not the subtraction operator. If the input permits negative operands, check whether the token has more than one character or whether the next character is a digit before treating `-` as an operator. This statement uses non-negative operands, so every single-character `-` is an operator.

The third trap is overflow in multiplication. Two operands near $10^{9}$ produce $10^{18}$, which fits `long long` but not `int`. The statement guarantees that the final and intermediate values fit, but the implementation must still use 64-bit arithmetic.

The fourth trap is an empty or malformed expression. The statement guarantees a valid expression, but in a more defensive implementation, check that the stack has at least two operands before applying an operator and exactly one value at the end.

</details>

---

## 13. Other stack patterns

**Minimum stack.** A stack that supports `push`, `pop`, `top`, and `getMin` in $O(1)$ can store pairs `(value, currentMinimum)`. The minimum at each level is the minimum of the new value and the previous level's minimum. Popping restores the previous minimum automatically.

**Queue from two stacks.** A queue can be built from an input stack and an output stack. Push onto the input stack. To pop, if the output stack is empty, move every element from the input stack to the output stack, reversing the order; then pop from the output stack. Each element moves at most twice, so the amortised cost per operation is $O(1)$.

**Removing adjacent duplicates.** Scan left to right with a stack. If the top equals the current character, pop; otherwise push. The stack holds the final string. This is the same "most recent unresolved context" idea as bracket matching.

**Iterative DFS.** Replace the recursion stack with an explicit stack of vertices. Push the start, pop a vertex, mark it, and push its unvisited neighbours. The order of traversal may differ from recursive DFS if neighbours are pushed in a different order, but the reachable set is the same.

**Undo.** An editor pushes every action onto a stack. Undo pops the most recent action and reverses it. Redo needs a second stack. The pattern is exactly LIFO, and the bounded history is a stack with a maximum depth.

---

## 14. Complexity at a glance

| Task | Structure | Time | Memory |
|---|---|---|---|
| Bracket matching | stack of opening brackets | $O(n)$ | $O(n)$ |
| Next greater element | monotonic stack of indices | $O(n)$ | $O(n)$ |
| Previous smaller element | monotonic stack, left to right | $O(n)$ | $O(n)$ |
| Stock span | monotonic stack of prices | $O(n)$ | $O(n)$ |
| Largest rectangle in a histogram | monotonic stack with sentinels | $O(n)$ | $O(n)$ |
| Trapping rain water | monotonic stack of heights | $O(n)$ | $O(n)$ |
| Postfix evaluation | operand stack | $O(t)$ | $O(t)$ |
| Queue from two stacks | two stacks | $O(1)$ amortised | $O(n)$ |
| Minimum stack | stack of pairs | $O(1)$ per operation | $O(n)$ |

The linear bounds are not accidental. A monotonic stack pushes each index once and pops it at most once, so the total number of stack operations is at most $2n$. The inner loop is amortised, not ignored.

---

## 15. Unsolved problems

Five problems: a stock span, a sum of subarray minima, a bracket repair, a queue from two stacks, and an adjacent purge.

### 15.1 The Stock Span

> A stock has a price on each of $n$ consecutive days. The span of day $i$ is the number of consecutive days ending at day $i$ for which the price was at most the price on day $i$. Print the span for every day. Here $1 \le n \le 2 \cdot 10^{5}$ and $1 \le p_i \le 10^{9}$.

### 15.2 The Subarray Minimum Sum

> Given an array of $n$ positive integers, compute the sum of the minimum value over every contiguous subarray, modulo $10^{9}+7$. Here $1 \le n \le 2 \cdot 10^{5}$ and $1 \le a_i \le 10^{9}$.

### 15.3 The Bracket Repair

> A string consists only of `(` and `)`. In one operation you may insert one bracket anywhere. Find the minimum number of insertions needed to make the string balanced. Here $1 \le n \le 10^{6}$.

### 15.4 The Two-Stack Queue

> Implement a queue that supports `push x`, `pop`, and `front` using only two stacks. The first line contains $q$ operations. A `pop` or `front` is never called on an empty queue. Here $1 \le q \le 2 \cdot 10^{5}$.

### 15.5 The Adjacent Purge

> A string is processed by repeatedly deleting any pair of adjacent equal characters. After a deletion, the characters on either side become adjacent and may also be deleted. Find the final string after no more deletions are possible. Here $1 \le n \le 10^{6}$.

Problem 15.1 is the span template from Section 5: pop while the top price is at most the current price, then the span is the distance to the new top. Problem 15.2 uses the same boundaries as the largest rectangle: each element is the minimum of the subarrays that lie between its previous smaller and next smaller elements, so its total contribution is `a[i] * (i - left) * (right - i)`.

Problem 15.3 is a single pass with a counter or a stack: an unmatched closing bracket needs one insertion, and every unmatched opening bracket at the end needs one. Problem 15.4 is the two-stack queue from Section 13. Problem 15.5 is the adjacent-duplicate stack: push a character unless it equals the top, in which case pop.

---

## Key Takeaways

1. A stack is LIFO: the most recent unresolved item is the one on top.
2. Store indices, not values, in a monotonic stack; the index carries both the value and the position.
3. The monotonic stack pushes each index once and pops it at most once, so it is $O(n)$.
4. For the next greater element, pop while the top is at most the current value; the remaining top is the answer.
5. The largest rectangle in a histogram is the maximum of `height[i] * (right - left - 1)` over all bars.
6. Sentinels of height zero at both ends remove the special cases for the first and last bar.
7. Trapping rain water with a stack adds `(min(left, right) - bottom) * width` for each popped floor.
8. In postfix evaluation, the first pop is the right operand and the second is the left.
9. A queue can be built from two stacks with amortised $O(1)$ operations.
10. If the problem needs the middle of the collection, a stack is the wrong container.

---

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| crash on `)` | popped or read an empty stack | check `empty()` before `top()` |
| `(]` accepted | only counted brackets, ignored type | match the exact opening character |
| `((` accepted | forgot the final stack check | require the stack to be empty at the end |
| next greater uses an equal tower | popped only `<` instead of `<=` | use `<=` for strictly greater |
| wrong direction | scanned left to right for next greater | scan right to left |
| rectangle area too small | width calculated as `i - idx` | use `i - st.top() - 1` |
| last bars never evaluated | no right sentinel | add a zero bar at both ends |
| water overcounted | used `<=` in the basin loop | use strict `<` |
| water counted without a left wall | did not check `st.empty()` after popping | break when the stack is empty |
| postfix subtraction reversed | popped left before right | first pop is `b`, second is `a` |
| area or water overflows | used `int` | use `long long` |

---

## Practice Problems

**Solved in this topic**

| # | Problem | What it really asks | Section |
|---|---|---|---|
| 1 | The Balanced Ledger | nested bracket matching | 4 |
| 2 | The Next Taller Tower | next greater element to the right | 6 |
| 3 | The Largest Poster | largest rectangle in a histogram | 8 |
| 4 | The Rain Catcher | trapped water with a monotonic stack | 10 |
| 5 | The Postfix Machine | postfix expression evaluation | 12 |

**Unsolved**

| # | Problem | Bound | Intended shape |
|---|---|---|---|
| 1 | The Stock Span | $n \le 2 \cdot 10^{5}$ | previous greater distance |
| 2 | The Subarray Minimum Sum | $n \le 2 \cdot 10^{5}$ | previous and next smaller |
| 3 | The Bracket Repair | $n \le 10^{6}$ | unmatched-open counter |
| 4 | The Two-Stack Queue | $q \le 2 \cdot 10^{5}$ | two stacks, amortised transfer |
| 5 | The Adjacent Purge | $n \le 10^{6}$ | stack of final characters |

---

## Next Up

Stacks remember the most recent unresolved element. Sliding windows forget everything that has left the window. Topic 08 combines the two ideas: a deque keeps the maximum or minimum of the current window, while two pointers expand and shrink the window to maintain a property. The monotonic discipline is the same; only the lifetime of an element changes.
