# OOP, SOLID ו-Design Patterns | 🧩 | עקרונות תכנון תוכנה — מאוד נפוץ בראיונות בקאנד בישראל
@ type=theory tracks=all level=easy

### מהם ארבעת עקרונות ה-OOP?
1. **Encapsulation** — הסתרת מצב פנימי וחשיפה דרך ממשק (private fields + methods). שומר על invariants.
2. **Abstraction** — חשיפת "מה" ולא "איך" (interfaces, abstract classes).
3. **Inheritance** — מחלקה יורשת התנהגות ממחלקת בסיס (is-a).
4. **Polymorphism** — אותה קריאה מתנהגת אחרת לפי הטיפוס בפועל (overriding — dynamic dispatch; overloading — compile time).
כדאי לתת דוגמה קצרה מפרויקט שלך ולא רק הגדרות.

### מה זה SOLID? הסבר כל עיקרון.
@ level=medium
@ follow: תן דוגמה לקוד שמפר את Open/Closed ואיך היית מתקן אותו.
- **S — Single Responsibility:** למחלקה סיבה אחת להשתנות. `UserService` לא שולח מיילים וגם מייצר PDF.
- **O — Open/Closed:** פתוח להרחבה, סגור לשינוי. מוסיפים סוג תשלום חדש ע"י מחלקה חדשה שמממשת `PaymentProvider`, לא ע"י עוד `if` ב-switch ענק.
- **L — Liskov Substitution:** תת-מחלקה צריכה להיות ניתנת להחלפה במקום מחלקת הבסיס בלי לשבור התנהגות (דוגמת Square/Rectangle הקלאסית).
- **I — Interface Segregation:** ממשקים קטנים וממוקדים במקום ממשק "שמן".
- **D — Dependency Inversion:** תלות באבסטרקציות ולא במימושים; מאפשר Dependency Injection ובדיקות עם mocks.

### מה ההבדל בין Interface ל-Abstract Class?
@ level=medium
**Interface** — חוזה בלבד: אילו מתודות חייבות להיות, בלי state ובלי מימוש, ומחלקה יכולה לממש הרבה interfaces. **Abstract class** — בסיס משותף שיכול להכיל state, constructor ומימוש חלקי, ואי אפשר ליצור ממנו מופע. **בפייתון:** אין מילת מפתח `interface`. abstract class כותבים עם `abc.ABC` ו-`@abstractmethod`, וחוזה בסגנון interface מגדירים עם `typing.Protocol` (structural typing: מספיק שלמחלקה יש את המתודות, בלי לרשת). כלל אצבע: interface/Protocol ל"יכולת" (למשל `Comparable`), abstract class לבסיס משותף של משפחה קרובה עם קוד משותף.

### Composition over Inheritance — מה זה ולמה?
@ level=medium
במקום לרשת התנהגות (`class Car extends Engine`), מרכיבים אובייקטים (`class Car { engine: Engine }`). ירושה יוצרת צימוד חזק, היררכיות שבירות ("fragile base class"), וקשה לשנות בזמן ריצה. הרכבה גמישה יותר, מאפשרת להחליף רכיבים (Strategy) ולבדוק בקלות. ירושה מתאימה כשבאמת יש is-a יציב.

