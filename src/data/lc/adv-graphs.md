## network-delay-time
ברשת יש `n` צמתים (1 עד n) וקשתות מכוונות `[u, v, w]` עם זמן w. אות נשלח מצומת `k`. תוך כמה זמן יגיע לכל הצמתים? אם יש צומת שהוא לא יגיע אליו, החזר `-1`.

**דוגמה:** `times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2` → `2`

@hint
מרחק קצר ביותר ממקור אחד, עם משקלים אי-שליליים: Dijkstra.

@solution
Dijkstra עם heap. התשובה היא המרחק הגדול ביותר מבין כל הצמתים.
```python
import heapq
from collections import defaultdict

def network_delay_time(times, n, k):
    graph = defaultdict(list)
    for u, v, w in times:
        graph[u].append((v, w))
    dist = {}
    heap = [(0, k)]
    while heap:
        d, u = heapq.heappop(heap)
        if u in dist:
            continue
        dist[u] = d
        for v, w in graph[u]:
            if v not in dist:
                heapq.heappush(heap, (d + w, v))
    return max(dist.values()) if len(dist) == n else -1
```
**סיבוכיות:** זמן O(E log V).

## reconstruct-itinerary
בהינתן רשימת כרטיסי טיסה `[from, to]`, שחזר את המסלול שמתחיל ב-`"JFK"` ומשתמש בכל כרטיס פעם אחת בדיוק. אם יש כמה מסלולים, החזר את הקטן ביותר לפי סדר מילוני.

**דוגמה:** `[["MUC","LHR"],["JFK","MUC"],["SFO","SJC"],["LHR","SFO"]]` → `["JFK","MUC","LHR","SFO","SJC"]`

@hint
זה מסלול אוילר. אלגוריתם Hierholzer: DFS שמוסיף צומת לתוצאה רק כשאין ממנו יותר יציאות.

@solution
ממיינים את היעדים של כל שדה תעופה. DFS לוקח כל פעם את היעד הקטן הבא, ומוסיף שדה לתוצאה רק כשאין ממנו עוד טיסות. בסוף הופכים את התוצאה.
```python
from collections import defaultdict

def find_itinerary(tickets):
    graph = defaultdict(list)
    for a, b in sorted(tickets, reverse=True):
        graph[a].append(b)  # pop() from the end gives the smallest
    route = []
    def visit(a):
        while graph[a]:
            visit(graph[a].pop())
        route.append(a)
    visit("JFK")
    return route[::-1]
```
**סיבוכיות:** זמן O(E log E).

## min-cost-to-connect-all-points
בהינתן נקודות במישור, המחיר לחבר שתי נקודות הוא מרחק מנהטן `|x1-x2| + |y1-y2|`. החזר את המחיר המינימלי לחבר את כל הנקודות.

**דוגמה:** `[[0,0],[2,2],[3,10],[5,2],[7,0]]` → `20`

@hint
עץ פורש מינימלי (MST). בגרף מלא, Prim עם מערך מרחקים רץ ב-O(n²).

@solution
Prim: מחזיקים לכל נקודה את המחיר הזול ביותר לחבר אותה לעץ. בכל צעד מוסיפים את הזולה ביותר ומעדכנים את האחרות.
```python
def min_cost_connect_points(points):
    n = len(points)
    cost = [float("inf")] * n
    cost[0] = 0
    in_tree = [False] * n
    total = 0
    for _ in range(n):
        i = min((j for j in range(n) if not in_tree[j]), key=lambda j: cost[j])
        in_tree[i] = True
        total += cost[i]
        for j in range(n):
            if not in_tree[j]:
                d = abs(points[i][0] - points[j][0]) + abs(points[i][1] - points[j][1])
                cost[j] = min(cost[j], d)
    return total
```
**סיבוכיות:** זמן O(n²).

