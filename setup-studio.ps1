# ==============================================================================
# YouTube Shorts Studio & Skills — One-Command Multi-Machine Setup (Windows)
# Installs all video-creation skills globally (Antigravity + Claude Code),
# installs Node & Python dependencies, and unpacks EP.01-EP.13 master audio!
# ==============================================================================
$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "=== [1/4] Installing Global AI Video Skills (Antigravity & Claude Code) ===" -ForegroundColor Cyan
$AgyPluginDir = Join-Path $env:USERPROFILE ".gemini\config\plugins\youtube-shorts-studio"
$AgySkillsDir = Join-Path $AgyPluginDir "skills"
$AgyRulesDir  = Join-Path $AgyPluginDir "rules"
New-Item -ItemType Directory -Force -Path $AgySkillsDir, $AgyRulesDir | Out-Null

@{
  name = "youtube-shorts-studio"
  version = "2.0.0"
  description = "Complete YouTube Shorts Studio Skills: Story/Hook, High-CTR Covers, 1:10m Maps & StudioSprites, EP.06 Natural Thai TTS, HarfBuzz Thai Typography & Flow MCP"
} | ConvertTo-Json -Depth 4 | Set-Content -Encoding UTF8 (Join-Path $AgyPluginDir "plugin.json")

Copy-Item -Force (Join-Path $RepoRoot "AGENTS.md") (Join-Path $AgyRulesDir "AGENTS.md")
Copy-Item -Recurse -Force (Join-Path $RepoRoot ".agents\skills\*") $AgySkillsDir

$ClaudeSkillsDir = Join-Path $env:USERPROFILE ".claude\skills"
New-Item -ItemType Directory -Force -Path $ClaudeSkillsDir | Out-Null
Copy-Item -Recurse -Force (Join-Path $RepoRoot ".agents\skills\*") $ClaudeSkillsDir
$SkillCount = (Get-ChildItem -Directory (Join-Path $RepoRoot ".agents\skills")).Count
Write-Host "  -> Installed $SkillCount studio skills to $AgyPluginDir and $ClaudeSkillsDir" -ForegroundColor Green

Write-Host "=== [2/4] Installing Remotion & Node Dependencies (world_tales) ===" -ForegroundColor Cyan
Push-Location (Join-Path $RepoRoot "world_tales")
npm install
Pop-Location

Write-Host "=== [3/4] Installing Python Audio/Map/Sprite Dependencies ===" -ForegroundColor Cyan
python -m pip install -r (Join-Path $RepoRoot "world_tales\requirements.txt")

Write-Host "=== [4/4] Restoring Master Audio WAVs (EP.01 - EP.13) for Instant Editing ===" -ForegroundColor Cyan
Push-Location (Join-Path $RepoRoot "world_tales")
python audio_archive_sync.py --restore
if (-not (Test-Path ".env") -and (Test-Path ".env.example")) {
    Write-Host "  [Tip] Copy world_tales\.env.example to world_tales\.env and add GEMINI_API_KEY when generating new voiceovers." -ForegroundColor Yellow
}
Pop-Location

Write-Host "`nREADY! Open Remotion Studio with: cd world_tales; npx remotion studio" -ForegroundColor Green
Write-Host "Or render any episode directly with: cd world_tales; node render_episode.mjs ep13" -ForegroundColor Green
