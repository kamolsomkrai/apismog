// Checks documentation against the actual Express route registrations.
// Does not start a server or invoke handlers, API requests, or database queries.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const app = require('../app');
const { contracts } = require('./lib/manual-contracts');
const { datasets } = require('../config/publicDatasets');
const { datasetQuery, parseQuery } = require('../validation/publicQuery');
const { publicOperations } = require('../config/publicOpenapi');
const root = path.resolve(__dirname,'..');
const normalize = route => route.length > 1 ? route.replace(/\/$/,'').replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g,'{$1}') : route;
const inventory = [];
for (const layer of app._router.stack) {
  if (layer.route) {
    // The landing page is site navigation rather than an API operation.
    if (layer.route.path === '/') continue;
    for (const method of Object.keys(layer.route.methods)) inventory.push(`${method.toUpperCase()} ${normalize(layer.route.path)}`);
  } else if (layer.handle?.stack) {
    const source = layer.regexp.source;
    const end = source.indexOf('\\/?(?=');
    assert(end >= 0,`Unrecognized router mount: ${source}`);
    const prefix = source.slice(1,end).replaceAll('\\/','/');
    for (const child of layer.handle.stack.filter(child=>child.route)) for (const method of Object.keys(child.route.methods)) inventory.push(`${method.toUpperCase()} ${normalize(prefix+child.route.path)}`);
  }
}
assert(app._router.stack.some(layer=>layer.regexp.source.startsWith('^\\/api-docs\\/?')),'Swagger UI mount is missing');
inventory.push('GET /api-docs/');
const entries = contracts();
const documented = entries.map(entry=>`${entry.method} ${entry.path}`);
assert.equal(new Set(documented).size,documented.length,'Duplicate documentation route');
assert.deepEqual(new Set(documented),new Set(inventory),'Documentation does not match runtime route inventory');
const manual = fs.readFileSync(path.join(root,'API_EXPORT_MANUAL.md'),'utf8');
const headings = [...manual.matchAll(/^### \d+\. (GET|POST|PUT|DELETE|PATCH) `([^`]+)`/gm)].map(match=>`${match[1]} ${match[2]}`);
assert.deepEqual(new Set(headings),new Set(documented),'A route section is missing from the manual');
assert.equal(headings.length,documented.length,'Duplicate manual section');
for (const forbidden of ['Authorization','Bearer','Cookie','x-api-key','สิทธิ์','ข้อจำกัดของโค้ด','JWT','MFA']) assert(!manual.includes(forbidden),`Excluded topic found in manual: ${forbidden}`);
const internalDescription = /ฐานข้อมูล|เชื่อมฐาน|MySQL|คอลัมน์|ต้นทาง|Next\.js|GISTDA|FILE_SERVER_URL|pm25_dang|supplies_stock/;
assert(!internalDescription.test(manual),'Implementation or data origin details found in the manual');
const spec = require('../config/swagger');
function checkDescriptions(value) {
  if (Array.isArray(value)) return value.forEach(checkDescriptions);
  if (!value || typeof value !== 'object') return;
  for (const [key,child] of Object.entries(value)) {
    if (['summary','description'].includes(key) && typeof child === 'string') assert(!internalDescription.test(child),`Internal detail in OpenAPI ${key}: ${child}`);
    else checkDescriptions(child);
  }
}
checkDescriptions(spec);
for (const match of manual.matchAll(/```json\n([\s\S]*?)\n```/g)) JSON.parse(match[1]);
const examples = JSON.parse(fs.readFileSync(path.join(root,'docs/api/route-examples.json'),'utf8'));
assert.deepEqual(examples.map(entry=>`${entry.method} ${entry.path}`),documented);
const collection = JSON.parse(fs.readFileSync(path.join(root,'docs/api/APISmog.postman_collection.json'),'utf8'));
const postmanEntries = collection.item.flatMap(group=>group.item);
assert.equal(postmanEntries.length,documented.length);
let bodies = 0;
for (const entry of entries) {
  assert(entry.title && entry.responses.length,`Missing request/response detail: ${entry.path}`);
  function checkFileUrls(value) {
    if (!value || typeof value !== 'object') return;
    for (const [name,child] of Object.entries(value)) {
      assert(!['file_name','fileName','file_path','filePath'].includes(name),`Private file metadata in response example for ${entry.path}`);
      if (['image_url','file_url'].includes(name)) assert.match(child,/^https?:\/\//,`Expected full file URL in ${entry.path}`);
      else if (child && typeof child === 'object') checkFileUrls(child);
    }
  }
  for (const response of entry.responses) checkFileUrls(response.body);
  if (entry.requestBody !== undefined) {
    const slug = `${entry.method.toLowerCase()}-${entry.path.replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'')}`;
    const data = JSON.parse(fs.readFileSync(path.join(root,'docs/api/requests',slug+'.json'),'utf8'));
    assert.deepEqual(data,entry.requestBody,`Request fixture mismatch: ${entry.path}`); bodies++;
  }
  const operation = publicOperations.find(operation=>operation.path===entry.path);
  if (operation?.dataset && operation.response !== 'detail') {
    datasetQuery(Object.fromEntries(Object.entries(entry.queryExample || {}).map(([name,value])=>[name,String(value)])),datasets[operation.dataset]);
    for (const parameter of entry.parameters.filter(parameter=>parameter.in==='query')) datasetQuery({[parameter.name]:String(parameter.example)},datasets[operation.dataset]);
  } else if (operation && operation.response !== 'image' && operation.response !== 'detail') {
    parseQuery(Object.fromEntries(Object.entries(entry.queryExample || {}).map(([name,value])=>[name,String(value)])),entry.parameters.filter(parameter=>parameter.in==='query').map(parameter=>parameter.name));
  }
}
const importSchema = require('../validation/smogImportValidation');
for (const entry of entries.filter(entry=>entry.plaintextExample)) for (const record of entry.plaintextExample) assert(!importSchema.validate(record).error,'Import record fixture must match the schema');
console.log(JSON.stringify({runtimeRoutes:inventory.length,manualSections:headings.length,postmanRequests:postmanEntries.length,requestBodies:bodies,excludedTopicsAbsent:true,exampleJsonValid:true,noApiRequests:true,noDatabaseWrites:true}));
