---
name: flow-mcp
description: Make images and videos in Google Flow (Veo / Imagen) through the local "flow" MCP server - prepare a prompt, check the credit cost, submit only with the user's OK, wait, download, take the last frame, stitch scenes into one clip, or run a whole multi-scene episode in the background from a saved channel profile. Use for "ทำภาพใน Flow", "ทำวิดีโอ Veo", "gen คลิปจาก Flow", "ทำตอนหลายฉาก", "สร้างโปรไฟล์ช่อง", or any Flow image/video job.
---

# Flow MCP

The `flow` MCP server (bundled in the `flow-mcp` plugin as `flow-mcp_flow`) drives the user's own Google Flow account in a separate Chrome window on this computer. Its tools are `flow_*` (called via MCP server `flow-mcp_flow`). If the MCP tools are not yet visible in the current session, make sure the `flow-mcp` plugin is enabled in Antigravity Customizations and start a new turn/session.

## Rules

- **Spending credits needs a yes.** `flow_prepare` and `flow_channel_prepare` only fill in the form and report `estimated_credits`. Show the user the prompt, model and cost. Call `flow_submit` only after they say yes to that job.
- **Sign-in is the user's job.** The first `flow_session start` opens Chrome. The user signs in to Google in that window. Never type a password or code for them. The sign-in stays saved in `%USERPROFILE%\flow-mcp\work\chrome-profile`.
- Lower Priority models cost 0 credits. Use them by default unless the user asks for something better.
- One browser job runs at a time. The server queues the rest, so don't call tools in parallel.
- Identical jobs are blocked for 24 hours unless `allow_duplicate=true`. Use it only when the user wants a re-roll.

## Tools

| tool | use |
|---|---|
| `flow_session` | `start` / `status` / `stop` the Chrome session. Always `start` first. |
| `flow_channels` | `list` / `get` / `save` / `delete` channel profiles (prompt templates + settings per channel) |
| `flow_channel_prepare` | prepare an image, video or scene from a profile (`preview_only: true` = just show the prompt) |
| `flow_prepare` | prepare from a raw prompt (image or video, aspect ratio, model, reference image) |
| `flow_submit` | submit a prepared `job_id` (**spends credits**) |
| `flow_wait` | wait for job ids to finish and download them |
| `flow_job` / `flow_jobs` | one job's state / list recent jobs |
| `flow_download` | re-download at 720p / 1080p / 4K (with a credit cap) |
| `flow_last_frame` | last frame PNG of a clip, for the next scene's start frame |
| `flow_stitch` | join 2-50 clips into one MP4 |
| `flow_episode_start` | background run: anchor image -> N scenes (last-frame continuity) -> stitched MP4 |
| `flow_episode_status` | `status` / `list` / `cancel` / `resume` an episode |

Read each tool's own schema for exact arguments before calling it.

## Work loop

**One image or video:**
1. `flow_session {"action":"start"}`. If it says not signed in, ask the user to sign in in the Chrome window and wait.
2. `flow_prepare {...}`. Show the user the prompt and `estimated_credits`.
3. After their yes, `flow_submit {"job_id": "..."}`, then `flow_wait {"job_ids": ["..."]}`.
4. Tell the user the file path. Open images to check them before saying they're good.

**A multi-scene clip:** do scene 1 as above, `flow_last_frame` on it, then prepare scene 2 with that PNG as the reference/start frame. Repeat, then `flow_stitch`.

**A whole episode automatically:** save a channel profile first. Copy `%USERPROFILE%\flow-mcp\channels\_template.json` or build one with `flow_channels save`. Then run `flow_episode_start` with `channel`, `label`, `fields`, `generate_anchor: true` and `max_credits_per_job`, where 0 = free models only. That cap is the user's approval for the run, so confirm it with them first. Check `flow_episode_status` about once a minute.

## Where files go

- Results: `%USERPROFILE%\flow-mcp\outputs\<channel>\`
- Channel profiles: `%USERPROFILE%\flow-mcp\channels\`. Files starting with `_` are not loaded.
- Chrome profile and job log: `%USERPROFILE%\flow-mcp\work\`
- FFmpeg binary: `%USERPROFILE%\flow-mcp\bin\ffmpeg.exe`

## When something breaks

- **Tools time out or the page looks wrong:** `flow_session stop`, then `start` again.
- **Flow changed its page and a button isn't found:** the error names the step. Tell the user; the server code in `<flow-mcp-folder>\server\src\flow.ts` needs an update.
- **Port 9333 is already in use:** another Chrome debugging session is running. Close it, or set `FLOW_MCP_CDP_PORT` in the MCP config.
