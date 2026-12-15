// Postgres backups: `pg_dump -Fc` into data/backups (or HUB_BACKUP_DIR), keeping the newest N.
// The hub server runs one automatically every HUB_BACKUP_HOURS (default 24); `hub backup` runs one now.
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { DATABASE_URL, HUB_ROOT } from './db.js';

const run = promisify(execFile);
export const BACKUP_DIR = path.resolve(process.env.HUB_BACKUP_DIR || path.join(process.env.HUB_DATA_DIR || path.join(HUB_ROOT, 'data'), 'backups'));
const KEEP = Math.max(1, Number(process.env.HUB_BACKUP_KEEP || 14));
const PG_DUMP = process.env.HUB_PG_DUMP || 'pg_dump';

const stamp = (d = new Date()) => d.toISOString().replace(/[-:]/g, '').replace(/\..*$/, '').replace('T', '-');

export async function listBackups(dir = BACKUP_DIR) {
  let names = [];
  try { names = await fs.readdir(dir); } catch { return []; }
  const out = [];
  for (const n of names.filter((n) => /^hub-\d{8}-\d{6}\.dump$/.test(n)).sort()) {
    const st = await fs.stat(path.join(dir, n));
    out.push({ file: path.join(dir, n), name: n, bytes: st.size, at: st.mtime });
  }
  return out;
}

/** Dump the database to a new file, then delete all but the newest `keep` dumps. */
export async function backupNow({ dir = BACKUP_DIR, keep = KEEP } = {}) {
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, `hub-${stamp()}.dump`);
  const tmp = `${file}.partial`;
  try {
    await run(PG_DUMP, ['--format=custom', '--no-owner', '--file', tmp, '--dbname', DATABASE_URL], { timeout: 30 * 60_000 });
    await fs.rename(tmp, file);
  } catch (e) {
    await fs.rm(tmp, { force: true });
    throw new Error(`pg_dump failed: ${(e.stderr || e.message).trim()}`);
  }
  const all = await listBackups(dir);
  const removed = [];
  for (const b of all.slice(0, Math.max(0, all.length - keep))) {
    await fs.rm(b.file, { force: true });
    removed.push(b.name);
  }
  const { size } = await fs.stat(file);
  return { file, bytes: size, removed };
}

/** Run a backup whenever the newest one is older than `hours`. Checks hourly. */
export function scheduleBackups({ hours = Number(process.env.HUB_BACKUP_HOURS || 24), log = console.log } = {}) {
  if (process.env.HUB_BACKUP === '0' || !(hours > 0)) return null;
  const tick = async () => {
    try {
      const newest = (await listBackups()).at(-1);
      if (newest && Date.now() - newest.at.getTime() < hours * 3600_000) return;
      const r = await backupNow();
      log(`[hub] backup written: ${r.file} (${Math.round(r.bytes / 1024)} KB)${r.removed.length ? `, pruned ${r.removed.length}` : ''}`);
    } catch (e) {
      log(`[hub] backup failed: ${e.message}`);
    }
  };
  setTimeout(tick, 60_000).unref();
  return setInterval(tick, 3600_000).unref();
}
