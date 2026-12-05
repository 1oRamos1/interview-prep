## meeting-rooms
בהינתן רשימת פגישות `[start, end]`, האם אדם אחד יכול להשתתף בכולן, כלומר אין חפיפות?

**דוגמה:** `[[0,30],[5,10],[15,20]]` → `False` · `[[7,10],[2,4]]` → `True`

@hint
מיין לפי זמן התחלה ובדוק כל זוג פגישות צמודות.

@solution
```python
def can_attend_meetings(intervals):
    intervals.sort()
    return all(intervals[i - 1][1] <= intervals[i][0] for i in range(1, len(intervals)))
```
**סיבוכיות:** זמן O(n log n).

## insert-interval
נתונה רשימה ממוינת של אינטרוולים שלא חופפים זה לזה, ואינטרוול חדש. הכנס אותו למקום ומזג חפיפות, כך שהרשימה תישאר ממוינת ובלי חפיפות.

**דוגמה:** `[[1,3],[6,9]]` + `[2,5]` → `[[1,5],[6,9]]`

@hint
שלושה שלבים: מה שנגמר לפני החדש, מה שחופף לו, ומה שמתחיל אחריו.

@solution
```python
def insert(intervals, new):
    res, i, n = [], 0, len(intervals)
    while i < n and intervals[i][1] < new[0]:
        res.append(intervals[i]); i += 1
    start, end = new
    while i < n and intervals[i][0] <= end:
        start = min(start, intervals[i][0])
        end = max(end, intervals[i][1])
        i += 1
    res.append([start, end])
    res.extend(intervals[i:])
    return res
```
**סיבוכיות:** זמן O(n).

## merge-intervals
מזג את כל האינטרוולים החופפים.

**דוגמה:** `[[1,3],[2,6],[8,10],[15,18]]` → `[[1,6],[8,10],[15,18]]`

@hint
מיין לפי התחלה. אינטרוול חופף לקודם אם הוא מתחיל לפני שהקודם נגמר.

@solution
```python
def merge(intervals):
    intervals.sort()
    res = []
    for s, e in intervals:
        if res and s <= res[-1][1]:
            res[-1][1] = max(res[-1][1], e)
        else:
            res.append([s, e])
    return res
```
**סיבוכיות:** זמן O(n log n).

## non-overlapping-intervals
מה המספר המינימלי של אינטרוולים שצריך להסיר כדי שהשאר לא יחפפו? אינטרוולים שרק נוגעים זה בזה בקצה לא נחשבים חופפים.

**דוגמה:** `[[1,2],[2,3],[3,4],[1,3]]` → `1`

@hint
מיין לפי סוף. כשיש התנגשות, תמיד עדיף להשאיר את האינטרוול שנגמר מוקדם יותר.

@solution
```python
def erase_overlap_intervals(intervals):
    intervals.sort(key=lambda x: x[1])
    removed, end = 0, float("-inf")
    for s, e in intervals:
        if s >= end:
            end = e
        else:
            removed += 1
    return removed
```
**סיבוכיות:** זמן O(n log n).

## meeting-rooms-ii
מה מספר חדרי הישיבות המינימלי שנדרש לכל הפגישות?

**דוגמה:** `[[0,30],[5,10],[15,20]]` → `2`

@hint
Min-heap של זמני הסיום של החדרים התפוסים. או: למיין בנפרד זמני התחלה וזמני סיום.

@solution
ממיינים לפי התחלה. אם החדר שמתפנה ראשון (השורש ב-heap) כבר פנוי, משתמשים בו. אחרת פותחים חדר חדש. גודל ה-heap בסוף הוא התשובה.
```python
import heapq

def min_meeting_rooms(intervals):
    ends = []
    for s, e in sorted(intervals):
        if ends and ends[0] <= s:
            heapq.heapreplace(ends, e)
        else:
            heapq.heappush(ends, e)
    return len(ends)
```
**סיבוכיות:** זמן O(n log n).

## minimum-interval-to-include-each-query
נתונים אינטרוולים ושאילתות. לכל שאילתה q, החזר את **הגודל** (`end - start + 1`) של האינטרוול הקטן ביותר שמכיל את q, או `-1` אם אין כזה.

**דוגמה:** `intervals = [[1,4],[2,4],[3,6],[4,4]], queries = [2,3,4,5]` → `[3,3,1,4]`

@hint
ממיינים את השאילתות ואת האינטרוולים. כשעוברים על השאילתות בסדר עולה, מוסיפים ל-heap כל אינטרוול שהתחיל ומוציאים כל אינטרוול שכבר נגמר.

@solution
Heap של (גודל, סוף). לכל שאילתה מוסיפים את האינטרוולים שמתחילים לפניה, ומוציאים מה-heap את אלה שנגמרו לפניה. השורש הוא התשובה.
```python
import heapq

def min_interval(intervals, queries):
    intervals.sort()
    heap, res, i = [], {}, 0
    for q in sorted(queries):
        while i < len(intervals) and intervals[i][0] <= q:
            l, r = intervals[i]
            heapq.heappush(heap, (r - l + 1, r))
            i += 1
        while heap and heap[0][1] < q:
            heapq.heappop(heap)
        res[q] = heap[0][0] if heap else -1
    return [res[q] for q in queries]
```
**סיבוכיות:** זמן O((n + q) log n).
