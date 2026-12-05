#!/usr/bin/env bash

set -euo pipefail
set -m

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
project_dir=$PWD
api_pid=
ui_pid=

cleanup() {
	if [[ -n "$ui_pid" ]]; then kill -- "-$ui_pid" 2>/dev/null || true; fi
	if [[ -n "$api_pid" ]]; then kill -- "-$api_pid" 2>/dev/null || true; fi
	wait 2>/dev/null || true
}

trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

for program in node npm docker curl; do
	if ! command -v "$program" >/dev/null 2>&1; then
		printf 'Missing required command: %s\n' "$program" >&2
		exit 1
	fi
done

wait_for_http() {
	local url=$1 pid=$2 name=$3 attempt
	for ((attempt = 0; attempt < 60; attempt++)); do
		if ! kill -0 "$pid" 2>/dev/null; then
			printf '%s exited before responding.\n' "$name" >&2
			return 1
		fi
		if curl --fail --silent --max-time 1 "$url" >/dev/null; then
			return 0
		fi
		sleep 1
	done
	printf '%s did not respond at %s.\n' "$name" "$url" >&2
	return 1
}

printf 'Preparing environment files…\n'
cd "$project_dir/api"
if [[ ! -f .env ]]; then cp .env.example .env; fi
api_port=$(node --env-file=.env -p 'process.env.API_PORT')
api_url="http://localhost:$api_port"
if [[ ! -f "$project_dir/ui/.env.start" ]]; then
	printf 'VITE_API_URL=%s\n' "$api_url" > "$project_dir/ui/.env.start"
fi
printf '✅ Environment files ready\n'

printf 'Installing API dependencies…\n'
npm install
printf '✅ API dependencies installed\n'

printf 'Starting Postgres…\n'
docker compose up -d --wait --wait-timeout 90
printf '✅ Postgres is ready\n'

printf 'Preparing the database…\n'
npm run seedDatabase

npm start &
api_pid=$!
wait_for_http "$api_url/health" "$api_pid" API
printf '✅ API ready at %s\n' "$api_url"

cd "$project_dir/ui"
printf 'Installing UI dependencies…\n'
npm install
printf '✅ UI dependencies installed\n'

ui_url=http://127.0.0.1:5173
npm start -- --host 127.0.0.1 --port 5173 --strictPort --open / &
ui_pid=$!
wait_for_http "$ui_url" "$ui_pid" UI
printf '✅ UI ready at %s\n' "$ui_url"
printf 'Press Ctrl+C to stop the API and UI.\n'

while kill -0 "$api_pid" 2>/dev/null && kill -0 "$ui_pid" 2>/dev/null; do
	sleep 1
done

printf 'The API or UI process stopped.\n' >&2
exit 1
