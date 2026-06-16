# Tastes from Home — Recipe Book Web App

**This is the main app** — multiple recipe books (groups), Hebrew or English per book.

## Run locally
```bash
cd Web-RecipeBook-EN/BACKEND && npm start    # port 3001
cd Web-RecipeBook-EN/FRONT && npm run dev  # port 5173
```

Open **http://localhost:5173**

## Docker

From `Web-RecipeBook-EN/`:

```bash
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3001 |

Stop: `docker compose down`

**Files:**
- `BACKEND/Dockerfile` — Node.js API + SQLite
- `FRONT/Dockerfile` — React build + nginx
- `docker-compose.yml` — runs both services

**Persisted volumes:** `DB/` (database) and `BACKEND/pictures/` (recipe images) are mounted so data survives container restarts.

## Flow

1. **Sign in** → e.g. `rena@russell.com` / `123456`
2. **Choose a recipe book** — Russell Family, משפחת גנאור, or join/create another
3. Each book has its own recipes, folders, ingredients, units, and language
4. **Switch book** anytime from the sidebar (“Switch Book” / “החלף ספר”)

## Demo accounts

| Email | Password | Notes |
|-------|----------|-------|
| `genauer1997@gmail.com` | `123456` | משפחת גנאור (Hebrew) |
| `rena@russell.com` | `123456` | Russell Family (owner) |
| `shaindy@russell.com` | `123456` | Russell Family |
| `devora@russell.com` | `123456` | Russell Family |
| `pessy@russell.com` | `123456` | Russell Family |
| `naomi@russell.com` | `123456` | Russell Family |
| `rina@russell.com` | `123456` | Russell Family |
| `shira@russell.com` | `123456` | Russell Family |
| `ahuva@russell.com` | `123456` | Russell Family |

**Join Russell Family:** name `Russell Family` / password `russell2024`

## Project layout

```
Web-RecipeBook-EN/
├── BACKEND/
│   └── Dockerfile
├── FRONT/
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
└── DB/
```
