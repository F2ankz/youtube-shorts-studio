# Flow MCP installer: install, build, and register with Claude Code
# Run from this folder:  powershell -ExecutionPolicy Bypass -File install.ps1
$ErrorActionPreference = "Stop"
$root   = Split-Path -Parent $MyInvocation.MyCommand.Path
$server = Join-Path $root "server"
$data   = Join-Path $env:USERPROFILE "flow-mcp"          # profile Chrome + งานที่โหลดมา
$skill  = Join-Path $env:USERPROFILE ".claude\skills\flow-mcp"

if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw "ต้องติดตั้ง Node.js 20 ขึ้นไปก่อน: https://nodejs.org" }
if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) { Write-Host "เตือน: ยังไม่มี ffmpeg (ต่อคลิป/ดึงเฟรมสุดท้ายจะใช้ไม่ได้) ติดตั้งด้วย: winget install Gyan.FFmpeg" -ForegroundColor Yellow }
if (-not (Get-Command claude -ErrorAction SilentlyContinue)) { throw "ต้องติดตั้ง Claude Code ก่อน: https://claude.com/claude-code" }

Push-Location $server
npm ci; if (-not $?) { throw "npm ci ล้มเหลว" }
npm run build; if (-not $?) { throw "build ล้มเหลว" }
Pop-Location

New-Item -ItemType Directory -Force $data, (Join-Path $data "channels"), $skill | Out-Null
Copy-Item (Join-Path $root "skill\SKILL.md") $skill -Force
Copy-Item (Join-Path $server "channels\_template.json") (Join-Path $data "channels") -Force

$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
if (-not (Test-Path $chrome)) { $chrome = "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe" }

claude mcp remove flow --scope user 2>$null
claude mcp add flow --scope user `
  -e "FLOW_MCP_RUNTIME_DIR=$data\work" `
  -e "FLOW_MCP_OUTPUT_DIR=$data\outputs" `
  -e "FLOW_MCP_CHANNELS_DIR=$data\channels" `
  -e "FLOW_MCP_CHROME_PATH=$chrome" `
  -- node (Join-Path $server "dist\server.js")

Write-Host "`nเสร็จแล้ว เปิด Claude Code ใหม่ แล้วพิมพ์: เปิด flow session" -ForegroundColor Green
Write-Host "ครั้งแรก Chrome จะเปิดขึ้นมา ให้ล็อกอิน Google ที่มี Flow เอง (ล็อกอินครั้งเดียว)"
