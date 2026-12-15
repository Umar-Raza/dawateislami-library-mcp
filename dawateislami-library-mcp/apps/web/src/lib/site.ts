/**
 * Site-wide settings. Set NEXT_PUBLIC_MCP_URL at build time (or edit the default
 * below) once the MCP Worker is deployed — see docs/OPERATIONS.md.
 */
const DEFAULT_MCP_URL = "https://dawateislami-library-mcp.<your-subdomain>.workers.dev/mcp";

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

/** false until a real MCP URL is configured (the default still has a placeholder). */
export const isMcpUrlConfigured = !site.mcpUrl.includes("<");

export const nav = [
  { href: "/", label: "ہوم" },
  { href: "/guide/claude", label: "Claude میں جوڑیں" },
  { href: "/guide/chatgpt", label: "ChatGPT میں جوڑیں" },
  { href: "/tools", label: "ٹولز" },
] as const;
