## number-of-islands
בהינתן רשת של `"1"` (יבשה) ו-`"0"` (מים), ספור כמה איים יש. אי הוא קבוצה של תאי יבשה שמחוברים אופקית או אנכית.

**דוגמה:** `[["1","1","0","0"],["1","1","0","0"],["0","0","1","0"],["0","0","0","1"]]` → `3`

@hint
כשמוצאים יבשה, "מטביעים" את כל האי עם DFS או BFS.

@solution
עוברים על כל התאים. כל תא `"1"` שעוד לא ביקרנו בו מתחיל אי חדש, ו-DFS מסמן את כל האי.
```python
def num_islands(grid):
    rows, cols = len(grid), len(grid[0])
    def sink(r, c):
        if 0 <= r < rows and 0 <= c < cols and grid[r][c] == "1":
            grid[r][c] = "0"
            sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1)
    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                count += 1
                sink(r, c)
    return count
```
**סיבוכיות:** זמן O(R·C), זיכרון O(R·C) לרקורסיה.

## max-area-of-island
ברשת של 0 ו-1 (מספרים), החזר את השטח של האי הגדול ביותר, או 0 אם אין איים.

**דוגמה:** רשת שבה האי הגדול כולל 6 תאים → `6`

@hint
כמו Number of Islands, אבל ה-DFS מחזיר כמה תאים הוא ספר.

@solution
```python
def max_area_of_island(grid):
    rows, cols = len(grid), len(grid[0])
    def area(r, c):
        if not (0 <= r < rows and 0 <= c < cols) or grid[r][c] != 1:
            return 0
        grid[r][c] = 0
        return 1 + area(r + 1, c) + area(r - 1, c) + area(r, c + 1) + area(r, c - 1)
    return max((area(r, c) for r in range(rows) for c in range(cols)), default=0)
```
**סיבוכיות:** זמן O(R·C).

## clone-graph
בהינתן צומת בגרף לא מכוון וקשיר (לכל צומת יש `val` ורשימת `neighbors`), החזר עותק עמוק של כל הגרף.

**דוגמה:** גרף 1-2-3-4-1 → גרף חדש עם אותו מבנה, שבנוי מצמתים חדשים.

@hint
מילון מצומת מקורי לעותק שלו מונע לולאה אינסופית במעגלים.

@solution
```python
def clone_graph(node):
    if not node:
        return None
    copies = {}
    def clone(n):
        if n in copies:
            return copies[n]
        c = copies[n] = Node(n.val)
        c.neighbors = [clone(x) for x in n.neighbors]
        return c
    return clone(node)
```
**סיבוכיות:** זמן O(V + E).

## walls-and-gates
ברשת יש `-1` (קיר), `0` (שער) ו-`INF = 2147483647` (חדר ריק). מלא כל חדר במרחק שלו מהשער הקרוב ביותר. חדר שאי אפשר להגיע ממנו לשער נשאר INF. השינוי נעשה בתוך הרשת עצמה.

**דוגמה:** החדרים הסמוכים לשער יקבלו 1, אלה שאחריהם 2, וכן הלאה.

@hint
BFS שמתחיל **מכל השערים בבת אחת** (multi-source BFS).

@solution
מכניסים לתור את כל השערים. BFS מתקדם שכבה אחר שכבה, ולכן הפעם הראשונה שמגיעים לחדר היא המרחק הקצר ביותר אליו.
```python
from collections import deque

def walls_and_gates(rooms):
    INF = 2147483647
    rows, cols = len(rooms), len(rooms[0])
    q = deque((r, c) for r in range(rows) for c in range(cols) if rooms[r][c] == 0)
    while q:
        r, c = q.popleft()
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and rooms[nr][nc] == INF:
                rooms[nr][nc] = rooms[r][c] + 1
                q.append((nr, nc))
```
**סיבוכיות:** זמן O(R·C).

## rotting-oranges
ברשת יש `0` (ריק), `1` (תפוז טרי) ו-`2` (תפוז רקוב). בכל דקה, כל תפוז טרי שנמצא ליד תפוז רקוב נרקב. החזר כמה דקות יעברו עד שאין תפוזים טריים, או `-1` אם זה לא יקרה אף פעם.

**דוגמה:** `[[2,1,1],[1,1,0],[0,1,1]]` → `4`

@hint
Multi-source BFS מכל התפוזים הרקובים. כל שכבה ב-BFS היא דקה אחת.

