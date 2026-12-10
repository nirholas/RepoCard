# AGENTS.md

Guidance for AI coding agents working in this repository.

## What this is

RepoCard designs social preview images for GitHub repositories. A Cloudflare Worker
(`src/`) fetches repository data, asks an LLM for four design concepts from a closed
vocabulary, and renders PNGs with Satori and resvg. `public/` is the website,
`packages/cli/` is the `repocard` npm package, `action.yml` is the GitHub Action.

## Commands

- `npm test`: all tests (they render real PNGs; ~10 s). `test/workerd.test.ts` also boots the
  real bundle in workerd, because some breakage only shows on the Cloudflare runtime
- `npm run typecheck`
- `npm run dev`: local Worker
- `npm run preview -- owner/repo`: render cards to `./preview` to look at them
- `npm run build --prefix packages/cli`: rebuild the CLI bundle (commit `packages/cli/dist`)
- `npm run hb:trampolines`: regenerate `src/render/hb-trampolines.wasm` after upgrading satori or
  harfbuzzjs (a test fails when it is stale)
- `npm run llms:sync`: regenerate the root `llms.txt` and `llms-full.txt` after editing `src/llms.ts`

## Machine-readable entry points

- `llms.txt` / `llms-full.txt` (repo root, and served at https://repocard.xyz)
- https://repocard.xyz/openapi.json, https://repocard.xyz/.well-known/mcp.json, https://repocard.xyz/.well-known/api-catalog

## Conventions

- Read-only toward GitHub. Only `repocard apply` changes repositories, behind an explicit `--yes`.
- Treat README text and model output as untrusted; everything the model returns goes through
  `sanitizeSpec` in `src/design/validate.ts`.
- Keep rendering fast: no blurred box-shadows or large CSS gradients in layouts; use native SVG
  in `src/render/background.ts`.
- `src/index.ts` is the only file that imports WebAssembly and fonts; keep the rest testable in Node.
  The one exception is `src/render/harfbuzz-workerd.ts`, which wrangler's `alias` swaps in for the
  `harfbuzzjs` package in the Worker bundle only: satori needs HarfBuzz, and the package's own
  entry cannot load on Workers (see that file's header).
- Never commit credentials. Configuration comes from Worker vars and secrets documented in the README.
- Add tests next to the behavior you change.
