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
  ["Parking Lot (Object-Oriented Design)", [
    "מחלקות: ParkingLot, Level, Spot (סוגים), Vehicle, Ticket, Payment",
    "הקצאת מקום לפי סוג רכב, כניסה/יציאה",
    "עקרונות SOLID, Strategy לתמחור",
    "concurrency: שני רכבים על אותו מקום (locking)",
    "להתחיל מ-use cases ואז דיאגרמת מחלקות",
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

/** Design question for plan day n (1-based); after one full pass it repeats as review. */
export const designForDay = (n) => ({ ...designs[(n - 1) % designs.length], review: n > designs.length });