@solution
```python
from collections import deque

def oranges_rotting(grid):
    rows, cols = len(grid), len(grid[0])
    q = deque((r, c) for r in range(rows) for c in range(cols) if grid[r][c] == 2)
    fresh = sum(row.count(1) for row in grid)
    minutes = 0
    while q and fresh:
        for _ in range(len(q)):
            r, c = q.popleft()
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    q.append((nr, nc))
        minutes += 1
    return -1 if fresh else minutes
```
**סיבוכיות:** זמן O(R·C).

## pacific-atlantic-water-flow
ברשת גבהים, האוקיינוס השקט נמצא מעל ומשמאל והאטלנטי מתחת ומימין. מים זורמים לתא שכן בגובה שווה או נמוך יותר. החזר את כל התאים שמהם מים יכולים להגיע לשני האוקיינוסים.

**דוגמה:** ברשת `[[1,2,2,3,5],[3,2,3,4,4],[2,4,5,3,1],[6,7,1,4,5],[5,1,1,2,4]]`, התא `[0,4]` הוא אחד מהתשובות.

@hint
הפוך את הכיוון: התחל מהאוקיינוס ו"טפס" לתאים גבוהים או שווים.

@solution
מריצים DFS אחד מגבולות השקט ו-DFS שני מגבולות האטלנטי. התשובה היא החיתוך של שתי קבוצות התאים שהגענו אליהם.
```python
def pacific_atlantic(heights):
    rows, cols = len(heights), len(heights[0])
    def dfs(r, c, seen):
        seen.add((r, c))
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if (0 <= nr < rows and 0 <= nc < cols and (nr, nc) not in seen
                    and heights[nr][nc] >= heights[r][c]):
                dfs(nr, nc, seen)
    pac, atl = set(), set()
    for r in range(rows):
        dfs(r, 0, pac); dfs(r, cols - 1, atl)
    for c in range(cols):
        dfs(0, c, pac); dfs(rows - 1, c, atl)
    return [list(x) for x in pac & atl]
```
**סיבוכיות:** זמן O(R·C).

## surrounded-regions
בלוח של `"X"` ו-`"O"`, הפוך ל-`"X"` כל אזור של `"O"` שמוקף לגמרי ב-`"X"`. אזור שנוגע בגבול הלוח לא נחשב מוקף. השינוי נעשה בתוך הלוח עצמו.

**דוגמה:** `"O"` באמצע הלוח, מוקף ב-`"X"`, הופך ל-`"X"`. `"O"` שנמצא על הגבול נשאר.

@hint
קל יותר למצוא את מה **שלא** מוקף: כל מה שמחובר לגבול.

@solution
מסמנים ב-DFS זמנית כ-`"T"` כל `"O"` שמחובר לגבול. אחר כך כל `"O"` שנשאר הופך ל-`"X"`, וכל `"T"` חוזר להיות `"O"`.
```python
def solve(board):
    rows, cols = len(board), len(board[0])
    def mark(r, c):
        if 0 <= r < rows and 0 <= c < cols and board[r][c] == "O":
            board[r][c] = "T"
            mark(r + 1, c); mark(r - 1, c); mark(r, c + 1); mark(r, c - 1)
    for r in range(rows):
        mark(r, 0); mark(r, cols - 1)
    for c in range(cols):
        mark(0, c); mark(rows - 1, c)
    for r in range(rows):
        for c in range(cols):
            board[r][c] = "O" if board[r][c] == "T" else "X"
```
**סיבוכיות:** זמן O(R·C).

## course-schedule
יש `n` קורסים ורשימת דרישות קדם, כאשר `[a, b]` אומר שכדי ללמוד את a צריך קודם את b. האם אפשר לסיים את כל הקורסים?

**דוגמה:** `n = 2, [[1,0]]` → `True` · `n = 2, [[1,0],[0,1]]` → `False`

@hint
אפשר לסיים את כל הקורסים רק אם אין מעגל בגרף התלויות.

@solution
מיון טופולוגי (אלגוריתם Kahn): מתחילים מקורסים בלי דרישות קדם, ובכל פעם "משחררים" את הקורסים שתלויים בהם. אם הצלחנו לעבור על כל n הקורסים, אין מעגל.
```python
from collections import deque

def can_finish(n, prerequisites):
    graph = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in prerequisites:
        graph[b].append(a)
        indeg[a] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    done = 0
    while q:
        x = q.popleft()
        done += 1
        for y in graph[x]:
            indeg[y] -= 1
            if indeg[y] == 0:
                q.append(y)
    return done == n
```
**סיבוכיות:** זמן O(V + E).

