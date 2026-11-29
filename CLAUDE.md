# CLAUDE.md

Bun CLI (`caddy+`) that manages site blocks in a Caddyfile. Single-file CLI: `src/index.ts`.

## Commands

- `bun install`
- `bun link` — makes the `caddy+` bin (in `package.json` → `bin`) available globally as a symlink to source; edits apply instantly
- `bun src/index.ts <cmd>` — run without linking
- `bun run test` / `bun run lint` / `bun run typecheck` — CI runs all three

## Behavior

- Default Caddyfile: `~/caddy/Caddyfile`, override with `CADDYFILE` env
- Parser is a regex over flat site blocks (`name { ... }`) — intentionally no AST lib; blocks never nest here. If they ever do, swap `parseBlocks`
- `add`/`remove` write the file then run `caddy reload --config <path>`; reload failure is a warning, not an error
- Tests historically run against a temp `CADDYFILE` copy with a fake `caddy` on PATH — never let tests hit the real `caddy reload`, it mutates the running Caddy's in-memory config

## Releases

- semantic-release runs from `.github/workflows/release.yml` on every push to `main`; `feat:`/`fix:`/breaking commits publish to npm
- Publishing uses npm trusted publishing, which is tied to the workflow filename — do not rename it
- `version` in `package.json` is not bumped in git; git tags and npm are the source of truth

## Git

- Conventional Commits enforced by commitlint via `.husky/commit-msg`
- No staging/committing without being asked
- Every user-facing change (new subcommand, flag, behavior) updates README.md in the same work — the README is the users' source of truth for commands
