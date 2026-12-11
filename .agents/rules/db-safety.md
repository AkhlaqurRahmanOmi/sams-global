---
trigger: glob
globs: "migrations/**, src/payload.config.ts, docker-compose.yml, .env*"
description: "Database and secrets safety (constitution §6) when touching migrations, the Payload config, Docker or env files."
---

# Database and secrets safety (constitution §6)

- Allowed: `pnpm payload migrate:create <name>` to generate a migration file.
- Never run `payload migrate`, `migrate:fresh`, `migrate:reset`, `migrate:down`, `migrate:refresh`, `psql`, or any raw SQL against a database. A human applies migrations.
- Never set `push: true` in the Postgres adapter.
- Never read or print `.env`. Use `.env.example` for variable names.
