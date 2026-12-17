# Security and Acceptance Checklist

Use this as a development verification list. A checked item means the team has performed and recorded the check; the generated source package alone does not prove a live integration.

## Security

- [x] API uses Laravel Sanctum bearer tokens for authenticated endpoints.
- [x] Admin and runner routes use backend role middleware.
- [x] Customer order/payment endpoints enforce order ownership.
- [x] Vendor order/menu actions check canteen membership.
- [x] Eloquent ORM is used for database access.
- [x] Laravel request validation is used; profile/address forms include regex rules.
- [x] Sign-in, registration, checkout, payment and webhook routes are rate limited.
- [x] Xendit callback token uses constant-time comparison and server-side session verification.
- [x] Uploaded images are MIME/size validated and stored in Supabase Storage.
- [x] Secrets are represented by placeholders in `.env.example`; real `.env` is excluded from this package.
- [ ] Configure Turnstile keys and add the widget to frontend registration/login forms; backend verification is enabled when secret key is configured.
- [ ] Review production CORS origins, HTTPS, APP_DEBUG=false and token expiration/revocation policy before deployment.

## Integration checks to perform

- [ ] Google OAuth sign-in works with an authorized Google test account.
- [ ] One-time exchange code cannot be reused or used after two minutes.
- [ ] Supabase PostgreSQL migrations complete successfully.
- [ ] Supabase Storage upload and public image retrieval work.
- [ ] PSGC region → province → city/municipality → barangay requests work.
- [ ] Xendit sandbox creates hosted payment sessions.
- [ ] Invalid Xendit callback token returns HTTP 401.
- [ ] Valid Xendit completion webhook confirms status, amount and reference before marking paid.
- [ ] Duplicate webhook is ignored.
- [ ] Vendor sees paid orders and can move them through preparing and ready for pickup.
- [ ] Runner can claim a ready job once and mark it delivered.
- [ ] Customer sees updated order history and receives transactional email when Gmail SMTP is configured.
- [ ] Admin can view runner completion metrics and record payout status.

## Important scope

The assignment excludes real-time GPS tracking and map routing. Delivery is represented by a database state machine. Payments must remain in Xendit sandbox/test mode for demonstration.
