# syntax=docker/dockerfile:1
FROM node:24-alpine AS base
WORKDIR /app
RUN apk add --no-cache gcompat

FROM base AS deps
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --include=dev --include=optional --no-audit --no-fund

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_SERVER_URL
ENV NEXT_PUBLIC_SERVER_URL=$NEXT_PUBLIC_SERVER_URL \
    NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    NEXT_BUILD_CPUS=2 \
    RAYON_NUM_THREADS=2 \
    NODE_OPTIONS=--max-old-space-size=2048
# A URL publica faz parte dos metadados estaticos do Next.js.
RUN node -e 'const u = new URL(process.env.NEXT_PUBLIC_SERVER_URL); if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error("NEXT_PUBLIC_SERVER_URL precisa ser uma URL HTTP(S)"); if (u.username || u.password || u.pathname !== "/" || u.search || u.hash) throw new Error("Informe somente a origem publica")'
# Credenciais ficticias, usadas apenas para inicializar a configuracao no build.
# As rotas dependentes do Payload sao dinamicas e nao devem consultar o banco aqui.
RUN DATABASE_URL=postgresql://build:build@127.0.0.1:1/build PAYLOAD_SECRET=build-only-placeholder-never-use-in-production npm run build

FROM base AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    NODE_OPTIONS=--max-old-space-size=1024 \
    PORTFOLIO_DOCKER_RUNTIME=1 \
    PORTFOLIO_RUN_MIGRATIONS=1 \
    PORTFOLIO_SEED_ON_START=0
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs \
    && mkdir -p /app/media /app/.next/cache \
    && chown -R nextjs:nodejs /app
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=10s --start-period=120s --retries=3 CMD node -e 'fetch("http://127.0.0.1:3000/api/health").then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))'
CMD ["node", "server.js"]
