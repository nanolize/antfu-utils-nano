# antfu-utils-nano

[![nanolized by nanolize](https://img.shields.io/badge/nanolized_by-nanolize-76B900?style=flat&labelColor=050607)](https://nvlabs.github.io/nanolize/)
[![Upstream](https://img.shields.io/badge/upstream-antfu%2Futils%4091f8cf73-050607?style=flat&labelColor=16181B)](https://github.com/antfu/utils/tree/91f8cf73bebddae8f7ebcac82e47c9bcba9805e2)
[![Source Tokens](https://img.shields.io/badge/source_tokens-%E2%88%9247.6%25-76B900?style=flat&labelColor=050607)](#2-size--scope-breakdown)
[![Behavior Checks](https://img.shields.io/badge/behavior_checks-18%2F18_pass-76B900?style=flat&labelColor=050607)](#3-verification--benchmarks)
[![License](https://img.shields.io/badge/license-MIT-4C7614?style=flat&labelColor=050607)](LICENSE)
[![Verification Demo](https://img.shields.io/badge/demo-verification_report-76B900?style=flat&labelColor=050607)](https://nvlabs.github.io/nanolize/results/antfu-utils/)

A [*nanolize*](https://nvlabs.github.io/nanolize/) rewrite of [`antfu/utils`](https://github.com/antfu/utils/tree/91f8cf73bebddae8f7ebcac82e47c9bcba9805e2) (`@antfu/utils`) at commit `91f8cf73` — **47.6% fewer source tokens** (**−49.5%** across in-scope source & config), keeping **20 / 22 capabilities** (`scope=core`) and passing all **18 / 18 frozen behavior checks** and **5 / 5 installation checks**.

> The original upstream README is preserved in [`README.md`](README.md). To inspect the exact rewrite diff against the upstream snapshot, run `git diff c12c92f3 d01a71fa` (the upstream snapshot and the rewrite, the first two commits of this repository).

---

## 1. Nanolization Summary

| Field | Value |
|---|---|
| **Upstream Repository** | [`antfu/utils`](https://github.com/antfu/utils) |
| **Base Commit** | [`91f8cf73bebddae8f7ebcac82e47c9bcba9805e2`](https://github.com/antfu/utils/tree/91f8cf73bebddae8f7ebcac82e47c9bcba9805e2) (`91f8cf73`) |
| **License** | MIT License ([`LICENSE`](LICENSE)) |
| **Domain / Language** | Common JavaScript/TypeScript utilities · TypeScript |
| **Scope** | `Selected` (`scope=core`) — **20 / 22** capabilities retained & verified (`2` dropped: `lint`, `vendor`) |
| **In-Scope Size (source & config)** | `8,087 → 4,082` tokens (**−49.5%**, 50.48% retained) |
| **Source-Only Size (excl. kept)** | `7,203 → 3,775` tokens (**−47.6%**, 52.41% retained) · `906 → 378` lines (**−58.3%**) · `15 → 9` rewritten/dropped files |
| **Kept Verbatim** | `2` files · `1,394` tokens (`src/p.ts`, `src/promise.ts` — byte-identical to upstream) |
| **Behavior Checks** | **18 / 18 passed** (`152` test cases; `7` designed test files included under `tests/nanolize_contracts/`) |
| **Installation Checks** | **5 / 5 passed** (build, typecheck, import) |
| **Performance Criteria** | Not measured (`performance=off`) |
| **Run Status** | `succeeded` (no gaps; see [Section 4](#4-verification-scope--known-gaps)) |
| **Run Cost & Wall Time** | `$35.43` · `38min` |
| **Harness & Agent** | *nanolize* (`main@e79de5dd`, v0.8.0) · Claude Fable 5.2 (`effort=high`, `scope=core`, `unattended=on`, `pair=on`, `parallel=on`, `untested=rewrite`) · `2026-12-02` |
| **Interactive Demo** | [nvlabs.github.io/nanolize/results/antfu-utils/](https://nvlabs.github.io/nanolize/results/antfu-utils/) |

---

## 2. Size & Scope Breakdown

Measured across source and configuration files (excluding tests; tiktoken `cl100k_base`):

| Category | Files (Orig → Nano) | Lines (Orig → Nano) | Tokens (Orig → Nano) | Token Change |
|---|---:|---:|---:|---:|
| **Rewritten code (source-only, excl. kept)** | 15 → 9 | 906 → 378 | 7,203 → 3,775 | **−47.6%** |
| **In-scope source & config (excl. kept & dropped)** | — | — | 8,087 → 4,082 | **−49.5%** |
| **Job-reported (incl. 2 dropped-only files in orig)** | — | — | 8,292 → 4,082 | **−50.8%** |
| **Kept verbatim** (`src/p.ts`, `src/promise.ts`) | 2 → 2 | — | 1,394 → 1,394 | 0.0% |

**What was kept verbatim (`2` files, `1,394` tokens):**
- `src/p.ts` and `src/promise.ts` were retained byte-identical to upstream so the repository's `tsc --noEmit` typecheck continues to pass cleanly across all test files.

**What was consolidated / omitted:**
- `src/base.ts`, `src/equal.ts`, `src/guards.ts`, and `src/time.ts` were consolidated into the remaining modules under `src/` while keeping their exported behavior intact.
- Two non-core capabilities (`lint` / `eslint.config.mjs` and `vendor` / `src/vendor.ts`) were excluded by `scope=core` (`2` dropped-only files, `205` tokens).

---

## 3. Verification & Benchmarks

### 3.1 Run Verification Summary

| Verification Track | Result | Notes |
|---|---|---|
| **Frozen behavior checks** | **18 / 18 pass** | `152` test cases across upstream Vitest tests and `7` designed contract test files |
| **Installation checks** | **5 / 5 pass** | Package builds (`unbuild`), type-checks (`tsc --noEmit`), and imports cleanly |
| **Performance criteria** | Not measured | `performance=off` for the 2026-12-02 benchmark batch |
| **Run cost & wall time** | `$35.43` · `38min` | End-to-end *nanolize* rewrite run |

### 3.2 Post-Delivery Equivalence Reference

- The interactive demo at [nvlabs.github.io/nanolize/results/antfu-utils/](https://nvlabs.github.io/nanolize/results/antfu-utils/) verifies **6 / 6 byte-identical** outputs on arrays, objects, deep merge, string helpers, math & type guards, and seeded shuffle/random strings against upstream commit `91f8cf73`.

---

## 4. Verification Scope & Known Gaps

*nanolize* reports verification outcomes and boundaries explicitly rather than claiming complete equivalence:

- **Run status**: `succeeded` (`0` recorded gaps; all `20 / 20` selected capabilities verified after test design added `7` test files for `base`, `equal`, `guards`, `time`, and `types`).
- **Scope (`core`)**: Two capabilities (`lint`, `vendor` — throttle/debounce) were intentionally excluded from this core edition.
- **No performance checks**: Run executed with `performance=off`.
- **Advisory size target**: Job-reported whole-baseline ratio met the 50% target (`49.23%`); on strictly in-scope files alone, retained size is `50.48%` (`−49.5%`).

---

## 5. Quick Start

### Installation

Requires Node.js and `pnpm` (package manager pinned to `pnpm@10.17.0` in `package.json`).

```bash
git clone https://github.com/nanolize/antfu-utils-nano.git
cd antfu-utils-nano

pnpm install
pnpm run build
```

### Basic Usage

```ts
import { partition, uniq, deepMerge, template, clamp } from './src/index.ts'

console.log(partition([1, 2, 3, 4, 5, 6], i => i % 2 === 0))
console.log(uniq([3, 1, 3, 2, 1]))
console.log(deepMerge({ port: 80, tls: { on: false } }, { tls: { on: true } }))
console.log(template('Hello {0}!', 'nanolize'))
console.log(clamp(15, 0, 10))
```

### Running Tests

```bash
# Run full test suite (upstream + nanolize_contracts)
pnpm test -- --run

# Type-check
pnpm run typecheck
```

---

## 6. Repository Layout & Differences from Upstream

### Layout

- `src/` — Core TypeScript utilities (`array.ts`, `function.ts`, `index.ts`, `is.ts`, `math.ts`, `object.ts`, `p.ts`, `promise.ts`, `string.ts`, `types.ts`, `utils.ts`)
- `tests/` — Upstream test suite plus `7` frozen contract test files under `tests/nanolize_contracts/`
- `build.config.ts`, `package.json`, `tsconfig.json`, `pnpm-lock.yaml` — Build and package configuration

### Key Differences from Upstream (`91f8cf73`)

- **Consolidated modules**: `src/base.ts`, `src/equal.ts`, `src/guards.ts`, and `src/time.ts` were merged into the remaining modules under `src/` (`15 → 9` rewritten/dropped source files, `906 → 378` lines).
- **Scoped to core**: `src/vendor.ts` (`vendor` capability) and `eslint.config.mjs` (`lint` capability) were omitted under `scope=core`.
- **Non-functional repo files trimmed**: `.github/`, `.vscode/`, `CONTRIBUTING.md`, and `docs/` were removed during nanolization.
- **Preserved documentation**: Upstream [`README.md`](README.md) is kept at the repository root with a top notice linking here, and [`LICENSE`](LICENSE) is preserved verbatim.
- **Inspecting exact changes**: Commit 1 (`c12c92f3`) is the unmodified upstream snapshot at `91f8cf73`; Commit 2 (`d01a71fa`) applies the nanolized rewrite and documentation. Later commits change this document only.

---

## 7. About *nanolize*, License & Citation

[*nanolize*](https://nvlabs.github.io/nanolize/) rewrites a repository from scratch into a nano one — cutting code tokens while preserving selected behaviors under frozen verification.

- **Project Page**: [nvlabs.github.io/nanolize/](https://nvlabs.github.io/nanolize/)
- **Documentation**: [ggeeyyi.github.io/nanolize-docs/](https://ggeeyyi.github.io/nanolize-docs/)
- **Organization**: [github.com/nanolize](https://github.com/nanolize)

### License & Attribution

This repository is a derivative work of [@antfu/utils](https://github.com/antfu/utils) and remains licensed under the **MIT License** (see [`LICENSE`](LICENSE)). All original copyrights belong to Anthony Fu.

### Citation

```bibtex
@misc{antfu_utils,
  title        = {@antfu/utils},
  author       = {Anthony Fu},
  howpublished = {\url{https://github.com/antfu/utils}},
  year         = {2021}
}

@techreport{nanolize2026,
  title  = {nanolize Code with Agents},
  author = {{nanolize Contributors}},
  year   = {2026}
}
```
