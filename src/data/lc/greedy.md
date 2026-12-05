## maximum-subarray
החזר את הסכום הגדול ביותר של תת-מערך רציף (לא ריק).

**דוגמה:** `[-2,1,-3,4,-1,2,1,-5,4]` → `6`, התת-מערך [4,-1,2,1].

@hint
Kadane: אם הסכום שצברת עד עכשיו שלילי, הוא רק מזיק להמשך.

@solution
`cur = max(x, cur + x)`: או שממשיכים את התת-מערך הנוכחי, או שמתחילים חדש מ-x.
```python
def max_sub_array(nums):
    best = cur = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## jump-game
מתחילים באינדקס 0. `nums[i]` הוא אורך הקפיצה המקסימלי מ-i. האם אפשר להגיע לאינדקס האחרון?

**דוגמה:** `[2,3,1,1,4]` → `True` · `[3,2,1,0,4]` → `False`

@hint
שמור את המקום הרחוק ביותר שאפשר להגיע אליו עד עכשיו.

@solution
```python
def can_jump(nums):
    reach = 0
    for i, x in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, i + x)
    return True
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## jump-game-ii
כמו Jump Game, אבל מובטח שאפשר להגיע לסוף. מה מספר הקפיצות המינימלי?

**דוגמה:** `[2,3,1,1,4]` → `2`

@hint
BFS "לפי שכבות" בלי תור: כל קפיצה מגדירה טווח של אינדקסים שאפשר להגיע אליהם.

@solution
`end` הוא סוף הטווח שמגיעים אליו עם `jumps` קפיצות. `far` הוא המקום הרחוק ביותר מתוך הטווח הזה. כשמגיעים ל-`end`, מוסיפים קפיצה ומעדכנים את הטווח.
```python
def jump(nums):
    jumps = end = far = 0
    for i in range(len(nums) - 1):
        far = max(far, i + nums[i])
        if i == end:
            jumps += 1
            end = far
    return jumps
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## gas-station
תחנות דלק מסודרות במעגל. `gas[i]` הוא הדלק שמקבלים בתחנה i, ו-`cost[i]` הוא הדלק שצריך כדי להגיע לתחנה הבאה. מאיזו תחנה אפשר להתחיל ולהשלים סיבוב שלם? אם אין כזו, החזר `-1`. מובטח שהתשובה יחידה.

**דוגמה:** `gas = [1,2,3,4,5], cost = [3,4,5,1,2]` → `3`

@hint
אם סך הדלק קטן מסך העלות, אין פתרון. ואם נתקעים בתחנה i, אף תחנה בין נקודת ההתחלה ל-i לא יכולה להיות ההתחלה.

@solution
```python
def can_complete_circuit(gas, cost):
    if sum(gas) < sum(cost):
        return -1
    start = tank = 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:
            start, tank = i + 1, 0
    return start
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## hand-of-straights
האם אפשר לחלק את הקלפים `hand` לקבוצות בגודל `size`, כשכל קבוצה היא רצף של מספרים עוקבים?

**דוגמה:** `hand = [1,2,3,6,2,3,4,7,8], size = 3` → `True`, הקבוצות [1,2,3], [2,3,4], [6,7,8].

@hint
הקלף הקטן ביותר שנשאר חייב להיות תחילה של רצף.

@solution
סופרים את הקלפים ועוברים על הערכים בסדר עולה. כל ערך שעוד נשארו ממנו קלפים פותח רצפים, וכל רצף צורך קלף אחד מכל ערך עוקב.
```python
from collections import Counter

def is_n_straight_hand(hand, size):
    if len(hand) % size:
        return False
    count = Counter(hand)
    for x in sorted(count):
        c = count[x]
        if c:
            for y in range(x, x + size):
                if count[y] < c:
                    return False
                count[y] -= c
    return True
```
**סיבוכיות:** זמן O(n log n).

## merge-triplets-to-form-target-triplet
פעולה על שתי שלשות מחליפה אחת מהן במקסימום של כל קואורדינטה. האם אפשר להגיע לשלשה `target` מתוך השלשות הנתונות?

**דוגמה:** `triplets = [[2,5,3],[1,8,4],[1,7,5]], target = [2,7,5]` → `True`

@hint
שלשה שיש בה קואורדינטה גדולה מה-target לא שימושית בכלל, כי מקסימום לא יכול לרדת.

@solution
מסננים את השלשות "הבטוחות", שבהן כל קואורדינטה קטנה או שווה ל-target. אז בודקים שכל קואורדינטה של target מופיעה בדיוק באחת מהן לפחות.
```python
def merge_triplets(triplets, target):
    found = set()
    for t in triplets:
        if all(t[i] <= target[i] for i in range(3)):
            found |= {i for i in range(3) if t[i] == target[i]}
    return len(found) == 3
```
**סיבוכיות:** זמן O(n).

## partition-labels
חלק מחרוזת למספר מקסימלי של חלקים כך שכל אות מופיעה בחלק אחד בלבד. החזר את אורכי החלקים.

**דוגמה:** `"ababcbacadefegdehijhklij"` → `[9,7,8]`

@hint
לכל אות שמור את המופע האחרון שלה. חלק לא יכול להיגמר לפני המופע האחרון של אף אות שבתוכו.

@solution
```python
def partition_labels(s):
    last = {ch: i for i, ch in enumerate(s)}
    res, start, end = [], 0, 0
    for i, ch in enumerate(s):
        end = max(end, last[ch])
        if i == end:
            res.append(end - start + 1)
            start = i + 1
    return res
```
**סיבוכיות:** זמן O(n), זיכרון O(26).

## valid-parenthesis-string
מחרוזת מכילה `(`, `)` ו-`*`. כוכבית יכולה להיות `(`, `)` או מחרוזת ריקה. האם המחרוזת יכולה להיות סוגריים תקינים?

**דוגמה:** `"(*)"` → `True` · `"(*))"` → `True` · `")("` → `False`

@hint
אין צורך לנסות כל אפשרות. מספיק לשמור טווח: המינימום והמקסימום של סוגריים פתוחים.

@solution
`lo` ו-`hi` הם המספר המינימלי והמקסימלי של סוגריים פתוחים. אם `hi < 0`, יש יותר מדי סוגרים. `lo` לא יורד מתחת ל-0. בסוף צריך `lo == 0`.
```python
def check_valid_string(s):
    lo = hi = 0
    for ch in s:
        if ch == "(":
            lo += 1; hi += 1
        elif ch == ")":
            lo -= 1; hi -= 1
        else:
            lo -= 1; hi += 1
        if hi < 0:
            return False
        lo = max(lo, 0)
    return lo == 0
```
**סיבוכיות:** זמן O(n), זיכרון O(1).
