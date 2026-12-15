// Backups, .env loading and service-file generation.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { pool } from '../src/db.js';
import { backupNow, listBackups } from '../src/backup.js';
import { serviceFiles } from '../src/service.js';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hub-backup-'));
after(async () => { fs.rmSync(dir, { recursive: true, force: true }); await pool.end(); });

let havePgDump = true;
try { execFileSync(process.env.HUB_PG_DUMP || 'pg_dump', ['--version']); } catch { havePgDump = false; }

test('backups are written and pruned to the newest N', { skip: !havePgDump && 'pg_dump not installed' }, async () => {
  for (let i = 0; i < 3; i++) {
    const r = await backupNow({ dir, keep: 2 });
    assert.ok(r.bytes > 0);
    if (i < 2) await new Promise((res) => setTimeout(res, 1100)); // file names have one-second resolution
  }
  const list = await listBackups(dir);
  assert.equal(list.length, 2);
  // A custom-format dump starts with "PGDMP".
  assert.equal(fs.readFileSync(list[1].file).subarray(0, 5).toString(), 'PGDMP');
  assert.ok(!fs.readdirSync(dir).some((n) => n.endsWith('.partial')));
});

test('.env is loaded without overriding the real environment', () => {
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
  const out = execFileSync(process.execPath, ['--input-type=module', '-e', `
    import fs from 'node:fs';
    const f = ${JSON.stringify(path.join(root, '.env'))};
    const had = fs.existsSync(f) ? fs.readFileSync(f) : null;
    fs.writeFileSync(f, '# comment\\nHUB_T_A=one\\nexport HUB_T_B="two words"\\nHUB_T_C=keep # note\\nHUB_T_D=from-file\\n');
    try {
      await import(${JSON.stringify(path.join(root, 'src', 'env.js'))});
      console.log(JSON.stringify([process.env.HUB_T_A, process.env.HUB_T_B, process.env.HUB_T_C, process.env.HUB_T_D]));
    } finally { had ? fs.writeFileSync(f, had) : fs.rmSync(f); }
  `], { env: { ...process.env, HUB_T_D: 'from-env' }, encoding: 'utf8' });
  assert.deepEqual(JSON.parse(out), ['one', 'two words', 'keep', 'from-env']);
});

test('service file keeps tmux alive across hub restarts and restores sessions', () => {
  const svc = serviceFiles();
  assert.match(svc.content, /HUB_RESTORE/);
  if (svc.kind === 'systemd') {
    assert.match(svc.content, /^KillMode=process$/m);
    assert.match(svc.content, /^Restart=always$/m);
    assert.match(svc.content, /src\/server\.js"$/m);
  } else {
    assert.match(svc.content, /AbandonProcessGroup/);
    assert.match(svc.content, /<key>KeepAlive<\/key><true\/>/);
  }
});
