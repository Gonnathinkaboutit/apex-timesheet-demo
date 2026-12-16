#!/usr/bin/env bash
# Quick zero-dependency launcher for the Deltek Ajera Demo Mockup
PORT="${1:-8080}"
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "Starting Deltek Ajera Timesheet Demo at http://localhost:${PORT}"
echo "Press Ctrl+C to stop."
cd "$DIR" && python3 -m http.server "$PORT"
