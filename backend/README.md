# Canteen Hub — Backend API

Laravel REST API for the IT 109 Project Idea 5: **Multi-Canteen Order & Student Delivery Hub**.

This package is the backend extracted from the supplied Canteen Hub repository and extended with order checkout, Xendit sandbox payment sessions/webhooks, delivery workflows, admin reporting, Google OAuth routes, Supabase PostgreSQL/Storage configuration, and backend integration documentation.

## Stack

| Layer | Technology |
|---|---|
| API | Laravel 13 / PHP 8.3+ |
| Authentication | Google OAuth 2.0 (Laravel Socialite) + Laravel Sanctum bearer tokens |
| Database | Supabase PostgreSQL |
| Object storage | Supabase Storage via S3-compatible Flysystem |
| Cache | Laravel Cache (database locally; Redis/Upstash in deployment) |
| Payment | Xendit Payment Sessions (sandbox/test credentials only) |
| Address data | PSGC Cloud API |
| Email | Gmail SMTP with Google App Password |
| CAPTCHA | Cloudflare Turnstile verification hook on registration/login |

## Included modules

- Google OAuth sign-in and one-time code exchange; customer role is assigned on first sign-in.
- Email/password registration and login endpoints, logout, role lookup.
- User profile and address CRUD; PSGC cascading geographic data.
- Public canteen discovery and canteen detail; vendor/admin canteen management.
- Menu item CRUD, availability and image upload to Supabase Storage.
- Canteen logo and cover image uploads to Supabase Storage; PSGC location codes and resolved names are persisted for user addresses.
- Multi-canteen carts with server-side price snapshots.
- Checkout creates an order and Xendit hosted payment session; amounts are PHP centavos.
- Payment status, server-side sync, cancellation and idempotent Xendit webhook processing.
- Customer order history; vendor order preparation/ready status updates.
- Runner job board, atomic claim and delivery completion.
- Admin dashboard metrics, user role assignment, payout listing and payout status updates.
- Rate limiting, role middleware, ownership checks, validation, ORM queries and environment-only secrets.

## Quick start

Requirements: PHP 8.3+, Composer, PostgreSQL access (Supabase), and the PHP `pdo_pgsql`, `openssl`, `curl`, `mbstring`, `fileinfo` extensions.

```bash
cd CanteenHub_Backend
composer install
cp .env.example .env
php artisan key:generate
```

1. Create a Supabase project using the free tier. Copy its PostgreSQL connection details into `DB_*`.
2. In Supabase Storage, create a bucket named `canteen-hub`. Create S3 credentials in Storage settings and fill `SUPABASE_STORAGE_*`.
3. Create a Google OAuth Web client. Set the callback URL to `http://localhost:8000/api/v1/auth/google/callback`; set the same authorized frontend origin used by the browser.
4. Configure Xendit sandbox credentials and register `https://YOUR_PUBLIC_TUNNEL/api/v1/webhooks/xendit` for `payment_session.completed` and `payment_session.expired`. Localhost is not reachable by Xendit; use an HTTPS tunnel.
5. Set Gmail SMTP with an App Password. Do not use the normal Google account password.
6. Set Cloudflare Turnstile site and secret keys if CAPTCHA enforcement is required. Add the site key to the frontend public environment.
7. Run:

```bash
php artisan migrate
php artisan db:seed --class=RoleSeeder
php artisan serve --host=0.0.0.0 --port=8000
```

API base URL: `http://localhost:8000/api/v1`

## Environment variables

See `.env.example`. Never commit `.env`, OAuth secrets, Xendit secret keys, Supabase S3 secrets, Gmail App Passwords, or webhook tokens. The example file contains placeholders only.

## Frontend connection

The supplied Next.js frontend uses `NEXT_PUBLIC_API_URL` as the API origin, for example:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8000
```

The login button redirects to `/api/v1/auth/google`; the callback page posts the one-time code to `/api/v1/auth/google/exchange`. Authenticated API requests must send:

```http
Authorization: Bearer YOUR_SANCTUM_TOKEN
Accept: application/json
```

The backend returns JSON with a consistent `message` and/or `data` property. Refer to `docs/API_REFERENCE.md` for endpoint contracts and `docs/FRONTEND_INTEGRATION.md` for screen-to-endpoint mapping.

## Xendit checkout flow

1. Customer submits `cart_id`, `address_id`, optional delivery fee (500–1000 centavos) and notes to `POST /checkout`.
2. Backend reloads menu prices from PostgreSQL and computes totals. Browser-provided prices are never trusted.
3. Backend creates a `pending_payment` order and a Xendit hosted Payment Session.
4. Frontend redirects the browser to the returned `checkout_url`.
5. Xendit calls the public webhook. Backend verifies `x-callback-token`, fetches the session directly from Xendit, and checks status, amount and order reference.
6. A unique event record prevents duplicate webhook settlement. Only then is payment completed and the order marked `paid`; a delivery job is made available after the vendor marks the order ready.

The frontend must not mark an order as paid based on the return URL. Use `GET /payments/{orderId}` or `POST /payments/{orderId}/sync`.

## Order state machine

`pending_payment → paid → preparing → ready_for_pickup → out_for_delivery → delivered`

Cancellation is available for an order still awaiting payment. No GPS tracking or route mapping is implemented, consistent with the assignment scope.

## Tests and quality checks

```bash
php artisan test
php artisan route:list --path=api/v1
php artisan migrate:status
```

The package includes the original project tests. Configure a disposable test database before running tests. Run a sandbox end-to-end payment test using a publicly reachable webhook tunnel before claiming that the Xendit integration is operational.

## Important assignment alignment

The IT 109 project brief lists **PayMongo Sandbox** as its standard online-payment integration, while the separate project guide supplied with the repository requests **Xendit**. This backend implements Xendit as specifically requested. If the instructor requires strict compliance with the written brief, PayMongo must be added or Xendit replaced before final evaluation.

## First administrator and vendor onboarding

The first Google sign-in is assigned `customer`. Promote the designated project administrator once, using Laravel Tinker:

```bash
php artisan tinker
$user = App\\Models\\User::where('email', 'YOUR_ADMIN_EMAIL')->firstOrFail();
$role = App\\Models\\Role::where('name', 'admin')->firstOrFail();
$user->roles()->syncWithoutDetaching([$role->id]);
```

After that, the admin can attach vendor accounts to canteens using `POST /api/v1/admin/canteen-members`. Do not expose role assignment controls to non-admin users.

## Project roles

- `customer`: browse canteens, manage profile/address/cart, checkout, view/cancel eligible orders.
- `vendor`: manage assigned canteen menus and update order preparation status.
- `runner`: claim ready delivery jobs and mark deliveries completed.
- `admin`: onboard/manage canteens, manage user roles, view reports and record payout status.

## Security notes

- Sanctum bearer token authentication on private endpoints.
- Role middleware on runner/admin routes and ownership checks in customer/vendor operations.
- Request validation and regular expressions on user inputs.
- Eloquent ORM for parameterized database operations.
- Rate limits on sign-in, registration, checkout, payment sync/cancel and webhook routes.
- Xendit callback token comparison uses `hash_equals`; payment settlement re-checks Xendit's API.
- Supabase Storage stores uploaded files; database stores the object URL.
- Configure Turnstile keys to enforce backend CAPTCHA verification. If keys are blank, CAPTCHA is intentionally bypassed for local development only.
- Frontend must render user-entered strings as text; never inject untrusted HTML.
