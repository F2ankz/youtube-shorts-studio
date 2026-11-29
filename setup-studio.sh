#!/usr/bin/env bash
# ==============================================================================
# YouTube Shorts Studio & Skills — One-Command Multi-Machine Setup (macOS/Linux)
# ==============================================================================
set -euo pipefail
REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "=== [1/4] Installing Global AI Video Skills (Antigravity & Claude Code) ==="
AGY_PLUGIN_DIR="$HOME/.gemini/config/plugins/youtube-shorts-studio"
mkdir -p "$AGY_PLUGIN_DIR/skills" "$AGY_PLUGIN_DIR/rules"
cat > "$AGY_PLUGIN_DIR/plugin.json" <<'EOF'
{
  "name": "youtube-shorts-studio",
  "version": "2.0.0",
  "description": "Complete YouTube Shorts Studio Skills: Story/Hook, High-CTR Covers, 1:10m Maps & StudioSprites, EP.06 Natural Thai TTS, HarfBuzz Thai Typography & Flow MCP"
}
EOF
cp -f "$REPO_ROOT/AGENTS.md" "$AGY_PLUGIN_DIR/rules/AGENTS.md"
cp -Rf "$REPO_ROOT/.agents/skills/"* "$AGY_PLUGIN_DIR/skills/"

mkdir -p "$HOME/.claude/skills"
cp -Rf "$REPO_ROOT/.agents/skills/"* "$HOME/.claude/skills/"
echo "  -> Installed studio skills to $AGY_PLUGIN_DIR and ~/.claude/skills"

echo "=== [2/4] Installing Remotion & Node Dependencies (world_tales) ==="
(cd "$REPO_ROOT/world_tales" && npm install)

echo "=== [3/4] Installing Python Audio/Map/Sprite Dependencies ==="
python3 -m pip install -r "$REPO_ROOT/world_tales/requirements.txt"

echo "=== [4/4] Restoring Master Audio WAVs (EP.01 - EP.13) for Instant Editing ==="
(cd "$REPO_ROOT/world_tales" && python3 audio_archive_sync.py --restore)

echo ""
echo "READY! Open Remotion Studio with: cd world_tales && npx remotion studio"
echo "Or render any episode directly with: cd world_tales && node render_episode.mjs ep13"
