# Stage 1: Build React frontend
FROM node:24-bookworm-slim AS frontend-builder

WORKDIR /app/frontend

COPY frontend/package*.json ./

RUN npm ci

COPY frontend/ ./

ARG VITE_CLERK_PUBLISHABLE_KEY

ENV VITE_API_URL=/api

RUN test -n "$VITE_CLERK_PUBLISHABLE_KEY" && npm run build


# Stage 2: Prepare backend
FROM node:24-bookworm-slim

WORKDIR /app/backend

COPY backend/package*.json ./

RUN npm ci --omit=dev

COPY backend/ ./

# Copy compiled React frontend
COPY --from=frontend-builder /app/frontend/dist ./public

ENV NODE_ENV=production

ENV PORT=3001

USER node

EXPOSE 3001

CMD ["node", "server.js"]

