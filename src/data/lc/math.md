## happy-number
מספר הוא "שמח" אם מחליפים אותו שוב ושוב בסכום ריבועי הספרות שלו ומגיעים בסוף ל-1. אם התהליך נכנס ללולאה בלי להגיע ל-1, המספר לא שמח.

**דוגמה:** `19` → `True`, כי 1+81=82, 64+4=68, 36+64=100, 1.

@hint
או שמגיעים ל-1, או שנכנסים למעגל. זיהוי מעגל עם set או עם צב וארנב.

@solution
```python
def is_happy(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sum(int(d) ** 2 for d in str(n))
    return n == 1
```
**סיבוכיות:** זמן O(log n) לכל צעד, ומספר הצעדים קטן.

## plus-one
מספר שמור כמערך ספרות, הספרה המשמעותית ראשונה. הוסף לו 1.

**דוגמה:** `[1,2,9]` → `[1,3,0]` · `[9,9]` → `[1,0,0]`

@hint
מהסוף להתחלה: ספרה 9 הופכת ל-0 עם carry. כל ספרה אחרת פשוט גדלה ב-1 וסיימנו.

@solution
```python
def plus_one(digits):
    digits = digits[:]
    for i in range(len(digits) - 1, -1, -1):
        if digits[i] < 9:
            digits[i] += 1
            return digits
        digits[i] = 0
    return [1] + digits
```
**סיבוכיות:** זמן O(n).

## rotate-image
סובב מטריצה `n×n` ב-90 מעלות עם כיוון השעון, בתוך המטריצה עצמה (in-place).

**דוגמה:** `[[1,2,3],[4,5,6],[7,8,9]]` → `[[7,4,1],[8,5,2],[9,6,3]]`

@hint
סיבוב = שחלוף (transpose) ואז היפוך של כל שורה.

@solution
```python
def rotate(matrix):
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
    for row in matrix:
        row.reverse()
```
**סיבוכיות:** זמן O(n²), זיכרון O(1).

## spiral-matrix
החזר את איברי המטריצה בסדר ספירלי, עם כיוון השעון, מבחוץ פנימה.

**דוגמה:** `[[1,2,3],[4,5,6],[7,8,9]]` → `[1,2,3,6,9,8,7,4,5]`

@hint
ארבעה גבולות (top, bottom, left, right). אחרי כל צד שעוברים, מכווצים את הגבול שלו.

@solution
```python
def spiral_order(matrix):
    res = []
    top, bottom, left, right = 0, len(matrix) - 1, 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        res += matrix[top][left : right + 1]; top += 1
        res += [matrix[r][right] for r in range(top, bottom + 1)]; right -= 1
        if top <= bottom:
            res += matrix[bottom][left : right + 1][::-1]; bottom -= 1
        if left <= right:
            res += [matrix[r][left] for r in range(bottom, top - 1, -1)]; left += 1
    return res
```
**סיבוכיות:** זמן O(m·n).

## set-matrix-zeroes
אם תא במטריצה הוא 0, אפס את כל השורה והעמודה שלו. השינוי נעשה בתוך המטריצה עצמה.

**דוגמה:** `[[1,1,1],[1,0,1],[1,1,1]]` → `[[1,0,1],[0,0,0],[1,0,1]]`

@hint
קודם רושמים אילו שורות ועמודות צריך לאפס, ורק אחר כך מאפסים. אפשר להגיע ל-O(1) זיכרון אם משתמשים בשורה ובעמודה הראשונות כסימון.

@solution
גרסה פשוטה עם sets, בזיכרון O(m + n):
```python
def set_zeroes(matrix):
    rows = {r for r, row in enumerate(matrix) for v in row if v == 0}
    cols = {c for row in matrix for c, v in enumerate(row) if v == 0}
    for r in range(len(matrix)):
        for c in range(len(matrix[0])):
            if r in rows or c in cols:
                matrix[r][c] = 0
```
**סיבוכיות:** זמן O(m·n), זיכרון O(m + n).

## powx-n
ממש `pow(x, n)`, כש-n הוא מספר שלם שיכול להיות גם שלילי.

**דוגמה:** `x = 2.0, n = 10` → `1024.0` · `x = 2.0, n = -2` → `0.25`

@hint
`x^n = (x²)^(n/2)`: חזקה מהירה ב-O(log n).

@solution
```python
def my_pow(x, n):
    if n < 0:
        x, n = 1 / x, -n
    res = 1.0
    while n:
        if n & 1:
            res *= x
        x *= x
        n >>= 1
    return res
```
**סיבוכיות:** זמן O(log n).

## multiply-strings
הכפל שני מספרים אי-שליליים שנתונים כמחרוזות, והחזר את התוצאה כמחרוזת. אסור להמיר את המחרוזות ל-int.

**דוגמה:** `"123" × "456"` → `"56088"`

@hint
כפל ארוך: הספרה i כפול הספרה j נופלת במקום `i + j + 1` במערך התוצאה.

@solution
```python
def multiply(a, b):
    res = [0] * (len(a) + len(b))
    for i in range(len(a) - 1, -1, -1):
        for j in range(len(b) - 1, -1, -1):
            mul = (ord(a[i]) - 48) * (ord(b[j]) - 48) + res[i + j + 1]
            res[i + j + 1] = mul % 10
            res[i + j] += mul // 10
    s = "".join(map(str, res)).lstrip("0")
    return s or "0"
```
**סיבוכיות:** זמן O(n·m).

## detect-squares
ממש מבנה שמקבל נקודות עם `add(point)`, כשמותר להוסיף את אותה נקודה כמה פעמים. הפעולה `count(point)` מחזירה בכמה דרכים אפשר לבחור שלוש נקודות שמורות שיוצרות, יחד עם הנקודה הנתונה, ריבוע מקביל לצירים עם שטח חיובי.

**דוגמה:** `add([3,10]); add([11,2]); add([3,2]); count([11,10]) → 1`

@hint
עבור על כל הנקודות השמורות כ"פינה אלכסונית" אפשרית, ובדוק אם שתי הפינות האחרות קיימות.

@solution
לכל נקודה שמורה (x, y) שיכולה להיות אלכסונית לנקודה הנתונה (המרחק בציר x שווה למרחק בציר y, ולא אפס), מכפילים את מספר המופעים של שלוש הפינות.
```python
from collections import Counter

class DetectSquares:
    def __init__(self):
        self.pts = Counter()

    def add(self, point):
        self.pts[tuple(point)] += 1

    def count(self, point):
        px, py = point
        res = 0
        for (x, y), c in list(self.pts.items()):
            if abs(px - x) != abs(py - y) or x == px:
                continue
            res += c * self.pts[(x, py)] * self.pts[(px, y)]
        return res
```
**סיבוכיות:** add ב-O(1), count ב-O(n).
