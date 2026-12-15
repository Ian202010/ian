// Integration test: real tmux + test/fake-claude.js (never the real claude).
// Covers spawn → dialog auto-accept → channel delivery → reply, then reboot restore with --resume, then stop.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

const here = path.dirname(fileURLToPath(import.meta.url));
const claudeDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hub-claude-'));
process.env.HUB_CLAUDE_BIN = path.join(here, 'fake-claude.js');
process.env.HUB_TMUX_PREFIX = `hubtest${process.pid}-`;
process.env.CLAUDE_CONFIG_DIR = claudeDir;
process.env.HUB_CLAUDE_ARGS = '';

let haveTmux = true;
try { execFileSync('tmux', ['-V']); } catch { haveTmux = false; }

const { ensureSchema, pool } = await import('../src/db.js');
const ops = await import('../src/ops.js');
const tmux = await import('../src/tmux.js');

const NAME = `tm${process.pid}`;
const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'hub-cwd-'));

const waitFor = async (fn, ms = 20_000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) { const v = await fn(); if (v) return v; await new Promise((r) => setTimeout(r, 200)); }
  throw new Error('timed out');
};
const replyWith = (text) => waitFor(async () => (await ops.getMessages({ with: NAME, limit: 50 }))
  .find((m) => m.from_name === NAME && m.body === text));

before(async () => { await ensureSchema(); });
after(async () => {
  try { execFileSync('tmux', ['kill-session', '-t', `=${process.env.HUB_TMUX_PREFIX}${NAME}`], { stdio: 'ignore' }); } catch {}
  await pool.query('DELETE FROM messages WHERE from_name=$1 OR to_name=$1', [NAME]);
  await pool.query('DELETE FROM sessions WHERE name=$1', [NAME]);
  await pool.end();
  fs.rmSync(claudeDir, { recursive: true, force: true });
  fs.rmSync(cwd, { recursive: true, force: true });
});

test('spawn, deliver the prompt, get a reply', { skip: !haveTmux && 'tmux not installed' }, async () => {
  const r = await tmux.spawnSession({ name: NAME, cwd, prompt: 'hello there', args: '--fake-flag' });
  assert.equal(r.resumed, false);
  await r.startup;
  assert.equal((await ops.getSession(NAME)).status, 'online');
  await replyWith('echo: hello there');
  const s = await ops.getSession(NAME);
  assert.match(s.claude_session_id, /^[0-9a-f-]{36}$/);
  assert.equal(s.args, '--fake-flag');
  const screen = await tmux.captureScreen(NAME);
  assert.match(screen, new RegExp(`--session-id ${s.claude_session_id}`));
  assert.match(screen, /--fake-flag/);
});

test('after a "reboot", restore resumes the same conversation', { skip: !haveTmux && 'tmux not installed' }, async () => {
  const { claude_session_id: id } = await ops.getSession(NAME);
  // Simulate a reboot: tmux is gone, the row still says online.
  execFileSync('tmux', ['kill-session', '-t', `=${process.env.HUB_TMUX_PREFIX}${NAME}`]);
  assert.equal(await tmux.hasTmux(NAME), false);
  // Claude Code would have saved the transcript here.
  fs.mkdirSync(path.join(claudeDir, 'projects', 'x'), { recursive: true });
  fs.writeFileSync(path.join(claudeDir, 'projects', 'x', `${id}.jsonl`), '{}\n');

  const [r] = await tmux.restoreSessions({ only: [NAME], log: () => {} });
  assert.ok(r, 'session was restored');
  assert.equal(r.resumed, true);
  await r.startup;
  assert.equal((await ops.getSession(NAME)).status, 'online');
  const screen = await tmux.captureScreen(NAME);
  assert.match(screen, new RegExp(`--resume ${id}`));
  assert.match(screen, /--fake-flag/, 'original args are kept');
  assert.equal((await ops.getSession(NAME)).claude_session_id, id);

  await ops.sendMessage({ from: 'user', to: NAME, body: 'still there?' });
  await replyWith('echo: still there?');

  // Already running: a second restore is a no-op.
  assert.equal((await tmux.restoreSessions({ only: [NAME], log: () => {} })).length, 0);
});

test('stopped sessions are not restored', { skip: !haveTmux && 'tmux not installed' }, async () => {
  await tmux.stopSession(NAME);
  assert.equal((await ops.getSession(NAME)).status, 'stopped');
  assert.equal((await tmux.restoreSessions({ only: [NAME], log: () => {} })).length, 0);
  assert.equal(await tmux.hasTmux(NAME), false);
});
