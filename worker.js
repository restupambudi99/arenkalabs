import { handleAI } from './ai.js';
import { handleProductLink } from './product-link.js';

const json = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
const b64 = (s) =>
  Uint8Array.from(
    atob(
      s
        .replace(/-/g, "+")
        .replace(/_/g, "/")
        .padEnd(Math.ceil(s.length / 4) * 4, "="),
    ),
    (c) => c.charCodeAt(0),
  );
const decode = (s) => JSON.parse(new TextDecoder().decode(b64(s)));
const jwksCache = new Map();
export async function verifyAccess(request, env, fetcher = fetch) {
  const team = String(env.ACCESS_TEAM_DOMAIN || "")
    .replace(/^https:\/\//, "")
    .replace(/\/$/, "");
  if (!/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(team) || !env.ACCESS_AUD)
    throw Error("Access belum dikonfigurasi.");
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token || token.length > 16000)
    throw Error("Login Cloudflare Access diperlukan.");
  const parts = token.split(".");
  if (parts.length !== 3) throw Error("Token tidak valid.");
  const header = decode(parts[0]),
    payload = decode(parts[1]);
  const now = Date.now() / 1000;
  if (
    header.alg !== "RS256" ||
    typeof header.kid !== "string" ||
    payload.iss !== `https://${team}` ||
    !Number.isFinite(payload.exp) ||
    payload.exp <= now ||
    payload.nbf > now + 30 ||
    !payload.sub ||
    typeof payload.sub !== "string" ||
    !(Array.isArray(payload.aud) ? payload.aud : [payload.aud]).includes(
      env.ACCESS_AUD,
    )
  )
    throw Error("Token tidak valid atau kedaluwarsa.");
  let entry = jwksCache.get(team);
  if (!entry || entry.until < Date.now()) {
    const response = await fetcher(`https://${team}/cdn-cgi/access/certs`);
    if (!response.ok) throw Error("Verifikasi identitas tidak tersedia.");
    entry = { keys: (await response.json()).keys, until: Date.now() + 300000 };
    jwksCache.set(team, entry);
  }
  const jwk = entry.keys.find((k) => k.kid === header.kid && k.kty === "RSA");
  if (!jwk) throw Error("Kunci verifikasi tidak ditemukan.");
  const key = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"],
  );
  if (
    !(await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      key,
      b64(parts[2]),
      new TextEncoder().encode(parts[0] + "." + parts[1]),
    ))
  )
    throw Error("Tanda tangan token tidak valid.");
  return payload.sub;
}
export function validState(state) {
  return (
    state &&
    typeof state === "object" &&
    ["products", "gallery", "plan"].every(
      (k) => Array.isArray(state[k]) && state[k].length <= 1000,
    ) &&
    state.products.every(
      (p) => p && typeof p.id === "string" && typeof p.name === "string",
    ) &&
    state.gallery.every(
      (g) =>
        g &&
        typeof g.id === "string" &&
        Array.isArray(g.sections) &&
        Array.isArray(g.tips),
    ) &&
    state.plan.every(
      (p) => p && typeof p.topic === "string" && typeof p.format === "string",
    )
  );
}
export async function handleState(request, env, owner) {
  if (!env.DB) return json({ error: "Database belum terhubung." }, 503);
  if (request.method === "GET") {
    const row = await env.DB.prepare(
      "SELECT payload, revision FROM workspace_state WHERE owner = ?",
    )
      .bind(owner)
      .first();
    return json({
      state: row
        ? JSON.parse(row.payload)
        : { products: [], gallery: [], plan: [] },
      revision: row?.revision || null,
    });
  }
  if (request.method !== "PUT")
    return json({ error: "Metode tidak didukung." }, 405);
  const origin = request.headers.get("Origin");
  if (origin !== new URL(request.url).origin)
    return json({ error: "Origin tidak diizinkan." }, 403);
  if (!request.headers.get("Content-Type")?.startsWith("application/json"))
    return json({ error: "Gunakan JSON." }, 415);
  if (Number(request.headers.get("Content-Length")) > 5e6)
    return json({ error: "Data melebihi 5 MB." }, 413);
  const text = await request.text();
  if (new TextEncoder().encode(text).length > 5e6)
    return json({ error: "Data melebihi 5 MB." }, 413);
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return json({ error: "JSON tidak valid." }, 400);
  }
  if (
    !validState(data.state) ||
    !(data.revision === null || typeof data.revision === "string")
  )
    return json({ error: "Struktur data tidak valid." }, 400);
  const payload = JSON.stringify({
    products: data.state.products,
    gallery: data.state.gallery,
    plan: data.state.plan,
    writingStyle: Object.fromEntries(
      ['nickname','greeting','emoji','tone','character','niche','banned','example']
        .filter(key => typeof data.state.writingStyle?.[key] === 'string')
        .map(key => [key, data.state.writingStyle[key].slice(0,5000)]),
    ),
  });
  const revision = crypto.randomUUID();
  const query =
    data.revision === null
      ? env.DB.prepare(
          "INSERT INTO workspace_state (owner, payload, revision) VALUES (?, ?, ?) ON CONFLICT(owner) DO NOTHING",
        ).bind(owner, payload, revision)
      : env.DB.prepare(
          "UPDATE workspace_state SET payload = ?, revision = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE owner = ? AND revision = ?",
        ).bind(payload, revision, owner, data.revision);
  const result = await query.run();
  if (!result.meta.changes)
    return json(
      { error: "Data cloud berubah. Muat ulang sebelum menyimpan." },
      409,
    );
  return json({ revision });
}
export async function authenticate(request, env) {
  // Jika Access dipilih, kegagalan JWT tidak boleh berpindah ke metode lain.
  if (env.ACCESS_TEAM_DOMAIN || env.ACCESS_AUD) {
    return 'access:' + await verifyAccess(request, env);
  }
  if (!env.CMS) throw Error('Login belum tersedia.');
  const identity = await env.CMS.fetch(new Request('https://cms.internal/api/identity', {
    headers: { Cookie: request.headers.get('Cookie') || '' },
  }));
  if (!identity.ok) throw Error('Login EmDash diperlukan.');
  const user = await identity.json();
  if (typeof user.id !== 'string' || !user.id || user.id.length > 256) throw Error('Identitas tidak valid.');
  return 'emdash:' + user.id;
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname === "/api/health")
        return json({
          ok: true,
          service: "arenkalabs",
          storage: env.DB ? "configured" : "unconfigured",
          cms: env.CMS ? "configured" : "unconfigured",
        });
      if (
        url.pathname === "/cms" ||
        url.pathname.startsWith("/cms/") ||
        url.pathname.startsWith("/_emdash/") ||
        url.pathname.startsWith("/_astro/")
      ) {
        if (!env.CMS)
          return new Response("CMS EmDash belum terhubung.", { status: 503 });
        if (url.pathname === "/cms" || url.pathname === "/cms/")
          return Response.redirect(url.origin + "/_emdash/admin", 302);
        if (url.pathname.startsWith('/cms/')) {
          const target = new URL(url);
          target.pathname = target.pathname.slice(4);
          return env.CMS.fetch(new Request(target, request));
        }
        return env.CMS.fetch(request);
      }
      if (url.pathname.startsWith("/api/")) {
        if (url.pathname === "/api/editorial") {
          if (!env.CMS) return json({ error: "CMS EmDash belum terhubung." }, 503);
          return env.CMS.fetch(new Request('https://cms.internal/api/editorial'));
        }
        let owner;
        try {
          owner = await authenticate(request, env);
        } catch {
          return json(
            {
              error:
                "Masuk melalui CMS EmDash untuk menggunakan penyimpanan cloud.",
            },
            401,
          );
        }
        if (url.pathname === "/api/state")
          return await handleState(request, env, owner);
        if (url.pathname === "/api/ai")
          return await handleAI(request, env, owner);
        if (url.pathname === "/api/product-link")
          return await handleProductLink(request);
        return json({ error: "Endpoint tidak ditemukan." }, 404);
      }
      const response = await env.ASSETS.fetch(request);
      const headers = new Headers(response.headers);
      headers.set("X-Content-Type-Options", "nosniff");
      headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
      headers.set(
        "Content-Security-Policy",
        "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
      );
      return new Response(response.body, { status: response.status, headers });
    } catch {
      return json({ error: "Layanan sementara tidak tersedia." }, 503);
    }
  },
};
