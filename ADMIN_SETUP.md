# Portfolio Admin Portal & Security Setup

This project uses **Cloudflare Workers + Cloudflare KV** (`worker/index.js`) with **AES-256-GCM encryption at rest**, **PBKDF2-SHA256 password hashing**, **revocable encrypted session cookies**, **CSRF defense**, **XSS sanitization**, and **magic-byte file validation**.

## 1. Local Development

1. `.dev.vars` holds your local development secrets (already gitignored — never commit it!).
   Generate a fresh PBKDF2-SHA256 password hash & 256-bit encryption key anytime with:
   ```bash
   npm run hash-password
   ```
2. Build the frontend and run both the local Cloudflare Worker and Vite dev server:
   ```bash
   npm run build
   npm run dev:worker   # Terminal 1 — Worker API on http://localhost:8787
   npm run dev          # Terminal 2 — Vite HMR on http://localhost:5173
   ```
3. Open:
   - **Portfolio:** `http://localhost:5173/`
   - **Admin Portal:** `http://localhost:5173/admin`

## 2. Production Deployment on Cloudflare Workers

1. Log into Cloudflare:
   ```bash
   npx wrangler login
   ```
2. Create the KV namespace (one-time) and paste its returned `id` into `wrangler.jsonc`:
   ```bash
   npx wrangler kv namespace create PORTFOLIO_KV
   ```
3. Generate your production password hash and random 256-bit keys:
   ```bash
   npm run hash-password
   openssl rand -base64 32   # Use one for ENCRYPTION_KEY and a separate one for JWT_SECRET
   ```
4. Upload encrypted secrets to Cloudflare (never stored in Git):
   ```bash
   npx wrangler secret put ADMIN_USERNAME
   npx wrangler secret put ADMIN_PASSWORD_HASH
   npx wrangler secret put ENCRYPTION_KEY
   npx wrangler secret put JWT_SECRET
   ```
5. Build and deploy:
   ```bash
   npm run deploy
   ```
6. Visit `https://www.nsbusinessanalyst.com/admin` and sign in!

## Security Protections Included

- **Encryption at Rest (AES-256-GCM):** KV-stored portfolio content, case studies, backups, uploaded media binaries, and security audit logs are encrypted with HKDF-derived 256-bit keys and fresh 96-bit IVs per write.
- **Encrypted Revocable Sessions:** Admin cookies use AES-256-GCM encrypted tokens (`HttpOnly; SameSite=Strict; Path=/`, plus `__Host-` prefix and `Secure` over HTTPS), 12-hour TTL, server-side `jti` revocation on logout, and 1-click **Sign Out All Sessions**.
- **Salted PBKDF2-SHA256 Auth + Brute-Force Lockout:** 100,000-iteration PBKDF2 password verification with constant-time comparison and automatic 15-minute lockout after 5 failed attempts.
- **CSRF Defense:** Requires `X-Admin-Request: 1`, validates `Origin` and `Sec-Fetch-Site`, and uses `SameSite=Strict` cookies.
- **XSS & Upload Hardening:** DOM-based HTML allowlist sanitizer + server-side payload scrubbing, blocked `javascript:`/`data:` URLs, binary magic-byte upload verification (SVG uploads blocked), and sandboxed CSP on `/api/media/*`.
- **HTTP Security Headers (`public/_headers` + Worker):** HSTS preload, strict CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`, and `X-Robots-Tag: noindex, nofollow` on `/admin` and `/api/*`.
