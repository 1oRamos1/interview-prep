# מבני נתונים ואלגוריתמים | 🧮 | השאלות שמופיעות בכל ראיון קוד — דפוסים, טכניקות וניתוח סיבוכיות
@ type=theory tracks=all level=easy

### מתי תשתמש ב-Array ומתי ב-Linked List?
**Array** — זיכרון רציף, גישה לפי אינדקס O(1), cache-friendly מאוד, אבל הכנסה/מחיקה באמצע O(n). **Linked List** — הכנסה/מחיקה O(1) כשיש מצביע לצומת, אבל גישה O(n) וזיכרון נוסף למצביעים, cache-unfriendly. בפועל ברוב המקרים dynamic array מנצח; linked list שימושי ל-LRU cache, תורים, ומימוש של מבני נתונים אחרים.

### מה ההבדל בין Stack ל-Queue? תן שימושים.
**Stack — LIFO**: undo, call stack, בדיקת סוגריים תקינים, DFS איטרטיבי, הערכת ביטויים.
**Queue — FIFO**: BFS, תורי משימות, buffering, rate limiting.
**Deque** — הכנסה/הוצאה משני הצדדים (sliding window maximum). **Priority Queue** — מוציאה לפי עדיפות (מומש ב-Heap).

### מה זה Heap ומתי משתמשים בו?
@ level=medium
עץ בינארי כמעט-מלא שבו כל הורה ≤ ילדיו (min-heap). ממומש במערך. `peek` O(1), `push/pop` O(log n), בנייה מרשימה O(n).
**שימושים:** Top-K elements (min-heap בגודל K → O(n log k)), מיזוג K רשימות ממוינות, Dijkstra, scheduler, median בזרם (שני heaps). בפייתון: `heapq`; ב-Java: `PriorityQueue`.

### מה זה Binary Search Tree ומה הבעיה עם BST לא מאוזן?
BST: לכל צומת — כל הערכים משמאל קטנים, מימין גדולים. חיפוש/הכנסה O(h). אם מכניסים ערכים ממוינים, העץ מתנוון לרשימה ו-h=n → O(n). **עצים מאוזנים** (AVL, Red-Black) שומרים h=O(log n). `TreeMap` ב-Java ו-B-Trees באינדקסים של DB הם עצים מאוזנים (B-Tree עם הרבה ילדים לצומת — מותאם לדיסק).

### הסבר BFS ו-DFS ומתי להשתמש בכל אחד.
@ level=medium
- **BFS** — שכבה אחר שכבה עם Queue. מוצא **מסלול קצר ביותר בגרף לא ממושקל**, שכבות של עץ, "מרחק מינימלי".
- **DFS** — עמוק קודם, רקורסיה או Stack. מתאים ל-backtracking, זיהוי מעגלים, topological sort, רכיבי קשירות, "כל האפשרויות".
שניהם O(V+E). חשוב לנהל `visited` כדי לא להיתקע במעגלים.

### מה זה Dynamic Programming? איך מזהים בעיית DP?
@ level=medium
פתרון בעיה ע"י פירוק לתת-בעיות **חופפות** ושמירת תוצאותיהן. סימנים: "כמה דרכים", "מינימום/מקסימום", "האם אפשר", ויש **optimal substructure**.
שתי גישות: **Top-down** (רקורסיה + memoization) ו-**Bottom-up** (טבלה). דוגמאות: Fibonacci, Climbing Stairs, Coin Change, Longest Common Subsequence, Knapsack, House Robber.
שלבים בראיון: להגדיר state → נוסחת מעבר → base cases → סדר חישוב → אופטימיזציה של זיכרון.

### מה זה טכניקת Two Pointers ו-Sliding Window?
@ level=medium
**Two pointers** — שני אינדקסים שנעים במערך (לרוב ממוין) מהקצוות פנימה או באותו כיוון: Two Sum על מערך ממוין, הסרת כפילויות, palindrome, Container With Most Water.
**Sliding window** — חלון [l, r] שמתרחב ומתכווץ: "תת-מחרוזת הארוכה ביותר בלי תווים חוזרים", "סכום תת-מערך באורך k". הופך O(n²) ל-O(n).

### איך עובד Binary Search ומה הטעויות הנפוצות?
חיפוש במערך ממוין ע"י חציה — O(log n). טעויות: `mid = (lo+hi)/2` גולש בשפות עם int קבוע (עדיף `lo + (hi-lo)/2`), לולאה אינסופית בגלל תנאי עצירה לא נכון, off-by-one בין `lo<=hi` ל-`lo<hi`. טריק מתקדם: **binary search on the answer** — חיפוש על טווח תשובות כשיש פונקציה מונוטונית ("מה הקיבולת המינימלית ש...").

