const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const http = require('node:http');
const { createPublicRouter } = require('../routes/publicV2Routes');
const { createPublicModel } = require('../models/publicModel');
const { publicOperations, publicPaths } = require('../config/publicOpenapi');
const { datasets } = require('../config/publicDatasets');
const { parseQuery, datasetQuery } = require('../validation/publicQuery');
const { absoluteFileUrls } = require('../helpers/publicFileUrls');

let server, base, sqlCalls = [], imageCalls = [], imagePath = 'uploads/test.jpg', databaseError;
let imageResult, databaseRows, activityUploads;
const previousFileServer = process.env.FILE_SERVER_URL;
const previousPublicBase = process.env.PUBLIC_API_BASE_URL;
const jpeg = Buffer.from([255,216,255,224,0,16,74,70,73,70]);
const pool = { async query(options) {
  sqlCalls.push(options);
  if (databaseError) throw databaseError;
  if (options.sql.startsWith('SELECT COUNT')) return [[{ total: databaseRows?.length ?? 1 }]];
  if (options.sql.includes('SELECT u.file_path')) return [[{ file_path: imagePath, file_name: 'test.jpg' }]];
  if (options.sql.includes('WHERE m.activity_id IN')) return [activityUploads || [{activity_id:3001,upload_id:1,measure1_id:1,extension:'jpg'}]];
  if (options.sql.includes('WHERE u.measure1_id IN')) return [[{ upload_id: 1, measure1_id: 1, extension: 'jpg' }, { upload_id: 2, measure1_id: 1, extension: 'pdf' }]];
  return [databaseRows || [{ record_id: 1, activity_id: 3001, upload_id: 1, measure1_id: 1, extension: 'jpg' }]];
} };
before(async () => {
  process.env.FILE_SERVER_URL = 'http://file-server.test/root';
  delete process.env.PUBLIC_API_BASE_URL;
  const app = express();
  app.set('trust proxy',1);
  app.use('/api/public/v2', createPublicRouter({ model: createPublicModel({ measures: pool, disease: pool, general: pool }), fetchFile: async (url, options) => { imageCalls.push({ url: String(url), options }); return imageResult || new Response(jpeg, { headers: { 'Content-Type': 'text/html' } }); } }));
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening',resolve));
  base = `http://127.0.0.1:${server.address().port}/api/public/v2`;
});
after(async () => {
  await new Promise(resolve => server.close(resolve));
  if (previousFileServer === undefined) delete process.env.FILE_SERVER_URL;
  else process.env.FILE_SERVER_URL = previousFileServer;
  if (previousPublicBase === undefined) delete process.env.PUBLIC_API_BASE_URL;
  else process.env.PUBLIC_API_BASE_URL = previousPublicBase;
});

test('every documented public route is registered and needs no credentials', async () => {
  for (const operation of publicOperations) {
    const path = operation.path.replace('/api/public/v2','').replace('{id}','1');
    const response = await fetch(base + path);
    assert.equal(response.status, 200, path);
    if (operation.response === 'image') { assert.equal(response.headers.get('content-type'), 'image/jpeg'); await response.arrayBuffer(); }
    else {
      const body = await response.json(); assert.equal(body.success,true,path);
      assert(!/"(?:file_name|fileName|file_path|filePath)"\s*:/.test(JSON.stringify(body)),path);
    }
  }
});

test('invalid input is rejected before reading the database', async t => {
  for (const path of ['/provinces?province=99','/provinces?limit=0','/provinces?limit=1001','/provinces?page=-1','/provinces?page=1e3','/provinces?page=1&page=2','/provinces?unrecognized=1','/hospitals?district=50','/hospitals?hospital=abc','/measures/1?year=1','/measures/1?start_date=2026-02-30','/measures/1?end_date=2026-99-01','/measures/1?start_date=2026-12-02&end_date=2026-12-01','/measures/1/nope','/measures/1/1?record_id=2','/images/nope','/pm25?source=constructor','/pm25?source=toString','/pm25?source=unknown','/pm25?start_date=2026-01-01&end_date=2026-12-01','/diseases/summary?grain=constructor']) {
    await t.test(path, async () => {
      const before = sqlCalls.length;
      const response = await fetch(base + path);
      assert.equal(response.status,400);
      assert.equal(response.headers.get('cache-control'),'no-store');
      assert.equal((await response.json()).success,false);
      assert.equal(sqlCalls.length,before);
    });
  }
});

