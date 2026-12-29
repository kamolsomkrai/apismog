const { PublicApiError } = require('../validation/publicQuery');

function publicBaseUrl(req) {
  const configured = process.env.PUBLIC_API_BASE_URL?.trim();
  let base;
  try {
    const protocol = String(req.protocol).toLowerCase();
    const host = req.get('host');
    if (!configured && (!host || !['http','https'].includes(protocol))) throw new Error('Invalid request origin');
    base = new URL(configured || `${protocol}://${host}`);
    if (!['http:','https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash || (!configured && base.pathname !== '/')) throw new Error('Invalid public URL');
  } catch {
    throw new PublicApiError(configured ? 503 : 400, configured ? 'ไม่สามารถสร้างลิงก์ไฟล์แนบได้ในขณะนี้' : 'รูปแบบ URL ที่เรียกใช้งานไม่ถูกต้อง');
  }
  return base.href.replace(/\/+$/, '') + '/';
}

function absoluteFileUrls(req, rows) {
  const seen = new WeakSet();
  let base;
  function visit(item) {
    if (!item || typeof item !== 'object' || seen.has(item)) return;
    seen.add(item);
    for (const key of ['file_name','fileName','file_path','filePath']) delete item[key];
    for (const key of ['file_url','image_url']) {
      if (typeof item[key] === 'string' && /^\/api\/public\/v2\/(?:files|images)\//.test(item[key])) {
        base ||= publicBaseUrl(req);
        item[key] = new URL(item[key].slice(1),base).href;
      }
    }
    for (const key of ['attachments','images','uploads']) {
      if (typeof item[key] === 'string') {
        try { item[key] = JSON.parse(item[key]); } catch { item[key] = []; }
      }
    }
    for (const child of Object.values(item)) if (child && typeof child === 'object') visit(child);
  }
  rows.forEach(visit);
  return rows;
}

module.exports = { absoluteFileUrls };
