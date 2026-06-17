# Tastes from Home — RecipeBook

**ספר מתכונים משפחתי** שמתחיל מפרויקט בגרות ב-WPF/WCF ומתפתח למערכת Full-Stack מודרנית עם Docker — ובהמשך DevOps (Kubernetes, Helm).

---

## מבנה הפרויקט

```
RecipeBook-ClientServer/
├── Bagrut-APP/              ← בגרות י"ב — WPF + WCF + SQL Server
├── Web-RecipeBook-EN/       ← Full-Stack Web — פיתוח, Docker, DevOps
└── README.md                ← הקובץ הזה
```

---

## חלק א׳ — פרויקט הבגרות (Bagrut-APP)

### רקע

פרויקט הגמר נבנה ב**כיתה י״ב**, מגמת **מדעי המחשב 11 יחידות**, במסגרת מקצוע **תכנות ותכנון מערכות**.

**שם המערכת:** Tastes from Home — ספר מתכונים משפחתי דיגיטלי.

### מה בניתי

מערכת **Client–Server** לניהול ושיתוף מתכונים:

| רכיב | טכנולוגיה | תפקיד |
|------|-----------|--------|
| לקוח משתמש | WPF | צפייה, הוספה ועריכת מתכונים, צ׳אט, מועדפים |
| לקוח מנהל | WPF | ניהול מרכיבים, יחידות מידה והודעות |
| שרת | WCF | שירותי API לכל הישויות |
| בסיס נתונים | SQL Server | טבלאות, קשרים, אילוצים |
| שכבת מודל | C# Classes | ישויות: מתכונים, משתמשים, תיקיות, דירוגים… |

### תכנון מערכות

- ניתוח דרישות ויעדי הפרויקט
- תרשים **קשרי גומלין** (ER) — `Bagrut-APP/docs/`
- תרשים ארכיטקטורה Client–Server–DB
- מסכי WPF לפי אפיון

> הדוח המלא, מסכי המערכת, בדיקות ותיעוד — **בספר הפרויקט** שהוגש לבגרות.

### הרצה (WPF)

```text
Bagrut-APP/ServerRecipeEstiGenauere/.../*.sln   → הפעלת השרת
Bagrut-APP/ClientRecipeEstiGenauer/.../*.sln    → הפעלת הלקוח
```

נדרש **Visual Studio** + **SQL Server**.

---

## חלק ב׳ — Full-Stack Web (Web-RecipeBook-EN)

המשך טבעי של פרויקט הבגרות — **אותה רעיון מוצר**, טכנולוגיות מודרניות לדפדפן.

### מה חדש לעומת הבגרות

| נושא | בגרות (WPF) | Web (היום) |
|------|-------------|------------|
| ממשק | WPF Desktop | React + Vite |
| שרת | WCF | Node.js + Express |
| DB | SQL Server | SQLite |
| משתמשים | יחיד | **קבוצות / ספרי מתכונים** (משפחה, חברות…) |
| שפה | עברית | **עברית או אנגלית** לפי קבוצה |
| פריסה | מקומי | **Docker Compose** |

### הרצה מהירה

**מקומית:**
```bash
cd Web-RecipeBook-EN/BACKEND && npm install && npm start
cd Web-RecipeBook-EN/FRONT  && npm install && npm run dev
```
→ http://localhost:5173

**Docker:**
```bash
cd Web-RecipeBook-EN
docker compose up --build
```

**דמו:** `rena@russell.com` / `123456` → Russell Family

פרטים נוספים: [Web-RecipeBook-EN/README.md](Web-RecipeBook-EN/README.md)

---

## חלק ג׳ — DevOps (בדרך — ללמוד ולבנות לבד)

כבר קיים:
- [x] `Dockerfile` ל-Backend ול-Frontend
- [x] `docker-compose.yml`
- [x] Volumes ל-DB ולתמונות
- [x] Healthcheck ל-Backend

