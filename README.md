# caddy+

[![npm](https://img.shields.io/npm/v/caddy-plus)](https://www.npmjs.com/package/caddy-plus)
[![CI](https://github.com/angelxmoreno/caddy-plus/actions/workflows/release.yml/badge.svg)](https://github.com/angelxmoreno/caddy-plus/actions/workflows/release.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

CLI for managing local dev domains in your Caddyfile.

## Install

Requires [Bun](https://bun.sh) (the CLI runs on it) and [Caddy](https://caddyserver.com).

```bash
bun add -g caddy-plus
```

## Usage

```bash
caddy+ list              # table of domains + ports
caddy+ list --json       # machine-readable output
caddy+ add bob 7877      # bob.localhost → localhost:7877 (+ caddy reload)
caddy+ remove bob        # remove block (+ caddy reload)
caddy+ edit              # open Caddyfile in $EDITOR, reload after exit
caddy+ open bob          # open bob.localhost in browser
```

Bin name is `caddy+` (package name is `caddy-plus`).

`remove` refuses blocks that contain nested braces (sub-directive blocks or `{placeholders}`); delete those with `caddy+ edit`.

Caddyfile path: `~/caddy/Caddyfile`, override with `CADDYFILE` env.

Platform support: macOS/Linux/Windows. `open` uses `open` / `xdg-open` / `cmd /c start`. On Windows, Caddy reload needs the Caddy service or process running; trust certs with `caddy trust`.

## Development

```bash
bun install
bun link             # symlink caddy+ bin to this source; edits apply instantly
bun src/index.ts list   # run without linking
bun run test
bun run lint         # `bun run format` to fix
bun run typecheck
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md), the [Code of Conduct](CODE_OF_CONDUCT.md) and the [Security Policy](SECURITY.md).

## License

[MIT](LICENSE)
