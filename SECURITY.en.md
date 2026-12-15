# Security Policy

**Language:** [English](./SECURITY.en.md) · [Français](./SECURITY.fr.md) · [Español](./SECURITY.es.md) · [粵語](./SECURITY.yue.md) · [中文](./SECURITY.md)

## Supported versions

| Version | Status | Notes |
| --- | --- | --- |
| 1.9.x | ✅ Accepting vulnerability reports | Current live site and APK |
| ≤ 1.8.x | ❌ No longer maintained | Please upgrade to 1.9.x |

The site is published via GitHub Pages; the APK is published via GitHub Releases. Offline caches of older versions are replaced automatically by the Service Worker — no manual action needed.

## How to report a vulnerability

**Do not** open a public Issue. In order of preference:

1. **GitHub private vulnerability reporting**: Repository `Security` → `Report a vulnerability` (Private vulnerability reporting).
2. If that entry is unavailable, use the contact shown on the repository `Security` page, with the subject prefixed by `[SECURITY]`.

Please include as much as possible: affected version / entry point (web, PWA, APK, build scripts), reproduction steps or a minimal PoC, impact assessment (information disclosure / tampering / denial of service), and your environment (browser version or Android version).

**Response times**: acknowledgment within 3 business days, initial assessment within 7 business days; after the fix ships, we will credit you in the Release notes (unless you prefer to stay anonymous).

## Security boundaries (read first — it saves a round of communication)

**This project is a teaching site, not a security boundary.**

- **The grading sandbox is not an isolated environment.** Exercises run inside Pyodide (CPython compiled to WebAssembly) within your own browser process. It can read and write only the page's virtual filesystem and never touches your real disk; however, **do not** treat it as a sandbox for running untrusted third-party code.
- **Learning data stays on your device.** Progress, notes, wrong-answer queue, daily goals, etc. are all stored in the browser's `localStorage` / IndexedDB, or in the app's private directory inside the APK. There is no account system and nothing is uploaded to any server. Clearing browser data or uninstalling the app loses everything — this is by design, not a defect.
- **The APK is debug-signed.** The APK in Releases is signed with Android's default debug keystore (`android:debuggable` is true) and targets personal side-loading and internal testing. It is **not suitable** for public distribution or for handling sensitive data.
- **Third-party runtime.** The Python runtime (Pyodide) is loaded from jsDelivr at the pinned version `v0.26.4`, with three-source fallback. SRI is currently not applied (limited by in-worker loading); this is a known supply-chain exposure: if the CDN were compromised, the risk lands on the runtime. Mitigations: the site CSP allows only the jsDelivr origin, and already downloaded versions keep working from the offline cache.
- **CSP status.** `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `frame-src 'none'`; however `script-src` must keep `'unsafe-eval'` and `'wasm-unsafe-eval'` (a hard requirement for Pyodide compiling Python), and `style-src` keeps `'unsafe-inline'`. These are deliberate trade-offs; reports asking to "remove eval" will not be accepted.
- **GitHub Pages sends no security response headers.** `X-Content-Type-Options`, `Strict-Transport-Security`, and `Content-Security-Policy` response headers cannot be set; the site-side policy only takes effect through the CSP `<meta>` tag in `index.html`.

## Out of scope

- Issues that require a rooted / jailbroken device.
- Public CVEs of dependencies themselves (tracked by Dependabot; PRs to upgrade are welcome).
- Content correctness, translation quality, and UI experience of the lessons → use a regular Issue.
- Social engineering, physical access, or attacks on the GitHub account itself.

## Supply-chain and repository hardening status

- Dependency vulnerabilities are tracked by both `npm audit` and Dependabot; `@capacitor/*` auto-updates patches only — major versions are upgraded manually with regression testing.
- Workflows default to `contents: read`; only the release job elevates to `contents: write`. All third-party actions are pinned by commit SHA; upgrades arrive only through Dependabot PRs.
- CodeQL covers `actions` / `javascript-typescript` / `python` with the `security-extended` query suite.
- Before committing, run the local content-integrity and syntax checks (see `.github/workflows/ci.yml`).

## License

This project uses the Tsunmi Source Available License v3.5 (not an OSI open-source license); see `LICENSE` at the repository root. Security research within reasonable scope is unrestricted: you may test on **your own** deployment or local copy, but you may not distribute modified versions on that basis.

Copyright (c) 2026 tsunmi.
