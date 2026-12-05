## subsets
בהינתן מערך של מספרים שונים, החזר את כל תתי-הקבוצות שלו (power set).

**דוגמה:** `[1,2,3]` → `[[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]`, בסדר כלשהו.

@hint
לכל איבר יש שתי אפשרויות: לקחת אותו או לא.

@solution
Backtracking: בכל רמה מחליטים על איבר אחד.
```python
def subsets(nums):
    res, cur = [], []
    def go(i):
        if i == len(nums):
            res.append(cur[:])
            return
        cur.append(nums[i]); go(i + 1); cur.pop()
        go(i + 1)
    go(0)
    return res
```
**סיבוכיות:** זמן O(n·2ⁿ).

## combination-sum
בהינתן מספרים חיוביים שונים `candidates` ו-`target`, החזר את כל הצירופים שסכומם `target`. מותר להשתמש בכל מספר כמה פעמים שרוצים, וצירופים זהים (בסדר אחר) נחשבים אותו צירוף.

**דוגמה:** `candidates = [2,3,6,7], target = 7` → `[[2,2,3],[7]]`

@hint
כדי לא לקבל כפילויות: מאינדקס i ממשיכים רק עם i ומעלה.

@solution
Backtracking. אחרי שלוקחים את `candidates[i]` נשארים על i, כי מותר לקחת אותו שוב.
```python
def combination_sum(candidates, target):
    res, cur = [], []
    def go(i, remain):
        if remain == 0:
            res.append(cur[:])
            return
        if i == len(candidates) or remain < 0:
            return
        cur.append(candidates[i]); go(i, remain - candidates[i]); cur.pop()
        go(i + 1, remain)
    go(0, target)
    return res
```
**סיבוכיות:** אקספוננציאלית, בערך O(2^(t/min)).

## combination-sum-ii
כמו Combination Sum, אבל כל מספר מותר פעם אחת בלבד, והמערך יכול להכיל ערכים כפולים. אסור להחזיר אותו צירוף פעמיים.

**דוגמה:** `candidates = [10,1,2,7,6,1,5], target = 8` → `[[1,1,6],[1,2,5],[1,7],[2,6]]`

@hint
מיין. באותה רמה של הרקורסיה, דלג על ערך שכבר ניסית.

@solution
```python
def combination_sum2(candidates, target):
    candidates.sort()
    res, cur = [], []
    def go(start, remain):
        if remain == 0:
            res.append(cur[:])
            return
        for i in range(start, len(candidates)):
            if i > start and candidates[i] == candidates[i - 1]:
                continue
            if candidates[i] > remain:
                break
            cur.append(candidates[i]); go(i + 1, remain - candidates[i]); cur.pop()
    go(0, target)
    return res
```
**סיבוכיות:** O(2ⁿ) במקרה הגרוע.

## permutations
בהינתן מערך של מספרים שונים, החזר את כל הפרמוטציות שלו.

**דוגמה:** `[1,2,3]` → 6 פרמוטציות.

@hint
בכל מקום בפרמוטציה אפשר לשים כל איבר שעוד לא השתמשת בו.

@solution
```python
def permute(nums):
    res, cur, used = [], [], [False] * len(nums)
    def go():
        if len(cur) == len(nums):
            res.append(cur[:])
            return
        for i, x in enumerate(nums):
            if not used[i]:
                used[i] = True; cur.append(x)
                go()
                cur.pop(); used[i] = False
    go()
    return res
```
**סיבוכיות:** זמן O(n·n!).

## subsets-ii
כמו Subsets, אבל המערך יכול להכיל כפילויות, ואסור להחזיר את אותה תת-קבוצה פעמיים.

**דוגמה:** `[1,2,2]` → `[[],[1],[1,2],[1,2,2],[2],[2,2]]`

@hint
מיין. אם מחליטים לא לקחת ערך מסוים, מדלגים על כל המופעים שלו.

