#!/bin/sh
# Use the local QA tool, then compare all four copied requests against the site files.
set -eu
tool=.agents/skills/design-taste-frontend/scripts/look.mjs
node "$tool" site/index.html --name finished-home --kind software --full --task checks/playground.json --task checks/keyboard.json
node "$tool" site/quickstart.html --name finished-quickstart --kind software --full --task checks/quickstart.json
node "$tool" site/usage.html --name finished-usage --kind software --full --task checks/usage.json
node "$tool" site/usage.html --name finished-usage-type --kind software --full --at 320
node checks/verify.mjs
node checks/layout.mjs
node checks/static.mjs
