# MDCP Reuse Brief — Build a Markdown Learning Site with the Exact MDCP UI/UX

> **Read this entire file before doing anything.** This is a build brief and a prompt, not a suggestion. You are expected to inspect the live MDCP site, obtain the actual MDCP source, and reuse its structure, CSS, and JavaScript. Do not redesign it from memory and do not replace it with a generic docs theme.

---

## 0. Role, mission, and non-negotiables

You are a senior front-end engineer and static-site architect. Your job is to build a new multi-track learning library for **Python, Java, JavaScript/TypeScript, SQL, and similar technical stacks** using the **exact same UI, UX, structure, page model, manifest workflow, and interaction design** as MDCP — the Markdown Competitive Programming reader.

The content changes. The technology being taught changes. **The reader experience does not.**

### 0.1 Configuration to fill before building

Ask the user for these values, or use clearly marked placeholders and centralise them. Do not scatter them across the codebase.

| Value | Example | Where it appears |
|---|---|---|
| Site name | `Polyglot Notes` | page titles, wordmark, footer, manifest `book.name` |
| Site tagline | `Markdown, rendered for learning.` | Home hero, meta description, manifest `book.tagline` |
| Track list and order | `Python`, `Java`, `JavaScript`, `SQL` | top-level folders, `CHAPTER_ORDER` |
| Site folder | `site/` or `MDCP/` | HTML paths, Netlify redirect, cache header |
| Author / maintainer | `Codec07 — Aarush Mehta` | quick-info card, footer, README |
| Repository URL | `https://github.com/<owner>/<repo>` | Source links, license links, README |
| Live URL | `https://<project>.netlify.app/<site-folder>/` | quick-info card, README, final QA |

### Non-negotiables

1. **Copy the real MDCP implementation.** Do not rewrite the CSS or JavaScript from a verbal description. Use the actual files from the repository listed in §1. The description in this document exists so you understand what you are copying and can verify that nothing was lost.
2. **Keep the visual language exactly.** Same dark palette, gradient accents, typography, spacing, border radii, shadows, motion, hero composition, chapter cards, tree index, prose layout, code blocks, pager, progress bars, and footer.
3. **Keep the interaction model exactly.** Home → Index → Reader. The reader is reached by clicking a topic in the tree. Previous / centered Index / Next at the end. Search, expand/collapse, visited markers, continue-reading, font-size controls, copy buttons, keyboard shortcuts, local-only progress.
4. **Keep it static.** Plain HTML, plain CSS, plain JavaScript. No React, Vue, Svelte, Next, Nuxt, Astro, Tailwind, CSS-in-JS, bundler, database, or backend. No build step in the browser.
5. **Keep the content as markdown on disk.** Markdown files are the single source of truth. The site renders them. Do not move the content into a CMS or HTML pages.
6. **Keep the manifest workflow.** A local Python script scans chapter folders and writes `data/manifest.json` and `data/manifest.js`; the UI reads the manifest for all navigation and statistics. Rebuild and commit the manifest whenever content changes.
7. **Do not invent statistics.** Every word count, topic count, reading time, code-block count, program count, and progress number must come from the manifest or from actual content.
8. **Preserve attribution and honesty.** Keep the MIT license link, the author credit pattern, the “active development” note, and the AI-disclosure strip. If this new site is also built by Codec07 / Aarush Mehta, keep the existing attribution. If it is built by someone else, replace the author fields but keep a visible “Reader design adapted from MDCP by Codec07 (Aarush Mehta), MIT License” credit in the new README and footer.
9. **Do not copy the C++ book’s content.** Copy the site engine only. Author new Python/Java/other-track content, or reuse content the user explicitly supplies.
10. **If you cannot access the source repository, stop and ask for an archive.** Do not approximate the design, do not substitute a different theme, and do not proceed from the screenshots alone.

---

## 1. Source of truth: obtain the actual MDCP code

Use these links first. Read them, clone or download them, and copy the files into the new project.

- **Live site:** <https://mdcp-book.netlify.app/mdcp/>
- **Whole repository:** <https://github.com/codec07/cp-book>
- **MDCP folder in the repository:** <https://github.com/codec07/cp-book/tree/main/MDCP>
- **MIT license:** <https://github.com/codec07/cp-book/blob/main/LICENSE>
- **Author:** <https://github.com/codec07>

MDCP currently lives **inside** the `cp-book` repository, not in a separate repository. The canonical source is the `MDCP/` folder at the links above.

### What to inspect before writing code

1. Open the live Home page and study the hero, stats, chapter grid, quick-info section, footer, and AI strip.
2. Open the live Index page and study the tree, search field, expand/collapse controls, progress card, and visited markers.
3. Open any topic in the live Reader and study the prose width, table of contents, code-block headers, copy button, solution disclosures, pager, and reading-progress line.
4. Clone or download the repository and open the `MDCP/` folder.
5. Copy the actual files. Read the CSS and JS. Do not paste a “similar” implementation.

### Files you must copy from `MDCP/`

Copy these files exactly as a starting point:

```text
MDCP/
├─ index.html
├─ tree.html
├─ viewer.html
├─ serve.bat
├─ data/
│  ├─ manifest.json
│  └─ manifest.js
├─ assets/
│  ├─ favicon.svg
│  ├─ css/
│  │  ├─ base.css
│  │  ├─ home.css
│  │  ├─ tree.css
│  │  └─ viewer.css
│  ├─ js/
│  │  ├─ app.js
│  │  ├─ home.js
│  │  ├─ tree.js
│  │  └─ viewer.js
│  └─ vendor/
│     ├─ marked.min.js
│     ├─ highlight.min.js
│     └─ katex/
│        ├─ katex.min.js
│        ├─ katex.min.css
│        └─ fonts/…woff2
└─ tools/
   ├─ build_manifest.py
   └─ download_vendor.js
```

Also copy the repository-root `netlify.toml` and adapt it. The reader fetches markdown from the repository root, so the publish directory must remain the **root**, not the site folder.

### Vendored libraries

The source ships local copies of:

- **marked 12.0.2** — markdown → HTML.
- **KaTeX 0.16.11** — mathematics, including all `woff2` fonts.
- **highlight.js 11.9.0** — syntax highlighting.

Do not replace these with CDN-only loading. Keep the vendored files committed so the site works offline after load. Google Fonts (Inter and JetBrains Mono) is the only optional external request in the original design.

---

## 2. Deliverable and repository shape

