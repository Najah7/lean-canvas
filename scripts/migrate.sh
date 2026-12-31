#!/usr/bin/env bash
# Usage: scripts/migrate.sh <local|neon> <migrate command> [args...]
set -euo pipefail

cd "$(dirname "$0")/.."

db=$1
shift

case $db in
  local)
    docker compose run --rm migrate "$@"
    ;;
  neon)
    # The direct URL, because migrations take a lock that the pooler cannot hold.
    url=$(terraform -chdir=infra/neon/database output -raw database_url_direct)
    # An empty URL would make compose fall back to the local database.
    : "${url:?no database URL in the state of the database stack}"
    # GitHub Actions hides these in the log, should any command print them.
    if [[ ${GITHUB_ACTIONS:-} == true ]]; then
      password=${url#*://*:}
      echo "::add-mask::$url"
      echo "::add-mask::${password%%@*}"
    fi

    # Everything but these can lose data.
    if [[ $1 != up && $1 != version ]]; then
      read -r -p "Run 'migrate $*' on Neon? Type 'neon' to continue: " answer
      if [[ $answer != neon ]]; then
        echo "canceled" >&2
        exit 1
      fi
    fi

    # Passed through the environment, so that the password is not printed.
    MIGRATE_DATABASE_URL=$url docker compose run --rm --no-deps migrate "$@"
    ;;
  *)
    echo "db must be local or neon, not '$db'" >&2
    exit 1
    ;;
esac
