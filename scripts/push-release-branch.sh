#!/usr/bin/env bash
# Org policy blocks GITHUB_TOKEN from opening PRs, so push the branch and link a prefilled PR.
# Usage: push-release-branch.sh <base> <branch> <title> <labels> <body>
# Env: PUSH_TOKEN, GITHUB_REPOSITORY, GITHUB_ACTOR, GITHUB_OUTPUT, GITHUB_STEP_SUMMARY
set -euo pipefail

BASE=$1
BRANCH=$2
TITLE=$3
LABELS=$4
BODY=$5

git checkout -B "$BRANCH"
git add -A
git commit -m "$TITLE" -m "[skip ci]"
git push --force "https://x-access-token:${PUSH_TOKEN}@github.com/${GITHUB_REPOSITORY}.git" "HEAD:refs/heads/${BRANCH}"

URL=$(node -e '
const [repo, base, branch, title, labels, body, assignees] = process.argv.slice(1)
const q = Object.entries({ expand: "1", title, labels, assignees, body })
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join("&")
console.log(`https://github.com/${repo}/compare/${base}...${branch}?${q}`)
' "$GITHUB_REPOSITORY" "$BASE" "$BRANCH" "$TITLE" "$LABELS" "$BODY" "${GITHUB_ACTOR:-}")

echo "pr_url=$URL" >> "$GITHUB_OUTPUT"
{
    echo "## 👉 Open the release PR"
    echo ""
    echo "Branch \`$BRANCH\` is pushed. **[Open the PR into \`$BASE\`](<$URL>)** (title, body and labels are prefilled), then merge it."
    echo ""
} >> "$GITHUB_STEP_SUMMARY"
echo "::notice title=Open the release PR::${URL//%/%25}"