@solution
```python
def subsets_with_dup(nums):
    nums.sort()
    res, cur = [], []
    def go(start):
        res.append(cur[:])
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue
            cur.append(nums[i]); go(i + 1); cur.pop()
    go(0)
    return res
```
**סיבוכיות:** זמן O(n·2ⁿ).

## word-search
בהינתן לוח אותיות ומילה, בדוק אם אפשר ליצור את המילה במסלול של תאים סמוכים (אופקית או אנכית), בלי להשתמש באותו תא פעמיים.

**דוגמה:** `board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]]`, `"ABCCED"` → `True`, `"ABCB"` → `False`

@hint
DFS מכל תא. מסמנים את התא כ"תפוס" ומשחררים אותו בחזרה.

@solution
```python
def exist(board, word):
    rows, cols = len(board), len(board[0])
    def dfs(r, c, i):
        if i == len(word):
            return True
        if not (0 <= r < rows and 0 <= c < cols) or board[r][c] != word[i]:
            return False
        board[r][c] = "#"
        found = any(dfs(r + dr, c + dc, i + 1) for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        board[r][c] = word[i]
        return found
    return any(dfs(r, c, 0) for r in range(rows) for c in range(cols))
```
**סיבוכיות:** זמן O(R·C·4^L).

## palindrome-partitioning
חלק מחרוזת לחלקים כך שכל חלק הוא פלינדרום, והחזר את כל החלוקות האפשריות.

**דוגמה:** `"aab"` → `[["a","a","b"],["aa","b"]]`

@hint
בכל שלב בוחרים איפה נגמר החלק הבא, אבל רק אם החלק הזה הוא פלינדרום.

@solution
```python
def partition(s):
    res, cur = [], []
    def go(i):
        if i == len(s):
            res.append(cur[:])
            return
        for j in range(i + 1, len(s) + 1):
            part = s[i:j]
            if part == part[::-1]:
                cur.append(part); go(j); cur.pop()
    go(0)
    return res
```
**סיבוכיות:** זמן O(n·2ⁿ).

## letter-combinations-of-a-phone-number
בהינתן מחרוזת ספרות בין 2 ל-9, החזר את כל צירופי האותיות שהן יכולות לייצג במקלדת טלפון (2=abc, 3=def וכו').

**דוגמה:** `"23"` → `["ad","ae","af","bd","be","bf","cd","ce","cf"]`

@hint
לכל ספרה בוחרים אות אחת מהאותיות שלה.

@solution
```python
def letter_combinations(digits):
    if not digits:
        return []
    keys = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
    res = [""]
    for d in digits:
        res = [p + ch for p in res for ch in keys[d]]
    return res
```
**סיבוכיות:** זמן O(4ⁿ·n).

## n-queens
הצב `n` מלכות על לוח `n×n` כך ששום מלכה לא מאיימת על אחרת. החזר את כל הפתרונות, כשכל פתרון הוא רשימת שורות עם `Q` ו-`.`.

**דוגמה:** `n = 4` → 2 פתרונות, למשל `[".Q..","...Q","Q...","..Q."]`

@hint
מלכה אחת בכל שורה. לכל עמודה ולכל אלכסון שומרים אם הם תפוסים. את האלכסונים מזהים לפי `r-c` ו-`r+c`.

@solution
```python
def solve_n_queens(n):
    res, cols, d1, d2 = [], set(), set(), set()
    board = [["."] * n for _ in range(n)]
    def go(r):
        if r == n:
            res.append(["".join(row) for row in board])
            return
        for c in range(n):
            if c in cols or r - c in d1 or r + c in d2:
                continue
            cols.add(c); d1.add(r - c); d2.add(r + c); board[r][c] = "Q"
            go(r + 1)
            cols.remove(c); d1.remove(r - c); d2.remove(r + c); board[r][c] = "."
    go(0)
    return res
```
**סיבוכיות:** זמן O(n!).