Build the new site as a static repository that looks and behaves like MDCP but teaches multiple technical tracks. Preserve the MDCP folder model unless the user explicitly asks for a different one.

Recommended structure:

```text
<new-repository>/
├─ README.md                    ← new project overview and setup
├─ netlify.toml                 ← publish root, redirect, manifest cache header
├─ site/                        ← copy of MDCP/ (or keep the name MDCP/)
│  ├─ index.html                ← Home
│  ├─ tree.html                 ← Index
│  ├─ viewer.html               ← Reader
│  ├─ data/manifest.json
│  ├─ data/manifest.js
│  ├─ assets/…
│  └─ tools/build_manifest.py
├─ Python/
│  ├─ README.md
│  ├─ Topic 01 - ….md
│  └─ …
├─ Java/
│  ├─ README.md
│  └─ Topic 01 - ….md
├─ JavaScript/
│  └─ …
└─ SQL/
   └─ …
```

The site folder may be renamed from `site/` to `reader/` or kept as `MDCP/`. If you rename it:

- keep all asset paths relative inside the three HTML pages;
- change the Netlify redirect from `/mdcp/` to the new lower-case path;
- update the `Cache-Control` header path;
- update the README instructions;
- keep `contentRoot = "../"` if the content folders remain one level above the site folder.

Do **not** publish the site folder alone. The reader loads `../Python/Topic 01 - ….md`, so Netlify must publish the repository root.

---

## 3. Technology and architecture constraints

### Required architecture

- Three static HTML pages: **Home**, **Index**, **Reader**.
- Shared design tokens and components in `assets/css/base.css`.
- Page-specific CSS in `home.css`, `tree.css`, `viewer.css`.
- Shared utilities in `assets/js/app.js`.
- Page logic in `home.js`, `tree.js`, `viewer.js`.
- A generated manifest in `data/manifest.json` plus `data/manifest.js`.
- A Python manifest builder in `tools/build_manifest.py`.
- LocalStorage for reading progress — no accounts, no server, no analytics.
- Static deployment. Netlify is the reference deployment, but any static host works if it publishes the repository root.

### Forbidden substitutions

Do not replace the implementation with:

- a docs generator (Docusaurus, VitePress, MkDocs, Sphinx);
- a framework app (React/Next/Vue/Nuxt/Svelte/Astro);
- a component library or Tailwind;
- a database or CMS;
- server-side markdown rendering;
- a single-page app with hash routing;
- a different color theme, typography system, or layout.

The value of MDCP is the specific reader: its tree, its typography, its disclosures, its pager, its local progress, and its exact dark visual identity. Keep it.

---

## 4. Content model

### Tracks are “chapters” in the UI

The original UI uses the word **chapter** because it is a book reader. For the new site, each language or stack is a top-level chapter:

- Chapter 1 — Python
- Chapter 2 — Java
- Chapter 3 — JavaScript / TypeScript
- Chapter 4 — SQL
- etc.

The UI labels can stay “chapter” unless the user explicitly wants “track”. Keeping “chapter” preserves the exact MDCP structure and requires fewer changes to the copied HTML/JS.

### Folder contract

Each top-level chapter folder:

```text
Python/
├─ README.md
├─ Topic 01 - Python Basics.md
├─ Topic 02 - Control Flow.md
├─ …
├─ Topic 10 - Level 1 Solved Problem Set.md
└─ Topic 11 - Level 1 Unsolved Problem Set.md
```

Rules:

- A chapter folder contains a `README.md` whose first line is a level-1 heading, e.g. `# Chapter 1 — Python`.
- Topic files must match `Topic NN - Title.md`, with `NN` zero-padded to two digits.
- The filename label is what the tree displays; the first `# ` heading inside the file is the reader title.
- Keep filenames stable. Renaming a topic changes its manifest path and its reading-history identity.
- Do not nest topic files in subfolders unless you also adapt the manifest scanner.
- The chapter folder name is the folder shown in the manifest and the filesystem.
- The chapter `README.md` is the chapter overview page and appears first in that chapter’s flat reading order.

### Recommended chapter contents

For a language track, use the same rhythm as the C++ book:

1. 8–12 core topic files, each teaching one coherent idea.
2. A solved problem set with 10–20 detailed worked problems.
3. An unsolved problem set with 30–50 professional-style problems and constraints.
4. A chapter README with a table of contents, prerequisites, study plan, and honest completion stats.

Each core topic should contain:

- an opening hook or concrete situation;
- a `Prerequisites` blockquote;
- a `You will be able to` blockquote;
- numbered `##` sections;
- complete, runnable code examples with verified output;
- `Key Takeaways`;
- `Common Mistakes & Pitfalls`;
- `Practice Problems`;
- `Next Up`.

The reader does not require those headings, but the MDCP reading experience was designed around that anatomy, and the table of contents looks best when it is present.

---

## 5. The manifest: the single source of truth

The manifest controls the Home stats, chapter cards, tree, search, breadcrumbs, pager order, reading times, and visited progress. Nothing in the UI should hardcode the final chapter or topic counts.

### Manifest schema

The generated `data/manifest.json` has this shape:

```json
{
  "generatedAt": "2026-01-01T00:00:00Z",
  "book": {
    "title": "New Site Title",
    "name": "SITE",
    "tagline": "Markdown Learning",
    "chapters": 4,
    "topics": 40,
    "pages": 44,
    "words": 120000,
    "minutes": 571,
    "hours": 9.5,
    "sections": 300,
    "codeBlocks": 280,
    "programs": 120,
    "solutions": 80
  },
  "chapters": [
    {
      "id": "ch1",
      "index": 1,
      "folder": "Python",
      "title": "Python",
      "heading": "Chapter 1 — Python",
      "accent": "#6ee7b7",
      "topics": [
        {
          "path": "Python/Topic 01 - Python Basics.md",
          "number": 1,
          "label": "Python Basics",
          "title": "Python Basics — The First Useful Program",
          "kind": "topic",
          "words": 4200,
          "minutes": 20,
          "sections": 12,
          "codeBlocks": 18,
          "programs": 4,
          "solutions": 5
        }
      ],
      "words": 45000,
      "minutes": 215,
      "overview": {
        "path": "Python/README.md",
        "number": 0,
        "label": "Chapter overview",
        "title": "Chapter 1 — Python",
        "kind": "chapter",
        "words": 1500,
        "minutes": 7,
        "sections": 8,
        "codeBlocks": 0,
        "programs": 0,
        "solutions": 0
      }
    }
  ],
  "flat": [
    {
      "path": "Python/README.md",
      "title": "Chapter 1 — Python",
      "label": "Chapter overview",
      "kind": "chapter",
      "chapter": "Python",
      "chapterIndex": 1,
      "accent": "#6ee7b7",
      "minutes": 7,
      "words": 1500,
      "order": 0
    },
    {
      "path": "Python/Topic 01 - Python Basics.md",
      "title": "Python Basics — The First Useful Program",
      "label": "Python Basics",
      "kind": "topic",
      "number": 1,
      "chapter": "Python",
      "chapterIndex": 1,
      "accent": "#6ee7b7",
      "minutes": 20,
      "words": 4200,
      "order": 1
    }
  ]
}
```

