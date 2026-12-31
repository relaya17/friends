# FRIENDS
## Master Architecture & Engineering Specification
**גרסה:** 1.0.0  
**סטטוס:** מפרט יסוד מאושר לתכנון  
**סוג פרויקט:** Global Children's Entertainment Platform  
**קהל יעד:** תינוקות ופעוטות מגיל לידה עד 3  
**ארכיטקטורה:** TypeScript Monorepo  
**ניהול:** CLI + Automation Engine  
**מודל עסקי:** Subscription

---

# 1. חזון המוצר

Friends היא פלטפורמת בידור, מוזיקה ותוכן אינטראקטיבי לתינוקות ולפעוטות בגילאי 0–3.

הפלטפורמה תספק חוויה בטוחה, נגישה, איכותית ורב־לשונית, ותאפשר להורים לנהל את התוכן, הפרופילים והמנויים.

### סוגי תוכן

- שירי ילדים ותינוקות.
- מוזיקה מרגיעה ומוזיקת שינה.
- סרטוני אנימציה.
- סדרות קצרות.
- סיפורים מוזיקליים.
- משחקים אינטראקטיביים מותאמי גיל.
- כלי נגינה ופעילויות מוזיקליות.
- תכנים חינוכיים והתפתחותיים.

### עקרונות מוצר

1. חוויית שימוש פשוטה מאוד.
2. ממשק המותאם לגיל הרך.
3. בקרת הורים מלאה.
4. ללא פרסומות לילדים.
5. ללא צ'אט פתוח לילדים.
6. ללא רכישות עצמאיות של ילדים.
7. תוכן מאושר בלבד.
8. התאמת תוכן לקבוצת הגיל.
9. נגישות ושפות בינלאומיות.
10. פרטיות ילדים כברירת מחדל.

---

# 2. החלטות מוצריות מחייבות

| נושא | החלטה |
|---|---|
| שם | Friends |
| קהל יעד | גיל 0–3 |
| Web | כן |
| Android | כן |
| iOS | כן |
| Desktop | כן |
| CLI | כן |
| Admin | אפליקציה נפרדת |
| Parents | אזור הורים ייעודי |
| Backend | כן |
| API Gateway | כן |
| Database | מרכזי |
| מודל עסקי | מנויים |
| AI | סוכנים מבוקרים |
| שפות | תשתית גלובלית |
| Monorepo | כן |
| TypeScript | בכל שכבות הקוד הרלוונטיות |
| any | אסור |
| הפעלת המערכת | פקודה אחת |
| בדיקות | אוטומטיות ומקיפות |

---

# 3. ארכיטקטורה כללית

Friends תיבנה כ־Monorepo עם Modular Monolith בשלב הראשון.

המערכת תתוכנן עם גבולות ברורים בין מודולים, כך שניתן יהיה להפריד שירותים בעתיד ללא כתיבה מחדש של הליבה.

### שכבות המערכת

1. Presentation Layer
2. API Gateway
3. Application Layer
4. Domain Layer
5. Infrastructure Layer
6. Data Layer
7. Automation Layer
8. AI Orchestration Layer

### עקרונות

- Separation of Concerns.
- Single Responsibility.
- Dependency Inversion.
- Explicit Contracts.
- Domain Boundaries.
- No Circular Dependencies.
- No Duplicate Business Logic.
- No Uncontrolled Cross-Module Access.

---

# 4. מבנה Monorepo

