# Build from the repository root:
#   docker build -f apps/api/Dockerfile -t gym-api .

FROM node:22-alpine AS builder
WORKDIR /repo
RUN corepack enable && corepack prepare pnpm@10.23.0 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/api/package.json apps/api/package.json
COPY packages/types/package.json packages/types/package.json
COPY packages/api-contracts/package.json packages/api-contracts/package.json
COPY packages/tsconfig/package.json packages/tsconfig/package.json

RUN pnpm install --frozen-lockfile

COPY packages ./packages
COPY apps/api ./apps/api

RUN pnpm --filter @gym/types build \
  && pnpm --filter @gym/api-contracts build \
  && pnpm --filter @gym/api exec prisma generate \
  && pnpm --filter @gym/api build

FROM node:22-alpine AS runner
WORKDIR /repo
ENV NODE_ENV=production
RUN corepack enable && corepack prepare pnpm@10.23.0 --activate

COPY --from=builder /repo /repo
WORKDIR /repo/apps/api

EXPOSE 3001
CMD ["node", "dist/main.js"]
