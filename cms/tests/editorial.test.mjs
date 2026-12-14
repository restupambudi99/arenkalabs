import test from 'node:test';
import assert from 'node:assert/strict';
import { publicEntries } from '../src/lib/editorial.mjs';
import { validateSeed } from 'emdash/seed';
import { readFile } from 'node:fs/promises';
import { isSetupComplete, matchesBootstrapToken } from '../src/lib/bootstrap.ts';
import { GET as identity } from '../src/pages/api/identity.ts';

test('draft dan arsip tidak masuk kontrak publik; metadata privat dibuang', () => {
  const entries = ['draft', 'published', 'archived'].map((status) => ({
    id: status, data: { status, title: 'Judul', body: 'Isi', author_id: 'privat', draft_revision_id: 'rahasia' },
  }));
  assert.deepEqual(publicEntries(entries), [{
    id: 'published', slug: 'published', title: 'Judul', summary: '', category: '', body: 'Isi',
  }]);
});

test('seed editorial sah menurut validator EmDash 1.7.1', async () => {
  const seed = JSON.parse(await readFile(new URL('../.emdash/seed.json', import.meta.url), 'utf8'));
  const result = validateSeed(seed);
  assert.equal(result.valid, true, JSON.stringify(result));
});

test('bootstrap gagal tertutup jika secret hilang atau salah', async () => {
  assert.equal(await matchesBootstrapToken('klien', undefined), false);
  assert.equal(await matchesBootstrapToken('salah', 'benar'), false);
  assert.equal(await matchesBootstrapToken('benar', 'benar'), true);
});

test('setup selesai hanya jika opsi benar dan pengguna aktif tersedia', async () => {
  let query;
  const db = value => ({ prepare(sql) { query = sql; return { first: async () => value }; } });
  assert.equal(await isSetupComplete(db({value:'true'})), true);
  assert.equal(await isSetupComplete(db({value:'"true"'})), true);
  assert.equal(await isSetupComplete(db({value:'false'})), false);
  assert.equal(await isSetupComplete(db(null)), false);
  assert.equal(await isSetupComplete(db({value:'invalid JSON'})), false);
  assert.equal(await isSetupComplete({prepare(){throw Error('database unavailable');}}), false);
  assert.match(query, /EXISTS \(SELECT 1 FROM users WHERE disabled = 0\)/);
});

test('identity menolak tanpa sesi dan akun nonaktif, hanya mengirim id', async () => {
  assert.equal((await identity({ locals: {} })).status, 401);
  assert.equal((await identity({ locals: { user: { id: 'u1', disabled: true } } })).status, 401);
  const response = await identity({ locals: { user: { id: 'u1', email: 'privat' } } });
  assert.deepEqual(await response.json(), { id: 'u1' });
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
});