```text
friends/
│
├── apps/
│   ├── web/
│   ├── mobile/
│   ├── desktop/
│   ├── parents/
│   ├── admin/
│   ├── server/
│   └── cli/
│
├── packages/
│   ├── core/
│   ├── contracts/
│   ├── config/
│   ├── gateway/
│   ├── identity/
│   ├── auth/
│   ├── permissions/
│   ├── database/
│   ├── security/
│   ├── payments/
│   ├── subscriptions/
│   ├── billing/
│   ├── content/
│   ├── music/
│   ├── video/
│   ├── streaming/
│   ├── games/
│   ├── parental-controls/
│   ├── ai-agents/
│   ├── ai-orchestrator/
│   ├── automation/
│   ├── localization/
│   ├── notifications/
│   ├── analytics/
│   ├── observability/
│   └── testing/
│
├── scripts/
│   ├── bootstrap/
│   ├── development/
│   ├── quality/
│   ├── testing/
│   ├── security/
│   ├── dependencies/
│   ├── database/
│   ├── automation/
│   └── release/
│
├── infrastructure/
│   ├── docker/
│   ├── environments/
│   ├── ci/
│   └── deployment/
│
├── policies/
│   ├── security/
│   ├── privacy/
│   ├── children/
│   ├── ai/
│   ├── content/
│   └── payments/
│
├── docs/
│   ├── architecture/
│   ├── api/
│   ├── security/
│   ├── operations/
│   └── decisions/
│
├── tests/
│   ├── architecture/
│   ├── integration/
│   ├── e2e/
│   ├── security/
│   └── performance/
│
├── .github/
│   └── workflows/
│
├── package.json
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── tsconfig.base.json
├── .npmrc
├── .gitignore
├── .env.example
└── README.md
```

כל אפליקציה וחבילה תהיה בעלת אחריות מוגדרת, חוזי שימוש וגבולות תלות.

---

# 5. טכנולוגיות

הטכנולוגיות הבאות הן בחירת יעד ארכיטקטונית. מספרי הגרסאות המדויקים יאושרו בשלב Bootstrap לאחר בדיקת תאימות רשמית.

| שכבה | טכנולוגיה מוצעת |
|---|---|
| Language | TypeScript |
| Runtime | Node.js LTS |
| Package Manager | pnpm |
| Web | React |
| UI | MUI |
| Mobile | React Native + Expo |
| Desktop | Tauri |
| Backend | Node.js + Express |
| API | REST + OpenAPI |
| Validation | Zod |
| Database | PostgreSQL |
| ORM | Prisma |
| Cache | Redis |
| Background Jobs | BullMQ |
| Media Storage | S3-compatible Object Storage |
| CDN | Cloudflare או ספק מקביל |
| Testing | Vitest |
| E2E Web | Playwright |
| Mobile E2E | Maestro |
| Security | SAST, DAST, Dependency Scanning |
| Containers | Docker |
| CI/CD | GitHub Actions |

בחירת הספקים הסופיים תיעשה לפי אבטחה, עלות, זמינות, תאימות גלובלית ויכולת שחזור.

---

# 6. Version Governance

יציבות גרסאות היא דרישת יסוד.

### כללים מחייבים

1. Node.js בגרסת LTS נתמכת.
2. pnpm בגרסה מדויקת.
3. TypeScript בגרסה אחידה.
4. Lockfile יחיד בשורש.
5. גרסאות מדויקות לתלויות.
6. ללא שימוש לא מבוקר ב־latest.
7. ללא ערבוב מנהלי חבילות.
8. ללא התקנת תלויות ידנית מחוץ למדיניות.
9. בדיקת תאימות בין כל החבילות.
10. עדכונים באמצעות תהליך מבוקר.

### קובצי בקרה

- `.nvmrc`
- `package.json`
- `pnpm-workspace.yaml`
- `pnpm-lock.yaml`
- `.npmrc`
- `tsconfig.base.json`

### תנאי התקנה

```powershell
pnpm install --frozen-lockfile
```

CI לא ייצור Lockfile חדש ולא ישנה אותו באופן אוטומטי.

עדכוני אבטחה וגרסאות יבוצעו באמצעות Pull Requests עם בדיקות מלאות.

---

# 7. TypeScript Standards

כל הקוד החדש יעמוד בסטנדרטים מחמירים.

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

### איסורים

- `any`.
- `@ts-ignore` ללא אישור חריג מתועד.
- שימוש ב־non-null assertion ללא הצדקה.
- Casting לא בטוח.
- חוזים לא מאומתים.
- העברת מידע לא מטופס בין שכבות.
- כפילות של טיפוסים וחוזי API.

