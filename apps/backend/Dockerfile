# Production image for the Medusa backend. Build from the repo root:
#   docker build -f apps/backend/Dockerfile .

FROM node:24-bookworm-slim AS base
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN corepack install
COPY apps/backend/package.json apps/backend/

FROM base AS build
RUN pnpm install --frozen-lockfile --filter @dtc/backend
COPY apps/backend apps/backend
RUN pnpm --filter @dtc/backend run build

FROM base AS deps
RUN pnpm install --frozen-lockfile --prod --filter @dtc/backend

FROM node:24-bookworm-slim
ENV NODE_ENV=production PORT=9000
WORKDIR /repo
COPY --from=deps /repo/node_modules node_modules
COPY --from=deps /repo/apps/backend/node_modules apps/backend/node_modules
COPY --from=build /repo/apps/backend/.medusa/server apps/backend/.medusa/server
# The build finds its packages in apps/backend/node_modules, one level up.
WORKDIR /repo/apps/backend/.medusa/server
EXPOSE 9000
# Run node directly so it receives SIGTERM and can finish work before stopping.
CMD ["node", "/repo/apps/backend/node_modules/@medusajs/cli/cli.js", "start"]
