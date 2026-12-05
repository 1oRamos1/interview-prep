// Classic system design interview questions (junior level: breadth over depth).
// Each: title, prompt, and the points an interviewer expects you to cover.

export const designs = [
  ["URL Shortener (TinyURL / bit.ly)", [
    "דרישות: יצירת קישור קצר, הפניה מהירה, תפוגה, סטטיסטיקות",
    "API: POST /urls → code, GET /{code} → 301/302",
    "יצירת קוד: Base62 על ID רץ או hash עם טיפול בהתנגשויות",
    "DB: key-value (code → url), הרבה יותר קריאות מכתיבות",
    "Cache (Redis) לקישורים פופולריים, CDN, שכפול קריאה",
  ]],
  ["Rate Limiter", [
    "איפה: ב-API Gateway / middleware, לפי user / IP / API key",
    "אלגוריתמים: Token Bucket, Leaky Bucket, Fixed / Sliding Window",
    "מונים ב-Redis (INCR + EXPIRE) כדי שיעבוד על כמה שרתים",
    "תגובה: 429 + Retry-After, headers של מכסה",
    "Race conditions: פעולות אטומיות / Lua script",
  ]],
  ["Chat (WhatsApp / Slack)", [
    "WebSockets לחיבור קבוע, שרת חיבורים + presence",
    "שמירת הודעות: DB לפי conversation_id + זמן (Cassandra / Postgres)",
    "משתמש לא מחובר: תור הודעות + push notification",
    "סטטוסים: נשלח / נמסר / נקרא, סדר הודעות (sequence id)",
    "קבוצות: fan-out בכתיבה לעומת בקריאה",
  ]],
  ["News Feed (Twitter / Instagram)", [
    "יצירת פוסט, מעקב, הצגת פיד ממוין",
    "Fan-out on write (push) מול on read (pull), והיברידי לסלבס",
    "Cache של הפיד לכל משתמש (Redis list), pagination עם cursor",
    "מדיה ב-Object Storage + CDN",
    "Feed generation אסינכרוני עם תור (Kafka / SQS)",
  ]],
  ["Notification Service (Email / SMS / Push)", [
    "API אחיד, ספקים חיצוניים מאחורי ממשק",
    "תור הודעות + workers, retry עם backoff, Dead Letter Queue",
    "Idempotency כדי לא לשלוח פעמיים",
    "העדפות משתמש, תבניות, rate limit לכל משתמש",
    "מעקב סטטוס (נשלח / נכשל) ולוגים",
  ]],
  ["Key-Value Store / Distributed Cache", [
    "API: get / put / delete עם TTL",
    "Eviction: LRU (HashMap + Doubly Linked List)",
    "חלוקה: Consistent Hashing, שכפול לזמינות",
    "CAP: עקביות מול זמינות, quorum (R + W > N)",
    "Cache-aside, write-through, cache stampede",
  ]],
  ["E-commerce: הזמנות ותשלום", [
    "שירותים: קטלוג, עגלה, הזמנות, תשלום, מלאי",
    "טרנזקציות: מניעת overselling (locking / reservation)",
    "תשלום: idempotency key, webhook מספק הסליקה",
    "Saga / outbox לעקביות בין שירותים",
    "סטטוסים של הזמנה כ-state machine",
  ]],
  ["Web Crawler", [
    "URL frontier (תור), הורדה, parsing, חילוץ קישורים",
    "מניעת כפילויות: Set / Bloom filter על URLs ועל תוכן",
    "נימוס: robots.txt, rate limit לכל דומיין",
    "הרבה workers במקביל, אחסון ב-Object Storage",
    "טיפול בשגיאות ולולאות",
  ]],
  ["Autocomplete / Typeahead", [
    "Trie עם top-k לכל prefix, או חיפוש prefix בטבלה",
    "Latency נמוך: cache בצד הלקוח ובשרת, debounce",
    "עדכון פופולריות: batch אופליין מלוגים",
    "חלוקה לפי prefix בין שרתים",
  ]],
  ["File Storage (Dropbox / Google Drive)", [
    "העלאה בחלקים (chunks), resumable, דה-דופליקציה לפי hash",
    "Metadata ב-DB, קבצים ב-Object Storage (S3)",
    "סנכרון בין מכשירים: notifications + גרסאות",
    "שיתוף והרשאות, קישורים חתומים (signed URLs)",
  ]],
  ["Video Streaming (YouTube / Netflix)", [
    "העלאה → תור → transcoding לרזולוציות שונות",
    "Adaptive bitrate (HLS / DASH), הגשה דרך CDN",
    "Metadata, צפיות ותגובות ב-DB נפרד",
    "המלצות ומונים אסינכרוניים",
  ]],
  ["Ride Sharing (Uber / Gett)", [
    "מיקום נהגים בזמן אמת: עדכונים כל כמה שניות",
    "חיפוש נהג קרוב: Geohash / QuadTree, Redis GEO",
    "Matching, סטטוסי נסיעה, ETA",
    "WebSockets לעדכונים, תשלום בסיום",
  ]],
  ["Ticket / Hotel Booking", [
    "מניעת הזמנה כפולה: transaction, row lock או optimistic locking",
    "החזקת מקום זמנית עם TTL עד התשלום",
    "עומסים בפתיחת מכירה: תור המתנה, cache לזמינות",
    "Idempotency בתשלום",
  ]],
  ["Unique ID Generator", [
    "Auto-increment לא מתאים למערכת מבוזרת",
    "UUID מול Snowflake (זמן + מכונה + sequence)",
    "IDs ממוינים לפי זמן ולמה זה טוב לאינדקסים",
    "שעון שזז אחורה, ייחודיות בין מכונות",
  ]],
  ["Leaderboard", [
    "Redis Sorted Set: ZINCRBY, ZREVRANGE, ZRANK",
    "Top-N וגם הדירוג של המשתמש",
    "שמירה קבועה ב-DB, טבלאות לפי תקופה (יומי / שבועי)",
    "עומס כתיבה: batching",
  ]],
  ["Job Scheduler / Task Queue", [
    "Producers → תור → workers, at-least-once delivery",
    "Retry, backoff, DLQ, idempotency",
    "משימות מתוזמנות (cron), עדיפויות",
    "Visibility timeout, מעקב סטטוס וניטור",
  ]],
  ["REST API לאפליקציה (למשל ספרייה / Todo)", [
    "משאבים ו-endpoints, HTTP methods וקודי סטטוס",
    "סכמת DB, קשרים ואינדקסים",
    "Auth (JWT / sessions), ולידציה, pagination",
    "גרסאות API, טיפול בשגיאות, טסטים",
  ]],
  ["צ'אטבוט RAG על מסמכי חברה", [
    "Ingestion: chunking, embeddings, Vector DB",
    "Query: retrieval (top-k, hybrid search), re-ranking, prompt עם הקשר",
    "ציטוט מקורות, הרשאות לפי משתמש",
    "הערכה (evals), latency ועלות, caching",
    "מניעת הזיות ו-prompt injection",
  ]],
  ["Metrics / Logging System", [
    "איסוף: agents → Kafka → אחסון",
    "Time-series DB למטריקות, אינדקס חיפוש ללוגים",
    "Aggregation, retention, downsampling",
    "Dashboards ו-alerts",
  ]],
].map(([title, points], i) => ({ id: i, title, points }));


