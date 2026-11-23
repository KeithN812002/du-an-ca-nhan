# Image FE (apps/web) cho production. Build context: thư mục fe/ (monorepo pnpm).
#   docker build -f apps/web/Dockerfile --build-arg FIS_SSO_URL=... fe/
# Biến FIS_* được Vite nhúng vào bundle lúc build, nên truyền qua build-arg.
FROM docker.io/library/node:20-alpine AS builder
WORKDIR /app
RUN corepack enable

ARG FIS_API_BASE_URL=/be
ARG FIS_APP_CODE
ARG FIS_PUBLIC_URL=/
ARG FIS_ENV_LABEL
ARG FIS_SSO_URL
ARG FIS_REALM
ARG FIS_CLIENT_ID
ARG FIS_REDIRECT_URL
ARG FIS_GIT_COMMIT
ENV FIS_API_BASE_URL=$FIS_API_BASE_URL \
    FIS_APP_CODE=$FIS_APP_CODE \
    FIS_PUBLIC_URL=$FIS_PUBLIC_URL \
    FIS_ENV_LABEL=$FIS_ENV_LABEL \
    FIS_SSO_URL=$FIS_SSO_URL \
    FIS_REALM=$FIS_REALM \
    FIS_CLIENT_ID=$FIS_CLIENT_ID \
    FIS_REDIRECT_URL=$FIS_REDIRECT_URL \
    FIS_GIT_COMMIT=$FIS_GIT_COMMIT

COPY . .
# --ignore-scripts: bỏ hook "prepare" (lefthook install cần git, không có trong image).
RUN pnpm install --frozen-lockfile --ignore-scripts && pnpm --filter ./apps/web build

FROM docker.io/library/nginx:1.27-alpine
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost/health || exit 1
