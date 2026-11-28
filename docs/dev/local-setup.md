# Local development

Node **22** and pnpm **10**. Enable pnpm with Corepack if needed:

```bash
corepack enable
corepack prepare pnpm@10.23.0 --activate
```

## Install

```bash
pnpm install
```

## Environment

Templates live at the repo root and in each app. Copy them before running services that need overrides. Defaults work for local API/web without a `.env` file.

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env
```

`DATABASE_URL` and `REDIS_URL` are placeholders until ARA-68.

## Run

| App | Command | URL |
| --- | --- | --- |
| API (NestJS) | `pnpm dev:api` | http://localhost:3001/health |
| Web (Next.js) | `pnpm dev:web` | http://localhost:3000 |
| Android (Expo) | `pnpm dev:mobile` | Expo Dev Tools; scan with Expo Go |

All three:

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
```

`apps/api` is a modular monolith: `src/modules/*` are bounded contexts, `src/common` is cross-cutting, Prisma lives in `apps/api/prisma`.

Do not put React DOM components in `packages/` for reuse in Expo. Web and native UI stay separate.

## Ports

- Web: `3000`
- API: `3001`
- Expo: Metro default (`8081`)
