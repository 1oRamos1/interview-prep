# אבטחה, בדיקות ואיכות קוד | 🛡️ | OWASP, testing, code review — חשוב במיוחד בעידן שבו AI כותב קוד
@ type=theory tracks=all level=medium

### מה זה SQL Injection ואיך מונעים?
@ level=easy
קלט משתמש שמשורשר לשאילתה משנה את המבנה שלה: `"SELECT * FROM users WHERE name = '" + input + "'"` עם `' OR '1'='1`. **מניעה:** **Parameterized queries / prepared statements** (`WHERE name = $1`), ORM, ולידציה, הרשאות DB מינימליות. לעולם לא לשרשר קלט לשאילתה.

### מה זה XSS ואיך מונעים?
@ tracks=fullstack,backend
**Cross-Site Scripting** — הזרקת JS לדף שרץ אצל משתמשים אחרים (גניבת cookies/session). סוגים: Stored, Reflected, DOM-based. **מניעה:** escaping של פלט (React עושה כברירת מחדל — חוץ מ-`dangerouslySetInnerHTML`), sanitization ל-HTML (DOMPurify), **Content-Security-Policy**, cookies עם `HttpOnly`.

### מה זה CSRF ואיך מונעים?
@ tracks=fullstack,backend
**Cross-Site Request Forgery** — אתר זדוני גורם לדפדפן של משתמש מחובר לשלוח בקשה לאתר שלך (עם ה-cookies שלו). **מניעה:** cookies עם `SameSite=Lax/Strict`, **CSRF tokens**, בדיקת `Origin`, ושימוש ב-Authorization header (Bearer) במקום cookies (הדפדפן לא מצרף אותו אוטומטית).

### מה זה OWASP Top 10? ציין כמה.
Broken Access Control (הכי נפוץ — למשל IDOR: `/orders/123` → `/orders/124` של משתמש אחר), Cryptographic Failures, Injection, Insecure Design, Security Misconfiguration, Vulnerable Components (תלויות פגיעות), Authentication Failures, Data Integrity Failures, Logging & Monitoring Failures, SSRF. יש גם **OWASP Top 10 for LLM Applications** (prompt injection, data leakage, excessive agency).

### מה ההבדל בין הצפנה, Hashing ו-Encoding?
@ level=easy
**Encoding** (Base64, URL encoding) — שינוי ייצוג, **לא** אבטחה, הפיך לכל אחד. **Hashing** (SHA-256, bcrypt) — חד-כיווני, לאימות שלמות ולסיסמאות. **Encryption** — הפיך עם מפתח: **סימטרית** (AES — אותו מפתח) או **אסימטרית** (RSA/ECC — public/private). JWT payload הוא encoded, לא מוצפן!

### מה ההבדל בין Unit, Integration ו-E2E tests?
@ level=easy
@ follow: מה זה פירמידת הבדיקות?
- **Unit** — יחידה קטנה בבידוד (פונקציה/מחלקה), מהיר, mocks לתלויות.
- **Integration** — כמה רכיבים יחד (service + DB אמיתי ב-container — Testcontainers).
- **E2E** — זרימה מלאה כמו משתמש (Playwright, Cypress) — איטי ושביר יותר.
**פירמידה:** הרבה unit, פחות integration, מעט E2E. כדאי להכיר גם contract tests ו-load tests (k6).

### מה זה Mock, Stub ו-Fake?
@ level=medium
**Stub** — מחזיר תשובות קבועות. **Mock** — גם מאמת שנקרא באופן מסוים (כמה פעמים, עם מה). **Fake** — מימוש עובד פשוט (DB בזיכרון). שימוש יתר ב-mocks יוצר טסטים שבודקים מימוש במקום התנהגות ונשברים בכל refactor.

### מה זה TDD? מה דעתך עליו?
@ level=medium
**Test-Driven Development**: Red (כתוב טסט שנכשל) → Green (קוד מינימלי שעובר) → Refactor. יתרונות: עיצוב טוב יותר, כיסוי גבוה, ביטחון בשינויים. חסרונות: איטי בהתחלה, לא מתאים לכל מצב (פרוטוטייפ, UI). תשובה טובה: "משתמש בזה כשהדרישות ברורות, במיוחד לבאגים — קודם טסט שמשחזר את הבאג". עם AI coding — טסטים הם הדרך לוודא שקוד שנוצר באמת נכון.

### על מה אתה מסתכל כשאתה עושה Code Review?
@ level=easy
@ follow: איך היית נותן ביקורת לחבר צוות בכיר ממך?
נכונות ו-edge cases, קריאות ושמות, טיפול בשגיאות, אבטחה (קלט, הרשאות, סודות), ביצועים (N+1, לולאות מיותרות), טסטים, עקביות עם הקונבנציות של הקוד, גודל ה-PR. **טון**: ענייני, שאלות במקום פקודות ("מה דעתך על..."), להבחין בין blocking ל-nit, ולהחמיא על דברים טובים. ב-2026 — יכולת review קריטית במיוחד כי הרבה קוד נכתב בעזרת AI.

### מה זה Code coverage והאם 100% זו מטרה טובה?
@ level=easy
אחוז השורות/ענפים שהטסטים מריצים. מדד שימושי לזיהוי אזורים לא בדוקים, אבל **לא** מבטיח איכות — אפשר 100% עם טסטים בלי asserts משמעותיים. מטרה סבירה: כיסוי גבוה ללוגיקה עסקית קריטית, לא רדיפה אחרי מספר.

### איך היית מדבג באג שקורה רק בפרודקשן?
@ level=medium
@ type=behavioral
1. **להבין את ההיקף** — מתי התחיל? לכמה משתמשים? קשור ל-deploy אחרון? (אם כן — לשקול rollback קודם).
2. **לאסוף מידע** — logs (עם request id), metrics, traces, error tracking (Sentry).
3. **לשחזר** — סביבה דומה, אותם נתונים/קלט, אותן גרסאות.
4. **השערה → בדיקה** — לצמצם (bisect), להוסיף logging ממוקד.
5. **תיקון + טסט שמשחזר** + post-mortem בלי האשמות.
כדאי לספר על מקרה אמיתי מפרויקט.

### מה זה SSRF?
@ level=hard tracks=backend,ai
**Server-Side Request Forgery** — התוקף גורם לשרת שלך לשלוח בקשה לכתובת שהוא בוחר (למשל `http://169.254.169.254` — metadata של ה-cloud עם credentials, או שירותים פנימיים). קורה בפיצ'רים של "הבא תמונה מ-URL" או **agents עם כלי web fetch**. מניעה: allowlist של דומיינים, חסימת כתובות פנימיות, הרצה ברשת מבודדת.

### מה זה Principle of Least Privilege?
@ level=easy
לתת לכל משתמש/שירות/token רק את ההרשאות המינימליות הנדרשות. דוגמאות: משתמש DB לאפליקציה בלי `DROP`, IAM role מוגבל ל-bucket אחד, API key עם scopes, agent עם גישה רק לכלים שהוא צריך. מצמצם נזק כשמשהו נפרץ.
