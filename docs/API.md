# PulsePage API Documentation

All mutating authenticated endpoints (`POST`, `PUT`, `PATCH`, `DELETE`) require:
- Valid HTTP-only session cookie (`pp_session`)
- `X-CSRF-Token` header matching the `csrf` token returned by `GET /api/me` or `POST /api/auth/login`.

## Authentication & Account
- `GET /api/me` — Current user, workspace quotas, unread notifications, and CSRF token.
- `POST /api/auth/signup-code` — `{ email, password, phone? }` → Sends 6-digit OTP.
- `POST /api/auth/signup` — `{ email, password, phone?, code, name? }` → Creates account & workspace.
- `POST /api/auth/login` — `{ email, password }` → Authenticates and sets session cookie.
- `POST /api/auth/logout` — Revokes current session.
- `POST /api/auth/forgot` — `{ email }` → Sends 6-digit password reset code.
- `POST /api/auth/reset` — `{ email, code, password }` → Resets password & revokes sessions.
- `PATCH /api/profile` — `{ name, phone? }` → Updates user profile.
- `POST /api/profile/password` — `{ currentPassword, newPassword }` → Changes password & revokes other sessions.

## Templates, Subdomains & Landing Pages
- `GET /api/templates` — Lists 100 templates with plan lock status.
- `GET /api/subdomains` / `POST /api/subdomains` — List or claim `{ name }` subdomain.
- `GET /api/pages` / `POST /api/pages` — List pages or create `{ name, subdomainId?, subdomainName?, templateId? }`.
- `GET / PUT / DELETE /api/pages/:id` — Read, save draft (`blocks`, `pageSettings`, `trackingMode`, `connectionId`), or soft-delete to Trash.
- `PATCH /api/pages/:id/address` — `{ subdomainId, slug }` → Updates page URL.
- `POST /api/pages/:id/publish` — Snapshots `PageVersion` and publishes live HTML/CSS.
- `GET /api/pages/:id/versions` — Lists published versions.
- `POST /api/pages/:id/restore` — `{ versionId }` → Restores published version to draft.
- `GET / POST / DELETE /api/pages/:id/domain` — Custom domain management & DNS CNAME/TXT records.
- `POST /api/pages/:id/domain/verify` — Verifies DNS TXT ownership record.
- `GET / POST / DELETE /api/trash` — View 24h trashed pages, restore (`{ id }`), or permanently purge.

## Smart Tracking, Telegram Webhook & Meta CAPI
- `GET / POST /api/connections` — List or create Telegram + Meta Pixel/CAPI connection (encrypts tokens with AES-256-GCM).
- `POST / DELETE /api/connections/:id` — Verify bot admin rights or remove connection.
- `POST /api/public/visit` — `{ pageId, visitorId, utmSource?, fbp?, fbc? }` → Records `PAGE_VIEW`.
- `POST /api/public/join-click` — `{ pageId, visitorId, ... }` → Records `JOIN_CLICK` and mints unique `createChatInviteLink`.
- `POST /api/webhooks/telegram/:connectionId` — Receives Telegram `chat_join_request`, records `JOIN_REQUEST`, optionally approves & records `CONFIRMED_JOIN`, and dispatches deduplicated Meta CAPI event.

## Analytics, Billing, Support & Admin
- `GET /api/analytics?page=&from=&to=` — Returns `summary`, `trend`, `devices`, `sources`, `events`, and `pages`.
- `GET /api/export` — Downloads CSV event delivery trail (Starter+).
- `GET / POST / DELETE /api/meta-ads` — Manage connected Meta Ad Accounts.
- `GET / POST /api/agency` — Agency ad account orders & USDT TRC20 top-ups.
- `GET /api/billing` — Current plan, plans catalog, payments, subscriptions.
- `POST /api/billing/order` — Creates Razorpay order (`{ planTier, billingPeriod, promoCode? }`).
- `POST /api/billing/verify` — Verifies Razorpay HMAC signature and activates plan.
- `POST /api/billing/upi/submit` — Submits 12-digit manual UPI UTR.
- `GET /api/notifications` & `POST /api/notifications/read` — Notifications inbox & read receipts.
- `POST /api/support/request` — Submits support request.
- `GET / POST /api/admin` — Admin-only management (users, plan grants, payment approvals, notifications, support, audit logs).
