## reverse-linked-list
בהינתן ראש של רשימה מקושרת (צמתים עם `val`, `next`), הפוך אותה והחזר את הראש החדש.

**דוגמה:** `1→2→3→4→5` → `5→4→3→2→1`

@hint
שלושה מצביעים: prev, cur, next.

@solution
עוברים על הרשימה ובכל צומת הופכים את ה-next שלו כך שיצביע אחורה.
```python
def reverse_list(head):
    prev = None
    while head:
        head.next, prev, head = prev, head, head.next
    return prev
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## merge-two-sorted-lists
מזג שתי רשימות מקושרות ממוינות לרשימה ממוינת אחת, והחזר את הראש שלה.

**דוגמה:** `1→2→4` + `1→3→4` → `1→1→2→3→4→4`

@hint
צומת dummy בהתחלה חוסך מקרי קצה.

@solution
בכל צעד מחברים את הצומת הקטן מבין שני הראשים. בסוף מחברים את מה שנשאר.
```python
def merge_two_lists(a, b):
    dummy = tail = ListNode()
    while a and b:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next
```
**סיבוכיות:** זמן O(n + m), זיכרון O(1).

## linked-list-cycle
בדוק אם יש מעגל ברשימה מקושרת, כלומר אם צומת כלשהו מצביע אחורה לצומת קודם.

**דוגמה:** `3→2→0→-4→(חזרה ל-2)` → `True`

@hint
צב וארנב: שני מצביעים במהירויות שונות.

@solution
Floyd: `slow` מתקדם צעד אחד ו-`fast` מתקדם שניים. אם יש מעגל הם ייפגשו, ואם אין, `fast` יגיע לסוף.
```python
def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
        if slow is fast:
            return True
    return False
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## reorder-list
סדר מחדש את הרשימה `L0→L1→…→Ln` לסדר `L0→Ln→L1→Ln-1→…`, בתוך הרשימה עצמה (in-place).

**דוגמה:** `1→2→3→4→5` → `1→5→2→4→3`

@hint
שלושה שלבים שכבר מכירים: למצוא אמצע, להפוך חצי, למזג.

@solution
מוצאים את האמצע עם slow/fast, הופכים את החצי השני, ואז משלבים את שני החצאים לסירוגין.
```python
def reorder_list(head):
    slow, fast = head, head.next
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    second, slow.next = slow.next, None
    prev = None
    while second:
        second.next, prev, second = prev, second, second.next
    first, second = head, prev
    while second:
        t1, t2 = first.next, second.next
        first.next, second.next = second, t1
        first, second = t1, t2
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## remove-nth-node-from-end-of-list
הסר את הצומת ה-`n` מסוף הרשימה והחזר את הראש.

**דוגמה:** `1→2→3→4→5, n = 2` → `1→2→3→5`

@hint
שני מצביעים במרחק n זה מזה.

@solution
מקדמים את `fast` ב-n צעדים, ואז מזיזים את שניהם יחד עד ש-`fast` מגיע לסוף. עכשיו `slow` עומד לפני הצומת שצריך למחוק. צומת dummy מטפל במחיקת הראש.
```python
def remove_nth_from_end(head, n):
    dummy = ListNode(0, head)
    slow = fast = dummy
    for _ in range(n):
        fast = fast.next
    while fast.next:
        slow, fast = slow.next, fast.next
    slow.next = slow.next.next
    return dummy.next
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## copy-list-with-random-pointer
לכל צומת ברשימה יש `next` וגם `random`, שמצביע לצומת כלשהו או ל-None. צור עותק עמוק של הרשימה.

**דוגמה:** העותק צריך להיות בנוי מצמתים חדשים, עם אותם קשרי `next` ו-`random`.

@hint
מילון מצומת מקורי לעותק שלו.

@solution
במעבר ראשון יוצרים עותק לכל צומת. במעבר שני מחברים את `next` ואת `random` דרך המילון.
```python
def copy_random_list(head):
    copy = {None: None}
    cur = head
    while cur:
        copy[cur] = Node(cur.val)
        cur = cur.next
    cur = head
    while cur:
        copy[cur].next = copy[cur.next]
        copy[cur].random = copy[cur.random]
        cur = cur.next
    return copy[head]
```
**סיבוכיות:** זמן O(n), זיכרון O(n).

## add-two-numbers
שני מספרים שמורים ברשימות מקושרות, ספרה בכל צומת ובסדר **הפוך** (ספרת האחדות ראשונה). החזר את הסכום שלהם כרשימה באותו פורמט.

**דוגמה:** `2→4→3` + `5→6→4` → `7→0→8`, כי 342 + 465 = 807.

@hint
חיבור כמו בבית הספר, עם carry.

