const { PROVINCES } = require('../config/publicDatasets');
class PublicApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function integer(value, name, min, max, fallback) {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^\d+$/.test(value)) throw new PublicApiError(400, `${name} ต้องเป็นจำนวนเต็มตั้งแต่ ${min} ถึง ${max}`);
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < min || number > max) throw new PublicApiError(400, `${name} ต้องเป็นจำนวนเต็มตั้งแต่ ${min} ถึง ${max}`);
  return number;
}
function date(value, name) {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number(value.slice(0,4)) < 1900 || Number(value.slice(0,4)) > 2200 || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0,10) !== value) throw new PublicApiError(400, `${name} ต้องเป็นวันที่ ค.ศ. ที่มีอยู่จริงในรูปแบบ YYYY-MM-DD`);
  return value;
}
function parseQuery(query, allowed = []) {
  const supported = new Set(['page', 'limit', ...allowed]);
  for (const [key, value] of Object.entries(query)) {
    if (!supported.has(key)) throw new PublicApiError(400, `ไม่รองรับพารามิเตอร์ ${key}`);
    if (typeof value !== 'string' || value.length > 255 || /[\u0000-\u001f]/.test(value)) throw new PublicApiError(400, `พารามิเตอร์ ${key} ไม่ถูกต้อง`);
  }
  const result = { ...query, page: integer(query.page, 'page', 1, 1000000, 1), limit: integer(query.limit, 'limit', 1, 1000, 100) };
  result.offset = (result.page - 1) * result.limit;
  for (const key of ['start_date', 'end_date']) if (supported.has(key)) result[key] = date(query[key], key);
  if (result.start_date && result.end_date && result.start_date > result.end_date) throw new PublicApiError(400, 'start_date ต้องไม่อยู่หลัง end_date');
  if (query.province !== undefined) {
    const code = Object.keys(PROVINCES).find(code => code === query.province || PROVINCES[code] === query.province);
    if (!code) throw new PublicApiError(400, 'province ต้องเป็นรหัสหรือชื่อจังหวัดในเขตสุขภาพที่ 1');
    result.province = code;
  }
  for (const key of ['year','month','measure_type','period_type','activity_id','record_id','supply_id','category']) {
    if (query[key] !== undefined) result[key] = integer(query[key], key, 1, key === 'month' ? 12 : key === 'measure_type' ? 4 : key === 'period_type' ? 2 : 999999999, undefined);
  }
  if (query.year !== undefined && (result.year < 1900 || result.year > 2800)) throw new PublicApiError(400, 'year ต้องเป็นปี ค.ศ. หรือ พ.ศ. ระหว่าง 1900 ถึง 2800');
  if (query.extension !== undefined) {
    result.extension = query.extension.replace(/^\./, '').toLowerCase();
    if (!['jpg','jpeg','jfif','png','webp','gif','avif','pdf'].includes(result.extension)) throw new PublicApiError(400, 'extension ต้องเป็นนามสกุลรูปภาพที่รองรับ หรือ pdf');
  }
  for (const [key, pattern] of [['district', /^\d{4}$/], ['hospital', /^\d{5,9}$/]]) if (query[key] !== undefined && !pattern.test(query[key])) throw new PublicApiError(400, `${key} มีรูปแบบไม่ถูกต้อง`);
  return result;
}
function datasetQuery(query, dataset) {
  return dateDefaults(parseQuery(query, [...Object.keys(dataset.filters), ...(dataset.date ? ['start_date','end_date'] : []), ...(dataset.search ? ['search'] : [])]), dataset.defaultDays);
}
function dateDefaults(filters, days) {
  if (!days) return filters;
  // Explicit open-ended date filters remain open-ended; only an omitted pair defaults.
  if (filters.start_date === undefined && filters.end_date === undefined) {
    filters.end_date = new Date(Date.now() + 7 * 3600000).toISOString().slice(0,10);
    filters.start_date = new Date(Date.parse(filters.end_date) - (days - 1) * 86400000).toISOString().slice(0,10);
  }
  return filters;
}
module.exports = { PublicApiError, integer, date, parseQuery, datasetQuery, dateDefaults };