### מסלול מומלץ ללמידה (בסדר הזה)

#### שלב 1 — יסודות (1–2 שבועות)
1. **GitHub Actions** — CI: `npm test` + `docker build` על כל push
2. **`.env` + secrets** — לא להעלות סיסמאות ל-Git
3. **Multi-stage builds** — כבר ב-Frontend Dockerfile; לבדוק שאת מבינה למה

#### שלב 2 — Kubernetes בסיסי (2–3 שבועות)
צרי תיקייה: `Web-RecipeBook-EN/devops/k8s/`

| קובץ | מה ללמוד |
|------|----------|
| `namespace.yaml` | בידוד סביבה (`recipebook-dev`) |
| `configmap.yaml` | `PORT`, הגדרות לא-סודיות |
| `secret.yaml` | סיסמאות (base64 — לתרגול; בפרוד: Sealed Secrets / Vault) |
| `backend-deployment.yaml` | Pod, replicas, image, probes |
| `backend-service.yaml` | ClusterIP — גישה פנימית ל-API |
| `frontend-deployment.yaml` | nginx + React |
| `frontend-service.yaml` | NodePort או LoadBalancer |
| `pvc-db.yaml` | PersistentVolumeClaim ל-SQLite |
| `pvc-pictures.yaml` | PVC לתמונות מתכונים |
| `ingress.yaml` | ניתוב `recipebook.local` → frontend + `/api` → backend |

**פקודות לתרגול:**
```bash
kubectl apply -f devops/k8s/
kubectl get pods,svc,ingress
kubectl logs deployment/recipebook-backend
minikube service recipebook-frontend   # או kind / k3d
```

#### שלב 3 — Helm (2 שבועות)
צרי: `Web-RecipeBook-EN/devops/helm/recipebook/`

```
recipebook/
├── Chart.yaml
├── values.yaml          # ברירת מחדל
├── values-dev.yaml
├── values-prod.yaml
└── templates/
    ├── deployment-backend.yaml
    ├── deployment-frontend.yaml
    ├── service.yaml
    ├── ingress.yaml
    ├── pvc.yaml
    └── _helpers.tpl
```

**למה Helm?** אותם manifests, אבל עם פרמטרים (`replicaCount`, `image.tag`, `ingress.host`) — קל לפרוס dev/staging/prod.

```bash
helm install recipebook ./devops/helm/recipebook -f values-dev.yaml
helm upgrade recipebook ./devops/helm/recipebook --set image.tag=v2
helm uninstall recipebook
```

#### שלב 4 — מתקדם (אופציונלי)
- **Argo CD** או **Flux** — GitOps (Git = מקור אמת, K8s מתעדכן אוטומטית)
- **Prometheus + Grafana** — מטריקות (בקשות, זמן תגובה)
- **Loki** — איסוף לוגים
- **PostgreSQL** במקום SQLite — לפרודקשן אמיתי עם StatefulSet
- **Ingress + TLS** — cert-manager + Let's Encrypt
- **Horizontal Pod Autoscaler** — scale לפי CPU

### טיפים לפורטפוליו

כשאת מוכנה, הוסיפי ל-README:
```markdown
## DevOps
- Docker Compose לפיתוח מקומי
- Kubernetes manifests ב-devops/k8s/
- Helm chart ב-devops/helm/recipebook/
- CI: GitHub Actions → build & push image → deploy
```

זה נראה מצוין בראיון ובקורות חיים.

---

## מחברת

**אסתי גנאור** — מגמת מדעי המחשב, תכנות ותכנון מערכות.

| שלב | שנה | טכנולוגיה |
|-----|-----|-----------|
| בגרות | י״ב | WPF · WCF · SQL Server |
| המשך | — | React · Node.js · SQLite · Docker |
| הבא | — | Kubernetes · Helm · CI/CD |

---

## רישיון

פרויקט לימודי / אישי.
