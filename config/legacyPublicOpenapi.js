// Documentation only: existing route behavior and response contracts are preserved.
function legacyPublicPaths() {
  const definitions = [
    ...[1,2,3,4].map(type => [`/api/measure${type}`, `ข้อมูลสรุปมาตรการที่ ${type} ตามรูปแบบเดิม`]),
    ['/api/frontend/supplielist','บัญชีเวชภัณฑ์ตามรูปแบบเดิม'],
    ['/api/frontend/summary','ข้อมูลคงคลังจากรายการล่าสุดตามรูปแบบเดิม'],
  ];
  return Object.fromEntries(definitions.map(([path,summary]) => [path, { get: {
    tags: ['ข้อมูลสาธารณะเดิมอื่น ๆ'], summary,
    description: 'เส้นทางเดิม คืนอาร์เรย์โดยตรงและไม่แบ่งหน้า แนะนำใช้ /api/public/v2 สำหรับการเชื่อมต่อใหม่', security: [],
    parameters: path.endsWith('supplielist') ? [{ name: 'search', in: 'query', description: 'ข้อความค้นหารายการตามพฤติกรรมเดิม', schema: { type: 'string' } }] : [],
    responses: { 200: { description: 'รายการข้อมูลตามสัญญาเดิม', content: { 'application/json': { schema: { type: 'array', items: { type: 'object' } } } } }, 500: { description: 'เกิดข้อผิดพลาดภายในระบบ' } },
  } }]));
}
module.exports = { legacyPublicPaths };
