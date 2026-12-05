# DevOps, Cloud, Git ו-Linux | ☁️ | Docker, Kubernetes, CI/CD, AWS, Git — "nice to have" שהופך ליתרון גדול
@ type=theory tracks=all level=easy

### מה ההבדל בין Container ל-Virtual Machine?
**VM** — מריצה מערכת הפעלה שלמה מעל hypervisor; בידוד חזק, כבדה (GBs, דקות לעלייה). **Container** — חולק את ה-kernel של המארח ומבודד ע"י namespaces ו-cgroups; קל (MBs), עולה בשניות, ניידות "עובד אצלי = עובד בכל מקום". פחות בידוד מ-VM.

### מה זה Dockerfile? מה ההבדל בין Image ל-Container?
@ follow: איך היית מקטין image של Docker?
**Image** — תבנית read-only בשכבות (layers). **Container** — מופע רץ של image. **Dockerfile** — מתכון לבניית image.
```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```
טיפים: להעתיק קבצי תלויות **לפני** הקוד (cache של שכבות), base image קטן (slim/alpine/distroless), **multi-stage build**, `.dockerignore`, לא להריץ כ-root, לא לשים סודות ב-image.

### מה זה Docker Compose?
הגדרת כמה containers שעובדים יחד (app + Postgres + Redis) בקובץ YAML אחד והרמה עם `docker compose up`. מצוין לפיתוח מקומי ולמבחני בית — מראיינים מאוד אוהבים לראות `docker compose up` שפשוט עובד.

### מה זה Kubernetes ומה הרכיבים העיקריים?
@ level=medium
פלטפורמה לניהול containers בקנה מידה: scheduling, scaling, self-healing, rolling updates.
- **Pod** — יחידה קטנה ביותר, container אחד או יותר.
- **Deployment** — מנהל replicas ו-rollouts.
- **Service** — כתובת יציבה ו-load balancing ל-pods.
- **Ingress** — ניתוב HTTP מבחוץ.
- **ConfigMap / Secret** — הגדרות וסודות.
- **HPA** — autoscaling לפי CPU/metrics.
- **Liveness / Readiness probes** — בדיקות בריאות.

### מה זה CI/CD?
**CI (Continuous Integration)** — כל push מריץ build, lint ו-tests אוטומטית (GitHub Actions, GitLab CI, Jenkins). **CD (Continuous Delivery/Deployment)** — פריסה אוטומטית לסביבות (staging → production). אסטרטגיות פריסה: **rolling**, **blue-green**, **canary**. מטרה: שינויים קטנים, תכופים ובטוחים, עם rollback מהיר.

### מה ההבדל בין git merge ל-git rebase?
@ level=medium
@ follow: מתי אסור לעשות rebase?
**merge** — יוצר merge commit ושומר את ההיסטוריה כפי שהייתה. **rebase** — "משתיל" את ה-commits שלך מעל הבסיס החדש → היסטוריה לינארית ונקייה, אבל **משכתב hashes**. כלל זהב: **לא לעשות rebase לענף משותף שאחרים עובדים עליו** (רק לענף פרטי לפני PR). `squash merge` — כל ה-PR נכנס כ-commit אחד.

### איך פותרים merge conflict? ומה זה git workflow טוב בצוות?
@ level=easy
Git מסמן את הקטעים המתנגשים (`<<<<<<<`, `=======`, `>>>>>>>`); עורכים ידנית, מריצים טסטים, `git add` ו-commit/continue. Workflow נפוץ: ענף לכל פיצ'ר, **PR עם code review**, CI ירוק, merge ל-main. **Trunk-based** עם ענפים קצרים ו-feature flags פופולרי בסטארטאפים. Commits קטנים עם הודעות ברורות.

### מה ההבדל בין git reset, git revert ו-git checkout/restore?
@ level=medium
`git revert <commit>` — יוצר commit חדש שמבטל — **בטוח לענפים משותפים**. `git reset` — מזיז את ה-HEAD אחורה (`--soft` שומר שינויים ב-staging, `--mixed` ב-working dir, `--hard` מוחק) — משכתב היסטוריה. `git restore` — מחזיר קבצים למצב קודם. `git reflog` מציל כמעט כל טעות.

### אילו שירותי AWS בסיסיים כדאי להכיר?
@ level=easy
**EC2** (שרתים), **S3** (אחסון אובייקטים), **RDS** (DB מנוהל), **Lambda** (serverless), **ECS/EKS** (containers), **SQS/SNS** (תורים/pub-sub), **CloudWatch** (ניטור), **IAM** (הרשאות — עקרון least privilege), **VPC** (רשת), **CloudFront** (CDN), **Bedrock** (מודלי AI מנוהלים). המקבילות ב-GCP/Azure דומות. בישראל AWS הכי נפוץ, GCP ו-Azure גם קיימים (למשל פרויקט נימבוס).

### מה זה Serverless? יתרונות וחסרונות.
@ level=medium
קוד שרץ כפונקציות לפי אירוע (Lambda, Cloud Functions, Vercel) בלי ניהול שרתים; משלמים לפי שימוש וסקייל אוטומטי. חסרונות: **cold starts**, מגבלות זמן ריצה וזיכרון, קשה לדבג מקומית, vendor lock-in, חיבורי DB רבים (צריך pooler), יקר בעומס קבוע.

### פקודות Linux שכדאי להכיר לדיבוג שרת?
@ level=easy
`ls, cd, cat, less, tail -f` (לוגים), `grep` (חיפוש), `ps aux` / `top` / `htop` (תהליכים), `kill`, `df -h` / `du -sh` (דיסק), `free -h` (זיכרון), `netstat`/`ss -tulpn` (פורטים), `curl` (בדיקת API), `chmod/chown` (הרשאות), `ssh`, `env`, `|` pipes, `journalctl`, `lsof`.

### מה זה Infrastructure as Code?
@ level=medium
הגדרת תשתית בקוד (Terraform, Pulumi, CloudFormation, CDK) במקום קליקים בקונסולה: version control, code review, שחזור סביבות, פחות טעויות. Terraform: `plan` לראות שינויים לפני `apply`, state file שמנוהל במרכז.

### מה זה Environment variables ואיך מנהלים סודות?
@ level=easy
הגדרות שמשתנות בין סביבות (DB URL, API keys) נשמרות ב-env vars ולא בקוד. **סודות לעולם לא ב-git** (גם לא ב-history — אם דלף, מחליפים מפתח מיד). בפרודקשן: Secrets Manager / Vault / Kubernetes Secrets / GitHub Secrets. מקומית: `.env` שנמצא ב-`.gitignore` + `.env.example` עם שמות בלבד.
