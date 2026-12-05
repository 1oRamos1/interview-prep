## valid-parentheses
בהינתן מחרוזת שמכילה רק `()[]{}`, החזר `True` אם כל סוגר נסגר בסוג הנכון ובסדר הנכון.

**דוגמה:** `"()[]{}"` → `True` · `"(]"` → `False` · `"([)]"` → `False`

@hint
הסוגר הפתוח האחרון צריך להיסגר ראשון.

@solution
מחסנית: פותחים נכנסים למחסנית. סוגר חייב להתאים לפותח שבראש המחסנית. בסוף המחסנית צריכה להיות ריקה.
```python
def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack
```
**סיבוכיות:** זמן O(n), זיכרון O(n).

## min-stack
ממש מחסנית עם `push(val)`, `pop()`, `top()` ו-`get_min()`. כל הפעולות צריכות לרוץ ב-O(1).

**דוגמה:** `push(-2), push(0), push(-3), get_min() → -3, pop(), top() → 0, get_min() → -2`

@hint
שמור לצד כל איבר את המינימום שהיה במחסנית כשהוא נכנס.

@solution
כל רשומה במחסנית היא זוג (ערך, המינימום עד אליו). המינימום תמיד נמצא בראש המחסנית.
```python
class MinStack:
    def __init__(self):
        self.stack = []

    def push(self, val):
        m = min(val, self.stack[-1][1]) if self.stack else val
        self.stack.append((val, m))

    def pop(self):
        self.stack.pop()

    def top(self):
        return self.stack[-1][0]

    def get_min(self):
        return self.stack[-1][1]
```
**סיבוכיות:** O(1) לכל פעולה, זיכרון O(n).

## evaluate-reverse-polish-notation
חשב ביטוי שנתון ב-Reverse Polish Notation, רשימה של טוקנים. האופרטורים הם `+ - * /`, וחילוק מעגל לכיוון אפס.

**דוגמה:** `["2","1","+","3","*"]` → `9`, כלומר (2+1)×3.

@hint
מספרים נכנסים למחסנית. אופרטור מוציא שני מספרים ומכניס את התוצאה.

@solution
מחסנית. שים לב לסדר: האיבר השני שיוצא הוא האופרנד השמאלי. `int(a / b)` מעגל לכיוון אפס.
```python
def eval_rpn(tokens):
    stack = []
    for t in tokens:
        if t in "+-*/" and len(t) == 1:
            b, a = stack.pop(), stack.pop()
            if t == "+": stack.append(a + b)
            elif t == "-": stack.append(a - b)
            elif t == "*": stack.append(a * b)
            else: stack.append(int(a / b))
        else:
            stack.append(int(t))
    return stack[0]
```
**סיבוכיות:** זמן O(n), זיכרון O(n).

## generate-parentheses
בהינתן `n`, החזר את כל הצירופים התקינים של `n` זוגות סוגריים.

**דוגמה:** `n = 3` → `["((()))","(()())","(())()","()(())","()()()"]`

@hint
Backtracking: מתי מותר להוסיף `(` ומתי מותר להוסיף `)`?

@solution
מוסיפים `(` כל עוד פתחנו פחות מ-n. מוסיפים `)` רק אם יש יותר פותחים מסוגרים.
```python
def generate_parenthesis(n):
    res = []
    def go(cur, opened, closed):
        if len(cur) == 2 * n:
            res.append(cur)
            return
        if opened < n:
            go(cur + "(", opened + 1, closed)
        if closed < opened:
            go(cur + ")", opened, closed + 1)
    go("", 0, 0)
    return res
```
**סיבוכיות:** מספר התוצאות הוא מספר קטלן, בערך O(4ⁿ/√n).

## daily-temperatures
בהינתן מערך טמפרטורות יומיות, החזר לכל יום כמה ימים צריך לחכות עד יום חם יותר, או 0 אם אין כזה.

**דוגמה:** `[73,74,75,71,69,72,76,73]` → `[1,1,4,2,1,1,0,0]`

@hint
Monotonic stack של ימים שעוד מחכים ליום חם יותר.

@solution
המחסנית מחזיקה אינדקסים שהטמפרטורות שלהם יורדות. יום חם מוציא את כל הימים הקרים ממנו ומעדכן אותם.
```python
def daily_temperatures(temps):
    res = [0] * len(temps)
    stack = []
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            j = stack.pop()
            res[j] = i - j
        stack.append(i)
    return res
```
**סיבוכיות:** זמן O(n), זיכרון O(n).

## car-fleet
`n` מכוניות נוסעות לאותו יעד `target` בכביש חד-נתיבי. נתונים המיקום `position[i]` והמהירות `speed[i]` של כל מכונית. מכונית שמשיגה מכונית איטית ממנה נצמדת אליה ונוסעת במהירות שלה, ויחד הן "שיירה". כמה שיירות יגיעו ליעד?

**דוגמה:** `target = 12, position = [10,8,0,5,3], speed = [2,4,1,1,3]` → `3`

@hint
מיין לפי מיקום מהקרוב ליעד. חשב לכל מכונית מתי היא הייתה מגיעה לבד.

@solution
עוברים מהמכונית הקרובה ליעד אחורה. מכונית שזמן ההגעה שלה גדול מזמן השיירה שלפניה פותחת שיירה חדשה. אחרת היא מצטרפת לשיירה.
```python
def car_fleet(target, position, speed):
    cars = sorted(zip(position, speed), reverse=True)
    fleets, slowest = 0, 0.0
    for p, s in cars:
        t = (target - p) / s
        if t > slowest:
            fleets += 1
            slowest = t
    return fleets
```
**סיבוכיות:** זמן O(n log n), זיכרון O(n).

## largest-rectangle-in-histogram
בהינתן גבהים של עמודות היסטוגרמה ברוחב 1, החזר את השטח של המלבן הגדול ביותר בתוכה.

**דוגמה:** `[2,1,5,6,2,3]` → `10`, עמודות 5 ו-6 ברוחב 2.

@hint
לכל עמודה: כמה רחוק אפשר להתרחב שמאלה וימינה בלי לפגוש עמודה נמוכה ממנה?

@solution
מחסנית עולה של (אינדקס התחלה, גובה). כשמגיעה עמודה נמוכה, מוציאים את הגבוהות ממנה ומחשבים את השטח שלהן. העמודה החדשה "יורשת" את אינדקס ההתחלה של האחרונה שהוצאה.
```python
def largest_rectangle_area(heights):
    stack, best = [], 0
    for i, h in enumerate(heights + [0]):
        start = i
        while stack and stack[-1][1] > h:
            j, hh = stack.pop()
            best = max(best, hh * (i - j))
            start = j
        stack.append((start, h))
    return best
```
**סיבוכיות:** זמן O(n), זיכרון O(n).
