# End-to-end dashboard test

`e2e-dashboard.py` drives the real login form, server actions, API routes and public
tracking page against a running production build and a real Postgres database (95 checks:
auth, session tampering, login throttling, shipment lifecycle, privacy of internal fields,
inquiries, shipment requests and their validation, the honeypot, request-to-shipment linking, deletion).

It is written for a throwaway database — it creates and deletes records. **Never point it at live data.**

```bash
# 1. a scratch Postgres database, e.g. DATABASE_URL=postgres://user:pass@localhost:5432/krd_test
# 2. env: DATABASE_URL, ADMIN_EMAIL=Admin@Krd.test, ADMIN_PASSWORD_HASH (hash of "correct horse battery"),
#         SESSION_SECRET (32+ chars)
npm run db:migrate && npm run build && npx next start -p 3200 &
python3 tests/e2e-dashboard.py     # needs: pip install requests
```
