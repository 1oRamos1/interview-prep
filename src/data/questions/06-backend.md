# ארכיטקטורת Backend | ⚙️ | Caching, תורים, Microservices, Auth, אמינות — מה שמבדיל ג'וניור חזק
@ type=theory tracks=backend,fullstack,ai level=medium

### מה זה Caching ואילו אסטרטגיות קיימות?
@ follow: איך מתמודדים עם cache stampede?
@ follow: מה היית שם ב-cache ומה לא?
שמירת נתונים שנקראים הרבה בשכבה מהירה (Redis, in-memory, CDN, browser).
- **Cache-aside (lazy)** — האפליקציה בודקת cache; אם miss — קוראת מה-DB ושומרת. הנפוץ ביותר.
- **Write-through** — כותבים ל-cache ול-DB יחד.
- **Write-behind** — כותבים ל-cache, וה-DB מתעדכן אסינכרונית (מהיר, סיכון לאובדן).
**Invalidation** הוא החלק הקשה: TTL, מחיקה בעדכון, versioned keys. **Cache stampede** — הרבה בקשות מחשבות את אותו מפתח שפג: פתרון עם lock/single-flight, TTL עם jitter, או refresh מוקדם.

### למה משתמשים ב-Message Queue? תן דוגמאות.
@ follow: מה ההבדל בין Kafka ל-RabbitMQ?
תור (RabbitMQ, SQS, Kafka, Redis Streams) מפריד בין יצרן לצרכן:
- **עבודה אסינכרונית** — שליחת מייל, עיבוד תמונה, הרצת LLM ארוכה — ה-API מחזיר מיד.
- **ספיגת עומסים** (buffering) ו-**decoupling** בין שירותים.
- **אמינות** — retries, dead-letter queue.
**RabbitMQ/SQS** — תור משימות קלאסי, הודעה נמחקת אחרי ack. **Kafka** — log מבוזר ומתמיד, הודעות נשמרות, הרבה consumer groups יכולים לקרוא, replay, throughput עצום — מתאים ל-event streaming.

### מה זה At-most-once, At-least-once ו-Exactly-once?
@ level=hard
- **At-most-once** — ייתכן אובדן, אין כפילויות.
- **At-least-once** — אין אובדן, ייתכנו כפילויות (הנפוץ).
- **Exactly-once** — קשה מאוד בפועל; מושגים "effectively once" ע"י at-least-once + **consumer אידמפוטנטי** (שמירת message_id שעובד, upsert).
מסקנה שמראיינים אוהבים: "תמיד לתכנן handlers אידמפוטנטיים".

### Monolith או Microservices? מה היתרונות והחסרונות?
@ follow: מתי היית מפצל מונוליט?
**Monolith** — פריסה אחת, פשוט לפיתוח, לדיבוג ולטרנזקציות; קשה לסקייל צוותים גדולים, deploy של הכל יחד.
**Microservices** — שירותים עצמאיים, deploy וסקייל נפרד, חופש טכנולוגי לכל צוות; אבל: תקשורת ברשת (latency, כשלים), טרנזקציות מבוזרות (Saga), observability מורכב, תשתית DevOps כבדה.
תשובה בוגרת: להתחיל ב-**modular monolith** ולפצל כשיש סיבה אמיתית (צוותים, צורכי scale שונים).

