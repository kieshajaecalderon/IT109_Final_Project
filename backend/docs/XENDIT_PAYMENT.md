# Xendit Sandbox Payment Integration

The project uses Xendit hosted Payment Sessions in `PAYMENT_LINK` mode. This is the integration requested in the supplied Xendit guide. It is an alternative to PayMongo, which is named in the IT 109 common technical requirements.

## Configuration

Set in backend `.env` only:

```dotenv
XENDIT_SECRET_KEY=xnd_development_REPLACE_ME
XENDIT_CALLBACK_TOKEN=GENERATE_A_LONG_RANDOM_TOKEN
XENDIT_API_URL=https://api.xendit.co
XENDIT_CURRENCY=PHP
FRONTEND_URL=http://localhost:3000
```

Use Xendit sandbox/test mode and the development secret key. Never put the secret key or callback token in Next.js variables or commit them.

## Webhook registration

Expose the local Laravel API through an HTTPS tunnel (for example, Cloudflare Tunnel or ngrok) and register:

`https://YOUR_PUBLIC_HTTPS_HOST/api/v1/webhooks/xendit`

Enable:
- `payment_session.completed`
- `payment_session.expired`

Set the same callback verification token in the Xendit dashboard and `XENDIT_CALLBACK_TOKEN`.

## API flow

- `POST /api/v1/checkout`: authenticated; receives cart and address IDs, reloads current item prices from Supabase PostgreSQL, calculates subtotal + runner fee, creates order/payment, and requests Xendit session.
- Browser redirects to the `checkout_url` returned by the backend.
- `GET /api/v1/payments/{orderId}` polls local status.
- `POST /api/v1/payments/{orderId}/sync` asks Xendit for the latest state if the webhook is delayed.
- `POST /api/v1/payments/{orderId}/cancel` cancels a pending session.
- `POST /api/v1/webhooks/xendit`: validates callback token, retrieves the session from Xendit and verifies expected status, amount and local order reference before settling.

## Money format

The API stores amounts as integer centavos. Example: ₱150.00 is `15000`. The frontend sends only cart and address IDs; it must not send a trusted total.

## Duplicate and forged callback protection

A deterministic event key is stored in `webhook_events`. Repeated delivery is ignored. A webhook alone is not trusted: the backend checks Xendit's current session via API and matches:
- `status` (`COMPLETED` or `EXPIRED`)
- `amount` against the stored payment amount
- `reference_id` against the local order ID

Only a verified `COMPLETED` event changes the order to `paid`. The browser return URL never marks an order paid.

## Sandbox demonstration checklist

1. Add available menu items to a cart.
2. Select a saved PSGC address.
3. Submit checkout and show the created pending order.
4. Show the hosted Xendit checkout URL and complete a sandbox transaction.
5. Show Xendit webhook delivery in its dashboard.
6. Show the order/payment changing to `paid` and appearing in the vendor order list.
7. Vendor changes status to `preparing`, then `ready_for_pickup`.
8. Runner claims the job and marks it delivered.
9. Show the customer order history and email notification.

Do not describe the integration as live-verified until the webhook has been exercised through a public HTTPS tunnel using the team's own sandbox credentials.