### Build-script rules to preserve

The source `build_manifest.py` already does the following. Keep the behavior, but generalise the hardcoded C++ parts.

1. Scan top-level chapter folders in `CHAPTER_ORDER`; append unknown folders alphabetically.
2. Skip the site folder, hidden folders, and folders with no markdown.
3. Read each chapter’s `README.md` H1 as the heading.
4. Strip `Chapter N —` from the heading to get the short title. If you use `Track N —`, change the strip regex.
5. Find topic files with `^Topic\s+(\d+)\s*[-–—]\s*(.+)\.md$`.
6. Sort topics by number, then label.
7. Measure words, minutes at **210 words per minute**, sections (`^## `), code blocks, complete programs, and `<details>` solutions.
8. Add the chapter overview to the chapter totals.
9. Build `flat` in reading order: overview first, then topics, chapter by chapter.
10. Assign `order` indexes to every flat item.
11. Write both `manifest.json` and `manifest.js` (`window.MDCP_MANIFEST = …;`).
12. Write with UTF-8 and `\n` line endings.

### C++-specific code to generalise

The original script counts only the `cpp` fence tag and `int main`. That is correct for the C++ book and wrong for a polyglot library. Adapt it:

- Count **all** fenced code blocks, or count per-language fences for the stats the UI displays.
- Detect complete programs per language, for example:
  - Python: `if __name__ == "__main__":`
  - Java: `public static void main`
  - JavaScript: `console.log` alone is not enough; count complete runnable examples only if your content uses a clear marker.
  - SQL: count complete queries only if your content defines a convention.
- If a language has no reliable “complete program” marker, set `programs` to `0` for that chapter or count only files marked with a topic-level convention. Do not claim unverified programs.
- Keep `codeBlocks` as a generic count across all fences so Home’s “code blocks” footer remains meaningful.
- The `solutions` count is the number of `<details>` blocks; this is language-agnostic.

### Chapter accents

The source cycles these accents across chapters:

```text
#6ee7b7, #60a5fa, #c084fc, #fbbf24, #f472b6,
#34d399, #38bdf8, #fb923c, #a3e635, #e879f9,
#f87171, #22d3ee, #facc15
```

Each chapter gets `accent` in the manifest, and the UI applies it as an inline `--accent` CSS variable on chapter cards, tree sections, and breadcrumbs. Keep this mechanism. Do not hardcode per-chapter colors in HTML.

### Manifest cache behavior

- `app.js` fetches `data/manifest.json` with `{ cache: "no-store" }`.
- `index.html`, `tree.html`, and `viewer.html` also load `data/manifest.js`, which exposes `window.MDCP_MANIFEST` as a `file://` fallback.
- Netlify serves the manifest with `Cache-Control: no-cache`.
- After any content change, run the builder and commit both manifest files.

## 6. Exact design system

These values come from `assets/css/base.css`. Keep them unless the user explicitly asks for a rebrand. The point of this brief is visual continuity, not a new look.

### Core palette

```css
--bg: #07090d;
--bg-2: #0a0d13;
--panel: #0f141c;
--panel-2: #131a24;
--panel-3: #18202c;

--line: #1e2734;
--line-soft: #151d27;
--line-strong: #2a3546;

--text: #e8eef7;
--text-2: #b9c5d6;
--muted: #8693a6;
--faint: #74839a;

--mint: #6ee7b7;
--blue: #60a5fa;
--violet: #c084fc;
--amber: #fbbf24;
--rose: #fb7185;
```

### Gradient and accent system

```css
--accent: var(--mint);
--grad: linear-gradient(100deg, #6ee7b7 0%, #60a5fa 48%, #c084fc 100%);
```

- Mint is the primary accent and focus color.
- Blue and violet carry the gradient.
- Amber is the “active development” and warning color.
- Rose is the AI-disclosure color.
- Each chapter’s accent comes from `ACCENTS` in the manifest builder and is applied as a per-chapter CSS variable.

### Typography

```css
--font: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
--mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
```

- Body: Inter, 16px base, 1.6 line-height.
- Reader prose: 16.5px default, 1.78 line-height, adjustable from 14px to 21px in 0.75px steps.
- Headings: Inter with negative letter spacing, font-weight 700–800.
- Code, output, keyboard hints, small numerals: JetBrains Mono.
- Use `-webkit-font-smoothing: antialiased` and `text-rendering: optimizeLegibility`.
- Do not replace Inter/JetBrains Mono with another pairing.

### Shape, depth, and motion

```css
--r-xs: 8px;
--r-sm: 12px;
--r: 16px;
--r-lg: 22px;
--r-xl: 28px;

--shadow-sm: 0 1px 0 rgba(255,255,255,.03) inset;
--shadow: 0 24px 70px -40px rgba(0,0,0,.95);
--glow: 0 0 0 1px rgba(110,231,183,.18), 0 18px 60px -30px rgba(110,231,183,.35);
--ease: cubic-bezier(.2,.7,.2,1);
```

- Cards use 16–22px radii, 1px low-contrast borders, and subtle inner highlights.
- Hover lifts are typically `translateY(-3px)` with a colored shadow derived from the card accent.
- Motion is restrained: 0.16–0.28s, cubic-bezier(.2,.7,.2,1).
- Respect `prefers-reduced-motion`: animations and transitions collapse to near-zero duration, smooth scrolling becomes auto.

### Background and global finish

The page is not flat black. `body::before` paints three large fixed radial glows:

```css
radial-gradient(900px 620px at 10% -12%, rgba(110,231,183,.10), transparent 62%),
radial-gradient(1000px 700px at 88% -6%, rgba(96,165,250,.10), transparent 62%),
radial-gradient(900px 700px at 50% 112%, rgba(192,132,252,.07), transparent 62%)
```