// Low-level / object-oriented design: complete the code skeleton.
// [title, prompt (markdown), starter code, reference solution]
const CODE = [
  ["Rate Limiter: Token Bucket",
   "ממש מחלקה `TokenBucket(capacity, refill_per_sec)`. הפעולה `allow(now)` מחזירה `True` ומורידה טוקן אחד אם יש טוקן זמין, ואחרת מחזירה `False`. הטוקנים מתמלאים לפי הזמן שעבר (`now` בשניות), ולא יותר מ-`capacity`.\n\n**דוגמה:** `b = TokenBucket(2, 1)` → `allow(0), allow(0), allow(0)` → `True, True, False`, ואחר כך `allow(1)` → `True`.",
`class TokenBucket:
    def __init__(self, capacity, refill_per_sec):
        self.capacity = capacity
        self.rate = refill_per_sec
        # TODO: what state do you need? (tokens, last refill time)

    def _refill(self, now):
        # TODO: add tokens for the time that passed, up to capacity
        pass

    def allow(self, now):
        self._refill(now)
        # TODO: take one token if available
        pass
`,
`class TokenBucket:
    def __init__(self, capacity, refill_per_sec):
        self.capacity = capacity
        self.rate = refill_per_sec
        self.tokens = capacity
        self.last = None

    def _refill(self, now):
        if self.last is not None:
            self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now

    def allow(self, now):
        self._refill(now)
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False
`],
  ["Parking Lot",
   "תכנן חניון עם מקומות בגדלים `small`, `medium` ו-`large`. אופנוע חונה בכל מקום, רכב בגודל medium ומעלה, ומשאית רק ב-large. החניון ממקם כל רכב **במקום הקטן ביותר שמתאים לו**.\n\nממש:\n- `park(vehicle_id, kind)`: מחזירה מספר מקום, או `None` אם אין מקום מתאים.\n- `leave(vehicle_id)`: משחררת את המקום של הרכב.\n- `free_spots(size)`: מחזירה כמה מקומות פנויים יש בגודל הזה.",
`SIZES = ["small", "medium", "large"]
MIN_SIZE = {"motorcycle": "small", "car": "medium", "truck": "large"}

class ParkingLot:
    def __init__(self, spots):
        # spots: list of sizes, e.g. ["small", "medium", "large", "medium"]
        self.spots = spots
        # TODO: track which spot is taken and where each vehicle is

    def park(self, vehicle_id, kind):
        # TODO: smallest free spot whose size >= MIN_SIZE[kind]
        pass

    def leave(self, vehicle_id):
        # TODO
        pass

    def free_spots(self, size):
        # TODO
        pass
`,
`SIZES = ["small", "medium", "large"]
MIN_SIZE = {"motorcycle": "small", "car": "medium", "truck": "large"}

class ParkingLot:
    def __init__(self, spots):
        self.spots = spots
        self.taken = {}          # spot index -> vehicle id
        self.where = {}          # vehicle id -> spot index

    def park(self, vehicle_id, kind):
        if vehicle_id in self.where:
            return self.where[vehicle_id]
        need = SIZES.index(MIN_SIZE[kind])
        free = [i for i, s in enumerate(self.spots) if i not in self.taken and SIZES.index(s) >= need]
        if not free:
            return None
        spot = min(free, key=lambda i: (SIZES.index(self.spots[i]), i))
        self.taken[spot] = vehicle_id
        self.where[vehicle_id] = spot
        return spot

    def leave(self, vehicle_id):
        spot = self.where.pop(vehicle_id, None)
        if spot is not None:
            del self.taken[spot]

    def free_spots(self, size):
        return sum(1 for i, s in enumerate(self.spots) if s == size and i not in self.taken)
`],
  ["Key-Value Store עם TTL",
   "ממש מבנה key-value בזיכרון:\n- `set(key, value, now, ttl=None)`: שומרת ערך. אם יש `ttl`, הערך פג אחרי `ttl` שניות מ-`now`.\n- `get(key, now)`: מחזירה את הערך, או `None` אם הוא לא קיים או שפג תוקפו.\n- `delete(key)`.\n- `count(now)`: מחזירה כמה מפתחות עדיין בתוקף.\n\nכמו ב-Redis, ערך שפג מוסר ממש מהזיכרון כשניגשים אליו (lazy expiration).",
`class TTLStore:
    def __init__(self):
        self.data = {}  # TODO: what do you store per key?

    def set(self, key, value, now, ttl=None):
        # TODO
        pass

    def _alive(self, key, now):
        # TODO: return True if key exists and not expired (remove it if expired)
        pass

    def get(self, key, now):
        # TODO
        pass

    def delete(self, key):
        self.data.pop(key, None)

    def count(self, now):
        # TODO
        pass
`,
`class TTLStore:
    def __init__(self):
        self.data = {}  # key -> (value, expires_at or None)

    def set(self, key, value, now, ttl=None):
        self.data[key] = (value, now + ttl if ttl is not None else None)

    def _alive(self, key, now):
        if key not in self.data:
            return False
        _, exp = self.data[key]
        if exp is not None and now >= exp:
            del self.data[key]
            return False
        return True

    def get(self, key, now):
        return self.data[key][0] if self._alive(key, now) else None

    def delete(self, key):
        self.data.pop(key, None)

    def count(self, now):
        return sum(1 for k in list(self.data) if self._alive(k, now))
`],
  ["URL Shortener (הליבה)",
   "ממש מחלקה `Shortener`:\n- `shorten(url)`: מחזירה קוד קצר בבסיס 62 (ספרות, אותיות קטנות וגדולות) שנבנה ממונה רץ. אותו URL מחזיר תמיד את אותו קוד.\n- `resolve(code)`: מחזירה את ה-URL, או `None`.\n\nכתוב גם את `encode62(n)`.",
`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def encode62(n):
    # TODO: convert a non-negative int to base 62 (0 -> "0")
    pass

class Shortener:
    def __init__(self):
        self.next_id = 1
        # TODO: maps code -> url and url -> code

    def shorten(self, url):
        # TODO
        pass

    def resolve(self, code):
        # TODO
        pass
`,
`ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def encode62(n):
    if n == 0:
        return "0"
    out = []
    while n:
        n, r = divmod(n, 62)
        out.append(ALPHABET[r])
    return "".join(reversed(out))

class Shortener:
    def __init__(self):
        self.next_id = 1
        self.by_code = {}
        self.by_url = {}

    def shorten(self, url):
        if url in self.by_url:
            return self.by_url[url]
        code = encode62(self.next_id)
        self.next_id += 1
        self.by_code[code] = url
        self.by_url[url] = code
        return code

    def resolve(self, code):
        return self.by_code.get(code)
`],
  ["Event Bus (Pub/Sub)",
   "ממש `EventBus`:\n- `subscribe(topic, handler)`: רושמת handler ומחזירה id של המנוי.\n- `unsubscribe(sub_id)`.\n- `publish(topic, payload)`: קוראת לכל ה-handlers של הנושא לפי סדר ההרשמה, ומחזירה כמה handlers נקראו. אם handler זורק חריגה, השאר עדיין נקראים.",
`class EventBus:
    def __init__(self):
        self.next_id = 1
        # TODO: topic -> list of (sub_id, handler); sub_id -> topic

    def subscribe(self, topic, handler):
        # TODO
        pass

    def unsubscribe(self, sub_id):
        # TODO
        pass

    def publish(self, topic, payload):
        # TODO: call handlers in order; one failing handler must not stop the others
        pass
`,
`class EventBus:
    def __init__(self):
        self.next_id = 1
        self.subs = {}       # topic -> list of (sub_id, handler)
        self.topic_of = {}   # sub_id -> topic

    def subscribe(self, topic, handler):
        sid = self.next_id
        self.next_id += 1
        self.subs.setdefault(topic, []).append((sid, handler))
        self.topic_of[sid] = topic
        return sid

    def unsubscribe(self, sub_id):
        topic = self.topic_of.pop(sub_id, None)
        if topic is not None:
            self.subs[topic] = [(s, h) for s, h in self.subs[topic] if s != sub_id]

    def publish(self, topic, payload):
        called = 0
        for _, handler in list(self.subs.get(topic, [])):
            called += 1
            try:
                handler(payload)
            except Exception:
                pass  # in real life: log it
        return called
`],
  ["Retry עם Exponential Backoff",
   "כתוב `retry(fn, attempts, base_delay, sleep)` שמריצה את `fn()` עד `attempts` פעמים. אחרי כל כישלון (חריגה), חוץ מהאחרון, היא קוראת ל-`sleep(base_delay * 2**i)`, כאשר i הוא מספר הכישלון שמתחיל מ-0. אם כל הניסיונות נכשלו, היא זורקת את החריגה האחרונה. `sleep` מועברת כפרמטר כדי שיהיה קל לבדוק את הפונקציה.\n\nבראיון כדאי להזכיר גם jitter, וגם שמנסים שוב רק על שגיאות זמניות.",
`def retry(fn, attempts, base_delay, sleep):
    # TODO: loop over attempts, call fn(), return on success
    # TODO: on failure (except the last) sleep base_delay * 2**i
    # TODO: re-raise the last exception
    pass
`,
`def retry(fn, attempts, base_delay, sleep):
    last = None
    for i in range(attempts):
        try:
            return fn()
        except Exception as e:
            last = e
            if i < attempts - 1:
                sleep(base_delay * 2 ** i)
    raise last
`],
  ["מערכת בנק: העברות",
   "ממש `Bank`:\n- `open(account_id, balance=0)`.\n- `transfer(src, dst, amount)`: מחזירה `True` אם ההעברה הצליחה. היא נכשלת (`False`) אם אחד החשבונות לא קיים, אם הסכום לא חיובי, או אם אין מספיק כסף.\n- `balance(account_id)`.\n- `history(account_id)`: רשימת התנועות בחשבון, כל תנועה היא `(\"in\"/\"out\", amount)`.\n\nההעברה צריכה להיות **אטומית**, כך שאף פעם לא יורד כסף מחשבון אחד בלי להיכנס לשני. אם יש לך זמן, הוסף נעילה (`threading.Lock`) והסבר למה צריך אותה.",
`import threading

class Bank:
    def __init__(self):
        self.balances = {}
        self.log = {}
        self.lock = threading.Lock()

    def open(self, account_id, balance=0):
        # TODO
        pass

    def transfer(self, src, dst, amount):
        # TODO: validate, then move money atomically (under the lock) and record history
        pass

    def balance(self, account_id):
        return self.balances[account_id]

    def history(self, account_id):
        return list(self.log[account_id])
`,
`import threading

class Bank:
    def __init__(self):
        self.balances = {}
        self.log = {}
        self.lock = threading.Lock()

    def open(self, account_id, balance=0):
        self.balances[account_id] = balance
        self.log[account_id] = []

    def transfer(self, src, dst, amount):
        with self.lock:
            if src not in self.balances or dst not in self.balances or amount <= 0:
                return False
            if self.balances[src] < amount:
                return False
            self.balances[src] -= amount
            self.balances[dst] += amount
            self.log[src].append(("out", amount))
            self.log[dst].append(("in", amount))
            return True

    def balance(self, account_id):
        return self.balances[account_id]

    def history(self, account_id):
        return list(self.log[account_id])
`],
  ["Logger Rate Limiter",
   "ממש `Logger` עם `should_print(timestamp, message)`. הפונקציה מחזירה `True` אם אותה הודעה לא הודפסה ב-10 השניות האחרונות, ואז רושמת שהיא הודפסה. אחרת היא מחזירה `False`. ה-timestamps עולים.\n\n**דוגמה:** `(1,\"foo\") → True, (2,\"bar\") → True, (3,\"foo\") → False, (11,\"foo\") → True`",
`class Logger:
    def __init__(self):
        # TODO
        pass

    def should_print(self, timestamp, message):
        # TODO
        pass
`,
`class Logger:
    def __init__(self):
        self.next_allowed = {}

    def should_print(self, timestamp, message):
        if timestamp < self.next_allowed.get(message, 0):
            return False
        self.next_allowed[message] = timestamp + 10
        return True
`],
  ["מכונת שתייה (State Machine)",
   "ממש `VendingMachine(prices)`, כאשר `prices` הוא מילון מוצר → מחיר:\n- `insert(amount)`: מוסיפה כסף ליתרה.\n- `select(product)`: אם המוצר קיים והיתרה מספיקה, מחזירה `(product, change)` ומאפסת את היתרה. אם אין מספיק כסף או שהמוצר לא קיים, מחזירה `None` והיתרה נשמרת.\n- `cancel()`: מחזירה את כל היתרה ומאפסת אותה.\n\nבראיון: אילו מצבים יש למכונה, ואילו מעברים מותרים בין המצבים?",
`class VendingMachine:
    def __init__(self, prices):
        self.prices = prices
        self.balance = 0

    def insert(self, amount):
        # TODO
        pass

    def select(self, product):
        # TODO
        pass

    def cancel(self):
        # TODO
        pass
`,
`class VendingMachine:
    def __init__(self, prices):
        self.prices = prices
        self.balance = 0

    def insert(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        self.balance += amount

    def select(self, product):
        price = self.prices.get(product)
        if price is None or self.balance < price:
            return None
        change = self.balance - price
        self.balance = 0
        return (product, change)

    def cancel(self):
        refund, self.balance = self.balance, 0
        return refund
`],
  ["Circuit Breaker",
   "ממש `CircuitBreaker(threshold, cooldown)`. המצב ההתחלתי הוא `closed`.\n- `call(fn, now)`: אם המצב `open` ועוד לא עברו `cooldown` שניות מאז שהמעגל נפתח, זורקת `RuntimeError(\"open\")` בלי להריץ את `fn`. אם עבר מספיק זמן, עוברת ל-`half_open` ומנסה.\n- הצלחה: המצב חוזר ל-`closed` ומונה הכישלונות מתאפס.\n- כישלון: המונה עולה. כשהוא מגיע ל-`threshold`, או אם הכישלון קרה במצב `half_open`, המצב עובר ל-`open` ונשמר הזמן. החריגה המקורית נזרקת הלאה.\n- `state` חושף את המצב הנוכחי.",
`class CircuitBreaker:
    def __init__(self, threshold, cooldown):
        self.threshold = threshold
        self.cooldown = cooldown
        self.state = "closed"
        # TODO: failure counter, opened_at

    def call(self, fn, now):
        # TODO: handle open / half_open
        # TODO: run fn, update state on success / failure
        pass
`,
`class CircuitBreaker:
    def __init__(self, threshold, cooldown):
        self.threshold = threshold
        self.cooldown = cooldown
        self.state = "closed"
        self.failures = 0
        self.opened_at = None

    def call(self, fn, now):
        if self.state == "open":
            if now - self.opened_at < self.cooldown:
                raise RuntimeError("open")
            self.state = "half_open"
        try:
            result = fn()
        except Exception:
            self.failures += 1
            if self.state == "half_open" or self.failures >= self.threshold:
                self.state = "open"
                self.opened_at = now
            raise
        self.state = "closed"
        self.failures = 0
        return result
`],
  ["Task Scheduler עם עדיפויות",
   "ממש `Scheduler`:\n- `add(task, priority)`: מוסיפה משימה. מספר קטן יותר = עדיפות גבוהה יותר.\n- `next()`: מוציאה ומחזירה את המשימה עם העדיפות הגבוהה ביותר. בין משימות עם אותה עדיפות, הראשונה שנוספה יוצאת ראשונה. אם אין משימות, מחזירה `None`.\n- `cancel(task)`: מבטלת משימה שעוד לא רצה.\n- `__len__`: מספר המשימות הפעילות.",
`import heapq, itertools

class Scheduler:
    def __init__(self):
        self.heap = []
        self.counter = itertools.count()
        # TODO: how do you support cancel efficiently?

    def add(self, task, priority):
        # TODO
        pass

    def next(self):
        # TODO: skip cancelled entries
        pass

    def cancel(self, task):
        # TODO
        pass

    def __len__(self):
        # TODO
        pass
`,
`import heapq, itertools

class Scheduler:
    def __init__(self):
        self.heap = []
        self.counter = itertools.count()
        self.active = set()

    def add(self, task, priority):
        heapq.heappush(self.heap, (priority, next(self.counter), task))
        self.active.add(task)

    def next(self):
        while self.heap:
            _, _, task = heapq.heappop(self.heap)
            if task in self.active:
                self.active.remove(task)
                return task
        return None

    def cancel(self, task):
        self.active.discard(task)  # lazy deletion: skipped in next()

    def __len__(self):
        return len(self.active)
`],
  ["ספרייה: השאלת ספרים",
   "ממש `Library(max_loans=3)`:\n- `add_book(isbn, copies)`.\n- `borrow(member, isbn)`: מחזירה `True` אם ההשאלה הצליחה. היא נכשלת אם אין עותק פנוי, אם לחבר כבר יש `max_loans` השאלות, או אם הספר כבר מושאל אצלו.\n- `return_book(member, isbn)`: מחזירה `True` אם הספר אכן היה מושאל אצל החבר.\n- `available(isbn)`: כמה עותקים פנויים יש.\n\nבראיון: אילו מחלקות היית מגדיר במערכת אמיתית, ואילו טבלאות היו ב-DB?",
`from collections import defaultdict

class Library:
    def __init__(self, max_loans=3):
        self.max_loans = max_loans
        self.copies = {}            # isbn -> free copies
        self.loans = defaultdict(set)  # member -> set of isbn

    def add_book(self, isbn, copies):
        # TODO
        pass

    def borrow(self, member, isbn):
        # TODO: check availability, limit, duplicate loan
        pass

    def return_book(self, member, isbn):
        # TODO
        pass

    def available(self, isbn):
        return self.copies.get(isbn, 0)
`,
`from collections import defaultdict

class Library:
    def __init__(self, max_loans=3):
        self.max_loans = max_loans
        self.copies = {}
        self.loans = defaultdict(set)

    def add_book(self, isbn, copies):
        self.copies[isbn] = self.copies.get(isbn, 0) + copies

    def borrow(self, member, isbn):
        if self.copies.get(isbn, 0) <= 0:
            return False
        if isbn in self.loans[member] or len(self.loans[member]) >= self.max_loans:
            return False
        self.copies[isbn] -= 1
        self.loans[member].add(isbn)
        return True

    def return_book(self, member, isbn):
        if isbn not in self.loans[member]:
            return False
        self.loans[member].remove(isbn)
        self.copies[isbn] += 1
        return True

    def available(self, isbn):
        return self.copies.get(isbn, 0)
`],
];

export const codeDesigns = CODE.map(([title, prompt, starter, solution], i) => ({ id: i, title, prompt, starter, solution }));
