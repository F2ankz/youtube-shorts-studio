// Offline smoke test: starts the MCP server over stdio, lists tools and
// exercises channel tools that do not touch the browser.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import fs from "node:fs/promises";

const transport = new StdioClientTransport({ command: "node", args: ["dist/server.js"] });
const client = new Client({ name: "smoke", version: "1.0.0" });
await client.connect(transport);

const call = async (name, args) => {
  const result = await client.callTool({ name, arguments: args });
  const text = result.content?.[0]?.text ?? "";
  if (result.isError) throw new Error(`${name}: ${text}`);
  return JSON.parse(text);
};

const { tools } = await client.listTools();
console.log("tools:", tools.map((tool) => tool.name).join(", "));

console.log("channels:", (await call("flow_channels", { action: "list" })).channels.map((c) => c.id));

const template = JSON.parse(await fs.readFile("channels/_template.json", "utf8"));
template.id = "smoke-test";
await call("flow_channels", { action: "save", profile: template });
const preview = await call("flow_channel_prepare", {
  channel: "smoke-test",
  kind: "video",
  scene: 2,
  fields: { topic: "ทำไมแมวชอบกล่อง", dialogue: "หนึ่ง\nสอง\nสาม" },
  scene_action: "he opens a cardboard box",
  preview_only: true,
});
console.log("preview ok:", preview.prompt.includes("สอง") && !preview.prompt.includes("{{"), preview.settings.model);

const bad = await client.callTool({ name: "flow_channel_prepare", arguments: { channel: "smoke-test", kind: "video", fields: {}, preview_only: true } });
console.log("validation error surfaced:", bad.isError === true, "-", bad.content[0].text.split("\n")[0]);

await call("flow_channels", { action: "delete", id: "smoke-test" });
console.log("jobs listed:", (await call("flow_jobs", { limit: 3 })).jobs.length);
console.log("episodes:", (await call("flow_episode_status", { action: "list" })).episodes.length);
await client.close();
console.log("SMOKE OK");
