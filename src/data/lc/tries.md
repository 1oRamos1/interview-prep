## implement-trie-prefix-tree
ממש Trie עם `insert(word)`, `search(word)` (האם המילה המלאה הוכנסה) ו-`starts_with(prefix)` (האם יש מילה שמתחילה בקידומת).

**דוגמה:** `insert("apple"); search("apple") → True; search("app") → False; starts_with("app") → True`

@hint
כל צומת מחזיק מילון ילדים לפי תו, ודגל שמסמן "כאן נגמרת מילה".

@solution
```python
class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True

    def _find(self, s):
        node = self.root
        for ch in s:
            if ch not in node:
                return None
            node = node[ch]
        return node

    def search(self, word):
        node = self._find(word)
        return node is not None and "$" in node

    def starts_with(self, prefix):
        return self._find(prefix) is not None
```
**סיבוכיות:** O(L) לכל פעולה, כאשר L הוא אורך המילה.

## design-add-and-search-words-data-structure
ממש מבנה עם `add_word(word)` ו-`search(word)`. במילת החיפוש, `.` מתאים לכל אות.

**דוגמה:** `add_word("bad"); add_word("dad"); search("pad") → False; search(".ad") → True; search("b..") → True`

@hint
Trie. כשמגיעים ל-`.`, מנסים את כל הילדים.

@solution
DFS על ה-Trie. אות רגילה ממשיכה לילד אחד, ו-`.` מתפצלת לכל הילדים.
```python
class WordDictionary:
    def __init__(self):
        self.root = {}

    def add_word(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True

    def search(self, word):
        def dfs(node, i):
            if i == len(word):
                return "$" in node
            ch = word[i]
            if ch == ".":
                return any(dfs(child, i + 1) for k, child in node.items() if k != "$")
            return ch in node and dfs(node[ch], i + 1)
        return dfs(self.root, 0)
```
**סיבוכיות:** add ב-O(L). search ב-O(L) בלי נקודות, ובמקרה הגרוע O(26^L).

## word-search-ii
בהינתן לוח אותיות ורשימת מילים, החזר את כל המילים שאפשר ליצור במסלול של תאים סמוכים (למעלה, למטה, ימינה, שמאלה), בלי להשתמש באותו תא פעמיים באותה מילה.

**דוגמה:** `board = [["o","a","a","n"],["e","t","a","e"],["i","h","k","r"],["i","f","l","v"]], words = ["oath","pea","eat","rain"]` → `["eat","oath"]`

@hint
במקום לחפש כל מילה בנפרד, הכנס את כל המילים ל-Trie וחפש את כולן במקביל.

@solution
בונים Trie מהמילים, ומכל תא מריצים DFS שמתקדם ב-Trie. כשמגיעים לסוף מילה מוסיפים אותה לתוצאה ומוחקים את הסימון, כדי לא למצוא אותה שוב.
```python
def find_words(board, words):
    root = {}
    for w in words:
        node = root
        for ch in w:
            node = node.setdefault(ch, {})
        node["$"] = w
    rows, cols, res = len(board), len(board[0]), []

    def dfs(r, c, parent):
        ch = board[r][c]
        node = parent[ch]
        if "$" in node:
            res.append(node.pop("$"))
        board[r][c] = "#"
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and board[nr][nc] in node:
                dfs(nr, nc, node)
        board[r][c] = ch
        if not node:
            parent.pop(ch)  # prune finished branches

    for r in range(rows):
        for c in range(cols):
            if board[r][c] in root:
                dfs(r, c, root)
    return res
```
**סיבוכיות:** זמן O(R·C·4^L) במקרה הגרוע. הגיזום של ענפים שסיימנו מקצר מאוד בפועל.
