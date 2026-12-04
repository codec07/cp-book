// Downloads the three client-side libraries into MDCP/assets/vendor.
// Run once from anywhere:  node MDCP/tools/download_vendor.js
const fs = require("fs");
const path = require("path");

const MDCP = path.resolve(__dirname, "..");
const VENDOR = path.join(MDCP, "assets", "vendor");
const KATEX_VERSION = "0.16.11";

const single = [
  ["https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js", "marked.min.js"],
  [`https://cdn.jsdelivr.net/npm/katex@${KATEX_VERSION}/dist/katex.min.js`, "katex/katex.min.js"],
  [`https://cdn.jsdelivr.net/npm/katex@${KATEX_VERSION}/dist/katex.min.css`, "katex/katex.min.css"],
  ["https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.9.0/build/highlight.min.js", "highlight.min.js"],
];

async function save(url, rel) {
  const dest = path.join(VENDOR, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  console.log(`  ${rel.padEnd(42)} ${(buf.length / 1024).toFixed(1)} KB`);
}

(async () => {
  console.log("Downloading vendor libraries...");
  for (const [url, rel] of single) await save(url, rel);

  // KaTeX fonts referenced by katex.min.css as fonts/KaTeX_*.woff2
  const listUrl = `https://data.jsdelivr.com/v1/packages/npm/katex@${KATEX_VERSION}?structure=flat`;
  const listing = await (await fetch(listUrl)).json();
  const fonts = listing.files
    .map((f) => f.name)
    .filter((n) => /^\/dist\/fonts\/.*\.woff2$/.test(n));

  if (!fonts.length) throw new Error("No KaTeX fonts found in package listing");
  console.log(`Downloading ${fonts.length} KaTeX font files...`);
  for (const name of fonts) {
    const base = path.basename(name);
    await save(`https://cdn.jsdelivr.net/npm/katex@${KATEX_VERSION}/dist/fonts/${base}`, `katex/fonts/${base}`);
  }

  console.log("\nDone. Vendor folder:", VENDOR);
})().catch((err) => {
  console.error("FAILED:", err.message);
  process.exit(1);
});
