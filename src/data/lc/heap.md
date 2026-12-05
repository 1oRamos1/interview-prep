## kth-largest-element-in-a-stream
ממש מחלקה שמקבלת `k` ומערך התחלתי. בכל קריאה ל-`add(val)` היא מוסיפה ערך ומחזירה את האיבר ה-k הגדול ביותר עד עכשיו.

**דוגמה:** `KthLargest(3, [4,5,8,2]); add(3) → 4; add(5) → 5; add(10) → 5`

@hint
Min-heap בגודל k: השורש שלו הוא בדיוק האיבר ה-k הגדול.

@solution
```python
import heapq

class KthLargest:
    def __init__(self, k, nums):
        self.k, self.heap = k, nums[:]
        heapq.heapify(self.heap)
        while len(self.heap) > k:
            heapq.heappop(self.heap)

    def add(self, val):
        heapq.heappush(self.heap, val)
        if len(self.heap) > self.k:
            heapq.heappop(self.heap)
        return self.heap[0]
```
**סיבוכיות:** add ב-O(log k).

## last-stone-weight
יש אבנים במשקלים שונים. בכל תור מרסקים את שתי הכבדות ביותר: אם הן שוות שתיהן נעלמות, ואחרת נשארת אבן במשקל ההפרש. החזר את משקל האבן שנשארה בסוף, או 0 אם לא נשאר כלום.

**דוגמה:** `[2,7,4,1,8,1]` → `1`

@hint
צריך לשלוף שוב ושוב את המקסימום, וזה בדיוק מה ש-max-heap עושה.

@solution
ב-Python `heapq` הוא min-heap, אז שומרים מספרים שליליים.
```python
import heapq

def last_stone_weight(stones):
    heap = [-s for s in stones]
    heapq.heapify(heap)
    while len(heap) > 1:
        a, b = -heapq.heappop(heap), -heapq.heappop(heap)
        if a != b:
            heapq.heappush(heap, -(a - b))
    return -heap[0] if heap else 0
```
**סיבוכיות:** זמן O(n log n).

## k-closest-points-to-origin
בהינתן נקודות במישור, החזר את `k` הנקודות הקרובות ביותר לראשית (0,0). הסדר לא משנה.

**דוגמה:** `points = [[1,3],[-2,2]], k = 1` → `[[-2,2]]`

@hint
אין צורך בשורש. משווים את `x² + y²`.

@solution
מחזיקים max-heap בגודל k לפי מרחק, ומוציאים ממנו את הרחוקה כשהוא עובר את k.
```python
import heapq

def k_closest(points, k):
    heap = []
    for x, y in points:
        heapq.heappush(heap, (-(x * x + y * y), x, y))
        if len(heap) > k:
            heapq.heappop(heap)
    return [[x, y] for _, x, y in heap]
```
**סיבוכיות:** זמן O(n log k), זיכרון O(k).

## kth-largest-element-in-an-array
החזר את האיבר ה-`k` הגדול ביותר במערך, לפי הסדר הממוין ולא האיבר השונה ה-k.

**דוגמה:** `nums = [3,2,1,5,6,4], k = 2` → `5`

@hint
Min-heap בגודל k, או Quickselect שרץ בממוצע ב-O(n).

@solution
Min-heap בגודל k. אחרי מעבר על כל המערך, השורש הוא התשובה.
```python
import heapq

def find_kth_largest(nums, k):
    heap = nums[:k]
    heapq.heapify(heap)
    for x in nums[k:]:
        if x > heap[0]:
            heapq.heapreplace(heap, x)
    return heap[0]
```
**סיבוכיות:** זמן O(n log k). עם Quickselect: O(n) בממוצע.

## task-scheduler
נתונה רשימת משימות (אותיות) ומספר `n`. בין שתי הרצות של אותה משימה חייבות לעבור לפחות `n` יחידות זמן. כל משימה לוקחת יחידה אחת, ומותר להשאיר את המעבד בלי עבודה (idle). מה מספר היחידות המינימלי לסיים הכל?

