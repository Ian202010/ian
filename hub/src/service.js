// Install the hub server as a login/boot service: systemd --user on Linux, launchd on macOS.
// The service restarts the server if it crashes, and sets HUB_RESTORE=1 so sessions come back after a reboot.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { HUB_ROOT } from './db.js';

const NAME = 'claude-hub';
const LABEL = 'com.claudehub.hub';
const LOG = path.join(HUB_ROOT, 'data', 'hub.log');

const which = (bin) => {
  try { return execFileSync('sh', ['-c', `command -v ${bin}`], { encoding: 'utf8' }).trim() || null; } catch { return null; }
};

/** PATH for the service: the current PATH plus wherever node, claude and tmux live (services start with a bare PATH). */
function servicePath() {
  const dirs = [path.dirname(process.execPath)];
  for (const b of [process.env.HUB_CLAUDE_BIN || 'claude', 'tmux', 'pg_dump', 'ffmpeg']) { const p = which(b); if (p) dirs.push(path.dirname(p)); }
  dirs.push(...(process.env.PATH || '').split(':'), '/usr/local/bin', '/usr/bin', '/bin');
  if (process.platform === 'darwin') dirs.push('/opt/homebrew/bin');
  return [...new Set(dirs.filter(Boolean))].join(':');
}

const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function serviceFiles() {
  const node = process.execPath;
  const server = path.join(HUB_ROOT, 'src', 'server.js');
  if (process.platform === 'darwin') {
    const file = path.join(os.homedir(), 'Library', 'LaunchAgents', `${LABEL}.plist`);
    const content = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>${LABEL}</string>
  <key>ProgramArguments</key>
  <array><string>${xml(node)}</string><string>${xml(server)}</string></array>
  <key>WorkingDirectory</key><string>${xml(HUB_ROOT)}</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key><string>${xml(servicePath())}</string>
    <key>HUB_RESTORE</key><string>1</string>
  </dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>10</integer>
  <!-- Restarting the hub must not kill the tmux server it started (that would end every session). -->
  <key>AbandonProcessGroup</key><true/>
  <key>StandardOutPath</key><string>${xml(LOG)}</string>
  <key>StandardErrorPath</key><string>${xml(LOG)}</string>
</dict>
</plist>
`;
    return { kind: 'launchd', file, content };
  }
  const file = path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'), 'systemd', 'user', `${NAME}.service`);
  const content = `[Unit]
Description=Claude Hub (sessions, web UI, phone app API)
After=network-online.target

[Service]
Type=simple
WorkingDirectory=${HUB_ROOT}
ExecStart="${node}" "${server}"
Environment="PATH=${servicePath()}"
Environment=HUB_RESTORE=1
Restart=always
RestartSec=5
# Only stop the hub process itself: the tmux server (and every Claude session in it) must survive hub restarts.
KillMode=process

[Install]
WantedBy=default.target
`;
  return { kind: 'systemd', file, content };
}

const sh = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8' });
  return { ok: r.status === 0, out: `${r.stdout || ''}${r.stderr || ''}`.trim() || (r.error?.message ?? '') };
};

export function installService({ dryRun = false } = {}) {
  const svc = serviceFiles();
  if (dryRun) return `# ${svc.file}\n${svc.content}`;
  fs.mkdirSync(path.dirname(svc.file), { recursive: true });
  fs.mkdirSync(path.dirname(LOG), { recursive: true });
  fs.writeFileSync(svc.file, svc.content);
  const lines = [`wrote ${svc.file}`];
  if (svc.kind === 'launchd') {
    const domain = `gui/${process.getuid()}`;
    sh('launchctl', ['bootout', `${domain}/${LABEL}`]);
    const r = sh('launchctl', ['bootstrap', domain, svc.file]);
    lines.push(r.ok ? `loaded ${LABEL}; it starts at login and restarts if it crashes` : `launchctl bootstrap failed: ${r.out}`);
    lines.push(`logs: ${LOG}`);
    lines.push('Make sure Postgres starts at login too, e.g.  brew services start postgresql@16');
    lines.push('Tip: to start without anyone logging in, turn on automatic login, or install the plist as a LaunchDaemon (root).');
  } else {
    for (const args of [['daemon-reload'], ['enable', '--now', NAME], ['restart', NAME]]) {
      const r = sh('systemctl', ['--user', ...args]);
      if (!r.ok) { lines.push(`systemctl --user ${args.join(' ')} failed: ${r.out}`); break; }
    }
    const linger = sh('loginctl', ['enable-linger', os.userInfo().username]);
    lines.push(linger.ok
      ? 'enabled lingering: the hub starts at boot, before anyone logs in'
      : `could not enable lingering (${linger.out}). Run:  sudo loginctl enable-linger ${os.userInfo().username}`);
    lines.push(`logs: journalctl --user -u ${NAME} -f`);
    lines.push('Make sure Postgres starts at boot too:  sudo systemctl enable --now postgresql');
  }
  return lines.join('\n');
}

export function uninstallService() {
  const svc = serviceFiles();
  if (svc.kind === 'launchd') sh('launchctl', ['bootout', `gui/${process.getuid()}/${LABEL}`]);
  else sh('systemctl', ['--user', 'disable', '--now', NAME]);
  fs.rmSync(svc.file, { force: true });
  if (svc.kind === 'systemd') sh('systemctl', ['--user', 'daemon-reload']);
  return `removed ${svc.file} (tmux sessions keep running)`;
}

export function serviceStatus() {
  const svc = serviceFiles();
  if (!fs.existsSync(svc.file)) return { installed: false, kind: svc.kind, file: svc.file, detail: 'not installed' };
  const r = svc.kind === 'launchd'
    ? sh('launchctl', ['print', `gui/${process.getuid()}/${LABEL}`])
    : sh('systemctl', ['--user', 'is-active', NAME]);
  const running = svc.kind === 'launchd' ? /state = running/.test(r.out) : r.out === 'active';
  return { installed: true, kind: svc.kind, file: svc.file, running, detail: r.out.split('\n')[0] };
}
