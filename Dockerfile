# Image de production KasAaf (Next.js autonome + SQLite natif Node).
FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG NEXT_PUBLIC_SITE_URL=https://www.kasaaf.fr
ARG NEXT_PUBLIC_PILOT_PHASE=true
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_PILOT_PHASE=$NEXT_PUBLIC_PILOT_PHASE NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NODE_NO_WARNINGS=1 PORT=3000 HOSTNAME=0.0.0.0 KASAAF_DB_PATH=/data/kasaaf.sqlite NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app/.next/standalone ./
RUN mkdir -p /data && chown node:node /data
USER node
VOLUME ["/data"]
EXPOSE 3000
CMD ["node", "server.js"]
