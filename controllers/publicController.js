const { datasets, PROVINCES, riskFields, serviceFields } = require('../config/publicDatasets');
const { PublicApiError, integer, datasetQuery, parseQuery, dateDefaults } = require('../validation/publicQuery');
const { absoluteFileUrls } = require('../helpers/publicFileUrls');

const PM25_SOURCES = {
  air4thai: { table: 'air4thaipm25_avg_daily', station: 'stationID', province: 'province', district: 'amphur', date: 'date', value: 'average_PM25' },
  dustboy: { table: 'dustboy_pm25', station: 'dustboy_id', province: 'Province', district: 'Amphur', date: 'log_datetime', value: 'daily_pm25', lat: 'dustboy_lat', lng: 'dustboy_lon' },
  ntaqhi: { table: 'ntaqhi_pm25_avgday', station: 'device', province: 'province_TH', district: 'amphur_TH', date: 'date', value: 'pm25_1d', lat: 'ntaqhi_lat', lng: 'ntaqhi_lng' },
  gistda: { table: 'gistda_pm25_avg', station: 'addrcode', province: 'province_th', district: 'amphure_th', date: 'record_date', value: 'pm25Avg24hr' },
  dang: { table: 'pm25_dang', station: 'amphur', province: 'province', district: 'amphur', date: 'collect_date', value: 'pm25_max' },
};
function response(res, result, filters, extra = {}) {
  return res.json({ success: true, data: result.rows, pagination: { total: result.total, current_page: filters.page, per_page: filters.limit, last_page: Math.max(1, Math.ceil(result.total / filters.limit)) }, ...((filters.start_date || filters.end_date) ? { date_range: { start_date: filters.start_date || null, end_date: filters.end_date || null } } : {}), ...extra });
}
function createPublicController(model, { fetchFile = globalThis.fetch } = {}) {
  const list = name => async (req, res) => {
    const filters = datasetQuery(req.query, datasets[name]);
    const result = await model.list(name, filters);
    absoluteFileUrls(req, result.rows);
    return response(res, result, filters);
  };
  const detail = type => async (req, res) => {
    const id = integer(req.params.id, 'id', 1, 999999999);
    if (Object.keys(req.query).length) throw new PublicApiError(400, 'การเรียกรายละเอียดตามรหัสไม่รองรับพารามิเตอร์เพิ่มเติม');
    const filters = datasetQuery({ record_id: String(id) }, datasets[`measures/${type}`]);
    const result = await model.list(`measures/${type}`, filters);
    if (!result.rows.length) throw new PublicApiError(404, 'ไม่พบข้อมูลมาตรการ');
    absoluteFileUrls(req, result.rows);
    return res.json({ success: true, data: result.rows[0] });
  };
  async function summary(req, res) {
    const filters = parseQuery(req.query, ['province', 'district', 'hospital', 'year', 'start_date', 'end_date']);
    const results = await Promise.all([1,2,3,4].map(type => {
      const fields = type === 2 ? riskFields : type === 3 ? serviceFields : type === 4 ? ['law_enforcement'] : [];
      return model.aggregate(`measures/${type}`, filters, ['a.prov_code', 'p.provname', 'a.year', 'COUNT(*) AS record_count', ...fields.map(field => `SUM(COALESCE(m.${field}, 0)) AS ${field}`)], ['a.prov_code', 'p.provname', 'a.year']);
    }));
    return res.json({ success: true, data: Object.fromEntries(results.map((result, i) => [`measure${i+1}`, { data: result.rows, pagination: { total: result.total, current_page: filters.page, per_page: filters.limit, last_page: Math.max(1, Math.ceil(result.total / filters.limit)) } }])) });
  }
  async function diseaseSummary(req, res) {
    const filters = dateDefaults(parseQuery(req.query, ['province','district_name','disease','start_date','end_date','grain']), 7);
    const grains = { day: "DATE_FORMAT(t.service_date, '%Y-%m-%d')", week: 'YEARWEEK(t.service_date, 3)', month: "DATE_FORMAT(t.service_date, '%Y-%m')", year: 'YEAR(t.service_date)' };
    const grain = filters.grain || 'day';
    if (!Object.hasOwn(grains, grain)) throw new PublicApiError(400, 'grain ต้องเป็น day, week, month หรือ year');
    const period = grains[grain];
    return response(res, await model.aggregate('diseases/districts', filters, [`${period} AS period`, 't.province', 't.groupname', 'SUM(t.patient_count) AS patient_count'], [period, 't.province', 't.groupname']), filters, { grain });
  }
  async function supplySummary(req, res) {
    const filters = parseQuery(req.query, ['province','hospital','supply_id']);
    return response(res, await model.aggregate('supplies/stock', filters, ['t.provcode', 't.supplie_id', 's.suppliename', 'SUM(t.current_quantity) AS current_quantity', 'COUNT(DISTINCT t.hospcode) AS hospital_count', 'MAX(t.updated_at) AS updated_at'], ['t.provcode','t.supplie_id','s.suppliename']), filters);
  }
  async function pm25(req, res, aggregate = false) {
    const filters = parseQuery(req.query, ['province','district_name','start_date','end_date','source']);
    const today = new Date(Date.now() + 7 * 3600000).toISOString().slice(0,10);
    const end = filters.end_date || today;
    const start = filters.start_date || new Date(Date.parse(end) - 6 * 86400000).toISOString().slice(0,10);
    const days = (Date.parse(end) - Date.parse(start)) / 86400000;
    if (days < 0 || days > 92) throw new PublicApiError(400, 'ช่วงวันที่ PM2.5 ต้องไม่เกิน 93 วัน และวันที่เริ่มต้นต้องไม่อยู่หลังวันที่สิ้นสุด');
    const sources = filters.source ? [...new Set(filters.source.split(','))] : ['air4thai','dustboy','ntaqhi','gistda'];
    if (!sources.length || sources.some(source => !Object.hasOwn(PM25_SOURCES, source))) throw new PublicApiError(400, 'source ต้องเป็น air4thai, dustboy, ntaqhi, gistda หรือ dang คั่นหลายค่าด้วยจุลภาค');
    const values = [], selects = [];
    for (const source of sources) {
      const s = PM25_SOURCES[source];
      const names = filters.province ? [PROVINCES[filters.province]] : Object.values(PROVINCES);
      const codes = filters.province ? [filters.province] : Object.keys(PROVINCES);
      const inValues = [...names, ...codes];
      // Normalize legacy district names before comparing or grouping across sources.
      const clean = `TRIM(REPLACE(REPLACE(${s.district}, 'อำเภอ', ''), 'อ.', ''))`;
      const province = `CASE ${Object.entries(PROVINCES).map(([code,name]) => `WHEN ${s.province} = '${code}' THEN '${name}'`).join(' ')} ELSE ${s.province} END`;
      const district = `CASE WHEN ${clean} = 'เมือง' THEN CONCAT('เมือง', ${province}) ELSE ${clean} END`;
      const text = expression => `CONVERT((${expression}) USING utf8mb4) COLLATE utf8mb4_unicode_ci`;
      selects.push(`SELECT '${source}' AS source, ${text(s.station)} AS station_id, ${text(province)} AS province, ${text(district)} AS district, ${text(`DATE_FORMAT(${s.date}, '%Y-%m-%d')`)} AS date, CAST(${s.value} AS DECIMAL(12,3)) AS pm25, ${s.lat || 'NULL'} AS latitude, ${s.lng || 'NULL'} AS longitude FROM ${s.table} WHERE ${s.province} IN (${inValues.map(() => '?').join(',')}) AND ${s.date} >= ? AND ${s.date} < DATE_ADD(?, INTERVAL 1 DAY) AND ${s.value} IS NOT NULL AND ${s.value} >= 0`);
      values.push(...inValues, start, end);
    }
    let sql = selects.join(' UNION ALL ');
    if (filters.district_name) { sql = `SELECT * FROM (${sql}) selected WHERE district = ?`; values.push(filters.district_name); }
    if (aggregate) sql = `SELECT province, district, date, COUNT(*) AS point_count, ROUND(AVG(pm25), 3) AS pm25_mean, MIN(pm25) AS pm25_min, MAX(pm25) AS pm25_max FROM (${sql}) points GROUP BY province, district, date`;
    const [[count]] = await model.query('disease', `SELECT COUNT(*) AS total FROM (${sql}) counted`, values);
    const [rows] = await model.query('disease', `SELECT * FROM (${sql}) result ORDER BY date DESC, province, district${aggregate ? '' : ', source, station_id, pm25, latitude, longitude'} LIMIT ? OFFSET ?`, [...values, filters.limit, filters.offset]);
    return response(res, { rows, total: Number(count.total) }, filters, { start_date: start, end_date: end, sources, ...(aggregate ? { calculation: 'ค่าเฉลี่ยเลขคณิตจากจุดตรวจวัดที่เลือก ไม่ตัดค่าผิดปกติ' } : {}) });
  }
  const proactive = kind => async (req, res) => {
    const filters = parseQuery(req.query, ['province','round','start_date','end_date']);
    const parts = { summary: { fields: ['s.province_id', 's.survey_round', 'COUNT(*) AS survey_count', 'SUM(CASE WHEN s.has_pm25_illness = 1 THEN 1 ELSE 0 END) AS pm25_illness_count'], groups: ['s.province_id','s.survey_round'] }, symptoms: { join: 'JOIN proactive_symptoms x ON x.survey_id = s.id', fields: ['s.province_id', 'x.symptom_code', 'COUNT(DISTINCT s.id) AS survey_count'], groups: ['s.province_id','x.symptom_code'] }, chronic: { join: 'JOIN proactive_chronic_diseases x ON x.survey_id = s.id AND x.has_disease = 1', fields: ['s.province_id', 'x.disease_code', 'COUNT(DISTINCT s.id) AS survey_count'], groups: ['s.province_id','x.disease_code'] }, behaviors: { join: 'JOIN proactive_behaviors x ON x.survey_id = s.id', fields: ['s.province_id', 'x.behavior_code', 'x.frequency', 'COUNT(DISTINCT s.id) AS survey_count'], groups: ['s.province_id','x.behavior_code','x.frequency'] }, services: { join: 'JOIN proactive_services x ON x.survey_id = s.id', fields: ['s.province_id', ...['used_pollution_clinic','knows_dust_free_room','used_dust_free_room','received_health_screening','received_cloth_mask','received_disposable_mask','received_n95_mask'].map(field => `SUM(CASE WHEN x.${field} = 1 THEN 1 ELSE 0 END) AS ${field}`)], groups: ['s.province_id'] } };
    const part = parts[kind];
    const scope = Object.keys(PROVINCES);
    const values = [...scope], conditions = [`s.province_id IN (${scope.map(() => '?').join(',')})`];
    for (const [key, column] of [['province','s.province_id'], ['round','s.survey_round']]) if (filters[key] !== undefined) { conditions.push(`${column} = ?`); values.push(filters[key]); }
    if (filters.start_date) { conditions.push('s.survey_date >= ?'); values.push(filters.start_date); }
    if (filters.end_date) { conditions.push('s.survey_date < DATE_ADD(?, INTERVAL 1 DAY)'); values.push(filters.end_date); }
    const sql = `SELECT ${part.fields.join(',')} FROM proactive_surveys s ${part.join || ''} WHERE ${conditions.join(' AND ')} GROUP BY ${part.groups.join(',')}`;
    const [[count]] = await model.query('general', `SELECT COUNT(*) AS total FROM (${sql}) counted`, values);
    const [rows] = await model.query('general', `${sql} ORDER BY ${part.groups.join(',')} LIMIT ? OFFSET ?`, [...values, filters.limit, filters.offset]);
    return response(res, { rows, total: Number(count.total) }, filters);
  };
  async function image(req, res) {
    const id = integer(req.params.id, 'id', 1, 999999999);
    const row = await model.image(id);
    if (!row) throw new PublicApiError(404, 'ไม่พบไฟล์แนบมาตรการ');
    const configured = process.env.FILE_SERVER_URL;
    if (!configured) throw new PublicApiError(503, 'ยังไม่ได้กำหนด FILE_SERVER_URL สำหรับให้บริการไฟล์แนบ');
    let base;
    try { base = new URL(configured); } catch { throw new PublicApiError(503, 'การตั้งค่าเซิร์ฟเวอร์ไฟล์แนบไม่ถูกต้อง'); }
    if (!['http:','https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash) throw new PublicApiError(503, 'การตั้งค่าเซิร์ฟเวอร์ไฟล์แนบไม่ถูกต้อง');
    const path = String(row.file_path || '').replace(/^\/?uploads\//, '');
    const segments = path.split('/');
    if (segments.length > 6 || segments.some(segment => !/^[a-zA-Z0-9._-]+$/.test(segment) || segment.includes('..'))) throw new PublicApiError(404, 'เส้นทางไฟล์แนบไม่ถูกต้อง');
    const url = new URL(segments.map(encodeURIComponent).join('/'), configured.replace(/\/+$/, '') + '/');
    const upstream = await fetchFile(url, { redirect: 'error', signal: AbortSignal.timeout(10000), headers: { Accept: 'image/*, application/pdf' } });
    if (upstream.status === 404) { await upstream.body?.cancel(); throw new PublicApiError(404, 'ไม่พบไฟล์แนบบนเซิร์ฟเวอร์'); }
    if (!upstream.ok) { await upstream.body?.cancel(); throw new PublicApiError(502, 'เซิร์ฟเวอร์ไฟล์แนบไม่พร้อมให้บริการ'); }
    const maxBytes = 10 * 1024 * 1024;
    if (Number(upstream.headers.get('content-length')) > maxBytes) { await upstream.body?.cancel(); throw new PublicApiError(413, 'ไฟล์แนบมีขนาดเกิน 10 MiB'); }
    if (!upstream.body) throw new PublicApiError(502, 'เซิร์ฟเวอร์ไฟล์แนบส่งไฟล์ไม่สมบูรณ์');
    const reader = upstream.body.getReader(), chunks = [];
    let size = 0;
    try { while (true) { const { done, value } = await reader.read(); if (done) break; size += value.byteLength; if (size > maxBytes) { await reader.cancel(); throw new PublicApiError(413, 'ไฟล์แนบมีขนาดเกิน 10 MiB'); } chunks.push(Buffer.from(value)); } } finally { reader.releaseLock(); }
    const buffer = Buffer.concat(chunks);
    const mime = buffer.subarray(0,5).toString() === '%PDF-' ? 'application/pdf' : buffer.subarray(0,3).equals(Buffer.from([255,216,255])) ? 'image/jpeg' : buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) ? 'image/png' : ['GIF87a','GIF89a'].includes(buffer.subarray(0,6).toString()) ? 'image/gif' : buffer.subarray(0,4).toString() === 'RIFF' && buffer.subarray(8,12).toString() === 'WEBP' ? 'image/webp' : buffer.subarray(4,8).toString() === 'ftyp' && /avif|avis/.test(buffer.subarray(8,32).toString()) ? 'image/avif' : null;
    if (!mime) throw new PublicApiError(415, 'ไฟล์นี้ไม่ใช่รูปภาพหรือ PDF ชนิดที่รองรับ');
    res.set({ 'Content-Type': mime, 'Content-Length': String(buffer.length), 'Cache-Control': 'public, max-age=300', 'Cross-Origin-Resource-Policy': 'cross-origin', 'X-Content-Type-Options': 'nosniff' });
    const downloadExtension = { 'image/jpeg':'jpg', 'image/png':'png', 'image/gif':'gif', 'image/webp':'webp', 'image/avif':'avif', 'application/pdf':'pdf' }[mime];
    res.set('Content-Disposition', `inline; filename*=UTF-8''file-${id}.${downloadExtension}`);
    // Swagger UI recognizes this header and offers a download link for PDF;
    // direct navigation still uses the browser's inline PDF viewer.
    if (mime === 'application/pdf') res.set('Content-Description', 'File Transfer');
    return res.send(buffer);
  }
  return { list, detail, summary, diseaseSummary, supplySummary, pm25, proactive, image };
}
module.exports = { createPublicController, PM25_SOURCES };