כל נתון חיצוני יאומת בגבולות המערכת.

---

# 8. One Command Startup

כל שירותי הפיתוח יופעלו באמצעות פקודה אחת.

```powershell
pnpm dev
```

### מה יופעל?

1. PostgreSQL.
2. Redis.
3. Database Migrations ובדיקת מוכנות.
4. API Server.
5. API Gateway.
6. Web App.
7. Parents App.
8. Admin App.
9. Mobile Development Server.
10. Desktop Development Environment.
11. AI Orchestrator בסביבת Development.
12. Automation Engine.
13. Monitoring ו־Development Logs.

### כללי הפעלה

- בדיקת תלויות לפני הפעלה.
- בדיקת פורטים.
- בדיקת Environment Variables.
- הפעלה לפי סדר תלויות.
- Health Checks.
- הצגת כתובות השירותים.
- לוגים מרוכזים.
- זיהוי נפילות.
- טיפול בכיבוי מסודר.
- עצירה באמצעות Ctrl+C.

שירות שלא ניתן להפעיל בגלל סביבת פיתוח חסרה יסומן במפורש כ־BLOCKED ולא יוצג כאילו הופעל.

סימולטורים ומכשירים פיזיים ידרשו סביבת SDK מתאימה.

### פקודות נוספות

```powershell
pnpm stop
pnpm restart
pnpm status
pnpm logs
pnpm verify
pnpm build
pnpm clean
```

`clean` לא ימחק נתונים או קובצי משתמש ללא אישור מפורש.

---

# 9. Friends CLI

ה־CLI יהיה מוצר עצמאי בתוך ה־Monorepo.

### פקודות מערכת

```powershell
friends init
friends start
friends stop
friends restart
friends status
friends doctor
friends help
```

### Gateway

```powershell
friends gateway start
friends gateway status
friends gateway test
```

### Applications

```powershell
friends web start
friends mobile start
friends desktop start
friends parents start
friends admin start
```

### Database

```powershell
friends db status
friends db migrate
friends db backup
friends db restore
```

### AI Agents

```powershell
friends agents list
friends agents status
friends agents audit
friends agents disable
```

### Security

```powershell
friends security scan
friends security audit
friends security report
```

### Quality

```powershell
friends test
friends verify
friends build
friends release verify
```

ה־CLI לא יעקוף הרשאות API או Database. כל פעולה תעבור אימות והרשאות.

---

# 10. API Gateway

ה־Gateway יהיה שער הכניסה המרכזי ל־API.

### אחריות

- Authentication.
- Authorization.
- Request Validation.
- Rate Limiting.
- Request Size Limits.
- CORS.
- Security Headers.
- Request IDs.
- API Versioning.
- Routing.
- Audit Events.
- Health Checks.

לא תתאפשר גישה ישירה ל־Database דרך ה־Gateway.

כל שירות פנימי יקבל ממשק מוגדר.

---

# 11. Identity & Authentication

### סוגי משתמשים

**Parent Account**
- הרשמה.
- התחברות.
- אימות אימייל.
- שחזור חשבון.
- MFA לפי מדיניות.
- ניהול מנוי.

**Child Profile**
- פרופיל המנוהל על ידי הורה.
- ללא חשבון התחברות עצמאי כברירת מחדל.
- מידע מינימלי.
- התאמת תוכן לפי גיל.
- הגדרות הורים.

**Admin Account**
- מערכת התחברות נפרדת.
- MFA חובה.
- הרשאות מוגבלות.
- Session Management.
- Audit Logging.

### אבטחה

- RBAC.
- ABAC לפי צורך.
- Least Privilege.
- Session Revocation.
- Secure Cookies.
- CSRF Protection.
- Password Hashing.
- Account Recovery Controls.

---

# 12. Parental Control

מערכת ההורים תכלול:

