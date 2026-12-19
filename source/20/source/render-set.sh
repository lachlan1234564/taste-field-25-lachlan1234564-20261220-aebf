#!/bin/sh
# Render an optional subset or all stills from the same model.
set -eu
cd "$(dirname "$0")/.."
render() { source/render.sh --out site/assets/images "$@"; }
case "${1:-all}" in
  hero|portrait|products|details|room|all) ;;
  *) printf '%s\n' 'Choose hero, portrait, products, details, room or all.' >&2; exit 2 ;;
esac
case "${1:-all}" in
  hero|all) render hero-poppy hero-cobalt lit-poppy lit-cobalt ;;
esac
case "${1:-all}" in
  portrait|all) render --samples 20 mobile-poppy mobile-cobalt evening-poppy evening-cobalt ;;
esac
case "${1:-all}" in
  products|all)
    render --samples 24 lamp-poppy-short-base lamp-cobalt-long-clamp lamp-poppy-long-clamp lamp-cobalt-short-base lamp-poppy-short-clamp lamp-cobalt-short-clamp lamp-cobalt-long-base lamp-poppy-long-base
    ;;
esac
case "${1:-all}" in
  details|all)
    render --samples 24 head-poppy hinge-poppy mount-poppy-short-base mount-poppy-short-clamp head-cobalt hinge-cobalt mount-cobalt-short-base mount-cobalt-short-clamp
    ;;
esac
case "${1:-all}" in
  room|all) render --samples 30 room-poppy room-cobalt ;;
esac
