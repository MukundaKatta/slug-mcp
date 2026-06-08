#!/usr/bin/env node
/**
 * slug MCP server. One tool: `slugify`.
 *
 * NFKD-fold diacritics, drop combining marks, replace non-alphanumerics
 * with the separator, collapse runs, trim, optionally lowercase, optionally
 * cap length at a word boundary.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const VERSION = '0.1.1';

export function slugify(
  text: string,
  opts: { separator?: string; lowercase?: boolean; maxLength?: number } = {},
): string {
  const sep = opts.separator ?? '-';
  const lower = opts.lowercase ?? true;
  // Clamp to a non-negative integer; a negative cap would make String.slice
  // count from the end and silently drop trailing characters.
  const maxLen = Math.max(0, Math.trunc(opts.maxLength ?? 100));

  // NFKD then strip combining marks (Unicode Combining Diacritical Marks,
  // U+0300–U+036F). Escapes are used instead of literal combining characters
  // so the source stays robust against encoding/editor mangling.
  let s = text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  if (lower) s = s.toLowerCase();
  // Replace anything outside [A-Za-z0-9] with the separator.
  s = s.replace(/[^A-Za-z0-9]+/g, sep);
  // Collapse multiple separators.
  if (sep) {
    const escaped = sep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    s = s.replace(new RegExp(`${escaped}+`, 'g'), sep);
    s = s.replace(new RegExp(`^${escaped}|${escaped}$`, 'g'), '');
  }
  // Cap at length, prefer to break on the last separator before the limit.
  if (s.length > maxLen) {
    const cut = s.slice(0, maxLen);
    const lastSep = sep ? cut.lastIndexOf(sep) : -1;
    s = lastSep > 0 ? cut.slice(0, lastSep) : cut;
  }
  return s;
}

const server = new Server(
  { name: 'slug', version: VERSION },
  { capabilities: { tools: {} } },
);

const TOOLS = [
  {
    name: 'slugify',
    description:
      'Slugify a string for URLs or filenames. Folds Unicode diacritics, replaces non-alphanumerics with the separator, collapses runs, trims, optionally lowercases, optionally caps length.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Source text.' },
        separator: { type: 'string', default: '-', description: "Separator between words. Default '-'." },
        lowercase: { type: 'boolean', default: true, description: 'Convert to lowercase. Default true.' },
        max_length: { type: 'integer', default: 100, description: 'Max output length; cap at last separator before this. Default 100.' },
      },
      required: ['text'],
    },
  },
] as const;

interface SlugifyArgs {
  text: string;
  separator?: string;
  lowercase?: boolean;
  max_length?: number;
}

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args } = req.params;
  try {
    if (name !== 'slugify') return errorResult('unknown tool: ' + name);
    const a = args as unknown as SlugifyArgs;
    const slug = slugify(a.text, {
      separator: a.separator,
      lowercase: a.lowercase,
      maxLength: a.max_length,
    });
    return jsonResult({ slug });
  } catch (err) {
    return errorResult('internal error: ' + (err as Error).message);
  }
});

function jsonResult(value: unknown) {
  return { content: [{ type: 'text', text: JSON.stringify(value, null, 2) }] };
}
function errorResult(message: string) {
  return { isError: true, content: [{ type: 'text', text: message }] };
}

// Only start the stdio server when run as a script — not when imported by tests.
if (import.meta.url === `file://${process.argv[1]}`) {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write(`slug MCP server v${VERSION} ready on stdio\n`);
}
