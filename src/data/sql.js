// SQL practice: three small databases and questions about them.
// Answers are checked by running the candidate's query and the reference query on the same data.

export const DATASETS = {
  company: {
    title: "חברה: עובדים ומחלקות",
    setup: `
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, department_id INTEGER, manager_id INTEGER, salary INTEGER, hire_date TEXT);
INSERT INTO departments VALUES (1,'R&D'),(2,'Sales'),(3,'HR'),(4,'Legal');
INSERT INTO employees VALUES
 (1,'Noa',1,NULL,32000,'2019-03-01'),
 (2,'Itay',1,1,21000,'2021-06-15'),
 (3,'Maya',1,1,24000,'2022-01-10'),
 (4,'Omer',1,3,26000,'2024-02-01'),
 (5,'Shira',1,3,18000,'2024-09-20'),
 (6,'Yoni',2,NULL,20000,'2020-11-05'),
 (7,'Dana',2,6,23000,'2023-04-12'),
 (8,'Avi',2,6,15000,'2024-07-01'),
 (9,'Tamar',2,6,15000,'2022-08-30'),
 (10,'Lior',3,NULL,17000,'2021-02-14'),
 (11,'Gal',3,10,12000,'2024-05-05');`,
  },
  shop: {
    title: "חנות: לקוחות, מוצרים והזמנות",
    setup: `
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT, signup_date TEXT);
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price REAL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, status TEXT);
CREATE TABLE order_items (order_id INTEGER, product_id INTEGER, quantity INTEGER);
INSERT INTO customers VALUES
 (1,'Ron','Tel Aviv','2024-01-05'),(2,'Michal','Haifa','2024-02-11'),(3,'Eli','Jerusalem','2024-03-20'),
 (4,'Hila','Tel Aviv','2024-04-02'),(5,'Ben','Beer Sheva','2024-05-17');
INSERT INTO products VALUES
 (1,'Laptop','Electronics',4500),(2,'Mouse','Electronics',120),(3,'Desk','Furniture',900),
 (4,'Chair','Furniture',650),(5,'Notebook','Office',15),(6,'Monitor','Electronics',1200),(7,'Stapler','Office',30);
INSERT INTO orders VALUES
 (1,1,'2025-01-10','completed'),(2,1,'2025-02-03','completed'),(3,2,'2025-01-22','completed'),
 (4,3,'2025-02-14','cancelled'),(5,3,'2025-03-01','completed'),(6,4,'2025-03-05','completed'),
 (7,1,'2025-03-18','cancelled'),(8,2,'2025-03-25','completed');
INSERT INTO order_items VALUES
 (1,1,1),(1,2,2),(2,5,10),(3,3,1),(3,4,2),(4,6,1),(5,2,1),(5,5,4),(6,1,1),(6,6,1),(7,4,1),(8,2,3),(8,5,5);`,
  },
  app: {
    title: "אפליקציה: משתמשים, כניסות ותשלומים",
    setup: `
CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT, country TEXT, created_at TEXT);
CREATE TABLE logins (user_id INTEGER, login_date TEXT);
CREATE TABLE payments (id INTEGER PRIMARY KEY, user_id INTEGER, amount REAL, paid_at TEXT);
INSERT INTO users VALUES
 (1,'a@mail.com','IL','2025-01-01'),(2,'b@mail.com','US','2025-01-02'),(3,'a@mail.com','IL','2025-01-03'),
 (4,'c@mail.com','IL','2025-01-03'),(5,'d@mail.com','DE','2025-01-04'),(6,'b@mail.com','US','2025-01-05');
INSERT INTO logins VALUES
 (1,'2025-01-01'),(1,'2025-01-02'),(1,'2025-01-03'),(1,'2025-01-05'),
 (2,'2025-01-02'),(2,'2025-01-04'),
 (3,'2025-01-03'),(3,'2025-01-04'),(3,'2025-01-05'),(3,'2025-01-06'),
 (4,'2025-01-03'),
 (5,'2025-01-04'),(5,'2025-01-05');
INSERT INTO payments VALUES
 (1,1,49.9,'2025-01-02'),(2,1,49.9,'2025-02-02'),(3,2,99,'2025-01-04'),(4,4,19.9,'2025-01-03'),(5,4,29.9,'2025-01-20');`,
  },
};

