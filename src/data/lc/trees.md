## invert-binary-tree
הפוך עץ בינארי (צמתים עם `val`, `left`, `right`) כמו בראי: בכל צומת מחליפים בין הבן השמאלי לימני.

**דוגמה:** `[4,2,7,1,3,6,9]` → `[4,7,2,9,6,3,1]`

@hint
רקורסיה: הפוך את שני תתי-העצים והחלף ביניהם.

@solution
```python
def invert_tree(root):
    if root:
        root.left, root.right = invert_tree(root.right), invert_tree(root.left)
    return root
```
**סיבוכיות:** זמן O(n), זיכרון O(h), כאשר h הוא גובה העץ.

## maximum-depth-of-binary-tree
החזר את העומק המקסימלי של עץ בינארי, כלומר מספר הצמתים במסלול הארוך ביותר מהשורש לעלה.

**דוגמה:** `[3,9,20,null,null,15,7]` → `3`

@hint
העומק של צומת = 1 + העומק המקסימלי מבין הילדים שלו.

@solution
```python
def max_depth(root):
    if not root:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))
```
**סיבוכיות:** זמן O(n), זיכרון O(h). אפשר גם BFS לפי רמות.

## diameter-of-binary-tree
החזר את הקוטר של עץ בינארי: מספר **הקשתות** במסלול הארוך ביותר בין שני צמתים כלשהם. המסלול לא חייב לעבור בשורש.

**דוגמה:** `[1,2,3,4,5]` → `3`, המסלול 4→2→1→3.

@hint
המסלול הארוך ביותר שעובר דרך צומת = עומק שמאל + עומק ימין.

@solution
DFS שמחזיר את העומק של כל צומת ובדרך מעדכן את התשובה ב-`left + right`.
```python
def diameter_of_binary_tree(root):
    best = 0
    def depth(node):
        nonlocal best
        if not node:
            return 0
        l, r = depth(node.left), depth(node.right)
        best = max(best, l + r)
        return 1 + max(l, r)
    depth(root)
    return best
```
**סיבוכיות:** זמן O(n), זיכרון O(h).

## balanced-binary-tree
בדוק אם עץ בינארי מאוזן: בכל צומת, ההפרש בין הגבהים של שני תתי-העצים הוא לכל היותר 1.

**דוגמה:** `[3,9,20,null,null,15,7]` → `True`

@hint
אל תחשב גובה מחדש בכל צומת. החזר גובה, או סימן מיוחד שאומר "לא מאוזן".

@solution
DFS שמחזיר גובה, או -1 ברגע שמתגלה חוסר איזון.
```python
def is_balanced(root):
    def h(node):
        if not node:
            return 0
        l, r = h(node.left), h(node.right)
        if l < 0 or r < 0 or abs(l - r) > 1:
            return -1
        return 1 + max(l, r)
    return h(root) >= 0
```
**סיבוכיות:** זמן O(n), זיכרון O(h).

## same-tree
בדוק אם שני עצים בינאריים זהים, גם במבנה וגם בערכים.

**דוגמה:** `[1,2,3]`, `[1,2,3]` → `True` · `[1,2]`, `[1,null,2]` → `False`

@hint
רקורסיה על שני העצים במקביל.

@solution
```python
def is_same_tree(p, q):
    if not p or not q:
        return p is q
    return p.val == q.val and is_same_tree(p.left, q.left) and is_same_tree(p.right, q.right)
```
**סיבוכיות:** זמן O(n), זיכרון O(h).

## subtree-of-another-tree
בהינתן עצים `root` ו-`sub`, בדוק אם `sub` מופיע כתת-עץ של `root`, כלומר צומת כלשהו ב-`root` וכל הצאצאים שלו זהים ל-`sub`.

**דוגמה:** `root = [3,4,5,1,2], sub = [4,1,2]` → `True`

@hint
השתמש ב-Same Tree על כל צומת.

@solution
```python
def is_subtree(root, sub):
    if not root:
        return False
    return is_same_tree(root, sub) or is_subtree(root.left, sub) or is_subtree(root.right, sub)
```
**סיבוכיות:** זמן O(n·m). אפשר להגיע ל-O(n + m) עם serialization וחיפוש מחרוזת.

