const SESSION_COOKIE_LOCAL = 'portfolio_admin_session';
const SESSION_COOKIE_HTTPS = '__Host-portfolio_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_JSON_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_BACKUPS_PER_TYPE = 15;
const MAX_AUDIT_ENTRIES = 100;
const MAX_LOGIN_FAILURES = 5;
const LOGIN_LOCKOUT_SECONDS = 900; // 15 minutes

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

// ─── Security Headers ────────────────────────────────────────────────────────
function getApiSecurityHeaders(extra = {}) {
  return {
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    'X-Robots-Tag': 'noindex, nofollow',
    'Cache-Control': 'no-store',
    ...extra,
  };
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: getApiSecurityHeaders({
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    }),
  });
}

// ─── Base64URL & Constant-Time Helpers ───────────────────────────────────────
function base64UrlEncode(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < arr.length; i += chunkSize) {
    const slice = arr.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function timingSafeBytesEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function sha256Bytes(value) {
  const digest = await crypto.subtle.digest('SHA-256', textEncoder.encode(String(value)));
  return new Uint8Array(digest);
}

async function timingSafeStringEqual(a, b) {
  const [hashA, hashB] = await Promise.all([sha256Bytes(a), sha256Bytes(b)]);
  return timingSafeBytesEqual(hashA, hashB);
}

// ─── Password Verification (PBKDF2-SHA256 preferred, constant-time fallback) ─
async function verifyPassword(inputPassword, env) {
  const storedHash = env.ADMIN_PASSWORD_HASH;
  if (storedHash && storedHash.startsWith('pbkdf2_sha256$')) {
    const parts = storedHash.split('$');
    if (parts.length !== 4) return false;
    const iterations = parseInt(parts[1], 10);
    if (!Number.isFinite(iterations) || iterations < 10000 || iterations > 100000) {
      return false;
    }
    try {
      const salt = base64UrlDecode(parts[2]);
      const expected = base64UrlDecode(parts[3]);
      const keyMaterial = await crypto.subtle.importKey(
        'raw',
        textEncoder.encode(String(inputPassword)),
        'PBKDF2',
        false,
        ['deriveBits']
      );
      const derived = await crypto.subtle.deriveBits(
        { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
        keyMaterial,
        expected.length * 8
      );
      return timingSafeBytesEqual(new Uint8Array(derived), expected);
    } catch {
      return false;
    }
  }

  if (env.ADMIN_PASSWORD) {
    return timingSafeStringEqual(String(inputPassword), String(env.ADMIN_PASSWORD));
  }

  return false;
}

// ─── AES-256-GCM Encryption (HKDF domain-separated keys) ─────────────────────
function getMasterSecret(env) {
  return env.ENCRYPTION_KEY || env.JWT_SECRET || '';
}

async function deriveAesKey(masterSecret, purposeInfo) {
  const baseKey = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(masterSecret),
    'HKDF',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: textEncoder.encode('naved-portfolio-salt-v1'),
      info: textEncoder.encode(purposeInfo),
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

async function encryptBytes(plainBytes, masterSecret, purposeInfo) {
  const key = await deriveAesKey(masterSecret, purposeInfo);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plainBytes);
  return { iv, ct: new Uint8Array(ciphertext) };
}

async function decryptBytes(ivBytes, ctBytes, masterSecret, purposeInfo) {
  const key = await deriveAesKey(masterSecret, purposeInfo);
  const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ivBytes }, key, ctBytes);
  return new Uint8Array(plaintext);
}

async function encryptJsonEnvelope(data, env) {
  const secret = getMasterSecret(env);
  if (!secret) {
    return JSON.stringify(data);
  }
  const plainBytes = textEncoder.encode(JSON.stringify(data));
  const { iv, ct } = await encryptBytes(plainBytes, secret, 'portfolio-kv-json-v1');
  return JSON.stringify({
    __enc: 'AES-256-GCM:v1',
    iv: base64UrlEncode(iv),
    ct: base64UrlEncode(ct),
  });
}

