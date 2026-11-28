# Gym Management Platform

Multi-tenant gym operations and fitness platform for Indian gyms. Owners run members, trainers, memberships, payments, and attendance. Trainers and members use web and Android for workouts, nutrition, and progress.

V1 is frozen in [docs/product/v1-scope.md](docs/product/v1-scope.md). Local setup is in [docs/dev/local-setup.md](docs/dev/local-setup.md).

## Workspace

| Path | Package | Role |
| --- | --- | --- |
| `apps/web` | `@gym/web` | Next.js web app |
| `apps/api` | `@gym/api` | NestJS modular monolith |
| `apps/mobile` | `@gym/mobile` | Expo Android app |
| `packages/types` | `@gym/types` | Shared domain types |
| `packages/api-contracts` | `@gym/api-contracts` | API version and DTOs |
| `packages/tsconfig` | `@gym/tsconfig` | Shared TypeScript config |

Package manager is **pnpm**. Task runner is **Turborepo**.

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
pnpm services:up
pnpm db:migrate
pnpm dev:api    # http://localhost:3001/health  and  /ready
pnpm dev:web    # http://localhost:3000
pnpm dev:mobile # Expo
```

## Status

| Item | Value |
| --- | --- |
| Linear project | [Gym Management Platform – V1](https://linear.app/aravindpc/project/gym-management-platform-v1-3b18ce3b0a69) |
| Current tickets | ARA-66–ARA-68 done in-repo; ARA-69 identity schema next |
| Live Linear issues | ARA-66–ARA-125 (ignore ARA-5–ARA-64 duplicates) |
| Target | 1 February 2027 |

## Stack

- Web: Next.js
- Android: Expo (React Native)
- API: NestJS
- Database: PostgreSQL + Prisma
- Redis for cache / queues
- Payments: Razorpay (member → gym)
- Push: Firebase Cloud Messaging
- Currency: INR, stored as integer paise
