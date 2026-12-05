# Java, C# ו-Go | ☕ | הרבה משרות בקאנד בישראל ב-Java/Spring, .NET ו-Go — שאלות שפה נפוצות
@ type=theory tracks=backend level=medium

### מה ההבדל בין JDK, JRE ו-JVM?
@ level=easy
**JVM** — המכונה הווירטואלית שמריצה bytecode (כולל JIT ו-GC). **JRE** — JVM + ספריות ריצה. **JDK** — JRE + כלי פיתוח (`javac`, debugger). "Write once, run anywhere" — אותו bytecode רץ על כל JVM.

### מה ההבדל בין == ל-equals() ב-Java? ולמה צריך לדרוס hashCode יחד עם equals?
`==` משווה **references** (לאובייקטים); `equals()` — שוויון לוגי. החוזה: אם `a.equals(b)` אז `a.hashCode() == b.hashCode()`. אם דורסים רק `equals`, אובייקטים "שווים" ייכנסו ל-buckets שונים ב-`HashMap`/`HashSet` והחיפוש ייכשל. (`record` מייצר את שניהם אוטומטית.)

### מה ההבדל בין ArrayList ל-LinkedList, ובין HashMap ל-TreeMap ול-ConcurrentHashMap?
`ArrayList` — מערך דינמי, גישה O(1); `LinkedList` — רשימה מקושרת, כמעט אף פעם לא עדיף בפועל. `HashMap` — O(1) ממוצע, ללא סדר; `TreeMap` — Red-Black tree, ממוין, O(log n); `LinkedHashMap` — שומר סדר הכנסה (בסיס ל-LRU); `ConcurrentHashMap` — thread-safe עם נעילה ברמת bucket, בלי לנעול את כל המפה.

### מה זה Checked vs Unchecked exceptions?
**Checked** (`IOException`) — חובה לטפל או להצהיר `throws`; מצבים צפויים שאפשר להתאושש מהם. **Unchecked** (`RuntimeException`, `NullPointerException`) — באגים בקוד, לא חובה לטפל. הרבה frameworks מודרניים (Spring) מעדיפים unchecked.

### מה זה Spring Boot ומה הקונספטים המרכזיים בו?
@ level=medium
Framework שמפשט אפליקציות Spring: auto-configuration, שרת מובנה, starters. מושגים: **IoC container ו-DI** (`@Component`, `@Service`, `@Autowired`/constructor injection), **beans** ו-scopes, `@RestController`, **Spring Data JPA** (repositories), `@Transactional`, profiles לסביבות, Actuator לניטור. בישראל Java+Spring מאוד נפוץ בחברות גדולות ובפינטק.

### מה מיוחד ב-Java 21 (Virtual Threads, records, pattern matching)?
@ level=hard
**Virtual Threads** (Project Loom) — threads קלים מאוד שמנוהלים ע"י ה-JVM; אפשר מיליוני threads ולכתוב קוד חוסם פשוט שמתנהג כמו אסינכרוני — משנה את מודל ה-thread-per-request. **Records** — מחלקות נתונים immutable. **Pattern matching** ל-`switch` ו-`instanceof`, **sealed classes**. כדאי לדעת שזו גרסת LTS נפוצה (וגם 25 LTS שיצאה ב-2025).

### מה ההבדל בין Value types ל-Reference types ב-C#?
**Value types** (`struct`, `int`, `bool`) — מאוחסנים ישירות (לרוב על ה-stack או inline), מועתקים בהשמה. **Reference types** (`class`, `string`, arrays) — על ה-heap, משתנה מחזיק הפניה. `string` הוא reference type אבל immutable. `record` ב-C# — שוויון לפי ערך.

### מה זה async/await ב-C# ומה זה Task?
@ level=medium
`Task` מייצג פעולה אסינכרונית. `async/await` מאפשר לכתוב קוד אסינכרוני בסגנון סינכרוני; בזמן `await` על I/O ה-thread משתחרר לשרת בקשות אחרות (חשוב לסקלביליות של ASP.NET). טעויות נפוצות: `.Result`/`.Wait()` שגורמים ל-deadlocks, `async void` (רק ל-event handlers).

### מה זה LINQ ו-Entity Framework?
@ level=medium
**LINQ** — שאילתות על אוספים בתחביר אחיד (`Where`, `Select`, `GroupBy`) — עם **deferred execution**. **Entity Framework Core** — ה-ORM של .NET; LINQ מתורגם ל-SQL. לשים לב ל-N+1 (`Include`), `AsNoTracking` לקריאות, ולבדוק את ה-SQL שנוצר.

### מה זה Goroutines ו-Channels ב-Go?
@ level=medium
**Goroutine** — פונקציה שרצה במקביל (`go f()`), קלה מאוד (KBs של stack), מנוהלת ע"י ה-scheduler של Go (M:N). **Channel** — צינור typed לתקשורת בין goroutines: *"Don't communicate by sharing memory; share memory by communicating."* כלים נוספים: `select`, `sync.WaitGroup`, `sync.Mutex`, `context` לביטול ו-timeouts. Go פופולרי בתשתיות, cloud ו-microservices.

### איך מטפלים בשגיאות ב-Go?
@ level=easy
אין exceptions; פונקציות מחזירות `(value, error)` ובודקים `if err != nil` מפורשות. עוטפים שגיאות עם הקשר: `fmt.Errorf("load user: %w", err)` ובודקים עם `errors.Is`/`errors.As`. `panic` רק למצבים בלתי אפשריים באמת.

### מה זה Interface ב-Go ובמה הוא שונה מ-Java?
@ level=medium
ב-Go interfaces ממומשים **במרומז** (structural typing) — כל טיפוס שיש לו את המתודות מממש את ה-interface בלי להצהיר `implements`. מעודד interfaces קטנים (`io.Reader` עם מתודה אחת) שמוגדרים בצד הצרכן.
