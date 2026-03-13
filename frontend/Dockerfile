# ─────────────────────────────────────────────
# Stage 1: Build mit Vite
# ─────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Nur package manifests für Layer-Caching
COPY package*.json ./
RUN npm ci

# Quellcode kopieren und bauen
COPY . .
RUN npm run build

# ─────────────────────────────────────────────
# Stage 2: Serve mit Nginx
# ─────────────────────────────────────────────
FROM nginx:alpine AS production

# Build-Output kopieren
COPY --from=builder /app/dist /usr/share/nginx/html

# Custom Nginx-Konfiguration (SPA + API-Proxy)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:80 || exit 1

CMD ["nginx", "-g", "daemon off;"]

