import { randomBytes } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Jalankan dari cms/. Kunci tidak pernah dicetak; file ini diabaikan Git.
const keyPath = new URL('../.bootstrap-token', import.meta.url);
let token;
try { token = (await readFile(keyPath, 'utf8')).trim(); }
catch (error) {
  if (error.code !== 'ENOENT') throw error;
  token = randomBytes(32).toString('base64url');
  await writeFile(keyPath, token, { mode: 0o600, flag: 'wx' });
}
const child = spawn(process.execPath, [
  fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url)),
  'secret', 'put', 'CMS_BOOTSTRAP_TOKEN', '--config', 'dist/server/wrangler.json',
], { stdio: ['pipe', 'inherit', 'inherit'] });
child.stdin.end(token);
child.on('exit', (code) => { process.exitCode = code ?? 1; });