// [dataset, question, reference solution, ordered?]
const Q = [
  ["company", "הצג את השם והשכר של כל העובדים שמרוויחים יותר מ-20,000, ממוינים לפי שכר מהגבוה לנמוך.",
   "SELECT name, salary FROM employees WHERE salary > 20000 ORDER BY salary DESC;", true],
  ["company", "הצג לכל מחלקה את השם שלה ואת מספר העובדים בה, **כולל מחלקות בלי עובדים** (עם 0).",
   "SELECT d.name, COUNT(e.id) FROM departments d LEFT JOIN employees e ON e.department_id = d.id GROUP BY d.id, d.name;"],
  ["company", "הצג את שם המחלקה ואת השכר הממוצע בה, רק למחלקות שבהן השכר הממוצע גבוה מ-18,000.",
   "SELECT d.name, AVG(e.salary) FROM employees e JOIN departments d ON d.id = e.department_id GROUP BY d.id, d.name HAVING AVG(e.salary) > 18000;"],
  ["company", "מצא את **השכר השני בגובהו** בחברה (שכר שונה מהגבוה ביותר). אם אין כזה, החזר NULL. התוצאה היא עמודה אחת ושורה אחת.",
   "SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);"],
  ["company", "הצג את השמות של העובדים שמרוויחים **יותר מהמנהל הישיר שלהם**.",
   "SELECT e.name FROM employees e JOIN employees m ON m.id = e.manager_id WHERE e.salary > m.salary;"],
  ["company", "לכל מחלקה, הצג את שם המחלקה, שם העובד והשכר של העובד/ים עם השכר הגבוה ביותר בה. אם יש תיקו, הצג את כולם.",
   "SELECT d.name, e.name, e.salary FROM employees e JOIN departments d ON d.id = e.department_id WHERE e.salary = (SELECT MAX(salary) FROM employees x WHERE x.department_id = e.department_id);"],
  ["company", "לכל מחלקה, הצג את העובדים שהשכר שלהם הוא אחד מ-**2 השכרים השונים הגבוהים** במחלקה: שם מחלקה, שם עובד, שכר. (רמז: Window Functions)",
   "SELECT dept, name, salary FROM (SELECT d.name AS dept, e.name, e.salary, DENSE_RANK() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS r FROM employees e JOIN departments d ON d.id = e.department_id) WHERE r <= 2;"],
  ["company", "הצג את השמות של המנהלים שיש להם **לפחות 2 כפופים ישירים**, ואת מספר הכפופים.",
   "SELECT m.name, COUNT(*) FROM employees e JOIN employees m ON m.id = e.manager_id GROUP BY m.id, m.name HAVING COUNT(*) >= 2;"],
  ["company", "הצג לכל עובד את השם, השכר ואת הדירוג שלו לפי שכר (1 = הגבוה ביותר). שכרים שווים מקבלים אותו דירוג **בלי דילוג** על מספרים. מיין לפי הדירוג ואחר כך לפי שם.",
   "SELECT name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk FROM employees ORDER BY rnk, name;", true],
  ["company", "הצג לכל עובד את השם שלו ואת ההפרש בין השכר שלו לשכר הממוצע במחלקה שלו (שכר פחות ממוצע).",
   "SELECT name, salary - AVG(salary) OVER (PARTITION BY department_id) FROM employees;"],
  ["company", "כמה עובדים גויסו בכל שנה? הצג שנה ומספר עובדים, ממוין לפי שנה.",
   "SELECT strftime('%Y', hire_date) AS y, COUNT(*) FROM employees GROUP BY y ORDER BY y;", true],
  ["company", "הצג את שם המחלקה שסך השכר הכולל בה הוא הגבוה ביותר.",
   "SELECT d.name FROM employees e JOIN departments d ON d.id = e.department_id GROUP BY d.id, d.name ORDER BY SUM(e.salary) DESC LIMIT 1;"],
  ["shop", "הצג את השמות של הלקוחות שמעולם לא ביצעו הזמנה.",
   "SELECT name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);"],
  ["shop", "הצג לכל הזמנה את המספר שלה ואת הסכום הכולל שלה (כמות × מחיר).",
   "SELECT oi.order_id, SUM(oi.quantity * p.price) FROM order_items oi JOIN products p ON p.id = oi.product_id GROUP BY oi.order_id;"],
  ["shop", "הצג את סך ההכנסות בכל קטגוריה, רק מהזמנות בסטטוס `completed`, ממוין מההכנסה הגבוהה לנמוכה.",
   "SELECT p.category, SUM(oi.quantity * p.price) AS revenue FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE o.status = 'completed' GROUP BY p.category ORDER BY revenue DESC;", true],
  ["shop", "הצג את 3 המוצרים שנמכרו בכמות הגדולה ביותר (בכל ההזמנות): שם מוצר וכמות כוללת, ממוין מהגדול לקטן.",
   "SELECT p.name, SUM(oi.quantity) AS q FROM order_items oi JOIN products p ON p.id = oi.product_id GROUP BY p.id, p.name ORDER BY q DESC LIMIT 3;", true],
  ["shop", "הצג את השם ואת מספר ההזמנות של כל לקוח שביצע יותר מהזמנה אחת (בכל סטטוס).",
   "SELECT c.name, COUNT(*) FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name HAVING COUNT(*) > 1;"],
  ["shop", "הצג לכל לקוח שהזמין את השם שלו ואת התאריך של ההזמנה **הראשונה** שלו.",
   "SELECT c.name, MIN(o.order_date) FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name;"],
  ["shop", "הצג את השמות של המוצרים שמעולם לא הופיעו באף הזמנה.",
   "SELECT name FROM products WHERE id NOT IN (SELECT product_id FROM order_items);"],
  ["shop", "הצג את ההכנסה בכל חודש (בפורמט `YYYY-MM`) מהזמנות בסטטוס `completed`, ממוין לפי חודש.",
   "SELECT strftime('%Y-%m', o.order_date) AS m, SUM(oi.quantity * p.price) FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE o.status = 'completed' GROUP BY m ORDER BY m;", true],
  ["shop", "מי הלקוח שהוציא הכי הרבה כסף בהזמנות בסטטוס `completed`? הצג שם וסכום.",
   "SELECT c.name, SUM(oi.quantity * p.price) AS total FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE o.status = 'completed' GROUP BY c.id, c.name ORDER BY total DESC LIMIT 1;"],
  ["shop", "מה אחוז ההזמנות שבוטלו (`cancelled`) מכלל ההזמנות? החזר מספר אחד מעוגל ל-2 ספרות אחרי הנקודה (למשל 12.5).",
   "SELECT ROUND(100.0 * SUM(status = 'cancelled') / COUNT(*), 2) FROM orders;"],
  ["shop", "הצג לכל תאריך שבו הייתה הזמנה בסטטוס `completed` את ההכנסה באותו יום ואת **הסכום המצטבר** (running total) עד אותו יום, ממוין לפי תאריך.",
   "SELECT d, rev, SUM(rev) OVER (ORDER BY d) FROM (SELECT o.order_date AS d, SUM(oi.quantity * p.price) AS rev FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE o.status = 'completed' GROUP BY o.order_date) ORDER BY d;", true],
  ["shop", "הצג את השמות של הלקוחות שקנו גם מוצר מקטגוריית `Electronics` וגם מוצר מקטגוריית `Office` (בכל סטטוס).",
   "SELECT c.name FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id GROUP BY c.id, c.name HAVING SUM(p.category = 'Electronics') > 0 AND SUM(p.category = 'Office') > 0;"],
  ["app", "מצא את כל כתובות המייל שמופיעות אצל יותר ממשתמש אחד.",
   "SELECT email FROM users GROUP BY email HAVING COUNT(*) > 1;"],
  ["app", "מצא את ה-id של המשתמשים שהתחברו **לפחות 3 ימים רצופים**.",
   "SELECT DISTINCT a.user_id FROM logins a JOIN logins b ON b.user_id = a.user_id AND b.login_date = date(a.login_date, '+1 day') JOIN logins c ON c.user_id = a.user_id AND c.login_date = date(a.login_date, '+2 day');"],
  ["app", "הצג לכל תאריך את מספר המשתמשים השונים שהתחברו בו (DAU), ממוין לפי תאריך.",
   "SELECT login_date, COUNT(DISTINCT user_id) FROM logins GROUP BY login_date ORDER BY login_date;", true],
  ["app", "הצג לכל משתמש את ה-id שלו ואת תאריך הכניסה האחרונה שלו. משתמש שמעולם לא התחבר מופיע עם NULL.",
   "SELECT u.id, MAX(l.login_date) FROM users u LEFT JOIN logins l ON l.user_id = u.id GROUP BY u.id;"],
  ["app", "הצג לכל מדינה את מספר התשלומים ואת הסכום הממוצע לתשלום, מעוגל ל-2 ספרות. הצג רק מדינות שיש בהן תשלומים.",
   "SELECT u.country, COUNT(*), ROUND(AVG(p.amount), 2) FROM payments p JOIN users u ON u.id = p.user_id GROUP BY u.country;"],
  ["app", "מצא את ה-id של המשתמשים שהתחברו לפחות פעמיים אבל **מעולם לא שילמו**.",
   "SELECT l.user_id FROM logins l WHERE l.user_id NOT IN (SELECT user_id FROM payments) GROUP BY l.user_id HAVING COUNT(*) >= 2;"],
];

export const sqlQuestions = Q.map(([dataset, q, solution, ordered], i) => ({ id: i + 1, dataset, q, solution, ordered: !!ordered }));

/** Table previews for a dataset (column names + rows), computed once with the engine. */
export function tablesOf(dataset) {
  return [...DATASETS[dataset].setup.matchAll(/CREATE TABLE (\w+)/g)].map((m) => m[1]);
}
