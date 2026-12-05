# System Design לג'וניורים | 🏗️ | שאלות תכנון ברמת ג'וניור — מצופה מבנה חשיבה, לא ארכיטקטורה מושלמת
@ type=design tracks=backend,fullstack,ai level=medium

### איך ניגשים לשאלת System Design בראיון?
@ type=theory level=easy
מבנה מומלץ (~35-45 דק'):
1. **דרישות** (5 דק') — פונקציונליות: מה המערכת עושה? לא-פונקציונליות: כמה משתמשים, read/write ratio, latency, זמינות, עקביות.
2. **הערכות גסות** — בקשות לשנייה, נפח אחסון.
3. **API** — endpoints עיקריים.
4. **מודל נתונים** — טבלאות/ישויות, בחירת DB.
5. **High-level design** — client → LB → services → DB/cache/queue. לצייר!
6. **העמקה** — צוואר בקבוק אחד או שניים (scale, cache, consistency).
7. **Trade-offs** — להגיד במפורש מה ויתרת ולמה.
מג'וניור מצפים בעיקר לשאלות טובות, מבנה ברור והבנת היסודות.

### תכנן שירות קיצור קישורים (URL Shortener כמו bit.ly).
@ follow: איך תמנע התנגשויות בקוד הקצר?
@ follow: איך תספור קליקים בלי להאט את ההפניה?
**דרישות:** יצירת קוד קצר, הפניה מהירה (read-heavy, 100:1), תוקף אופציונלי, סטטיסטיקות.
**API:** `POST /urls {longUrl}` → `{code}`, `GET /{code}` → `301/302`.
**יצירת קוד:** מונה גלובלי/ID מה-DB מקודד **base62** (7 תווים ≈ 3.5 טריליון), או hash + בדיקת התנגשות, או טווחי IDs מוקצים מראש לכל שרת.
**נתונים:** `urls(code PK, long_url, created_at, expires_at, user_id)`.
**Scale:** Cache (Redis) לקודים חמים, CDN, read replicas. 302 אם רוצים לספור כל קליק (301 נשמר בדפדפן).
**Analytics:** לשלוח event לתור/Kafka ולעבד אסינכרונית — לא לכתוב ל-DB בתוך ההפניה.

### תכנן Rate Limiter ל-API.
@ level=medium
**איפה:** ב-API Gateway/middleware. **מפתח:** user_id / API key / IP. **אלגוריתם:** Token bucket (מאפשר bursts) או sliding window counter.
**מבוזר:** מונים ב-Redis עם פעולות אטומיות (`INCR`+`EXPIRE` או Lua script). **תשובה:** `429` + `Retry-After` + headers של `X-RateLimit-Remaining`.
**Trade-offs:** דיוק מול ביצועים (מונה מקומי בכל שרת + סנכרון), מה עושים כש-Redis נופל (fail open/closed).

### תכנן מערכת התראות (Notification Service) — מייל, SMS, Push.
**דרישות:** שליחה מכמה שירותים, כמה ערוצים, העדפות משתמש, retries, לא לשלוח פעמיים, rate limit לספקים.
**עיצוב:** API `POST /notifications` → ולידציה + בדיקת העדפות → **תור לכל ערוץ** → workers ששולחים לספקים (SendGrid, Twilio, FCM) → טבלת status. Templates בנפרד.
**אמינות:** retries עם backoff, DLQ, idempotency key לכל הודעה, ספק גיבוי. **Scale:** workers אופקיים לפי עומק התור.

### תכנן פיד חדשות (כמו טוויטר/אינסטגרם) ברמה בסיסית.
@ level=hard
**שתי גישות:** **Fan-out on write** (בפרסום, דוחפים את הפוסט לפיד המטומטן של כל עוקב ב-Redis — קריאה מהירה, כתיבה יקרה לסלבס) מול **Fan-out on read** (בקריאה ממזגים פוסטים של מי שאני עוקב — כתיבה זולה, קריאה יקרה). **היברידי:** push למשתמשים רגילים, pull לסלבריטאים.
רכיבים: Post service, Follow graph, Feed cache, Media ב-object storage + CDN, pagination עם cursor.

### תכנן מערכת צ'אט פשוטה (1:1 וקבוצות).
@ level=hard tracks=backend,fullstack
**חיבור:** WebSocket לכל לקוח, שרתי חיבורים stateful. **ניתוב:** Redis Pub/Sub / Kafka בין שרתי חיבור כדי שהודעה תגיע לשרת שהנמען מחובר אליו. **אחסון:** הודעות ב-DB עם partition לפי conversation_id (Cassandra/Postgres), מזהה הודעה ממוין בזמן. **Offline:** שמירה ו-push notification. **Features:** סטטוס נקרא/נמסר, presence (heartbeats), סדר הודעות.

### תכנן מערכת להעלאת קבצים ותמונות (כמו Google Drive פשוט).
@ level=medium tracks=backend,fullstack
העלאה **ישירות ל-object storage** (S3) עם **pre-signed URL** כדי לא להעמיס על השרת. Metadata ב-DB (owner, path, size, hash). אחרי העלאה — event לתור לעיבוד (thumbnails, סריקת וירוסים, חילוץ טקסט). קבצים גדולים: multipart/chunked upload עם resume. הורדה דרך CDN עם signed URLs. הרשאות ושיתוף בטבלה נפרדת.

### תכנן צ'אטבוט "שאל את המסמכים" (RAG) לחברה.
@ tracks=ai,backend,fullstack level=medium
@ follow: איך תמדוד אם הבוט עונה טוב?
@ follow: איך תוודא שעובד לא יקבל תשובה ממסמך שאין לו הרשאה אליו?
**Ingestion (offline):** מקורות (Drive, Confluence, PDFs) → חילוץ טקסט → **chunking** (למשל 500-1000 tokens עם overlap, לפי כותרות) → **embeddings** → **vector DB** (pgvector/Qdrant) עם metadata (מקור, הרשאות, תאריך).
**Query (online):** שאלה → (שכתוב שאלה) → **hybrid search** (vector + BM25) → **reranker** → top-k chunks → prompt ל-LLM עם הוראה לענות רק מההקשר ולצטט מקורות → streaming לממשק.
**חשוב:** סינון לפי **הרשאות** כבר בשלב ה-retrieval, **evaluation** (סט שאלות-תשובות, מדדי retrieval ו-faithfulness), caching, עדכון אינקרמנטלי של מסמכים, ניטור עלויות ו-latency, guardrails נגד prompt injection ממסמכים.

### תכנן מערכת לעיבוד הזמנות באתר e-commerce.
@ level=medium tracks=backend,fullstack
שירותים: Catalog, Cart, Order, Payment, Inventory, Notification. **זרימה:** checkout → יצירת Order (pending) → שריון מלאי → תשלום (עם idempotency key) → אישור → אירוע `OrderPaid` → מייל + משלוח. **עקביות:** Saga עם compensations (שחרור מלאי אם תשלום נכשל), Outbox pattern לאירועים. **Overselling:** עדכון מלאי אטומי (`UPDATE ... WHERE stock >= qty`). **Peak (בלאק פריידי):** תורים, cache לקטלוג, autoscaling.

### תכנן שירות "Top 10 מוצרים נצפים" בזמן אמת.
@ level=medium
אירועי צפייה → Kafka → stream processor (או worker) שמעדכן **Redis Sorted Set** (`ZINCRBY`) לכל חלון זמן; `ZREVRANGE 0 9` לשליפה. לחלון מתגלגל — sorted set לכל דקה ואיחוד (`ZUNIONSTORE`). לדיוק בקנה מידה ענק — קירוב עם Count-Min Sketch. התוצאה נשמרת ב-cache ומוגשת מהר.

### תכנן Job Scheduler (כמו Cron מבוזר).
@ level=hard tracks=backend
טבלת jobs (`next_run_at`, `status`, `cron_expr`). Workers מושכים jobs שהגיע זמנם עם נעילה (`SELECT ... FOR UPDATE SKIP LOCKED`) כדי שלא ירוצו פעמיים. אחרי ריצה — חישוב `next_run_at`. Retries עם backoff, timeouts, heartbeat כדי לזהות worker שמת. קיימים פתרונות: Temporal, Airflow, Quartz, Celery beat.

### תכנן API שמשתמש ב-LLM ומשרת אלפי משתמשים.
@ tracks=ai,backend level=hard
@ follow: איך תוריד עלויות ב-50%?
**Gateway** עם auth ו-rate limit לכל משתמש/tenant + **מעקב tokens ועלויות**. **Streaming** (SSE) לחוויית משתמש. **Queue** לבקשות ארוכות (agents, batch) עם polling/webhook. **אמינות:** retries ל-429/529 עם backoff, timeouts, fallback למודל אחר, circuit breaker. **עלות/latency:** prompt caching, בחירת מודל לפי משימה (קטן לסיווג, גדול להסקה), Batch API לעבודה לא דחופה, הגבלת `max_tokens`. **איכות ובטיחות:** evals אוטומטיים, logging של prompts/responses (עם הסרת PII), guardrails, הגנה מ-prompt injection. **Observability:** latency (TTFT), שיעור שגיאות, tokens לבקשה.
