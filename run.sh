#!/usr/bin/env bash
set -e

# ============================================================
# SubHive — One-Command Startup Script
# Kills any existing processes on ports 5000 & 5173,
# installs deps, seeds the super admin, and starts both
# server + client.
# ============================================================

RED='\033[0;31m'
GREEN='\033[0;32m'
AMBER='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log()  { echo -e "${BLUE}[SubHive]${NC} $1"; }
ok()   { echo -e "${GREEN}[✓]${NC} $1"; }
warn() { echo -e "${AMBER}[!]${NC} $1"; }
err()  { echo -e "${RED}[✗]${NC} $1"; }

cleanup() {
    log "Shutting down..."
    if [ -n "$CLIENT_PID" ]; then kill "$CLIENT_PID" 2>/dev/null; fi
    if [ -n "$SERVER_PID" ]; then kill "$SERVER_PID" 2>/dev/null; fi
    exit 0
}
trap cleanup SIGINT SIGTERM

# ---------- Kill existing processes on our ports ----------
kill_port() {
    local port=$1
    local pids
    pids=$(lsof -ti tcp:"$port" 2>/dev/null || true)
    if [ -n "$pids" ]; then
        warn "Port $port is in use by PID(s): $pids — killing..."
        echo "$pids" | xargs kill -9 2>/dev/null || true
        sleep 0.5
        ok "Port $port freed"
    else
        ok "Port $port is free"
    fi
}

kill_port 5000
kill_port 5173

# ---------- Ensure .env exists ----------
if [ ! -f apps/server/.env ]; then
    warn ".env not found — copying from .env.example"
    cp apps/server/.env.example apps/server/.env
    warn "Please edit apps/server/.env with your real credentials before using in production"
fi

# ---------- Install dependencies ----------
log "Installing dependencies..."
pnpm install --frozen-lockfile 2>/dev/null || pnpm install
ok "Dependencies ready"

# ---------- Approve native builds ----------
log "Approving native module builds..."
pnpm approve-builds argon2 esbuild 2>/dev/null || true
pnpm install 2>/dev/null || true
ok "Native builds approved"

# ---------- Seed super admin ----------
log "Checking super admin..."
cd apps/server
npx tsx src/utils/seed.ts 2>&1 || true
cd ../..
ok "Super admin seed complete"

# ---------- Start server ----------
log "Starting server on :5000..."
cd apps/server
npx tsx watch src/index.ts &
SERVER_PID=$!
cd ../..

# Give server a moment to start
sleep 1.5

# ---------- Start client ----------
log "Starting client on :5173..."
cd apps/client
npx vite --host &
CLIENT_PID=$!
cd ../..

echo ""
echo -e "${GREEN}╔══════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║       SubHive is running!                ║${NC}"
echo -e "${GREEN}╠══════════════════════════════════════════╣${NC}"
echo -e "${GREEN}║  Client:  ${AMBER}http://localhost:5173${GREEN}          ║${NC}"
echo -e "${GREEN}║  Server:  ${AMBER}http://localhost:5000${GREEN}          ║${NC}"
echo -e "${GREEN}║  Health:  ${AMBER}http://localhost:5000/api/health${GREEN}║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════╝${NC}"
echo ""

# Wait for either process to exit
wait -n $SERVER_PID $CLIENT_PID 2>/dev/null
cleanup