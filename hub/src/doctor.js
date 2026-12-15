// `hub doctor`: check everything the hub needs and say how to fix what's missing.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { listBackups } from './backup.js';
import { DATABASE_URL, HUB_ROOT, ensureSchema, pool } from './db.js';
import { serviceStatus } from './service.js';
import { sttProvider } from './stt.js';

const version = (cmd, args = ['--version']) => {
  try { return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 15_000 }).trim().split('\n')[0]; } catch { return null; }
};

export async function doctor() {
  const checks = [];
  const ok = (name, detail) => checks.push({ level: 'ok', name, detail });
  const warn = (name, detail, fix) => checks.push({ level: 'warn', name, detail, fix });
  const fail = (name, detail, fix) => checks.push({ level: 'fail', name, detail, fix });

  const [maj] = process.versions.node.split('.').map(Number);
  if (maj >= 20) ok('node', process.version); else fail('node', process.version, 'install Node.js 20 or newer');

  const tmuxV = version('tmux', ['-V']);
  if (tmuxV) ok('tmux', tmuxV); else fail('tmux', 'not found', 'brew install tmux  /  sudo apt install tmux');

  const claudeBin = process.env.HUB_CLAUDE_BIN || 'claude';
  const claudeV = version(claudeBin);
  if (!claudeV) fail('claude', `${claudeBin} not found`, 'npm install -g @anthropic-ai/claude-code, then run `claude` once to log in');
  else {
    const m = claudeV.match(/(\d+)\.(\d+)\.(\d+)/);
    const n = m ? Number(m[1]) * 1e6 + Number(m[2]) * 1e3 + Number(m[3]) : 0;
    if (m && n < 2_001_234) warn('claude', claudeV, 'older than v2.1.234, which fixed channel permission relay details: claude update');
    else ok('claude', claudeV);
  }

  try {
    await ensureSchema();
    const { rows } = await pool.query(`SELECT current_setting('server_version') v,
      (SELECT count(*) FROM messages)::int msgs, (SELECT count(*) FROM tasks)::int tasks, (SELECT count(*) FROM sessions)::int sessions`);
    ok('postgres', `v${rows[0].v}: ${rows[0].msgs} messages, ${rows[0].tasks} tasks, ${rows[0].sessions} sessions`);
  } catch (e) {
    fail('postgres', `${e.message} (${DATABASE_URL.replace(/:[^:@/]+@/, ':***@')})`,
      'start Postgres and create the database: createuser -s hub -P (password hub) && createdb -O hub hub, or set DATABASE_URL');
  }

  const dumpV = version(process.env.HUB_PG_DUMP || 'pg_dump');
  const backups = await listBackups();
  if (!dumpV) warn('backups', 'pg_dump not found, so nightly backups cannot run', 'install the Postgres client tools');
  else if (process.env.HUB_BACKUP === '0') warn('backups', 'disabled (HUB_BACKUP=0)');
  else if (!backups.length) warn('backups', `${dumpV}; no backups yet`, 'the server makes one within a minute of starting; or run: hub backup');
  else ok('backups', `${backups.length} kept, newest ${backups.at(-1).at.toISOString()}`);

  const svc = serviceStatus();
  if (!svc.installed) warn('service', `not installed (${svc.kind})`, 'hub service install  (starts the hub at boot and restores sessions)');
  else if (!svc.running) warn('service', `installed but not running: ${svc.detail}`, svc.kind === 'systemd' ? 'journalctl --user -u claude-hub' : `see ${path.join(HUB_ROOT, 'data', 'hub.log')}`);
  else ok('service', `${svc.kind}, running`);

  const port = Number(process.env.HUB_PORT || 8787);
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/voice-config`, { signal: AbortSignal.timeout(3000) });
    if (res.status === 401 || res.ok) ok('server', `answering on port ${port}`);
    else warn('server', `port ${port} answered ${res.status}`);
  } catch {
    warn('server', `nothing listening on port ${port}`, 'npm start  (or hub service install)');
  }

  const stt = sttProvider();
  if (stt === 'openai') ok('voice', 'transcription via OpenAI');
  else if (stt === 'command') {
    const cmd = process.env.HUB_STT_CMD || '';
    ok('voice', `transcription via command: ${cmd}`);
    if (/whisper/.test(cmd) && !version('ffmpeg', ['-version'])) warn('ffmpeg', 'not found (the whisper.cpp script needs it)', 'brew install ffmpeg  /  sudo apt install ffmpeg');
  } else warn('voice', 'no transcription configured: phone push-to-talk will not work', 'set OPENAI_API_KEY, or HUB_STT_CMD (see scripts/stt-whisper-cpp.sh), in hub/.env');

  if (process.env.HUB_PUSH === '0') warn('push', 'disabled (HUB_PUSH=0)');
  else ok('push', 'Expo push enabled');
  if (process.env.EXPO_TOKEN) ok('app updates', 'EXPO_TOKEN set: sessions can ship phone app updates');
  else warn('app updates', 'EXPO_TOKEN not set: sessions cannot publish phone app updates', 'create a token at expo.dev and put EXPO_TOKEN=... in hub/.env');

  if (!fs.existsSync(path.join(HUB_ROOT, '.env'))) warn('.env', 'no hub/.env file (optional)', 'put settings like OPENAI_API_KEY there; the server, CLI and service all read it');

  const ips = Object.values(os.networkInterfaces()).flat().filter((i) => i && i.family === 'IPv4' && !i.internal).map((i) => i.address);
  const tok = process.env.HUB_TOKEN || (() => { try { return fs.readFileSync(path.join(HUB_ROOT, '.hub-token'), 'utf8').trim(); } catch { return null; } })();
  const links = ips.map((ip) => `http://${ip}:${port}/${tok ? `?token=${tok}` : ''}`);
  return { checks, links };
}

export function formatDoctor({ checks, links }) {
  const icon = { ok: '✓', warn: '!', fail: '✗' };
  const lines = checks.map((c) => `${icon[c.level]} ${c.name.padEnd(12)} ${c.detail}${c.fix ? `\n  ${''.padEnd(12)} → ${c.fix}` : ''}`);
  if (links.length) lines.push('', 'Open on your phone (same network or Tailscale):', ...links.map((l) => `  ${l}`));
  const failed = checks.filter((c) => c.level === 'fail').length;
  lines.push('', failed ? `${failed} problem(s) must be fixed.` : 'Ready.');
  return lines.join('\n');
}