Keep this atmosphere. It is a large part of the MDCP identity.

Also keep:

- `::selection` mint-tinted.
- Custom dark scrollbars with rounded thumbs.
- `:focus-visible` with a 2px mint outline and 3px offset.
- A skip link that slides into view on focus.
- A maximum content width of `1180px` via `--wrap`.
- A sticky navigation height of `66px` via `--nav-h`.

### Shared chrome

- Sticky translucent nav: `rgba(7,9,13,.74)`, 16px backdrop blur, 1.2 saturation, 1px bottom border.
- Brand: 36px gradient tile with a custom line-art SVG mark, followed by bold uppercase-spaced wordmark and a mint period.
- Nav links are pill-shaped, muted by default, with a subtle white overlay and a 16px gradient underline when active.
- The “Source” link is a bordered ghost pill with a northeast-arrow icon.
- Primary button: gradient background, dark text, 13px radius, colored glow, slight lift on hover.
- Quiet button: translucent white background, 1px border, muted text, lift on hover.
- Eyebrow labels: uppercase, 0.76rem, 0.14em tracking, muted, optional pulsing mint dot.
- Chips: 99px pills, 1px border, 0.74rem, muted text.

---

## 7. Page-by-page UI/UX specification

### 7.1 Home — `index.html`

The Home page is a designed landing page, not a documentation index. Preserve its section order.

#### Navigation

- Sticky top nav with brand, `Home`, `Index`, and external `Source`.
- Active page gets the gradient underline.
- Add a skip link to `#main`.

#### Hero

Two-column hero grid:

- **Left:**
  - Eyebrow with pulsing mint dot: “The Complete Book · N chapters live”.
  - Large H1, two lines. First line white: “Competitive programming,” (replace with the new subject); second line uses the gradient text class: “rendered for reading.”
  - Lede paragraph describing the reader: markdown, tree, math, code, folded solutions.
  - Primary gradient button: “Open the Index”.
  - Quiet button: “Start from page one”.
  - Small note: “No account. No build step in the browser. Just your markdown, rendered.”
- **Right:**
  - A layered “stack of cards” illustration built in HTML/CSS, not an image.
  - Back cards offset and blurred/dimmed.
  - Front card looks like a mini reader panel: window dots, topic title, chapter row with number, expandable node rows with durations, a small code sample, and a floating “Solution folded” badge with a check icon.
  - Replace the C++ sample code and C++ topic title with language-appropriate equivalents, but keep the exact composition and styling.
- On narrow screens, the hero art may be hidden or reduced, and the copy becomes single-column. Preserve the visual hierarchy.

#### Stats strip

Four items directly under the hero:

- chapters
- topics
- words written, rounded to `Nk`
- reading hours, e.g. `21.6 h`

Values are placeholders in HTML and replaced from `manifest.book` by `home.js`. Do not hardcode final counts.

#### Continue-reading card

- Hidden by default (`hidden` attribute).
- Appears only if `mdcp:last` (rename namespace for the new site if needed) exists in LocalStorage.
- Uses a book icon, eyebrow “Pick up where you left off”, last page title, chapter/meta line, and a quiet “Continue reading” button.
- Reads the last path from LocalStorage and finds the matching item in `manifest.flat`.

#### Features section

Three cards with line icons:

1. “Read without friction” — KaTeX, highlighted code, tables, callouts, sticky “On this page” rail, thin progress line.
2. “Find anything” — expandable tree, instant search, expand-all, visited markers.
3. “Keep the thinking” — solved problems hide their solutions behind disclosures.

Keep the exact three-column grid on desktop, stacking on smaller screens.

#### Library / chapter grid

- Section eyebrow “The library”, heading “Every chapter. One tree.”
- Two-column grid of chapter cards on desktop.
- Each card is an `<a>` linking to the chapter overview (or first topic if no overview).
- Card anatomy:
  - Top row: large two-digit chapter number tile, chapter title, meta line (`N topics · N min · N words`), circular arrow on the right.
  - Bottom: progress header (“Continue” or “Not started”, `done / pages pages`) and a 4px accent progress bar.
- Each card gets its own accent color via inline `--accent`.
- Card background combines a faint accent radial glow and a subtle white vertical gradient.
- Hover: lift, accent border, accent shadow, arrow slides right.
- Footer line under the grid: total code blocks, complete programs, worked solutions, and “See every topic →”.

#### Anatomy section

- Section heading “Every topic has the same shape.”
- Left: seven numbered items, each with a small mint dot/number and a short explanation: hook, prerequisites/outcomes, numbered sections, solved problems, key takeaways, common mistakes, practice/next up.
- Right: a mock topic preview card with window dots, filename, topic label, title, skeleton lines, and a small code snippet. This is decorative; replace the C++ snippet with a Python/Java snippet but keep the structure.

#### Quick info / credits

This section is required. Keep its pattern even if the brand changes.

- Two cards:
  1. **License card:** “Open source under the MIT License.” Explains the MIT license and links to the license URL.
  2. **Author card:** “Built by Codec07 — Aarush Mehta.” Links to the live site and GitHub profile. States the site is under active development.
- Below the cards: a rose-tinted warning panel with a warning icon.
  - Title: “Agentic AI was used in the making of this book and site.”
  - Body: explains that agentic AI helped build content and the website, errors may exist, and invites GitHub issues.
- The warning panel uses `role="note"`, rose border/background, and is visually distinct but not alarming.

#### Final CTA

- Centered section with a heading (“Start with chapter one.”), a short paragraph, and the same primary/quiet button pair.
- “Open page one” should link to the first item in `manifest.flat`.

#### Footer

Two-part footer:

- Left: compact brand, one-line description, and a credit row:
  - “Quick info” pill.
  - “Open source under the MIT License.”
  - “Built by Codec07 (Aarush Mehta).”
  - Amber “Active development” with pulsing dot.
- Right: links to Home, Index, Source, License, and a copyright line with the current year injected by JS.
- Full-width bottom AI strip:
  - Rose gradient background and top border.
  - Warning icon.
  - “Agentic AI disclosure.” in bold.
  - Short sentence and a “Read the full note” link back to `index.html#quick-info`.
- Keep this strip on Home, Index, and Reader.

#### Home responsiveness

- About 980px: hero and section layouts begin tightening; chapter grid may remain two columns until ~760px.
- About 760px: padding drops to 18px; nav compact; hero art hidden or reduced; chapter grid becomes one column; features stack.
- About 460px: source link text hides, nav tightens, stats may wrap.
- No horizontal overflow at any width.

