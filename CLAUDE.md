# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`http-code-util`: a tree-shakeable TypeScript library of HTTP status code constants, reason phrases, descriptions and helpers. Published to npm as ESM + UMD built by Vite in library mode. Package manager: pnpm. Node >= 18.

## Commands

```sh
pnpm build            # tsc type-check (tsconfig.build.json, noEmit) + vite lib build -> dist/ (incl. rolled-up .d.ts)
pnpm lint             # eslint . --ext ts   (pnpm lint:fix to autofix)
pnpm test             # vitest (watch mode); `pnpm test --run` for one pass
pnpm test -- <file|pattern>   # run a single test file
pnpm treecheck        # build, then agadoo verifies dist/http-code-util.js is tree-shakeable
pnpm table            # regenerate README code table from dist/ (run pnpm build first)
pnpm cs               # add a changeset; pnpm cs:version bumps; pnpm release = build + publish
```

Tests live next to source as `*.test.ts` (excluded from the d.ts build); `lib/util/util.test.ts` covers the helpers via the public entry.

## Architecture

Data is layered; each layer is built from the one below, all `as const` so literal types flow through:

1. `lib/codes/{1..5}XX-constants.ts`: source of truth. Per code: `HTTP_<n>_CODE`, `HTTP_<n>_NAME`, `HTTP_<n>_DESCRIPTION`, and `HTTP_<n>` (a `StatusCodeInfo` object), wrapped in `//#region "<n>"`.
2. `lib/codes/{1..5}XX.ts`: per class, `HTTP_<c>XX_CODES` / `_NAMES` arrays (order matters: names are zipped to codes by index), `HTTP_<c>XX_RECORD`, and the derived `HTTP_<c>XX_CODE_TYPE` / `_NAME_TYPE` union types.
3. `lib/codes/index.ts`: re-exports everything plus aggregates (`HttpStatus`, `httpStatusCodes`, `httpStatusNames`, `HttpStatus*XXX`). Aggregates pull in every code; they carry a `🍃 impacts tree-shaking` doc warning.
4. `lib/codes/constants/`: `StatusCodes`, `ReasonPhrases`, `StatusExplenation` namespaces keyed by SCREAMING_SNAKE names (http-status-codes-style API). Spelling "Explenation" is intentional/public API; don't rename.
5. `lib/types/types.ts`: `HttpStatusCode` / `HttpStatusName` = union of the per-class types.
6. `lib/codes/internal.ts`: code<->name lookup maps built by zipping `httpStatusCodes` with `httpStatusNames`.
7. `lib/util/checks.ts` (`isSuccess`, `isError`, ...) and `lib/util/get.ts` (`getStatusCode`, `getReasonphrase`, ...).

Entry point: `lib/http-code-util.ts` re-exports `codes/`, `types/` and `util/`. Internal modules must import from `codes/` / `types/` directly, never from the entry file, to avoid import cycles.

### Adding or changing a status code

Touch every layer: constants file → class file (`_CODES`, `_NAMES` at the same index, `_RECORD`) → `constants/status-codes.ts`, `reason-phrases.ts`, `explenations.ts` → then `pnpm build && pnpm table` to refresh the README table between `<!--codetable:start-->`/`<!--codetable:end-->` → add a changeset.

### Tree-shaking conventions

`package.json` sets `sideEffects: false`. Every top-level call expression (including nested call arguments and `.map()`/`Object.fromEntries()`) needs a `/* #__PURE__ */` annotation, or `pnpm treecheck` fails. Keep per-code constants importable without dragging in aggregates.

## Conventions

- Imports inside `lib/` use either `.js` or `.ts` extensions (`allowImportingTsExtensions`, NodeNext resolution); follow the surrounding file.
- Runtime/type helpers (`Prettify`, `and`/`or`/`not`) come from `only-utils`; it is bundled into the d.ts rollup (see `vite.config.ts`).
- Prettier enforced via eslint (`prettier/prettier`, `endOfLine: auto` for Windows CRLF checkouts), 2-space indent, unused vars allowed with `_` prefix. `//#region` markers are allowed.
- `only-utils` `not(f)` returns a negated *function*, not a curried helper; don't use it to build partially-applied predicates.
- Releases via changesets (`.changeset/`, base branch `main`).
