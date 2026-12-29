const { datasets } = require('./publicDatasets');
const base = '/api/public/v2';
const parameterInfo = {
  page: ['หมายเลขหน้า เริ่มจาก 1', { type: 'integer', minimum: 1, maximum: 1000000, default: 1 }],
  limit: ['จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด', { type: 'integer', minimum: 1, maximum: 1000, default: 100 }],
  province: ['รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด', { type: 'string', example: '50' }],
  district: ['รหัสอำเภอ 4 หลัก เช่น 5001', { type: 'string', pattern: '^\\d{4}$', example: '5001' }],
  district_name: ['ชื่ออำเภอ เช่น เมืองเชียงใหม่ (PM2.5 ปรับชื่อ เมือง เป็น เมือง ตามด้วยชื่อจังหวัด)', { type: 'string', example: 'เมืองเชียงใหม่' }],
  hospital: ['รหัสหน่วยบริการ 5–9 หลัก', { type: 'string' }],
  hospital_name: ['ชื่อโรงพยาบาล', { type: 'string' }],
  year: ['ปีของข้อมูล รองรับ ค.ศ. หรือ พ.ศ. โดยไม่แปลงให้อัตโนมัติ', { type: 'integer', minimum: 1900, maximum: 2800 }],
  month: ['เดือน 1–12', { type: 'integer', minimum: 1, maximum: 12 }],
  start_date: ['วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD', { type: 'string', format: 'date', example: '2026-12-01' }],
  end_date: ['วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD', { type: 'string', format: 'date', example: '2026-12-28' }],
  search: ['ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น', { type: 'string', maxLength: 255 }],
  record_id: ['รหัสระเบียนมาตรการ เช่น measure1_id ซึ่งต่างจาก activity_id', { type: 'integer', minimum: 1 }],
  activity_id: ['รหัสกิจกรรมหลัก activity_id', { type: 'integer', minimum: 1 }],
  measure_type: ['หมายเลขมาตรการ 1–4', { type: 'integer', minimum: 1, maximum: 4 }],
  category: ['รหัสประเภทกิจกรรมจาก activity-categories', { type: 'integer', minimum: 1 }],
  period_type: ['ประเภทช่วงเวลา 1 = เปิดศูนย์ PHEOC, 2 = ประกาศห้ามเผา', { type: 'integer', enum: [1,2] }],
  disease: ['ชื่อกลุ่มโรค', { type: 'string' }],
  diagnosis: ['รหัสวินิจฉัยโรค', { type: 'string' }],
  age_group: ['กลุ่มอายุ', { type: 'string' }],
  supply_id: ['รหัสเวชภัณฑ์จาก supplies/catalog', { type: 'integer', minimum: 1 }],
  round: ['รอบกิจกรรมเฝ้าระวังเชิงรุก', { type: 'string' }],
  source: ['รหัสชุดข้อมูลที่ต้องการ คั่นหลายค่าด้วยจุลภาค', { type: 'string', example: 'air4thai,dustboy,ntaqhi,gistda' }],
  grain: ['หน่วยเวลารายวัน สัปดาห์ ISO เดือน หรือปี สำหรับสรุปผู้ป่วย', { type: 'string', enum: ['day','week','month','year'], default: 'day' }],
  sex: ['เพศ', { type: 'string' }],
  chronic_type: ['ประเภทโรคเรื้อรัง', { type: 'string' }],
  extension: ['กรองนามสกุลไฟล์แนบ เช่น pdf หรือ png โดยไม่ใส่จุด', { type: 'string', enum: ['jpg','jpeg','jfif','png','webp','gif','avif','pdf'] }],
};
const params = names => names.map(name => ({ name, in: 'query', required: false, description: parameterInfo[name][0], schema: parameterInfo[name][1] }));
const paged = names => params(['page','limit',...names]);
const publicOperations = [{ path: `${base}/catalog`, summary: 'รายการ API สาธารณะและพารามิเตอร์ที่รองรับ', parameters: [], response: 'catalog' }];
const dateDescriptions = {
  activities: 'รายการกิจกรรมพร้อมรูปภาพและไฟล์แนบใน images และ attachments; กรองตามวันที่สร้างกิจกรรม',
  'measures/4/periods': 'กรองตามวันที่เริ่มต้นช่วงดำเนินการ',
  hotspots: 'กรองตามวันที่ตรวจพบจุดความร้อน',
  'proactive/campaigns': 'กรองตามวันที่จัดกิจกรรม',
  situation: 'กรองตามวันที่รายงานสถานการณ์',
  'reporting/receipts': 'กรองตามวันที่รับรายงาน',
};
for (const [name,dataset] of Object.entries(datasets)) {
  const description = name === 'images' ? 'รายการรูปภาพพร้อม image_url และ file_url; ใช้ /files เพื่อดู PDF ด้วย'
    : name === 'files' ? 'รายการรูปภาพและ PDF พร้อม file_url; มี image_url เฉพาะรูปภาพ'
    : name === 'measures/1' ? 'รายการกิจกรรมพร้อม attachments (รูปและ PDF) และ images (เฉพาะรูป); กรองตามวันที่ดำเนินกิจกรรม'
    : dateDescriptions[name] || (name.startsWith('diseases/') && dataset.date ? 'กรองตามวันที่รับบริการ'
      : name.startsWith('measures/') ? 'กรองตามวันที่สร้างข้อมูลมาตรการ' : 'เรียกดูรายการข้อมูลตามตัวกรองที่ระบุ');
  publicOperations.push({ path: `${base}/${name}`, summary: dataset.title, description, parameters: paged([...Object.keys(dataset.filters), ...(dataset.date ? ['start_date','end_date'] : []), ...(dataset.search ? ['search'] : [])]), dataset: name });
}
for (const type of [1,2,3,4]) publicOperations.push({ path: `${base}/measures/${type}/{id}`, summary: `รายละเอียดมาตรการที่ ${type} ตามรหัสระเบียน`, parameters: [{ name: 'id', in: 'path', required: true, description: `รหัส measure${type}_id ไม่ใช่ activity_id`, schema: { type: 'integer', minimum: 1 } }], dataset: `measures/${type}`, response: 'detail' });
publicOperations.push(
  { path: `${base}/measures/summary`, summary: 'สรุปมาตรการทั้ง 4 แยกจังหวัดและปี', description: 'สรุปผลแต่ละมาตรการแยกจังหวัดและปี โดยแต่ละชุดมีข้อมูลแบ่งหน้าของตนเอง', parameters: paged(['province','district','hospital','year','start_date','end_date']), response: 'measuresSummary' },
  { path: `${base}/diseases/summary`, summary: 'สรุปจำนวนผู้ป่วยแยกจังหวัด กลุ่มโรค และช่วงเวลา', description: 'หากไม่ระบุวันที่ทั้งคู่ ใช้ 7 วันล่าสุดตามเวลาไทย; week แสดงปีและเลขสัปดาห์ตามมาตรฐาน ISO เช่น 202601', parameters: paged(['province','district_name','disease','start_date','end_date','grain']) },
  { path: `${base}/supplies/summary`, summary: 'สรุปยอดคงคลังเวชภัณฑ์รายจังหวัด', parameters: paged(['province','hospital','supply_id']) },
  { path: `${base}/pm25`, summary: 'ข้อมูลการตรวจวัด PM2.5', description: 'ค่าเริ่มต้นย้อนหลัง 7 วันรวมวันสิ้นสุดตามเวลาไทย เรียกได้ครั้งละไม่เกิน 93 วัน หน่วยไมโครกรัมต่อลูกบาศก์เมตร แสดงค่าตรวจวัดที่ไม่ว่างและไม่ติดลบ โดยไม่ตัดค่าผิดปกติ', parameters: paged(['province','district_name','start_date','end_date','source']) },
  { path: `${base}/pm25/summary`, summary: 'ค่าเฉลี่ย ต่ำสุด และสูงสุดของ PM2.5 รายอำเภอต่อวัน', description: 'ค่าเฉลี่ยเลขคณิต ค่าต่ำสุด และค่าสูงสุดรายวันแยกอำเภอ โดยไม่ตัดค่าผิดปกติ', parameters: paged(['province','district_name','start_date','end_date','source']) },
  { path: `${base}/images/{id}`, summary: 'เปิดรูปภาพหรือ PDF ตามรหัสไฟล์แนบ รุ่น 2', description: 'รองรับทั้งรูปภาพและ PDF เช่นเดียวกับ /files/{id} ส่ง Content-Type ตามเนื้อหาไฟล์จริง สูงสุด 10 MiB หากเป็น PDF ให้เปิด URL โดยตรงหรือดาวน์โหลดจากผลตอบกลับของ Swagger แทนการแสดงด้วยแท็ก img', parameters: [{ name: 'id', in: 'path', required: true, description: 'รหัส upload_id จาก files, images หรือ attachments ของมาตรการ 1', schema: { type: 'integer', minimum: 1 } }], response: 'image' },
  { path: `${base}/files/{id}`, summary: 'เปิดไฟล์แนบมาตรการ รูปภาพหรือ PDF', description: 'เปิดไฟล์แนบตามรหัสที่ระบุ รองรับ JPEG, PNG, GIF, WebP, AVIF และ PDF สูงสุด 10 MiB ส่ง Content-Type ตามชนิดไฟล์และชื่อดาวน์โหลดอ้างอิงรหัสไฟล์; PDF เปิดผ่าน URL โดยตรงหรือดาวน์โหลดจาก Swagger', parameters: [{ name: 'id', in: 'path', required: true, description: 'รหัส upload_id จากรายการ files หรือ attachments ของมาตรการ 1', schema: { type: 'integer', minimum: 1 } }], response: 'image' },
);
for (const [kind,title] of Object.entries({ summary: 'จำนวนผู้ตอบและผู้มีอาการจาก PM2.5', symptoms: 'อาการผิดปกติ', chronic: 'โรคประจำตัว', behaviors: 'พฤติกรรมป้องกันตนเอง', services: 'การใช้บริการและรับอุปกรณ์ป้องกัน' })) publicOperations.push({ path: `${base}/proactive/${kind}`, summary: `สรุปการเฝ้าระวังเชิงรุก: ${title}`, description: 'เผยแพร่เฉพาะยอดรวม ไม่คืนแบบสำรวจหรือข้อมูลสุขภาพรายบุคคล', parameters: paged(['province','round','start_date','end_date']) });
const fieldDescriptions = { record_id: 'รหัสระเบียนมาตรการ', activity_id: 'รหัสกิจกรรมหลัก', activity_type: 'หมายเลขมาตรการ', hosp_code: 'รหัสหน่วยบริการ', hospcode: 'รหัสหน่วยบริการ', hospname: 'ชื่อหน่วยบริการ', prov_code: 'รหัสจังหวัด', provcode: 'รหัสจังหวัด', provname: 'ชื่อจังหวัด', dist_code: 'รหัสอำเภอ', distcode: 'รหัสอำเภอ', year: 'ปีตามข้อมูลที่บันทึก', activity_catalog: 'รหัสประเภทกิจกรรม', activity_detail: 'รายละเอียดกิจกรรม', activity_date: 'วันที่ดำเนินกิจกรรม', created_at: 'วันที่สร้างข้อมูล', updated_at: 'วันที่ปรับปรุงข้อมูลล่าสุด', upload_id: 'รหัสรูปภาพ', measure1_id: 'รหัสระเบียนมาตรการที่ 1', file_name: 'ชื่อไฟล์', file_type: 'ชนิดไฟล์', extension: 'นามสกุลไฟล์', file_size: 'ขนาดไฟล์ หน่วยไบต์', image_url: 'URL เต็มสำหรับเปิดรูปภาพได้ทันที', patient_count: 'จำนวนผู้ป่วย', total_count: 'จำนวนการรับบริการ', groupname: 'ชื่อกลุ่มโรค', current_quantity: 'ยอดคงคลังปัจจุบัน', law_enforcement: 'จำนวนการบังคับใช้กฎหมาย' };
Object.assign(fieldDescriptions, require('./publicFieldDescriptions.json'));
fieldDescriptions.file_url = 'URL เต็มสำหรับเปิดไฟล์แนบรูปภาพหรือ PDF ได้ทันที';
fieldDescriptions.image_url = 'URL เต็มสำหรับเปิดรูปภาพได้ทันที';
Object.assign(fieldDescriptions, { period: 'ช่วงเวลาที่รวมข้อมูลตาม grain', record_count: 'จำนวนระเบียนมาตรการ', hospital_count: 'จำนวนหน่วยบริการ', survey_count: 'จำนวนผู้ตอบแบบสำรวจ', pm25_illness_count: 'จำนวนผู้ตอบที่ระบุว่ามีอาการจาก PM2.5', symptom_code: 'รหัสอาการจากแบบสำรวจ', disease_code: 'รหัสโรคประจำตัวจากแบบสำรวจ', behavior_code: 'รหัสพฤติกรรมจากแบบสำรวจ', frequency: 'ความถี่ของพฤติกรรมตามแบบสำรวจ', pm25: 'ค่า PM2.5 หน่วยไมโครกรัมต่อลูกบาศก์เมตร', pm25_mean: 'ค่าเฉลี่ยเลขคณิต PM2.5 จากจุดที่เลือก', pm25_min: 'ค่า PM2.5 ต่ำสุด', pm25_max: 'ค่า PM2.5 สูงสุด', point_count: 'จำนวนจุดข้อมูลที่ใช้คำนวณ', station_id: 'รหัสจุดตรวจวัดหรือพื้นที่', district: 'ชื่ออำเภอที่ปรับรูปแบบแล้ว', used_pollution_clinic: 'จำนวนผู้ตอบที่ใช้คลินิกมลพิษ', knows_dust_free_room: 'จำนวนผู้ตอบที่รู้จักห้องปลอดฝุ่น', used_dust_free_room: 'จำนวนผู้ตอบที่ใช้ห้องปลอดฝุ่น', received_health_screening: 'จำนวนผู้ตอบที่ได้รับการตรวจคัดกรองสุขภาพ', received_cloth_mask: 'จำนวนผู้ตอบที่ได้รับหน้ากากผ้า', received_disposable_mask: 'จำนวนผู้ตอบที่ได้รับหน้ากากอนามัยใช้แล้วทิ้ง', received_n95_mask: 'จำนวนผู้ตอบที่ได้รับหน้ากาก N95' });
function scalarSchema(name) {
  return { description: fieldDescriptions[name] || `ข้อมูล ${name}`, oneOf: [{ type: 'string', nullable: true }, { type: 'number' }] };
}
function summaryRowSchema(path) {
  let names;
  if (path.endsWith('/pm25')) names = ['source','station_id','province','district','date','pm25','latitude','longitude'];
  if (path.endsWith('/pm25/summary')) names = ['province','district','date','point_count','pm25_mean','pm25_min','pm25_max'];
  if (path.endsWith('/diseases/summary')) names = ['period','province','groupname','patient_count'];
  if (path.endsWith('/supplies/summary')) names = ['provcode','supplie_id','suppliename','current_quantity','hospital_count','updated_at'];
  const proactive = {
    summary: ['province_id','survey_round','survey_count','pm25_illness_count'],
    symptoms: ['province_id','symptom_code','survey_count'],
    chronic: ['province_id','disease_code','survey_count'],
    behaviors: ['province_id','behavior_code','frequency','survey_count'],
    services: ['province_id','used_pollution_clinic','knows_dust_free_room','used_dust_free_room','received_health_screening','received_cloth_mask','received_disposable_mask','received_n95_mask'],
  };
  if (path.includes('/proactive/')) names = proactive[path.split('/').pop()];
  return { type: 'object', ...(names ? { properties: Object.fromEntries(names.map(name => [name,scalarSchema(name)])) } : {}) };
}
function attachmentSchema() {
  const properties = Object.fromEntries(['upload_id','measure1_id','file_type','extension','file_size'].map(name => [name,scalarSchema(name)]));
  properties.file_url = { type: 'string', format: 'uri', description: fieldDescriptions.file_url, example: 'http://localhost:3000/api/public/v2/files/1001' };
  properties.image_url = { type: 'string', format: 'uri', description: `${fieldDescriptions.image_url} มีเฉพาะรูปภาพ`, example: 'http://localhost:3000/api/public/v2/images/1001' };
  return { type: 'object', properties };
}
function rowSchema(dataset) {
  const properties = {};
  for (const field of datasets[dataset].fields) {
    const name = field.split(/\s+AS\s+/i).pop().split('.').pop();
    properties[name] = scalarSchema(name);
  }
  if (dataset === 'images' || dataset === 'files') {
    properties.image_url = { type: 'string', format: 'uri', description: `${fieldDescriptions.image_url} มีเฉพาะรายการรูปภาพ ไม่ส่งสำหรับ PDF`, example: 'http://localhost:3000/api/public/v2/images/1001' };
    properties.file_url = { type: 'string', format: 'uri', description: fieldDescriptions.file_url, example: 'http://localhost:3000/api/public/v2/files/1001' };
  }
  if (dataset === 'measures/1' || dataset === 'activities') {
    properties.images = { type: 'array', description: 'รูปภาพประกอบกิจกรรม หากไม่มีจะเป็นรายการว่าง', items: attachmentSchema() };
    properties.attachments = { type: 'array', description: 'ไฟล์แนบของกิจกรรม ทั้งรูปภาพและ PDF หากไม่มีจะเป็นรายการว่าง', items: attachmentSchema() };
  }
  return { type: 'object', properties };
}
const errorSchema = { type: 'object', properties: { success: { type: 'boolean', example: false }, message: { type: 'string', description: 'คำอธิบายข้อผิดพลาดภาษาไทย' } } };
function publicPaths() {
  return Object.fromEntries(publicOperations.map(operation => {
    const schema = { type: 'object', properties: { success: { type: 'boolean', example: true }, data: { type: 'array', items: operation.dataset ? rowSchema(operation.dataset) : summaryRowSchema(operation.path) }, pagination: { $ref: '#/components/schemas/PublicPagination' }, date_range: { type: 'object', description: 'ช่วงวันที่ที่ใช้จริง ส่งเมื่อมีตัวกรองวันที่', properties: { start_date: { type: 'string', format: 'date', nullable: true }, end_date: { type: 'string', format: 'date', nullable: true } } } } };
    if (operation.response === 'detail') { schema.properties.data = rowSchema(operation.dataset); delete schema.properties.pagination; }
    if (operation.response === 'catalog') delete schema.properties.pagination;
    if (operation.response === 'measuresSummary') { schema.properties.data = { type: 'object', description: 'ข้อมูล measure1 ถึง measure4 แต่ละชุดประกอบด้วย data และ pagination' }; delete schema.properties.pagination; }
    const responses = { 200: { description: 'เรียกข้อมูลสำเร็จ', content: { 'application/json': { schema } } } };
    if (operation.response === 'image') responses[200] = { description: 'ไฟล์แนบส่งตามชนิดจริง รูปภาพแสดงตัวอย่างใน Swagger ส่วน PDF ใช้ลิงก์ดาวน์โหลดหรือเปิด Request URL โดยตรง', headers: { 'Content-Disposition': { description: 'เปิดในเบราว์เซอร์พร้อมชื่อดาวน์โหลดอ้างอิงรหัสไฟล์', schema: { type: 'string' } } }, content: Object.fromEntries(['image/jpeg','image/png','image/webp','image/gif','image/avif','application/pdf'].map(mime => [mime, { schema: { type: 'string', format: 'binary' } }])) };
    for (const [status,description] of Object.entries({ 400: 'พารามิเตอร์ไม่ถูกต้อง หรือส่งพารามิเตอร์ที่ไม่รองรับ', 404: 'ไม่พบรายการหรือไฟล์ที่ระบุ', 413: 'ไฟล์รูปภาพมีขนาดเกินกำหนด', 415: 'ไม่รองรับชนิดไฟล์รูปภาพ', 429: 'เรียกใช้งานเกินโควตา กรุณารอตาม RateLimit-Reset', 500: 'เกิดข้อผิดพลาดภายในระบบ', 502: 'ไม่สามารถให้บริการไฟล์แนบได้ในขณะนี้', 503: 'ระบบไม่พร้อมให้บริการ กรุณาลองใหม่ภายหลัง' })) responses[status] = { description, ...(status === '429' ? { content: { 'text/plain': { schema: { type: 'string' } } } } : { content: { 'application/json': { schema: errorSchema } } }) };
    const dataset = operation.dataset && datasets[operation.dataset];
    const defaultDescription = dataset?.defaultDays && operation.response !== 'detail' ? ` หากไม่ระบุวันที่ทั้งคู่ ใช้ ${dataset.defaultDays} วันล่าสุดตามเวลาไทย และแสดงช่วงที่ใช้ใน date_range` : '';
    return [operation.path, { get: { tags: [/\/(images|files)(\/|$)/.test(operation.path) ? 'รูปภาพและไฟล์แนบมาตรการ' : 'ข้อมูลสาธารณะ เวอร์ชั่น  2'], operationId: `public_${operation.path.slice(base.length+1).replace(/[^a-z0-9]+/gi,'_')}`, summary: operation.summary, description: (operation.description || 'ไม่ต้องใช้บัญชีผู้ใช้ โทเคน หรือ API key; พารามิเตอร์ที่ไม่ระบุจะไม่ใช้กรองข้อมูล') + defaultDescription, security: [], parameters: operation.parameters, responses } }];
  }));
}
module.exports = { publicOperations, publicPaths, parameterInfo };
