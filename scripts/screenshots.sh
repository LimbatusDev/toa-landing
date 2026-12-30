#!/usr/bin/env bash
set -euo pipefail

player=${1:?Usage: pnpm screenshots /path/to/toa-player}
root=$PWD
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

# Compile the example against the player's own locked dependencies in isolation.
git -C "$player" archive HEAD | tar -x -C "$work"
cp scripts/screenshots.rs "$work/examples/screenshots.rs"
ln -s "$root/scripts/covers" "$work/covers"
uv run --no-project --with fonttools --with brotli python -m fontTools.ttLib.woff2 \
  decompress node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2 \
  -o "$work/Figtree.ttf"
cd "$work"
SLINT_DEFAULT_FONT="$work/Figtree.ttf" cargo run --locked --example screenshots
cp now-playing.png equalizer.png podcasts.png mini-player.png "$root/src/assets/screenshots/"
