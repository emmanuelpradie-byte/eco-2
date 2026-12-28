#!/bin/bash
cd "$(dirname "$0")"
P="psql -h /tmp/pgtest -p 54329 -U postgres -q"
$P -c "drop database if exists eco" -c "create database eco" >/dev/null && $P -d eco -f stub.sql >/dev/null && $P -d eco -f supabase-setup.sql 2>&1 | grep -v NOTICE
for f in supabase-update-v9.sql supabase-update-v10.sql supabase-update-v11.sql supabase-update-v14.sql supabase-update-v15.sql supabase-update-v16.sql supabase-update-v17.sql supabase-update-v18.sql supabase-update-v19.sql supabase-update-v20.sql supabase-update-v21.sql supabase-update-v22.sql; do $P -d eco -f $f 2>&1 | grep -v NOTICE; done
[ -f mock.pid ] && kill $(cat mock.pid) 2>/dev/null; sleep 0.3
nohup python3 mock_supabase.py 8787 "$@" > mock.log 2>&1 &
echo $! > mock.pid
sleep 1
