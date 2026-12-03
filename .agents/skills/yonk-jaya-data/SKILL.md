---
name: yonk-jaya-data
description: Use when analyzing or modifying YONK JAYA workshop stock, sales, wages, cash, dashboards or PostgreSQL queries. Provides metric definitions and guards against mixing synthetic history with live operations.
---

# YONK JAYA data context

Read `docs/DATA.md` and `prisma/schema.prisma` from the repository root before changing data behavior. Use `docs/audit/data-validation.json` to check historical reference totals. Never infer a trained AI model or production adoption from a UI prototype.

## Core rules

- PostgreSQL, Prisma, integer IDR amounts; UI dates use Asia/Jakarta.
- Live analysis includes PAID sales using paidAt, immutable SaleLine cost, and proportional discount allocation. Count DISTINCT sale IDs after line/category filtering.
- Historical DS data includes all statuses by default to reproduce 7,770 notes, 57,174 units, revenue 4,637,507,712 and gross profit 1,227,867,712.
- Historical join excludes 3,638 orphan details. Its 205 negative reconstructed stocks are data-quality findings, not legal live stock balances.
- Cash inflow minus outflow is net cash flow, not net profit. Gross profit excludes mechanic wages and operating expense.
- Daily wage = max(sum wages from paid notes, dailyMinimum) + bonus. Unique mechanic+date; payment posts one cash expense.
- DRAFT/COMPLETED are unpaid. Payment atomically records stock reduction, sale status and cash entry. Check serializable retry/idempotency before changing services.
- Period closing locks same/earlier cash dates. Do not bypass for convenient backdating.
- Stock status is a snapshot, not reconstructed stock at the transaction filter date.
- Bundling matrix uses up to 12 distinct items from the strongest pairs (then top-selling items as a sparse-data fallback), sorted by name. Count one co-occurrence per distinct sale, mirror cells, and keep the diagonal zero/blank as in the supplied notebook. Never substitute single-item frequency on the diagonal.
- Realtime comes from PostgreSQL commit notifications and authenticated SSE; historical JSON remains fixed.

## Privacy and verification

Do not commit .env, raw SQL, original Dokumen Capstone, local database, reset tokens or complete local archives. Use only designated synthetic data in public examples. Run `npm test` and `npm run test:integration` after changing calculations/transactions. Use `_test` databases for fixture cleanup; never run destructive tests on the user's operational database.

## Useful queries

Use parameterized SQL and explicit filters. See `docs/queries.sql` for sales/stock/wage examples. Before publishing a number, state source, date range, status, category, grain, row count and known quality exceptions. A chart must reconcile with its accessible table and API result.