## course-schedule-ii
כמו Course Schedule, אבל צריך להחזיר סדר לימוד אפשרי, או `[]` אם אין כזה.

**דוגמה:** `n = 4, [[1,0],[2,0],[3,1],[3,2]]` → `[0,1,2,3]` או `[0,2,1,3]`

@hint
הסדר שבו Kahn מוציא קורסים מהתור הוא מיון טופולוגי.

@solution
```python
from collections import deque

def find_order(n, prerequisites):
    graph = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in prerequisites:
        graph[b].append(a)
        indeg[a] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        x = q.popleft()
        order.append(x)
        for y in graph[x]:
            indeg[y] -= 1
            if indeg[y] == 0:
                q.append(y)
    return order if len(order) == n else []
```
**סיבוכיות:** זמן O(V + E).

## graph-valid-tree
בהינתן `n` צמתים (0 עד n-1) ורשימת קשתות לא מכוונות, בדוק אם הן יוצרות עץ תקין.

**דוגמה:** `n = 5, [[0,1],[0,2],[0,3],[1,4]]` → `True` · `n = 5, [[0,1],[1,2],[2,3],[1,3],[1,4]]` → `False`

@hint
עץ עם n צמתים = בדיוק n-1 קשתות + אין מעגל (או: קשיר).

@solution
אם אין בדיוק n-1 קשתות, זה לא עץ. אחרת משתמשים ב-Union-Find: קשת שמחברת שני צמתים שכבר באותה קבוצה יוצרת מעגל.
```python
def valid_tree(n, edges):
    if len(edges) != n - 1:
        return False
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return False
        parent[ra] = rb
    return True
```
**סיבוכיות:** זמן O(n·α(n)), כלומר כמעט O(n).

## number-of-connected-components-in-an-undirected-graph
בהינתן `n` צמתים וקשתות לא מכוונות, החזר את מספר רכיבי הקשירות.

**דוגמה:** `n = 5, [[0,1],[1,2],[3,4]]` → `2`

@hint
Union-Find: כל איחוד מוצלח מקטין את מספר הרכיבים באחד.

@solution
```python
def count_components(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    count = n
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            count -= 1
    return count
```
**סיבוכיות:** זמן כמעט O(n + E).

## redundant-connection
גרף שהיה עץ עם הצמתים 1 עד n קיבל קשת אחת נוספת. החזר את הקשת שאפשר להסיר כדי שיחזור להיות עץ. אם יש כמה תשובות, החזר את זו שמופיעה אחרונה ברשימה.

**דוגמה:** `[[1,2],[1,3],[2,3]]` → `[2,3]`

@hint
הקשת הראשונה שמחברת שני צמתים שכבר מחוברים היא זו שסוגרת מעגל.

@solution
```python
def find_redundant_connection(edges):
    parent = list(range(len(edges) + 1))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return [a, b]
        parent[ra] = rb
```
**סיבוכיות:** זמן כמעט O(n).

## word-ladder
בהינתן מילת התחלה `begin`, מילת סיום `end` ורשימת מילים מותרות, מצא את אורך השרשרת הקצרה ביותר מ-`begin` ל-`end`. בכל צעד משנים אות אחת, וכל מילה בדרך חייבת להיות ברשימה. אם אין שרשרת כזו, החזר 0.

**דוגמה:** `begin = "hit", end = "cog", words = ["hot","dot","dog","lot","log","cog"]` → `5`, השרשרת hit→hot→dot→dog→cog.

@hint
המילים הן צמתים, ושינוי של אות אחת הוא קשת. מחפשים מסלול קצר ביותר, ולכן BFS.

@solution
BFS. לכל מילה מנסים להחליף כל אות בכל אחת מ-26 האותיות, ובודקים אם התוצאה ב-set של המילים. מילה שביקרנו בה נמחקת מה-set.
```python
from collections import deque

def ladder_length(begin, end, words):
    words = set(words)
    if end not in words:
        return 0
    q = deque([(begin, 1)])
    while q:
        w, d = q.popleft()
        if w == end:
            return d
        for i in range(len(w)):
            for ch in "abcdefghijklmnopqrstuvwxyz":
                nw = w[:i] + ch + w[i + 1:]
                if nw in words:
                    words.remove(nw)
                    q.append((nw, d + 1))
    return 0
```
**סיבוכיות:** זמן O(N·L·26), כאשר N הוא מספר המילים ו-L אורך המילה.
