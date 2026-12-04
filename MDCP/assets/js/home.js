/* ==========================================================================
   MDCP — home.js
   ========================================================================== */

(function () {
  "use strict";

  const arrowSvg =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function chapterPages(ch) {
    return ch.topics.length + (ch.overview ? 1 : 0);
  }

  function chapterVisited(ch) {
    let n = 0;
    if (ch.overview && MDCP.isVisited(ch.overview.path)) n += 1;
    ch.topics.forEach(function (t) {
      if (MDCP.isVisited(t.path)) n += 1;
    });
    return n;
  }

  function renderStats(book) {
    const set = function (id, value) {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    set("heroChapters", book.chapters);
    set("statChapters", book.chapters);
    set("statTopics", book.topics);
    set("statWords", Math.round(book.words / 1000) + "k");
    set("statHours", book.hours + " h");

    const hero = document.getElementById("heroPages");
    if (hero) hero.textContent = book.pages;
  }

  function renderChapters(manifest) {
    const grid = document.getElementById("chapterGrid");
    if (!grid) return;
    grid.innerHTML = "";

    manifest.chapters.forEach(function (ch) {
      const pages = chapterPages(ch);
      const done = chapterVisited(ch);
      const pct = pages ? Math.round((done / pages) * 100) : 0;
      const target = ch.overview ? ch.overview.path : ch.topics[0].path;

      const card = document.createElement("a");
      card.className = "chapter-card";
      card.href = MDCP.viewerHref(target);
      card.style.setProperty("--accent", ch.accent);
      card.innerHTML =
        '<div class="cc-top">' +
        '  <span class="cc-num">' + pad(ch.index) + "</span>" +
        '  <div class="cc-title">' +
        "    <h3>" + MDCP.escapeHtml(ch.title) + "</h3>" +
        '    <div class="cc-meta">' +
        "      <span>" + ch.topics.length + " topics</span>" +
        '      <i class="sep"></i>' +
        "      <span>" + MDCP.formatMinutes(ch.minutes) + "</span>" +
        '      <i class="sep"></i>' +
        "      <span>" + MDCP.formatNumber(ch.words) + " words</span>" +
        "    </div>" +
        "  </div>" +
        '  <span class="cc-arrow">' + arrowSvg + "</span>" +
        "</div>" +
        '<div class="cc-progress">' +
        '  <div class="cc-progress-head"><span>' +
        (done ? "Continue" : "Not started") +
        "</span><span>" + done + " / " + pages + " pages</span></div>" +
        '  <div class="cc-bar"><i style="width:' + pct + '%"></i></div>' +
        "</div>";
      grid.appendChild(card);
    });

    const foot = document.getElementById("chapterFoot");
    if (foot) {
      foot.innerHTML =
        "<span>" + MDCP.formatNumber(manifest.book.codeBlocks) +
        " code blocks &middot; " + MDCP.formatNumber(manifest.book.programs) +
        " complete programs &middot; " + MDCP.formatNumber(manifest.book.solutions) +
        " worked solutions</span>" +
        '<a href="tree.html">See every topic &rarr;</a>';
    }
  }

  function renderContinue(manifest) {
    const last = MDCP.lastRead();
    const card = document.getElementById("continueCard");
    if (!last || !card) return;

    const item = manifest.flat.find(function (f) {
      return f.path === last.path;
    });
    if (!item) return;

    const label = document.getElementById("continueLabel");
    const meta = document.getElementById("continueMeta");
    const link = document.getElementById("continueLink");
    if (label) label.textContent = item.title;
    if (meta) {
      meta.textContent =
        "Chapter " + item.chapterIndex + " \u00b7 " + item.chapter +
        " \u00b7 " + MDCP.formatMinutes(item.minutes) + " read";
    }
    if (link) link.href = MDCP.viewerHref(item.path);
    card.hidden = false;
  }

  function wireStart(manifest) {
    const href = manifest.flat.length ? MDCP.viewerHref(manifest.flat[0].path) : "tree.html";
    ["startReading", "ctaStart"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.href = href;
    });
  }

  function renderError() {
    const grid = document.getElementById("chapterGrid");
    if (!grid) return;
    grid.innerHTML =
      '<div class="chapter-card" style="--accent:var(--rose);grid-column:1/-1">' +
      "<div><h3>Could not load the manifest</h3>" +
      '<p style="color:var(--muted);font-size:.88rem;margin-top:6px">' +
      "Run <code>python MDCP/tools/build_manifest.py</code>, then serve the repository root over HTTP." +
      "</p></div></div>";
  }

  document.addEventListener("DOMContentLoaded", async function () {
    MDCP.initChrome();
    try {
      const manifest = await MDCP.loadManifest();
      renderStats(manifest.book);
      renderChapters(manifest);
      renderContinue(manifest);
      wireStart(manifest);
    } catch (err) {
      console.error(err);
      renderError();
    }
  });
})();
