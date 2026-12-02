# Production image: build the static export (next.config.js sets output: "export")
# and serve it with nginx, so no Next.js server runs in production.
# Development with hot reload uses Dockerfile.dev and docker-compose.dev.yml.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 80