- יצירת פרופילים.
- ניהול פרטי הילד במינימום הנדרש.
- התאמת תוכן לפי גיל.
- הגבלת זמן צפייה.
- ניהול מנויים.
- צפייה בהיסטוריית שימוש בהתאם למדיניות הפרטיות.
- ניהול הסכמות.
- מחיקת פרופילים.
- הגדרות שפה.
- בקרת תכנים.

לא ייאספו נתונים רגישים על ילדים לצורכי פרסום או פרופיילינג מסחרי.

---

# 13. Content Management System

מערכת CMS לניהול כלל התכנים.

### סוגי תוכן

- Songs.
- Music.
- Videos.
- Animations.
- Stories.
- Games.
- Learning Activities.

### ניהול תוכן

- יצירה.
- עריכה.
- העלאה.
- תיוג.
- קטגוריות.
- קבוצות גיל.
- שפות.
- תרגומים.
- כתוביות.
- זכויות יוצרים.
- תהליכי אישור.
- תזמון פרסום.
- ארכוב.

כל תוכן יעבור בדיקת זכויות, התאמת גיל, איכות ובטיחות לפני פרסום.

---

# 14. Media & Streaming

### יכולות

- העלאת מדיה.
- עיבוד וידאו.
- יצירת גרסאות איכות שונות.
- Adaptive Streaming.
- CDN.
- ניהול תמונות.
- ניהול אודיו.
- כתוביות.
- בקרת גישה.
- הגבלת הורדות.
- צפייה אופליין באופן מבוקר.

יש לתכנן זכויות הפעלה והפצה לפי מדינות.

אין להסתמך על אחסון מקומי בלבד לתוכן מסחרי.

---

# 15. Games Engine

מנוע משחקים מותאם לגיל 0–3.

### עקרונות

- ממשק פשוט.
- פעילות קצרה.
- מטרות ברורות.
- אינטראקציה בטוחה.
- ללא רכישות בתוך המשחק.
- ללא תחרות אגרסיבית.
- ללא מנגנוני התמכרות.
- ללא פרסים המעודדים שימוש ממושך.

כל משחק יעבור בדיקות נגישות, בטיחות והתאמת גיל.

---

# 16. Subscription & Payments

### מודל עסקי

מנויים חודשיים ושנתיים.

### יכולות

- יצירת תוכניות מנוי.
- ניהול מחירים לפי אזור.
- חיובים חוזרים.
- ניהול חידושים.
- ביטולים.
- החזרים.
- חשבוניות.
- קבלות.
- ניהול כשלי חיוב.
- Webhooks.
- מניעת חיוב כפול.
- התאמות כספיות.

### אבטחת תשלומים

- ספק סליקה חיצוני.
- Tokenization.
- אימות חתימות Webhook.
- Idempotency.
- Audit Trail.
- Sandbox Testing.

לא נשמור פרטי כרטיס אשראי מלאים במערכת Friends.

פעולות כספיות רגישות לא יבוצעו על ידי סוכני AI באופן עצמאי.

---

# 17. Global Localization

המערכת תתוכנן לשוק גלובלי מהיום הראשון.

### דרישות

- Unicode.
- i18n.
- l10n.
- RTL.
- LTR.
- תמיכה בריבוי שפות.
- תרגום תוכן.
- כתוביות.
- פורמטים מקומיים.
- אזורי זמן.
- מטבעות.
- מחירים מקומיים.
- הגדרות מדינה.
- מדיניות פרטיות לפי אזור.

אין להכניס טקסטים קשיחים לממשקים.

כל הטקסטים יעברו דרך שכבת Localization.

---

# 18. AI Agents & Orchestration

### סוכנים מתוכננים

1. Content Agent.
2. Music Agent.
3. Video Agent.
4. Games Agent.
5. Localization Agent.
6. Quality Agent.
7. Security Agent.
8. Analytics Agent.

### AI Orchestrator

אחריות:

- רישום סוכנים.
- הקצאת משימות.
- ניהול הרשאות.
- תיעוד פעולות.
- בקרת עלויות.
- ניהול תורים.
- ניהול שגיאות.
- הגבלת שימוש.
- מניעת פעולות כפולות.