## swim-in-rising-water
ברשת `n×n`, `grid[r][c]` הוא הגובה של התא. בזמן t המים בגובה t, ומותר לשחות בין תאים סמוכים שהגובה של שניהם לכל היותר t. מה הזמן המינימלי להגיע מ-(0,0) ל-(n-1,n-1)?

**דוגמה:** `[[0,2],[1,3]]` → `3`

@hint
מחפשים מסלול שבו הגובה המקסימלי הוא הקטן ביותר. אפשר לעשות את זה עם Dijkstra על "הגובה המקסימלי עד כאן".

@solution
Heap של (גובה מקסימלי במסלול, תא). בכל צעד מתקדמים מהתא שהמסלול אליו הכי "נמוך".
```python
import heapq

def swim_in_water(grid):
    n = len(grid)
    heap = [(grid[0][0], 0, 0)]
    seen = {(0, 0)}
    while heap:
        t, r, c = heapq.heappop(heap)
        if r == c == n - 1:
            return t
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < n and 0 <= nc < n and (nr, nc) not in seen:
                seen.add((nr, nc))
                heapq.heappush(heap, (max(t, grid[nr][nc]), nr, nc))
```
**סיבוכיות:** זמן O(n² log n).

## alien-dictionary
בשפה זרה משתמשים באותיות לטיניות, אבל בסדר שונה. נתונה רשימת מילים שממוינת לפי הסדר של השפה. החזר סדר אותיות אפשרי. אם הרשימה סותרת את עצמה, החזר `""`.

**דוגמה:** `["wrt","wrf","er","ett","rftt"]` → `"wertf"`

@hint
כל זוג מילים צמודות מלמד על כלל אחד: האות הראשונה שבה הן שונות. מה שמתקבל הוא גרף, ואותו ממיינים טופולוגית.

@solution
בונים קשתות מכל זוג מילים צמודות. מקרה קצה: אם מילה ארוכה מופיעה לפני קידומת שלה (למשל "abc" לפני "ab"), הרשימה לא תקינה. בסוף Kahn, ואם נשאר מעגל מחזירים `""`.
```python
from collections import deque

def alien_order(words):
    graph = {ch: set() for w in words for ch in w}
    indeg = {ch: 0 for ch in graph}
    for a, b in zip(words, words[1:]):
        for x, y in zip(a, b):
            if x != y:
                if y not in graph[x]:
                    graph[x].add(y)
                    indeg[y] += 1
                break
        else:
            if len(a) > len(b):
                return ""
    q = deque(ch for ch in graph if indeg[ch] == 0)
    order = []
    while q:
        x = q.popleft()
        order.append(x)
        for y in graph[x]:
            indeg[y] -= 1
            if indeg[y] == 0:
                q.append(y)
    return "".join(order) if len(order) == len(graph) else ""
```
**סיבוכיות:** זמן O(C), כאשר C הוא סך כל התווים.

## cheapest-flights-within-k-stops
יש `n` ערים וטיסות `[from, to, price]`. מצא את המחיר הזול ביותר מ-`src` ל-`dst` עם עד `k` עצירות בדרך, או `-1` אם אין מסלול כזה.

**דוגמה:** `n = 4, flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], src = 0, dst = 3, k = 1` → `700`

@hint
Bellman-Ford עם בדיוק k+1 סבבים. בכל סבב מעדכנים מתוך עותק של המחירים.

@solution
כל סבב מאפשר טיסה אחת נוספת. העדכון נעשה מתוך עותק של המחירים מהסבב הקודם, כדי שבאותו סבב לא "נשרשר" שתי טיסות.
```python
def find_cheapest_price(n, flights, src, dst, k):
    prices = [float("inf")] * n
    prices[src] = 0
    for _ in range(k + 1):
        nxt = prices[:]
        for a, b, p in flights:
            if prices[a] + p < nxt[b]:
                nxt[b] = prices[a] + p
        prices = nxt
    return prices[dst] if prices[dst] != float("inf") else -1
```
**סיבוכיות:** זמן O(k·E).
