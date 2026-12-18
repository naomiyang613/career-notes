import test from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'parse5';
import { finalizeHtml } from '../scripts/finalize-static.mjs';

const fixture = `<!doctype html><html lang="en"><head>
  <title>A sourced profile</title><meta name="description" content="Original profile">
  <link rel="stylesheet" href="/career-notes/_next/static/css/site.css">
  <link rel="preload" as="script" href="/career-notes/_next/static/chunks/runtime.js">
  <link rel="modulepreload" href="/career-notes/_next/static/chunks/app.mjs">
  <script src="/career-notes/_next/static/chunks/app.js" async></script>
  <script type="application/ld+json">{"@type":"Person","name":"Example"}</script>
  <script type="application/json" id="profile-data">{"name":"Example"}</script>
</head><body><main id="main"><h1>Original content</h1><a href="#source-1">[1]</a>
<ol><li id="source-1"><a href="https://example.com">Source</a></li></ol></main>
<script>self.__next_f.push([1,"hydration data"])</script>
</body></html>`;

function nodes(html) {
  const result = [];
  const walk = (node) => { result.push(node); for (const child of node.childNodes || []) walk(child); };
  walk(parse(html));
  return result;
}
const attr = (node, name) => node.attrs?.find((item) => item.name === name)?.value;

test('static export removes runtime and JS hints while preserving content, CSS, SEO, and citations', () => {
  const html = finalizeHtml(fixture, '/career-notes/site.js');
  const all = nodes(html);
  assert.doesNotMatch(html, /self\.__next_f|chunks\/runtime|chunks\/app|modulepreload/);
  assert.match(html, /Original content/);
  assert.match(html, /name="description" content="Original profile"/);
  assert.ok(all.some((node) => attr(node, 'rel') === 'stylesheet' && attr(node, 'href').endsWith('site.css')));
  assert.ok(all.some((node) => attr(node, 'id') === 'source-1'));
  assert.ok(all.some((node) => attr(node, 'href') === '#source-1'));
  const scripts = all.filter((node) => node.tagName === 'script');
  assert.equal(scripts.length, 3);
  assert.equal(scripts.filter((node) => attr(node, 'src') === '/career-notes/site.js').length, 1);
  assert.equal(scripts.filter((node) => ['application/ld+json', 'application/json'].includes(attr(node, 'type'))).length, 2);
});

test('running the export finalizer twice does not duplicate the native script', () => {
  const first = finalizeHtml(fixture, '/career-notes/site.js');
  const second = finalizeHtml(first, '/career-notes/site.js');
  assert.equal(second, first);
});
