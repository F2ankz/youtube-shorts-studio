# Flow Ultra MCP (local) — v0.2 multi-channel

Local STDIO MCP server that drives a personal Google Flow Ultra account through a
dedicated Chrome profile. v0.2 makes it work for **any channel** via channel
profiles, and adds waiting, job listing and fully automatic multi-scene episodes.

## Safety model

- `flow_prepare` / `flow_channel_prepare` fill the prompt and settings but never spend credits.
- `flow_submit` is the only manual generation action and should require approval.
- Every channel can set `max_credits_per_job`; prepare is refused if Flow estimates more.
- `flow_episode_start` auto-submits, but only within the approved `max_credits_per_job`
  (default: the channel's ceiling, else `0` = free Lower Priority models only).
- Identical jobs are blocked for 24 hours unless `allow_duplicate=true`.
- All browser work is serialized by a lock, so a background episode and manual calls never collide.
- No Google cookies, passwords, or tokens are copied into the MCP server.

## Channel profiles

One JSON file per channel in `channels/` (override with `FLOW_MCP_CHANNELS_DIR`).
Copy `channels/_template.json` or ask the agent to call `flow_channels save`.

| key | meaning |
|---|---|
| `fields` | short inputs per episode (`required`, `default`, `max_length`, `exact_lines`, `max_line_length`) |
| `templates.image` / `video` | prompt templates with `{{field}}` placeholders |
| `templates.scene` | generic per-scene template; built-ins `{{scene_number}} {{scene_count}} {{scene_dialogue}} {{scene_action}} {{channel_name}}` |
| `templates.scenes[]` | full template for a specific scene (overrides `scene`) |
| `scene_split` | split a multi-line field (e.g. dialogue) across scenes → `{{scene_dialogue}}` |
| `aspect_ratio`, `video.*`, `image.count` | Flow defaults for this channel |
| `scene_count`, `continuity` | episode defaults (`last_frame`, `same_anchor`, `none`) |
| `style_suffix`, `avoid` | appended to every prompt |
| `max_credits_per_job` | hard credit ceiling |

Included: `uncle-repair` (migrated 1:1 from the old `flow_uncle_repair_*` tools —
prompts are byte-identical) and `parody-auntie` (from the cinematic parody template).

## Tools

| tool | purpose |
|---|---|
| `flow_session` | start / status / stop the Chrome session |
| `flow_channels` | list / get / save / delete channel profiles |
| `flow_channel_prepare` | prepare an image/video/scene from a profile (`preview_only` to just render) |
| `flow_prepare` | prepare from a raw prompt |
| `flow_submit` | submit a prepared job (spends credits) |
| `flow_wait` | wait for jobs to finish and download them |
| `flow_job` / `flow_jobs` | check one job / list recent jobs by channel or state |
| `flow_download` | download at 270p GIF / 720p / 1080p / 4K with a credit cap |
| `flow_last_frame` | last frame PNG for next-scene continuity |
| `flow_stitch` | join 2–50 clips (stream copy, auto re-encode fallback) |
| `flow_episode_start` | background: anchor image → N scenes (last-frame continuity) → stitched MP4 |
| `flow_episode_status` | status / list / cancel / resume (after a restart) |

## Typical use

Manual:
1. `flow_session {"action":"start"}`
2. `flow_channel_prepare {"channel":"uncle-repair","kind":"video","scene":1,"fields":{...},"reference_image_path":"anchor.png"}`
3. Review `estimated_credits`, then `flow_submit {"job_id":"..."}`
4. `flow_wait {"job_ids":["..."]}` → `flow_last_frame` → scene 2 … → `flow_stitch`

Automatic:
```json
flow_episode_start {
  "channel": "uncle-repair",
  "label": "ep12-fan",
  "fields": {"product":"...","headline":"...","features":"...","dialogue":"l1\nl2\nl3\nl4"},
  "generate_anchor": true,
  "max_credits_per_job": 0
}
```
Then `flow_episode_status {"episode_id":"..."}` every minute or so.

Output goes to `outputs/flow-ultra-results/<channel>/`, files named after the label.

## Development

- `npm run build` — compile TypeScript
- `npm run smoke` — offline test of the tool surface (no browser)
- `node scripts/migrate-channels.mjs` — regenerate the two bundled profiles from the old templates
- Pre-v0.2 sources are kept in `backup-2026-10-03/`.

## Hard disable

Disable `flow-ultra` in the MCP settings. Leaving it enabled only keeps the small
STDIO bridge available; Chrome does not open until `flow_session start` is called.
