#!/usr/bin/env bash
# Usage: terraform_plan.sh <provider>/<context> <output file>
set -uo pipefail

cd "$(dirname "$0")/../.." || exit
dir=infra/$1
output=$2

if ! terraform -chdir="$dir" init -input=false -lockfile=readonly -no-color > "$output" 2>&1; then
  cat "$output"
  exit 1
fi

# Without the lock, because the identity of pull requests cannot write to the state bucket.
terraform -chdir="$dir" plan -var-file=vars/default.tfvars -input=false -lock=false -no-color 2>&1 | tee "$output"
