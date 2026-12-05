// 8-week preparation plan. Items are checkable and progress is saved locally.
export const plan = [
  {
    week: "שבוע 1",
    title: "בסיס ותשתית",
    items: [
      { id: "w1-cv", text: "קורות חיים בעמוד אחד באנגלית: פרויקטים עם תוצאות מדידות, טכנולוגיות, קישור ל-GitHub/LinkedIn (בדוק עם כלי AI → ביקורת קו\"ח)" },
      { id: "w1-li", text: "פרופיל LinkedIn מעודכן: כותרת ממוקדת (Junior Backend / AI Engineer), About, פרויקטים, Open to work" },
      { id: "w1-gh", text: "GitHub: README מסודר לפרויקט הדגל + צילומי מסך/דמו + הוראות הרצה" },
      { id: "w1-pitch", text: "לכתוב ולתרגל בקול את ה'ספר על עצמך' (60-90 שניות)" },
      { id: "w1-cs", text: "לעבור על קטגוריית יסודות מדעי המחשב במאגר ולסמן יודע/לחזור" },
      { id: "w1-code", text: "5 תרגילי קוד קלים (Hash map, Two pointers, Stack)" },
    ],
  },
  {
    week: "שבוע 2",
    title: "Web, HTTP ו-SQL",
    items: [
      { id: "w2-web", text: "קטגוריית HTTP/REST — כולל קודי סטטוס, idempotency, CORS, auth" },
      { id: "w2-db", text: "קטגוריית DB: אינדקסים, JOINs, טרנזקציות, ACID, N+1" },
      { id: "w2-sql", text: "לתרגל 15 שאילתות SQL (JOIN, GROUP BY, HAVING, window functions) — למשל ב-SQLBolt / LeetCode Database" },
      { id: "w2-code", text: "5 תרגילי קוד (Sliding window, Binary search, Sorting)" },
      { id: "w2-mock", text: "סימולציית ראיון ראשונה (מצב 'סינון טכני')" },
    ],
  },
  {
    week: "שבוע 3",
    title: "שפה מרכזית + OOP",
    items: [
      { id: "w3-lang", text: "קטגוריית השפה שלך (Python / JS-TS / Java-C#-Go) — לעבור על הכל" },
      { id: "w3-oop", text: "OOP, SOLID ו-Design Patterns — להכין דוגמה מפרויקט לכל עיקרון" },
      { id: "w3-code", text: "6 תרגילי קוד (BFS/DFS, Trees, Heap)" },
      { id: "w3-star", text: "לכתוב 6-8 סיפורי STAR (אתגר, קונפליקט, כישלון, יוזמה, למידה, צוות, דדליין)" },
    ],
  },
  {
    week: "שבוע 4",
    title: "ארכיטקטורת Backend",
    items: [
      { id: "w4-be", text: "קטגוריית ארכיטקטורת Backend: caching, queues, microservices, JWT/OAuth, resilience" },
      { id: "w4-docker", text: "לדקרן את פרויקט הדגל + docker compose עם DB" },
      { id: "w4-sec", text: "קטגוריית אבטחה ובדיקות (OWASP, סוגי טסטים, code review)" },
      { id: "w4-code", text: "5 תרגילי קוד (Intervals, DP בסיסי)" },
      { id: "w4-mock", text: "2 סימולציות ראיון מלאות + ראיון AI דינמי" },
    ],
  },
  {
    week: "שבוע 5",
    title: "System Design + AI",
    items: [
      { id: "w5-sd", text: "קטגוריית System Design — לתרגל 4 שאלות בקול עם ציור (Excalidraw)" },
      { id: "w5-ai", text: "קטגוריית AI/LLM/RAG (חובה למסלול AI, מומלץ לכולם)" },
      { id: "w5-proj", text: "לבנות/לשדרג פרויקט AI קטן: RAG או agent עם tools, כולל eval בסיסי" },
      { id: "w5-code", text: "5 תרגילי קוד (Graph, Topological sort, Design problems)" },
    ],
  },
  {
    week: "שבוע 6",
    title: "מבחן בית + DevOps",
    items: [
      { id: "w6-ha", text: "לבצע מבחן בית לדוגמה ב-4 שעות (REST API + DB + Docker + טסטים + README) ולקבל עליו Review מה-AI" },
      { id: "w6-devops", text: "קטגוריית DevOps/Cloud/Git" },
      { id: "w6-ci", text: "להוסיף GitHub Actions (lint + tests) לפרויקט הדגל" },
      { id: "w6-apply", text: "להתחיל להגיש מועמדות: 10-15 משרות בשבוע + פניות אישיות בלינקדאין" },
    ],
  },
  {
    week: "שבוע 7",
    title: "סימולציות אינטנסיביות",
    items: [
      { id: "w7-mocks", text: "3 סימולציות מלאות במסלול שלך (כולל HR, טכני, התנהגותי)" },
      { id: "w7-review", text: "לחזור על כל השאלות המסומנות 'לחזור'" },
      { id: "w7-ai-int", text: "ראיון AI דינמי ברמת קושי 'קשה'" },
      { id: "w7-peer", text: "ראיון דמה עם חבר / Pramp / interviewing.io" },
    ],
  },
  {
    week: "שבוע 8+",
    title: "ראיונות אמיתיים ושיפור מתמיד",
    items: [
      { id: "w8-research", text: "לכל ראיון: 30 דק' מחקר על החברה + 3 שאלות למראיין" },
      { id: "w8-log", text: "אחרי כל ראיון: לרשום שאלות ולקחים (ולהוסיף לתרגול)" },
      { id: "w8-salary", text: "לבדוק טווחי שכר ולהתכונן למשא ומתן (קטגוריית HR)" },
      { id: "w8-daily", text: "שגרה יומית: 1-2 תרגילי קוד + 10 כרטיסיות + הגשות" },
    ],
  },
];

export const allPlanIds = plan.flatMap((w) => w.items.map((i) => i.id));
