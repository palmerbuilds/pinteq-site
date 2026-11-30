#!/usr/bin/env bash
# Deploy the static site to Firebase Hosting.
#
# The CLI lives in _scratch (outside this repo) and the login store is redirected
# into the workspace because ~/.config is read-only in the sandbox.
set -euo pipefail
cd "$(dirname "$0")"

export XDG_CONFIG_HOME="${XDG_CONFIG_HOME:-$HOME/Projects/_scratch/firebase-config}"
export XDG_CACHE_HOME="${XDG_CACHE_HOME:-$HOME/Projects/_scratch/firebase-cache}"
export FIREBASE_CLI_DISABLE_UPDATE_CHECK=1

FIREBASE="${FIREBASE_CLI:-$HOME/Projects/_scratch/firebase/node_modules/.bin/firebase}"
"$FIREBASE" deploy --only hosting:default,hosting:app "$@"
