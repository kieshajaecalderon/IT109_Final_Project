# Google OAuth Authentication

The supplied frontend starts the Google flow by navigating to `GET /api/v1/auth/google`. The Laravel route is registered in `routes/web.php` so the Socialite OAuth state can use Laravel's web session middleware.

## Flow

1. Browser requests `/api/v1/auth/google`.
2. Laravel Socialite redirects the user to Google.
3. Google redirects to `/api/v1/auth/google/callback`.
4. Backend checks that Google returned a verified email, links an existing account by email or Google ID, or creates a new account.
5. A new user receives the `customer` role. Vendor, runner and admin roles are assigned through admin-controlled operations.
6. Backend creates a random one-time exchange code stored in Laravel Cache for two minutes and redirects to `FRONTEND_URL/auth/callback?code=...`.
7. Next.js callback posts the code to `POST /api/v1/auth/google/exchange`.
8. Backend atomically pulls the code from cache and returns a Laravel Sanctum bearer token and user/role information.

## Google Cloud Console

- Create OAuth Client ID → Web application.
- Authorized JavaScript origin: `http://localhost:3000` (or your deployed frontend origin).
- Authorized redirect URI: `http://localhost:8000/api/v1/auth/google/callback` (or deployed backend callback).
- Configure `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` on backend.
- Keep OAuth consent screen in Testing and add demo accounts as test users when appropriate.

The frontend stores the returned Sanctum token and sends it as `Authorization: Bearer ...`. Google credentials are not used as application API tokens.