### איך עובד JWT? יתרונות וחסרונות לעומת Session?
@ follow: איך מבטלים JWT לפני שפג תוקפו?
**JWT** = `header.payload.signature` ב-base64url. השרת חותם (HMAC או RSA) והלקוח שולח ב-`Authorization: Bearer`. השרת מאמת חתימה **בלי לגשת ל-DB** — stateless, מתאים למיקרו-שירותים.
**חסרונות:** קשה לבטל לפני תוקף (פתרון: access token קצר 5-15 דק' + refresh token ארוך שנשמר בשרת / blacklist), ה-payload **לא מוצפן** — רק חתום, אסור לשים בו סודות.
**Session** — מזהה ב-cookie ו-state בשרת/Redis; קל לבטל, דורש storage משותף.

### מה זה OAuth 2.0 ו-OpenID Connect?
@ level=hard
**OAuth 2.0** — פרוטוקול **הרשאה** (delegation): אפליקציה מקבלת access token לגשת למשאבים בשם המשתמש בלי לקבל את הסיסמה ("התחבר עם Google" לגישה ל-Drive). ה-flow המומלץ לאפליקציות web/mobile: **Authorization Code + PKCE**. **OpenID Connect** — שכבת **אימות** מעל OAuth שמוסיפה `id_token` (JWT) עם זהות המשתמש. בעידן ה-AI — גם MCP servers ו-agents משתמשים ב-OAuth לגישה לכלים.

### איך היית שומר סיסמאות במסד נתונים?
@ level=easy
לעולם לא plain text ולא hash מהיר (MD5/SHA-256 לבד). משתמשים בפונקציה **איטית בכוונה** עם **salt** ייחודי: **bcrypt, scrypt או Argon2**. ה-salt מונע rainbow tables, והאיטיות מקשה על brute force. אפשר להוסיף pepper בסוד נפרד. עדיף בכלל להשתמש בספק זהויות (Auth0, Cognito, Keycloak) כשאפשר.

### מה זה Load Balancer ואילו אלגוריתמים יש?
@ level=easy
מפזר בקשות בין שרתים לזמינות וסקייל. אלגוריתמים: Round robin, Least connections, Weighted, IP hash (sticky). שכבה **L4** (TCP) מול **L7** (HTTP — ניתוב לפי path/header). מבצע **health checks** ומוציא שרתים חולים. כדי לסקייל אופקית — השרתים צריכים להיות **stateless** (state ב-DB/Redis).

### מה ההבדל בין Horizontal ל-Vertical scaling?
@ level=easy
**Vertical (scale up)** — מכונה חזקה יותר; פשוט, אבל יש תקרה ונקודת כשל יחידה. **Horizontal (scale out)** — עוד מכונות מאחורי LB; כמעט בלי תקרה, דורש stateless וטיפול בעקביות. DBs קשים יותר לסקייל אופקית (read replicas, sharding).

### איך תטפל בכשלים בקריאה לשירות חיצוני?
@ follow: למה retry בלי backoff יכול להפיל את המערכת?
- **Timeouts** תמיד (ברירת מחדל אינסופית היא באג).
- **Retries** עם **exponential backoff + jitter**, רק לשגיאות זמניות (5xx, 429, timeout) ורק לפעולות אידמפוטנטיות.
- **Circuit breaker** — אחרי X כשלונות מפסיקים לנסות לזמן מה (fail fast) ונותנים לשירות להתאושש.
- **Fallback** — ערך מ-cache / תשובה מצומצמת.
- **Bulkhead** — בידוד משאבים כדי שתלות אחת לא תחנוק הכל.
- Dead-letter queue לעבודה אסינכרונית.

### מה זה Observability? מה ההבדל בין Logs, Metrics ו-Traces?
- **Logs** — אירועים מפורטים (רצוי structured JSON עם correlation/request id).
- **Metrics** — מספרים מצטברים לאורך זמן (latency p95/p99, error rate, RPS) — Prometheus/Grafana, Datadog.
- **Traces** — מסלול של בקשה בודדת דרך כמה שירותים (OpenTelemetry, Jaeger).
"שלושת עמודי התווך". כדאי להזכיר גם **alerts** על SLOs ולא על כל דבר.

### מה זה Idempotency key ואיך מממשים?
@ level=hard tracks=backend,fullstack
הלקוח שולח header ייחודי לכל פעולה (`Idempotency-Key: uuid`). השרת שומר (DB/Redis עם TTL) את המפתח ואת התוצאה; אם אותו מפתח מגיע שוב — מחזיר את התוצאה השמורה במקום לבצע שוב. צריך לטפל גם בבקשה כפולה **בזמן** עיבוד (unique constraint / lock). קריטי לתשלומים.

### מה זה Event-Driven Architecture?
שירותים מתקשרים ע"י פרסום **אירועים** ("OrderCreated") ל-broker, ושירותים אחרים מגיבים — במקום קריאות סינכרוניות ישירות. יתרונות: decoupling, הרחבה קלה, סקייל. חסרונות: eventual consistency, קשה לעקוב אחרי flow, צורך בניהול סכמות אירועים. דפוסים: **Outbox pattern** (כתיבה ל-DB ולטבלת outbox באותה טרנזקציה כדי לא לאבד אירועים), **Saga** לטרנזקציות מבוזרות.

### מה זה Saga Pattern?
@ level=hard
דרך לנהל "טרנזקציה" שחוצה כמה שירותים בלי 2PC: רצף טרנזקציות מקומיות, ולכל צעד יש **compensating action** (ביטול). למשל: הזמנה → חיוב → שריון מלאי; אם השריון נכשל — מבצעים החזר כספי. שני סגנונות: **Choreography** (אירועים) ו-**Orchestration** (מתזמר מרכזי, למשל Temporal).

### מה ההבדל בין Synchronous ל-Asynchronous communication בין שירותים?
@ level=easy
**סינכרוני** (REST/gRPC) — פשוט, תשובה מיידית, אבל צימוד בזמן: אם השירות למטה — גם אני. **אסינכרוני** (תורים/אירועים) — עמיד יותר, סופג עומסים, אבל eventual consistency ו-debugging קשה יותר. משתמשים בסינכרוני לשאילתות שהמשתמש מחכה להן, ובאסינכרוני לתופעות לוואי.

### מה זה 12-Factor App? תן כמה עקרונות.
@ level=easy
מתודולוגיה לאפליקציות cloud-native: config במשתני סביבה (לא בקוד), תהליכים stateless, תלויות מוצהרות במפורש, logs כ-stream ל-stdout, הפרדה בין build/release/run, dev/prod parity, backing services (DB/cache) כמשאבים מצורפים.

### מה זה Background jobs / Cron ואיך עושים אותם נכון?
@ level=easy
עבודות שרצות מחוץ ל-request: עיבוד, שליחת מיילים, דוחות לילה. כלים: Celery/RQ (Python), BullMQ (Node), Sidekiq, Hangfire, Kubernetes CronJob, Temporal. נקודות: אידמפוטנטיות, retries, נעילה כדי שלא ירוצו פעמיים במקביל על כמה pods, monitoring על כשלונות.

### מה זה Feature Flags?
@ level=easy
מתגים שמאפשרים להפעיל/לכבות פיצ'ר בלי deploy (LaunchDarkly, Unleash, או טבלה ב-DB). שימושים: rollout הדרגתי, A/B testing, kill switch, trunk-based development. חשוב לנקות flags ישנים.
