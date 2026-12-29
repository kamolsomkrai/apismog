// Documentation fixtures only. No requests, credentials, or database queries.
const { publicOperations, publicPaths } = require('../../config/publicOpenapi');
const { datasets, riskFields, serviceFields } = require('../../config/publicDatasets');
const labels = require('../../config/publicFieldDescriptions.json');
const base = '/api/public/v2';
const pagination = { total: 1, current_page: 1, per_page: 2, last_page: 1 };
const day = '2026-12-01';
const timestamp = `${day}T02:00:00.000Z`;
const values = {
  id: 1, record_id: 2001, activity_id: 3001, activityId: 3001, activity_type: 1,
  upload_id: 1001, measure1_id: 2001, measure4_id: 2004, period_id: 4001,
  hospcode: '99999', hosp_code: '99999', hoscode: '99999', hospital_id: '99999',
  hospname: 'หน่วยบริการตัวอย่าง', hosname: 'หน่วยบริการตัวอย่าง', hospital: 'หน่วยบริการตัวอย่าง', hospital_name: 'หน่วยบริการตัวอย่าง',
  provcode: '50', prov_code: '50', province_id: '50', pv_code: '50',
  provname: 'เชียงใหม่', province: 'เชียงใหม่', province_name: 'เชียงใหม่', province_TH: 'เชียงใหม่',
  distcode: '5001', dist_code: '5001', ap_code: '5001', district: 'เมืองเชียงใหม่', amphur: 'เมืองเชียงใหม่', amphur_TH: 'เมืองเชียงใหม่', dist_name_th: 'เมืองเชียงใหม่', dist_name_TH: 'เมืองเชียงใหม่',
  subdistcode: '500101', tambon_TH: 'ตำบลตัวอย่าง', year: 2569, yr: 2026, month: 12, mm: 12,
  service_date: day, activity_date: day, date_serv: day, survey_date: day, date: day, th_date: day,
  created_at: timestamp, updated_at: timestamp, last_updated: timestamp, send_date_time: timestamp,
  start_date: day, end_date: '2026-12-07', open_pheoc_date: day, close_pheoc_date: null, open_dont_burn_date: day, close_dont_burn_date: null,
  file_type: 'image/jpeg', extension: 'jpg', file_size: 1024,
  image_url: `http://localhost:3000${base}/images/1001`, file_url: `http://localhost:3000${base}/files/1001`,
  activity_catalog: 1, activityType: 1, activityYear: 2026, activityCount: 1,
  activity_detail: 'จัดกิจกรรมให้ความรู้เรื่องการป้องกันฝุ่น PM2.5', description: 'ประชาสัมพันธ์และเตรียมความพร้อม', des: 'ประชาสัมพันธ์และเตรียมความพร้อม',
  groupname: 'โรคระบบทางเดินหายใจ', group_code: 'respiratory', group_name: 'respiratory', group_name_th: 'โรคระบบทางเดินหายใจ', disease_group: 'respiratory', disease_name: 'โรคระบบทางเดินหายใจ',
  sex: '1', age_group: '60 ปีขึ้นไป', diagcode: 'J449', diagtype: 1, chronic_type: 'COPD',
  supplie_id: 1, supply_id: 1, suppliename: 'หน้ากาก N95 ตัวอย่าง', supplietype: 'อุปกรณ์ป้องกัน', suppliecatalog: 'หน้ากาก',
  quantity_stock: 100, quantity_add: 20, quantity_minus: 10, quantity_total: 110, current_quantity: 110,
  population: 100000, population_count: 100000, rate_per_100k: 10, total_cases: 10,
  latitude: 18.79, longitude: 98.98, hotspotid: 'HOTSPOT-DEMO-001', bright_ti4: 320, confidence: 'nominal',
  lu_hp_name: 'พื้นที่ตัวอย่าง', lu_name: 'พื้นที่เกษตร', th_time: '09:30:00',
  pm25: 25.5, pm25_value: 25.5, pm25_mean: 25.5, pm25_min: 20, pm25_max: 31, point_count: 2,
  station_id: 'STATION-DEMO-01', source: 'air4thai', color: 'green', event_valid: 'normal',
  category: 1, measure_type: 1, diagnosis: 'J449', disease: 'โรคระบบทางเดินหายใจ', search: 'กิจกรรม',
  display_order: 1, bed: 10, respiratory: 10, dermatitis: 2, cardiovascular: 3, conjunctivitis: 1,
  hostype: '03', address: 'เลขที่ 1', road: 'ถนนตัวอย่าง', mu: '1', postcode: '50000', level_service: 'ระดับบริการตัวอย่าง',
  method: 1, rec: 10, survey_round: 1, round: '1', location: 'สถานที่ตัวอย่าง', status: 'active',
  period_type: 1, period: day, record_count: 1, hospital_count: 1, patient_count: 10, total_count: 10,
  survey_count: 10, pm25_illness_count: 2, symptom_code: 'SYMPTOM_DEMO', disease_code: 'DISEASE_DEMO', behavior_code: 'BEHAVIOR_DEMO', frequency: 'เป็นประจำ',
};
const fieldLabels = {
  ...labels,
  record_id: 'รหัสระเบียนมาตรการ', activity_id: 'รหัสกิจกรรมหลัก', activity_type: 'หมายเลขมาตรการ', hospcode: 'รหัสหน่วยบริการ', hosp_code: 'รหัสหน่วยบริการ', hospname: 'ชื่อหน่วยบริการ',
  prov_code: 'รหัสจังหวัด', provcode: 'รหัสจังหวัด', provname: 'ชื่อจังหวัด', dist_code: 'รหัสอำเภอ', distcode: 'รหัสอำเภอ', year: 'ปีของข้อมูล',
  activity_catalog: 'รหัสประเภทกิจกรรม', activity_detail: 'รายละเอียดกิจกรรม', activity_date: 'วันที่ดำเนินกิจกรรม', upload_id: 'รหัสไฟล์แนบ', measure1_id: 'รหัสระเบียนมาตรการ 1',
  file_type: 'ชนิดไฟล์ MIME', extension: 'นามสกุลไฟล์', file_size: 'ขนาดไฟล์ หน่วยไบต์',
  activityId: 'รหัสกิจกรรมหลัก', activityType: 'หมายเลขมาตรการ', activityYear: 'ปีที่สร้างข้อมูล', activityCount: 'จำนวนกิจกรรม',
  activityCatalog: 'รหัสประเภทกิจกรรม', activityDetail: 'รายละเอียดกิจกรรม', activityDate: 'วันที่ดำเนินกิจกรรม',
  hospital_id: 'รหัสหน่วยบริการที่บันทึก', supply_id: 'รหัสเวชภัณฑ์',
  quantity_stock: 'ยอดคงคลังเริ่มต้น', quantity_add: 'จำนวนรับเข้า', quantity_minus: 'จำนวนจ่ายออก', quantity_total: 'ยอดคงเหลือ',
  filePath: 'เส้นทางอ้างอิงไฟล์ที่จัดเตรียมไว้', fileName: 'ชื่อไฟล์', fileType: 'ชนิดไฟล์ MIME', fileSize: 'ขนาดไฟล์ หน่วยไบต์',
  username: 'ชื่อผู้ใช้ตัวอย่าง', password: 'รหัสผ่านตัวอย่าง', userId: 'รหัสผู้ใช้', token: 'ค่าที่ส่งกลับในฟิลด์ token', ssj_ok: 'ค่า ssj_ok ของข้อมูลผู้ใช้',
  pid: 'รหัสบุคคล', birth: 'วันเกิด ค.ศ.', hn: 'เลขระเบียนผู้รับบริการตัวอย่าง', seq: 'ลำดับการรับบริการ',
  addrcode: 'รหัสที่อยู่', clinic: 'รหัสคลินิก', provider: 'รหัสผู้ให้บริการ', d_update: 'วันเวลาปรับปรุงข้อมูล', cid: 'รหัสอ้างอิงบุคคลตัวอย่าง',
  appoint: 'การนัดหมาย Y หรือ N', admit: 'การรับไว้รักษา Y หรือ N', er: 'บริการฉุกเฉิน Y หรือ N',
  data: 'ข้อมูลที่ส่งหรือรายการที่ตอบกลับ', success: 'ผลการทำรายการ', message: 'ข้อความตอบกลับ', error: 'ข้อความข้อผิดพลาด',
  records_imported: 'จำนวนระเบียนที่นำเข้า', request_id: 'รหัสอ้างอิงคำขอ', guid: 'รหัสอ้างอิงรายการ',
  file_url: 'URL เต็มสำหรับเปิดไฟล์แนบรูปภาพหรือ PDF', image_url: 'URL เต็มสำหรับเปิดรูปภาพ', images: 'รายการรูปภาพ', attachments: 'รายการรูปภาพและ PDF',
  total: 'จำนวนรายการทั้งหมด', page: 'หน้าปัจจุบัน', current_page: 'หน้าปัจจุบัน', limit: 'จำนวนต่อหน้า', per_page: 'จำนวนต่อหน้า', last_page: 'หน้าสุดท้าย', pagination: 'ข้อมูลแบ่งหน้า',
  start_date: 'วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว', end_date: 'วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว',
  record_count: 'จำนวนระเบียนมาตรการ', point_count: 'จำนวนจุดตรวจวัด', hospital_count: 'จำนวนหน่วยบริการ',
  station_id: 'รหัสจุดตรวจวัดหรือพื้นที่', district: 'ชื่ออำเภอ', period: 'ช่วงเวลาที่รวมข้อมูล',
  pm25: 'ค่า PM2.5 หน่วย µg/m³', pm25_mean: 'ค่าเฉลี่ย PM2.5', pm25_min: 'ค่า PM2.5 ต่ำสุด', pm25_max: 'ค่า PM2.5 สูงสุด',
  survey_count: 'จำนวนผู้ตอบ', pm25_illness_count: 'จำนวนผู้ตอบที่มีอาการจาก PM2.5', symptom_code: 'รหัสอาการ', disease_code: 'รหัสโรค', behavior_code: 'รหัสพฤติกรรม', frequency: 'ความถี่',
  province_id: 'รหัสจังหวัด', report_date: 'วันที่รายงาน', report_data: 'กิจกรรมจำแนกประเภท', detail: 'รายละเอียดกิจกรรม',
  eoc_status: 'สถานะศูนย์ PHEOC', vulnerable_groups_target: 'เป้าหมายกลุ่มเปราะบางรวม', vulnerable_groups_cared: 'จำนวนกลุ่มเปราะบางได้รับการดูแล', clean_room_usage: 'จำนวนผู้ใช้ห้องปลอดฝุ่น',
  target_small_child: 'เป้าหมายเด็กเล็ก', care_small_child: 'เด็กเล็กที่ได้รับการดูแล', target_pregnant: 'เป้าหมายหญิงตั้งครรภ์', care_pregnant: 'หญิงตั้งครรภ์ที่ได้รับการดูแล', target_elderly: 'เป้าหมายผู้สูงอายุ', care_elderly: 'ผู้สูงอายุที่ได้รับการดูแล', clean_room_users: 'จำนวนผู้ใช้ห้องปลอดฝุ่น',
};
const camel = name => name.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());
function sample(name) {
  if (Object.hasOwn(values,name)) return values[name];
  if (/date$|Date$/.test(name)) return day;
  if (/(_at|DateTime)$/.test(name)) return timestamp;
  if (/(_total|_count|_service|_take_care|^risk_|^care_|^target_|^received_|^used_|^knows_|^n95_|^surgical_|health|doctor|ambulance|law_enforcement)/i.test(name)) return 1;
  return 'ข้อมูลตัวอย่าง';
}
function describe(name) {
  return fieldLabels[name] || fieldLabels[name.replace(/[A-Z]/g,c => `_${c.toLowerCase()}`)] || `ข้อมูล ${name}`;
}
function row(names) { return Object.fromEntries(names.map(name => [name,sample(name)])); }
function schemaSample(schema, name = '') {
  if (schema.example !== undefined) return schema.example;
  if (schema.properties) return Object.fromEntries(Object.entries(schema.properties).map(([key,child]) => [key,schemaSample(child,key)]));
  if (schema.type === 'array') return [schemaSample(schema.items || {},name)];
  return sample(name);
}
function parameter(name, location = 'body', required = false, example = sample(name), description = describe(name), type) {
  return { name, in: location, required, example, description, type: type || (example === null ? 'string | null' : Array.isArray(example) ? 'array' : typeof example === 'object' ? 'object' : typeof example === 'number' ? 'number' : 'string') };
}
const response = (body, status = 200, description = 'ตัวอย่างข้อมูลตอบกลับ') => ({ status, body, contentType: 'application/json', description });
const errorResponse = (message = 'Internal server error.', key = 'message', status = 500) => response({ [key]: message },status,'ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ');
function make(method,path,title,body,received,options = {}) {
  return { method, path, title, group: options.group || 'routes ดั้งเดิม', parameters: options.parameters || [], requestBody: body, responses: [response(received,options.status || 200),...(options.errors || [errorResponse()])], ...options };
}
function v2Contracts() {
  const paths = publicPaths();
  return publicOperations.map(operation => {
    const spec = paths[operation.path].get;
    const parameters = operation.parameters.map(p => ({ name:p.name,in:p.in,required:!!p.required,description:p.description,type:p.schema.type,example:p.schema.example ?? (p.schema.enum ? p.schema.enum[0] : p.name === 'limit' ? 2 : p.schema.default ?? sample(p.name)), default:p.schema.default, enum:p.schema.enum, format:p.schema.format }));
    for (const parameter of parameters) if (parameter.in === 'query' && parameter.name === 'hospital') parameter.example = '99999';
    const queryExample = {};
    for (const p of parameters.filter(p => p.in === 'query')) {
      if (['page','limit','province','start_date','end_date','source','grain','round','extension'].includes(p.name)) queryExample[p.name] = p.name === 'province' ? '50' : p.name === 'extension' ? 'pdf' : p.name === 'source' ? 'air4thai,dustboy' : p.name === 'end_date' ? '2026-12-07' : p.example;
      if (p.name === 'year') queryExample.year = operation.path.includes('/measures/') || operation.dataset === 'activities' || ['images','files'].includes(operation.dataset) ? 2569 : 2026;
    }
    if (operation.response === 'detail') parameters.find(p => p.name === 'id').example = 2001;
    else if (operation.response === 'image') parameters.find(p => p.name === 'id').example = 1001;
    let received = schemaSample(spec.responses[200].content['application/json']?.schema || {});
    if (operation.response === 'catalog') received = { success:true, data:[{ method:'GET',path:`${base}/provinces`,description:'รายชื่อจังหวัดเขตสุขภาพที่ 1',parameters:[{name:'page',in:'query',required:false,description:'หมายเลขหน้า'}],fields:['provcode','provname'] }] };
    else if (operation.response === 'measuresSummary') received = { success:true,data:Object.fromEntries([1,2,3,4].map(type => [`measure${type}`,{ data:[{prov_code:'50',provname:'เชียงใหม่',year:2569,record_count:1,...row(type === 2 ? riskFields : type === 3 ? serviceFields : type === 4 ? ['law_enforcement'] : [])}],pagination:{...pagination} }])) };
    else if (operation.response !== 'image') {
      if (received.pagination) received.pagination = {...pagination};
      delete received.date_range;
      if (queryExample.start_date || queryExample.end_date) received.date_range = { start_date:queryExample.start_date || null,end_date:queryExample.end_date || null };
      if (operation.path.endsWith('/diseases/summary')) received.grain = queryExample.grain || 'day';
      if (operation.path.endsWith('/pm25') || operation.path.endsWith('/pm25/summary')) {
        received.start_date = queryExample.start_date; received.end_date = queryExample.end_date; received.sources = ['air4thai','dustboy'];
        if (operation.path.endsWith('/summary')) received.calculation = 'ค่าเฉลี่ยเลขคณิตจากจุดตรวจวัดที่เลือก ไม่ตัดค่าผิดปกติ';
      }
      const rows = Array.isArray(received.data) ? received.data : received.data ? [received.data] : [];
      for (const item of rows) {
        if (/^measures\/[1-4]$/.test(operation.dataset || '')) item.activity_type = Number(operation.dataset.split('/')[1]);
        if (operation.dataset && ['population','diseases/kpi','diseases/monthly'].includes(operation.dataset)) item.year = 2026;
        if (operation.dataset === 'population') item.source = 'ชุดข้อมูลประชากรตัวอย่าง';
        if (operation.dataset === 'files') { item.extension='pdf';item.file_type='application/pdf';delete item.image_url; }
        if (operation.dataset === 'measures/1' || operation.dataset === 'activities') {
          const image = row(['upload_id','measure1_id','file_type','extension','file_size','image_url','file_url']);
          const pdf = {...image,upload_id:1002,file_type:'application/pdf',extension:'pdf',file_url:`http://localhost:3000${base}/files/1002`};
          delete pdf.image_url;
          item.images = [image]; item.attachments = [image,pdf];
        }
      }
    }
    const result = make('GET',operation.path,operation.summary,undefined,received,{ group:'API v2',parameters,queryExample,errors:[response({success:false,message:'พารามิเตอร์ไม่ถูกต้อง'},400,'ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ')] });
    if (operation.response === 'image') result.responses = [
      { status:200, contentType:'image/jpeg', binary:true, headers:{'Content-Disposition':"inline; filename*=UTF-8''file-1001.jpg"}, description:'ตัวอย่างไฟล์รูปภาพ JPEG' },
      { status:200, contentType:'application/pdf', binary:true, headers:{'Content-Disposition':"inline; filename*=UTF-8''file-1002.pdf",'Content-Description':'File Transfer'}, description:'ตัวอย่างไฟล์ PDF' },
      response({success:false,message:'ไม่พบไฟล์แนบมาตรการ'},404,'ตัวอย่างข้อมูลตอบกลับเมื่อไม่พบไฟล์'),
    ];
    result.responseSchema = spec.responses[200].content['application/json']?.schema;
    if (result.responseSchema) {
      result.responseSchema = JSON.parse(JSON.stringify(result.responseSchema));
      if (!received.date_range) delete result.responseSchema.properties.date_range;
    }
    return result;
  });
}
const records = {
  supply: { id:1,hospcode:'99999',provcode:'50',supplie_id:1,quantity_stock:100,quantity_add:20,quantity_minus:10,quantity_total:110,created_at:timestamp,updated_at:timestamp },
  import: { hospcode:'99999',pid:'TEST-P001',birth:'1990-01-01',sex:'1',addrcode:'500101',hn:'TEST-HN001',seq:'TEST-SEQ001',date_serv:day,diagtype:1,diagcode:'J449',clinic:'01',provider:'TEST-PROVIDER',d_update:timestamp,cid:'0'.repeat(64),appoint:'N',admit:'N',er:'N' },
};
function legacyContracts() {
  const entries = [];
  const add = (...args) => entries.push(make(...args));
  const bodyParams = (body,required = Object.keys(body)) => Object.entries(body).map(([name,value]) => parameter(name,'body',required.includes(name),value));
  const loginBody = { username:'demo_user_test',password:'CHANGE_ME_FOR_TEST_ONLY' };
  add('POST','/api/auth/register','ส่งข้อมูลลงทะเบียนผู้ใช้',{...loginBody,hospcode:'99999',hospname:'หน่วยบริการตัวอย่าง'},{message:'User registered successfully.',userId:1},{status:201,parameters:bodyParams({...loginBody,hospcode:'99999',hospname:'หน่วยบริการตัวอย่าง'}),errors:[response({message:'Username already exists.'},409)]});
  add('POST','/api/auth/login','ส่งชื่อผู้ใช้และรหัสผ่าน',loginBody,{message:'Login successful.',token:'<TOKEN_RESPONSE>'},{parameters:bodyParams(loginBody),errors:[response({message:'Username และ password จำเป็นต้องมี.'},400)]});
  add('POST','/api/auth/gettoken','รับข้อมูล token ในผลตอบกลับ',loginBody,{token:'<TOKEN_RESPONSE>'},{parameters:bodyParams(loginBody),errors:[response({message:'Username และ password จำเป็นต้องมี.'},400)]});
  add('POST','/api/auth/logout','ส่งคำขอออกจากระบบ',undefined,{message:'Logout successful.'});
  add('GET','/api/auth/user','รับข้อมูลผู้ใช้',undefined,{id:1,hospcode:'99999',hospname:'หน่วยบริการตัวอย่าง',provcode:'50',distcode:'5001',ssj_ok:0});
  add('GET','/api/supplies','อ่านรายการเวชภัณฑ์',undefined,{page:1,limit:2,total:1,data:[records.supply]},{parameters:[parameter('page','query',false,1,'หมายเลขหน้า ค่าเริ่มต้น 1','integer'),parameter('limit','query',false,2,'จำนวนต่อหน้า ค่าเริ่มต้น 10','integer'),parameter('search','query',false,'หน้ากาก','ข้อความค้นหา')],queryExample:{page:1,limit:2}});
  add('GET','/api/supplies/{id}','อ่านเวชภัณฑ์ตามรหัส',undefined,records.supply,{parameters:[parameter('id','path',true,1,'รหัสรายการเวชภัณฑ์','integer')],errors:[response({message:'Supply not found.'},404)]});
  const supplyBody = { hospital_id:'99999',supply_id:1,quantity_stock:100,quantity_add:20,quantity_minus:10,quantity_total:110 };
  add('POST','/api/supplies','ส่งข้อมูลเวชภัณฑ์รายการใหม่',supplyBody,records.supply,{status:201,parameters:bodyParams(supplyBody)});
  add('GET','/api/supplies/supplyhos','อ่านข้อมูลเวชภัณฑ์ตามหน่วยบริการ',undefined,{message:'Supply not found.'},{status:404,errors:[errorResponse()]});
  const quantities = row(['quantity_stock','quantity_add','quantity_minus','quantity_total']);
  add('PUT','/api/supplies/{id}','ส่งข้อมูลปรับปรุงยอดเวชภัณฑ์',quantities,{message:'Internal server error.'},{status:500,parameters:[parameter('id','path',true,1,'รหัสรายการเวชภัณฑ์','integer'),...bodyParams(quantities)],errors:[response({message:'Supply not found.'},404)]});
  add('DELETE','/api/supplies/{id}','ส่งคำขอลบรายการเวชภัณฑ์',undefined,{message:'Internal server error.'},{status:500,parameters:[parameter('id','path',true,1,'รหัสรายการเวชภัณฑ์','integer')],errors:[response({message:'Supply not found.'},404)]});
  const supplyJoined = {...row(['id','provcode','provname','hospcode','hospname','supplie_id','suppliename','quantity_stock','supplietype','suppliecatalog','updated_at'])};
  add('GET','/api/frontend/supplielist','อ่านบัญชีเวชภัณฑ์',undefined,[row(['supplie_id','suppliename','supplietype','suppliecatalog'])],{parameters:[parameter('search','query',false,'หน้ากาก','ข้อความค้นหา')]});
  add('GET','/api/frontend/summary','อ่านข้อมูลสรุปคงคลังล่าสุด',undefined,[supplyJoined]);
  add('POST','/api/frontend/hospitallist','อ่านรายการหน่วยบริการ',{},[{hospcode:'99999',hospname:'หน่วยบริการตัวอย่าง'}]);
  const supplyData = { hospcode:'99999',supply_id:1 };
  add('POST','/api/frontend/supplydata','รับยอดคงคลังของหน่วยบริการและเวชภัณฑ์',supplyData,{quantity_stock:100},{parameters:bodyParams(supplyData),errors:[response({message:'ไม่พบข้อมูล'},404)]});
  add('GET','/api/frontend/supplyhos','อ่านยอดเวชภัณฑ์จำแนกหน่วยบริการ',undefined,[supplyJoined],{errors:[response({message:'ไม่พบข้อมูล'},404)]});
  add('GET','/api/activities','อ่านประเภทกิจกรรม',undefined,[{id:1,des:'ประชาสัมพันธ์และเตรียมความพร้อม'}],{errors:[errorResponse('Internal Server Error','error')]});
  add('POST','/api/activities','ส่งข้อมูลสร้างกิจกรรม',{activityType:1,year:2569},{message:'Activity created successfully',id:3001},{status:201,parameters:bodyParams({activityType:1,year:2569}),errors:[response({error:'Missing required fields or invalid data'},400)]});
  add('GET','/api/measure1','อ่านจำนวนกิจกรรมมาตรการ 1',undefined,[{provcode:'50',provname:'เชียงใหม่',activityType:1,description:'ประชาสัมพันธ์และเตรียมความพร้อม',activityYear:2026,activityCount:1}],{errors:[errorResponse('Internal Server Error','error')]});
  const files = [{filePath:'uploads/activity-example.jpg',fileName:'activity-example.jpg',fileType:'image/jpeg',extension:'jpg',fileSize:1024,year:2569}];
  const measure1Body = {activityId:3001,activityCatalog:1,activityDetail:values.activity_detail,activityDate:day,year:2569,files};
  add('PUT','/api/measure1','ส่งข้อมูลกิจกรรมมาตรการ 1 พร้อมรายการอ้างอิงไฟล์',measure1Body,{message:'Measure1 data updated successfully'},{parameters:[...bodyParams(measure1Body,['activityId']),...bodyParams(files[0],[]).map(p=>({...p,name:`files[].${p.name}`}))],errors:[response({error:'Missing activity_id'},400),errorResponse('Internal Server Error','error')]});
  for (const type of [2,3]) {
    const fields = (type === 2 ? riskFields : serviceFields).map(camel);
    const counts = Object.fromEntries(fields.map(field => [field,1]));
    const aggregateRow = {province:'เชียงใหม่',...(type === 2 ? {hospital:'หน่วยบริการตัวอย่าง'} : {}),...counts,...(type === 3 ? {year:2569} : {})};
    add('GET',`/api/measure${type}`,`อ่านข้อมูลสรุปมาตรการ ${type}`,undefined,[aggregateRow],{errors:[errorResponse('Internal Server Error','error')]});
    const body = {activityId:3001,...counts,year:2569};
    add('PUT',`/api/measure${type}`,`ส่งข้อมูลบันทึกหรือปรับปรุงมาตรการ ${type}`,body,{message:`Measure${type} data upserted successfully`,id:2001},{parameters:bodyParams(body),errors:[response({error:'Missing required fields'},400),errorResponse('Internal Server Error','error')]});
    add('POST',`/api/measure${type}/show`,`รับรายละเอียดมาตรการ ${type}`,{},[{activityId:3001,...counts}],{errors:[errorResponse('Internal Server Error','error')]});
  }
  const measure4Body = {activityId:3001,openPheocDate:day,closePheocDate:null,openDontBurnDate:day,closeDontBurnDate:null,lawEnforcement:1,year:2569};
  add('GET','/api/measure4','อ่านข้อมูลสรุปมาตรการ 4',undefined,[{province:'เชียงใหม่',activity_id:3001,...Object.fromEntries(Object.entries(measure4Body).filter(([key])=>key!=='activityId'))}],{errors:[errorResponse('Internal Server Error','error')]});
  for (const method of ['PUT','POST']) add(method,'/api/measure4',`ส่งข้อมูล${method === 'POST' ? 'สร้าง' : 'ปรับปรุง'}มาตรการ 4`,measure4Body,{message:`Measure4 data ${method === 'POST' ? 'created' : 'upserted'} successfully`,id:2004},{status:method === 'POST' ? 201 : 200,parameters:bodyParams(measure4Body,['activityId','openPheocDate','lawEnforcement','year']),errors:[response({error:'Missing required fields'},400),errorResponse('Internal Server Error','error')]});
  add('POST','/api/measure4/show','รับรายละเอียดมาตรการ 4',{},[{activityId:3001,openPheocDate:day,closePheocDate:null,openDontBurnDate:day,closeDontBurnDate:null,lawEnforcement:1}],{errors:[errorResponse('Internal Server Error','error')]});
  const dateBody = {start_date:day,end_date:'2026-12-07'};
  const dateParameters = bodyParams(dateBody);
  const patient = {guid:'DEMO-GUID-001',accident_date:day,accident_time:'09:00:00',hospital_name:'หน่วยบริการตัวอย่าง',hn:'TEST-HN001',patient_name:'ผู้รับบริการสมมติ',patient_sex:'1',patient_age:36,death_date:day};
  add('POST','/api/pher/getpatientinjurydead','รับรายการอุบัติเหตุที่มีข้อมูลเสียชีวิต',dateBody,[patient],{parameters:dateParameters});
  add('PUT','/api/pher/deletepatientinjurydead','ส่งรหัสรายการเพื่อปรับสถานะข้อมูล',{guid:'DEMO-GUID-001'},{message:'ลบข้อมูลสำเร็จ'},{parameters:bodyParams({guid:'DEMO-GUID-001'})});
  const injury = {accident_date:day,injury_case:10,dead_case:1,prev_injury_case:8,prev_dead_case:1,injury_pct_diff:25,dead_pct_diff:0,cumulative_injury_2025:10,cumulative_dead_2025:1,cumulative_injury_2024:8,cumulative_dead_2024:1};
  const pher = {
    getinjuryrti:['รับสถิติอุบัติเหตุรายจังหวัด',[{...injury,hospital_province:'เชียงใหม่'}]],
    getinjurytotal:['รับสถิติอุบัติเหตุรวม',[injury]],
    getriskvehicle:['รับสรุปประเภทยานพาหนะ',[{vehicle_type:'รถจักรยานยนต์',vehicle_count:10,percentage:50}]],
    riskrti:['รับสรุปปัจจัยเสี่ยงอุบัติเหตุ',[{no_helmet_count:2,helmet_count:8,no_helmet_percentage:20,no_belt_count:1,belt_count:9,no_belt_percentage:10,alcohol_use_count:1,alcohol_use_percentage:10,drug_use_count:0,drug_use_percentage:0,phone_use_count:0,phone_use_percentage:0,total_cases:10}]],
    riskroad:['รับสรุปประเภทถนน',[{accident_location_detail:'ถนนหรือทางหลวง',count_accident:10,percentage:50}]],
  };
  for (const [path,[title,received]] of Object.entries(pher)) add('POST',`/api/pher/${path}`,title,dateBody,received,{parameters:dateParameters});
  const oldPublicBody = {...dateBody,province:'เชียงใหม่',search:'ทางเดินหายใจ'};
  add('POST','/api/public/diseasebyhospital','รับจำนวนผู้ป่วยแยกโรงพยาบาลแบบดั้งเดิม',oldPublicBody,[row(['disease_name','service_date','province','hospital_name','patient_count'])],{parameters:bodyParams(oldPublicBody,[]),errors:[response({errors:[{type:'field',value:'invalid-date',msg:'Invalid value',path:'start_date',location:'body'}]},400)]});
  const pmBody = {...dateBody,province:'เชียงใหม่'};
  add('POST','/api/public/pm25','รับ PM2.5 รายอำเภอแบบดั้งเดิม',pmBody,[{...row(['province','amphur','event_valid','pm25_max','color','distcode']),collect_date:day}],{parameters:[...bodyParams(pmBody,[]),parameter('search','body',false,'normal','ค่าค้นหาตาม event_valid')],errors:[response({errors:[{type:'field',msg:'Invalid value',path:'start_date',location:'body'}]},400)]});
  add('GET','/api/public/activitylist','รับรายการกิจกรรมพร้อมข้อมูลไฟล์แนบแบบดั้งเดิม',undefined,[{activity_id:3001,activity_catalog:1,catalogname:'ประชาสัมพันธ์',activity_detail:values.activity_detail,hosp_code:'99999',hospname:'หน่วยบริการตัวอย่าง',prov_code:'50',provname:'เชียงใหม่',dist_code:'5001',updated_at:timestamp,uploads:[{upload_id:1001,measure1_id:2001,file_type:'image/jpeg',extension:'jpg',file_size:1024,file_url:'http://localhost:3000/api/public/v2/files/1001',image_url:'http://localhost:3000/api/public/v2/images/1001'}]}]);
  add('GET','/api/public/cluster','รับสรุปกลุ่มก้อนผู้ป่วยแบบดั้งเดิม',undefined,[row(['yr','mm','hospcode','hosname','province','amphur','groupname','diagtype','patient_count'])]);
  const exportBody = {...dateBody,provinces:['50','51'],page:1,limit:2};
  const exportParams = bodyParams(exportBody,[]).map(p=>({...p,description:p.name === 'provinces' ? 'รหัสจังหวัดเดียว หลายรหัส หรือข้อความคั่นจุลภาค' : p.description}));
  exportParams.push(parameter('PROVINCES','body',false,['50','51'],'ชื่อพิมพ์ใหญ่ของตัวกรองจังหวัด ใช้รูปแบบเดียวกับ provinces','string | number | array'));
  const exports = {
    pm25:['รับสรุปฝุ่นรายวันระดับจังหวัด',{province_id:50,date:day,pm25_value:25.5}],
    preparation:['รับสรุปการเตรียมความพร้อมรายจังหวัด',{province_id:50,report_date:day,report_data:{'1':[{status:'done',detail:'จัดกิจกรรมให้ความรู้'}]}}],
    emergency:['รับสรุปสถานการณ์ฉุกเฉินรายจังหวัด',{province_id:'50',report_date:day,eoc_status:'opened',vulnerable_groups_target:100,vulnerable_groups_cared:80,clean_room_usage:20}],
    health:['รับสรุปการดูแลกลุ่มเปราะบางรายจังหวัด',{province_id:'50',report_date:day,target_small_child:30,care_small_child:20,target_pregnant:10,care_pregnant:8,target_elderly:60,care_elderly:52,clean_room_users:20}],
  };
  for (const [path,[title,item]] of Object.entries(exports)) add('POST',`/api/region1_export/${path}`,title,exportBody,{success:true,data:[item],pagination:{...pagination}},{parameters:exportParams,errors:[response({success:false,message:'Invalid province code(s): 99. Allowed Region 1 provinces: 50, 51, 52, 54, 55, 56, 57, 58'},400)]});
  const importParams = [parameter('data','body',true,'<PAYLOAD_BASE64>','ข้อความ Base64 ของ JSON อาร์เรย์ที่บีบอัด GZIP และจัดรูปแบบ AES-256-CBC ตามระบบนำเข้า'),parameter('method','body',false,1,'รหัสวิธีนำเข้า ค่าเริ่มต้น 0 ใน /smog_import และ 1 ใน /smog_import_v2','integer')];
  add('POST','/api/smog_import','ส่งชุดข้อมูลนำเข้าแบบดั้งเดิม',{data:'<PAYLOAD_BASE64>',method:0},{message:'Data received and stored successfully.',records_imported:1},{parameters:importParams,plaintextExample:[records.import],errors:[response({message:'Data should be an array of records.'},400)]});
  add('GET','/api/smog_import/records','รับรายการข้อมูลนำเข้า',undefined,[records.import]);
  add('POST','/api/smog_import_v2','ส่งชุดข้อมูลนำเข้าและรับรหัสอ้างอิงคำขอ',{data:'<PAYLOAD_BASE64>',method:1},{message:'Data imported successfully',records_imported:1,request_id:'00000000-0000-4000-8000-000000000001'},{parameters:importParams,plaintextExample:[records.import],errors:[response({message:'Missing data payload'},400)]});
  return entries;
}
function systemContracts() {
  return [
    make('GET','/api/health','รับสถานะโปรเซส API',undefined,{status:'API is running.'},{group:'ระบบเอกสาร',errors:[]}),
    make('GET','/api-docs.json','รับเอกสาร OpenAPI JSON',undefined,{openapi:'3.0.0',info:{title:'API ระบบเฝ้าระวังหมอกควันและสุขภาพ เขตสุขภาพที่ 1',version:'2.0.0'},paths:{'/api/public/v2/provinces':{get:{summary:'รายชื่อจังหวัดเขตสุขภาพที่ 1'}}}},{group:'ระบบเอกสาร',errors:[],partialExample:true}),
    {method:'GET',path:'/api-docs/',title:'เปิดหน้าเอกสาร Swagger UI',group:'ระบบเอกสาร',parameters:[],responses:[{status:200,contentType:'text/html',textExample:'<!DOCTYPE html>\n<html lang="th"><head><title>เอกสาร API</title></head><body>Swagger UI</body></html>',description:'ตัวอย่างเอกสาร HTML แบบย่อ'}]},
  ];
}
function contracts() { return [...v2Contracts(),...legacyContracts(),...systemContracts()]; }
module.exports = { contracts, describe, parameter, sample, records };
