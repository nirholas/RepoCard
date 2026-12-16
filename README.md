<p align="center">
  <img src="public/og.png" alt="RepoCard: AI-designed social previews for your GitHub repos" width="100%">
</p>

<h1 align="center">RepoCard</h1>

<p align="center">
  <strong>AI-designed social preview images for your GitHub repos.</strong><br>
  Paste a link. RepoCard reads your README, designs four original cards, and renders crisp 1280×640 PNGs.
</p>

<p align="center">
  <a href="https://repocard.xyz">Website</a> ·
  <a href="https://repocard.xyz/bulk/">Bulk export</a> ·
  <a href="https://repocard.xyz/docs/">Docs</a> ·
  <a href="#for-ai-agents">MCP server</a> ·
  <a href="https://www.npmjs.com/package/repocard">CLI</a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-7c9cff"></a>
  <a href="https://www.npmjs.com/package/repocard"><img alt="npm" src="https://img.shields.io/npm/v/repocard?color=c084fc"></a>
  <img alt="Cloudflare Workers" src="https://img.shields.io/badge/runs%20on-Cloudflare%20Workers-f38020">
  <img alt="MCP" src="https://img.shields.io/badge/MCP-ready-ff8cc6">
  <a href="https://repocard.xyz"><img alt="Website" src="https://img.shields.io/badge/try%20it-repocard.xyz-8ea6ff"></a>
  <a href="https://github.com/nirholas/RepoCard/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/nirholas/RepoCard?style=social"></a>
</p>

<p align="center"><sub>If RepoCard gives your repo a better first impression, please <a href="https://github.com/nirholas/RepoCard">⭐ star it</a>. It helps other developers find it.</sub></p>

---

**RepoCard is a free, open-source social preview generator for GitHub repositories:** it reads a repo's README, description and topics, has an AI art director design four original Open Graph cards, and renders them as 1280×640 PNGs you can upload, embed by URL, or apply to every repo of an account.

The **social preview** is the image people see when your repository link is shared on X, LinkedIn, Slack, Discord or iMessage. Most repos show GitHub's generic card, and template generators put every project on the same layout. RepoCard designs a card that fits *your* project instead.

- **Designed, not templated.** An LLM reads the description, README, topics and languages, then art-directs four distinct concepts: layout, palette, typography, a one-line tagline and keywords.
- **Crisp, correct text.** The model never draws pixels. Code renders the design with real fonts, so there's no garbled AI lettering. Output is exactly 1280×640 and under GitHub's 1 MB limit.
- **Always legible.** Twenty-four curated palettes that pass WCAG contrast, and brand accents adjusted until they're readable.
- **Every repo, not just one.** Bulk export for a whole account, a CLI that can upload to every repo, and a GitHub Action that keeps cards fresh.
- **Agent-native.** MCP server, OpenAPI spec and `llms.txt`, so AI agents can design and explain setup for you.
- **Runs on Cloudflare.** One Worker with Workers AI, KV and static assets. MIT licensed and self-hostable.

## Why RepoCard

| | GitHub default | Template generators | **RepoCard** |
|---|---|---|---|
| Design fits the project | No | Same layout for every repo | **Yes, art-directed from your README** |
| Choices per repo | 1 | 1 template | **4 concepts + fine-tuning** |
| Tagline | Raw description | Raw description | **Written for the card** |
| Contrast and legibility checks | n/a | No | **WCAG-checked palettes** |
| Whole account at once | No | No | **Bulk export, CLI upload, Action** |
| AI agents | No | No | **MCP server, OpenAPI, llms.txt** |
| Self-hostable | No | Varies | **Yes, one Cloudflare Worker (MIT)** |

**Use cases:** launching a project on Hacker News, X or Product Hunt; giving an organization's repos a consistent look; README header banners; letting your coding agent ship a preview with every new repo.

## Quick start

