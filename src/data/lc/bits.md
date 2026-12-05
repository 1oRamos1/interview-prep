## single-number
במערך, כל מספר מופיע פעמיים חוץ ממספר אחד. מצא אותו בזמן O(n) ובזיכרון O(1).

**דוגמה:** `[4,1,2,1,2]` → `4`

@hint
`a ^ a = 0` ו-`a ^ 0 = a`.

@solution
XOR של כל המספרים: הזוגות מבטלים זה את זה ונשאר רק המספר הבודד.
```python
def single_number(nums):
    res = 0
    for x in nums:
        res ^= x
    return res
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## number-of-1-bits
החזר את מספר הביטים הדלוקים (1) בייצוג הבינארי של מספר אי-שלילי.

**דוגמה:** `11` (בבינארי `1011`) → `3`

@hint
`n & (n - 1)` מכבה את הביט הדלוק הנמוך ביותר.

@solution
```python
def hamming_weight(n):
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count
```
**סיבוכיות:** O(מספר הביטים הדלוקים).

## counting-bits
לכל מספר מ-0 עד `n`, החזר את מספר הביטים הדלוקים שלו. נדרש O(n).

**דוגמה:** `n = 5` → `[0,1,1,2,1,2]`

@hint
`bits[i] = bits[i >> 1] + (i & 1)`.

@solution
```python
def count_bits(n):
    res = [0] * (n + 1)
    for i in range(1, n + 1):
        res[i] = res[i >> 1] + (i & 1)
    return res
```
**סיבוכיות:** זמן O(n).

## reverse-bits
הפוך את סדר הביטים של מספר בן 32 ביט, מספר לא מסומן (unsigned).

**דוגמה:** `43261596` → `964176192`

@hint
32 פעמים: לוקחים את הביט הנמוך של n ומכניסים אותו מימין לתוצאה.

@solution
```python
def reverse_bits(n):
    res = 0
    for _ in range(32):
        res = (res << 1) | (n & 1)
        n >>= 1
    return res
```
**סיבוכיות:** O(32), כלומר O(1).

## missing-number
במערך באורך n יש מספרים שונים בטווח 0 עד n. אחד מהם חסר. מצא אותו.

**דוגמה:** `[3,0,1]` → `2`

@hint
הסכום הצפוי פחות הסכום בפועל. או XOR של כל האינדקסים וכל הערכים.

@solution
```python
def missing_number(nums):
    n = len(nums)
    return n * (n + 1) // 2 - sum(nums)
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## sum-of-two-integers
חשב את `a + b` בלי להשתמש באופרטורים `+` ו-`-`.

**דוגמה:** `a = 1, b = 2` → `3` · `a = -2, b = 3` → `1`

@hint
XOR נותן את הסכום בלי carry. `(a & b) << 1` נותן את ה-carry. חוזרים על זה עד שה-carry הוא 0. בפייתון צריך מסכה של 32 ביט, כי מספרים שלמים בו לא מוגבלים בגודל.

@solution
```python
def get_sum(a, b):
    mask = 0xFFFFFFFF
    while b & mask:
        a, b = (a ^ b) & mask, ((a & b) << 1) & mask
    a &= mask
    return a if a <= 0x7FFFFFFF else ~(a ^ mask)
```
**סיבוכיות:** O(32) צעדים לכל היותר.

## reverse-integer
הפוך את סדר הספרות של מספר שלם בן 32 ביט, עם סימן. אם התוצאה חורגת מהטווח `[-2³¹, 2³¹-1]`, החזר 0.

**דוגמה:** `123` → `321` · `-123` → `-321` · `120` → `21`

@hint
הפוך את הערך המוחלט, החזר את הסימן, ובדוק את הטווח.

@solution
```python
def reverse_integer(x):
    sign = -1 if x < 0 else 1
    r = sign * int(str(abs(x))[::-1])
    return r if -(2 ** 31) <= r <= 2 ** 31 - 1 else 0
```
**סיבוכיות:** זמן O(log x). בשפות כמו Java או C++ צריך לבדוק overflow לפני כל הכפלה ב-10.
