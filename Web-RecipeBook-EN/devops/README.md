# DevOps — RecipeBook Web

קבצי פריסה ל-Kubernetes, Helm ו-CI/CD. מוכנים לתרגול — **את הפריסה בפועל תעשי לבד**.

## מבנה

```
devops/
├── k8s/                         # Manifests גולמיים + Kustomize
│   ├── namespace.yaml
│   ├── configmap-nginx.yaml
│   ├── pvc.yaml
│   ├── backend-deployment.yaml
│   ├── backend-service.yaml
│   ├── frontend-deployment.yaml
│   ├── frontend-service.yaml
│   ├── ingress.yaml
│   └── kustomization.yaml
└── helm/recipebook/             # Helm chart
    ├── Chart.yaml
    ├── values.yaml
    ├── values-dev.yaml
    └── templates/
```

בשורש הריפו: `.github/workflows/ci.yml` (בניית images) ו-`cd-helm.yml` (פריסה ידנית).

## Images (GHCR)

אחרי push ל-`main`, ה-CI בונה ודוחף:

| שירות | Image |
|--------|--------|
| Backend | `ghcr.io/estigenauer/recipebook-clientserver/backend:latest` |
| Frontend | `ghcr.io/estigenauer/recipebook-clientserver/frontend:latest` |

> ודאי שחבילות ה-GHCR **public** (או הוסיפי `imagePullSecrets` ב-K8s).

## אפשרות 1 — Kustomize (מינימום)

```bash
cd Web-RecipeBook-EN

# בניית images מקומית (minikube)
eval $(minikube docker-env)
docker build -f BACKEND/Dockerfile -t ghcr.io/estigenauer/recipebook-clientserver/backend:latest .
docker build -f FRONT/Dockerfile -t ghcr.io/estigenauer/recipebook-clientserver/frontend:latest .

# פריסה
kubectl apply -k devops/k8s/

# Ingress (nginx) — הוסיפי ל-hosts:
# 127.0.0.1  recipebook.local
kubectl get ingress -n recipebook
```

## אפשרות 2 — Helm (מומלץ לתרגול)

```bash
# התקנת chart
helm upgrade --install recipebook devops/helm/recipebook \
  --namespace recipebook --create-namespace \
  -f devops/helm/recipebook/values-dev.yaml

# עדכון tag אחרי CI
helm upgrade recipebook devops/helm/recipebook \
  --set image.backend.tag=latest \
  --set image.frontend.tag=latest
```

## Docker מקומי (לפני K8s)

```bash
cd Web-RecipeBook-EN
docker compose up --build
# Frontend: http://localhost:5173
```

## מה ללמוד / לשנות בעצמך

1. **Secrets** — סיסמאות DB, tokens (עדיין לא נדרש — SQLite מקומי)
2. **Health checks** — `/api/recipes` מחזיר 400 בלי headers (מכוון)
3. **Ingress + TLS** — cert-manager, host אמיתי
4. **CD** — ב-`.github/workflows/cd-helm.yml` יש dry-run; בטלי הערה על `KUBECONFIG` כשיש cluster
5. **HPA, probes, resources** — כוונוני production

## קישור ל-Dockerfiles

- `BACKEND/Dockerfile` — Node.js + SQLite
- `FRONT/Dockerfile` — React build + nginx (proxy ל-backend)
- `docker-compose.yml` — volumes ל-`DB/` ו-`pictures/`

ב-K8s אותם volumes ממופים ל-PVC (`recipebook-db`, `recipebook-pictures`).
