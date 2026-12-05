# HTTP, REST ו-APIs | 🌐 | ליבת ראיון בקאנד/פולסטאק — פרוטוקולים, סטטוסים, עיצוב API
@ type=theory tracks=backend,fullstack,ai level=easy

### מה ההבדל בין GET, POST, PUT, PATCH ו-DELETE?
@ follow: מה זה idempotent ולמה זה חשוב ל-retries?
| Method | שימוש | Idempotent | Safe |
|---|---|---|---|
| GET | קריאה | ✔ | ✔ |
| POST | יצירה / פעולה | ✘ | ✘ |
| PUT | החלפה מלאה של משאב | ✔ | ✘ |
| PATCH | עדכון חלקי | לא בהכרח | ✘ |
| DELETE | מחיקה | ✔ | ✘ |
**Idempotent** = ביצוע חוזר נותן אותה תוצאה במצב השרת — קריטי כי רשתות עושות retry. ל-POST (למשל תשלום) מוסיפים **Idempotency-Key** header כדי למנוע חיוב כפול.

### מה המשמעות של קודי הסטטוס העיקריים ב-HTTP?
- **2xx** הצלחה: `200 OK`, `201 Created`, `204 No Content`.
- **3xx** הפניה: `301` קבוע, `302/307` זמני, `304 Not Modified` (cache).
- **4xx** שגיאת לקוח: `400` בקשה לא תקינה, `401` לא מזוהה (אין/לא תקין token), `403` מזוהה אבל אין הרשאה, `404`, `409 Conflict`, `422` ולידציה, `429 Too Many Requests`.
- **5xx** שגיאת שרת: `500`, `502 Bad Gateway`, `503 Unavailable`, `504 Gateway Timeout`.
שאלת המשך קלאסית: **401 מול 403**.

### מה זה REST ומה העקרונות שלו?
@ level=medium
סגנון ארכיטקטוני ל-APIs מעל HTTP: **משאבים** עם URL (`/users/42/orders`), שימוש נכון ב-methods וסטטוסים, **stateless** (כל בקשה מכילה את כל המידע — token), ייצוגים (JSON), cacheability, ממשק אחיד. Best practices: שמות עצם ברבים, versioning (`/v1`), pagination, filtering דרך query params, פורמט שגיאות אחיד, לא פעלים ב-URL (`/createUser` ✘).

### איך היית מעצב API ל-pagination? מה ההבדל בין offset ל-cursor?
@ level=medium tracks=backend,fullstack
**Offset** (`?limit=20&offset=40`) — פשוט, מאפשר קפיצה לעמוד, אבל איטי בטבלאות גדולות (ה-DB סורק ומדלג) ועלול לדלג/לשכפל פריטים כשמוסיפים נתונים. **Cursor/keyset** (`?after=<last_id>&limit=20` → `WHERE id > :last ORDER BY id LIMIT 20`) — מהיר עם אינדקס ויציב לנתונים משתנים, אבל אין "קפיצה לעמוד 7". בפיד/אינסוף-גלילה — cursor.

### מה ההבדל בין REST, GraphQL ו-gRPC?
@ level=medium
- **REST** — פשוט, cache של HTTP, מוכר לכולם. בעיות over/under-fetching.
- **GraphQL** — endpoint אחד, הלקוח מבקש בדיוק את השדות שהוא צריך; מצוין ל-frontends מגוונים. מורכבות: caching, בעיית N+1 (פותרים עם DataLoader), אבטחת queries כבדים.
- **gRPC** — HTTP/2 + Protobuf (בינארי), חוזה חזק, streaming דו-כיווני, מהיר — מתאים לתקשורת בין microservices. פחות ידידותי לדפדפן.