**On the web:** open [repocard.xyz](https://repocard.xyz), paste a repository link, pick a concept, and click **Download PNG**.

**As a URL** (embed anywhere):

```
https://repocard.xyz/card/OWNER/REPO.png
https://repocard.xyz/card/OWNER/REPO.png?variant=2&palette=paper
```

**From the terminal:**

```bash
npx repocard card vercel/next.js          # one card
npx repocard bulk your-username           # every public repo of an account
npx repocard apply your-username --yes    # upload them all (see below)
```

## Add it to GitHub

1. Open your repository's **Settings** (you need admin access).
2. Under **Social preview**, click **Edit → Upload an image…**
3. Choose the PNG. Done.

GitHub has **no public API** for the social preview: it can be read (`openGraphImageUrl` in GraphQL) but not set. That's why RepoCard offers three ways to cover many repositories:

| | What it does |
|---|---|
| **[Bulk export](https://repocard.xyz/bulk/)** | Cards for every public repo of a user or org, one-click settings links, ZIP download with an index of links. |
| **`repocard apply`** | Uploads each card through your **own** logged-in browser (Playwright). Dry run by default, keeps existing custom previews unless `--overwrite`, and verifies each upload through the API. |
| **GitHub Action** | Regenerates `.github/social-preview.png` on a schedule and can keep it as a README banner. |

### Automatic upload with the CLI

```bash
npm install -g playwright && npx playwright install chromium   # once

npx repocard apply your-username          # dry run: renders cards, shows the plan
npx repocard apply your-username --yes    # opens a browser; sign in; it uploads each card
```

You sign in to GitHub yourself in the browser window, and RepoCard never sees your password or cookies. With a token (`GITHUB_TOKEN`, `GH_TOKEN` or `gh auth login`), it skips repos where you aren't an admin and confirms each upload took effect. It drives GitHub's web UI, so a settings-page redesign can break it; failures print the settings link and PNG path so you can finish by hand.

### GitHub Action

```yaml
# .github/workflows/social-preview.yml
name: Social preview
on:
  workflow_dispatch:
  schedule:
    - cron: '0 6 * * 1'
permissions:
  contents: write
jobs:
  card:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: nirholas/RepoCard@v1
        with:
          readme-banner: true
```

Inputs: `variant`, `layout`, `palette`, `font`, `path` (default `.github/social-preview.png`), `readme-banner`, `readme-path`, `commit`, `commit-message`, `endpoint`. See [action.yml](action.yml).

## For AI agents

RepoCard is an MCP server (Streamable HTTP, no auth), listed in the
[official MCP Registry](https://registry.modelcontextprotocol.io/v0/servers?search=xyz.repocard/repocard)
as `xyz.repocard/repocard`:

```bash
claude mcp add --transport http repocard https://repocard.xyz/mcp
```

```jsonc
// Cursor (.cursor/mcp.json)
{ "mcpServers": { "repocard": { "url": "https://repocard.xyz/mcp" } } }
// VS Code (.vscode/mcp.json)
{ "servers": { "repocard": { "type": "http", "url": "https://repocard.xyz/mcp" } } }
```

| Tool | Purpose |
|---|---|
| `create_social_preview` | Design and render a card. Returns the PNG inline, a stable URL, the design and setup steps. |
| `get_design_concepts` | The four concepts with rationale and URLs (`refresh` for new ones). |
| `list_account_cards` | Card and settings URLs for every public repo of an account. |
| `how_to_set_social_preview` | Step-by-step instructions and automation options. |
| `get_design_options` | The full design vocabulary. |

Plain HTTP agents can use [`/llms.txt`](https://repocard.xyz/llms.txt) and [`/openapi.json`](https://repocard.xyz/openapi.json).

## HTTP API

| Endpoint | Returns |
|---|---|
| `GET /card/{owner}/{repo}.png` | PNG. Errors return a PNG explaining the problem, with the matching status. |
| `GET /card/{owner}/{repo}.svg` | SVG. |
| `GET /api/v1/cards/{owner}/{repo}` | Four concepts with specs, PNG/SVG URLs, Markdown, HTML and setup steps. |
| `POST /api/v1/cards` | Same, from `{"repo": "<any GitHub URL>", "refresh": true}`. |
| `GET /api/v1/users/{owner}/repos` | Public repos with card and settings URLs (`?forks=1&archived=1&limit=300`). |
| `GET /api/v1/options` | All layouts, palettes, fonts, backgrounds and parameters. |
| `POST /mcp` | MCP endpoint. |

Card parameters: `variant` (1-4), `layout`, `palette`, `font`, `background`, `mark`, `emoji`, `accent`, `title`, `tagline`, `chips`, `stats=0`, `owner=0`, `mode=fast`. Full reference in the [docs](https://repocard.xyz/docs/#api).

## How it works

```mermaid
flowchart LR
  A[Repository link] --> B[GitHub API<br/>metadata · README · languages]
  B --> C{Stored design?}
  C -- yes --> E
  C -- no --> D[LLM art director<br/>4 concepts from a closed vocabulary]
  D -->|invalid, slow or unavailable| F[Deterministic fallback]
  D --> V[Validate · clamp text · enforce contrast]
  F --> V
  V --> K[(KV)] --> E[Satori layout → native SVG backgrounds → resvg PNG]
  E --> G[Edge cache → 1280×640 PNG]
```

- The README is passed to the model as **untrusted data**. The model only chooses from enums plus short text, which is cleaned and length-limited before rendering.
- Designs are stored per repository, so a card's look is stable; stats refresh every few hours.
- Backgrounds are drawn as native SVG rather than CSS gradients, which rasterizes about 4-5× faster. A typical render takes ~50-300 ms of CPU.

## Self-hosting

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/nirholas/RepoCard)

```bash
git clone https://github.com/nirholas/RepoCard && cd RepoCard
npm install
npx wrangler login
npx wrangler secret put GITHUB_TOKEN    # fine-grained, public repositories, read-only
npm run deploy                          # KV and rate limiters are provisioned on first deploy
```

Before deploying your own copy, edit `wrangler.jsonc`: replace the `repocard.xyz` entries in `routes` with your domain (or remove `routes` and set `"workers_dev": true`), and set `PUBLIC_URL` to match.

> **Plan requirement:** new renders need more than the Free plan's 10 ms of CPU per request, so use the **Workers Paid** plan. Use a **custom domain** in production: the Workers Cache API, which caches rendered images at the edge, isn't available on `*.workers.dev`.

| Setting | Kind | Purpose |
|---|---|---|
| `AI` | binding | Workers AI. Remove for deterministic designs only. |
| `DESIGNS` | KV binding | Stores designs so each repo keeps a stable look. |
| `RENDER_LIMITER`, `AI_LIMITER` | rate limit bindings | Per-IP limits for new renders (60/min) and AI generations (10/min). |
| `GITHUB_TOKEN` | secret | 5,000 instead of 60 GitHub API requests/hour. Strongly recommended. |
| `AI_PROVIDER` | var | `workers-ai` (default), `openai-compatible`, or `none`. |
| `AI_MODEL` | var | Default `@cf/meta/llama-3.3-70b-instruct-fp8-fast`. |
| `LLM_BASE_URL`, `LLM_MODEL`, `LLM_API_KEY` | var / secret | Any OpenAI-compatible endpoint (Groq, OpenRouter, Gemini, Together, Ollama). |
| `PUBLIC_URL` | var | Canonical origin for returned URLs. |

## Development

```bash
npm install
npm run dev                                   # local Worker at http://localhost:8787
npm test                                      # unit, API, MCP and real rendering tests
npm run typecheck
npm run preview -- vercel/next.js             # render cards to ./preview with Node
npm run preview -- --matrix nirholas/three.ws # every layout × sample palettes
```

```
src/
  design/     vocabulary, palettes, contrast, AI designer, deterministic fallback
  render/     Satori layouts, native SVG backgrounds, fonts, render engine
  lib/        repo link parsing, GitHub client, HTTP helpers
  app.ts      routes · service.ts caching and designs · mcp.ts MCP server
public/       website (generator, bulk export, docs)
packages/cli/ the `repocard` npm package
action.yml    the GitHub Action
test/         Vitest suites
```

See [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and [SUPPORT.md](SUPPORT.md). Report vulnerabilities privately per [SECURITY.md](SECURITY.md). Coding agents: start with [AGENTS.md](AGENTS.md) and [llms.txt](llms.txt).

## FAQ

**What is a GitHub social preview image?** The Open Graph image shown when a repository link is shared on X, LinkedIn, Slack, Discord or iMessage. Without one, GitHub shows a generic card with the repo name and your avatar.

**What size should a GitHub social preview be?** GitHub recommends 1280×640 pixels and requires under 1 MB. Every RepoCard PNG is exactly 1280×640 and under that limit.

**How do I set it?** Repository **Settings**, **Social preview**, **Edit**, **Upload an image**. GitHub has no API for setting it, so for many repos use [bulk export](https://repocard.xyz/bulk/), `npx repocard apply` (uploads through your own browser) or the GitHub Action. See [Add it to GitHub](#add-it-to-github).

**Is it free?** Yes. The hosted service at repocard.xyz needs no account or API key, with per-IP limits of 60 new renders and 10 AI designs a minute. The code is MIT licensed and self-hostable on one Cloudflare Worker.

**Does it work with private repos?** No. It reads public data through the GitHub API and never asks for account access.

**Which model designs the cards?** An open model on Cloudflare Workers AI by default; any OpenAI-compatible endpoint when self-hosting. If the model fails, RepoCard falls back to deterministic designs, so you always get a card.

**Can the AI put garbled text on my card?** No. The model only picks a layout, palette, typography and short text from a closed vocabulary; code renders the card with real fonts (Satori and resvg), and the README is treated as untrusted data.

**Can an AI agent make one for me?** Yes. Add the MCP server (`https://repocard.xyz/mcp`, listed in the official MCP Registry as `xyz.repocard/repocard`) to Claude Code, Cursor or VS Code and ask for a social preview. There is also an [OpenAPI spec](https://repocard.xyz/openapi.json) and [llms.txt](https://repocard.xyz/llms.txt).

**Why does X/LinkedIn still show the old image?** Platforms cache link previews for days. Most have a tool to refresh a URL.

## Star and share

If RepoCard helped, a ⭐ on [GitHub](https://github.com/nirholas/RepoCard) means a lot. Share it:
[X](https://x.com/intent/post?text=AI-designed%20social%20preview%20images%20for%20GitHub%20repos&url=https%3A%2F%2Frepocard.xyz) ·
[LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Frepocard.xyz) ·
[Reddit](https://www.reddit.com/submit?url=https%3A%2F%2Frepocard.xyz&title=RepoCard%3A%20AI-designed%20social%20previews%20for%20GitHub%20repos) ·
[Hacker News](https://news.ycombinator.com/submitlink?u=https%3A%2F%2Frepocard.xyz&t=RepoCard%3A%20AI-designed%20social%20previews%20for%20GitHub%20repos)

## License

[MIT](LICENSE). Fonts are bundled under the SIL Open Font License ([notices](src/render/font-files/LICENSES.txt)); emoji are [Twemoji](https://github.com/jdecked/twemoji) (CC-BY 4.0). RepoCard is not affiliated with GitHub.