---

### 7.2 Index — `tree.html`

The Index is the structural map. It should feel like an expandable book outline inside the same dark shell.

#### Header

- Same sticky nav with `Index` active.
- Page header:
  - Eyebrow with pulse: “The Index”.
  - H1: “Everything, in one tree.”
  - Lede: chapters are the trunk, topics are branches; expand, search, progress.
- Right-side progress card:
  - Label “Your progress”.
  - Large `read / total pages · percent` line.
  - Gradient progress bar.
  - Small “Reset” button that asks for confirmation before clearing browser history.
- Tool row:
  - Large search field with magnifier icon, placeholder “Search chapters and topics…”, a `/` keyboard hint on the right.
  - “Expand all” and “Collapse all” quiet buttons.

#### Tree

- A vertical stack of chapter cards, one per chapter, with 12px gaps.
- Each chapter row:
  - Chevron button on the left (accessible `aria-expanded`, `aria-controls`).
  - Large two-digit chapter number tile in the chapter accent.
  - Chapter title link, meta line with topic count, reading time, and `done / pages read`.
  - Right-side progress block with “Progress”, numeric count, and 4px accent bar.
- Chapter body:
  - Collapsible region using a grid-row animation (`0fr` → `1fr`) or the exact source technique.
  - Each node row: visited dot, label, kind (“Overview” or “Topic NN”), reading time.
  - Visited nodes get a mint/accent dot and muted-but-complete styling.
  - Clicking a node opens the reader with `viewer.html?path=…`.
- The first chapter is open by default if no stored expansion state and no last-read chapter. Otherwise, the last-read chapter opens.
- Expansion state persists in LocalStorage as `expanded`.
- A `?focus=<path>` query parameter opens the containing chapter, highlights the target node, and scrolls it into view after a short delay. The reader’s “Index” link uses this.

#### Search

- Search is live, debounced about 90ms.
- `/` focuses the search box unless the user is already typing in an input/textarea.
- Escape clears the query.
- Search matches chapter title, chapter folder, topic label, topic title, and node kind.
- Matching nodes are shown and highlighted with safe `<mark>` output; non-matching nodes and chapters hide.
- Matching chapters auto-expand. A “No matches” empty state appears if nothing matches.
- Clearing the query restores all nodes, removes highlights, restores stored expansion, and hides the empty state.
- Search is **title/label search**, not full-text content search. Do not claim full-text search unless you actually build and index it.

#### Index footer

- “N pages across N chapters”.
- Tip line: press `/` to search; use `←` `→` inside the reader.

#### Index responsiveness

- At about 900px, progress card and header may stack.
- At about 640px, tool buttons wrap, chapter meta simplifies, node rows tighten.
- The tree must remain usable at 360px width without horizontal scrolling.

---

### 7.3 Reader — `viewer.html?path=<url-encoded path>`

The Reader is the product. It should feel like a typeset technical book, not a markdown dump.

#### Reader nav

- Sticky nav with brand.
- Right-side tools:
  - `A−` / `A+` font-size controls.
  - Raw markdown icon link.
  - Index icon link.
- A 2px reading-progress line sits at the bottom edge of the nav and fills with the gradient as the user scrolls.

#### Reader layout

- Max shell width 1180px.
- Two-column grid: prose column `minmax(0, 1fr)` and a 218px TOC rail, with 58px gap.
- Prose max width 828px.
- If there are fewer than 3 TOC entries, hide the TOC and switch to a single-column grid via `.no-toc`.
- If there are more than 40 entries, keep only `h2` entries and cap at 40 so the rail remains a map, not a second outline.
- Article starts with a skeleton placeholder while loading.

#### Article chrome

- Breadcrumbs: Index / Chapter N · Chapter Title / Current page.
- H1 from markdown.
- Meta chips inserted after H1: “Chapter overview” or “Topic NN”, reading time, word count.
- First chip uses mint accent.

#### Prose typography

- Body text uses `--text-2`, 16.5px default, 1.78 line-height, `overflow-wrap: break-word`.
- H1: 1.85–2.4rem, 800 weight, tight leading, bottom border, 76px gradient underline.
- H2: about 1.42em, 700 weight, generous top margin.
- H3/H4: progressively smaller, still tight and readable.
- Links: mint on hover, visible underline where appropriate.
- Blockquotes: left accent border, subtle panel background, muted text.
- Lists: comfortable spacing, nested markers.
- Strong text: near-white.
- Horizontal rules: low-contrast line.
- Images: max-width 100%, rounded corners, lazy loaded.
- Tables: wrapped in `.table-wrap` for horizontal scroll, styled header, zebra or subtle row borders, compact padding, no page-level horizontal overflow.
- Inline code: mono font, tinted background, subtle border, small radius.
- Code fences and `text` output blocks: full code-block card with a header bar, language label, copy button, dark code surface, horizontal scroll, and no line numbers unless explicitly added.
- Language labels use the source map: C++, C, Output, Shell, Python, JavaScript, JSON, HTML, CSS, SQL, Java. Extend it for Rust, Go, etc.
- `<details><summary>Solution</summary>` blocks become styled solution cards with a clear summary row and open state. Do not strip them.
- KaTeX inline and display math must render; display math is centered with breathing room.

#### On-this-page rail

- Sticky rail with title “On this page”.
- `h2` links normal, `h3` links indented (`lvl3`).
- Active link tracked on scroll using an offset line near 150px from the top.
- Rail hidden when too short.
- Smooth scroll to heading; heading has scroll margin below sticky nav.

#### Pager

- Hidden until metadata and manifest are ready.
- Three parts: previous page, centered Index button, next page.
- Previous/next labels come from `manifest.flat`, crossing chapter boundaries automatically.
- First page: previous is disabled and reads “Start of the book”.
- Last page: next is disabled and reads “End of the book”.
- Index button links to `tree.html?focus=<current path>`.
- Pager cards are large, bordered, hoverable, with direction labels and page names.

#### Reader keyboard and storage

- Left arrow navigates to previous page when not typing.
- Right arrow navigates to next page when not typing.
- Font size persists in LocalStorage; clamp 14–21px; step 0.75px.
- On successful render, mark the page visited and set `last` with path and timestamp.
- If the URL has a hash, decode it and scroll to that heading after render.
- Raw link points to the content URL and opens in a new tab.

#### Reader errors

