# Production blockers (checked live on 2026-12-31)

Apple reviewers use the **production** server (`https://dayfuna.com/api/v1`). If the app breaks there, the build is rejected under Guideline 2.1 (App Completeness). I probed every endpoint the app calls with `curl`. Protected endpoints were called without a token: a healthy route answers **401**; a missing route answers 404 or a wrong-route error.

## Result: the live backend is NOT ready

**BLOCKER 1 (critical): the core listing endpoints return HTTP 500.**
`GET /services`, `GET /services/featured`, `GET /services/slug/:slug` and `GET /services/:id` answer `PrismaClientKnownRequestError P2022, column dayfunaDB.services.deactivatedByAdmin` does not exist. The running code was generated from the newer Prisma schema, but the database migration `20261204200322_add_reports_and_blocks` (it adds that column) has not been applied. Result in the app: Home, Search and every listing page are empty or show an error.

**BLOCKER 2: new routes are missing.** `POST /reports` returns 404. `GET /services/cities` returns 400 "Invalid listing ID" (the old `/:id` route catches it) and `GET /services/mine` does the same. So the running server code is older than commit `1843889` (build or restart did not happen), while the Prisma client is newer. Report and block (Guideline 1.2), host "My listings" and the city list depend on these.

Likely cause: the deploy script generated the Prisma client but did not run `prisma migrate deploy`, and the TypeScript build or the restart failed or was skipped. I could not see the server or the GitHub Actions log (no `gh` login here, and I was told not to touch the server).

## Endpoint table (what the Release app calls)

| Method and path | Used by | Live result | Verdict |
|---|---|---|---|
| GET /categories | Home, filters | 200 | OK |
| GET /banners/active | Home | 200 (banner images are `picsum.photos` placeholders, see below) | OK, content issue |
| GET /services | Search | **500 (P2022 deactivatedByAdmin)** | **BROKEN** |
| GET /services/featured | Home | **500** | **BROKEN** |
| GET /services/cities | Home destinations | **400 Invalid listing ID** | **MISSING** |
| GET /services/slug/:slug | Listing detail | **500** | **BROKEN** |
| GET /services/:id | Booking flow | **500** | **BROKEN** |
| GET /services/:id/availability | Calendar | 200 | OK |
| GET /services/mine | Host listings | **400 Invalid listing ID** | **MISSING** |
| POST /services, PATCH /services/:id, PATCH /services/:id/active | Host listing editor | 401 | OK (route exists) |
| GET/POST /services/:id/blocks, DELETE /services/:id/blocks/:blockId | Host calendar | 401 | OK |
| GET /blogs, GET /blogs/:slug | Blog | 200 / 404 for unknown slug | OK |
| GET /agencies/:slug | Host profile | 404 for unknown slug (route exists) | OK |
| GET /agencies/dashboard | Host Today | 401 | OK |
| GET /reviews/services/:id, GET /reviews/agencies/:id | Reviews | 200 | OK |
| POST /reviews/bookings/:id, PATCH /reviews/:id/reply | Review, reply | 401 | OK |
| POST /auth/login, /auth/register, /auth/forgot-password, /auth/reset-password | Auth | 422 on empty body (validation runs) | OK |
| POST /auth/refresh | Session | 400 "refreshToken is required" | OK |
| POST /auth/logout, GET /auth/me | Session | 401 | OK |
| GET/POST /bookings, GET /bookings/:id, PATCH /bookings/:id/status | Trips, host bookings | 401 | OK |
| GET /chats/my, /chats/agency, POST /chats/booking/:id, GET/POST /chats/:id/messages, PATCH /chats/:id/read | Messages | 401 | OK |
| GET /documents/booking/:id, POST (same), DELETE /documents/:id | Documents | 401 | OK |
| GET /notifications, /notifications/unread-count, PATCH /notifications/:id/read, /read-all | Notifications | 401 | OK |
| POST /uploads | Photos | 401 | OK |
| PUT /users/profile | Edit profile | 401 | OK |
| **DELETE /users/me** | Delete account (Guideline 5.1.1(v)) | 401 (route exists; its behaviour could not be tested without an account) | OK, test with a real account |
| POST /users/:id/block, DELETE /users/:id/block, GET /users/blocked | Block (Guideline 1.2) | 401 (route exists; the DB table `user_blocks` comes from the pending migration, so it will fail until migrated) | **At risk until migrated** |
| **POST /reports** | Report (Guideline 1.2) | **404 Cannot POST** | **MISSING** |

"401 = route exists" does not prove the database tables behind it exist. Blocks and reports depend on the pending migration.

Public web pages (checked with `curl -I`): `/privacy`, `/terms`, `/contact` return 200. `/delete-account` returns 200 only because the SPA serves `index.html` for every path; the real page does not exist until you deploy the web changes (see `WEB-CHANGES.md`).

## Other production data issues seen

- The live banners (and probably listings) point at `https://picsum.photos/...`: random stock images that have nothing to do with the property. Replace them with real photos before review (Guideline 2.3 accuracy).
- There must be real listings and reviewer accounts in production (see `CHECKLIST.md`). I did not create accounts or touch production data.

## Fix steps for the owner (in order)

1. **Find out why the deploy did not finish.** GitHub: open `saikat100/DayfunaAPI` > **Actions** > workflow **Deploy Backend** > the latest run (for commit `1843889`). Read the log of the "Deploy via SSH" step. Red = the SSH step or the script failed. Green = the script ran but did not do everything below.
2. **Check the server script** `/root/deploy-backend.sh` (SSH to the server). After `git pull` it must run, in this order:
   ```bash
   npm ci
   npx prisma generate
   npx prisma migrate deploy      # applies add_device_tokens and add_reports_and_blocks
   npm run build                  # a TypeScript error here silently leaves the OLD build running
   pm2 restart <app-name>         # or the process manager you use (systemctl restart ...)
   ```
   Make the script stop on the first error (`set -e`) so a half-deploy cannot happen again.
3. **Back up the database first** (`mysqldump`), then run the script (or the commands above) by hand once and read the output. Pending migrations: `20261204185045_add_device_tokens` and `20261204200322_add_reports_and_blocks`.
4. **Verify** from your Mac:
   ```bash
   curl -s -o /dev/null -w '%{http_code}\n' 'https://dayfuna.com/api/v1/services?limit=1'     # 200
   curl -s -o /dev/null -w '%{http_code}\n' https://dayfuna.com/api/v1/services/cities       # 200
   curl -s -o /dev/null -w '%{http_code}\n' -X POST https://dayfuna.com/api/v1/reports -H 'Content-Type: application/json' -d '{}'   # 401, not 404
   ```
   Or run `scripts/release/preflight.sh`: its "Production backend routes" row turns PASS.
5. Check `.env.production` on the server has real values (JWT secrets, `IMAGEBB_API_KEY`, email settings, `CLIENT_URL`). Without `IMAGEBB_API_KEY`, uploads fall back to placeholders (backend CONTEXT.md).
6. Create the reviewer accounts and at least one real listing in production (`CHECKLIST.md`), then re-run the tests in `07-submit-for-review.md`.
