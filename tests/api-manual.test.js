const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const { createManualMiddleware, renderMarkdown } = require('../helpers/apiManual');

// Isolate documentation verification from application startup and database pools.
const app = express();
app.use(helmet());
app.use('/api-manual', createManualMiddleware());
let server;
let base;
before(async () => {
  server = await new Promise(resolve => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise(resolve => server.close(resolve)));

test('all manual sections and local anchors render once, with fenced examples preserved', () => {
  const source = fs.readFileSync(path.join(__dirname, '../API_EXPORT_MANUAL.md'), 'utf8');
  const { content, navigation } = renderMarkdown(source);
  const ids = [...content.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'Duplicate anchor ID');
  for (const match of (content + navigation).matchAll(/href="#([^"]+)"/g)) assert(ids.includes(match[1]), match[1]);
  assert.equal((source.match(/^### \d+\. /gm) || []).length, (content.match(/<h3>\d+\. /g) || []).length);
  assert.equal((source.match(/^```\w+/gm) || []).length, (content.match(/class="example"/g) || []).length);
  assert(content.includes('pagination.last_page'));
  assert(content.includes('&lt;html lang='));
});

test('raw markup, unsafe links and fenced scripts remain inert', () => {
  const { content } = renderMarkdown('# Heading\n\n<script>alert(1)</script>\n\n[unsafe](javascript:alert)\n\n```html\n<img src=x onerror=alert(1)>\n$&\n```');
  assert(!content.includes('<script>'));
  assert(!content.includes('<img'));
  assert(!content.includes('href="javascript:'));
  assert(content.includes('&lt;script&gt;'));
  assert(content.includes('$&'));
});

test('manual redirects to its canonical URL and works with the default CSP', async () => {
  const redirect = await fetch(base + '/api-manual', { redirect: 'manual' });
  assert.equal(redirect.status, 302);
  assert.equal(redirect.headers.get('location'), '/api-manual/');
  const response = await fetch(base + '/api-manual/');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.match(response.headers.get('content-security-policy'), /script-src 'self'/);
  const html = await response.text();
  assert(html.includes('คู่มือผู้ใช้งาน API'));
  assert(html.includes('href="/api-docs/#/"'));
  assert(!html.includes('<!-- CONTENT -->'));
  assert(!html.includes('<!-- NAVIGATION -->'));
  assert(!/<script(?![^>]*src=)/.test(html));
});

test('assets, source, Postman and all request downloads resolve', async () => {
  for (const resource of ['manual.css', 'manual.js', 'manual.md', 'docs/api/APISmog.postman_collection.json', 'docs/api/route-examples.json', 'docs/api/requests/']) {
    const response = await fetch(`${base}/api-manual/${resource}`);
    assert.equal(response.status, 200, resource);
    await response.arrayBuffer();
  }
  const files = fs.readdirSync(path.join(__dirname, '../docs/api/requests')).filter(name => /^[\w-]+\.json$/.test(name));
  for (const file of files) {
    const response = await fetch(`${base}/api-manual/docs/api/requests/${file}`);
    assert.equal(response.status, 200, file);
    await response.json();
  }
  for (const resource of ['.env', 'app.js', 'docs/api/unknown.json', 'docs/api/requests/%2e%2e%2f%2e%2e%2f.env']) {
    const response = await fetch(`${base}/api-manual/${resource}`);
    assert.equal(response.status, 404, resource);
    await response.arrayBuffer();
  }
  assert.equal((await fetch(base + '/api-manual/', { method: 'POST' })).status, 404);
});

test('Swagger exposes the manual link in its introduction and external documentation', () => {
  const specs = require('../config/swagger');
  assert(specs.info.description.includes('](/api-manual/)'));
  assert.equal(specs.externalDocs.url, '/api-manual/');
});
