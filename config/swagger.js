const swaggerJsdoc = require('swagger-jsdoc');
const path = require('node:path');
const { publicPaths } = require('./publicOpenapi');
const { legacyPublicPaths } = require('./legacyPublicOpenapi');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API ระบบเฝ้าระวังหมอกควันและสุขภาพ เขตสุขภาพที่ 1',
      version: '2.0.0',
      description: 'เอกสารการใช้งาน API ภาษาไทย ครอบคลุมมาตรการ 1–4 รูปภาพและ PDF ข้อมูล PM2.5 จุดความร้อน สถิติสุขภาพ เวชภัณฑ์ และการเฝ้าระวังเชิงรุก\n\nAPI /api/public/v2 รองรับทั้ง 8 จังหวัดเขตสุขภาพที่ 1 ข้อมูลแบบรายการมี pagination สำหรับวนเรียกให้ครบทุกหน้า\n\nstart_date และ end_date ใช้วันที่ ค.ศ. รูปแบบ YYYY-MM-DD ส่วน year ใช้ปีของข้อมูลที่ต้องการ',
    },
    servers: [
      {
        url: '/',
        description: 'เซิร์ฟเวอร์เดียวกับหน้าเอกสารนี้ (แนะนำ)',
      },
      ...(process.env.API_URL
        ? [{ url: process.env.API_URL, description: 'เซิร์ฟเวอร์ตามการตั้งค่า API_URL' }]
        : []),
      {
        url: 'http://localhost:3000',
        description: 'เซิร์ฟเวอร์พัฒนาในเครื่อง (npm start หรือ npm run dev)',
      },
      {
        url: 'http://localhost:3006',
        description: 'เซิร์ฟเวอร์ Docker ในเครื่อง',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'โทเคน JWT สำหรับ API ที่ป้องกันไว้ ไม่ต้องใช้กับข้อมูลสาธารณะ',
        },
        apiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'x-api-key',
          description: 'API key สำหรับการนำเข้าข้อมูล ไม่ต้องใช้กับข้อมูลสาธารณะ',
        },
      },
      schemas: {
        PublicPagination: {
          type: 'object',
          properties: {
            total: { type: 'integer', description: 'จำนวนรายการทั้งหมดที่ตรงตัวกรอง' },
            current_page: { type: 'integer', description: 'หมายเลขหน้าปัจจุบัน' },
            per_page: { type: 'integer', description: 'จำนวนรายการต่อหน้า' },
            last_page: { type: 'integer', description: 'หมายเลขหน้าสุดท้าย อย่างน้อย 1 แม้ไม่มีข้อมูล' },
          },
        },
      },
    },
  },
  apis: [path.join(__dirname, '../routes/*.js').replace(/\\/g, '/')],
  failOnErrors: true,
};

const specs = swaggerJsdoc(options);
specs.info.description = '[คู่มือผู้ใช้งาน API พร้อมตัวอย่างคำขอและคำตอบ](/api-manual/)\n\n' + specs.info.description;
specs.externalDocs = { description: 'คู่มือผู้ใช้งาน API', url: '/api-manual/' };
Object.assign(specs.paths, publicPaths());
Object.assign(specs.paths, legacyPublicPaths());
for (const [route, definition] of Object.entries(specs.paths)) {
  for (const operation of Object.values(definition)) {
    if ((route.startsWith('/api/public/') || route.startsWith('/api/region1_export/')) && operation && typeof operation === 'object' && operation.responses) operation.security = [];
    if (!route.startsWith('/api/region1_export/') || !operation.requestBody) continue;
    const properties = operation.requestBody.content['application/json'].schema.properties;
    Object.assign(properties.start_date, { format: 'date', description: 'วันเริ่มต้น ค.ศ. รูปแบบ YYYY-MM-DD ค่าเริ่มต้นย้อนหลัง 7 วันตามวิธีเดิมของเซิร์ฟเวอร์' });
    Object.assign(properties.end_date, { format: 'date', description: 'วันสิ้นสุด ค.ศ. รูปแบบ YYYY-MM-DD ค่าเริ่มต้นวันนี้ตามวิธีเดิมของเซิร์ฟเวอร์' });
    Object.assign(properties.page, { description: 'หมายเลขหน้า ค่าเริ่มต้น 1', default: 1 });
    Object.assign(properties.limit, { description: 'จำนวนรายการต่อหน้า ค่าเริ่มต้น 50', default: 50 });
    properties.PROVINCES = { ...properties.provinces, description: 'ตัวกรองจังหวัดชื่อพิมพ์ใหญ่ หากส่งพร้อม provinces จะใช้ค่านี้ก่อน' };
  }
}

module.exports = specs;
