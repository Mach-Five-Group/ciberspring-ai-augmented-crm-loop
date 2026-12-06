#!/bin/bash
# Double-click in Finder to open the article in your browser.
# Starts the local web server in the background if it isn't running yet,
# rebuilds llms.txt, then opens http://localhost:8000/.
# To stop the server later:  lsof -ti tcp:8000 | xargs kill

cd "$(dirname "$0")" || exit 1
PORT=8000
URL="http://localhost:$PORT/"

python3 tools/build_llms.py >/dev/null

if ! lsof -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; then
  nohup python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
  disown
  # Wait (up to ~5s) for the server to answer.
  for _ in $(seq 1 25); do
    curl -s -o /dev/null "$URL" && break
    sleep 0.2
  done
fi

open "$URL"
