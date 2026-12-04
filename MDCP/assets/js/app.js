/* ==========================================================================
   MDCP — app.js
   Shared utilities: manifest loading, storage, paths, formatting, nav state.
   ========================================================================== */

(function () {
  "use strict";

  const MDCP = (window.MDCP = window.MDCP || {});

  /* The markdown lives one level above the site folder. Both the viewer and
     the "raw" links resolve against this prefix. */
  MDCP.contentRoot = MDCP.contentRoot || "../";

  MDCP.loadManifest = async function () {
    if (window.MDCP_MANIFEST) return window.MDCP_MANIFEST;
    const res = await fetch("data/manifest.json", { cache: "no-store" });
    if (!res.ok) throw new Error("manifest HTTP " + res.status);
    return res.json();
  };

  /* ---------- storage ---------- */

  const NS = "mdcp:";

  MDCP.store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(NS + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (err) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(NS + key, JSON.stringify(value));
      } catch (err) {
        /* private mode / quota — reading still works */
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(NS + key);
      } catch (err) {}
    },
  };

  /* ---------- reading history ---------- */

  MDCP.visited = function () {
    const list = MDCP.store.get("visited", []);
    return Array.isArray(list) ? list : [];
  };

  MDCP.isVisited = function (path) {
    return MDCP.visited().indexOf(path) !== -1;
  };

  MDCP.markVisited = function (path) {
    const list = MDCP.visited();
    if (list.indexOf(path) === -1) {
      list.push(path);
      MDCP.store.set("visited", list);
    }
    MDCP.store.set("last", { path: path, at: Date.now() });
  };

  MDCP.lastRead = function () {
    const last = MDCP.store.get("last", null);
    return last && last.path ? last : null;
  };

  /* ---------- paths ---------- */

  MDCP.encodePath = function (path) {
    return String(path)
      .split("/")
      .map(function (part) {
        return encodeURIComponent(part);
      })
      .join("/");
  };

  MDCP.contentUrl = function (path) {
    return MDCP.contentRoot + MDCP.encodePath(path);
  };

  MDCP.viewerHref = function (path, hash) {
    let href = "viewer.html?path=" + encodeURIComponent(path);
    if (hash) href += "#" + hash;
    return href;
  };

  MDCP.treeHref = function (focusPath) {
    return focusPath ? "tree.html?focus=" + encodeURIComponent(focusPath) : "tree.html";
  };

  /* Resolve a relative markdown link against the file that contains it. */
  MDCP.resolvePath = function (basePath, href) {
    const dir = String(basePath).split("/").slice(0, -1);
    const prefix = dir.length
      ? "http://mdcp.local/" + dir.map(encodeURIComponent).join("/") + "/"
      : "http://mdcp.local/";
    let pathname = new URL(href, prefix).pathname.replace(/^\/+/, "");
    try {
      pathname = decodeURIComponent(pathname);
    } catch (err) {}
    return pathname;
  };

  /* ---------- text helpers ---------- */

  MDCP.escapeHtml = function (value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  MDCP.slugify = function (text) {
    return String(text)
      .trim()
      .toLowerCase()
      .replace(/[`*_~$\\]/g, "")
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
  };

  MDCP.formatMinutes = function (minutes) {
    const m = Math.max(1, Math.round(minutes || 0));
    if (m < 60) return m + " min";
    const h = Math.floor(m / 60);
    const rest = m % 60;
    return rest ? h + "h " + rest + "m" : h + "h";
  };

  MDCP.formatNumber = function (n) {
    return Number(n || 0).toLocaleString("en-US");
  };

  MDCP.hoursLabel = function (minutes) {
    const h = (minutes || 0) / 60;
    return h >= 10 ? Math.round(h) + " h" : (Math.round(h * 10) / 10) + " h";
  };

  /* ---------- page chrome ---------- */

  MDCP.setActiveNav = function (page) {
    document.querySelectorAll(".nav-links a[data-nav]").forEach(function (a) {
      if (a.getAttribute("data-nav") === page) a.setAttribute("data-active", "true");
    });
  };

  MDCP.setYear = function () {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  };

  MDCP.initChrome = function () {
    const page = document.body.getAttribute("data-page");
    if (page) MDCP.setActiveNav(page);
    MDCP.setYear();
  };

  /* Auto-highlight a search term inside a plain string, returning safe HTML. */
  MDCP.highlight = function (text, query) {
    const safe = MDCP.escapeHtml(text);
    if (!query) return safe;
    const needle = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return safe.replace(new RegExp("(" + needle + ")", "ig"), "<mark>$1</mark>");
  };

  /* Read a query-string parameter. */
  MDCP.param = function (name) {
    return new URLSearchParams(window.location.search).get(name);
  };
})();