test('filter values remain SQL parameters and region scope cannot be widened', async () => {
  const value = "' OR 1=1 --";
  const response = await fetch(`${base}/measures/1?search=${encodeURIComponent(value)}&province=50`);
  assert.equal(response.status,200); await response.json();
  const calls = sqlCalls.slice(-3);
  assert(calls.some(call => call.values.includes(`%${value}%`)));
  for (const call of calls) assert(!call.sql.includes(value));
  assert(calls[0].sql.includes('a.prov_code IN'));
});

test('default dates bound large health queries while an explicit range is preserved', () => {
  const filters = datasetQuery({},datasets['diseases/districts']);
  assert.equal((Date.parse(filters.end_date)-Date.parse(filters.start_date))/86400000,6);
  const explicit = datasetQuery({ start_date: '2026-01-01' },datasets['diseases/districts']);
  assert.equal(explicit.start_date,'2026-01-01'); assert.equal(explicit.end_date,undefined);
  assert.equal(datasetQuery({},datasets['measures/1']).start_date,undefined);
  assert.throws(() => parseQuery({ page: {} }), /ไม่ถูกต้อง/);
});

test('image URLs hide storage paths and point at the public binary endpoint', async () => {
  const result = await fetch(base + '/images').then(response => response.json());
  assert.equal(result.data[0].image_url,`${base}/images/1`);
  assert.equal(result.data[0].file_url,`${base}/files/1`);
  assert(!JSON.stringify(result).includes('file_path'));
  const image = await fetch(base + '/images/1');
  assert.equal(image.status,200);
  assert.equal(image.headers.get('cross-origin-resource-policy'),'cross-origin');
  assert.deepEqual(Buffer.from(await image.arrayBuffer()),jpeg);
  assert.equal(image.headers.get('content-disposition'),"inline; filename*=UTF-8''file-1.jpg");
  assert(!image.headers.get('content-disposition').includes('test.jpg'));
  assert.equal(imageCalls.at(-1).url,'http://file-server.test/root/test.jpg');
  assert.equal(imageCalls.at(-1).options.redirect,'error');
});

test('stored traversal and external URLs cannot reach the file server', async () => {
  for (const path of ['../secret.jpg','uploads/../../secret.jpg','http://evil.test/photo.jpg','uploads/%2e%2e/secret.jpg','uploads/a\\b.jpg','uploads/']) {
    imagePath = path;
    const before = imageCalls.length;
    const response = await fetch(base + '/images/1');
    assert.equal(response.status,404,path); await response.json();
    assert.equal(imageCalls.length,before,path);
  }
  imagePath = 'uploads/test.jpg';
});

test('images reject missing configuration, active content and oversized payloads', async () => {
  delete process.env.FILE_SERVER_URL;
  let response = await fetch(base + '/images/1');
  assert.equal(response.status,503); await response.json();
  process.env.FILE_SERVER_URL = 'http://file-server.test/root';
  imageResult = new Response('<svg onload="alert(1)"></svg>',{ headers: { 'Content-Type': 'image/jpeg' } });
  response = await fetch(base + '/images/1'); assert.equal(response.status,415); await response.json();
  imageResult = new Response('x',{ headers: { 'Content-Length': String(11 * 1024 * 1024) } });
  response = await fetch(base + '/images/1'); assert.equal(response.status,413); await response.json();
  imageResult = new Response(new Uint8Array(10 * 1024 * 1024 + 1));
  response = await fetch(base + '/images/1'); assert.equal(response.status,413); await response.json();
  imageResult = new Response('missing',{status:404});
  response = await fetch(base + '/images/1'); assert.equal(response.status,404); await response.json();
  imageResult = undefined;
});

test('PDF uses its actual MIME type through both canonical and legacy routes', async () => {
  const pdf = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF');
  for (const path of ['/files/1','/images/1']) {
    imageResult = new Response(pdf, { headers: { 'Content-Type': 'image/jpeg' } });
    const response = await fetch(base + path, { headers: { Accept: 'application/pdf' } });
    assert.equal(response.status,200,path);
    assert.equal(response.headers.get('content-type'),'application/pdf');
    assert.match(response.headers.get('content-disposition'),/^inline; filename\*=UTF-8''/);
    assert.equal(response.headers.get('content-disposition'),"inline; filename*=UTF-8''file-1.pdf");
    assert.equal(response.headers.get('content-description'),'File Transfer');
    assert.equal(response.headers.get('x-content-type-options'),'nosniff');
    assert.deepEqual(Buffer.from(await response.arrayBuffer()),pdf);
  }
  imageResult = undefined;
});