## lowest-common-ancestor-of-a-binary-search-tree
בהינתן **עץ חיפוש בינארי** ושני צמתים `p` ו-`q`, החזר את האב המשותף הנמוך ביותר שלהם (LCA). צומת נחשב גם לאב של עצמו.

**דוגמה:** בעץ `[6,2,8,0,4,7,9]`, ה-LCA של 2 ו-8 הוא `6`, וה-LCA של 2 ו-4 הוא `2`.

@hint
בעץ חיפוש, הערכים אומרים לך לאיזה כיוון ללכת.

@solution
אם שני הערכים קטנים מהצומת הולכים שמאלה, ואם שניהם גדולים הולכים ימינה. אחרת זה נקודת הפיצול, וזה ה-LCA.
```python
def lowest_common_ancestor(root, p, q):
    while root:
        if p.val < root.val and q.val < root.val:
            root = root.left
        elif p.val > root.val and q.val > root.val:
            root = root.right
        else:
            return root
```
**סיבוכיות:** זמן O(h), זיכרון O(1).

## binary-tree-level-order-traversal
החזר את הערכים של העץ לפי רמות: רשימה לכל רמה, משמאל לימין.

**דוגמה:** `[3,9,20,null,null,15,7]` → `[[3],[9,20],[15,7]]`

@hint
BFS עם תור, ובכל סיבוב מעבדים רמה שלמה.

@solution
בכל סיבוב מוציאים מהתור בדיוק `len(queue)` צמתים, כלומר רמה אחת.
```python
from collections import deque

def level_order(root):
    res, q = [], deque([root] if root else [])
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
        res.append(level)
    return res
```
**סיבוכיות:** זמן O(n), זיכרון O(n).

## binary-tree-right-side-view
דמיין שאתה עומד מימין לעץ. החזר את הערכים שאתה רואה, מלמעלה למטה.

**דוגמה:** `[1,2,3,null,5,null,4]` → `[1,3,4]`

@hint
בכל רמה, הצומת האחרון הוא זה שרואים.

@solution
BFS לפי רמות, ומכל רמה לוקחים את הצומת האחרון.
```python
from collections import deque

def right_side_view(root):
    res, q = [], deque([root] if root else [])
    while q:
        for i in range(len(q)):
            node = q.popleft()
            if i == 0:
                res.append(node.val)
            if node.right: q.append(node.right)
            if node.left: q.append(node.left)
    return res
```
**סיבוכיות:** זמן O(n), זיכרון O(n).

## count-good-nodes-in-binary-tree
צומת הוא "טוב" אם אין במסלול מהשורש אליו ערך גדול ממנו. החזר את מספר הצמתים הטובים.

**דוגמה:** `[3,1,4,3,null,1,5]` → `4`

@hint
DFS שמעביר למטה את המקסימום של המסלול.

@solution
```python
def good_nodes(root):
    def dfs(node, mx):
        if not node:
            return 0
        good = 1 if node.val >= mx else 0
        mx = max(mx, node.val)
        return good + dfs(node.left, mx) + dfs(node.right, mx)
    return dfs(root, float("-inf"))
```
**סיבוכיות:** זמן O(n), זיכרון O(h).

## validate-binary-search-tree
בדוק אם עץ בינארי הוא עץ חיפוש תקין: כל ערך בתת-העץ השמאלי קטן מהצומת, וכל ערך בתת-העץ הימני גדול ממנו.

**דוגמה:** `[2,1,3]` → `True` · `[5,1,4,null,null,3,6]` → `False`

@hint
לא מספיק לבדוק רק את הילדים הישירים. העבר לכל צומת טווח (low, high) שהערך שלו חייב להיות בתוכו.

@solution
```python
def is_valid_bst(root, low=float("-inf"), high=float("inf")):
    if not root:
        return True
    if not (low < root.val < high):
        return False
    return is_valid_bst(root.left, low, root.val) and is_valid_bst(root.right, root.val, high)
```
**סיבוכיות:** זמן O(n), זיכרון O(h). פתרון אחר: מעבר in-order ובדיקה שהערכים עולים.