### מדיניות אישורים

הסוכנים רשאים להציע, לנתח, לייצר טיוטות ולבצע פעולות לא רגישות בהתאם להרשאות.

הפעולות הבאות מחייבות אישור מתאים:

- פרסום תוכן לילדים.
- שינוי מדיניות.
- שינוי הרשאות.
- מחיקת מידע.
- פעולות כספיות.
- שינוי הגדרות אבטחה.
- פריסה לייצור.

אין לסוכן גישה חופשית לנתוני ילדים.

תוכן שנוצר באמצעות AI יעבור בדיקות בטיחות, זכויות יוצרים ובקרת איכות לפני פרסום.

---

# 19. Automation Engine

חבילת אוטומציה מרכזית:

`packages/automation/`

### רכיבים

- Workflow Engine.
- Scheduler.
- Event Bus.
- Job Queue.
- Retry Policies.
- Dead Letter Queue.
- Idempotency.
- Dependency Monitor.
- Recovery Engine.
- Audit Engine.

### אוטומציות

- בדיקות לאחר שינוי קוד.
- בדיקת גרסאות.
- בדיקות אבטחה.
- גיבויים.
- ניטור שירותים.
- התראות.
- בדיקות שלמות מידע.
- תהליכי אישור תוכן.
- ניטור סוכני AI.

פעולות הרסניות ידרשו אישור ואפשרות התאוששות.

---

# 20. Database Architecture

PostgreSQL יהיה מסד הנתונים המרכזי.

### תחומי מידע

- Parents.
- Child Profiles.
- Authentication.
- Permissions.
- Subscriptions.
- Payments Metadata.
- Content.
- Media Metadata.
- Games.
- Localization.
- AI Tasks.
- Audit Events.

### כללים

- Migrations מבוקרות.
- Foreign Keys.
- Constraints.
- Transactions.
- Indexing.
- Backup.
- Restore.
- Data Retention.
- Data Integrity.
- Tenant Isolation.

Redis ישמש Cache, Sessions ו־Job Queue בהתאם לתכנון האבטחה.

---

# 21. Security Architecture

### עקרונות

- Security by Design.
- Zero Trust.
- Least Privilege.
- Defense in Depth.
- Secure Defaults.
- Data Minimization.

### מנגנוני הגנה

- Encryption in Transit.
- Encryption at Rest.
- Secrets Management.
- WAF.
- Rate Limiting.
- Input Validation.
- Output Encoding.
- CSRF Protection.
- XSS Protection.
- SSRF Protection.
- SQL Injection Protection.
- Dependency Scanning.
- SAST.
- DAST.
- Container Scanning.

### ניהול אירועים

- Incident Response Plan.
- Security Alerts.
- Incident Logs.
- Recovery Procedures.
- Security Review.

---

# 22. Friends Admin

אפליקציית Admin עצמאית ונפרדת מבחינה לוגית והרשאתית.

### מודולים

- Dashboard.
- Users Management.
- Parents Management.
- Content Management.
- Media Management.
- Games Management.
- Subscription Management.
- Payments Monitoring.
- AI Agents Management.
- Approval Center.
- Security Center.
- Audit Logs.
- System Health.
- Localization Management.
- Reports.

גישה לאדמין תהיה מוגבלת לעובדים ומנהלים מורשים.

---

# 23. Friends Control Center

מרכז שליטה לתפעול המערכת.

### תצוגה

- מצב כל האפליקציות.
- מצב API Gateway.
- מצב שרתים.
- מצב Database.
- מצב Redis.
- מצב Streaming.
- מצב AI Agents.
- תוצאות בדיקות.
- תוצאות אבטחה.
- מצב מנויים ותשלומים.
- היסטוריית פריסות.
- התראות מערכת.

המרכז יציג סטטוסים המבוססים על נתוני מערכת אמיתיים בלבד.

---

# 24. Friends Quality Engine

חבילת בדיקות מרכזית:

`packages/testing/`