### השווה בין אלגוריתמי מיון: Quick, Merge, Heap, Insertion.
@ level=medium
| מיון | ממוצע | גרוע | זיכרון | יציב? |
|---|---|---|---|---|
| Quick Sort | n log n | n² | log n | לא |
| Merge Sort | n log n | n log n | n | כן |
| Heap Sort | n log n | n log n | 1 | לא |
| Insertion | n² | n² | 1 | כן (מעולה למערכים קטנים/כמעט ממוינים) |
Python ו-Java (לאובייקטים) משתמשים ב-**Timsort** (merge+insertion, יציב). **יציבות** = איברים שווים שומרים על הסדר המקורי — חשוב כשממיינים לפי כמה מפתחות.

### מה זה Graph ואיך מייצגים אותו?
צמתים וקשתות (מכוון/לא מכוון, ממושקל/לא). ייצוג: **Adjacency List** (`{node: [neighbors]}`) — חסכוני לגרפים דלילים, O(V+E) זיכרון; **Adjacency Matrix** — בדיקת קשת O(1) אבל O(V²) זיכרון. אלגוריתמים: BFS/DFS, Dijkstra (משקלים חיוביים), Topological Sort (DAG — תלויות build), Union-Find (רכיבי קשירות).

### מה זה Trie ומתי משתמשים בו?
@ level=medium
עץ שבו כל צומת מייצג תו, ומסלול מהשורש מייצג prefix. הכנסה/חיפוש O(L) כש-L אורך המילה. שימושים: autocomplete, בדיקת איות, חיפוש prefix, ניתוב IP.

### מה זה Hash Map ואיך הוא שומר על O(1)?
Hash function ממפה מפתח לאינדקס במערך buckets. כל עוד ה-load factor נמוך והפיזור טוב, יש מעט התנגשויות → O(1) בממוצע. כשמתמלא — rehash (O(n) אבל amortized O(1)). ב-Java 8+ bucket עם הרבה התנגשויות הופך לעץ (O(log n) worst). **מפתח חייב להיות immutable** והשוויון וה-hash צריכים להיות עקביים (`equals`/`hashCode`).

### מה הגישה הנכונה לפתור שאלת קוד בראיון?
@ type=theory level=easy
1. **להבין** — לחזור על השאלה במילים שלך, לשאול על קלט: גודל, ערכים שליליים, כפילויות, קלט ריק.
2. **דוגמאות** — לעבור על דוגמה ידנית + edge cases.
3. **Brute force** — לתאר פתרון נאיבי וסיבוכיות שלו.
4. **אופטימיזציה** — לחפש דפוס: hash map, two pointers, sliding window, sort, heap, BFS/DFS, DP.
5. **לכתוב קוד** תוך כדי שאתה **מדבר בקול**, שמות משתנים ברורים.
6. **לבדוק** — להריץ ידנית על דוגמה, edge cases, לציין סיבוכיות זמן וזיכרון.
מראיינים בישראל מעריכים מאוד תקשורת ו"חשיבה בקול" — גם אם לא מגיעים לפתרון האופטימלי.

### מה זה Union-Find (Disjoint Set)?
@ level=hard
מבנה שמחזיק קבוצות זרות עם פעולות `find(x)` (מי הנציג) ו-`union(a,b)`. עם **path compression** ו-**union by rank** — כמעט O(1) לפעולה. שימושים: מספר רכיבי קשירות, זיהוי מעגל בגרף לא מכוון, Kruskal ל-MST, "מספר האיים" בגרסה דינמית.

### מה ההבדל בין Dijkstra ל-BFS?
@ level=medium
BFS מוצא מסלול קצר בגרף **לא ממושקל**. Dijkstra — בגרף **ממושקל עם משקלים אי-שליליים**, עם priority queue: O((V+E) log V). למשקלים שליליים: Bellman-Ford. לכל הזוגות: Floyd-Warshall. A* = Dijkstra + היוריסטיקה (ניווט).

### מה זה Backtracking?
@ level=medium
חיפוש שיטתי שבונה פתרון צעד-צעד ו"חוזר אחורה" כשענף לא יכול להוביל לפתרון. דוגמאות: Permutations, Subsets, N-Queens, Sudoku, Word Search. תבנית: בחר → רקורסיה → בטל בחירה. סיבוכיות בדרך כלל אקספוננציאלית; pruning מקצר מאוד.

### מה זה Bit manipulation ותן טריקים שימושיים.
@ level=medium
- `x & 1` — זוגי/אי-זוגי.
- `x & (x-1)` — מוחק את הביט הנמוך הדלוק; `x & (x-1) == 0` ⇒ חזקה של 2.
- XOR: `a ^ a = 0` — מציאת המספר היחיד שמופיע פעם אחת.
- `1 << k` — מסכה לביט k. שימושים: הרשאות כ-flags, bitmask DP, bloom filters.

### מה זה Topological Sort ואיפה משתמשים בו?
@ level=medium
סידור צמתים ב-DAG כך שכל קשת u→v, u מופיע לפני v. אלגוריתם Kahn (BFS עם in-degree) או DFS post-order. שימושים: סדר התקנת תלויות (npm, pip), Build systems, scheduling של קורסים עם דרישות קדם, pipelines של נתונים (Airflow). אם לא מצליחים לסדר את כל הצמתים — יש מעגל.