- If the manifest fails, show a styled reader error explaining how to build the manifest and serve the repository root.
- If a markdown fetch fails, show the HTTP error, the requested path, and the `python -m http.server 8000` instruction.
- Never leave the skeleton spinning forever without an error state.

## 8. Behavior specification you must preserve

### 8.1 Shared utilities in `app.js`

Keep or adapt these functions; the rest of the site depends on them:

- `MDCP.contentRoot = "../"` — markdown lives one level above the site folder.
- `MDCP.loadManifest()` — use `window.MDCP_MANIFEST` if present; otherwise fetch `data/manifest.json` with `no-store`.
- `MDCP.store` — namespaced LocalStorage wrapper with get/set/remove and silent failure in private mode.
- Visited history: array of paths; `isVisited`, `markVisited`, `lastRead`.
- Path helpers: encode each path segment separately with `encodeURIComponent`, never encode the slashes.
- `contentUrl(path)` — `contentRoot + encoded path`.
- `viewerHref(path, hash)` — `viewer.html?path=<encoded>` plus optional hash.
- `treeHref(focusPath)` — `tree.html?focus=<encoded>`.
- `resolvePath(basePath, href)` — resolve relative markdown links against the containing file using a fake absolute base, then strip the leading slash and decode.
- `escapeHtml`, `slugify`, `formatMinutes`, `formatNumber`, `hoursLabel`.
- `setActiveNav`, `setYear`, `initChrome`.
- `highlight(text, query)` — escape first, then wrap matches in `<mark>`.
- `param(name)` — URLSearchParams helper.

Rename the LocalStorage namespace if the new site should not share progress with MDCP on the same origin. Keep the same keys inside the namespace: `visited`, `last`, `expanded`, `fontSize`.

### 8.2 Manifest loading and fallback

- All three pages load `data/manifest.js` before `app.js` and the page script, with `defer`.
- The reader also loads `marked`, KaTeX, and highlight.js before its own script.
- If `window.MDCP_MANIFEST` exists, use it directly. This makes the UI browsable when opened from `file://` even though the actual topic fetch still needs HTTP.
- Otherwise fetch the JSON manifest with `no-store`.
- A failed manifest load must produce a visible, styled error with the build command, not a blank page.

### 8.3 Markdown rendering pipeline

The reader’s order matters. Reproduce it:

1. Fetch the markdown with `cache: "no-cache"`.
2. **Protect math before markdown parsing.**
   - Replace fenced code blocks with placeholders.
   - Replace inline code spans with placeholders.
   - Replace `$$…$$` display math with placeholder `<div data-math="i">`.
   - Replace inline `$…$` with placeholder `<span data-math="i">`.
   - Restore code/fences.
   - This prevents marked from eating backslashes and underscores inside LaTeX.
3. Parse with `marked.parse`.
4. Inject HTML into the article.
5. Wrap tables.
6. Decorate code blocks: language label, copy button, highlight.js (skip `text`/`output`).
7. Rewrite images to content URLs; lazy load.
8. Rewrite links:
   - External `http(s)` and `mailto` → new tab with `noopener noreferrer`.
   - Hash-only links → leave alone.
   - Relative `.md` links → viewer links resolved against the current markdown path.
   - Other relative assets → content URLs, new tab.
9. Assign heading IDs from math-aware heading text; append anchors; build TOC.
10. Render KaTeX into the placeholders with `throwOnError: false, strict: false`.
11. Add breadcrumbs and meta chips.
12. Build TOC, track active heading, build pager.
13. Scroll to hash if present.
14. Mark visited.
15. Add `is-ready` to body and dispatch scroll so the progress bar updates.

### 8.4 Code blocks and copy button

- Every `<pre>` gets a `.code-block` wrapper and a `.code-head` with a language label and a Copy button.
- Do not decorate a `<pre>` already inside `.code-block`.
- Highlight only when a language is known and is not `text`/`output`.
- Copy uses `navigator.clipboard.writeText` when available; fallback creates a temporary textarea and uses `document.execCommand("copy")`.
- On success, button text becomes “Copied” with a `done` class for 1.6s, then returns to “Copy”.
- The raw code text should preserve indentation.

### 8.5 Tables, details, links

- Tables must never cause the page to scroll horizontally. Wrap them and let the wrapper scroll.
- Raw GFM tables, task lists, and strikethrough must work through marked.
- Raw `<details><summary>Solution</summary>…</details>` must pass through and be styled as a solution card.
- Relative markdown links must resolve correctly with spaces, `%`, unicode, and `../`.
- Images inside markdown must resolve relative to the markdown file, not the site folder.

### 8.6 Reading progress and local-only state

- `visited`: array of markdown paths. Used by Home cards, tree dots, chapter progress, and the Index progress card.
- `last`: object `{ path, at }`. Drives Home’s continue-reading card and the default chapter open state.
- `expanded`: array of chapter IDs open in the tree.
- `fontSize`: number, clamped 14–21.
- “Reset” on Index clears `visited` and `last` after a confirmation; it does not need to clear font size or expansion.
- Nothing is sent to a server. No analytics, no tracking, no account.

### 8.7 Search and keyboard behavior

- Index: `/` focuses search; Escape clears; 90ms debounce.
- Reader: left/right arrows move to previous/next page unless the user is in an input/textarea or holding modifier keys.
- All interactive controls must be real `<button>` or `<a>` elements, keyboard reachable, with visible focus.
- Skip links must be the first focusable element and jump to main content.

---

## 9. Responsive, accessibility, and performance requirements

### Responsive

Test at minimum:

- 1440px desktop
- 1180px shell width
- 1024px tablet landscape
- 768px tablet portrait
- 430px phone
- 360px narrow phone

Requirements:

- No horizontal page scroll at any width.
- Hero art collapses or hides cleanly.
- Chapter grid goes from two columns to one.
- Index header and progress card stack.
- Search and tool buttons wrap without clipping.
- Tree chapter meta remains legible; long titles truncate or wrap gracefully.
- Prose stays readable; code blocks and tables scroll inside their own containers.
- Pager stacks or remains usable on narrow screens.
- Footer columns wrap; AI strip stays readable.

### Accessibility

- Semantic `<header>`, `<nav>`, `<main>`, `<article>`, `<aside>`, `<footer>`.
- Skip links on every page.
- Visible `:focus-visible` outline.
- `aria-label` on icon-only buttons.
- `aria-expanded` and `aria-controls` on tree chevrons.
- `aria-live="polite"` on the tree container.
- `aria-hidden` on decorative art and icons.
- Sufficient contrast for body text and controls.
- Details/summary remains native and keyboard operable.
- Do not use color alone to convey visited state; pair color with a dot or text.
- Respect `prefers-reduced-motion`.
- No autoplaying audio or video.

