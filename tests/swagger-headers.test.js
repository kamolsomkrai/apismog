const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../app');
const server = app.listen(0, '127.0.0.1');
after(async () => {
  await new Promise(resolve => server.close(resolve));
  await Promise.all([require('../config/db2'), require('../config/dbrabad'), require('../config/db3')].map(pool => pool.end()));
});
test('Swagger can display blob images while other routes retain their original CSP', async () => {
  if (!server.listening) await new Promise(resolve => server.once('listening',resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const response = await fetch(base + '/api-docs/');
  assert.equal(response.status,200);
  const csp = response.headers.get('content-security-policy');
  assert.match(csp, /img-src 'self' data: blob:/);
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /script-src 'self';/);
  assert((await response.text()).includes('swagger-ui'));
  const health = await fetch(base + '/api/health');
  assert.equal(health.status,200);
  assert(!health.headers.get('content-security-policy').includes('blob:'));
  await health.arrayBuffer();
});

test('new APIs are mounted and documented only under v2 while original routes stay in place', async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  const catalog = await fetch(base + '/api/public/v2/catalog');
  assert.equal(catalog.status,200);
  const body = await catalog.json();
  assert(body.data.length > 0);
  assert(body.data.every(operation => operation.path.startsWith('/api/public/v2/')));
  const oldDevelopmentPrefix = await fetch(base + '/api/public/v1/catalog');
  assert.equal(oldDevelopmentPrefix.status,404);
  await oldDevelopmentPrefix.arrayBuffer();
  const spec = await fetch(base + '/api-docs.json').then(response => response.json());
  assert.equal(Object.keys(spec.paths).filter(path => path.startsWith('/api/public/v2/')).length,body.data.length);
  assert(!Object.keys(spec.paths).some(path => path.startsWith('/api/public/v1/')));
  for (const path of ['/api/public/diseasebyhospital','/api/public/pm25','/api/public/activitylist','/api/public/cluster','/api/region1_export/pm25','/api/region1_export/preparation','/api/region1_export/emergency','/api/region1_export/health','/api/measure1','/api/measure2','/api/measure3','/api/measure4','/api/frontend/supplielist','/api/frontend/summary']) assert(spec.paths[path],path);
});

test('original POST routes keep their request validation and response shapes', async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  const dashboard = await fetch(base + '/api/public/diseasebyhospital', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ start_date: 'invalid-date' }) });
  assert.equal(dashboard.status,400);
  assert(Array.isArray((await dashboard.json()).errors));
  const region = await fetch(base + '/api/region1_export/pm25', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ provinces: ['99'] }) });
  assert.equal(region.status,400);
  assert.equal((await region.json()).success,false);
});
