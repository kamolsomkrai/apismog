// Exercises real, read-only HTTP endpoints. Does not print clinical rows or secrets.
require('dotenv').config({ quiet: true });
const assert = require('node:assert/strict');
const app = require('../app');
const { publicOperations } = require('../config/publicOpenapi');
const pools = [require('../config/db2'), require('../config/dbrabad'), require('../config/db3')];
const server = app.listen(0, '127.0.0.1');
(async () => {
  if (!server.listening) await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  let passed = 0, failed = 0;
  try {
    for (const operation of publicOperations.filter(operation => !operation.path.includes('{'))) {
      const url = new URL(operation.path, base);
      if (operation.path.endsWith('/pm25') || operation.path.endsWith('/pm25/summary')) {
        url.searchParams.set('start_date','2026-12-01'); url.searchParams.set('end_date','2026-12-01');
      }
      if (operation.parameters.some(parameter => parameter.name === 'start_date') && (operation.path.includes('/diseases/') || ['hotspots','situation','reporting/receipts'].some(name => operation.path.endsWith(`/${name}`)))) {
        url.searchParams.set('start_date','2026-12-01'); url.searchParams.set('end_date','2026-12-01');
      }
      if (!operation.path.endsWith('/catalog')) url.searchParams.set('limit','1');
      try {
        const response = await fetch(url, { headers: { Origin: 'https://external-example.test' }, signal: AbortSignal.timeout(45000) });
        const body = await response.json();
        assert.equal(response.status, 200, body.message);
        assert.equal(body.success, true);
        assert.equal(response.headers.get('access-control-allow-origin'), '*');
        assert(!JSON.stringify(body).includes('file_path'), 'Internal storage path exposed');
        assert(!JSON.stringify(body).includes('file_name'), 'Original file name exposed');
        console.log(`PASS ${operation.path}`); passed++;
        if (operation.dataset && /^measures\/[1-4]$/.test(operation.dataset) && body.data.length) {
          const detail = await fetch(`${base}${operation.path}/${body.data[0].record_id}`);
          assert.equal(detail.status,200); passed++;
          console.log(`PASS ${operation.path}/{id}`);
        }
      } catch (error) { failed++; console.log(`FAIL ${operation.path}: ${error.message}`); }
    }
    const spec = await fetch(`${base}/api-docs.json`).then(response => response.json());
    assert.equal(Object.keys(spec.paths).filter(path => path.startsWith('/api/public/v2')).length, publicOperations.length);
    console.log(JSON.stringify({ passed, failed, documentedPublicOperations: publicOperations.length }));
    process.exitCode = failed ? 1 : 0;
  } finally {
    await new Promise(resolve => server.close(resolve));
    await Promise.all(pools.map(pool => pool.end()));
  }
})().catch(error => { console.error(error.code || error.name); process.exitCode = 1; });
