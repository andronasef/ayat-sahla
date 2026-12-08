# CLAUDE.md

See README.md for what the app is, commands, and deployment.

- Bun + vinext (Next.js App Router API on Vite). Import `next/*` as in Next.js; vinext shims them.
- UI text is Egyptian Arabic, RTL. Use logical Tailwind classes (`ms-`, `me-`, `start`, `end`).
- Verse data never goes in the repo: it lives in SQLite under `DATA_DIR` (a Dokploy volume).
- Search works on `verses.search_text`, built by `normalizeArabic`; keep `highlightParts` in step with it.
- Admin APIs check the session themselves (`proxy.ts` only guards `/admin` pages). Upload bodies are
  sent raw, not multipart: vinext caps multipart POSTs at the 1 MB server-action limit.
- Run `bun test` and `bun run typecheck` before committing; `bun run build` for a production check.
