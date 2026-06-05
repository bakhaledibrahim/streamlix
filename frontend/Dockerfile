FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_EXTRA_CA_CERTS=/usr/local/share/ca-certificates/forcepoint-ca.crt

COPY certs/forcepoint-ca.crt /usr/local/share/ca-certificates/forcepoint-ca.crt
RUN cat /usr/local/share/ca-certificates/forcepoint-ca.crt >> /etc/ssl/certs/ca-certificates.crt

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY public ./public
COPY .next/standalone ./
COPY .next/static ./.next/static

USER nextjs
EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
