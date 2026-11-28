# `@gym/api`

NestJS modular monolith for the Gym Management Platform.

```bash
pnpm --filter @gym/api dev
```

Health: http://localhost:3001/health  
Ready (Postgres + Redis): http://localhost:3001/ready

Start local services first: `pnpm services:up && pnpm db:migrate`

```
src/
├── common/           shared decorators, guards, filters, interceptors, utils
├── config/           env and app config
├── database/         Prisma + Redis
├── modules/          domain bounded contexts
├── jobs/             scheduled work
├── integrations/     Razorpay, Firebase, …
├── health/
├── app.module.ts     composition root
└── main.ts
prisma/
├── schema.prisma
├── migrations/
└── seed.ts
```

Domain modules are registered and empty until their Linear tickets implement them. Do not add routes here unless the ticket asks for them.

See [docs/dev/local-setup.md](../../docs/dev/local-setup.md).