**דוגמה:** `tasks = ["A","A","A","B","B","B"], n = 2` → `8`, כלומר A B idle A B idle A B.

@hint
המשימה השכיחה ביותר קובעת את "המסגרת".

@solution
אם השכיחות המקסימלית היא f, ויש `cnt` משימות עם השכיחות הזו, צריך לפחות `(f-1)·(n+1) + cnt` יחידות. אם יש הרבה סוגי משימות אין idle בכלל, ואז התשובה היא `len(tasks)`.
```python
from collections import Counter

def least_interval(tasks, n):
    freq = Counter(tasks).values()
    f = max(freq)
    cnt = sum(1 for v in freq if v == f)
    return max(len(tasks), (f - 1) * (n + 1) + cnt)
```
**סיבוכיות:** זמן O(n), זיכרון O(1), כי יש 26 אותיות בלבד.

## design-twitter
ממש גרסה מוקטנת של טוויטר:
- `post_tweet(user, tweet_id)`
- `get_news_feed(user)`: עשרת הציוצים האחרונים של המשתמש ושל מי שהוא עוקב אחריו, מהחדש לישן.
- `follow(a, b)`
- `unfollow(a, b)`

**דוגמה:** `post_tweet(1,5); get_news_feed(1) → [5]; follow(1,2); post_tweet(2,6); get_news_feed(1) → [6,5]; unfollow(1,2); get_news_feed(1) → [5]`

@hint
שעון גלובלי לכל ציוץ. הפיד הוא מיזוג של k רשימות ממוינות, כמו ב-Merge K Sorted Lists.

@solution
לכל משתמש נשמרת רשימת ציוצים (זמן, id). בפיד מכניסים ל-heap את הציוץ האחרון מכל רשימה ושולפים 10.
```python
import heapq
from collections import defaultdict

class Twitter:
    def __init__(self):
        self.time = 0
        self.tweets = defaultdict(list)
        self.following = defaultdict(set)

    def post_tweet(self, user, tweet_id):
        self.time += 1
        self.tweets[user].append((self.time, tweet_id))

    def get_news_feed(self, user):
        heap = []
        for u in self.following[user] | {user}:
            if self.tweets[u]:
                i = len(self.tweets[u]) - 1
                t, tid = self.tweets[u][i]
                heap.append((-t, tid, u, i))
        heapq.heapify(heap)
        res = []
        while heap and len(res) < 10:
            _, tid, u, i = heapq.heappop(heap)
            res.append(tid)
            if i > 0:
                t, nid = self.tweets[u][i - 1]
                heapq.heappush(heap, (-t, nid, u, i - 1))
        return res

    def follow(self, a, b):
        if a != b:
            self.following[a].add(b)

    def unfollow(self, a, b):
        self.following[a].discard(b)
```
**סיבוכיות:** get_news_feed ב-O(F + 10 log F), כאשר F הוא מספר הנעקבים.

## find-median-from-data-stream
ממש מבנה שמקבל מספרים עם `add_num(x)`, ומחזיר בכל רגע את החציון עם `find_median()`.

**דוגמה:** `add_num(1); add_num(2); find_median() → 1.5; add_num(3); find_median() → 2`

@hint
שני heaps: max-heap לחצי הקטן ו-min-heap לחצי הגדול.

@solution
החצי הקטן שמור כ-max-heap (מספרים שליליים) והחצי הגדול כ-min-heap. שומרים שהחצי הקטן גדול לכל היותר באיבר אחד. החציון נמצא בראשים.
```python
import heapq

class MedianFinder:
    def __init__(self):
        self.low, self.high = [], []  # low: max-heap (negated)

    def add_num(self, x):
        heapq.heappush(self.low, -x)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def find_median(self):
        if len(self.low) > len(self.high):
            return float(-self.low[0])
        return (-self.low[0] + self.high[0]) / 2
```
**סיבוכיות:** add ב-O(log n), find ב-O(1).
