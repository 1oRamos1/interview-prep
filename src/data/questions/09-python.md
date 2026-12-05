# Python | 🐍 | השפה המרכזית לבקאנד ול-AI — GIL, async, generators, FastAPI
@ type=theory tracks=backend,ai level=easy

### מה ההבדל בין list, tuple, set ו-dict?
| מבנה | Mutable | סדר | כפילויות | חיפוש |
|---|---|---|---|---|
| list | ✔ | ✔ | ✔ | O(n) |
| tuple | ✘ | ✔ | ✔ | O(n) |
| set | ✔ | ✘ | ✘ | O(1) |
| dict | ✔ | ✔ (מאז 3.7) | מפתחות ייחודיים | O(1) |
tuple יכול לשמש מפתח ב-dict (hashable) — list לא.

### מה זה ה-GIL ומה ההשלכות שלו?
@ level=medium
@ follow: אז איך היית מאיץ עבודה CPU-bound בפייתון?
**Global Interpreter Lock** ב-CPython — רק Thread אחד מריץ bytecode של Python בכל רגע. לכן **threads לא מאיצים עבודה CPU-bound**, אבל כן עוזרים ל-I/O-bound (ה-GIL משתחרר בזמן המתנה ל-I/O).
CPU-bound: `multiprocessing` / `ProcessPoolExecutor`, ספריות ב-C שמשחררות GIL (NumPy), או Cython/Rust. (מ-Python 3.13 יש build ניסיוני free-threaded ללא GIL, ב-3.14 הוא נתמך רשמית — עדיין לא ברירת המחדל.)

### מה ההבדל בין threading, multiprocessing ו-asyncio?
@ level=medium
- **threading** — כמה threads, טוב ל-I/O, מוגבל ע"י GIL ל-CPU.
- **multiprocessing** — תהליכים נפרדים, מקביליות אמיתית ל-CPU, עלות זיכרון ו-serialization.
- **asyncio** — thread יחיד עם event loop ו-`async/await`; מצוין לאלפי פעולות I/O במקביל (HTTP calls ל-LLM APIs, DB async). פונקציה חוסמת בתוך async תתקע את כל הלולאה — להשתמש ב-`asyncio.to_thread` או ספריות async (httpx, asyncpg).

### מה זה Generator ומה ההבדל מ-list?
@ level=medium
פונקציה עם `yield` שמחזירה ערכים **בעצלות** אחד-אחד ושומרת state בין קריאות. חוסך זיכרון — מעבד קובץ של 10GB שורה-שורה.
```python
def read_lines(path):
    with open(path) as f:
        for line in f:
            yield line.strip()
```
Generator expression: `(x*x for x in nums)` לעומת list comprehension `[x*x for x in nums]`. אפשר לעבור על generator רק פעם אחת.

### מה זה Decorator? כתוב decorator שמודד זמן ריצה.
@ level=medium type=coding
פונקציה שעוטפת פונקציה אחרת ומוסיפה התנהגות.
```python
import time, functools

def timed(fn):
    @functools.wraps(fn)  # שומר שם ו-docstring
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            print(f"{fn.__name__} took {time.perf_counter() - start:.3f}s")
    return wrapper
```
שימושים: `@app.get` ב-FastAPI, caching (`@lru_cache`), retry, auth, logging.

### מה זה *args ו-**kwargs?
`*args` אוסף ארגומנטים פוזיציוניים ל-tuple, `**kwargs` אוסף ארגומנטים בשם ל-dict. משמשים לפונקציות גמישות ול-decorators שמעבירים הלאה כל ארגומנט. גם ל-unpacking: `f(*lst, **d)`.

### מה המלכודת של mutable default argument?
@ level=medium
```python
def add(item, items=[]):   # באג!
    items.append(item)
    return items
add(1); add(2)  # -> [1, 2] — אותה רשימה משותפת!
```
ערך ברירת המחדל נוצר **פעם אחת** בזמן הגדרת הפונקציה. פתרון: `items=None` ואז `items = items or []` (או `if items is None`).

### מה ההבדל בין is ל-==?
`==` משווה **ערכים** (`__eq__`). `is` בודק **זהות** — אותו אובייקט בזיכרון. משתמשים ב-`is` בעיקר מול `None` (`if x is None`). מלכודת: מספרים קטנים ומחרוזות קצרות ממוחזרים (interning), אז `is` "עובד" לפעמים במקרה.

### מה זה shallow copy לעומת deep copy?
`copy.copy` / `list(x)` / `x[:]` — עותק רדוד: הקונטיינר חדש אבל האיברים המקוננים משותפים. `copy.deepcopy` מעתיק רקורסיבית. השמה רגילה (`b = a`) לא מעתיקה בכלל — רק עוד שם לאותו אובייקט.

### מה זה Context Manager (with)?
@ level=medium
מבטיח הקצאה ושחרור משאבים גם בשגיאה: `with open(...)`, חיבורי DB, locks, טרנזקציות. ממומש עם `__enter__`/`__exit__` או `@contextlib.contextmanager` עם `yield`. גרסה אסינכרונית: `async with`.

### מה זה dataclass ומה זה Pydantic?
@ level=medium tracks=backend,ai
`@dataclass` מייצר אוטומטית `__init__`, `__repr__`, `__eq__` למחלקות נתונים (אפשר `frozen=True`). **Pydantic** מוסיף **ולידציה והמרת טיפוסים בזמן ריצה** לפי type hints — הבסיס של FastAPI, וכלי מרכזי בעבודה עם LLMs (structured outputs, הגדרת tools).

### למה FastAPI פופולרי? איך הוא עובד?
@ level=medium tracks=backend,ai
מבוסס על Starlette (ASGI, async) ו-Pydantic: הגדרת endpoint עם type hints נותנת **ולידציה אוטומטית, serialization ותיעוד OpenAPI/Swagger** בחינם. תומך ב-`async def`, Dependency Injection (`Depends`), background tasks ו-streaming. נפוץ מאוד בסטארטאפים ישראלים ובשירותי AI. חלופות: Django (batteries included + ORM + admin), Flask (מינימלי).

### מה ההבדל בין list comprehension ללולאה רגילה? ומתי לא להשתמש?
```python
squares = [x * x for x in nums if x % 2 == 0]
lookup = {u.id: u for u in users}
```
קריא יותר ומהיר מעט. לא להשתמש כשהלוגיקה מורכבת (כמה תנאים מקוננים) או כשצריך תופעות לוואי — אז לולאה רגילה קריאה יותר.

### איך מנהלים תלויות וסביבות בפייתון?
@ level=easy
Virtual environment (`venv`) לכל פרויקט כדי לבודד גרסאות. כלים: `pip` + `requirements.txt`, **uv** (מהיר מאוד ונהיה הסטנדרט), Poetry, `pyproject.toml`. נעילת גרסאות (lock file) ל-builds שחוזרים על עצמם, ו-Docker לפריסה.

### מה זה Type hints ולמה להשתמש בהם?
`def get_user(user_id: int) -> User | None:` — לא נאכפים בזמן ריצה, אבל כלים כמו **mypy/pyright** בודקים אותם, ה-IDE משלים קוד, ו-Pydantic/FastAPI משתמשים בהם לולידציה. כמעט חובה בקוד production מודרני.
