/* ==========================================================================
   MDCP — tree.js  (the Index page)
   ========================================================================== */

(function () {
  "use strict";

  const chevSvg =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="m9 18 6-6-6-6"/></svg>';

  let manifest = null;
  let openSet = new Set();
  let searching = false;
  let focusPath = null;

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function chaptersOf() {
    return manifest ? manifest.chapters : [];
  }

  function pagesOf(ch) {
    return ch.topics.length + (ch.overview ? 1 : 0);
  }

  function readCount(ch, visited) {
    let n = 0;
    if (ch.overview && visited.has(ch.overview.path)) n += 1;
    ch.topics.forEach(function (t) {
      if (visited.has(t.path)) n += 1;
    });
    return n;
  }

  /* ---------- expansion ---------- */

  function saveOpen() {
    MDCP.store.set("expanded", Array.from(openSet));
  }

  function loadOpen() {
    const stored = MDCP.store.get("expanded", null);
    if (Array.isArray(stored)) {
      openSet = new Set(stored.filter(function (id) {
        return chaptersOf().some(function (c) { return c.id === id; });
      }));
      return;
    }
    const last = MDCP.lastRead();
    const current = last
      ? chaptersOf().find(function (ch) {
          return ch.overview && ch.overview.path === last.path ||
            ch.topics.some(function (t) { return t.path === last.path; });
        })
      : null;
    if (current) openSet.add(current.id);
    else if (chaptersOf().length) openSet.add(chaptersOf()[0].id);
  }

  function applyExpanded() {
    document.querySelectorAll(".tree-chapter").forEach(function (section) {
      const isOpen = openSet.has(section.dataset.chapter);
      section.classList.toggle("is-open", isOpen);
      const btn = section.querySelector(".chev");
      if (btn) btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  function toggleChapter(section) {
    const id = section.dataset.chapter;
    if (openSet.has(id)) openSet.delete(id);
    else openSet.add(id);
    saveOpen();
    applyExpanded();
  }

  /* ---------- progress ---------- */

  function refreshProgress() {
    const visited = new Set(MDCP.visited());
    let totalRead = 0;
    let totalPages = 0;

    document.querySelectorAll(".tree-chapter").forEach(function (section) {
      const ch = chaptersOf().find(function (c) { return c.id === section.dataset.chapter; });
      if (!ch) return;
      const pages = pagesOf(ch);
      const done = readCount(ch, visited);
      totalRead += done;
      totalPages += pages;

      const pct = pages ? Math.round((done / pages) * 100) : 0;
      const bar = section.querySelector(".chapter-bar i");
      if (bar) bar.style.width = pct + "%";

      const count = section.querySelector(".chapter-count b");
      if (count) count.textContent = String(done);

      const metaRead = section.querySelector(".meta-read");
      if (metaRead) metaRead.textContent = done + " / " + pages + " read";

      section.querySelectorAll(".node").forEach(function (node) {
        node.classList.toggle("is-visited", visited.has(node.dataset.path));
      });
    });

    const pctAll = totalPages ? Math.round((totalRead / totalPages) * 100) : 0;
    const text = document.getElementById("progressText");
    if (text) {
      text.innerHTML = totalRead + " <span>/ " + totalPages + " pages \u00b7 " + pctAll + "%</span>";
    }
    const bar = document.getElementById("progressBar");
    if (bar) bar.style.width = pctAll + "%";
  }

  /* ---------- render ---------- */

  function nodeRow(item, ch) {
    const label = item.label;
    const kind = item.kind === "chapter"
      ? "Overview"
      : "Topic " + pad(item.number || 0);
    const li = document.createElement("li");
    li.className = "node";
    li.dataset.path = item.path;
    li.dataset.label = label;
    li.dataset.title = item.title || label;
    li.innerHTML =
      '<a class="node-link" href="' + MDCP.viewerHref(item.path) + '">' +
      '  <span class="node-dot" aria-hidden="true"></span>' +
      '  <span class="node-text">' +
      '    <span class="node-label">' + MDCP.escapeHtml(label) + "</span>" +
      '    <span class="node-kind">' + kind + "</span>" +
      "  </span>" +
      '  <span class="node-min">' + MDCP.formatMinutes(item.minutes) + "</span>" +
      "</a>";
    return li;
  }

  function renderTree() {
    const root = document.getElementById("tree");
    if (!root) return;
    root.innerHTML = "";

    chaptersOf().forEach(function (ch) {
      const section = document.createElement("section");
      section.className = "tree-chapter";
      section.id = "chapter-" + ch.id;
      section.dataset.chapter = ch.id;
      section.style.setProperty("--accent", ch.accent);

      const pages = pagesOf(ch);
      const target = ch.overview ? ch.overview.path : ch.topics[0].path;

      const head = document.createElement("div");
      head.className = "chapter-row";
      head.innerHTML =
        '<button class="chev" type="button" aria-expanded="false" ' +
        'aria-controls="body-' + ch.id + '" aria-label="Toggle ' +
        MDCP.escapeHtml(ch.title) + '">' + chevSvg + "</button>" +
        '<span class="chapter-num">' + pad(ch.index) + "</span>" +
        '<div class="chapter-main">' +
        '  <a class="chapter-title" href="' + MDCP.viewerHref(target) + '">' +
        MDCP.escapeHtml(ch.title) + "</a>" +
        '  <div class="chapter-meta">' +
        "    <span>" + ch.topics.length + " topics</span>" +
        '    <i class="sep"></i>' +
        "    <span>" + MDCP.formatMinutes(ch.minutes) + "</span>" +
        '    <i class="sep"></i>' +
        '    <span class="meta-read">0 / ' + pages + " read</span>" +
        "  </div>" +
        "</div>" +
        '<div class="chapter-stats">' +
        '  <div class="chapter-count"><span>Progress</span><span><b>0</b>/' + pages + "</span></div>" +
        '  <div class="chapter-bar"><i></i></div>' +
        "</div>";

      const body = document.createElement("div");
      body.className = "chapter-body";
      body.id = "body-" + ch.id;

      const inner = document.createElement("div");
      inner.className = "chapter-body-inner";
      const list = document.createElement("ul");
      list.className = "node-list";

      if (ch.overview) list.appendChild(nodeRow(ch.overview, ch));
      ch.topics.forEach(function (t) {
        list.appendChild(nodeRow(t, ch));
      });

      inner.appendChild(list);
      body.appendChild(inner);

      section.appendChild(head);
      section.appendChild(body);
      root.appendChild(section);

      head.querySelector(".chev").addEventListener("click", function () {
        toggleChapter(section);
      });
    });

    applyExpanded();
    refreshProgress();

    const count = document.getElementById("treeCount");
    if (count) {
      count.textContent = manifest.book.pages + " pages across " +
        manifest.book.chapters + " chapters";
    }
  }

  /* ---------- search ---------- */

  function runSearch(query) {
    const q = query.trim().toLowerCase();
    searching = q.length > 0;

    if (!searching) {
      document.querySelectorAll(".tree-chapter").forEach(function (section) {
        section.classList.remove("is-hidden");
        section.querySelectorAll(".node").forEach(function (node) {
          node.classList.remove("is-hidden");
          const label = node.querySelector(".node-label");
          if (label) label.innerHTML = MDCP.escapeHtml(node.dataset.label);
        });
      });
      applyExpanded();
      const empty = document.getElementById("treeEmpty");
      if (empty) empty.hidden = true;
      return;
    }

    let any = false;

    document.querySelectorAll(".tree-chapter").forEach(function (section) {
      const ch = chaptersOf().find(function (c) { return c.id === section.dataset.chapter; });
      if (!ch) return;

      const chapterHit =
        ch.title.toLowerCase().indexOf(q) !== -1 ||
        ch.folder.toLowerCase().indexOf(q) !== -1;

      let chapterHasMatch = false;

      section.querySelectorAll(".node").forEach(function (node) {
        const label = node.dataset.label;
        const title = node.dataset.title || label;
        const kindEl = node.querySelector(".node-kind");
        const kind = kindEl ? kindEl.textContent : "";
        const hit = chapterHit ||
          label.toLowerCase().indexOf(q) !== -1 ||
          title.toLowerCase().indexOf(q) !== -1 ||
          kind.toLowerCase().indexOf(q) !== -1;

        node.classList.toggle("is-hidden", !hit);
        if (hit) chapterHasMatch = true;

        const labelEl = node.querySelector(".node-label");
        if (labelEl) {
          labelEl.innerHTML = hit ? MDCP.highlight(label, query.trim()) : MDCP.escapeHtml(label);
        }
      });

      section.classList.toggle("is-hidden", !chapterHasMatch);
      if (chapterHasMatch) {
        any = true;
        section.classList.add("is-open");
        const btn = section.querySelector(".chev");
        if (btn) btn.setAttribute("aria-expanded", "true");
      }
    });

    const empty = document.getElementById("treeEmpty");
    if (empty) empty.hidden = any;
  }

  /* ---------- focus from the reader ---------- */

  function applyFocus() {
    if (!focusPath) return;
    let targetNode = null;

    document.querySelectorAll(".node").forEach(function (node) {
      if (node.dataset.path === focusPath) targetNode = node;
    });
    if (!targetNode) return;

    const section = targetNode.closest(".tree-chapter");
    if (section) {
      openSet.add(section.dataset.chapter);
      saveOpen();
      applyExpanded();
    }

    targetNode.classList.add("is-focus");
    window.setTimeout(function () {
      targetNode.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 220);
    window.setTimeout(function () {
      targetNode.classList.remove("is-focus");
    }, 3200);
  }

  /* ---------- wiring ---------- */

  function wire() {
    const input = document.getElementById("treeSearch");
    if (input) {
      let timer = null;
      input.addEventListener("input", function () {
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          runSearch(input.value);
        }, 90);
      });
      input.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          input.value = "";
          runSearch("");
        }
      });
    }

    document.addEventListener("keydown", function (event) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey) return;
      const tag = document.activeElement ? document.activeElement.tagName : "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (!input) return;
      event.preventDefault();
      input.focus();
      input.select();
    });

    const expand = document.getElementById("expandAll");
    if (expand) {
      expand.addEventListener("click", function () {
        chaptersOf().forEach(function (ch) { openSet.add(ch.id); });
        saveOpen();
        applyExpanded();
      });
    }

    const collapse = document.getElementById("collapseAll");
    if (collapse) {
      collapse.addEventListener("click", function () {
        openSet.clear();
        saveOpen();
        applyExpanded();
      });
    }

    const reset = document.getElementById("resetProgress");
    if (reset) {
      reset.addEventListener("click", function () {
        if (!window.confirm("Clear your reading history? This only affects this browser.")) return;
        MDCP.store.remove("visited");
        MDCP.store.remove("last");
        refreshProgress();
      });
    }

    window.addEventListener("pageshow", function () {
      if (manifest) refreshProgress();
    });
  }

  document.addEventListener("DOMContentLoaded", async function () {
    MDCP.initChrome();
    focusPath = MDCP.param("focus");

    try {
      manifest = await MDCP.loadManifest();
    } catch (err) {
      console.error(err);
      const root = document.getElementById("tree");
      if (root) {
        root.innerHTML =
          '<p class="empty"><strong>Could not load the index.</strong>' +
          "Run <code>python MDCP/tools/build_manifest.py</code> and serve the repo over HTTP.</p>";
      }
      return;
    }

    loadOpen();
    renderTree();
    wire();
    applyFocus();
  });
})();
