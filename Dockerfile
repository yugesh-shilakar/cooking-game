# syntax=docker/dockerfile:1

# ---- build stage ----
FROM node:22-alpine AS build
WORKDIR /app

# Install workspace deps from the lockfile (manifests only first, for layer caching)
COPY package.json package-lock.json tsconfig.base.json ./
COPY server/package.json ./server/package.json
COPY packages/shared/package.json ./packages/shared/package.json
COPY packages/game-logic/package.json ./packages/game-logic/package.json
COPY apps/mobile/package.json ./apps/mobile/package.json
RUN npm ci

# Copy source (node_modules/dist are excluded via .dockerignore) and build in dependency order
COPY packages ./packages
COPY server ./server
RUN npm run build -w @rsc/shared \
 && npm run build -w @rsc/game-logic \
 && npm run build -w @rsc/server

# ---- runtime stage ----
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/package.json ./package.json
COPY --from=build /app/package-lock.json ./package-lock.json
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages ./packages
COPY --from=build /app/server ./server

EXPOSE 2567
CMD ["node", "server/dist/index.js"]
