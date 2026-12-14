import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { handleState } from '../worker.js';

test('SQL migrasi: data antar pemilik terisolasi dan optimistic concurrency bekerja', async () => {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../migrations/0001_initial.sql', import.meta.url), 'utf8'));
  const DB = { prepare(sql) {
    const statement = sqlite.prepare(sql);
    return { bind(...args) {
      return {
        first: async () => statement.get(...args) ?? null,
        run: async () => ({ meta: { changes: Number(statement.run(...args).changes) } }),
      };
    } };
  } };
  const request = (state, revision) => new Request('https://labs.test/api/state', {
    method: 'PUT', headers: { Origin: 'https://labs.test', 'Content-Type': 'application/json' },
    body: JSON.stringify({ state, revision }),
  });
  const state = { products: [{ id: 'p1', name: 'Produk pemilik A' }], gallery: [], plan: [] };
  const save = await handleState(request(state, null), { DB }, 'owner-A');
  assert.equal(save.status, 200);
  const { revision } = await save.json();
  const get = () => new Request('https://labs.test/api/state');
  assert.deepEqual((await (await handleState(get(), { DB }, 'owner-B')).json()).state.products, []);
  assert.equal((await (await handleState(get(), { DB }, 'owner-A')).json()).state.products[0].name, 'Produk pemilik A');
  assert.equal((await handleState(request(state, null), { DB }, 'owner-A')).status, 409);
  assert.equal((await handleState(request(state, 'old-revision'), { DB }, 'owner-A')).status, 409);
  assert.equal((await handleState(request(state, revision), { DB }, 'owner-A')).status, 200);
  assert.equal((await handleState(request({ products: [], gallery: [], plan: [] }, null), { DB }, 'owner-B')).status, 200);
  sqlite.close();
});
