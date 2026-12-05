## binary-search
בהינתן מערך ממוין `nums` ומספר `target`, החזר את האינדקס של `target`, או `-1` אם הוא לא קיים. נדרש O(log n).

**דוגמה:** `nums = [-1,0,3,5,9,12], target = 9` → `4`

@hint
כל השוואה מול האמצע חוסכת חצי מהמערך.

@solution
מחפשים בטווח [l, r]. אם האמצע קטן מהמטרה ממשיכים ימינה, אחרת שמאלה.
```python
def search(nums, target):
    l, r = 0, len(nums) - 1
    while l <= r:
        m = (l + r) // 2
        if nums[m] == target:
            return m
        if nums[m] < target:
            l = m + 1
        else:
            r = m - 1
    return -1
```
**סיבוכיות:** זמן O(log n), זיכרון O(1).

## search-a-2d-matrix
מטריצה `m×n` שבה כל שורה ממוינת, והאיבר הראשון בכל שורה גדול מהאחרון בשורה הקודמת. בדוק אם `target` נמצא בה ב-O(log(m·n)).

**דוגמה:** `[[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 3` → `True`

@hint
אפשר להתייחס למטריצה כמערך ממוין אחד באורך m·n.

@solution
חיפוש בינארי על אינדקס וירטואלי `k`: השורה היא `k // n` והעמודה היא `k % n`.
```python
def search_matrix(matrix, target):
    m, n = len(matrix), len(matrix[0])
    l, r = 0, m * n - 1
    while l <= r:
        mid = (l + r) // 2
        v = matrix[mid // n][mid % n]
        if v == target:
            return True
        if v < target:
            l = mid + 1
        else:
            r = mid - 1
    return False
```
**סיבוכיות:** זמן O(log(m·n)), זיכרון O(1).

## koko-eating-bananas
יש ערימות בננות `piles` ו-`h` שעות. בכל שעה קוקו אוכלת עד `k` בננות מערימה אחת. אם נשארו בערימה פחות, היא מסיימת אותה ולא עוברת לערימה אחרת באותה שעה. מצא את ה-`k` המינימלי שבו היא מסיימת הכל תוך `h` שעות.

**דוגמה:** `piles = [3,6,7,11], h = 8` → `4`

@hint
מחפשים חיפוש בינארי על התשובה. אם מהירות k מספיקה, גם כל מהירות גדולה ממנה מספיקה.

@solution
מחפשים k בין 1 ל-`max(piles)`. בכל ניסיון סוכמים את `ceil(pile / k)` ובודקים אם יצא לכל היותר h.
```python
def min_eating_speed(piles, h):
    l, r = 1, max(piles)
    while l < r:
        k = (l + r) // 2
        hours = sum((p + k - 1) // k for p in piles)
        if hours <= h:
            r = k
        else:
            l = k + 1
    return l
```
**סיבוכיות:** זמן O(n log M), כאשר M הוא הערימה הגדולה ביותר.

## find-minimum-in-rotated-sorted-array
מערך ממוין של ערכים שונים סובב כמה פעמים, למשל `[3,4,5,1,2]`. מצא את המינימום ב-O(log n).

**דוגמה:** `[4,5,6,7,0,1,2]` → `0`

@hint
השווה את האמצע לאיבר הימני. מזה אפשר להבין באיזה חצי נמצאת "נקודת השבר".

@solution
אם `nums[m] > nums[r]`, המינימום מימין ל-m. אחרת הוא ב-m או משמאלו.
```python
def find_min(nums):
    l, r = 0, len(nums) - 1
    while l < r:
        m = (l + r) // 2
        if nums[m] > nums[r]:
            l = m + 1
        else:
            r = m
    return nums[l]
```
**סיבוכיות:** זמן O(log n), זיכרון O(1).

## search-in-rotated-sorted-array
מערך ממוין של ערכים שונים סובב. החזר את האינדקס של `target`, או `-1` אם הוא לא קיים. נדרש O(log n).

**דוגמה:** `nums = [4,5,6,7,0,1,2], target = 0` → `4`

@hint
בכל רגע לפחות חצי אחד ממוין. בדוק אם המטרה נמצאת בטווח שלו.

@solution
בודקים איזה חצי ממוין. אם `target` נמצא בטווח שלו מחפשים שם, אחרת בחצי השני.
```python
def search_rotated(nums, target):
    l, r = 0, len(nums) - 1
    while l <= r:
        m = (l + r) // 2
        if nums[m] == target:
            return m
        if nums[l] <= nums[m]:  # left half sorted
            if nums[l] <= target < nums[m]:
                r = m - 1
            else:
                l = m + 1
        else:  # right half sorted
            if nums[m] < target <= nums[r]:
                l = m + 1
            else:
                r = m - 1
    return -1
```
**סיבוכיות:** זמן O(log n), זיכרון O(1).

## time-based-key-value-store
ממש מבנה עם `set(key, value, timestamp)` ו-`get(key, timestamp)`. הפעולה `get` מחזירה את הערך שנשמר עם ה-timestamp הגדול ביותר שהוא `≤ timestamp`, או `""` אם אין כזה. ערכי ה-timestamp ב-set עולים.

**דוגמה:** `set("foo","bar",1); get("foo",1) → "bar"; get("foo",3) → "bar"; set("foo","bar2",4); get("foo",4) → "bar2"`

@hint
לכל מפתח נשמרת רשימה שכבר ממוינת לפי זמן.

@solution
מילון מפתח → רשימת (זמן, ערך). ב-get עושים חיפוש בינארי על הזמנים, למשל עם `bisect`.
```python
import bisect
from collections import defaultdict

class TimeMap:
    def __init__(self):
        self.store = defaultdict(list)

    def set(self, key, value, timestamp):
        self.store[key].append((timestamp, value))

    def get(self, key, timestamp):
        items = self.store[key]
        i = bisect.bisect_right(items, (timestamp, chr(0x10FFFF)))
        return items[i - 1][1] if i else ""
```
**סיבוכיות:** set ב-O(1), get ב-O(log n).

## median-of-two-sorted-arrays
בהינתן שני מערכים ממוינים, החזר את החציון של האיחוד שלהם ב-O(log(min(m, n))).

**דוגמה:** `[1,3], [2]` → `2.0` · `[1,2], [3,4]` → `2.5`

@hint
חיפוש בינארי על "נקודת החיתוך" במערך הקצר, כך שהחצי השמאלי המשותף יכיל בדיוק חצי מהאיברים.

@solution
חותכים את A במקום i ואת B במקום j, כך ש-`i + j = (m+n+1)//2`. החיתוך נכון כש-`A[i-1] ≤ B[j]` וגם `B[j-1] ≤ A[i]`.
```python
def find_median_sorted_arrays(a, b):
    if len(a) > len(b):
        a, b = b, a
    m, n = len(a), len(b)
    half = (m + n + 1) // 2
    l, r = 0, m
    inf = float("inf")
    while True:
        i = (l + r) // 2
        j = half - i
        a_left = a[i - 1] if i > 0 else -inf
        a_right = a[i] if i < m else inf
        b_left = b[j - 1] if j > 0 else -inf
        b_right = b[j] if j < n else inf
        if a_left <= b_right and b_left <= a_right:
            if (m + n) % 2:
                return float(max(a_left, b_left))
            return (max(a_left, b_left) + min(a_right, b_right)) / 2
        if a_left > b_right:
            r = i - 1
        else:
            l = i + 1
```
**סיבוכיות:** זמן O(log(min(m, n))), זיכרון O(1).
