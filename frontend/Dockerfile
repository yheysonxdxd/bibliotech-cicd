# syntax=docker/dockerfile:1
# Frontend BiblioTech · Dockerfile multi-stage
# Etapa 1 (build): compila Angular en modo producción con Node 22
FROM node:22-alpine AS build
WORKDIR /app
# Primero package*.json: la capa de node_modules se reutiliza mientras no cambien las dependencias
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npx ng build --configuration production

# Etapa 2 (runtime): Nginx sirve los archivos estáticos y hace de proxy de /api
FROM nginx:1.27-alpine
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html
# PORT: puerto de escucha (Render lo asigna). BACKEND_URL: a dónde se reenvía /api.
ENV PORT=80 \
    BACKEND_URL=http://backend:8080
EXPOSE 80
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT}/salud || exit 1