test('PDF metadata exposes a file URL and does not pretend to be an image', async () => {
  databaseRows = [{ upload_id: 2, measure1_id: 1, extension: 'pdf' }];
  const response = await fetch(base + '/files?extension=PDF');
  assert.equal(response.status,200);
  const body = await response.json();
  assert.equal(body.data[0].file_url,`${base}/files/2`);
  assert.equal(body.data[0].image_url,undefined);
  assert(!JSON.stringify(body).includes('file_path'));
  assert(sqlCalls.at(-1).values.includes('pdf'));
  databaseRows = undefined;
  const measure = await fetch(base + '/measures/1/1').then(response => response.json());
  assert.equal(measure.data.attachments.length,2);
  assert.equal(measure.data.images.length,1);
  assert.equal(measure.data.attachments[1].file_url,`${base}/files/2`);
  const invalid = await fetch(base + '/files?extension=svg');
  assert.equal(invalid.status,400); await invalid.json();
});

test('activities include their own images and PDF attachments without changing pagination', async () => {
  databaseRows = [{activity_id:11,activity_type:1},{activity_id:22,activity_type:1},{activity_id:33,activity_type:2}];
  activityUploads = [
    {activity_id:11,upload_id:101,measure1_id:201,extension:'jpg',file_name:'image.jpg'},
    {activity_id:11,upload_id:102,measure1_id:201,extension:'pdf',file_name:'report.pdf'},
    {activity_id:11,upload_id:104,measure1_id:202,extension:'png',file_name:'image2.png'},
    {activity_id:22,upload_id:103,measure1_id:203,extension:'jpg',file_name:'other.jpg'},
  ];
  const before = sqlCalls.length;
  try {
    const response = await fetch(base + '/activities?limit=3');
    assert.equal(response.status,200);
    const body = await response.json();
    assert.equal(body.pagination.total,3);
    assert.equal(body.data.length,3);
    assert.deepEqual(body.data[0].attachments.map(file=>file.upload_id),[101,102,104]);
    assert.deepEqual(body.data[0].images.map(file=>file.upload_id),[101,104]);
    assert.equal(body.data[0].attachments[1].file_url,`${base}/files/102`);
    assert.equal(body.data[0].attachments[1].image_url,undefined);
    assert.deepEqual(body.data[1].attachments.map(file=>file.upload_id),[103]);
    assert.deepEqual(body.data[2].attachments,[]);
    assert.deepEqual(body.data[2].images,[]);
    assert(!JSON.stringify(body).includes('file_path'));
    assert(!JSON.stringify(body).includes('file_name'));
    const lookups = sqlCalls.slice(before).filter(call=>call.sql.includes('WHERE m.activity_id IN'));
    assert.equal(lookups.length,1);
    assert.deepEqual(lookups[0].values,[11,22,33]);
  } finally { databaseRows = undefined; activityUploads = undefined; }
});

test('an empty activity page does not look up attachments', async () => {
  databaseRows = [];
  const before = sqlCalls.length;
  try {
    const response = await fetch(base + '/activities');
    assert.equal(response.status,200);
    assert.deepEqual((await response.json()).data,[]);
    assert(!sqlCalls.slice(before).some(call=>call.sql.includes('measure1_upload')));
  } finally { databaseRows = undefined; }
});

test('all nested file metadata hides original names and paths, including legacy uploads', () => {
  const rows = [{
    file_name:'original-secret.jpg',fileName:'original-secret.jpg',file_path:'uploads/original-secret.jpg',filePath:'uploads/original-secret.jpg',
    uploads:JSON.stringify([{upload_id:1,file_name:'original-secret.jpg',file_path:'uploads/original-secret.jpg',file_url:'/api/public/v2/files/1'}]),
    attachments:[{upload_id:2,fileName:'original-secret.pdf',filePath:'uploads/original-secret.pdf',file_url:'/api/public/v2/files/2'}],
  }];
  absoluteFileUrls({protocol:'https',get:()=> 'api.example.test'},rows);
  const output = JSON.stringify(rows);
  assert(!output.includes('original-secret'));
  assert(!/"(?:file_name|fileName|file_path|filePath)"\s*:/.test(output));
  assert.equal(rows[0].uploads[0].file_url,'https://api.example.test/api/public/v2/files/1');
  assert.equal(rows[0].attachments[0].file_url,'https://api.example.test/api/public/v2/files/2');
});