### Performance

- No framework runtime.
- No large images in the hero; the art is CSS/HTML.
- Fonts are the only optional external request.
- Vendor libraries are local and versioned.
- Fetch markdown only for the current page.
- Manifest is small enough to load up front; do not fetch every markdown file on Home or Index.
- Use passive scroll listeners and `requestAnimationFrame` for progress/TOC updates.
- Avoid layout thrash in scroll handlers.

---

## 10. Rebranding: what may change and what must not

### May change

- Site name, wordmark text, page titles, meta descriptions.
- Hero copy and subject-specific wording.
- Feature-card copy.
- The mock topic/code inside the hero and anatomy art.
- Chapter/track content and accents (via manifest builder).
- Footer author/live-site links if the new project has a different owner.
- The site folder name and deployment URL, with all path references updated.
- LocalStorage namespace, to avoid collisions with MDCP on the same origin.

### Must not change

- The dark palette and gradient accent system.
- Inter + JetBrains Mono typography.
- Three-page architecture: Home, Index, Reader.
- Sticky translucent nav and gradient brand mark.
- Hero split layout and card-stack art composition.
- Stats strip, chapter-card design, and progress bars.
- Tree index expand/collapse/search/visited behavior.
- Prose width, TOC rail, pager, font controls, reading progress line.
- Code-block header, language label, and copy button.
- Styled solution disclosures.
- Local-only progress and no-account model.
- MIT license link and visible credits.
- AI-disclosure strip in the footer of all three pages.
- The honesty of “active development”.

### Attribution requirement

MDCP is MIT-licensed. If you reuse its structure, CSS, or JavaScript, include a visible credit such as:

> Reader structure and visual design adapted from **MDCP** by **Codec07 (Aarush Mehta)**, MIT License.

Put it in the new project’s README, and keep a compact version in the footer or quick-info section. Keep the MIT license text and link. Do not remove the original attribution while presenting the design as entirely new.

---

## 11. Content authoring contract for the new language tracks

The site is only as good as the markdown. Follow the same standard the C++ book uses.

### Track README

Each track’s `README.md` should include:

- H1: `# Chapter N — <Track Name>`.
- A one-paragraph promise of what the track covers.
- Status line with honest completion state.
- Table of topics: number, link, what it teaches, sections, lines, reading time.
- Totals: topics, sections, words, code blocks, complete programs, solved/unsolved problems.
- Prerequisites.
- “What you will be able to do” checklist.
- Dependency graph or learning path.
- Verification note: what was actually run and on which runtime/compiler.
- Study plan.
- Next track link.

### Core topic file

Use this skeleton:

```markdown
# Topic NN — Title

Opening hook. A concrete situation, not a definition.

> **Prerequisites:** …
>
> **You will be able to:** …

---

## 1. …

…

## Key Takeaways

1. …

## Common Mistakes & Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| … | … | … |

## Practice Problems

| # | Problem | Technique | Difficulty |
|---|---|---|---|

## Next Up

…
```

### Problem sets

- Default to **5 solved + 5 unsolved** per core topic, unless the track’s own plan says otherwise.
- Solved problems:
  - contest/professional prose;
  - decoy details;
  - constraints as the only hint;
  - no technique name in the statement;
  - solution inside `<details><summary>Solution</summary>`;
  - full runnable code;
  - actual verified input and output;
  - complexity;
  - “the trap”.
- Unsolved problems:
  - professional statement;
  - constraints;
  - difficulty A/B/C;
  - no full solution;
  - grouped by idea, not by answer key.

### Code and outputs

- Every complete program must actually run.
- Every output block must be the real stdout, not a hand-written guess.
- For Python, run with a documented Python version.
- For Java, compile with a documented JDK and run the class.
- For JavaScript, run with Node and document the version.
- For SQL, run against a real engine and document the dialect.
- If a program cannot be verified, do not label it verified.
- Use language-appropriate fence tags: `python`, `java`, `javascript`, `sql`, `bash`, `text`.
- Keep output blocks as `text` so highlight.js does not color them.

### Content quality rules

- Explanation before syntax.
- One idea per section.
- Constraints and complexity matter.
- Traps are part of the lesson.
- No filler paragraphs.
- No plagiarism; write original prose.
- Link to public practice problems only if the license/terms allow it; do not reproduce copyrighted statements verbatim.
- If AI helped write the content, say so honestly in the quick-info and footer disclosure.

---

## 12. Build, manifest, and deployment workflow

### Local development

From the repository root:

```bash
python -m http.server 8000
```

Open:

```text
http://localhost:8000/site/
```

(Use the actual site folder name. The server must be at the repository root because the reader fetches `../<chapter>/<topic>.md`.)

Do not use `file://` for testing the reader. Browsers block the markdown fetch. `manifest.js` only makes the shell more forgiving; it does not fix topic fetches.

### Build the manifest

```bash
python site/tools/build_manifest.py
```

Then reload Home and Index. The new chapters, topics, stats, and prev/next chain must appear without editing HTML.

### Netlify configuration

Copy the root `netlify.toml` and adapt the path:

```toml
[build]
  publish = "."

[[redirects]]
  from = "/"
  to = "/<site-folder>/"
  status = 302

[[headers]]
  for = "/<site-folder>/data/*"
  [headers.values]
    Cache-Control = "no-cache"
```

Rules:

- **Publish the repository root**, never the site folder alone. If you publish only the site folder, the reader loads but every markdown fetch returns 404.
- Netlify serves paths lower-case. If the site folder is `MDCP`, the app path becomes `/mdcp/`; redirect the bare domain to the actual served path.
- No build command is needed. The manifest is generated locally and committed.
- Every push to the production branch deploys automatically.
- After deployment, request the Home page, the manifest, and at least one topic markdown URL to confirm they return 200.

### Commit rules

Commit:

- the new markdown chapter folders;
- the site engine changes;
- both `data/manifest.json` and `data/manifest.js`;
- the README and deployment config.

Do not commit:

- local server logs;
- temporary screenshots;
- build caches;
- secrets;
- generated HTML of the whole book.

---

## 13. Acceptance criteria

The build is not done until all of these are true.

### Visual