### סוגי בדיקות

1. Unit Tests.
2. Integration Tests.
3. Contract Tests.
4. API Tests.
5. E2E Tests.
6. Security Tests.
7. Performance Tests.
8. Load Tests.
9. Accessibility Tests.
10. Visual Regression.
11. Mutation Tests.
12. Architecture Tests.
13. Dependency Tests.
14. License Compliance.
15. Database Integrity.
16. Backup Restore.
17. Mobile Tests.
18. Desktop Tests.

### Quality Gates

כל שינוי יעבור בדיקות בהתאם להיקף ההשפעה שלו.

לא תתאפשר פריסה לייצור אם קיימים כשלים קריטיים.

### פורמט דיווח

- VERIFIED.
- IMPLEMENTED BUT NOT VERIFIED.
- MISSING.
- BLOCKED.
- NOT VERIFIED.
- CONFLICTED.
- FAILED.

כל דיווח יציג ראיות ולא רק טענה שהבדיקה הצליחה.

---

# 25. CI/CD

### Pipeline

1. Checkout.
2. Environment Validation.
3. Frozen Install.
4. Dependency Integrity.
5. Formatting.
6. Lint.
7. Typecheck.
8. Architecture Validation.
9. Unit Tests.
10. Integration Tests.
11. Contract Tests.
12. Security Scanning.
13. Build.
14. E2E Tests.
15. Staging Deployment.
16. Smoke Tests.
17. Approval.
18. Production Deployment.

כל פריסה תכלול אפשרות Rollback.

אין פריסה אוטומטית לייצור בעקבות שינוי קוד לא מאושר.

---

# 26. Observability

המערכת תכלול:

- Centralized Logging.
- Metrics.
- Distributed Tracing.
- Health Checks.
- Error Tracking.
- Uptime Monitoring.
- Performance Monitoring.
- Alerting.

כל שירות יקבל מזהה Trace ו־Correlation ID לצורך חקירת תקלות.

לא ייכללו פרטים אישיים של ילדים בלוגים.

---

# 27. Policies & Legal

מסמכי מדיניות נדרשים:

1. Terms of Service.
2. Privacy Policy.
3. Child Safety Policy.
4. Parental Consent Policy.
5. Data Retention Policy.
6. AI Usage Policy.
7. Content Policy.
8. Copyright Policy.
9. Subscription Policy.
10. Refund Policy.
11. Cookie Policy.
12. Incident Response Policy.
13. Information Security Policy.
14. Accessibility Policy.

יש להתאים את המדיניות לדרישות המשפטיות של כל שוק, לרבות ישראל, GDPR באירופה ו־COPPA בארצות הברית ככל שהם חלים.

המסמכים יעברו בדיקה משפטית לפני הפעלה מסחרית.

---

# 28. Infrastructure & Deployment

המערכת תתמוך בסביבות נפרדות:

- Local Development.
- CI.
- Testing.
- Staging.
- Production.

### עקרונות

- Infrastructure as Code.
- Docker.
- Environment Isolation.
- Secrets Management.
- Automated Deployment.
- Backup.
- Disaster Recovery.
- Rollback.
- Health Monitoring.

בחירת ספקי ענן, CDN, Database Hosting ו־Payment Gateway תתבצע לפני שלב ההשקה.

---

# 29. Development Standards

כל מפתח או סוכן AI חייבים לפעול לפי הכללים הבאים:

1. אין שינוי ארכיטקטוני ללא תיעוד ואישור.
2. אין שימוש ב־any.
3. אין כפילות לוגיקה.
4. אין תלות מעגלית.
5. אין שינוי קובצי תצורה ללא בדיקת השפעה.
6. אין עדכון גרסאות בלתי מבוקר.
7. אין חשיפת Secrets.
8. אין גישה לא מורשית לנתוני משתמשים.
9. אין פריסה ללא Quality Gates.
10. אין מחיקה או שינוי הרסני ללא אישור.
11. אין טענה להשלמת עבודה ללא ראיות.
12. יש לשמור על שינויים קיימים שאינם חלק מהמשימה.