@solution
עוברים על שתי הרשימות במקביל, מחברים ספרות ו-carry, ויוצרים צומת חדש לכל ספרה בתוצאה.
```python
def add_two_numbers(a, b):
    dummy = tail = ListNode()
    carry = 0
    while a or b or carry:
        s = carry + (a.val if a else 0) + (b.val if b else 0)
        carry, digit = divmod(s, 10)
        tail.next = ListNode(digit)
        tail = tail.next
        a = a.next if a else None
        b = b.next if b else None
    return dummy.next
```
**סיבוכיות:** זמן O(max(n, m)), זיכרון O(1) מלבד הפלט.

## find-the-duplicate-number
במערך באורך `n+1` יש מספרים בין 1 ל-`n`, ומספר אחד בדיוק חוזר (אולי יותר מפעמיים). מצא אותו בלי לשנות את המערך ובזיכרון O(1).

**דוגמה:** `[1,3,4,2,2]` → `2`

@hint
אפשר להסתכל על `i → nums[i]` כעל רשימה מקושרת. מה קורה כששני אינדקסים מצביעים לאותו מקום?

@solution
הכפילות יוצרת מעגל, ותחילת המעגל היא המספר הכפול. משתמשים ב-Floyd: מוצאים נקודת מפגש, ואז מתחילים מצביע חדש מההתחלה ומקדמים את שניהם צעד-צעד עד שהם נפגשים.
```python
def find_duplicate(nums):
    slow = fast = 0
    while True:
        slow, fast = nums[slow], nums[nums[fast]]
        if slow == fast:
            break
    slow2 = 0
    while slow != slow2:
        slow, slow2 = nums[slow], nums[slow2]
    return slow
```
**סיבוכיות:** זמן O(n), זיכרון O(1).

## lru-cache
ממש LRU Cache בקיבולת `capacity` עם `get(key)` ו-`put(key, value)`, כל אחת ב-O(1). כשהמטמון מלא, מוציאים את המפתח שלא השתמשו בו הכי הרבה זמן. אם המפתח לא קיים, `get` מחזירה `-1`.

**דוגמה:** `LRUCache(2); put(1,1); put(2,2); get(1) → 1; put(3,3)` (מוציא את 2); `get(2) → -1`

@hint
HashMap לגישה מהירה, ורשימה דו-כיוונית לסדר השימוש.

@solution
בפייתון, `OrderedDict` הוא בדיוק השילוב הזה. בראיון כדאי לדעת לממש גם את הגרסה עם רשימה דו-כיוונית וצמתי dummy.
```python
from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return -1
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.cap:
            self.data.popitem(last=False)
```
**סיבוכיות:** O(1) לכל פעולה.

## merge-k-sorted-lists
מזג `k` רשימות מקושרות ממוינות לרשימה ממוינת אחת.

**דוגמה:** `[1→4→5, 1→3→4, 2→6]` → `1→1→2→3→4→4→5→6`

@hint
Min-heap שמחזיק את הראש של כל רשימה.

@solution
מכניסים ל-heap את הראשים. בכל צעד מוציאים את הקטן ביותר ומכניסים את הצומת הבא שלו. האינדקס i בטאפל מונע השוואה בין צמתים.
```python
import heapq

def merge_k_lists(lists):
    heap = [(node.val, i, node) for i, node in enumerate(lists) if node]
    heapq.heapify(heap)
    dummy = tail = ListNode()
    while heap:
        _, i, node = heapq.heappop(heap)
        tail.next = tail = node
        if node.next:
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next
```
**סיבוכיות:** זמן O(N log k), כאשר N הוא סך כל הצמתים.

## reverse-nodes-in-k-group
הפוך את הרשימה בקבוצות של `k` צמתים. אם בסוף נשארו פחות מ-k צמתים, הם נשארים כמו שהם.

**דוגמה:** `1→2→3→4→5, k = 2` → `2→1→4→3→5`

@hint
בדוק שיש k צמתים קדימה, הפוך אותם, וחבר את הקבוצה לקבוצה הקודמת.

@solution
`group_prev` מצביע על הצומת שלפני הקבוצה. מוצאים את הצומת ה-k, הופכים את הקבוצה, ומחברים את הקצוות.
```python
def reverse_k_group(head, k):
    dummy = ListNode(0, head)
    group_prev = dummy
    while True:
        kth = group_prev
        for _ in range(k):
            kth = kth.next
            if not kth:
                return dummy.next
        group_next = kth.next
        prev, cur = group_next, group_prev.next
        while cur is not group_next:
            cur.next, prev, cur = prev, cur, cur.next
        first = group_prev.next
        group_prev.next = kth
        group_prev = first
```
**סיבוכיות:** זמן O(n), זיכרון O(1).
