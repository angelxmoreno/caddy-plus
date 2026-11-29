# Contributing

Issues and pull requests are welcome. For larger changes, open an issue first.

1. Fork and clone the repo, then `bun install`.
2. Make your change. Add or update a test in `test/`.
3. Run `bun run lint`, `bun run typecheck` and `bun run test`.
4. User-facing changes (new subcommand, flag, behavior) must update `README.md`.
5. Open a pull request against `main`.

Tests must use a temporary `CADDYFILE` and a fake `caddy` on `PATH`. A real `caddy reload` changes your running Caddy.

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org) and drive releases:

| Commit                                      | Release |
| ------------------------------------------- | ------- |
| `fix: ...`                                  | patch   |
| `feat: ...`                                 | minor   |
| `feat!: ...` or a `BREAKING CHANGE:` footer | major   |
| `docs:`, `chore:`, `test:`, `ci:`, ...      | none    |

Every merge to `main` is released automatically.
