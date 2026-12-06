# MDCP — Markdown Competitive Programming

A static reader for the **Competitive Programming using C++** book. It turns the
chapter folders of markdown into a dark, responsive website with a tree index, a
proper typographic reader, rendered mathematics, and collapsible solutions.

No framework, no bundler, no database. Three HTML pages, plain CSS, plain JS, and
a small Python script that builds a manifest from the markdown you already have.

---

## Quick start

The site must be served over HTTP — browsers refuse to `fetch()` local `.md`
files from `file://`. From the repository root:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000/MDCP/>.

On Windows you can double-click **`serve.bat`** instead; it starts the server at
the repository root and opens the browser.

> Why the repository root? The markdown lives in `CPP for CP/`, `CP Level 1/`, …
> and the site fetches it with `../`. Serving the root keeps one copy of the
> content instead of duplicating it into `MDCP/`.

---

## Pages

| Page | File | Purpose |
| --- | --- | --- |
| **Home** | `index.html` | The pitch, book stats, a chapter grid, and “continue reading”. |
| **Index** | `tree.html` | The tree: chapters expand into topics. Search, expand/collapse all, per-chapter progress. |
| **Reader** | `viewer.html` | Renders one `.md` file. Previous / Index / Next at the bottom. Not linked from the home page; it opens from a node. |

The reader is addressed as `viewer.html?path=<url-encoded path to .md>`.

---

## Layout

```
MDCP/
├─ index.html            Home
├─ tree.html             Index (the tree)
├─ viewer.html           Markdown reader
├─ serve.bat             Windows convenience launcher
├─ data/
│  ├─ manifest.json      Generated: chapters, topics, reading time, flat order
│  └─ manifest.js        Same payload as a global, so the UI works from file://
├─ assets/
│  ├─ css/
│  │  ├─ base.css        Tokens, reset, nav, buttons, footer
│  │  ├─ home.css        Hero, stats, chapter cards, anatomy
│  │  ├─ tree.css        The tree page
│  │  └─ viewer.css      Prose typography, code, tables, TOC, pager
│  ├─ js/
│  │  ├─ app.js          Shared: manifest, storage, paths, formatting
│  │  ├─ home.js         Home rendering
│  │  ├─ tree.js         Tree rendering, search, progress
│  │  └─ viewer.js       Markdown → HTML, maths, highlighting, pager
│  ├─ vendor/            marked, KaTeX (+ fonts), highlight.js — vendored
│  └─ favicon.svg
└─ tools/
   ├─ build_manifest.py  Scans the book folders → data/manifest.json
   └─ download_vendor.js Re-downloads the vendor libraries (run once)
```

Vendored libraries mean the site works **offline** once loaded; Google Fonts is
the only optional network request.

---

## Rebuilding the manifest

Run this whenever you add, rename, or remove a topic (or add a whole chapter):

```bash
python MDCP/tools/build_manifest.py
```

It reads every chapter folder next to `MDCP/`, in book order, and records:

- chapter title from the folder's `README.md` H1,
- every `Topic NN - Title.md` in numeric order,
- word count, estimated reading time (210 wpm), section count,
- code blocks, complete programs, and `<details>` solutions,
- one flat sequence used by previous / next navigation.

It writes both `data/manifest.json` (for `fetch`) and `data/manifest.js` (for
`file://` browsing of the UI).

Chapter order is defined once at the top of `build_manifest.py` in
`CHAPTER_ORDER`; folders not listed there are appended alphabetically. The
current list includes Chapters 1–5, so `CP Level 4/` is already in book order.

---

## How a page is rendered

1. `fetch` the `.md` file relative to the repository root.
2. **Protect maths** — display and inline `$…$` spans are swapped for
   placeholders *before* markdown parsing, then rendered with KaTeX afterwards.
   This is why `\\` row breaks inside `\begin{cases}` survive: a markdown parser
   would otherwise collapse them.
3. Parse with **marked** (GFM tables, task lists, raw `<details>` pass through).
4. Decorate: wrap tables for horizontal scroll, add copy buttons and
   highlight.js to code blocks, assign heading ids, build the “On this page”
   rail, rewrite relative `.md` links into reader links, resolve images.
5. Build the page chrome: breadcrumbs, word/minute chips, pager from the flat
   manifest order, reading-progress line.
6. Mark the page visited in `localStorage`.

### Supported markdown extras

- `$inline$` and `$$display$$` maths, including multi-line environments.
- GFM tables, task lists, strikethrough.
- Raw `<details><summary>Solution</summary>…</details>` togglers, styled as cards.
- Relative links between `.md` files (e.g. `../CP Level 3/Topic 01 - ….md`)
  become reader links; external links open in a new tab.
- Fenced code with a language tag; `cpp` gets C++ highlighting, `text` is
  treated as program output and left uncoloured.

---

## Reading progress

Everything is local to the browser:

- `mdcp:visited` — array of paths read,
- `mdcp:last` — last page opened (drives “continue reading”),
- `mdcp:expanded` — which chapters are open in the tree,
- `mdcp:fontSize` — reader text size.

The Index page has a **Reset** button. Nothing is sent anywhere.

---

## Customising

Design tokens live at the top of `assets/css/base.css`:

```css
--bg: #07090d;
--text: #e8eef7;
--mint: #6ee7b7;
--blue: #60a5fa;
--violet: #c084fc;
--grad: linear-gradient(100deg, #6ee7b7, #60a5fa, #c084fc);
--font: "Inter", system-ui, …;
--mono: "JetBrains Mono", ui-monospace, …;
```

Chapter accent colours come from `ACCENTS` in `build_manifest.py` and are applied
as a per-chapter CSS variable, so the tree and the home cards stay in sync.

To point the reader at a different content root, change `MDCP.contentRoot` in
`assets/js/app.js` (default `"../"`).

---

## Adding a chapter

1. Create a folder next to the existing chapters, e.g. `CP Level 5/`.
2. Add `README.md` whose first heading is `# Chapter 6 — CP Level 5`.
3. Add files named `Topic 01 - ….md`, `Topic 02 - ….md`, … (zero-padded).
4. Run `python MDCP/tools/build_manifest.py`.
5. Commit the new folder and the rebuilt `data/manifest.json` / `data/manifest.js`, then push.
6. Reload the Index — the new tree is there, and Netlify redeploys from `main`.

No HTML edit is needed: the home page, the tree, and the previous/next chain all
come from the manifest.

---

## Live site and deployment

The browser edition is live at [mdcp-book.netlify.app](https://mdcp-book.netlify.app/). Netlify redirects the bare domain to `/mdcp/`, which is where it serves the app.

Deployment is automatic:

- The Netlify site is connected to the `codec07/cp-book` repository and deploys the `main` branch.
- Every push triggers a new deploy. No build command is needed: the manifest is generated locally and committed with the chapter.
- `netlify.toml` at the repository root sets `publish = "."`, because the reader fetches the chapter `.md` files from the repository root.
- `/MDCP/data/*` is served with `Cache-Control: no-cache`, so a new manifest is picked up on the next page load instead of being cached.

If you deploy elsewhere, publish the repository root, not `MDCP/` alone; otherwise the app loads but every topic fetch returns 404.

---

## Browser support

Modern evergreen browsers (Chrome/Edge 111+, Firefox 113+, Safari 16.4+). The
CSS uses `color-mix()`, `:is()`, container-free grid tricks, and `grid-template-rows: 0fr`
animation for the tree; JS uses `Array.prototype.find`, `URL`, and optional
chaining nowhere critical.
