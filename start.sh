#!/bin/sh
set -eu
cd "$(dirname "$0")"
test -x .venv/bin/python || sh setup.sh
exec .venv/bin/python launch.py
