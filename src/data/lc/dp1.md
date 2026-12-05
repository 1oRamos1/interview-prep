## climbing-stairs
מטפסים על `n` מדרגות, ובכל צעד עולים מדרגה אחת או שתיים. בכמה דרכים שונות אפשר להגיע למעלה?

**דוגמה:** `n = 3` → `3`, הדרכים הן 1+1+1, 1+2, 2+1.

@hint
למדרגה n מגיעים מ-n-1 או מ-n-2.

@solution
`ways(n) = ways(n-1) + ways(n-2)`, כלומר פיבונאצ'י. מספיק לשמור שני משתנים.
```python
def climb_stairs(n):
    a, b = 1, 1
    for _ in range(n):
        a, b = b, a + b
    return a
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## min-cost-climbing-stairs
`cost[i]` הוא המחיר לדרוך על מדרגה i. אפשר להתחיל ממדרגה 0 או 1, ובכל צעד לעלות אחת או שתיים. מה המחיר המינימלי להגיע מעל המדרגה האחרונה?

**דוגמה:** `[10,15,20]` → `15` · `[1,100,1,1,1,100,1,1,100,1]` → `6`

@hint
`dp[i]` = המחיר הזול ביותר להגיע למדרגה i.

@solution
```python
def min_cost_climbing_stairs(cost):
    a = b = 0  # cost to reach step i-2, i-1
    for i in range(2, len(cost) + 1):
        a, b = b, min(b + cost[i - 1], a + cost[i - 2])
    return b
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## house-robber
`nums[i]` הוא הכסף בבית i. אסור לשדוד שני בתים סמוכים. מה הסכום המקסימלי שאפשר לשדוד?

**דוגמה:** `[2,7,9,3,1]` → `12`, כלומר 2 + 9 + 1.

@hint
בכל בית: לשדוד אותו (ואז הסכום עד שני בתים אחורה) או לדלג עליו (ואז הסכום עד הבית הקודם).

@solution
`dp[i] = max(dp[i-1], dp[i-2] + nums[i])`.
```python
def rob(nums):
    prev2 = prev1 = 0
    for x in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## house-robber-ii
כמו House Robber, אבל הבתים מסודרים **במעגל**, כך שהבית הראשון והאחרון סמוכים.

**דוגמה:** `[2,3,2]` → `3` · `[1,2,3,1]` → `4`

@hint
אי אפשר לקחת גם את הראשון וגם את האחרון. נסה פעם בלי הראשון ופעם בלי האחרון.

@solution
מריצים House Robber פעמיים: על `nums[1:]` ועל `nums[:-1]`, ולוקחים את המקסימום.
```python
def rob_circular(nums):
    def rob_line(arr):
        a = b = 0
        for x in arr:
            a, b = b, max(b, a + x)
        return b
    if len(nums) == 1:
        return nums[0]
    return max(rob_line(nums[1:]), rob_line(nums[:-1]))
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## longest-palindromic-substring
החזר את תת-המחרוזת הפלינדרומית הארוכה ביותר.

**דוגמה:** `"babad"` → `"bab"` (או `"aba"`) · `"cbbd"` → `"bb"`

@hint
כל פלינדרום מתרחב מהמרכז שלו. יש 2n-1 מרכזים אפשריים: תו בודד או רווח בין שני תווים.

@solution
מכל מרכז מתרחבים כל עוד התווים בשני הצדדים שווים.
```python
def longest_palindrome(s):
    best = ""
    for center in range(len(s)):
        for l, r in ((center, center), (center, center + 1)):
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l -= 1; r += 1
            if r - l - 1 > len(best):
                best = s[l + 1 : r]
    return best
```
**סיבוכיות:** זמן O(n²), זיכרון O(1).

## palindromic-substrings
ספור כמה תתי-מחרוזות פלינדרומיות יש במחרוזת. תת-מחרוזות במיקומים שונים נספרות בנפרד, גם אם הן זהות.

**דוגמה:** `"aaa"` → `6`

@hint
אותה הרחבה מהמרכז, אבל סופרים כל הרחבה מוצלחת.

@solution
```python
def count_substrings(s):
    count = 0
    for center in range(len(s)):
        for l, r in ((center, center), (center, center + 1)):
            while l >= 0 and r < len(s) and s[l] == s[r]:
                count += 1
                l -= 1; r += 1
    return count
```
**סיבוכיות:** זמן O(n²), זיכרון O(1).

## decode-ways
הודעה מקודדת לספרות לפי A=1 עד Z=26. בכמה דרכים אפשר לפענח מחרוזת ספרות?

**דוגמה:** `"12"` → `2` ("AB" או "L") · `"226"` → `3` · `"06"` → `0`

