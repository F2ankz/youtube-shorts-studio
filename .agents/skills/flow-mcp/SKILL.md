---
name: flow-mcp
description: Make images and videos in Google Flow (Veo / Imagen) through the local "flow" MCP server - prepare a prompt, check the credit cost, submit only with the user's OK, wait, download, take the last frame, stitch scenes into one clip, or run a whole multi-scene episode in the background from a saved channel profile. Use for "ทำภาพใน Flow", "ทำวิดีโอ Veo", "gen คลิปจาก Flow", "ทำตอนหลายฉาก", "สร้างโปรไฟล์ช่อง", or any Flow image/video job.
---

# Flow MCP Skill (`flow-mcp`)

The `flow` MCP server (included in `flow-mcp/` at the repository root and installable via `install-skills.ps1` / `flow-mcp/flow-mcp/install.ps1`) drives your Google Flow (Veo / Imagen) account in a dedicated Chrome window on your computer.

## Core Safety & Credit Rules

- **Spending credits needs explicit user approval.** `flow_prepare` and `flow_channel_prepare` only fill in the form and report `estimated_credits`. Always show the prompt, model, and credit cost first, and call `flow_submit` ONLY after the user confirms.
- **Sign-in stays local on each machine.** The first `flow_session {"action":"start"}` opens Chrome so the user signs in to Google themselves. Credentials stay strictly in `%USERPROFILE%\flow-mcp\work\chrome-profile` (never committed to Git).
- **Prefer 0-credit Lower Priority models by default** unless the user requests Fast/Quality paid priority.
- **Sequential browser execution:** Run one Flow tool call at a time (do not fire parallel `flow_prepare` calls).

## Available MCP Tools (`flow-mcp_flow`)

| Tool | Purpose |
|---|---|
| `flow_session` | `start` / `status` / `stop` the Chrome session (always `start` first) |
| `flow_channels` | `list` / `get` / `save` / `delete` reusable channel prompt profiles |
| `flow_channel_prepare` | Prepare an image, video, or scene from a saved channel profile |
| `flow_prepare` | Prepare from a raw prompt (image or video, aspect ratio `9:16` / `16:9`, model, reference frame) |
| `flow_submit` | Submit a prepared `job_id` after user confirmation |
| `flow_wait` | Wait for job IDs to complete and auto-download outputs |
| `flow_job` / `flow_jobs` | Inspect job status or list recent jobs |
| `flow_download` | Re-download at `720p` / `1080p` / `4K` |
| `flow_last_frame` | Extract the final PNG frame of a clip to feed as Scene N+1's start frame |
| `flow_stitch` | Concatenate 2–50 scene clips into a seamless MP4 |
| `flow_episode_start` | Automated multi-scene pipeline: anchor image -> frame-chained scenes -> stitched MP4 |
| `flow_episode_status` | Monitor, cancel, or resume a running multi-scene episode |

## Standard Multi-Scene Workflow

1. `flow_session {"action":"start"}` (let user sign in if first run on a new computer).
2. `flow_prepare` Scene 1 -> confirm `estimated_credits` with user -> `flow_submit` -> `flow_wait`.
3. Visually inspect output frame/clip; extract `flow_last_frame` for visual continuity -> pass into Scene 2 `flow_prepare` -> repeat -> `flow_stitch`.
