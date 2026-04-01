#!/usr/bin/env bash
# Push DayKares to GitHub and open a PR (feat/ci -> main).
# Prerequisites: brew install gh && gh auth login
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

if ! command -v gh >/dev/null 2>&1; then
  echo "Install GitHub CLI: brew install gh"
  exit 1
fi

if ! gh auth status >/dev/null 2>&1; then
  echo "Not logged in. Run: gh auth login"
  exit 1
fi

REPO_NAME="${1:-DayKares}"
USER_LOGIN="$(gh api user -q .login)"
FULL_REPO="${USER_LOGIN}/${REPO_NAME}"
ORIGIN_URL="https://github.com/${FULL_REPO}.git"

if gh repo view "${FULL_REPO}" >/dev/null 2>&1; then
  echo "Repository ${FULL_REPO} already exists on GitHub."
else
  echo "Creating ${FULL_REPO}..."
  gh repo create "${REPO_NAME}" --public \
    --description "DayKares — daycare search (React + ASP.NET + MongoDB)"
fi

if git remote get-url origin >/dev/null 2>&1; then
  echo "Remote origin is set."
else
  git remote add origin "${ORIGIN_URL}"
fi

echo "Pushing main..."
git push -u origin main

echo "Pushing feat/ci..."
git push -u origin feat/ci

echo "Opening pull request..."
gh pr create \
  --repo "${FULL_REPO}" \
  --base main \
  --head feat/ci \
  --title "Add CI workflow" \
  --body "Adds GitHub Actions to build the **ASP.NET Core** API and **Vite** frontend on push and pull requests to \`main\`."

echo "Done: https://github.com/${FULL_REPO}/pulls"
