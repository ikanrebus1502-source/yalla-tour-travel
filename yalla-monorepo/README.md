# Yalla Tour & Travel — Monorepo (PRD v1.0)

Fondasi produksi **Next.js App Router + TypeScript + PostgreSQL (Prisma) + Turborepo** untuk Yalla Tour & Travel (Kota Cilegon, Banten — `PPIU PT.DPW : SK 912015012055`).

## Struktur Workspace
- `packages/db` — Schema 9 tabel inti PRD (`users`, `packages`, `departures`, `bookings`, `pilgrims`, `payments`, `documents`, `commissions`, `payouts`) + seed jadwal resmi 2026–2027.
- `packages/core` — Schema validasi Zod & aturan bisnis murni (kunci seat 48 jam, gating Visa, kalkulasi status booking & komisi agen).
- `apps/web` — Aplikasi Next.js App Router, middleware referral `?ref=` (cookie 30 hari), dan cron pelepas seat 48 jam.

## Cara Menjalankan Lokal
```bash
cd yalla-monorepo
cp .env.example .env
pnpm install
pnpm db:generate
pnpm db:push
pnpm db:seed
pnpm dev
```
