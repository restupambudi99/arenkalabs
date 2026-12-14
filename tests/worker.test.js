import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { verifyAccess, handleState, authenticate } from "../worker.js";
const encode = (x) => Buffer.from(JSON.stringify(x)).toString("base64url");
test('AI dan pembaca link wajib memakai identitas sesi', async () => {
  for(const path of ['/api/ai','/api/product-link']) {
    const response = await worker.fetch(new Request('https://labs.test'+path,{method:'POST',headers:{Origin:'https://labs.test','Content-Type':'application/json'},body:'{}'}),{});
    assert.equal(response.status,401);
  }
});
test('profil tulisan disinkron dengan whitelist tanpa API key', async () => {
  let values;
  const DB={prepare:()=>({bind(...args){values=args;return this;},run:async()=>({meta:{changes:1}})})};
  const request=new Request('https://labs.test/api/state',{method:'PUT',headers:{Origin:'https://labs.test','Content-Type':'application/json'},body:JSON.stringify({revision:null,state:{products:[],gallery:[],plan:[],apiKey:'DO_NOT_STORE',writingStyle:{nickname:'Kreator',tone:'Santai',example:'contoh',apiKey:'DO_NOT_STORE'}}})});
  assert.equal((await handleState(request,{DB},'owner')).status,200);
  const saved=JSON.parse(values[1]);assert.deepEqual(saved.writingStyle,{nickname:'Kreator',tone:'Santai',example:'contoh'});assert.equal(JSON.stringify(saved).includes('DO_NOT_STORE'),false);
});
test('Proxy CMS mempertahankan cookie, body, Origin dan menghapus prefix saja', async () => {
  let proxied;
  const CMS = { fetch: async req => { proxied = req; return new Response('ok', {headers:{'Set-Cookie':'session=opaque; Secure; HttpOnly'}}); } };
  const response = await worker.fetch(new Request('https://labs.test/cms/bootstrap?x=1', {
    method:'POST', headers:{Origin:'https://labs.test',Cookie:'existing=1'},body:'operator-key'
  }), {CMS});
  assert.equal(proxied.url, 'https://labs.test/bootstrap?x=1');
  assert.equal(proxied.headers.get('Origin'), 'https://labs.test');
  assert.equal(proxied.headers.get('Cookie'), 'existing=1');
  assert.equal(await proxied.text(), 'operator-key');
  assert.match(response.headers.get('Set-Cookie'), /HttpOnly/);
});
test('Sesi EmDash dibaca dari service tepercaya; header identitas klien tidak dipercaya', async () => {
  const request = new Request('https://labs.test/api/state', { headers: {Cookie: 'session=opaque', 'X-User-Id': 'attacker'} });
  let received;
  const CMS = { fetch: async req => { received = req; return Response.json({id: 'cms-user'}); } };
  assert.equal(await authenticate(request, {CMS}), 'emdash:cms-user');
  assert.equal(received.headers.get('Cookie'), 'session=opaque');
  assert.equal(received.headers.has('X-User-Id'), false);
  await assert.rejects(() => authenticate(request, {CMS: {fetch: async()=>Response.json({}, {status:401})}}));
  await assert.rejects(() => authenticate(request, {CMS, ACCESS_AUD:'configured-but-incomplete'}));
});
test("API privat gagal tertutup tanpa identitas, health tersedia", async () => {
  assert.equal(
    (await worker.fetch(new Request("https://labs.test/api/state"), {})).status,
    401,
  );
  assert.equal(
    (await worker.fetch(new Request("https://labs.test/api/health"), {}))
      .status,
    200,
  );
});
test("JWT diverifikasi signature issuer audience expiry", async () => {
  const keys = await crypto.subtle.generateKey(
    {
      name: "RSASSA-PKCS1-v1_5",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true,
    ["sign", "verify"],
  );
  const jwk = await crypto.subtle.exportKey("jwk", keys.publicKey);
  jwk.kid = "test";
  const env = {
    ACCESS_TEAM_DOMAIN: "arenka-test.cloudflareaccess.com",
    ACCESS_AUD: "test-aud",
  };
  const payload = {
    sub: "owner-1",
    iss: "https://" + env.ACCESS_TEAM_DOMAIN,
    aud: ["test-aud"],
    exp: Date.now() / 1000 + 600,
  };
  const token = async (p) => {
    const body = encode({ alg: "RS256", kid: "test" }) + "." + encode(p);
    return (
      body +
      "." +
      Buffer.from(
        await crypto.subtle.sign(
          "RSASSA-PKCS1-v1_5",
          keys.privateKey,
          new TextEncoder().encode(body),
        ),
      ).toString("base64url")
    );
  };
  const req = async (p) =>
    new Request("https://labs.test/api/state", {
      headers: { "Cf-Access-Jwt-Assertion": await token(p) },
    });
  const fetcher = async () => Response.json({ keys: [jwk] });
  assert.equal(await verifyAccess(await req(payload), env, fetcher), "owner-1");
  for (const bad of [
    { ...payload, exp: 1 },
    { ...payload, iss: "https://evil.test" },
    { ...payload, aud: ["bad"] },
  ])
    await assert.rejects(() =>
      req(bad).then((r) => verifyAccess(r, env, fetcher)),
    );
  const signed = await token(payload);
  const forged = signed.split(".");
  forged[1] = encode({ ...payload, sub: "owner-2" });
  await assert.rejects(() =>
    verifyAccess(
      new Request("https://labs.test", {
        headers: { "Cf-Access-Jwt-Assertion": forged.join(".") },
      }),
      env,
      fetcher,
    ),
  );
});
test("Revisi stale tidak menimpa cloud dan owner diikat dari sesi", async () => {
  let bindings;
  const DB = {
    prepare: () => ({
      bind(...args) {
        bindings = args;
        return this;
      },
      run: async () => ({ meta: { changes: 0 } }),
    }),
  };
  const req = new Request("https://labs.test/api/state", {
    method: "PUT",
    headers: {
      Origin: "https://labs.test",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      owner: "attacker",
      state: { products: [], gallery: [], plan: [] },
      revision: "stale",
    }),
  });
  assert.equal((await handleState(req, { DB }, "verified-owner")).status, 409);
  assert.equal(bindings[2], "verified-owner");
});
test("CSRF request dan payload invalid ditolak", async () => {
  const DB = {};
  const r = await handleState(
    new Request("https://labs.test/api/state", {
      method: "PUT",
      headers: { Origin: "https://evil.test" },
    }),
    { DB },
    "a",
  );
  assert.equal(r.status, 403);
});
