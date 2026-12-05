# שאלות קוד ותרחישים מעשיים | 💻 | שאלות "כתוב / הסבר / תקן" שמופיעות בראיונות טכניים ובמבחני בית
@ type=coding tracks=all level=medium

### מה יודפס? (Python — lambda בתוך לולאה)
@ tracks=backend,ai level=easy
```python
funcs = [lambda: i for i in range(3)]
print([f() for f in funcs])
```
יודפס `[2, 2, 2]`. ה-lambda לא שומרת את הערך של `i` ברגע היצירה אלא את **המשתנה** עצמו (late binding), וכשקוראים לפונקציות הלולאה כבר הסתיימה ו-`i` שווה 2. תיקון: לקבע את הערך כ-default argument, `lambda i=i: i`, או להשתמש ב-`functools.partial`.

### מצא את הבאג בקוד הבא (Python — עדכון רשימה בזמן איטרציה)
@ tracks=backend,ai level=easy
```python
nums = [1, 2, 2, 3, 4]
for n in nums:
    if n % 2 == 0:
        nums.remove(n)
print(nums)  # [1, 2, 3] ?!
```
שינוי רשימה בזמן מעבר עליה מזיז אינדקסים ומדלג על איברים. פתרון: `nums = [n for n in nums if n % 2 != 0]` או מעבר על עותק `for n in nums[:]`.

### ממש פונקציית retry עם exponential backoff.
@ tracks=backend,ai
```python
import random, time

def retry(fn, attempts=5, base=0.5, max_delay=10, retry_on=(TimeoutError, ConnectionError)):
    for i in range(attempts):
        try:
            return fn()
        except retry_on:
            if i == attempts - 1:
                raise
            delay = min(max_delay, base * 2 ** i)
            time.sleep(delay * random.uniform(0.5, 1.0))  # jitter
```
נקודות לציין: retry רק לשגיאות זמניות, jitter כדי למנוע thundering herd, מגבלת ניסיונות ו-delay, רק לפעולות אידמפוטנטיות. ב-production — ספריות כמו `tenacity`, ו-SDKs (כמו של Anthropic) כבר כוללים retries מובנים.

### ממש LRU Cache.
@ level=medium
```python
from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity: int):
        self.cap = capacity
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return -1
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        if key in self.data:
            self.data.move_to_end(key)
        self.data[key] = value
        if len(self.data) > self.cap:
            self.data.popitem(last=False)
```
O(1) לפעולה. בראיון ייתכן שיבקשו בלי `OrderedDict` — אז hash map + doubly linked list ידנית.

### כתוב endpoint שמחזיר רשימת משתמשים עם pagination, סינון ו-validation.
@ tracks=backend,fullstack
```python
from fastapi import FastAPI, Query, Depends
from pydantic import BaseModel

app = FastAPI()

class UserOut(BaseModel):
    id: int
    name: str
    email: str

@app.get("/users", response_model=list[UserOut])
def list_users(
    q: str | None = None,
    limit: int = Query(20, ge=1, le=100),
    after_id: int = 0,
    db=Depends(get_db),
):
    sql = "SELECT id, name, email FROM users WHERE id > %s"
    params = [after_id]
    if q:
        sql += " AND name ILIKE %s"
        params.append(f"%{q}%")
    sql += " ORDER BY id LIMIT %s"
    params.append(limit)
    return db.fetch_all(sql, params)  # parameterized => no SQL injection
```
נקודות שמראיינים מחפשים: הגבלת limit, cursor pagination, parameterized query, response model (לא לחשוף שדות רגישים), קודי סטטוס נכונים.

### תכנן סכמת DB לבלוג: משתמשים, פוסטים, תגובות ותגיות.
@ type=design tracks=backend,fullstack
```sql
CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE posts (
  id BIGSERIAL PRIMARY KEY,
  author_id BIGINT NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  published_at TIMESTAMPTZ
);
CREATE TABLE comments (
  id BIGSERIAL PRIMARY KEY,
  post_id BIGINT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id BIGINT NOT NULL REFERENCES users(id),
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE tags (id SERIAL PRIMARY KEY, name TEXT UNIQUE NOT NULL);
CREATE TABLE post_tags (               -- many-to-many
  post_id BIGINT REFERENCES posts(id) ON DELETE CASCADE,
  tag_id INT REFERENCES tags(id),
  PRIMARY KEY (post_id, tag_id)
);
CREATE INDEX ON posts (author_id, published_at DESC);
CREATE INDEX ON comments (post_id, created_at);
```
להסביר: יחסי one-to-many ו-many-to-many, אינדקסים לפי דפוסי השאילתות, ON DELETE.

### כתוב שאילתה: 5 הלקוחות שהוציאו הכי הרבה כסף בחודש האחרון.
@ tracks=backend,fullstack,ai level=easy
```sql
SELECT c.id, c.name, SUM(o.total) AS spent
FROM customers c
JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'paid'
  AND o.created_at >= now() - interval '1 month'
GROUP BY c.id, c.name
ORDER BY spent DESC
LIMIT 5;
```
שאלות המשך: אינדקס על `(status, created_at)`, מה עם תיקו (`DENSE_RANK`), לקוחות בלי הזמנות.

