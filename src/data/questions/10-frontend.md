# Frontend ו-React | ⚛️ | לתפקידי Fullstack — React, דפדפן, ביצועים, CSS
@ type=theory tracks=fullstack level=easy

### מה זה Virtual DOM ו-Reconciliation ב-React?
@ level=medium
React שומר ייצוג קל של ה-UI בזיכרון. בכל שינוי state הוא מרנדר עץ חדש, משווה (**diffing**) לישן, ומחיל על ה-DOM האמיתי רק את ההבדלים — כי מניפולציות DOM יקרות. **keys** ברשימות עוזרים ל-React לזהות איזה פריט זז/נמחק; שימוש ב-index כ-key גורם לבאגים כשסדר משתנה.

### הסבר את useState, useEffect, useMemo, useCallback ו-useRef.
@ level=medium
@ follow: מה זה dependency array ומה קורה אם שוכחים תלות?
- `useState` — state מקומי; עדכון גורם ל-re-render.
- `useEffect` — תופעות לוואי אחרי render (fetch, subscriptions); מחזיר פונקציית cleanup; רץ מחדש כשה-dependencies משתנים.
- `useMemo` — שומר ערך מחושב יקר.
- `useCallback` — שומר reference יציב לפונקציה (חשוב כשמעבירים ל-child עם `React.memo`).
- `useRef` — ערך שמחזיק לאורך renders בלי לגרום ל-render; גישה ל-DOM element.
שכחת תלות → **stale closure** (קוראים ערך ישן).

### מה ההבדל בין Props ל-State?
**Props** — מועברים מההורה, read-only מבחינת הילד. **State** — מנוהל בתוך הקומפוננטה ומשתנה לאורך זמן. "Lifting state up" — מעבירים state להורה המשותף כשכמה קומפוננטות צריכות אותו. ל-state גלובלי: Context, Zustand, Redux Toolkit; ל-server state: TanStack Query.

### מה זה SSR, CSR, SSG ו-ISR?
@ level=medium
- **CSR** — הדפדפן מוריד JS ובונה את הדף (SPA). פשוט, אבל טעינה ראשונה איטית ו-SEO חלש.
- **SSR** — השרת מרנדר HTML לכל בקשה ואז **hydration**. טוב ל-SEO ולתוכן דינמי.
- **SSG** — HTML נבנה מראש ב-build. מהיר מאוד, לתוכן סטטי.
- **ISR** — SSG שמתרענן ברקע כל X זמן.
Next.js תומך בכולם + React Server Components (רינדור בשרת בלי לשלוח JS ללקוח).

### איך היית משפר ביצועים של אפליקציית React איטית?
@ level=medium
למדוד קודם (React DevTools Profiler, Lighthouse). ואז: למנוע re-renders מיותרים (`React.memo`, `useMemo`, פיצול state, state קרוב למקום השימוש), **virtualization** לרשימות ארוכות, **code splitting** (`lazy` + `Suspense`), אופטימיזציה של תמונות, debounce לקלט, caching של בקשות (TanStack Query), הקטנת bundle.

### מה זה Core Web Vitals?
@ level=medium
מדדי חוויית משתמש של Google: **LCP** (Largest Contentful Paint — מהירות טעינת התוכן הראשי, < 2.5s), **INP** (Interaction to Next Paint — תגובתיות, < 200ms), **CLS** (Cumulative Layout Shift — יציבות ויזואלית, < 0.1). משפיעים על SEO.

### מה ההבדל בין Flexbox ל-Grid?
**Flexbox** — פריסה **חד-ממדית** (שורה או עמודה), מצוין ליישור ופיזור פריטים. **Grid** — **דו-ממדית** (שורות ועמודות), מצוין ל-layout של דף שלם. לעיתים קרובות משתמשים בשניהם יחד.

### מה זה Box Model ב-CSS?
כל אלמנט = content + padding + border + margin. `box-sizing: border-box` גורם ל-width לכלול padding ו-border (הרבה יותר אינטואיטיבי). margin collapse — margins אנכיים של אלמנטים סמוכים מתמזגים.

### מה ההבדל בין Controlled ל-Uncontrolled components?
@ level=medium
**Controlled** — ערך ה-input נשמר ב-state ומתעדכן ב-`onChange` (שליטה מלאה, ולידציה מיידית). **Uncontrolled** — ה-DOM מחזיק את הערך וקוראים אותו עם ref (פשוט, פחות re-renders; React Hook Form עובד כך).

### מה זה Accessibility (a11y) ומה הדברים הבסיסיים?
HTML סמנטי (`button`, `nav`, `label`), `alt` לתמונות, ניווט מקלדת ו-focus נראה, ניגודיות צבעים, ARIA רק כשאין חלופה סמנטית. בישראל יש גם חובה חוקית לנגישות אתרים (תקן 5568).

### איך עובד Event bubbling ו-Event delegation?
@ level=medium
אירוע DOM עובר שלב capturing (מלמעלה למטה) ואז **bubbling** (מהאלמנט למעלה). **Delegation** — שמים listener אחד על הורה ומזהים את המקור דרך `event.target` — חסכוני לרשימות גדולות ועובד גם לאלמנטים שנוספים דינמית. `stopPropagation` עוצר bubbling.

### מה זה Custom Hook ומתי ליצור אחד?
@ level=medium
פונקציה שמתחילה ב-`use` ומשתמשת ב-hooks אחרים כדי לשתף **לוגיקה** (לא UI) בין קומפוננטות: `useFetch`, `useDebounce`, `useLocalStorage`, `useAuth`. משפר קריאות ובדיקות.
