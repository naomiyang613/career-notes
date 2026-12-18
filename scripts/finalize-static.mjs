import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { parse, serialize, defaultTreeAdapter } from 'parse5';

const jsonTypes = new Set(['application/ld+json', 'application/json']);
const attribute = (node, name) => node.attrs?.find((item) => item.name === name)?.value || '';
const isJson = (node) => jsonTypes.has(attribute(node, 'type').toLowerCase().split(';')[0].trim());

function visit(node, callback) {
  callback(node);
  for (const child of node.childNodes || []) visit(child, callback);
  if (node.content) visit(node.content, callback); // HTML template contents.
}

function isJavaScriptPreload(node) {
  if (node.tagName !== 'link') return false;
  const rel = attribute(node, 'rel').toLowerCase().split(/\s+/);
  return rel.includes('modulepreload') || (rel.includes('preload') && (
    attribute(node, 'as').toLowerCase() === 'script' || /\.(?:m?js)(?:[?#]|$)/i.test(attribute(node, 'href'))
  ));
}

function sourceReferences(document) {
  const ids = [];
  const citations = [];
  visit(document, (node) => {
    const id = attribute(node, 'id');
    if (/^source-\d+$/.test(id)) ids.push(id);
    const href = attribute(node, 'href');
    if (/#source-\d+$/.test(href)) citations.push(href);
  });
  return { ids, citations };
}

/** Convert generated Next HTML into a fully static document with one native bundle. */
export function finalizeHtml(html, scriptUrl = '/site.js') {
  const document = parse(html);
  const before = sourceReferences(document);
  let body;

  function clean(node) {
    if (node.tagName === 'body') body = node;
    if (node.childNodes) {
      node.childNodes = node.childNodes.filter((child) => {
        // JSON data/structured metadata is inert and survives. Generated executable
        // scripts (including a previous site.js) are replaced by the native bundle.
        const remove = (child.tagName === 'script' && !isJson(child)) || isJavaScriptPreload(child);
        if (remove) child.parentNode = null;
        return !remove;
      });
      for (const child of node.childNodes) clean(child);
    }
    if (node.content) clean(node.content);
  }
  clean(document);
  assert.ok(body, 'An exported page must have a body.');
  const script = defaultTreeAdapter.createElement('script', 'http://www.w3.org/1999/xhtml', [
    { name: 'src', value: scriptUrl },
    { name: 'defer', value: '' },
  ]);
  defaultTreeAdapter.appendChild(body, script);

  let executableScripts = 0;
  visit(document, (node) => {
    assert.ok(!isJavaScriptPreload(node), 'A JavaScript preload remained after static finalization.');
    if (node.tagName === 'script' && !isJson(node)) {
      executableScripts++;
      assert.equal(attribute(node, 'src'), scriptUrl, 'Unexpected executable script remained.');
      assert.ok(!attribute(node, 'src').includes('/_next/'), 'A Next runtime script remained.');
      assert.ok(node.attrs.some((item) => item.name === 'defer'), 'Native bundle must defer execution.');
    }
  });
  assert.equal(executableScripts, 1, 'Every page must load the native bundle exactly once.');
  assert.deepEqual(sourceReferences(document), before, 'Source anchor IDs and citation links must be preserved.');
  return serialize(document);
}

async function htmlFiles(directory) {
  const found = [];
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) found.push(...await htmlFiles(filename));
    else if (entry.isFile() && entry.name.endsWith('.html')) found.push(filename);
  }
  return found;
}

export async function finalizeStatic({ directory = 'out', entry = 'client/browser.ts', basePath = process.env.NEXT_PUBLIC_BASE_PATH || '' } = {}) {
  const outputDirectory = path.resolve(directory);
  const prefix = basePath.replace(/\/$/, '');
  assert.ok(!prefix || (prefix.startsWith('/') && !prefix.startsWith('//')), 'basePath must be empty or a root-relative URL prefix.');
  const pages = await htmlFiles(outputDirectory);
  assert.ok(pages.length, 'No exported HTML pages were found.');
  await build({
    entryPoints: [path.resolve(entry)],
    outfile: path.join(outputDirectory, 'site.js'),
    bundle: true,
    minify: true,
    platform: 'browser',
    format: 'iife',
    target: 'es2020',
    sourcemap: false,
    legalComments: 'eof',
  });
  // Prepare every page first, so a parse/assertion failure does not partly rewrite
  // the export. A later build always regenerates the untouched Next output.
  const transformed = await Promise.all(pages.map(async (filename) => ({
    filename,
    html: finalizeHtml(await fs.readFile(filename, 'utf8'), `${prefix}/site.js`),
  })));
  for (const { filename, html } of transformed) await fs.writeFile(filename, html);
  const bundle = await fs.stat(path.join(outputDirectory, 'site.js'));
  console.log(`Static enhancement complete: ${pages.length} HTML pages; site.js ${bundle.size.toLocaleString('en-US')} bytes. Next hydration removed; source anchors preserved.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await finalizeStatic();
}
