#!/usr/bin/env bash
# Usage: terraform_apply.sh <provider>/<context>
set -euo pipefail

cd "$(dirname "$0")/../.."
module=$1
dir=infra/$module
summary=${GITHUB_STEP_SUMMARY:-/dev/stdout}

# The plan holds secrets in plain text, so it stays out of the repository and is removed on exit.
work=$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/terraform.XXXXXX")
trap 'rm -rf "$work"' EXIT

report() {
  printf '%s\n' "$@" >> "$summary"
}

fail() {
  report "" "**Stopped:** $1" "" "The modules after \`$module\` were not applied. $2"
  echo "::error::$module: $1"
  exit 1
}

retry="Fix the cause, then merge the fix or run the workflow \"infra CD\" on main."

report "## $module"

terraform -chdir="$dir" init -input=false -lockfile=readonly ||
  fail "terraform init failed." "$retry"

terraform -chdir="$dir" plan -var-file=vars/default.tfvars -input=false -lock-timeout=5m -out="$work/plan" ||
  fail "terraform plan failed." "$retry"

terraform -chdir="$dir" show -json "$work/plan" > "$work/plan.json" ||
  fail "terraform show failed." "$retry"

changes=$(jq -r '
  .resource_changes[]?
  | .change.actions as $actions
  | select($actions != ["no-op"] and $actions != ["read"])
  | (if ($actions | index("delete")) == null then ($actions | join(", "))
     elif ($actions | index("create")) == null then "delete"
     else "replace" end) as $kind
  | "- \($kind): `\(.address)`"
' "$work/plan.json") || fail "the plan could not be inspected." "$retry"

report "" "${changes:-No resource changes.}"

if grep -qE '^- (delete|replace):' <<< "$changes" && [[ ${ALLOW_DESTROY:-false} != true ]]; then
  fail "the plan deletes or replaces resources." \
    "Check the list above. If it is intended, run the workflow \"infra CD\" on main with \`allow_destroy\` checked. It applies to every module of that run."
fi

terraform -chdir="$dir" apply -input=false "$work/plan" ||
  fail "terraform apply failed, possibly after changing some resources." "$retry"

report "" "Applied."
