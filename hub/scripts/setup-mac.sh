#!/usr/bin/env bash
# One-shot Claude Hub setup for macOS: installs tmux/Postgres/Node if needed, creates the database,
# installs dependencies, installs the login service (with session restore + daily backups) and runs `hub doctor`.
# Safe to run again: every step skips what is already done.
set -euo pipefail

HUB_DIR="$(cd "$(dirname "$0")/.." && pwd)"
say() { printf '\n\033[1m== %s\033[0m\n' "$*"; }

if [[ "$(uname)" != "Darwin" ]]; then
  echo "This script is for macOS. On Linux: install tmux, postgresql and node 20+, then run: node src/cli.js doctor && node src/cli.js service install"
  exit 1
fi

say "Homebrew"
if ! command -v brew >/dev/null 2>&1; then
  for b in /opt/homebrew/bin/brew /usr/local/bin/brew; do [[ -x $b ]] && eval "$($b shellenv)" && break; done
fi
if ! command -v brew >/dev/null 2>&1; then
  echo "Homebrew is not installed. Install it first (it asks for your password):"
  echo '  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"'
  echo "then run this script again."
  exit 1
fi
echo "ok: $(brew --version | head -1)"

say "tmux, Node, Postgres"
need=()
command -v tmux >/dev/null 2>&1 || need+=(tmux)
if ! command -v node >/dev/null 2>&1 || (( $(node -p 'process.versions.node.split(".")[0]') < 20 )); then need+=(node); fi
PG_PREFIX="$(brew --prefix)/opt/postgresql@16"
if ! command -v psql >/dev/null 2>&1 && [[ ! -x "$PG_PREFIX/bin/psql" ]]; then need+=(postgresql@16); fi
if (( ${#need[@]} )); then brew install "${need[@]}"; else echo "ok: already installed"; fi
# postgresql@16 is keg-only: put its tools (psql, pg_dump) on PATH for this script and for the service.
[[ -d "$PG_PREFIX/bin" ]] && export PATH="$PG_PREFIX/bin:$PATH"

say "Start Postgres (and at every login)"
if [[ -d "$PG_PREFIX" ]]; then brew services start postgresql@16 >/dev/null 2>&1 || true; fi
for _ in $(seq 1 30); do pg_isready -q -h localhost && break; sleep 1; done
pg_isready -h localhost || { echo "Postgres did not start; check: brew services list"; exit 1; }

say "Database"
if psql -h localhost -d postgres -tAc "select 1 from pg_roles where rolname='hub'" | grep -q 1; then
  echo "ok: role hub exists"
else
  psql -h localhost -d postgres -qc "CREATE USER hub WITH PASSWORD 'hub'"
  echo "created role hub"
fi
if psql -h localhost -d postgres -tAc "select 1 from pg_database where datname='hub'" | grep -q 1; then
  echo "ok: database hub exists"
else
  psql -h localhost -d postgres -qc "CREATE DATABASE hub OWNER hub"
  echo "created database hub"
fi

say "Claude Code"
if command -v claude >/dev/null 2>&1; then
  echo "ok: $(claude --version)"
else
  npm install -g @anthropic-ai/claude-code
  echo "Installed. Run 'claude' once in a terminal to log in, then run this script again."
fi

say "Hub dependencies"
cd "$HUB_DIR"
npm install --no-audit --no-fund
npm link >/dev/null 2>&1 && echo "'hub' command is on your PATH" || echo "(npm link failed; use 'node src/cli.js' instead of 'hub')"

say "Login service (restarts on crash, restores sessions after reboot, daily backups)"
node src/cli.js service install
sleep 3

say "Check"
node src/cli.js doctor || true

cat <<EOF

Next:
  • Open the link above on your phone (same Wi-Fi, or install Tailscale on both for anywhere access).
  • Start the orchestrator:   cd "$HUB_DIR" && npm run boss
  • Optional voice for the phone: put OPENAI_API_KEY=... in $HUB_DIR/.env, then: hub service install
EOF
