#!/bin/bash
# Installs the Yearbeat menu bar plugin (and SwiftBar, if needed).
# Usage: curl -fsSL https://raw.githubusercontent.com/fransoudelaar/yearbeat/main/install.sh | bash
set -euo pipefail

PLUGIN_URL="https://raw.githubusercontent.com/fransoudelaar/yearbeat/main/swiftbar/yearbeat.5s.js"

if [[ "$(uname)" != "Darwin" ]]; then
  echo "❌ The Yearbeat menu bar plugin only works on macOS. Use the web app instead: https://fransoudelaar.github.io/yearbeat/"
  exit 1
fi

# 1. SwiftBar
if [[ -d /Applications/SwiftBar.app || -d "$HOME/Applications/SwiftBar.app" ]]; then
  echo "✅ SwiftBar is already installed"
elif command -v brew >/dev/null 2>&1; then
  echo "⬇️  Installing SwiftBar with Homebrew…"
  brew install --cask swiftbar
else
  echo "⬇️  Downloading SwiftBar…"
  tag=$(curl -fsSLI -o /dev/null -w '%{url_effective}' https://github.com/swiftbar/SwiftBar/releases/latest | sed 's#.*/##')
  zip_path=$(curl -fsSL "https://github.com/swiftbar/SwiftBar/releases/expanded_assets/$tag" \
    | grep -o 'href="[^"]*/releases/download/[^"]*\.zip"' | head -1 | cut -d'"' -f2)
  tmp=$(mktemp -d)
  curl -fsSL -o "$tmp/SwiftBar.zip" "https://github.com$zip_path"
  ditto -x -k "$tmp/SwiftBar.zip" "$tmp"
  if [[ -w /Applications ]]; then dest=/Applications; else dest="$HOME/Applications"; mkdir -p "$dest"; fi
  mv "$tmp/SwiftBar.app" "$dest/"
  rm -rf "$tmp"
  echo "✅ SwiftBar installed in ${dest}"
fi

# 2. Plugin folder: reuse an existing SwiftBar setup, otherwise use ~/SwiftBar
plugin_dir=$(defaults read com.ameba.SwiftBar PluginDirectory 2>/dev/null || true)
if [[ -z "$plugin_dir" ]]; then
  plugin_dir="$HOME/SwiftBar"
  defaults write com.ameba.SwiftBar PluginDirectory -string "$plugin_dir"
fi
mkdir -p "$plugin_dir"

# 3. Plugin
echo "⬇️  Installing the Yearbeat plugin in ${plugin_dir}…"
rm -f "$plugin_dir/yearbeat.5s.js"
curl -fsSL -o "$plugin_dir/yearbeat.5s.js" "$PLUGIN_URL"
chmod +x "$plugin_dir/yearbeat.5s.js"

# 4. Start (or refresh) SwiftBar
open -a SwiftBar
sleep 2
open -g "swiftbar://refreshallplugins" 2>/dev/null || true

echo ""
echo "🎉 Done! Look for 🎵 in your menu bar and play a song in the Spotify app."
echo "   If macOS asks whether SwiftBar may control Spotify, click OK."
echo "   Don't see 🎵? Your menu bar may be full (icons hide behind the notch)."
echo "   Hold ⌘ and drag other icons out of the menu bar to make room."