### מה זה Dependency Injection ולמה זה שימושי?
@ level=medium
במקום שהמחלקה תיצור את התלויות שלה (`new EmailClient()`), הן מוזרקות מבחוץ (constructor / framework). יתרונות: צימוד נמוך, קל לבדוק עם mocks/fakes, קל להחליף מימוש (DB אמיתי ↔ in-memory). Frameworks: Spring (Java), ASP.NET Core (C#), NestJS (TS), FastAPI `Depends` (Python).

### הסבר את Singleton. מה הבעיות שלו?
Singleton מבטיח מופע יחיד עם נקודת גישה גלובלית (config, logger, connection pool). **בעיות:** state גלובלי נסתר, קשה לבדיקות, בעיות thread-safety באתחול, צימוד. היום מעדיפים להגדיר אובייקט כ-singleton **ב-DI container** ולהזריק אותו, במקום הדפוס הקלאסי.

### מה זה Factory Pattern?
מחלקה/פונקציה שאחראית ליצירת אובייקטים, כך שהקוד הקורא לא תלוי במחלקה הקונקרטית: `NotificationFactory.create("sms")` מחזיר `SmsNotifier`. מתאים כשסוג האובייקט נקבע בזמן ריצה (config, קלט משתמש).

### מה זה Strategy Pattern? תן דוגמה.
@ level=medium
משפחת אלגוריתמים שמממשים ממשק משותף וניתן להחליף ביניהם בזמן ריצה. דוגמה: `PricingStrategy` עם `RegularPricing`, `BlackFridayPricing`, `VipPricing`; ה-`Checkout` מקבל strategy ולא מכיל if-else. בשפות עם פונקציות מדרגה ראשונה (JS/Python) אפשר פשוט להעביר פונקציה.

### מה זה Observer Pattern ואיפה הוא מופיע בעולם האמיתי?
@ level=medium
אובייקט (subject) מחזיק רשימת מנויים (observers) ומודיע להם על שינויים. מופיע ב: event listeners בדפדפן, `EventEmitter` ב-Node, RxJS, state management ב-React, ובקנה מידה גדול — Pub/Sub (Kafka, Redis Pub/Sub, SNS).

### מה זה Adapter, Decorator ו-Proxy?
@ level=medium
- **Adapter** — עוטף ממשק קיים כך שיתאים לממשק אחר (עטיפת SDK של ספק תשלומים לממשק פנימי).
- **Decorator** — מוסיף התנהגות לאובייקט בלי לשנות אותו (logging/caching/retry סביב service; decorators בפייתון; middleware).
- **Proxy** — עומד במקום אובייקט ושולט בגישה אליו (lazy loading, הרשאות, caching; ORM lazy proxies).

### מה זה Repository Pattern?
@ level=medium tracks=backend,fullstack
שכבה שמפרידה בין הלוגיקה העסקית לבין גישה לנתונים: `UserRepository.findByEmail()` במקום SQL מפוזר בקוד. מאפשר להחליף מימוש (Postgres ↔ in-memory לבדיקות) ושומר על קוד עסקי נקי. בדרך כלל ארכיטקטורה של Controller → Service → Repository.

### מה ההבדל בין Overloading ל-Overriding?
**Overloading** — אותו שם מתודה עם חתימות שונות באותה מחלקה, נבחר בזמן קומפילציה. **Overriding** — תת-מחלקה מממשת מחדש מתודה של מחלקת הבסיס עם אותה חתימה, נבחר בזמן ריצה (dynamic dispatch). Python ו-JS לא תומכות ב-overloading אמיתי (אפשר עם ארגומנטים אופציונליים).

### מה זה Immutability ולמה זה חשוב?
@ level=medium
אובייקט שלא ניתן לשנות לאחר יצירתו (String ב-Java/Python, `record`, `frozen dataclass`, `Object.freeze`). יתרונות: thread-safe מטבעו, קל לחשוב עליו, בטוח כמפתח ב-hash map, מתאים ל-state ב-React/Redux. חיסרון: יצירת עותקים (מתמודדים עם structural sharing).

### מה זה Clean Code בעיניך? תן 5 עקרונות.
שמות משמעותיים, פונקציות קטנות שעושות דבר אחד, הימנעות מכפילות (DRY — אבל בלי אבסטרקציה מוקדמת), טיפול שגיאות מפורש, בדיקות, הערות שמסבירות *למה* ולא *מה*, KISS ו-YAGNI. כדאי להזכיר שקוד נקרא הרבה יותר משנכתב — ושבעידן ה-AI, היכולת **לקרוא ולעשות review** לקוד היא קריטית.

### מה ההבדל בין Coupling ל-Cohesion?
**Coupling** — מידת התלות בין מודולים (רוצים נמוך). **Cohesion** — עד כמה האחריויות בתוך מודול קשורות זו לזו (רוצים גבוה). קוד טוב = low coupling, high cohesion — קל לשנות חלק בלי לשבור אחרים.
