/**
 * Site-wide settings. Set NEXT_PUBLIC_MCP_URL at build time (or edit the default
 * below) if the MCP Worker moves, e.g. to a custom domain — see docs/OPERATIONS.md.
 */
const DEFAULT_MCP_URL = "https://dawateislami-library-mcp.umardev92.workers.dev/mcp";

export const site = {
  name: "Dawateislami Library MCP",
  nameUr: "دعوتِ اسلامی لائبریری MCP",
  tagline: "دعوتِ اسلامی کی آن لائن کتب، آپ کے AI اسسٹنٹ میں — حوالے کے ساتھ",
  mcpUrl: process.env.NEXT_PUBLIC_MCP_URL || DEFAULT_MCP_URL,
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  libraryUrl: "https://www.dawateislami.net/bookslibrary",
  lastUpdated: "14 دسمبر 2026",
} as const;

/** Keep in sync with RATE_LIMIT_PER_MINUTE / RATE_LIMIT_PER_DAY in apps/mcp/wrangler.jsonc. */
export const limits = { perMinute: 20, perDay: 300 } as const;

/** false if the configured MCP URL still contains a <placeholder>. */
export const isMcpUrlConfigured = !site.mcpUrl.includes("<");

export const nav = [
  { href: "/", label: "ہوم" },
  { href: "/guide/claude", label: "Claude میں جوڑیں" },
  { href: "/guide/chatgpt", label: "ChatGPT میں جوڑیں" },
  { href: "/tools", label: "ٹولز" },
] as const;
