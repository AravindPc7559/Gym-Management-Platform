# Local development

Node **22**, pnpm **10**, and Docker Desktop.

```bash
corepack enable
corepack prepare pnpm@10.23.0 --activate
```

## Install

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env
```

## Local services

Postgres 16 and Redis 7 run in Docker:

```bash
pnpm services:up
pnpm db:migrate
pnpm db:seed
```

| Service | URL |
| --- | --- |
| PostgreSQL | `localhost:5432` / database `gym` / user `postgres` / password `postgres` |
| Redis | `localhost:6379` |

Stop with `pnpm services:down`. Logs: `pnpm services:logs`.

## Run

| App | Command | URL |
| --- | --- | --- |
| API (NestJS) | `pnpm dev:api` | http://localhost:3001/health |
| Web (Next.js) | `pnpm dev:web` | http://localhost:3000 |
| Android (Expo) | `pnpm dev:mobile` | Expo Dev Tools; scan with Expo Go |

Readiness (Postgres + Redis): http://localhost:3001/ready

Auth (ARA-70) is under `/api/v1/auth`. Seed login:

- email `seed@gym.local`
- password `SeedPassw0rd!`

Access tokens last 15 minutes. Refresh tokens rotate and are stored hashed.

Gym-owned routes also need:

- `x-organisation-id` — organisation the caller is acting in
- `x-branch-id` — when the action is branch-scoped

`GET /api/v1/access/context` returns the resolved role and allowed branches. Seed user is owner of `iron-temple` and trainer at `peak-fit`.

All apps:

```bash
pnpm dev
```

## Checks

```bash
pnpm typecheck
pnpm lint
pnpm build
pnpm --filter @gym/api test
```

## Layout

```
apps/web              Next.js (owners, admins, trainers, members)
apps/api              NestJS modular monolith
apps/mobile           Expo / React Native (Android first)
packages/types        Shared domain unions (roles, statuses)
packages/api-contracts  API version, prefix, DTOs
packages/tsconfig     Shared TypeScript presets
docker-compose.yml    Postgres + Redis
```

`apps/api` is a modular monolith: `src/modules/*` are bounded contexts, `src/common` is cross-cutting, Prisma lives in `apps/api/prisma`. Each domain module uses `constants/`, `types/`, `utils/`, `dto/`, `service/`, `repository/`, and `controller/` (plus `guards/` when needed). The Nest `*.module.ts` file stays at the module root.

Do not put React DOM components in `packages/` for reuse in Expo. Web and native UI stay separate.

## Ports

- Web: `3000`
- API: `3001`
- Expo: Metro default (`8081`)
- PostgreSQL: `5432`
- Redis: `6379`
