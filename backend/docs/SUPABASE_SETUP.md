# Supabase PostgreSQL and Storage Setup

## PostgreSQL

1. Create a Supabase project on a free tier.
2. Open Project Settings → Database → Connection string.
3. Prefer the Session Pooler for application connections if direct IPv6 access is unavailable.
4. Set `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, and `DB_SSLMODE=require` in backend `.env`.
5. Run `php artisan migrate`.

Use the PostgreSQL database password, not the Supabase anon key.

## Storage

1. Create a bucket named `canteen-hub`.
2. Configure public read access for menu/canteen images, or switch the implementation to signed URLs if private images are required.
3. Create S3 access credentials in Supabase Storage settings.
4. Set `SUPABASE_STORAGE_KEY`, `SUPABASE_STORAGE_SECRET`, `SUPABASE_STORAGE_REGION`, `SUPABASE_STORAGE_BUCKET`, `SUPABASE_STORAGE_ENDPOINT`, and `SUPABASE_STORAGE_PUBLIC_URL`.
5. Keep the S3 secret key on the backend only.

`ImageUploadService` validates JPEG, PNG and WebP files and limits image size to 5 MB. It stores menu item images, canteen logos and canteen cover images in Supabase Storage and returns the public URL; only that URL is saved in menu/canteen records.

## Cache

For local development, `CACHE_STORE=database` is supported by Laravel's existing cache migration. For deployment, use `CACHE_STORE=redis` with Upstash Redis TLS credentials. Canteen menus and PSGC geographic responses use expiring cache entries. Menu CRUD invalidates related menu caches.

Supabase Storage is object storage, not the relational database. Do not store binary images in PostgreSQL.
