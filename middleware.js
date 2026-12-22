import { NextResponse } from 'next/server';

// M4: In-memory tiered rate limiter (fixed window)
// WARNING: In-memory rate limiting is ineffective on Vercel serverless.
// Each cold start creates a fresh Map, so attackers can bypass limits by
// waiting for instance recycling or hitting different edge functions.
// This layer is only a cheap coarse throttle (a DB round-trip per request would
// be too costly). Security-relevant limits — login / email login / credential
// validation / setup — use the shared Supabase counters in lib/rate-limit.js.
const hits = new Map();
const TIERS = {
  auth:   { window: 60_000, max: 10 },   // 認証系: 10 req/min
  token:  { window: 60_000, max: 20 },   // トークン取得: 20 req/min（10分キャッシュ前提。複数タブ/リロード/StrictModeでも詰まらない値）
  write:  { window: 60_000, max: 40 },   // 書き込み系: 40 req/min
  global: { window: 60_000, max: 120 },  // 全API: 120 req/min
};

// Periodic cleanup every 5 minutes to prevent unbounded growth
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of hits) {
    if (now - v.s > TIERS[v.t]?.window ?? 60_000) hits.delete(k);
  }
}, 5 * 60 * 1000);

function checkRateLimit(ip, tier) {
  const cfg = TIERS[tier];
  const key = `${ip}:${tier}`;
  const now = Date.now();
  let rec = hits.get(key);
  if (!rec || now - rec.s > cfg.window) {
    rec = { s: now, c: 0, t: tier };
    hits.set(key, rec);
  }
  rec.c++;
  return rec.c <= cfg.max;
}

// ログイン任意化: 誰が見ても同じ結果を返す公開 GET。ここに載せたパスだけは /api 共通の
// private, no-store を付けず、ルートが付ける Cache-Control（public, s-maxage=…。lib/public-api.js の publicCache）を生かす。
// 見る人で結果が変わるルート（掲示板・音楽・学園祭など）は絶対に載せないこと。
const PUBLIC_CACHEABLE = new Set([
  '/api/settings',
  '/api/announcements',
  '/api/exams',
  '/api/train/departures',
  '/api/train/search',
  '/api/gym/announcements',
  '/api/data/syllabus-search',
  '/api/data/grading-search',
  '/api/data/textbook-search',
  '/api/data/reg-courses',
  '/api/data/reg-sections',
  '/api/data/free-rooms',
  '/api/career',
]);

function getTier(pathname, method) {
  if (pathname === '/api/auth/token' || pathname === '/api/auth/token/refresh') return 'token'; // トークン取得は厳しく制限
  if (pathname.startsWith('/api/auth/')) return 'auth';
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) return 'write';
  return null;
}