- [ ] Home looks like the MDCP live site at desktop and phone widths: same hero composition, gradients, stats, chapter cards, quick-info, footer, AI strip.
- [ ] Index looks like MDCP: same progress card, search field, expand/collapse buttons, chapter rows, node rows, visited markers.
- [ ] Reader looks like MDCP: same prose width, heading treatment, code-block header, tables, details cards, TOC rail, pager, progress line.
- [ ] Inter and JetBrains Mono are actually loaded and used.
- [ ] The mint/blue/violet gradient is visible in the brand mark, primary buttons, h1 underline, progress bars, and active nav underline.
- [ ] No generic Bootstrap/Tailwind/docs theme has crept in.

### Functional

- [ ] Home stats come from the manifest.
- [ ] Chapter cards come from the manifest.
- [ ] Continue-reading appears only after a page has been visited.
- [ ] Index tree expands/collapses and remembers state.
- [ ] Index search filters titles/labels and highlights matches.
- [ ] `/` focuses search; Escape clears it.
- [ ] Reset clears visited and last-read state after confirmation.
- [ ] Clicking a tree node opens the correct markdown page.
- [ ] Reader renders headings, tables, code, math, details, links, and images.
- [ ] Code blocks have language labels and a working copy button.
- [ ] TOC appears only when useful, tracks the active section, and scrolls.
- [ ] Pager previous/next follows `manifest.flat` across chapter boundaries.
- [ ] Pager Index button opens the tree focused on the current page.
- [ ] Left/right arrows navigate when not typing.
- [ ] Font-size controls persist.
- [ ] Visited markers and progress percentages update.
- [ ] Reading-progress line tracks scroll.
- [ ] Hash links scroll to the correct heading.

### Content

- [ ] Every chapter folder has a README with an H1.
- [ ] Every topic filename matches the scanner convention.
- [ ] Manifest reports the correct number of chapters, topics, pages, words, minutes, code blocks, programs, and solutions.
- [ ] Every claimed complete program has actually been run.
- [ ] Every output block contains real output.
- [ ] No placeholder chapter or topic text remains.
- [ ] No C++-specific strings remain in the new Python/Java/other site unless intentionally present.

### Deployment

- [ ] Local server works from the repository root.
- [ ] Manifest rebuild works with no manual HTML edits.
- [ ] Netlify publishes the root, not the site folder.
- [ ] `/` redirects to the actual app path.
- [ ] Manifest has `no-cache`.
- [ ] Live Home, Index, Reader, manifest, and at least one topic markdown return 200.
- [ ] No console errors on any page.

---

## 14. Common failure modes — avoid these

1. **Publishing the site folder instead of the repository root.** The reader loads, but every topic fetch 404s. Fix `publish = "."`.
2. **Rewriting the CSS from the description.** The result will look “similar” but not exact. Copy `base.css`, `home.css`, `tree.css`, `viewer.css` verbatim, then change only content-specific values.
3. **Replacing the vanilla JS with a framework.** The tree, manifest, and localStorage behavior are already solved. A framework adds risk and changes the feel.
4. **Forgetting to rebuild the manifest.** New topics will not appear in Home, Index, search, or the pager.
5. **Forgetting to commit `manifest.js`.** The file fallback and page shell become inconsistent with the JSON manifest.
6. **Hardcoding chapter counts in the hero.** Use manifest values; the HTML values are fallbacks only.
7. **Encoding the whole path instead of each segment.** Spaces and slashes must be handled separately.
8. **Parsing math before protecting it.** Markdown will eat LaTeX backslashes. Use the placeholder pipeline.
9. **Decorating a `<pre>` twice.** Guard against existing `.code-block` wrappers.
10. **Letting tables overflow the page.** Wrap them and scroll inside.
11. **Assuming `file://` works.** It does not for markdown fetch. Serve over HTTP.
12. **Counting only `cpp` fences in a Python/Java site.** Generalise the manifest metrics.
13. **Claiming “verified” without running.** Do not.
14. **Dropping the AI disclosure.** Keep it visible on all three pages.
15. **Removing the MIT credit.** Keep it.
16. **Using a light theme “because docs are light.”** The MDCP identity is dark. Keep it.
17. **Making the reader a narrow centered blog column without the TOC rail.** The two-column reader is part of the design.
18. **Changing the pager to simple text links.** The three-part pager is part of the UX.
19. **Losing the active TOC tracking.** It is subtle but important.
20. **Shipping with broken anchor links or unescaped HTML from search.** Test both.

---

## 15. Execution order

Work in this order and verify after each step.

1. **Inspect** the live site and the MDCP source. Confirm you have the actual files.
2. **Create** the new repository and copy the site engine.
3. **Rebrand** metadata, wordmark, titles, hero copy, and mock art. Do not touch the design tokens.
4. **Adapt** `app.js` only where necessary: content root, storage namespace, site name if needed.
5. **Adapt** `build_manifest.py`: chapter order, folder names, topic regex, book title/name/tagline, language metrics.
6. **Create** one small test chapter with a README and two topics. Build the manifest. Confirm Home, Index, and Reader work end to end before writing the full library.
7. **Write** the real tracks and topics. Verify every program and output.
8. **Rebuild** the manifest after each substantial content addition.
9. **Run** the acceptance checklist locally at all responsive widths.
10. **Configure** Netlify or the target static host: publish root, redirect, manifest no-cache.
11. **Deploy**, then fetch the live Home, manifest, and a topic markdown.
12. **Commit** the source and generated manifest. Do not leave the working tree dirty.

---

## 16. Final source-of-truth links — use these

Use the actual MDCP implementation. The visual and interaction quality of the new site depends on it.

- **MDCP live site:** <https://mdcp-book.netlify.app/mdcp/>
- **MDCP source folder:** <https://github.com/codec07/cp-book/tree/main/MDCP>
- **Whole project repository:** <https://github.com/codec07/cp-book>
- **MIT License:** <https://github.com/codec07/cp-book/blob/main/LICENSE>
- **Author / GitHub:** <https://github.com/codec07>

### Closing instruction to the agent

Before you write the new site, open the live MDCP pages. Then clone or download `codec07/cp-book` and copy the `MDCP/` implementation. Use the **exact styling, HTML structure, CSS tokens, JavaScript behavior, manifest workflow, and reader UX** from that source. Change the subject matter, the tracks, the copy, and the brand strings — not the design system.

If anything in this brief conflicts with the actual MDCP source, **the actual source wins**. Read the code, preserve the behavior, and match the live site. When you are done, compare your Home, Index, and Reader side by side with MDCP before calling the work complete.