---

# 30. שלבי הקמה

## Phase 0: Foundation

- הקמת Monorepo.
- pnpm Workspaces.
- Version Governance.
- TypeScript Strict.
- Shared Config.
- CLI ראשוני.
- בדיקות בסיסיות.
- CI ראשוני.

## Phase 1: Core Infrastructure

- Database.
- API Server.
- API Gateway.
- Contracts.
- Authentication.
- Permissions.
- Observability.
- Automation Engine.

## Phase 2: User Platform

- Parents.
- Child Profiles.
- Admin.
- User Management.
- Parental Controls.

## Phase 3: Content Platform

- CMS.
- Music.
- Video.
- Streaming.
- Games.
- Localization.

## Phase 4: Commercial Platform

- Subscriptions.
- Payment Provider.
- Billing.
- Invoices.
- Webhooks.
- Refunds.

## Phase 5: AI Platform

- Agent Registry.
- AI Orchestrator.
- Content Generation.
- Approval Center.
- AI Safety.
- Cost Monitoring.

## Phase 6: Applications

- Web.
- Mobile.
- Desktop.
- Parents.
- Admin.
- CLI.

## Phase 7: Quality & Security

- E2E.
- Penetration Testing.
- Load Testing.
- Accessibility.
- Backup Restore.
- Privacy Verification.

## Phase 8: Production Readiness

- Staging.
- Production Infrastructure.
- Legal Review.
- Security Review.
- Operational Runbooks.
- Release Verification.

---

# 31. Definition of Done

רכיב ייחשב מושלם רק כאשר:

- הקוד נכתב.
- הקוד עומד בתקני TypeScript.
- אין `any`.
- הבדיקות הרלוונטיות עברו.
- חוזי API מאומתים.
- אבטחה נבדקה.
- תיעוד עודכן.
- אין תלות לא מאושרת.
- אינטגרציה נבדקה.
- קיימות ראיות להרצה.
- לא נוצרה פגיעה ברכיבים קיימים.

אין להכריז על Production Ready ללא אימות בסביבת Staging ותנאי השקה מלאים.

---

# 32. כללי מקור אמת

מסמך זה הוא Master Specification של Friends.

כללים:

1. זהו מסמך המקור היחיד לדרישות המוצר והארכיטקטורה.
2. מסמכים נוספים יהיו מסמכי פירוט בלבד.
3. שינוי בדרישה מחייב עדכון של מסמך זה או של נספח מאושר.
4. קוד לא ייחשב כמקור אמת במקום דרישה מתועדת.
5. סוכן AI אינו רשאי לשנות את דרישות הליבה עצמאית.
6. סתירות בין מסמכים מחייבות עצירה ובירור.
7. החלטות ארכיטקטוניות משמעותיות יתועדו ב־Architecture Decision Records.

---

# 33. תנאי תחילת הפיתוח

לפני כתיבת המערכת יש להשלים:

- בחירת ספק ענן.
- אימות גרסאות רשמיות ותאימות.
- בחירת ספק תשלומים.
- בחירת ספק AI.
- בחירת שירות אחסון וסטרימינג.
- בחירת שפות השקה.
- בחירת אסטרטגיית זהויות.
- הגדרת Design System.
- אישור מבנה התיקיות.
- הגדרת תהליכי בדיקה ופריסה.

**השלב הראשון בפיתוח יהיה Foundation בלבד.**

לא יוקמו שירותים עסקיים לפני שה־Monorepo, ניהול הגרסאות, הבדיקות, האוטומציה והפעלת כל סביבת הפיתוח בפקודה אחת הוכחו כתקינים.

---

# FRIENDS ENGINEERING PRINCIPLE

**One Monorepo. One Source of Truth. One Command. Strict TypeScript. Controlled Automation. Verified Releases. Child Safety by Design.**

Friends תיבנה כמערכת אחת, מתואמת, מאובטחת, רב־לשונית וניתנת להרחבה גלובלית.