### מה זה CORS ולמה הוא קיים?
@ level=medium tracks=backend,fullstack
הדפדפן אוכף **Same-Origin Policy** — JS מ-`app.com` לא יכול לקרוא תשובות מ-`api.other.com`. **CORS** הוא מנגנון שבו השרת מצהיר ב-headers (`Access-Control-Allow-Origin` וכו') אילו origins מורשים. לבקשות "לא פשוטות" הדפדפן שולח קודם **preflight** (`OPTIONS`). חשוב: CORS מגן על המשתמש בדפדפן — הוא **לא** מנגנון אבטחה לשרת (curl מתעלם ממנו).

### מה ההבדל בין HTTP/1.1, HTTP/2 ו-HTTP/3?
@ level=medium
- **HTTP/1.1** — טקסט, keep-alive, בקשה אחת בכל פעם לכל חיבור (head-of-line blocking) → דפדפנים פותחים כמה חיבורים.
- **HTTP/2** — בינארי, **multiplexing** של הרבה streams על חיבור אחד, דחיסת headers. עדיין HOL ברמת TCP.
- **HTTP/3** — מעל **QUIC** (UDP), פותר HOL של TCP, handshake מהיר יותר, טוב לרשתות סלולריות.

### איך HTTPS/TLS עובד בגדול?
@ level=medium
1. הלקוח מתחבר ומקבל מהשרת **תעודה** (public key חתום ע"י CA).
2. הלקוח מאמת את שרשרת התעודות מול CAs מהימנים ואת שם הדומיין.
3. מתבצעת החלפת מפתחות (Diffie-Hellman) → נגזר **מפתח סימטרי** משותף.
4. מכאן התקשורת מוצפנת סימטרית (AES) — מהיר.
מספק: הצפנה, שלמות, ואימות זהות השרת.

### מה ההבדל בין Cookies, LocalStorage ו-SessionStorage?
@ tracks=fullstack,backend
**Cookies** — נשלחות אוטומטית לשרת בכל בקשה, ~4KB, דגלים חשובים: `HttpOnly` (JS לא יכול לקרוא → הגנה מ-XSS), `Secure`, `SameSite` (הגנה מ-CSRF). **LocalStorage** — ~5-10MB, נשאר לצמיתות, נגיש ל-JS (לא לשמור שם tokens רגישים). **SessionStorage** — כמו local אבל לטאב בלבד.

### מה זה WebSocket ומתי תשתמש בו במקום HTTP רגיל?
@ level=medium
חיבור דו-כיווני קבוע מעל TCP (מתחיל כ-HTTP Upgrade). מתאים לצ'אט, התראות real-time, עריכה שיתופית, משחקים. חלופות: **SSE** (Server-Sent Events — חד-כיווני מהשרת, פשוט, מתאים ל-streaming של LLM), **Long polling**. אתגר בקנה מידה: חיבורים stateful — צריך sticky sessions או Pub/Sub (Redis) בין השרתים.

### מה זה Webhook?
@ tracks=backend,fullstack,ai
קריאת HTTP שמערכת חיצונית שולחת אליך כשמשהו קורה (תשלום הצליח ב-Stripe, push ב-GitHub) — "API הפוך". נקודות חשובות: אימות חתימה (HMAC), idempotency (אותו event יכול להגיע פעמיים), להחזיר 200 מהר ולעבד אסינכרונית בתור, retries מצד השולח.

### מה זה DNS ואילו רשומות חשובות להכיר?
מערכת שממירה שמות דומיין ל-IP, היררכית ומבוזרת, עם caching לפי TTL. רשומות: **A/AAAA** (IPv4/IPv6), **CNAME** (כינוי לשם אחר), **MX** (מייל), **TXT** (אימות דומיין, SPF), **NS**. "It's always DNS" — שינויים לוקחים זמן להתפשט בגלל TTL.

### מה זה API Gateway ו-Reverse Proxy?
@ level=medium tracks=backend,fullstack
**Reverse proxy** (Nginx, Envoy) יושב לפני השרתים: TLS termination, load balancing, compression, caching, הגשת קבצים סטטיים. **API Gateway** מוסיף לוגיקה ברמת API: אימות, rate limiting, ניתוב ל-microservices, aggregation, logging (Kong, AWS API Gateway).

### מה זה Rate limiting ואיך מממשים?
@ level=medium tracks=backend,fullstack,ai
הגבלת מספר בקשות ללקוח בזמן נתון, להגנה מ-abuse ועומס. אלגוריתמים: **Fixed window**, **Sliding window**, **Token bucket** (מאפשר bursts), **Leaky bucket**. במערכת מבוזרת שומרים מונים ב-Redis (`INCR` + `EXPIRE`). מחזירים `429` עם `Retry-After`. רלוונטי מאוד גם בצריכה של LLM APIs.

### איך היית מתעד ומגדיר חוזה ל-API?
OpenAPI/Swagger (REST), schema ב-GraphQL, `.proto` ב-gRPC. יתרונות: יצירת client/SDK אוטומטית, ולידציה, תיעוד חי, contract testing. ב-FastAPI/NestJS התיעוד נוצר אוטומטית מהקוד.

### מה ההבדל בין Authentication ל-Authorization?
**Authentication (AuthN)** — מי אתה? (סיסמה, OAuth, MFA). **Authorization (AuthZ)** — מה מותר לך? (roles, permissions, RBAC/ABAC). 401 ↔ AuthN, 403 ↔ AuthZ.
