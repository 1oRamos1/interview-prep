## contains-duplicate
בהינתן מערך מספרים `nums`, החזר `True` אם מספר כלשהו מופיע בו יותר מפעם אחת.

**דוגמה:** `nums = [1,2,3,1]` → `True` · `nums = [1,2,3]` → `False`

@hint
מה הדרך הכי מהירה לבדוק "כבר ראיתי את זה"?

@solution
עוברים על המערך ושומרים את מה שראינו ב-set. אם מספר כבר נמצא ב-set, יש כפילות.
```python
def contains_duplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False
```
**סיבוכיות:** זמן O(n), זיכרון O(n).

## valid-anagram
בהינתן שתי מחרוזות `s` ו-`t`, החזר `True` אם `t` היא אנגרמה של `s`, כלומר אותן אותיות באותן כמויות בסדר אחר.

**דוגמה:** `s = "anagram", t = "nagaram"` → `True` · `s = "rat", t = "car"` → `False`

@hint
ספור כמה פעמים מופיעה כל אות.

@solution
סופרים תווים בשתי המחרוזות ומשווים את הספירות.
```python
from collections import Counter

def is_anagram(s, t):
    return len(s) == len(t) and Counter(s) == Counter(t)
```
**סיבוכיות:** זמן O(n), זיכרון O(k), כאשר k הוא גודל האלפבית.

## two-sum
בהינתן מערך `nums` ומספר `target`, החזר את האינדקסים של שני מספרים שסכומם `target`. מובטח שיש פתרון אחד בדיוק, ואסור להשתמש באותו איבר פעמיים.

**דוגמה:** `nums = [2,7,11,15], target = 9` → `[0,1]`

@hint
לכל מספר x אתה מחפש את `target - x`. איך לחפש ב-O(1)?

@solution
מילון מערך → אינדקס. לכל איבר בודקים אם המשלים שלו כבר נמצא במילון.
```python
def two_sum(nums, target):
    index = {}
    for i, x in enumerate(nums):
        if target - x in index:
            return [index[target - x], i]
        index[x] = i
```
**סיבוכיות:** זמן O(n), זיכרון O(n).

## group-anagrams
בהינתן רשימת מחרוזות, קבץ יחד את כל האנגרמות. סדר הקבוצות לא משנה.

**דוגמה:** `["eat","tea","tan","ate","nat","bat"]` → `[["eat","tea","ate"],["tan","nat"],["bat"]]`

@hint
צריך מפתח שזהה לכל האנגרמות של אותה מילה.

@solution
המפתח הוא המילה הממוינת, או מערך ספירה של 26 אותיות. מקבצים במילון.
```python
from collections import defaultdict

def group_anagrams(strs):
    groups = defaultdict(list)
    for s in strs:
        groups[tuple(sorted(s))].append(s)
    return list(groups.values())
```
**סיבוכיות:** זמן O(n·k log k), זיכרון O(n·k), כאשר k הוא אורך המילה.

## top-k-frequent-elements
בהינתן מערך `nums` ומספר `k`, החזר את `k` האיברים השכיחים ביותר. הסדר לא משנה.

**דוגמה:** `nums = [1,1,1,2,2,3], k = 2` → `[1,2]`

@hint
אחרי שסופרים: שכיחות היא מספר בין 1 ל-n. אפשר להשתמש ב-bucket sort.

@solution
סופרים, ואז שמים כל מספר ב"דלי" לפי השכיחות שלו. עוברים על הדליים מהסוף.
```python
from collections import Counter

def top_k_frequent(nums, k):
    count = Counter(nums)
    buckets = [[] for _ in range(len(nums) + 1)]
    for x, c in count.items():
        buckets[c].append(x)
    res = []
    for c in range(len(buckets) - 1, 0, -1):
        for x in buckets[c]:
            res.append(x)
            if len(res) == k:
                return res
```
**סיבוכיות:** זמן O(n), זיכרון O(n). אפשרות אחרת: heap בגודל k, ב-O(n log k).

## encode-and-decode-strings
כתוב `encode(strs)` שהופכת רשימת מחרוזות למחרוזת אחת, ו-`decode(s)` שמחזירה את הרשימה המקורית. המחרוזות יכולות להכיל כל תו, גם את התו המפריד שתבחר.

