# Changelog

## Unreleased

- Three layouts made to be read at feed size, based on a study of the 2,921 custom cards among the
  13,173 GitHub repositories with 5,000+ stars (`docs/research/social-previews.md`): `billboard`
  (huge name, one huge object), `lockup` (mark and name as a logo) and `statement` (the promise is
  the headline). Every new set of concepts leads with them; the six existing layouts remain, one per set.
- Eight palettes: seven full-strength color fields, and `brand`, which builds the whole card from the
  accent or from the color of the owner's avatar. Text stays at 7:1 contrast on any color.
- Taglines on feed layouts are one whole phrase of about 48 characters and never end in "…".
- Repositories of personal accounts get an object drawn from their subject instead of the owner's avatar.
- `flat` background. Designs stored before this release are kept until they expire or are regenerated.

## 1.0.1 (2026-12-10)

- Cards render on Cloudflare Workers again. satori's HarfBuzz text shaper crashed in workerd; a
  loader now bundles the wasm and replaces its runtime code generation with precompiled
  trampolines (`npm run hb:trampolines`). A test boots the real bundle in local workerd.
- Security: satori is overridden to 0.33.5 and fflate to 0.7.5, closing GHSA-wx4j-mvgx-mqwp
  (improper SVG escaping) and the fflate advisory.
- A revoked or expired `GITHUB_TOKEN` no longer takes cards down: the Worker logs a warning and
  continues unauthenticated.
- Discovery: listed in the official MCP Registry as `xyz.repocard/repocard` (`server.json`, domain
  proof at `/.well-known/mcp-registry-auth`) and claimable on Glama (`glama.json`); robots.txt,
  sitemap, `.well-known` endpoints, canonical URLs, JSON-LD and committed `llms.txt`.
- The CLI bundle builds identically from any directory.
- Node releases without post-quantum TLS are no longer supported.

## 1.0.0 (2026-11-20)

First release.

- AI-designed social previews: four concepts per repository from a closed design vocabulary
  (6 layouts, 16 palettes, 6 type pairings, 6 backgrounds), with a deterministic fallback.
- Cloudflare Worker serving PNG and SVG cards, JSON API, OpenAPI 3.1, `llms.txt`, and an MCP server.
- Website with generator, fine-tuning, bulk export with ZIP, and docs.
- `repocard` CLI: `card`, `bulk`, `status`, and `apply` (browser-automated upload).
- GitHub Action that keeps `.github/social-preview.png` committed and an optional README banner.
