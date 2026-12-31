#!/usr/bin/env bash
# Usage: post_plan_comment.sh <provider>/<context> <output file> <outcome of the plan>
set -euo pipefail

module=$1
output=$2
outcome=$3
: "${GITHUB_REPOSITORY:?}" "${PR_NUMBER:?}"

# Q: Why 60000
# A: GitHub rejects comments over 65536 characters, and the rest of the comment needs room too.
max_output_bytes=60000

marker="<!-- terraform-plan:$module -->"
body=$(mktemp)
trap 'rm -f "$body"' EXIT

{
  echo "$marker"
  echo "### Terraform plan: \`$module\` ($outcome)"
  echo
  echo "neon/database is not planned on pull requests: Neon has no read-only API key."
  echo
  if (($(wc -c < "$output") > max_output_bytes)); then
    echo "The beginning was cut off. The full output is in the log of the job."
    echo
  fi
  echo '``````text'
  # The end is kept, where the summary and the errors are. iconv drops a character cut in half.
  tail -c "$max_output_bytes" "$output" | iconv -c -f UTF-8 -t UTF-8 || true
  echo
  echo '``````'
} > "$body"

ids=$(gh api --paginate "repos/$GITHUB_REPOSITORY/issues/$PR_NUMBER/comments" \
  --jq ".[] | select(.user.login == \"github-actions[bot]\" and (.body | startswith(\"$marker\"))) | .id")
id=${ids%%$'\n'*}

if [[ -n $id ]]; then
  gh api --method PATCH "repos/$GITHUB_REPOSITORY/issues/comments/$id" -F "body=@$body" --silent
else
  gh api --method POST "repos/$GITHUB_REPOSITORY/issues/$PR_NUMBER/comments" -F "body=@$body" --silent
fi
