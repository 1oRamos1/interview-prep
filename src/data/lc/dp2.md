## unique-paths
רובוט בפינה השמאלית העליונה של רשת `m×n` זז רק ימינה או למטה. בכמה מסלולים שונים הוא יכול להגיע לפינה הימנית התחתונה?

**דוגמה:** `m = 3, n = 7` → `28`

@hint
לכל תא מגיעים מלמעלה או משמאל.

@solution
`dp[c] += dp[c-1]`, שורה אחר שורה. זה גם `C(m+n-2, m-1)`.
```python
def unique_paths(m, n):
    dp = [1] * n
    for _ in range(1, m):
        for c in range(1, n):
            dp[c] += dp[c - 1]
    return dp[-1]
```
**סיבוכיות:** זמן O(m·n), זיכרון O(n).

## longest-common-subsequence
החזר את האורך של תת-הסדרה המשותפת הארוכה ביותר לשתי מחרוזות. התווים צריכים להופיע באותו סדר, אבל לא בהכרח ברצף.

**דוגמה:** `"abcde", "ace"` → `3`

@hint
`dp[i][j]` = ה-LCS של `a[:i]` ו-`b[:j]`. אם התווים שווים מוסיפים 1 לאלכסון, אחרת לוקחים את המקסימום משמאל או מלמעלה.

@solution
```python
def longest_common_subsequence(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[-1][-1]
```
**סיבוכיות:** זמן O(n·m), זיכרון O(n·m). אפשר לצמצם ל-O(m).

## best-time-to-buy-and-sell-stock-with-cooldown
מותר לבצע כמה עסקאות שרוצים, אבל אחרי כל מכירה חייבים לחכות יום אחד (cooldown) לפני הקנייה הבאה. מה הרווח המקסימלי?

**דוגמה:** `[1,2,3,0,2]` → `3`: קונים, מוכרים, cooldown, קונים, מוכרים.

@hint
שלושה מצבים בסוף כל יום: מחזיק מניה, מכר היום, או בלי מניה ופנוי לקנות.

@solution
`hold` = מחזיק מניה. `sold` = מכר היום. `rest` = בלי מניה ומותר לקנות. מעדכנים את שלושתם בכל יום.
```python
def max_profit_cooldown(prices):
    hold, sold, rest = float("-inf"), 0, 0
    for p in prices:
        hold, sold, rest = max(hold, rest - p), hold + p, max(rest, sold)
    return max(sold, rest)
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## coin-change-ii
בהינתן מטבעות (כל אחד בכמות לא מוגבלת) וסכום, בכמה **צירופים** שונים אפשר להרכיב את הסכום? הסדר לא משנה.

**דוגמה:** `amount = 5, coins = [1,2,5]` → `4`

@hint
הלולאה החיצונית רצה על המטבעות. כך כל צירוף נספר פעם אחת ולא בכל סדר אפשרי.

@solution
```python
def change(amount, coins):
    dp = [1] + [0] * amount
    for c in coins:
        for a in range(c, amount + 1):
            dp[a] += dp[a - c]
    return dp[amount]
```
**סיבוכיות:** זמן O(amount·k), זיכרון O(amount).

## target-sum
לפני כל מספר במערך שמים `+` או `-`. בכמה דרכים התוצאה יוצאת `target`?

**דוגמה:** `nums = [1,1,1,1,1], target = 3` → `5`

@hint
מילון מסכום → מספר הדרכים להגיע אליו, שמתעדכן איבר אחרי איבר.

@solution
```python
from collections import Counter

def find_target_sum_ways(nums, target):
    ways = Counter({0: 1})
    for x in nums:
        nxt = Counter()
        for s, c in ways.items():
            nxt[s + x] += c
            nxt[s - x] += c
        ways = nxt
    return ways[target]
```
**סיבוכיות:** זמן O(n·S), כאשר S הוא טווח הסכומים.

## interleaving-string
בדוק אם `s3` נוצרת משזירה של `s1` ו-`s2`: כל התווים של שתיהן, כשהסדר הפנימי של כל אחת נשמר.

**דוגמה:** `s1 = "aabcc", s2 = "dbbca", s3 = "aadbbcbcac"` → `True`

@hint
`dp[i][j]` = האם `s3[:i+j]` נוצרת מ-`s1[:i]` ומ-`s2[:j]`.

@solution
```python
def is_interleave(s1, s2, s3):
    if len(s1) + len(s2) != len(s3):
        return False
    dp = [[False] * (len(s2) + 1) for _ in range(len(s1) + 1)]
    dp[0][0] = True
    for i in range(len(s1) + 1):
        for j in range(len(s2) + 1):
            if i and s1[i - 1] == s3[i + j - 1] and dp[i - 1][j]:
                dp[i][j] = True
            if j and s2[j - 1] == s3[i + j - 1] and dp[i][j - 1]:
                dp[i][j] = True
    return dp[-1][-1]