@hint
`dp[i]` = מספר הדרכים לפענח את i התווים הראשונים. ספרה בודדת תקינה אם היא לא 0. זוג ספרות תקין אם הוא בין 10 ל-26.

@solution
```python
def num_decodings(s):
    prev2, prev1 = 1, 1 if s[0] != "0" else 0
    for i in range(1, len(s)):
        cur = 0
        if s[i] != "0":
            cur += prev1
        if 10 <= int(s[i - 1 : i + 1]) <= 26:
            cur += prev2
        prev2, prev1 = prev1, cur
    return prev1
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## coin-change
בהינתן ערכי מטבעות (כל אחד בכמות לא מוגבלת) וסכום `amount`, מה מספר המטבעות המינימלי שמרכיב את הסכום? אם אי אפשר, החזר `-1`.

**דוגמה:** `coins = [1,2,5], amount = 11` → `3`, כלומר 5 + 5 + 1.

@hint
`dp[a]` = מספר המטבעות המינימלי לסכום a. בנה את זה מלמטה למעלה.

@solution
`dp[a] = 1 + min(dp[a - c])` על כל מטבע c. אלגוריתם חמדן לא עובד כאן, למשל עם מטבעות [1,3,4] וסכום 6.
```python
def coin_change(coins, amount):
    INF = float("inf")
    dp = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1
    return dp[amount] if dp[amount] != INF else -1
```
**סיבוכיות:** זמן O(amount·k), זיכרון O(amount).

## maximum-product-subarray
החזר את המכפלה הגדולה ביותר של תת-מערך רציף.

**דוגמה:** `[2,3,-2,4]` → `6` · `[-2,0,-1]` → `0`

@hint
מספר שלילי הופך את המינימום למקסימום. לכן צריך לשמור גם את המכפלה המקסימלית וגם את המינימלית שמסתיימות במקום הנוכחי.

@solution
```python
def max_product(nums):
    best = cur_max = cur_min = nums[0]
    for x in nums[1:]:
        cands = (x, x * cur_max, x * cur_min)
        cur_max, cur_min = max(cands), min(cands)
        best = max(best, cur_max)
    return best
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## word-break
בהינתן מחרוזת `s` ומילון מילים, בדוק אם אפשר לפרק את `s` לרצף של מילים מהמילון. מותר להשתמש באותה מילה כמה פעמים.

**דוגמה:** `s = "leetcode", words = ["leet","code"]` → `True` · `s = "catsandog", words = ["cats","dog","sand","and","cat"]` → `False`

@hint
`dp[i]` = האם אפשר לפרק את i התווים הראשונים.

@solution
`dp[i]` אמת אם יש j כך ש-`dp[j]` אמת והקטע `s[j:i]` הוא מילה במילון.
```python
def word_break(s, words):
    words = set(words)
    dp = [True] + [False] * len(s)
    for i in range(1, len(s) + 1):
        dp[i] = any(dp[j] and s[j:i] in words for j in range(i))
    return dp[-1]
```
**סיבוכיות:** זמן O(n²·L), זיכרון O(n).

## longest-increasing-subsequence
החזר את האורך של תת-הסדרה העולה ממש הארוכה ביותר. האיברים לא חייבים להיות רציפים.

**דוגמה:** `[10,9,2,5,3,7,101,18]` → `4`, למשל 2, 3, 7, 101.

@hint
פתרון ב-O(n²): `dp[i]` = ה-LIS שמסתיים ב-i. פתרון ב-O(n log n): מערך "זנבות" וחיפוש בינארי.

@solution
`tails[k]` הוא הזנב הקטן ביותר של סדרה עולה באורך k+1. לכל מספר מחליפים את הזנב הראשון שגדול ממנו או שווה לו, ואם אין כזה מאריכים את המערך.
```python
import bisect

def length_of_lis(nums):
    tails = []
    for x in nums:
        i = bisect.bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)
```
**סיבוכיות:** זמן O(n log n), זיכרון O(n).

## partition-equal-subset-sum
האם אפשר לחלק את המערך לשתי קבוצות עם סכום שווה?

**דוגמה:** `[1,5,11,5]` → `True`, החלוקה היא [1,5,5] ו-[11]. · `[1,2,3,5]` → `False`

@hint
צריך למצוא תת-קבוצה שסכומה בדיוק חצי מהסכום הכולל. זו בעיית Knapsack 0/1.

@solution
מחזיקים set של כל הסכומים שאפשר להרכיב. אם הסכום הכולל אי-זוגי, התשובה False מיד.
```python
def can_partition(nums):
    total = sum(nums)
    if total % 2:
        return False
    target = total // 2
    sums = {0}
    for x in nums:
        sums |= {s + x for s in sums if s + x <= target}
        if target in sums:
            return True
    return False
```
**סיבוכיות:** זמן O(n·target), זיכרון O(target).
