FROM node:20-alpine AS base
ENV NEXT_TELEMETRY_DISABLED 1
WORKDIR /app

FROM base AS builder
WORKDIR /app
COPY . ./
RUN npm install
WORKDIR /app/app

ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ARG NEXT_PUBLIC_GOOGLE_ID
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_IS_DEMO
ARG NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
ARG NEXT_PUBLIC_LANDING_PAGE_SERVICE_CUSTOM_DOMAIN_DNS
ARG SERVER_API_KEY

ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL} \
    NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY} \
    NEXT_PUBLIC_GOOGLE_ID=${NEXT_PUBLIC_GOOGLE_ID} \
    NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL} \
    NEXT_PUBLIC_IS_DEMO=${NEXT_PUBLIC_IS_DEMO} \
    NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=${NEXT_PUBLIC_GOOGLE_MAPS_API_KEY} \
    NEXT_PUBLIC_LANDING_PAGE_SERVICE_CUSTOM_DOMAIN_DNS=${NEXT_PUBLIC_LANDING_PAGE_SERVICE_CUSTOM_DOMAIN_DNS} \
    SERVER_API_KEY=${SERVER_API_KEY}

RUN NODE_OPTIONS="--max-old-space-size=5120" npm run build

FROM base AS runner
WORKDIR /app/app

RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont

ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser
RUN npm init -y && npm install puppeteer@23.5.0

ENV NODE_ENV production
RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs
# Set the correct permission for prerender cache
RUN mkdir .next \
    && chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/app/.next/standalone .
COPY --from=builder --chown=nextjs:nodejs /app/app/public ./app/public
COPY --from=builder --chown=nextjs:nodejs /app/app/.next/static ./app/.next/static

USER nextjs

ENV PORT 3000

EXPOSE ${PORT}

# set hostname to localhost
ENV HOSTNAME "0.0.0.0"

# server.js is created by next build from the standalone output
# https://nextjs.org/docs/pages/api-reference/next-config-js/output
CMD ["node", "./app/server.js"]