**דוגמה:** `decode(encode(["neet","code","love","you"]))` → `["neet","code","love","you"]`

@hint
תו מפריד לבד לא מספיק. מה אם רושמים לפני כל מחרוזת את האורך שלה?

@solution
מקודדים כל מחרוזת כ-`אורך#תוכן`. בפענוח קוראים את האורך עד ה-`#`, ואז לוקחים בדיוק את מספר התווים הזה.
```python
def encode(strs):
    return "".join(f"{len(s)}#{s}" for s in strs)

def decode(s):
    res, i = [], 0
    while i < len(s):
        j = s.index("#", i)
        n = int(s[i:j])
        res.append(s[j + 1 : j + 1 + n])
        i = j + 1 + n
    return res
```
**סיבוכיות:** זמן O(n), כאשר n הוא סך כל התווים.

## product-of-array-except-self
בהינתן מערך `nums`, החזר מערך שבו כל מקום `i` מכיל את המכפלה של כל האיברים חוץ מ-`nums[i]`. אסור להשתמש בחילוק, והפתרון צריך להיות ב-O(n).

**דוגמה:** `[1,2,3,4]` → `[24,12,8,6]`

@hint
המכפלה במקום i = (מכפלת כל מה שמשמאל) × (מכפלת כל מה שמימין).

@solution
מעבר אחד משמאל לימין שומר את מכפלת הקידומת. מעבר שני מימין לשמאל מכפיל במכפלת הסיומת.
```python
def product_except_self(nums):
    n = len(nums)
    res = [1] * n
    prefix = 1
    for i in range(n):
        res[i] = prefix
        prefix *= nums[i]
    suffix = 1
    for i in range(n - 1, -1, -1):
        res[i] *= suffix
        suffix *= nums[i]
    return res
```
**סיבוכיות:** זמן O(n), זיכרון O(1) מלבד מערך הפלט.

## valid-sudoku
בהינתן לוח סודוקו 9×9 שמולא חלקית (תאים ריקים מסומנים `"."`), בדוק שהוא תקין: אין ספרה שחוזרת באותה שורה, באותה עמודה או באותו ריבוע 3×3. לא צריך לבדוק שאפשר לפתור אותו.

**דוגמה:** לוח שבו שורה אחת מכילה את `"5"` פעמיים → `False`

@hint
שלושה סוגי sets: לכל שורה, לכל עמודה ולכל ריבוע. איך מחשבים את מספר הריבוע?

@solution
מספר הריבוע הוא `(r // 3, c // 3)`. לכל תא מלא בודקים את שלושת ה-sets ומוסיפים אליהם.
```python
from collections import defaultdict

def is_valid_sudoku(board):
    rows, cols, boxes = defaultdict(set), defaultdict(set), defaultdict(set)
    for r in range(9):
        for c in range(9):
            v = board[r][c]
            if v == ".":
                continue
            b = (r // 3, c // 3)
            if v in rows[r] or v in cols[c] or v in boxes[b]:
                return False
            rows[r].add(v); cols[c].add(v); boxes[b].add(v)
    return True
```
**סיבוכיות:** זמן O(81), כלומר O(1). זיכרון O(1).

## longest-consecutive-sequence
בהינתן מערך לא ממוין `nums`, החזר את האורך של רצף המספרים העוקבים הארוך ביותר (למשל 1,2,3,4). נדרש פתרון ב-O(n).

**דוגמה:** `[100,4,200,1,3,2]` → `4`, הרצף הוא 1,2,3,4.

@hint
מספר x מתחיל רצף רק אם `x-1` לא נמצא במערך.

@solution
מכניסים הכל ל-set. מכל תחילת רצף סופרים קדימה. כל מספר נספר פעם אחת בלבד, ולכן הכל O(n).
```python
def longest_consecutive(nums):
    s = set(nums)
    best = 0
    for x in s:
        if x - 1 not in s:
            y = x
            while y + 1 in s:
                y += 1
            best = max(best, y - x + 1)
    return best
```
**סיבוכיות:** זמן O(n), זיכרון O(n).
