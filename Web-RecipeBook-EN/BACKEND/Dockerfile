# RecipeBook API — Node.js + SQLite (better-sqlite3)
FROM node:20-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY BACKEND/package.json BACKEND/package-lock.json ./
RUN npm ci --omit=dev

COPY BACKEND/ ./
COPY DB/ /DB/

RUN mkdir -p pictures

ENV NODE_ENV=production
ENV PORT=3001

EXPOSE 3001

CMD ["node", "server.js"]
