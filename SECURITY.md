# Security policy

## Reporting a vulnerability

Please report vulnerabilities privately through GitHub's
[private vulnerability reporting](https://github.com/nirholas/RepoCard/security/advisories/new).
Do not open a public issue for security problems.

Include what you found, how to reproduce it, and the impact you expect. You should get a
response within a few days. Once a fix ships, we're happy to credit you in the advisory.

## Scope

In scope:

- The RepoCard Worker (`src/`): routes, MCP server, caching, rate limiting, rendering.
- The web UI (`public/`).
- The `repocard` CLI (`packages/cli/`), including `repocard apply`.
- The GitHub Action (`action.yml`, `action/`).

Examples of issues we care about: server-side request forgery, prompt injection that escapes
the design vocabulary, script execution through rendered SVGs, cache poisoning, rate-limit
bypasses with real impact, credential exposure, and script injection in the Action.

## Design notes

- RepoCard is read-only toward GitHub. The service never writes to GitHub and never asks
  for account access. Only `repocard apply` changes repositories, and only in a browser the
  user signs into themselves, after an explicit `--yes`.
- README text is treated as untrusted model input. Model output is restricted to closed
  enums plus short, cleaned text.
- Outbound image fetches are limited to `avatars.githubusercontent.com`; emoji and fallback
  fonts come from fixed hosts.
- SVG responses are served with a restrictive `Content-Security-Policy`.
- Secrets (`GITHUB_TOKEN`, `LLM_API_KEY`) are Worker secrets and are never logged or
  returned.

<!-- pq-crypto:start -->
## Cryptography and post-quantum readiness

Reviewed 2026-12-10 against NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA), NIST IR 8547 and NSA CNSA 2.0.

| Area | What this repository uses | Quantum status |
|---|---|---|
| Transport (Node.js) | TLS comes from the OpenSSL bundled with Node. `engines.node` is `^22.20.0 \|\| >=24.5.0`. | Node 22.20+ and 24.5+ bundle OpenSSL 3.5, which offers the hybrid X25519MLKEM768 key exchange (X25519 plus ML-KEM-768, FIPS 203) by default. Node 18 and 20 are end of life and bundle OpenSSL 3.0, which cannot negotiate it. |
| Keys and signatures | A scan with three.ws `pq-scan` finds no key exchange, signature or wallet key code in this repository. | Nothing to migrate beyond the transport above. |

Dates that apply: NIST IR 8547 (final, October 2026) deprecates quantum-vulnerable signatures and key establishment (RSA, ECDSA, EdDSA, ECDH) after 2030 and disallows them after 2035, and disallows 112-bit symmetric ciphers in 2030. CNSA 2.0 requires quantum-resistant algorithms in new US National Security System acquisitions from 2027-01-01. AES-256 and SHA-256 or stronger keep their security margin against quantum search.

Report a weakness in this section the same way as any other vulnerability. To re-run the scan: `node scripts/pq-scan.mjs <path-to-this-repo>` from [nirholas/three.ws](https://github.com/nirholas/three.ws).
<!-- pq-crypto:end -->
