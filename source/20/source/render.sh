#!/bin/sh
# Override BLENDER for another installation of Blender 4.5 LTS.
set -eu
cd "$(dirname "$0")/.."
exec "${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}" --background --factory-startup --threads "${THREADS:-5}" --python-exit-code 1 --python source/studio.py -- "$@"
