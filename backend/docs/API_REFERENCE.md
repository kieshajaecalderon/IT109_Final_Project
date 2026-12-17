# API Reference

Base path: `/api/v1`. JSON requests should include `Accept: application/json`. Private routes require `Authorization: Bearer <sanctum-token>`.

## Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/auth/google` | Public browser redirect | Start Google OAuth (web/session route) |
| GET | `/auth/google/callback` | Google callback | Validate Google identity, issue one-time code, redirect to frontend |
| POST | `/auth/google/exchange` | Public, rate limited | Exchange one-time code for Sanctum token |
| POST | `/auth/register` | Public, rate limited | Create customer account |
| POST | `/auth/login` | Public, rate limited | Email/password sign-in |
| POST | `/auth/logout` | Authenticated | Revoke current Sanctum token |
| GET | `/me` | Authenticated | Current user and roles |

## Profiles, addresses and geography

| Method | Endpoint | Description |
|---|---|---|
| GET/PUT/PATCH | `/profile` | Read/update current profile |
| GET/POST | `/addresses` | List/create addresses |
| GET/PUT/PATCH/DELETE | `/addresses/{id}` | Read/update/delete owned address |
| POST | `/addresses/{id}/default` | Set owned address as default |
| GET | `/psgc/regions` | Regions |
| GET | `/psgc/regions/{regionCode}/provinces` | Provinces |
| GET | `/psgc/provinces/{provinceCode}/cities` | Cities/municipalities |
| GET | `/psgc/cities/{cityCode}/barangays` | Barangays |

Address records store both the PSGC codes and the corresponding region, province, city/municipality and barangay names. The backend resolves these names from the PSGC API after validating the selected codes. Canteen location records accept both code and name fields.

## Canteens, menus and carts

| Method | Endpoint | Access |
|---|---|---|
| GET | `/canteens` | Public |
| GET | `/canteens/{id}` | Public |
| POST | `/canteens` | Admin |
| PUT/PATCH/DELETE | `/canteens/{id}` | Admin/authorized management |
| GET | `/canteens/{canteenId}/menu-items` | Public |
| GET | `/canteens/{canteenId}/menu-items/{itemId}` | Public |
| POST | `/canteens/{canteenId}/menu-items` | Assigned vendor/admin |
| PUT/PATCH/DELETE | `/canteens/{canteenId}/menu-items/{itemId}` | Assigned vendor/admin |
| GET | `/carts` | Authenticated |
| GET/DELETE | `/carts/{id}` | Owner |
| POST | `/carts/{canteenId}/items` | Authenticated |
| PATCH/DELETE | `/carts/{cartId}/items/{itemId}` | Cart owner |

Menu image upload accepts multipart `image` (JPEG, PNG, WebP; max 5 MB). Images are placed in Supabase Storage and only the URL is persisted.

## Checkout and payments

| Method | Endpoint | Description |
|---|---|---|
| POST | `/checkout` | Create order and Xendit hosted checkout |
| GET | `/payments/{orderId}` | Read current user's payment status |
| POST | `/payments/{orderId}/sync` | Re-check session server-side and settle if confirmed |
| POST | `/payments/{orderId}/cancel` | Cancel pending Xendit session |
| POST | `/webhooks/xendit` | Xendit webhook; uses `x-callback-token`, not Sanctum |

Checkout request:

```json
{
  "cart_id": 15,
  "address_id": 4,
  "delivery_fee_centavos": 500,
  "notes": "Deliver to building and room"
}
```

Delivery fee is restricted to 500–1000 centavos (₱5–₱10). The server calculates item subtotal using current database prices. Response contains `data.order` and `data.checkout_url`.

## Orders and delivery

| Method | Endpoint | Access |
|---|---|---|
| GET | `/orders` | Customer sees own orders; vendor sees assigned canteen orders; admin sees all |
| GET | `/orders/{id}` | Order owner, assigned vendor, assigned runner or admin |
| POST | `/orders/{id}/cancel` | Customer; pending-payment orders only |
| PATCH | `/orders/{id}/status` | Vendor/admin; `preparing` then `ready_for_pickup` |
| GET | `/runner/jobs` | Runner |
| GET | `/runner/deliveries` | Runner's claimed jobs |
| POST | `/runner/jobs/{id}/claim` | Runner; atomic claim |
| POST | `/runner/deliveries/{id}/delivered` | Assigned runner |

## Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/dashboard` | Counts and runner completion rate |
| GET | `/admin/users` | Paginated users |
| PATCH | `/admin/users/{id}/role` | Assign role |
| POST | `/admin/canteen-members` | Attach vendor/manager/staff to a canteen |
| POST | `/admin/payouts` | Create a payout audit record |
| GET | `/admin/payouts` | Paginated payout records |
| PATCH | `/admin/payouts/{id}` | Record payout status |

Payout status payload: `{"status":"processed","remarks":"Transfer reference..."}`.
