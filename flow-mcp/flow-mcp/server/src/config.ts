import path from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const workspaceRoot = path.resolve(packageRoot, "..", "..");

export const config = {
  flowHomeUrl: "https://flow.google.com/",
  chromePath:
    process.env.FLOW_MCP_CHROME_PATH ||
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  cdpPort: Number(process.env.FLOW_MCP_CDP_PORT || "9333"),
  runtimeDir:
    process.env.FLOW_MCP_RUNTIME_DIR ||
    path.join(workspaceRoot, "work", "flow-ultra-mcp"),
  outputDir:
    process.env.FLOW_MCP_OUTPUT_DIR ||
    path.join(workspaceRoot, "outputs", "flow-ultra-results"),
  /** Channel profiles (one JSON file per channel). */
  channelsDir:
    process.env.FLOW_MCP_CHANNELS_DIR || path.join(packageRoot, "channels"),
};

export function projectUrlPattern(): RegExp {
  return /https:\/\/(?:flow\.google\.com|labs\.google\/fx\/tools\/flow)\/project\/[a-z0-9-]+(?:$|\/)/i;
}

/** Output folder for a channel (or the shared root when no channel is set). */
export function channelOutputDir(channel?: string): string {
  return channel ? path.join(config.outputDir, channel) : config.outputDir;
}

export function timestamp(): string {
  return new Date().toISOString().replace(/[:.]/g, "-");
}
