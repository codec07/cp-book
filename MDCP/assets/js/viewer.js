/* ==========================================================================
   MDCP — viewer.js
   Markdown -> HTML, maths, code, TOC, pager, progress.
   ========================================================================== */

(function () {
  "use strict";

  const LANG_LABEL = {
    cpp: "C++",
    c: "C",
    text: "Output",
    bash: "Shell",
    sh: "Shell",
    python: "Python",
    py: "Python",
    js: "JavaScript",
    javascript: "JavaScript",
    json: "JSON",
    html: "HTML",
    css: "CSS",
    sql: "SQL",
    java: "Java",
  };

  const CHECK_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

  let manifest = null;
  let item = null;
  let mathItems = [];
  let lastScroll = 0;

  /* ======================================================================
     Math protection — markdown must never eat a backslash out of LaTeX.
     ====================================================================== */

  function protectMath(markdown) {
    const items = [];
    const fences = [];
    const codes = [];
    let text = markdown;

    text = text.replace(/^([`~]{3,})[^\n]*\n[\s\S]*?^\1[`~]*[ \t]*$/gm, function (match) {
      fences.push(match);
      return "\u0000FENCE" + (fences.length - 1) + "\u0000";
    });

    text = text.replace(/`[^`\n]*`/g, function (match) {
      codes.push(match);
      return "\u0000CODE" + (codes.length - 1) + "\u0000";
    });

    text = text.replace(/\$\$([\s\S]*?)\$\$/g, function (_, tex) {
      items.push({ tex: tex.trim(), display: true });
      return '\n\n<div data-math="' + (items.length - 1) + '"></div>\n\n';
    });

    text = text.replace(/(^|[^\\$])\$(?!\s)([^$\n]*?[^\s$])\$(?!\d)/g, function (_, pre, tex) {
      items.push({ tex: tex, display: false });
      return pre + '<span data-math="' + (items.length - 1) + '"></span>';
    });

    text = text.replace(/\u0000FENCE(\d+)\u0000/g, function (_, i) {
      return fences[Number(i)];
    });
    text = text.replace(/\u0000CODE(\d+)\u0000/g, function (_, i) {
      return codes[Number(i)];
    });

    return { text: text, items: items };
  }

  /* ======================================================================
     Structure: tables, code blocks, links, images, details.
     ====================================================================== */

  function wrapTables(article) {
    article.querySelectorAll("table").forEach(function (table) {
      if (table.parentElement && table.parentElement.classList.contains("table-wrap")) return;
      const wrap = document.createElement("div");
      wrap.className = "table-wrap";
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    });
  }

  function decorateCode(article) {
    article.querySelectorAll("pre").forEach(function (pre) {
      if (pre.closest(".code-block")) return;
      const code = pre.querySelector("code");
      const cls = code ? Array.from(code.classList) : [];
      const langClass = cls.find(function (c) { return c.indexOf("language-") === 0; });
      const lang = langClass ? langClass.slice(9).toLowerCase() : "";

      const block = document.createElement("div");
      block.className = "code-block";

      const head = document.createElement("div");
      head.className = "code-head";
      const label = LANG_LABEL[lang] || (lang ? lang.toUpperCase() : "Code");
      head.innerHTML =
        '<span class="code-lang">' + MDCP.escapeHtml(label) + "</span>" +
        '<button type="button" class="copy-btn">Copy</button>';

      pre.parentNode.insertBefore(block, pre);
      block.appendChild(head);
      block.appendChild(pre);

      if (code && window.hljs && lang && lang !== "text" && lang !== "output") {
        try {
          window.hljs.highlightElement(code);
        } catch (err) {}
      }

      const btn = head.querySelector(".copy-btn");
      btn.addEventListener("click", function () {
        const value = code ? code.innerText : pre.innerText;
        const done = function () {
          btn.textContent = "Copied";
          btn.classList.add("done");
          window.setTimeout(function () {
            btn.textContent = "Copy";
            btn.classList.remove("done");
          }, 1600);
        };
        const fallback = function () {
          const area = document.createElement("textarea");
          area.value = value;
          area.setAttribute("readonly", "");
          area.style.position = "fixed";
          area.style.top = "-1000px";
          document.body.appendChild(area);
          area.select();
          try {
            document.execCommand("copy");
            done();
          } catch (err) {}
          document.body.removeChild(area);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(value).then(done, fallback);
        } else {
          fallback();
        }
      });
    });
  }

  function rewriteLinks(article, basePath) {
    article.querySelectorAll("a[href]").forEach(function (a) {
      const raw = a.getAttribute("href");
      if (!raw) return;

      if (/^(https?:|mailto:)/i.test(raw)) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        return;
      }

      if (raw.charAt(0) === "#") return;

      const hashAt = raw.indexOf("#");
      const hash = hashAt >= 0 ? raw.slice(hashAt + 1) : "";
      const clean = hashAt >= 0 ? raw.slice(0, hashAt) : raw;

      if (/\.md$/i.test(clean)) {
        const resolved = MDCP.resolvePath(basePath, clean);
        a.href = MDCP.viewerHref(resolved, hash);
        return;
      }

      if (!/^[a-z]+:/i.test(clean)) {
        a.href = MDCP.contentUrl(MDCP.resolvePath(basePath, clean));
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
    });
  }

  function rewriteImages(article, basePath) {
    article.querySelectorAll("img[src]").forEach(function (img) {
      const raw = img.getAttribute("src");
      if (!raw || /^(https?:|data:)/i.test(raw)) return;
      img.src = MDCP.contentUrl(MDCP.resolvePath(basePath, raw));
      img.loading = "lazy";
    });
  }

  /* ======================================================================
     Headings, ids, math-aware text, TOC.
     ====================================================================== */

  function headingText(el, items) {
    let out = "";
    el.childNodes.forEach(function (node) {
      if (node.nodeType === 3) {
        out += node.nodeValue;
      } else if (node.nodeType === 1) {
        if (node.hasAttribute && node.hasAttribute("data-math")) {
          const item = items[Number(node.getAttribute("data-math"))];
          out += item ? " " + item.tex + " " : "";
        } else {
          out += node.textContent;
        }
      }
    });
    return out.replace(/\s+/g, " ").trim();
  }

  function decorateHeadings(article, items) {
    const used = new Map();
    const toc = [];

    article.querySelectorAll("h1, h2, h3, h4").forEach(function (heading) {
      const text = headingText(heading, items);
      let id = MDCP.slugify(text) || "section";
      if (used.has(id)) {
        used.set(id, used.get(id) + 1);
        id = id + "-" + used.get(id);
      } else {
        used.set(id, 0);
      }
      heading.id = id;

      const anchor = document.createElement("a");
      anchor.className = "anchor";
      anchor.href = "#" + id;
      anchor.textContent = "#";
      anchor.setAttribute("aria-label", "Link to this section");
      heading.appendChild(anchor);

      const tag = heading.tagName.toLowerCase();
      if (tag === "h2" || tag === "h3") {
        toc.push({ id: id, text: text, level: tag === "h2" ? 2 : 3 });
      }
    });

    return toc;
  }

  function buildToc(allEntries) {
    const toc = document.getElementById("toc");
    const list = document.getElementById("tocList");
    const grid = document.getElementById("readerGrid");
    if (!toc || !list) return;

    // Long problem sets produce one heading per sub-section; keep the rail to
    // top-level sections so it stays a map rather than a second outline.
    let entries = allEntries;
    if (entries.length > 40) entries = entries.filter(function (e) { return e.level === 2; });
    if (entries.length > 40) entries = entries.slice(0, 40);

    if (entries.length < 3) {
      toc.hidden = true;
      if (grid) grid.classList.add("no-toc");
      return;
    }

    list.innerHTML = "";
    entries.forEach(function (entry) {
      const a = document.createElement("a");
      a.href = "#" + entry.id;
      a.textContent = entry.text;
      if (entry.level === 3) a.className = "lvl3";
      a.dataset.target = entry.id;
      list.appendChild(a);
    });

    toc.hidden = false;
    if (grid) grid.classList.remove("no-toc");
  }

  function trackToc() {
    const links = Array.from(document.querySelectorAll("#tocList a"));
    if (!links.length) return;

    const targets = links
      .map(function (a) {
        return { link: a, el: document.getElementById(a.dataset.target) };
      })
      .filter(function (t) { return t.el; });

    let ticking = false;

    const update = function () {
      ticking = false;
      const line = window.scrollY + 150;
      let current = targets[0];
      targets.forEach(function (t) {
        if (t.el.getBoundingClientRect().top + window.scrollY <= line) current = t;
      });
      links.forEach(function (a) {
        a.classList.toggle("active", current && a === current.link);
      });
    };

    window.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(update);
      },
      { passive: true }
    );
    update();
  }

  /* ======================================================================
     Maths
     ====================================================================== */

  function renderMath(article) {
    article.querySelectorAll("[data-math]").forEach(function (el) {
      const payload = mathItems[Number(el.getAttribute("data-math"))];
      if (!payload) {
        el.remove();
        return;
      }
      const host = document.createElement(payload.display ? "div" : "span");
      host.className = payload.display ? "math-display" : "math-inline";
      el.replaceWith(host);

      try {
        if (window.katex) {
          window.katex.render(payload.tex, host, {
            displayMode: payload.display,
            throwOnError: false,
            strict: false,
          });
        } else {
          host.textContent = payload.tex;
        }
      } catch (err) {
        host.textContent = payload.tex;
        host.classList.add("math-error");
      }
    });
  }

  /* ======================================================================
     Chrome: crumbs, meta, pager, progress, font size.
     ====================================================================== */

  function renderCrumbs(article) {
    const crumbs = document.createElement("div");
    crumbs.className = "crumbs";

    const index = item
      ? '<a href="' + MDCP.treeHref(item.path) + '">Index</a>' +
        '<span class="crumb-sep">/</span>'
      : '<a href="tree.html">Index</a><span class="crumb-sep">/</span>';

    let chapter = "";
    if (item) {
      const ch = manifest.chapters.find(function (c) { return c.index === item.chapterIndex; });
      const target = ch && ch.overview ? ch.overview.path : null;
      const href = target ? MDCP.viewerHref(target) : "tree.html";
      chapter =
        '<a href="' + href + '">Chapter ' + item.chapterIndex + " \u00b7 " +
        MDCP.escapeHtml(item.chapter) + "</a>" +
        '<span class="crumb-sep">/</span>';
    }

    const now = item
      ? MDCP.escapeHtml(item.kind === "chapter" ? "Overview" : item.label)
      : "Page";

    crumbs.innerHTML = index + chapter + '<span class="crumb-now">' + now + "</span>";
    article.prepend(crumbs);
  }

  function renderMeta(article) {
    const h1 = article.querySelector("h1");
    if (!h1 || !item) return;

    const meta = document.createElement("div");
    meta.className = "reader-meta";
    const kind = item.kind === "chapter" ? "Chapter overview" : "Topic " + String(item.number).padStart(2, "0");
    meta.innerHTML =
      '<span class="chip">' + MDCP.escapeHtml(kind) + "</span>" +
      '<span class="chip">' + MDCP.formatMinutes(item.minutes) + " read</span>" +
      '<span class="chip">' + MDCP.formatNumber(item.words) + " words</span>";
    h1.insertAdjacentElement("afterend", meta);
  }

  function renderPager() {
    const pager = document.getElementById("pager");
    if (!pager || !item) return;

    const index = manifest.flat.findIndex(function (f) { return f.path === item.path; });
    if (index === -1) return;

    const prev = manifest.flat[index - 1];
    const next = manifest.flat[index + 1];

    const prevEl = document.getElementById("prevLink");
    const nextEl = document.getElementById("nextLink");
    const indexEl = document.getElementById("indexLink");

    const fill = function (el, target, direction) {
      if (!el) return;
      const name = el.querySelector(".pager-name");
      const dir = el.querySelector(".pager-dir");
      if (target) {
        el.href = MDCP.viewerHref(target.path);
        el.removeAttribute("aria-disabled");
        if (name) name.textContent = target.label;
        if (dir) dir.textContent = direction === "prev" ? "\u2190 Previous" : "Next \u2192";
      } else {
        el.removeAttribute("href");
        el.setAttribute("aria-disabled", "true");
        if (name) name.textContent = direction === "prev" ? "Start of the book" : "End of the book";
      }
    };

    fill(prevEl, prev, "prev");
    fill(nextEl, next, "next");
    if (indexEl) indexEl.href = MDCP.treeHref(item.path);

    pager.hidden = false;
  }

  function wireProgress() {
    const bar = document.getElementById("readBar");
    let ticking = false;

    const update = function () {
      ticking = false;
      const doc = document.scrollingElement || document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const pct = max > 8
        ? Math.min(100, (doc.scrollTop / max) * 100)
        : (document.body.classList.contains("is-ready") ? 100 : 0);
      if (bar) bar.style.width = pct.toFixed(2) + "%";
    };

    window.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(update);
      },
      { passive: true }
    );
    window.addEventListener("resize", update);
    update();
  }

  function wireFontSize() {
    const root = document.documentElement;
    let size = Number(MDCP.store.get("fontSize", 16.5));
    if (!isFinite(size) || size < 14 || size > 21) size = 16.5;

    const apply = function () {
      root.style.setProperty("--reader-size", size + "px");
      MDCP.store.set("fontSize", size);
    };

    const down = document.getElementById("fontDown");
    const up = document.getElementById("fontUp");
    if (down) down.addEventListener("click", function () {
      size = Math.max(14, size - 0.75);
      apply();
    });
    if (up) up.addEventListener("click", function () {
      size = Math.min(21, size + 0.75);
      apply();
    });

    apply();
  }

  function wireKeyboard() {
    document.addEventListener("keydown", function (event) {
      const tag = document.activeElement ? document.activeElement.tagName : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === "ArrowLeft") {
        const prev = document.getElementById("prevLink");
        if (prev && prev.getAttribute("href")) window.location.href = prev.getAttribute("href");
      } else if (event.key === "ArrowRight") {
        const next = document.getElementById("nextLink");
        if (next && next.getAttribute("href")) window.location.href = next.getAttribute("href");
      }
    });
  }

  /* ======================================================================
     Load
     ====================================================================== */

  async function loadMarkdown(path) {
    const res = await fetch(MDCP.contentUrl(path), { cache: "no-cache" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return res.text();
  }

  function showError(message, path) {
    const article = document.getElementById("article");
    const pager = document.getElementById("pager");
    if (pager) pager.hidden = true;
    if (!article) return;

    article.innerHTML =
      '<div class="reader-error">' +
      "<h2>This page could not be loaded</h2>" +
      "<p>" + MDCP.escapeHtml(message) + "</p>" +
      "<p>The reader needs the repository root served over HTTP, because browsers block " +
      "<code>file://</code> reads:</p>" +
      "<code>python -m http.server 8000</code>" +
      "<p style=\"margin-top:12px\">then open " +
      "<code>http://localhost:8000/MDCP/</code> and try again.</p>" +
      (path ? '<p style="color:var(--faint);font-size:.8rem">Requested: ' + MDCP.escapeHtml(path) + "</p>" : "") +
      "</div>";
  }

  function setTitle() {
    if (item) document.title = item.title + " \u00b7 MDCP";
  }

  async function boot() {
    MDCP.initChrome();
    wireFontSize();
    wireKeyboard();
    wireProgress();

    const path = MDCP.param("path");
    if (!path) {
      window.location.replace("tree.html");
      return;
    }

    try {
      manifest = await MDCP.loadManifest();
    } catch (err) {
      showError("The manifest could not be loaded. Build it with python MDCP/tools/build_manifest.py.", path);
      return;
    }

    item = manifest.flat.find(function (f) { return f.path === path; }) || null;
    setTitle();

    const article = document.getElementById("article");
    if (!article) return;

    let markdown = "";
    try {
      markdown = await loadMarkdown(path);
    } catch (err) {
      showError(err.message, path);
      return;
    }

    const protectedDoc = protectMath(markdown);
    mathItems = protectedDoc.items;

    let html = "";
    try {
      html = window.marked.parse(protectedDoc.text);
    } catch (err) {
      showError("The markdown parser failed on this file.", path);
      return;
    }

    article.innerHTML = html;

    wrapTables(article);
    decorateCode(article);
    rewriteImages(article, path);
    rewriteLinks(article, path);

    const tocEntries = decorateHeadings(article, mathItems);
    renderMath(article);

    renderCrumbs(article);
    renderMeta(article);
    buildToc(tocEntries);
    trackToc();
    renderPager();

    if (location.hash.length > 1) {
      const id = decodeURIComponent(location.hash.slice(1));
      const target = document.getElementById(id);
      if (target) {
        window.setTimeout(function () {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 60);
      }
    }

    MDCP.markVisited(path);

    const raw = document.getElementById("rawLink");
    if (raw) {
      raw.href = MDCP.contentUrl(path);
      raw.target = "_blank";
      raw.rel = "noopener noreferrer";
    }

    document.body.classList.add("is-ready");
    window.dispatchEvent(new Event("scroll"));
    window.addEventListener("load", function () {
      window.dispatchEvent(new Event("scroll"));
    });
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