test('absolute attachment links use the request HTTPS origin behind the proxy', async () => {
  const body = await new Promise((resolve,reject) => {
    http.get(base + '/activities', {headers:{Host:'api.example.test','X-Forwarded-Proto':'https','X-Forwarded-Host':'untrusted.example.test'}},response=>{
      let text = '';
      response.on('data',chunk=>{text += chunk;});
      response.on('end',()=>{
        try { assert.equal(response.statusCode,200); resolve(JSON.parse(text)); } catch (error) { reject(error); }
      });
      response.on('error',reject);
    }).on('error',reject);
  });
  assert.equal(body.data[0].attachments[0].file_url,'https://api.example.test/api/public/v2/files/1');
  assert.equal(body.data[0].images[0].image_url,'https://api.example.test/api/public/v2/images/1');
});

test('configured public URL supports an API path prefix and rejects invalid settings', async () => {
  try {
    process.env.PUBLIC_API_BASE_URL = 'https://public.example.test/gateway/';
    const response = await fetch(base + '/files');
    assert.equal(response.status,200);
    const body = await response.json();
    assert.equal(body.data[0].file_url,'https://public.example.test/gateway/api/public/v2/files/1');
    assert.equal(body.data[0].image_url,'https://public.example.test/gateway/api/public/v2/images/1');
    process.env.PUBLIC_API_BASE_URL = 'javascript:alert(1)';
    const invalid = await fetch(base + '/images');
    assert.equal(invalid.status,503); await invalid.json();
  } finally { delete process.env.PUBLIC_API_BASE_URL; }
});

test('file bytes take precedence when PDF metadata actually points to PNG content', async () => {
  const png = Buffer.from([137,80,78,71,13,10,26,10,0,0,0,0]);
  imageResult = new Response(png, { headers: { 'Content-Type': 'application/pdf' } });
  const response = await fetch(base + '/files/1', { headers: { Accept: 'application/pdf' } });
  assert.equal(response.status,200);
  assert.equal(response.headers.get('content-type'),'image/png');
  assert.equal(response.headers.get('content-description'),null);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),png);
  imageResult = undefined;
});

test('database errors are sanitized and cannot be cached', async () => {
  databaseError = Object.assign(new Error('secret database password SQL SELECT * FROM users'),{code:'ECONNREFUSED'});
  const response = await fetch(base + '/provinces');
  assert.equal(response.status,503);
  assert.equal(response.headers.get('cache-control'),'no-store');
  const text = await response.text(); assert(!text.includes('secret')); assert(!text.includes('users'));
  databaseError = undefined;
});

test('write methods and unknown public paths do not reach the database', async () => {
  const before = sqlCalls.length;
  for (const [path,method] of [['/provinces','POST'],['/measures/1','DELETE'],['/users','GET']]) {
    const response = await fetch(base+path,{method}); assert.equal(response.status,404); await response.json();
  }
  assert.equal(sqlCalls.length,before);
});

test('OpenAPI paths are unique, explicitly public, documented in Thai and have valid parameters', () => {
  const paths = publicPaths(), ids = new Set();
  assert.equal(Object.keys(paths).length,publicOperations.length);
  for (const [path,{get}] of Object.entries(paths)) {
    assert.deepEqual(get.security,[]); assert(/[ก-๙]/.test(get.summary),path);
    assert(!ids.has(get.operationId)); ids.add(get.operationId);
    for (const parameter of get.parameters) { assert(parameter.description); assert(parameter.schema); }
    assert(get.responses[200]); assert(get.responses[400]);
  }
  assert(paths['/api/public/v2/files/{id}'].get.responses[200].content['application/pdf']);
  assert(paths['/api/public/v2/images/{id}'].get.responses[200].content['application/pdf']);
  assert(!JSON.stringify(paths).includes('"file_name"'));
  assert(!JSON.stringify(paths).includes('"file_path"'));
});