export function middleware(request) {
  const pathname = request.nextUrl.pathname;
  const isApi = pathname.startsWith('/api/');
  // Portal proxy pages are displayed inside a same-origin iframe
  const isPortalPage = pathname.startsWith('/api/portal/page') || pathname.startsWith('/api/portal/proxy');
  // /embed/* は機能紹介ページ(/features)内に同一オリジン限定で埋め込むデモ専用ルート。
  // frame-ancestors 'self' なので外部サイトからの clickjacking は不可。本体(/)の DENY は据え置き。
  const isFramablePage = isPortalPage || pathname.startsWith('/embed');
  // /pitch/* は public/pitch/ に置いた発表スライド（1ファイル完結のHTML）。ログイン不要で誰でも見られる。
  // 静的ファイルなので nonce を付けられず、中のインライン script は通常の CSP では止まる。このパスだけ別の CSP にする。
  const isPitchPage = pathname.startsWith('/pitch/');

  // M4: Rate limit API endpoints (tiered)
  // 開発環境ではスキップ（ローカルは攻撃対象でなく、HMR/StrictMode二重実行/頻繁な
  // リロードで token 等の制限を即枯渇させて開発を妨げるため）。
  if (isApi && process.env.NODE_ENV !== 'development') {
    // H11: Prefer x-real-ip (set by Vercel/trusted proxy, not spoofable)
    const ip = request.headers.get('x-real-ip')
      || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      || '127.0.0.1';
    // Check global limit first
    if (!checkRateLimit(ip, 'global')) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }
    // Check tier-specific limit (auth / write)
    const tier = getTier(pathname, request.method);
    if (tier && !checkRateLimit(ip, tier)) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }
  }

  // M3: CSRF — verify Origin header for mutating API requests
  // Allow Capacitor native origins (capacitor://localhost, https://localhost)
  const CAPACITOR_ORIGINS = ['capacitor://localhost', 'https://localhost', 'http://localhost'];
  // /api/agent/v1/* は外部 AI エージェント用。Cookie を一切見ず Bearer トークンだけで認証するので CSRF は成り立たない
  const isAgentApi = pathname.startsWith('/api/agent/v1/');
  if (isApi && !isAgentApi && ['POST', 'PATCH', 'PUT', 'DELETE'].includes(request.method)) {
    const origin = request.headers.get('origin');
    if (!origin) {
      // Reject requests without Origin header to prevent CSRF via form submissions
      // or other mechanisms that may strip the Origin header.
      // Exception: allow same-origin requests without Origin (some browsers on same-site navigations)
      const secFetchSite = request.headers.get('sec-fetch-site');
      if (secFetchSite && secFetchSite !== 'same-origin') {
        return NextResponse.json({ error: 'Origin header required' }, { status: 403 });
      }
    } else if (!CAPACITOR_ORIGINS.includes(origin)) {
      try {
        const originHost = new URL(origin).host;
        const host = request.headers.get('host');
        if (originHost !== host) {
          return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
        }
      } catch {
        return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
      }
    }
  }

  // CORS: Allow Capacitor native app origins
  const reqOrigin = request.headers.get('origin');
  const isCapacitorOrigin = reqOrigin && CAPACITOR_ORIGINS.includes(reqOrigin);
  if (isCapacitorOrigin && isApi) {
    if (request.method === 'OPTIONS') {
      return new NextResponse(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': reqOrigin,
          'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Credentials': 'true',
          'Access-Control-Max-Age': '86400',
        },
      });
    }
  }

  // Generate nonce for CSP (allows Next.js inline scripts)
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');

  // バーチャルキャンパスの部屋サーバー（cf-walk-rooms。Cloudflare Workers の WebSocket）だけを接続先に足す。
  // 公開のときは NEXT_PUBLIC_WALK_ROOMS_URL（wss://…）のホスト、開発のときは手元の wrangler dev（8799 番）
  let walkRoomsSrc = '';
  try {
    // 既定は公開の部屋サーバー（campus-sns/views/VirtualCampusView.jsx の WALK_ROOMS_URL と同じ）
    const u = new URL(process.env.NEXT_PUBLIC_WALK_ROOMS_URL || 'wss://isct-walk-rooms.learnguages-poly.workers.dev');
    if (u && (u.protocol === 'wss:' || u.protocol === 'ws:')) walkRoomsSrc += ` ${u.protocol}//${u.host}`;
  } catch { /* 形のちがう値は足さない */ }
  if (process.env.NODE_ENV === 'development') walkRoomsSrc += ' ws://localhost:8799 ws://127.0.0.1:8799';

  // M1: Content-Security-Policy with nonce for inline scripts
  const cspValue = isPitchPage ? [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: blob:",
    "font-src 'self' data: https://fonts.gstatic.com",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'none'",
  ].join('; ') : [
    "default-src 'self'",
    // 'wasm-unsafe-eval': PDFツールのパスワード解除(qpdf WebAssembly)用。wasmのコンパイルのみ許可し、JSのevalは許可しない
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'wasm-unsafe-eval' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://fonts.googleapis.com",
    "img-src 'self' https: data: blob:",
    // 音楽機能: Supabase Storage の署名URLから音声を再生（media-src 未指定だと default-src にフォールバックしてブロックされる）
    "media-src 'self' blob: data: https://*.supabase.co",
    `connect-src 'self' https://*.supabase.co wss://*.supabase.co https://lms.s.isct.ac.jp https://api.open-meteo.com https://geocoding-api.open-meteo.com https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://fonts.googleapis.com https://fonts.gstatic.com https://server.arcgisonline.com https://tile.openstreetmap.org${walkRoomsSrc}`,
    "font-src 'self' data: https://fonts.gstatic.com https://cdnjs.cloudflare.com",
    // キャンパスナビの3D表示（MapLibre GL）は地図の処理を blob: の Web Worker で動かす
    "worker-src 'self' blob:",
    isFramablePage ? "frame-ancestors 'self'" : "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');

  // Pass nonce + CSP to Next.js via request headers.
  // Setting the CSP on the *request* header is what makes Next.js (1) inject the
  // nonce into all its <script> tags and (2) render the route dynamically, so the
  // per-request nonce matches in production builds (static pages would otherwise
  // ship without a nonce and be blocked by 'strict-dynamic'). x-nonce is kept for
  // any Server Component that wants to read it directly.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', cspValue);

  const res = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // Add CORS headers for Capacitor native app
  if (isCapacitorOrigin && isApi) {
    res.headers.set('Access-Control-Allow-Origin', reqOrigin);
    res.headers.set('Access-Control-Allow-Credentials', 'true');
  }

  // ユーザー固有データのキャッシュ防止（CDN/Edge で他人のレスポンスが配信されるのを防ぐ）
  // 公開 GET（PUBLIC_CACHEABLE）だけは除く。中身は誰が見ても同じで、Cache-Control はルートが付ける。
  if (isApi && !(request.method === 'GET' && PUBLIC_CACHEABLE.has(pathname))) {
    res.headers.set('Cache-Control', 'private, no-store, no-cache, must-revalidate');
    res.headers.set('Vary', 'Cookie');
  }

  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('Permissions-Policy', 'camera=(), microphone=(self), geolocation=(self)');

  res.headers.set('X-Frame-Options', isFramablePage ? 'SAMEORIGIN' : 'DENY');

  // M2: HSTS
  res.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains');

  // M1: Content-Security-Policy with nonce (same value set on the request headers above)
  res.headers.set('Content-Security-Policy', cspValue);

  // L4: Removed deprecated X-XSS-Protection header

  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|icons|favicon.ico).*)'],
};
