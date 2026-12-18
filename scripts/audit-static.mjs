import fs from "node:fs";
import path from "node:path";

// Run after `npm run build`, using the same NEXT_PUBLIC_BASE_PATH as the build.
// Checks local route links, source anchors, image/scripts/styles, and CSS assets.
const root = path.resolve(process.argv[2] || "out");
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
const errors = [];
const files = [];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(filename);
    else files.push(filename);
  }
}
if (!fs.existsSync(root)) throw new Error(`Static output does not exist: ${root}`);
walk(root);
const idCache = new Map();
let checked = 0;
const unescape = (value) => value.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'");

function verify(raw, origin) {
  const value = unescape(raw.trim());
  if (!value || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(value)) return;
  const [pathnameAndQuery, hash] = value.split("#");
  let pathname = decodeURIComponent(pathnameAndQuery.split("?")[0]);
  let target;
  if (!pathname) target = origin;
  else if (pathname.startsWith("/")) {
    if (basePath) {
      if (pathname !== basePath && !pathname.startsWith(`${basePath}/`)) {
        errors.push(`${path.relative(root, origin)}: link escapes basePath ${basePath}: ${value}`);
        return;
      }
      pathname = pathname.slice(basePath.length) || "/";
    }
    target = path.join(root, pathname);
  } else target = path.resolve(path.dirname(origin), pathname);
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, "index.html");
  if (!fs.existsSync(target) && !path.extname(target) && fs.existsSync(`${target}.html`)) target = `${target}.html`;
  checked++;
  if (!fs.existsSync(target)) {
    errors.push(`${path.relative(root, origin)}: missing local target ${value}`);
    return;
  }
  if (hash && target.endsWith(".html")) {
    if (!idCache.has(target)) {
      const html = fs.readFileSync(target, "utf8");
      idCache.set(target, new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => unescape(match[1]))));
    }
    if (!idCache.get(target).has(decodeURIComponent(hash))) errors.push(`${path.relative(root, origin)}: missing anchor ${value}`);
  }
}

for (const file of files) {
  if (file.endsWith(".html")) {
    const html = fs.readFileSync(file, "utf8");
    // Inspect actual HTML tags, avoiding URLs inside serialized React flight data.
    for (const tag of html.matchAll(/<(?:a|link|script|img|source|video|audio)\b[^>]*>/gi)) {
      for (const attribute of tag[0].matchAll(/\b(?:href|src|poster)=["']([^"']*)["']/gi)) verify(attribute[1], file);
    }
  }
  if (file.endsWith(".css")) {
    const css = fs.readFileSync(file, "utf8");
    for (const match of css.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/gi)) verify(match[1], file);
  }
}
if (errors.length) {
  console.error(`Static link audit failed (${errors.length} issue(s)):\n${errors.join("\n")}`);
  process.exitCode = 1;
} else console.log(`Static link audit passed: ${checked} local references, including source anchors and output assets.`);