```
**סיבוכיות:** זמן O(n·m).

## edit-distance
מה המספר המינימלי של פעולות (הוספה, מחיקה או החלפה של תו) שהופך את `a` ל-`b`?

**דוגמה:** `"horse" → "ros"` → `3`

@hint
`dp[i][j]` = המרחק בין `a[:i]` ל-`b[:j]`. אם התווים שווים לוקחים את האלכסון, אחרת 1 + המינימום משלושת השכנים.

@solution
```python
def min_distance(a, b):
    prev = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        cur = [i] + [0] * len(b)
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                cur[j] = prev[j - 1]
            else:
                cur[j] = 1 + min(prev[j], cur[j - 1], prev[j - 1])
        prev = cur
    return prev[-1]
```
**סיבוכיות:** זמן O(n·m), זיכרון O(m).

## longest-increasing-path-in-a-matrix
במטריצה של מספרים, החזר את האורך של המסלול העולה ממש הארוך ביותר. מותר לזוז רק למעלה, למטה, ימינה או שמאלה.

**דוגמה:** `[[9,9,4],[6,6,8],[2,1,1]]` → `4`, המסלול 1→2→6→9.

@hint
DFS עם memoization. אי אפשר להיתקע במעגל, כי המסלול עולה ממש.

@solution
```python
from functools import lru_cache

def longest_increasing_path(matrix):
    rows, cols = len(matrix), len(matrix[0])
    @lru_cache(maxsize=None)
    def dfs(r, c):
        best = 1
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and matrix[nr][nc] > matrix[r][c]:
                best = max(best, 1 + dfs(nr, nc))
        return best
    return max(dfs(r, c) for r in range(rows) for c in range(cols))
```
**סיבוכיות:** זמן O(R·C).

## distinct-subsequences
כמה תתי-סדרות **שונות** של `s` שוות ל-`t`?

**דוגמה:** `s = "rabbbit", t = "rabbit"` → `3`

@hint
`dp[j]` = בכמה דרכים אפשר ליצור את `t[:j]`. כשעוברים על תו של s, מעדכנים את j מהסוף להתחלה.

@solution
```python
def num_distinct(s, t):
    dp = [1] + [0] * len(t)
    for ch in s:
        for j in range(len(t), 0, -1):
            if t[j - 1] == ch:
                dp[j] += dp[j - 1]
    return dp[-1]
```
**סיבוכיות:** זמן O(n·m), זיכרון O(m).

## burst-balloons
יש בלונים עם מספרים `nums`. פיצוץ בלון i נותן `nums[i-1] * nums[i] * nums[i+1]` לפי השכנים הנוכחיים שלו (מחוץ למערך הערך הוא 1). אחרי הפיצוץ השכנים שלו הופכים לשכנים זה של זה. מה הסכום המקסימלי?

**דוגמה:** `[3,1,5,8]` → `167`

@hint
במקום לחשוב איזה בלון מפוצצים ראשון, חשוב איזה בלון יתפוצץ **אחרון** בטווח (l, r).

@solution
מוסיפים 1 בשני הקצוות. `dp[l][r]` = המקסימום מפיצוץ כל הבלונים שבין l ל-r, לא כולל אותם. אם k הוא האחרון שמתפוצץ בטווח, השכנים שלו ברגע הפיצוץ הם l ו-r.
```python
def max_coins(nums):
    a = [1] + nums + [1]
    n = len(a)
    dp = [[0] * n for _ in range(n)]
    for length in range(2, n):
        for l in range(n - length):
            r = l + length
            dp[l][r] = max(dp[l][k] + a[l] * a[k] * a[r] + dp[k][r] for k in range(l + 1, r))
    return dp[0][n - 1]
```
**סיבוכיות:** זמן O(n³), זיכרון O(n²).

## regular-expression-matching
ממש התאמה של מחרוזת `s` לתבנית `p` שתומכת ב-`.` (כל תו) וב-`*` (אפס או יותר מופעים של התו שלפניו). התבנית צריכה להתאים למחרוזת כולה.

**דוגמה:** `s = "aa", p = "a*"` → `True` · `s = "ab", p = ".*"` → `True` · `s = "aa", p = "a"` → `False`

@hint
רקורסיה עם memo על (i, j). כשהתו הבא בתבנית הוא `*`, יש שתי אפשרויות: לדלג על הזוג, או להשתמש בו פעם נוספת.

@solution
```python
from functools import lru_cache

def is_match(s, p):
    @lru_cache(maxsize=None)
    def dp(i, j):
        if j == len(p):
            return i == len(s)
        first = i < len(s) and p[j] in (s[i], ".")
        if j + 1 < len(p) and p[j + 1] == "*":
            return dp(i, j + 2) or (first and dp(i + 1, j))
        return first and dp(i + 1, j + 1)
    return dp(0, 0)
```
**סיבוכיות:** זמן O(n·m).