## kth-smallest-element-in-a-bst
החזר את הערך ה-`k` הקטן ביותר בעץ חיפוש בינארי (k מתחיל מ-1).

**דוגמה:** `[3,1,4,null,2], k = 1` → `1`

@hint
מעבר in-order בעץ חיפוש מחזיר את הערכים בסדר ממוין.

@solution
In-order איטרטיבי עם מחסנית. עוצרים כשמגיעים לאיבר ה-k.
```python
def kth_smallest(root, k):
    stack, cur = [], root
    while True:
        while cur:
            stack.append(cur)
            cur = cur.left
        cur = stack.pop()
        k -= 1
        if k == 0:
            return cur.val
        cur = cur.right
```
**סיבוכיות:** זמן O(h + k), זיכרון O(h).

## construct-binary-tree-from-preorder-and-inorder-traversal
בהינתן מעבר preorder ומעבר inorder של עץ בלי ערכים כפולים, בנה את העץ.

**דוגמה:** `preorder = [3,9,20,15,7], inorder = [9,3,15,20,7]` → `[3,9,20,null,null,15,7]`

@hint
האיבר הראשון ב-preorder הוא השורש. המיקום שלו ב-inorder מפריד בין תת-העץ השמאלי לימני.

@solution
מילון ערך → אינדקס ב-inorder. בונים ברקורסיה ולוקחים את השורשים מ-preorder לפי הסדר.
```python
def build_tree(preorder, inorder):
    idx = {v: i for i, v in enumerate(inorder)}
    it = iter(preorder)
    def build(lo, hi):
        if lo > hi:
            return None
        root = TreeNode(next(it))
        mid = idx[root.val]
        root.left = build(lo, mid - 1)
        root.right = build(mid + 1, hi)
        return root
    return build(0, len(inorder) - 1)
```
**סיבוכיות:** זמן O(n), זיכרון O(n).

## binary-tree-maximum-path-sum
מסלול בעץ הוא רצף צמתים מחוברים שבו כל צומת מופיע פעם אחת לכל היותר. המסלול לא חייב לעבור בשורש. החזר את הסכום המקסימלי של מסלול כלשהו. ערכי הצמתים יכולים להיות שליליים.

**דוגמה:** `[-10,9,20,null,null,15,7]` → `42`, המסלול 15→20→7.

@hint
בכל צומת: מה הסכום הטוב ביותר שאפשר "להעביר למעלה" להורה? ומה הסכום של מסלול שמתכופף בצומת הזה?

@solution
DFS מחזיר את הענף הטוב ביותר שיורד מהצומת (ענף שלילי מוחלף ב-0). בדרך מעדכנים את התשובה ב-`val + left + right`.
```python
def max_path_sum(root):
    best = float("-inf")
    def gain(node):
        nonlocal best
        if not node:
            return 0
        l = max(gain(node.left), 0)
        r = max(gain(node.right), 0)
        best = max(best, node.val + l + r)
        return node.val + max(l, r)
    gain(root)
    return best
```
**סיבוכיות:** זמן O(n), זיכרון O(h).

## serialize-and-deserialize-binary-tree
כתוב `serialize(root)` שהופכת עץ בינארי למחרוזת, ו-`deserialize(data)` שבונה את אותו עץ בדיוק מהמחרוזת.

**דוגמה:** `deserialize(serialize(tree))` מחזיר עץ זהה ל-`tree`.

@hint
Preorder עם סימון מפורש לילד ריק.

@solution
כותבים preorder ומסמנים `#` במקום None. בפענוח קוראים את הטוקנים לפי אותו סדר.
```python
def serialize(root):
    out = []
    def go(node):
        if not node:
            out.append("#")
            return
        out.append(str(node.val))
        go(node.left)
        go(node.right)
    go(root)
    return ",".join(out)

def deserialize(data):
    it = iter(data.split(","))
    def go():
        v = next(it)
        if v == "#":
            return None
        node = TreeNode(int(v))
        node.left = go()
        node.right = go()
        return node
    return go()
```
**סיבוכיות:** זמן O(n), זיכרון O(n).
