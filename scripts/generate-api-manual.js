// Generates documentation and synthetic request fixtures. Never calls any API.
const fs = require('node:fs');
const path = require('node:path');
const { contracts, describe, records } = require('./lib/manual-contracts');
const root = path.resolve(__dirname,'..');
const destination = path.join(root,'docs/api');
fs.mkdirSync(path.join(destination,'requests'),{recursive:true});
const entries = contracts();
const stringify = value => JSON.stringify(value,null,2);
const slug = entry => `${entry.method.toLowerCase()}-${entry.path.replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'')}`;
const cell = value => String(value ?? '').replace(/\|/g,'\\|').replace(/\r?\n/g,' ');
const code = (language,text) => `\n\n\`\`\`${language}\n${text}\n\`\`\`\n`;
const fence = value => code('json',stringify(value));
function examplePath(entry) {
  return entry.path.replace(/\{([^}]+)\}/g,(_,name)=>String(entry.parameters.find(parameter=>parameter.name===name&&parameter.in==='path')?.example ?? 1));
}
function exampleUrl(entry,origin='http://localhost:3000') {
  const query = new URLSearchParams(Object.entries(entry.queryExample || {}).map(([name,value])=>[name,String(value)])).toString();
  return origin + examplePath(entry) + (query ? `?${query}` : '');
}
function fields(value,prefix='',out=new Map()) {
  if (Array.isArray(value)) {
    if (!value.length) out.set(prefix,{type:'array',example:[]});
    for (const child of value) fields(child,`${prefix}[]`,out);
  } else if (value && typeof value === 'object') {
    for (const [key,child] of Object.entries(value)) fields(child,prefix?`${prefix}.${key}`:key,out);
  } else {
    const existing = out.get(prefix);
    const type = value === null ? 'null' : typeof value;
    out.set(prefix,{type:existing&&existing.type!==type?`${existing.type} | ${type}`:type,example:value});
  }
  return out;
}
function fieldTable(value) {
  const rows = [...fields(value)];
  if (!rows.length) return '\nไม่มีฟิลด์ JSON ในผลตอบกลับตัวอย่าง\n';
  return '\n| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |\n| --- | --- | --- | --- |\n' + rows.map(([name,item])=>`| \`${cell(name)}\` | ${cell(item.type)} | ${cell(describe(name.split('.').pop().replace(/\[\]/g,'')))} | \`${cell(JSON.stringify(item.example))}\` |`).join('\n')+'\n';
}
function parametersTable(parameters) {
  if (!parameters.length) return '\nไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้\n';
  return '\n| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |\n| --- | --- | --- | --- | --- | --- |\n' + parameters.map(parameter=>{
    const extra = [parameter.description,parameter.default!==undefined?`ค่าเริ่มต้น ${JSON.stringify(parameter.default)}`:'',parameter.enum?`ค่าที่ใช้ ${parameter.enum.join(', ')}`:'',parameter.format?`รูปแบบ ${parameter.format}`:''].filter(Boolean).join('; ');
    return `| \`${cell(parameter.name)}\` | ${cell(parameter.in)} | ${cell(parameter.type)} | ${parameter.required?'ใช่':'ไม่'} | ${cell(extra)} | \`${cell(JSON.stringify(parameter.example))}\` |`;
  }).join('\n')+'\n';
}
function bodyParameters(entry) {
  if (entry.requestBody===undefined || entry.parameters.some(parameter=>parameter.in==='body')) return entry.parameters;
  return [...entry.parameters,...Object.entries(entry.requestBody).map(([name,value])=>({name,in:'body',required:false,type:typeof value,example:value,description:describe(name)}))];
}
function requestCommand(entry) {
  const parts = ['curl.exe', '--request', entry.method, `'${exampleUrl(entry)}'`];
  if (entry.requestBody!==undefined) parts.push('--header',"'Content-Type: application/json'",'--data-binary',`'@docs/api/requests/${slug(entry)}.json'`);
  if (entry.responses.some(response=>response.binary)) parts.push('--header',"'Accept: image/jpeg'",'--output',"'activity-example.jpg'");
  return parts.join(' ');
}
const fragments = [
  '# คู่มือ API แบบละเอียด: routes ดั้งเดิมและ API v2',
  '\nปรับปรุง 28 ธันวาคม 2569',
  `\nเอกสารนี้มี **${entries.length} routes** แยกเป็น API v2 จำนวน 47 routes, routes ดั้งเดิม 48 routes และระบบเอกสาร/สถานะ 3 routes แต่ละรายการประกอบด้วยพารามิเตอร์ ตัวอย่างคำขอ และตัวอย่างข้อมูลตอบกลับ`,
  '\nข้อมูลตัวอย่างทั้งหมดเป็นข้อมูลสมมติสำหรับอธิบายโครงสร้าง ชื่อผู้รับบริการ หน่วยบริการ รหัสบุคคล และรหัสรายการในตัวอย่างไม่ใช่ข้อมูลจริง ให้แทนรหัสตัวอย่างด้วยรหัสของรายการที่ต้องการใช้งาน',
  '\n## 1. วิธีอ่านคู่มือและใช้ตัวอย่าง',
  '\n| รายการ | ค่า |\n| --- | --- |\n| Base URL ในเครื่อง | `http://localhost:3000` |\n| Base URL ตัวอย่างบนเซิร์ฟเวอร์ | `https://epinorth-api.ddc.moph.go.th` |\n| API ใหม่ | `/api/public/v2/*` |\n| Swagger | `/api-docs/` |\n| OpenAPI JSON | `/api-docs.json` |',
  '\nRoutes ดั้งเดิมคงชื่อและตำแหน่งเดิม เช่น `/api/public/*`, `/api/region1_export/*`, `/api/measure1` ถึง `/api/measure4` และ `/api/smog_import_v2` ส่วน routes ใหม่ใช้ `/api/public/v2/*`',
  '\nตัวอย่างคำสั่งใช้ `curl.exe` บน PowerShell หากใช้ Bash หรือ macOS/Linux เปลี่ยนเป็น `curl` ได้ ให้รันคำสั่งจากโฟลเดอร์รากโปรเจกต์เพื่ออ่านไฟล์ตัวอย่างใน `docs/api/requests/`',
  '\nไฟล์ประกอบ: [Postman Collection](docs/api/APISmog.postman_collection.json), [ชุดตัวอย่างข้อมูล JSON](docs/api/route-examples.json) และ [ตัวอย่าง Request body](docs/api/requests/)',
  '\nคำขอ `GET` ส่งข้อมูลผ่าน Path/Query และไม่มี JSON body; คำขอที่มี body ใช้ `Content-Type: application/json` รูปภาพ/PDF เป็นข้อมูลไบนารีจึงใช้ `--output` บันทึกไฟล์ แล้วเปิดตาม `Content-Type` ที่ได้รับ',
  '\nค่าสรุปอาจเป็นตัวเลขหรือข้อความตัวเลข และค่าว่างอาจเป็น `null` ฟิลด์วันอย่าง `start_date`/`end_date` ใช้ `YYYY-MM-DD` ส่วนวันเวลาตอบกลับอาจเป็น ISO 8601 เช่น `2026-12-01T02:00:00.000Z`',
  '\n### รูปแบบแบ่งหน้าของ API v2',
  fence({success:true,data:[],pagination:{total:0,current_page:1,per_page:100,last_page:1}}),
  '\nอ่าน `pagination.last_page` แล้ววน `page` ให้ครบ หากต้องการข้อมูลทั้งหมดที่ตรงตัวกรอง โดยส่งตัวกรองชุดเดิมในทุกหน้า',
  '\n### ตัวอย่างวนรับข้อมูลทุกหน้า',
  code('javascript',`async function readAll(baseUrl, route, filters = {}) {\n  const rows = [];\n  for (let page = 1; ; page++) {\n    const url = new URL(route, baseUrl);\n    for (const [name, value] of Object.entries(filters)) url.searchParams.set(name, String(value));\n    url.searchParams.set('page', String(page));\n    url.searchParams.set('limit', '1000');\n    const response = await fetch(url);\n    if (!response.ok) throw new Error('HTTP ' + response.status);\n    const result = await response.json();\n    rows.push(...result.data);\n    if (page >= result.pagination.last_page) return rows;\n  }\n}\nconst rows = await readAll('http://localhost:3000', '/api/public/v2/measures/1', { province: '50', year: 2569 });`),
  '\n## 2. สารบัญครบทุก routes',
  '\n| ลำดับ | Method | Route | รายละเอียด |\n| --- | --- | --- | --- |',
  ...entries.map((entry,index)=>`| ${index+1} | ${entry.method} | [\`${entry.path}\`](#${slug(entry)}) | ${cell(entry.title)} |`),
];
let group;
entries.forEach((entry,index)=>{
  if (group!==entry.group) { group=entry.group; fragments.push(`\n## ${group === 'API v2' ? '3. API v2' : group === 'routes ดั้งเดิม' ? '4. Routes ดั้งเดิม' : '5. ระบบเอกสารและสถานะ'}`); }
  fragments.push(`\n<a id="${slug(entry)}"></a>\n\n### ${index+1}. ${entry.method} \`${entry.path}\``, `\n${entry.title}`, '\n**พารามิเตอร์**',parametersTable(bodyParameters(entry)), '\n**ตัวอย่าง URL**',code('text',exampleUrl(entry)), '\n**ตัวอย่างคำขอ**',code('powershell',requestCommand(entry)));
  if (entry.requestBody!==undefined) {
    const file = path.join(destination,'requests',slug(entry)+'.json');
    fs.writeFileSync(file,stringify(entry.requestBody)+'\n');
    fragments.push('\n**ตัวอย่าง JSON ที่ส่ง**',fence(entry.requestBody));
  } else fragments.push('\n**Request body:** ไม่มี');
  if (entry.plaintextExample) fragments.push('\n**ตัวอย่างระเบียนก่อนจัดรูปแบบเป็น payload**','\nค่า `<PAYLOAD_BASE64>` ในคำขอแสดงตำแหน่งข้อความ payload; รายการที่นำเข้ามีโครงสร้างดังนี้',fence(entry.plaintextExample),fieldTable(entry.plaintextExample));
  if (entry.responses.some(response=>response.binary)) fragments.push('\n**ตัวอย่างรับ PDF**','\nใช้รหัสไฟล์รูปภาพสำหรับตัวอย่างแรก และรหัสไฟล์ PDF สำหรับตัวอย่างนี้',code('powershell',`curl.exe --request GET 'http://localhost:3000${entry.path.replace('{id}','1002')}' --header 'Accept: application/pdf' --output 'report-example.pdf'`));
  if (entry.partialExample) fragments.push('\nตัวอย่างตอบกลับด้านล่างแสดงส่วนสำคัญของเอกสาร JSON เพื่ออธิบายโครงสร้าง');
  if (entry.path === '/api/public/v2/activities') fragments.push('\nแต่ละกิจกรรมมี `attachments` สำหรับรูปภาพและ PDF พร้อม `file_url` และมี `images` สำหรับรูปภาพพร้อม `image_url` หากกิจกรรมไม่มีไฟล์แนบ ทั้งสองฟิลด์จะเป็นอาร์เรย์ว่าง `[]`');
  for (const received of entry.responses) {
    fragments.push(`\n**${received.description} — HTTP ${received.status}**`);
    if (received.binary) fragments.push(code('http',`HTTP/1.1 ${received.status} OK\nContent-Type: ${received.contentType}\n${Object.entries(received.headers||{}).map(([name,value])=>name+': '+value).join('\n')}\n\n<ข้อมูลไบนารีของไฟล์>`));
    else if (received.textExample) fragments.push(code('html',received.textExample));
    else { fragments.push(fence(received.body)); if (received===entry.responses[0]) fragments.push('\n**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**',fieldTable(received.body)); }
  }
});
fragments.push('\n## 6. ตัวอย่างใช้รูปภาพและ PDF ในหน้าเว็บ',code('html',`<img src="http://localhost:3000/api/public/v2/images/1001" alt="ภาพกิจกรรมตัวอย่าง" />\n<a href="http://localhost:3000/api/public/v2/files/1002" target="_blank" rel="noopener">เปิดเอกสาร PDF</a>`),'\nค่า `image_url` และ `file_url` เป็น URL เต็มที่เปิดได้ทันที ใช้ `image_url` สำหรับรูปภาพ และ `file_url` สำหรับไฟล์แนบทั้งรูปภาพ/PDF; `attachments` ของมาตรการ 1 รวมไฟล์ทั้งสองประเภท ส่วน `images` มีเฉพาะรูปภาพ','\n## 7. ไฟล์ประกอบและการปรับปรุงคู่มือ','\nนำเข้า `docs/api/APISmog.postman_collection.json` ใน Postman แล้วตั้งค่า `baseUrl` ตามเซิร์ฟเวอร์ที่ใช้งาน แต่ละรายการมี request และตัวอย่าง response ครบตามคู่มือ','\nตัวอย่างทั้งหมดใช้สำหรับอธิบายรูปแบบการใช้งาน',code('bash','node scripts/generate-api-manual.js\nnode scripts/verify-api-manual.js'));
fs.writeFileSync(path.join(root,'API_EXPORT_MANUAL.md'),fragments.join('\n')+'\n');
const collection = {
  info:{name:'APISmog — คู่มือทุก routes',description:'ตัวอย่าง Request/Response ภาษาไทย ข้อมูลสมมติทั้งหมด',schema:'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'},
  variable:[{key:'baseUrl',value:'http://localhost:3000',type:'string'}],
  item:[...new Set(entries.map(entry=>entry.group))].map(name=>({name,item:entries.filter(entry=>entry.group===name).map(entry=>{
    const request = {method:entry.method,header:entry.requestBody===undefined?[]:[{key:'Content-Type',value:'application/json'}],url:exampleUrl(entry,'{{baseUrl}}'),description:entry.title,...(entry.requestBody===undefined?{}:{body:{mode:'raw',raw:stringify(entry.requestBody),options:{raw:{language:'json'}}}})};
    return {name:`${entry.method} ${entry.path} — ${entry.title}`,request,response:entry.responses.map(received=>({name:`HTTP ${received.status} ${received.contentType}`,originalRequest:request,status:({200:'OK',201:'Created',400:'Bad Request',404:'Not Found',409:'Conflict',500:'Internal Server Error'})[received.status]||String(received.status),code:received.status,_postman_previewlanguage:received.contentType==='application/json'?'json':'text',header:[{key:'Content-Type',value:received.contentType},...Object.entries(received.headers||{}).map(([key,value])=>({key,value}))],body:received.binary?'<ข้อมูลไบนารีของไฟล์>':received.textExample||stringify(received.body)}))};
  })})),
};
fs.writeFileSync(path.join(destination,'APISmog.postman_collection.json'),stringify(collection)+'\n');
fs.writeFileSync(path.join(destination,'route-examples.json'),stringify(entries.map(({responseSchema,...entry})=>entry))+'\n');
console.log(JSON.stringify({routes:entries.length,v2:entries.filter(entry=>entry.group==='API v2').length,requestBodies:entries.filter(entry=>entry.requestBody!==undefined).length,manual:'API_EXPORT_MANUAL.md'}));
