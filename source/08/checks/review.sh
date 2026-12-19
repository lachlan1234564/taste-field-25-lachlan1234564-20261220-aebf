#!/bin/sh
# From the workspace root. The supplied tool writes only to .taste-skill/look.
set -eu
review_page() {
  page=$1
  shift
  node .agents/skills/design-taste-frontend/scripts/look.mjs "site/$page.html" \
    --kind portfolio --full --name "werkraum-$page" "$@"
}
review_page index --task checks/gallery.json
review_page bibliothek-geidorf --task checks/plan.json
review_page innenhof-lend
review_page haus-am-hang
review_page studio --task checks/draft.json
