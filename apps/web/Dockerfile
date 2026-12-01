# Stage 1: Builder
FROM node:22-alpine AS builder

RUN apk add --no-cache libc6-compat
RUN corepack enable && corepack prepare pnpm@10.5.2 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml turbo.json ./
COPY packages ./packages/
COPY apps/web/package.json ./apps/web/

ENV CI=true
RUN pnpm install --frozen-lockfile --filter @viratec/web...

COPY apps/web ./apps/web
ARG VITE_API_BASE_URL=http://localhost:3000/api/v1
ARG VITE_APP_TITLE="VIRaTeC — KNU Community"
ARG VITE_GOOGLE_CLIENT_ID
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_APP_TITLE=$VITE_APP_TITLE \
    VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID
RUN pnpm --filter @viratec/contracts build \
    && pnpm --filter @viratec/utils build \
    && pnpm --filter @viratec/web build

# Stage 2: Production Nginx (unprivileged non-root)
FROM nginxinc/nginx-unprivileged:1.27-alpine AS production

USER root
RUN apk add --no-cache curl && rm -rf /usr/share/nginx/html/*
USER nginx

COPY --from=builder /app/apps/web/dist /usr/share/nginx/html
ENV CSP_CONNECT_SRC=""
COPY apps/web/docker/default.conf.template apps/web/docker/security-headers.inc.template /etc/nginx/templates/

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8080/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
