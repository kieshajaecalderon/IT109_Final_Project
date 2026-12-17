# Frontend Integration Map

The source ZIP supplied with this task contains a Next.js frontend with the following page areas. This document is the backend contract and screen-to-endpoint map; apart from the existing Google callback exchange, the supplied frontend pages still need their fetch/mutation calls wired to these endpoints. The backend package does not modify the frontend. The backend API base origin is `NEXT_PUBLIC_API_URL=http://localhost:8000`; append `/api/v1` to application endpoints. Store the Sanctum bearer token returned by Google exchange or password login and send it with all private requests.

| Frontend page/feature | Backend integration |
|---|---|
| `/login` | `GET /api/v1/auth/google` redirects to Google; password option can call `POST /api/v1/auth/login` |
| `/register` | `POST /api/v1/auth/register`; include Turnstile token when configured |
| `/auth/callback` | `POST /api/v1/auth/google/exchange` with `{ "code": "..." }`; save `access_token`, user and roles |
| `/dashboard` | `GET /api/v1/me`, `/canteens`, `/orders` |
| `/canteens` | `GET /api/v1/canteens` |
| `/canteens/[id]` | `GET /api/v1/canteens/{id}` and `/canteens/{id}/menu-items` |
| `/cart` | `/carts`, `/carts/{canteenId}/items`, `/carts/{cartId}/items/{itemId}` |
| `/checkout` | `POST /api/v1/checkout`; redirect to returned `checkout_url` |
| `/orders` | `GET /api/v1/orders`; payment sync via `/payments/{orderId}/sync` |
| `/vendor` | `GET /api/v1/orders`; `PATCH /api/v1/orders/{id}/status` |
| `/vendor/menu` | `GET/POST/PATCH/DELETE /api/v1/canteens/{canteenId}/menu-items` |
| `/vendor/orders` | `GET /api/v1/orders`; status transitions to `preparing` and `ready_for_pickup` |
| `/runner` and `/runner/jobs` | `GET /api/v1/runner/jobs`; `POST /runner/jobs/{id}/claim` |
| `/runner/deliveries` | `GET /api/v1/runner/deliveries`; `POST /runner/deliveries/{id}/delivered` |
| `/admin` | `GET /api/v1/admin/dashboard` |
| `/admin/canteens` | Admin canteen CRUD endpoints |
| `/admin/users` | `GET /api/v1/admin/users`; `PATCH /api/v1/admin/users/{id}/role` |
| `/admin/orders` | `GET /api/v1/orders` |
| Admin payouts | `GET /api/v1/admin/payouts`; `POST /api/v1/admin/payouts`; `PATCH /api/v1/admin/payouts/{id}` |
| Profile and addresses | `/profile`, `/addresses`, `/psgc/*` |

## Frontend responsibilities

- Keep the Xendit secret key, callback token, Google client secret, database password and Supabase S3 secret out of all `NEXT_PUBLIC_*` variables.
- Do not send client-calculated item prices or order totals as authoritative data.
- Redirect to the `checkout_url` from the API; never build the Xendit URL yourself.
- Show a processing state after checkout and poll `GET /api/v1/payments/{orderId}` or call the sync endpoint. Only show paid after backend reports `completed`.
- Handle HTTP `401`, `403`, `422`, `429` and `5xx` with clear feedback.
- Render user-entered text using normal React text interpolation. Avoid `dangerouslySetInnerHTML`.
- Validate inputs client-side for UX, but trust only backend validation.
- The frontend currently contains login/register/forgot-password pages; password login/register are provided here, but forgot-password email reset flow still needs a reset-token UI and API wiring if that screen is to be functional.

## Turnstile

When `TURNSTILE_SECRET_KEY` is configured, registration and password login require a `captcha_token`. Add the public `TURNSTILE_SITE_KEY` to the frontend, render the Cloudflare widget on those forms, and include its response token in the request body. The backend verifies it with Cloudflare. Leave keys blank only for local development.