async function decryptJsonEnvelope(rawText, env) {
  if (!rawText) return null;
  let parsed;
  try {
    parsed = typeof rawText === 'string' ? JSON.parse(rawText) : rawText;
  } catch {
    return null;
  }

  if (parsed && parsed.__enc === 'AES-256-GCM:v1' && parsed.iv && parsed.ct) {
    const secret = getMasterSecret(env);
    if (!secret) return null;
    try {
      const plainBytes = await decryptBytes(
        base64UrlDecode(parsed.iv),
        base64UrlDecode(parsed.ct),
        secret,
        'portfolio-kv-json-v1'
      );
      return JSON.parse(textDecoder.decode(plainBytes));
    } catch {
      return null;
    }
  }

  // Backward compatible with previously stored unencrypted JSON
  return parsed;
}

async function kvGetEncryptedJson(env, key) {
  if (!env.PORTFOLIO_KV) return null;
  const raw = await env.PORTFOLIO_KV.get(key, { type: 'text' });
  if (!raw) return null;
  return decryptJsonEnvelope(raw, env);
}

async function kvPutEncryptedJson(env, key, data, options = undefined) {
  if (!env.PORTFOLIO_KV) return;
  const payload = await encryptJsonEnvelope(data, env);
  await env.PORTFOLIO_KV.put(key, payload, options);
}

