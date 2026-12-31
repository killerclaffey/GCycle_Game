#!/bin/sh
# checks server/schema.sql on a throwaway Postgres: sh test/schema.sh, from the main folder. Not part of npm test, it needs Postgres installed
set -e
B=$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | tail -1);PATH="$B:$PATH";D=$(mktemp -d);R="";if [ "$(id -u)" = 0 ];then chown postgres "$D";R="runuser -u postgres --";fi
trap '$R "$(command -v pg_ctl)" -D "$D/db" -m immediate stop >/dev/null 2>&1; rm -rf "$D"' EXIT
$R "$(command -v initdb)" -D "$D/db" -U postgres -A trust >/dev/null;$R "$(command -v pg_ctl)" -D "$D/db" -o "-k $D -c listen_addresses=" -l "$D/log" -w start >/dev/null
psql -h "$D" -U postgres -q -f test/schema.sql | grep -v '^$'
