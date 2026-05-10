# slug-mcp

[![npm](https://img.shields.io/npm/v/@mukundakatta/slug-mcp.svg)](https://www.npmjs.com/package/@mukundakatta/slug-mcp)
[![mcp](https://img.shields.io/badge/protocol-MCP-blue.svg)](https://modelcontextprotocol.io)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

MCP server: slugify strings for URLs/filenames. Unicode-aware (NFKD-folds
diacritics), configurable separator, case folding, length cap.

## Tool

### `slugify`

```json
{ "text": "Crème brûlée — what a deal!" }
```

→

```json
{ "slug": "creme-brulee-what-a-deal" }
```

Optional knobs: `separator` (default `-`), `lowercase` (default `true`),
`max_length` (default `100`).

## Configure

```json
{ "mcpServers": { "slug": { "command": "npx", "args": ["-y", "@mukundakatta/slug-mcp"] } } }
```

## License

MIT.