// ─── Encrypted Session Tokens (AES-256-GCM + Server-Side Revocable jti) ──────
function getSessionCookieName(requestUrl) {
  return requestUrl.protocol === 'https:' ? SESSION_COOKIE_HTTPS : SESSION_COOKIE_LOCAL;
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

function buildSessionCookie(token, requestUrl, maxAge = SESSION_TTL_SECONDS) {
  const isHttps = requestUrl.protocol === 'https:';
  const name = getSessionCookieName(requestUrl);
  const parts = [
    `${name}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/',
    `Max-Age=${maxAge}`,
  ];
  if (isHttps) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

function generateId(byteLen = 16) {
  const bytes = new Uint8Array(byteLen);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function getSessionVersion(env) {
  if (!env.PORTFOLIO_KV) return 1;
  const raw = await env.PORTFOLIO_KV.get('session:version');
  return raw ? parseInt(raw, 10) || 1 : 1;
}

async function createEncryptedSessionToken(username, env) {
  const secret = env.JWT_SECRET || env.ENCRYPTION_KEY || '';
  const jti = generateId(16);
  const ver = await getSessionVersion(env);
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sub: username,
    role: 'admin',
    jti,
    ver,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };

  if (env.PORTFOLIO_KV) {
    await env.PORTFOLIO_KV.put(`session:active:${jti}`, JSON.stringify({ sub: username, ver, iat: now }), {
      expirationTtl: SESSION_TTL_SECONDS,
    });
  }

  const { iv, ct } = await encryptBytes(
    textEncoder.encode(JSON.stringify(payload)),
    secret,
    'portfolio-session-token-v2'
  );
  return `v2.${base64UrlEncode(iv)}.${base64UrlEncode(ct)}`;
}

async function requireAdmin(request, env, requestUrl) {
  const secret = env.JWT_SECRET || env.ENCRYPTION_KEY || '';
  if (!secret) return null;

  const cookies = parseCookies(request.headers.get('Cookie'));
  const token = cookies[getSessionCookieName(requestUrl)] || cookies[SESSION_COOKIE_LOCAL];
  if (!token || !token.startsWith('v2.')) return null;

  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const plainBytes = await decryptBytes(
      base64UrlDecode(parts[1]),
      base64UrlDecode(parts[2]),
      secret,
      'portfolio-session-token-v2'
    );
    const payload = JSON.parse(textDecoder.decode(plainBytes));
    const now = Math.floor(Date.now() / 1000);
    if (!payload || payload.role !== 'admin' || !payload.jti || (payload.exp && payload.exp < now)) {
      return null;
    }

    // Verify server-side session revocation & global version
    if (env.PORTFOLIO_KV) {
      const [activeSession, currentVer] = await Promise.all([
        env.PORTFOLIO_KV.get(`session:active:${payload.jti}`),
        getSessionVersion(env),
      ]);
      if (!activeSession || payload.ver !== currentVer) {
        return null;
      }
    }

    return payload;
  } catch {
    return null;
  }
}

// ─── CSRF Protection (Origin + Sec-Fetch-Site + Custom Header) ───────────────
function validateCsrf(request, requestUrl) {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return { ok: true };
  }

  // 1. Require custom header (cannot be forged by cross-origin HTML forms or simple requests)
  if (request.headers.get('X-Admin-Request') !== '1') {
    return { ok: false, reason: 'Missing required anti-CSRF header' };
  }

  // 2. Check Sec-Fetch-Site when sent by modern browsers
  const fetchSite = request.headers.get('Sec-Fetch-Site');
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return { ok: false, reason: `Blocked cross-site request (${fetchSite})` };
  }

  // 3. Validate Origin header when present
  const origin = request.headers.get('Origin');
  if (origin) {
    const isLocalHost =
      requestUrl.hostname === 'localhost' || requestUrl.hostname === '127.0.0.1';
    const allowedLocalOrigins = new Set([
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:8787',
      'http://127.0.0.1:8787',
    ]);
    const originAllowed =
      origin === requestUrl.origin || (isLocalHost && allowedLocalOrigins.has(origin));
    if (!originAllowed) {
      return { ok: false, reason: 'Origin mismatch' };
    }
  }

  return { ok: true };
}

// ─── Binary Magic-Byte File Validation (No SVG XSS!) ─────────────────────────
function detectVerifiedFileType(bytes) {
  if (!bytes || bytes.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }

  // GIF87a or GIF89a: 47 49 46 38 (37|39) 61
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return 'image/gif';
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }

  // PDF: %PDF-
  if (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return 'application/pdf';
  }

  return null;
}

// ─── Server-Side Payload Sanitization (Defense-in-Depth) ─────────────────────
function scrubDangerousString(str) {
  if (typeof str !== 'string') return str;
  return str
    .replace(/<\s*\/?\s*(script|iframe|object|embed|svg|math|form|meta|link|base)\b[^>]*>/gi, '')
    .replace(/\bon[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\b(javascript|vbscript)\s*:/gi, '');
}

function deepSanitizePayload(value) {
  if (typeof value === 'string') return scrubDangerousString(value);
  if (Array.isArray(value)) return value.map(deepSanitizePayload);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = deepSanitizePayload(v);
    }
    return out;
  }
  return value;
}

async function readBoundedJson(request, maxBytes = MAX_JSON_BYTES) {
  const contentLength = parseInt(request.headers.get('Content-Length') || '0', 10);
  if (contentLength > maxBytes) {
    return { error: `Payload exceeds maximum size of ${Math.round(maxBytes / 1024 / 1024)} MB`, status: 413 };
  }
  const text = await request.text();
  if (textEncoder.encode(text).byteLength > maxBytes) {
    return { error: `Payload exceeds maximum size of ${Math.round(maxBytes / 1024 / 1024)} MB`, status: 413 };
  }
  try {
    return { data: JSON.parse(text) };
  } catch {
    return { error: 'Invalid JSON payload', status: 400 };
  }
}

// ─── Security Audit Logging (Structured Console + Encrypted KV) ──────────────
function maskIp(ip) {
  if (!ip || ip === 'local') return 'local';
  if (ip.includes('.')) {
    const parts = ip.split('.');
    return `${parts[0]}.${parts[1]}.x.x`;
  }
  return `${ip.slice(0, 10)}...`;
}

async function recordAuditEvent(env, request, event, details = {}) {
  const entry = {
    id: generateId(8),
    timestamp: new Date().toISOString(),
    event,
    ip: maskIp(request.headers.get('CF-Connecting-IP') || 'local'),
    ...details,
  };
  console.log(JSON.stringify({ type: 'security_audit', ...entry }));

  if (!env.PORTFOLIO_KV) return;
  try {
    const existing = (await kvGetEncryptedJson(env, 'audit:log')) || [];
    const next = [entry, ...existing].slice(0, MAX_AUDIT_ENTRIES);
    await kvPutEncryptedJson(env, 'audit:log', next);
  } catch {
    // Do not break user flow if audit write fails
  }
}

// ─── Content & Backup Helpers ────────────────────────────────────────────────
async function getDefaultAssetJson(request, env, assetPath) {
  if (!env.ASSETS) return null;
  const assetUrl = new URL(assetPath, request.url);
  const res = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: 'GET' }));
  if (!res.ok) return null;
  return res.json();
}

async function getContentWithFallback(request, env, kvKey, fallbackAssetPath) {
  const stored = await kvGetEncryptedJson(env, kvKey);
  if (stored) return stored;
  return getDefaultAssetJson(request, env, fallbackAssetPath);
}

async function saveBackupSnapshot(env, type, data, note = 'Auto-backup before save') {
  if (!env.PORTFOLIO_KV || !data) return;
  const timestamp = new Date().toISOString();
  const id = `${type}-${Date.now()}`;
  await kvPutEncryptedJson(env, `backup:item:${id}`, data);

  const existing = (await kvGetEncryptedJson(env, 'backup:index')) || [];
  const next = [{ id, type, timestamp, note }, ...existing];

  const kept = [];
  const counts = {};
  const toDelete = [];
  for (const entry of next) {
    counts[entry.type] = (counts[entry.type] || 0) + 1;
    if (counts[entry.type] <= MAX_BACKUPS_PER_TYPE) {
      kept.push(entry);
    } else {
      toDelete.push(entry.id);
    }
  }

  await kvPutEncryptedJson(env, 'backup:index', kept);
  await Promise.all(toDelete.map((oldId) => env.PORTFOLIO_KV.delete(`backup:item:${oldId}`)));
}

function sanitizeFilename(name) {
  return String(name || 'file')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 120);
}

// ─── Brute-Force Rate Limiter ────────────────────────────────────────────────
async function checkLoginRateLimit(request, env) {
  if (!env.PORTFOLIO_KV) return { allowed: true };
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const key = `ratelimit:login:${ip}`;
  const raw = await env.PORTFOLIO_KV.get(key);
  const attempts = raw ? parseInt(raw, 10) : 0;
  if (attempts >= MAX_LOGIN_FAILURES) {
    return { allowed: false, key, attempts };
  }
  return { allowed: true, key, attempts };
}

async function recordLoginFailure(env, key, attempts) {
  if (!env.PORTFOLIO_KV || !key) return;
  await env.PORTFOLIO_KV.put(key, String((attempts || 0) + 1), { expirationTtl: LOGIN_LOCKOUT_SECONDS });
}

async function clearLoginFailures(env, key) {
  if (!env.PORTFOLIO_KV || !key) return;
  await env.PORTFOLIO_KV.delete(key);
}

async function getCachedPublicJson(request, env, kvKey, fallbackAssetPath) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const cacheKey = new Request(new URL(new URL(request.url).pathname, request.url).toString(), {
    method: 'GET',
  });
  const bypassCache = request.headers.get('X-Admin-Request') === '1' || request.headers.get('Cache-Control') === 'no-store';

  if (cache && !bypassCache) {
    const cached = await cache.match(cacheKey);
    if (cached) return cached;
  }

  const data = await getContentWithFallback(request, env, kvKey, fallbackAssetPath);
  if (!data) return jsonResponse({ error: 'Content not found' }, 404);

  const response = jsonResponse(data, 200, {
    'Cache-Control': bypassCache ? 'no-store' : 'public, max-age=60, s-maxage=300, stale-while-revalidate=600',
  });

  if (cache && !bypassCache) {
    try {
      await cache.put(cacheKey, response.clone());
    } catch {
      // Ignore cache put errors in local dev
    }
  }
  return response;
}

async function purgePublicEdgeCache(requestUrl, paths) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  if (!cache) return;
  await Promise.all(
    paths.map((p) =>
      cache.delete(new Request(new URL(p, requestUrl).toString(), { method: 'GET' })).catch(() => {})
    )
  );
}

// ─── Main Worker Fetch Handler ───────────────────────────────────────────────
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method.toUpperCase();

    // Reject disallowed methods on API endpoints
    if (path.startsWith('/api/') && method === 'OPTIONS') {
      return new Response(null, { status: 405, headers: getApiSecurityHeaders() });
    }

    // ─── Public Content Endpoints ─────────────────────────────────────────
    if (path === '/api/portfolio' && method === 'GET') {
      return getCachedPublicJson(request, env, 'content:portfolio', '/api/portfolio.json');
    }

    if (path === '/api/case-studies' && method === 'GET') {
      return getCachedPublicJson(request, env, 'content:case-studies', '/api/case-studies.json');
    }

    // ─── Public Media Serving Endpoint (Decrypts AES-256-GCM at rest) ─────
    if (path.startsWith('/api/media/') && method === 'GET') {
      if (!env.PORTFOLIO_KV) return new Response('Media storage unavailable', { status: 503 });
      const mediaId = path.slice('/api/media/'.length).trim();
      if (!mediaId || !/^[a-f0-9]{16,64}$/i.test(mediaId)) {
        return new Response('Invalid media id', { status: 400, headers: getApiSecurityHeaders() });
      }
      const result = await env.PORTFOLIO_KV.getWithMetadata(`media:file:${mediaId}`, { type: 'arrayBuffer' });
      if (!result || !result.value) {
        return new Response('Media not found', { status: 404, headers: getApiSecurityHeaders() });
      }
      const meta = result.metadata || {};
      let bodyBytes = new Uint8Array(result.value);

      if (meta.enc === 'AES-256-GCM:v1' && meta.iv) {
        const secret = getMasterSecret(env);
        if (!secret) return new Response('Decryption key missing', { status: 503 });
        try {
          bodyBytes = await decryptBytes(
            base64UrlDecode(meta.iv),
            bodyBytes,
            secret,
            'portfolio-kv-media-v1'
          );
        } catch {
          return new Response('Media integrity check failed', { status: 500 });
        }
      }

      const contentType = meta.contentType || 'application/octet-stream';
      return new Response(bodyBytes, {
        status: 200,
        headers: {
          'Content-Type': contentType,
          'Content-Disposition': `inline; filename="${sanitizeFilename(meta.filename || mediaId)}"`,
          'Content-Security-Policy': "default-src 'none'; sandbox",
          'X-Content-Type-Options': 'nosniff',
          'Cross-Origin-Resource-Policy': 'same-origin',
          'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    }

    // ─── Enforce CSRF on all state-changing Auth & Admin endpoints ────────
    if (path.startsWith('/api/auth/') || path.startsWith('/api/admin/')) {
      const csrf = validateCsrf(request, url);
      if (!csrf.ok) {
        await recordAuditEvent(env, request, 'CSRF_BLOCKED', { path, reason: csrf.reason });
        return jsonResponse({ error: `Forbidden: ${csrf.reason}` }, 403);
      }
    }

    // ─── Auth Endpoints ───────────────────────────────────────────────────
    if (path === '/api/auth/me' && method === 'GET') {
      const session = await requireAdmin(request, env, url);
      if (!session) {
        return jsonResponse({ authenticated: false });
      }
      return jsonResponse({
        authenticated: true,
        user: { username: session.sub },
      });
    }

    if (path === '/api/auth/login' && method === 'POST') {
      const hasPasswordSecret = Boolean(env.ADMIN_PASSWORD_HASH || env.ADMIN_PASSWORD);
      const configuredUsername = env.ADMIN_USERNAME || 'admin';
      const hasCryptoSecret = Boolean(env.JWT_SECRET || env.ENCRYPTION_KEY);

      if (!hasPasswordSecret || !hasCryptoSecret) {
        return jsonResponse(
          {
            error:
              'Admin credentials are not configured on the server. Set ADMIN_PASSWORD_HASH (or ADMIN_PASSWORD) and ENCRYPTION_KEY / JWT_SECRET.',
          },
          503
        );
      }

      const rate = await checkLoginRateLimit(request, env);
      if (!rate.allowed) {
        await recordAuditEvent(env, request, 'LOGIN_LOCKED', { attempts: rate.attempts });
        return jsonResponse({ error: 'Too many failed login attempts. Locked for 15 minutes.' }, 429);
      }

      const parsed = await readBoundedJson(request, 8192);
      if (parsed.error) return jsonResponse({ error: parsed.error }, parsed.status);

      const username = String(parsed.data?.username || '').trim();
      const password = String(parsed.data?.password || '');

      const [userOk, passOk] = await Promise.all([
        timingSafeStringEqual(username, configuredUsername),
        verifyPassword(password, env),
      ]);

      if (!userOk || !passOk) {
        await recordLoginFailure(env, rate.key, rate.attempts);
        await recordAuditEvent(env, request, 'LOGIN_FAILED', { username });
        return jsonResponse({ error: 'Invalid username or password' }, 401);
      }

      await clearLoginFailures(env, rate.key);
      const token = await createEncryptedSessionToken(configuredUsername, env);
      await recordAuditEvent(env, request, 'LOGIN_SUCCESS', { username: configuredUsername });

      return jsonResponse(
        { ok: true, user: { username: configuredUsername } },
        200,
        { 'Set-Cookie': buildSessionCookie(token, url, SESSION_TTL_SECONDS) }
      );
    }

    if (path === '/api/auth/logout' && method === 'POST') {
      const session = await requireAdmin(request, env, url);
      if (session?.jti && env.PORTFOLIO_KV) {
        await env.PORTFOLIO_KV.delete(`session:active:${session.jti}`);
        await recordAuditEvent(env, request, 'LOGOUT', { username: session.sub });
      }
      return jsonResponse(
        { ok: true },
        200,
        { 'Set-Cookie': buildSessionCookie('', url, 0) }
      );
    }

    // ─── Protected Admin Endpoints ────────────────────────────────────────
    if (path.startsWith('/api/admin/')) {
      const session = await requireAdmin(request, env, url);
      if (!session) {
        return jsonResponse({ error: 'Unauthorized. Please sign in.' }, 401);
      }
      if (!env.PORTFOLIO_KV) {
        return jsonResponse({ error: 'KV namespace PORTFOLIO_KV is not bound.' }, 503);
      }

      // Security Status & Encrypted Audit Log
      if (path === '/api/admin/security' && method === 'GET') {
        const auditLog = (await kvGetEncryptedJson(env, 'audit:log')) || [];
        return jsonResponse({
          status: {
            encryptionAtRest: getMasterSecret(env) ? 'AES-256-GCM' : 'Not Configured',
            sessionEncryption: 'AES-256-GCM (Revocable 12h HttpOnly SameSite=Strict)',
            passwordProtection: env.ADMIN_PASSWORD_HASH?.startsWith('pbkdf2_sha256$')
              ? 'PBKDF2-SHA256 (100,000 iterations)'
              : 'Plaintext Secret (Upgrade to ADMIN_PASSWORD_HASH recommended)',
            csrfProtection: 'Strict Origin + Sec-Fetch-Site + Custom Header',
            mediaValidation: 'Binary Magic-Byte Verification (SVG Blocked)',
            transportHttps: url.protocol === 'https:',
          },
          auditLog,
        });
      }

      // Revoke All Active Sessions
      if (path === '/api/admin/sessions/revoke-all' && method === 'POST') {
        const currentVer = await getSessionVersion(env);
        await env.PORTFOLIO_KV.put('session:version', String(currentVer + 1));
        await recordAuditEvent(env, request, 'SESSIONS_REVOKED', { username: session.sub });
        return jsonResponse(
          { ok: true, message: 'All active sessions revoked.' },
          200,
          { 'Set-Cookie': buildSessionCookie('', url, 0) }
        );
      }

      // Save Portfolio JSON (Sanitized + Encrypted at rest)
      if (path === '/api/admin/portfolio' && method === 'PUT') {
        const parsed = await readBoundedJson(request, MAX_JSON_BYTES);
        if (parsed.error) return jsonResponse({ error: parsed.error }, parsed.status);

        const payload = deepSanitizePayload(parsed.data);
        if (!payload || typeof payload !== 'object' || Array.isArray(payload) || !payload.personal) {
          return jsonResponse({ error: 'Invalid portfolio structure: missing "personal" object' }, 400);
        }

        const previous = await getContentWithFallback(request, env, 'content:portfolio', '/api/portfolio.json');
        await saveBackupSnapshot(env, 'portfolio', previous, 'Before portfolio update');
        await kvPutEncryptedJson(env, 'content:portfolio', payload);
        await purgePublicEdgeCache(url, ['/api/portfolio']);
        await recordAuditEvent(env, request, 'PORTFOLIO_SAVED', { username: session.sub });
        return jsonResponse({ ok: true, updatedAt: new Date().toISOString() });
      }

      // Save Case Studies JSON (Sanitized + Encrypted at rest)
      if (path === '/api/admin/case-studies' && method === 'PUT') {
        const parsed = await readBoundedJson(request, MAX_JSON_BYTES);
        if (parsed.error) return jsonResponse({ error: parsed.error }, parsed.status);

        const payload = deepSanitizePayload(parsed.data);
        if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
          return jsonResponse({ error: 'Invalid case studies structure' }, 400);
        }

        const previous = await getContentWithFallback(request, env, 'content:case-studies', '/api/case-studies.json');
        await saveBackupSnapshot(env, 'case-studies', previous, 'Before case studies update');
        await kvPutEncryptedJson(env, 'content:case-studies', payload);
        await purgePublicEdgeCache(url, ['/api/case-studies']);
        await recordAuditEvent(env, request, 'CASE_STUDIES_SAVED', { username: session.sub });
        return jsonResponse({ ok: true, updatedAt: new Date().toISOString() });
      }

      // Reset to bundled defaults
      if (path === '/api/admin/reset' && method === 'POST') {
        const parsed = await readBoundedJson(request, 8192);
        const target = parsed.data?.target || 'all';
        if (target === 'portfolio' || target === 'all') {
          const prev = await kvGetEncryptedJson(env, 'content:portfolio');
          if (prev) await saveBackupSnapshot(env, 'portfolio', prev, 'Before reset to defaults');
          await env.PORTFOLIO_KV.delete('content:portfolio');
        }
        if (target === 'case-studies' || target === 'all') {
          const prev = await kvGetEncryptedJson(env, 'content:case-studies');
          if (prev) await saveBackupSnapshot(env, 'case-studies', prev, 'Before reset to defaults');
          await env.PORTFOLIO_KV.delete('content:case-studies');
        }
        await purgePublicEdgeCache(url, ['/api/portfolio', '/api/case-studies']);
        await recordAuditEvent(env, request, 'CONTENT_RESET', { username: session.sub, target });
        return jsonResponse({ ok: true, target });
      }

      // List Backups
      if (path === '/api/admin/backups' && method === 'GET') {
        const list = (await kvGetEncryptedJson(env, 'backup:index')) || [];
        return jsonResponse({ backups: list });
      }

      // Restore Backup
      if (path === '/api/admin/backups/restore' && method === 'POST') {
        const parsed = await readBoundedJson(request, 8192);
        if (parsed.error) return jsonResponse({ error: parsed.error }, parsed.status);
        const backupId = String(parsed.data?.id || '');
        if (!backupId) return jsonResponse({ error: 'Backup ID is required' }, 400);

        const list = (await kvGetEncryptedJson(env, 'backup:index')) || [];
        const entry = list.find((b) => b.id === backupId);
        if (!entry) return jsonResponse({ error: 'Backup not found' }, 404);

        const data = await kvGetEncryptedJson(env, `backup:item:${backupId}`);
        if (!data) return jsonResponse({ error: 'Backup content missing' }, 404);

        const kvKey = entry.type === 'case-studies' ? 'content:case-studies' : 'content:portfolio';
        const current = await kvGetEncryptedJson(env, kvKey);
        if (current) {
          await saveBackupSnapshot(env, entry.type, current, `Before restoring ${entry.timestamp}`);
        }
        await kvPutEncryptedJson(env, kvKey, data);
        await purgePublicEdgeCache(url, ['/api/portfolio', '/api/case-studies']);
        await recordAuditEvent(env, request, 'BACKUP_RESTORED', {
          username: session.sub,
          backupId,
          type: entry.type,
        });
        return jsonResponse({ ok: true, type: entry.type, restoredFrom: entry.timestamp });
      }

      // List Media
      if (path === '/api/admin/media' && method === 'GET') {
        const items = (await kvGetEncryptedJson(env, 'media:index')) || [];
        return jsonResponse({ items });
      }

      // Upload Media (Magic-byte verified + AES-256-GCM encrypted at rest)
      if (path === '/api/admin/media' && method === 'POST') {
        let formData;
        try {
          formData = await request.formData();
        } catch {
          return jsonResponse({ error: 'Expected multipart/form-data upload' }, 400);
        }

        const file = formData.get('file');
        if (!file || typeof file === 'string') {
          return jsonResponse({ error: 'No file provided in "file" field' }, 400);
        }

        const buffer = await file.arrayBuffer();
        if (buffer.byteLength > MAX_UPLOAD_BYTES) {
          return jsonResponse({ error: 'File exceeds the 10 MB upload limit.' }, 413);
        }

        const rawBytes = new Uint8Array(buffer);
        const verifiedType = detectVerifiedFileType(rawBytes);
        if (!verifiedType) {
          return jsonResponse(
            {
              error:
                'File signature rejected. Only verified PNG, JPEG, WebP, GIF images and PDF documents are allowed (SVG is blocked for XSS protection).',
            },
            400
          );
        }

        const id = generateId(16);
        const filename = sanitizeFilename(file.name);
        const uploadedAt = new Date().toISOString();
        const item = {
          id,
          filename,
          contentType: verifiedType,
          size: rawBytes.byteLength,
          url: `/api/media/${id}`,
          uploadedAt,
        };

        const secret = getMasterSecret(env);
        let storedBytes = rawBytes;
        const metadata = { filename, contentType: verifiedType, size: rawBytes.byteLength, uploadedAt };
        if (secret) {
          const { iv, ct } = await encryptBytes(rawBytes, secret, 'portfolio-kv-media-v1');
          storedBytes = ct;
          metadata.enc = 'AES-256-GCM:v1';
          metadata.iv = base64UrlEncode(iv);
        }

        await env.PORTFOLIO_KV.put(`media:file:${id}`, storedBytes, { metadata });

        const existing = (await kvGetEncryptedJson(env, 'media:index')) || [];
        await kvPutEncryptedJson(env, 'media:index', [item, ...existing]);
        await recordAuditEvent(env, request, 'MEDIA_UPLOADED', {
          username: session.sub,
          filename,
          contentType: verifiedType,
          size: rawBytes.byteLength,
        });

        return jsonResponse({ ok: true, item }, 201);
      }

      // Delete Media
      if (path.startsWith('/api/admin/media/') && method === 'DELETE') {
        const mediaId = path.slice('/api/admin/media/'.length).trim();
        if (!mediaId || !/^[a-f0-9]{16,64}$/i.test(mediaId)) {
          return jsonResponse({ error: 'Invalid media ID' }, 400);
        }
        await env.PORTFOLIO_KV.delete(`media:file:${mediaId}`);
        const existing = (await kvGetEncryptedJson(env, 'media:index')) || [];
        const filtered = existing.filter((m) => m.id !== mediaId);
        await kvPutEncryptedJson(env, 'media:index', filtered);
        await recordAuditEvent(env, request, 'MEDIA_DELETED', { username: session.sub, mediaId });
        return jsonResponse({ ok: true, deletedId: mediaId });
      }

      return jsonResponse({ error: 'Unknown admin API endpoint' }, 404);
    }

    // Any unmatched /api/* route should return 404 JSON rather than SPA index.html
    if (path.startsWith('/api/') && !path.endsWith('.json')) {
      return jsonResponse({ error: 'API endpoint not found' }, 404);
    }

    // ─── Static Assets & SPA Fallback ─────────────────────────────────────
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not Found', { status: 404, headers: getApiSecurityHeaders() });
  },
};