### קיבלת קוד שנכתב ע"י AI — עשה לו code review.
@ tracks=all level=medium
@ hint: ב-2026 יותר ויותר ראיונות נותנים קוד קיים (לפעמים AI-generated) ומבקשים למצוא בעיות.
```python
@app.post("/transfer")
def transfer(from_id: int, to_id: int, amount: float):
    a = db.query(f"SELECT balance FROM accounts WHERE id={from_id}")
    if a.balance > amount:
        db.execute(f"UPDATE accounts SET balance={a.balance-amount} WHERE id={from_id}")
        db.execute(f"UPDATE accounts SET balance=balance+{amount} WHERE id={to_id}")
    return {"ok": True}
```
**בעיות:**
1. **SQL injection** — f-strings בשאילתה → parameterized queries.
2. **Race condition** — קריאה ואז כתיבה: שתי העברות במקביל → יתרה שגויה. פתרון: `UPDATE ... SET balance = balance - %s WHERE id=%s AND balance >= %s` ובדיקת rowcount, או `SELECT ... FOR UPDATE`.
3. **אין טרנזקציה** — אם העדכון השני נכשל, כסף "נעלם" → לעטוף בטרנזקציה.
4. **float לכסף** → `Decimal`/אגורות כ-int.
5. **אין ולידציה** — amount שלילי, from==to, חשבון לא קיים.
6. **אין authorization** — כל אחד יכול להעביר מכל חשבון.
7. **אין idempotency** — retry יעביר פעמיים.
8. מחזיר `ok: True` גם כשאין מספיק יתרה; `>` במקום `>=`.

### איך היית מממש Rate Limiter פשוט בזיכרון (Fixed window)?
@ tracks=backend
```python
import time

class RateLimiter:
    def __init__(self, limit, window_sec):
        self.limit = limit
        self.window = window_sec
        self.counters = {}  # key -> [window_start, count]

    def allow(self, key, now=None):
        now = time.monotonic() if now is None else now
        c = self.counters.get(key)
        if c is None or now - c[0] >= self.window:
            self.counters[key] = [now, 1]
            return True
        if c[1] < self.limit:
            c[1] += 1
            return True
        return False
```
להזכיר: חיסרון fixed window (burst בגבול חלונות), sliding window / token bucket, ניקוי מפתחות ישנים, ובמערכת מבוזרת — Redis.

### כתוב פונקציה שקוראת ל-LLM ומחזירה JSON מובנה, עם טיפול בשגיאות.
@ tracks=ai,backend
```python
import anthropic, json
from pydantic import BaseModel

class Ticket(BaseModel):
    category: str
    urgency: int
    summary: str

client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY

def classify(text: str) -> Ticket:
    try:
        resp = client.messages.create(
            model="claude-opus-5-5",
            max_tokens=1024,
            system="Classify customer support tickets.",
            messages=[{"role": "user", "content": text}],
            output_config={"format": {"type": "json_schema", "schema": Ticket.model_json_schema()}},
        )
    except anthropic.RateLimitError:
        raise  # the SDK already retried; surface to caller / queue for later
    if resp.stop_reason == "refusal":
        raise ValueError("model declined")
    data = json.loads(next(b.text for b in resp.content if b.type == "text"))
    return Ticket.model_validate(data)
```
נקודות: structured outputs במקום parsing חופשי, ולידציה עם Pydantic, בדיקת `stop_reason`, טיפול בשגיאות לפי סוג, לא לשים API key בקוד, retries (מובנים ב-SDK), timeouts, logging של usage לעלויות.

### הסבר מה הקוד עושה ומה הסיבוכיות שלו.
@ level=easy
```python
def f(nums):
    seen = {}
    for i, n in enumerate(nums):
        if n in seen:
            return seen[n], i
        seen[n] = i
    return None
```
מחזיר את זוג האינדקסים הראשון של ערך שמופיע פעמיים (האינדקס הראשון שבו הופיע ואינדקס החזרה). זמן O(n), זיכרון O(n). תרגיל טוב ל"קרא קוד והסבר" — מראיינים בודקים קריאת קוד, לא רק כתיבה.

### תאר איך היית ניגש למבחן בית (Home Assignment).
@ type=theory tracks=all level=easy
1. **לקרוא היטב** את הדרישות, לרשום שאלות ולשאול את המגייס אם משהו לא ברור.
2. **לתכנן** — מבנה, הנחות, מה בסקופ ומה לא (לתעד ב-README).
3. **MVP עובד קודם**, אחר כך שיפורים.
4. **איכות:** מבנה פרויקט נקי, שמות טובים, טיפול בשגיאות, ולידציה, **טסטים**, logging.
5. **הרצה בפקודה אחת** — `docker compose up` / `make run`, הוראות ברורות.
6. **README:** איך מריצים, החלטות ו-trade-offs, הנחות, "מה הייתי מוסיף עם עוד זמן".
7. **Git history** נקי עם commits הגיוניים.
8. **להיות מוכן להסביר ולשנות כל שורה** בראיון ההמשך — במיוחד אם השתמשת ב-AI (רוב החברות מאפשרות, חלקן מבקשות לציין).
לא לחרוג בהרבה מהזמן שהוקצב — אבל איכות חשובה יותר ממספר פיצ'רים.
