const express = require('express');
const { datasets } = require('../config/publicDatasets');
const { createPublicModel } = require('../models/publicModel');
const { createPublicController } = require('../controllers/publicController');

function createPublicRouter({ model, fetchFile } = {}) {
  const router = express.Router();
  const controller = createPublicController(model || createPublicModel({ measures: require('../config/db2'), disease: require('../config/dbrabad'), general: require('../config/db3') }), { fetchFile });
  const wrap = handler => (req, res, next) => Promise.resolve(handler(req, res)).catch(next);
  router.use((req, res, next) => { res.set('Cache-Control', 'public, max-age=30'); next(); });
  router.get('/catalog', (req, res) => {
    const { publicOperations } = require('../config/publicOpenapi');
    res.json({ success: true, data: publicOperations.map(({ path, summary, parameters = [] }) => {
      const name = path.replace('/api/public/v2/','');
      const dataset = datasets[name];
      const fields = dataset ? dataset.fields.map(field => field.split(/\s+AS\s+/i).pop().split('.').pop()) : undefined;
      if (fields && ['activities','measures/1'].includes(name)) fields.push('images','attachments');
      return { method: 'GET', path, description: summary, parameters: parameters.map(parameter => ({ name: parameter.name, in: parameter.in, required: !!parameter.required, description: parameter.description })), ...(fields ? { fields } : {}) };
    }) });
  });
  router.get('/measures/summary', wrap(controller.summary));
  router.get('/diseases/summary', wrap(controller.diseaseSummary));
  router.get('/supplies/summary', wrap(controller.supplySummary));
  router.get('/pm25', wrap((req, res) => controller.pm25(req, res)));
  router.get('/pm25/summary', wrap((req, res) => controller.pm25(req, res, true)));
  for (const kind of ['summary','symptoms','chronic','behaviors','services']) router.get(`/proactive/${kind}`, wrap(controller.proactive(kind)));
  for (const name of Object.keys(datasets)) router.get(`/${name}`, wrap(controller.list(name)));
  for (const type of [1,2,3,4]) router.get(`/measures/${type}/:id`, wrap(controller.detail(type)));
  router.get('/images/:id', wrap(controller.image));
  router.get('/files/:id', wrap(controller.image));
  router.use((req, res) => res.status(404).set('Cache-Control', 'no-store').json({ success: false, message: 'ไม่พบเส้นทาง API สาธารณะ หรือไม่รองรับวิธีเรียกนี้' }));
  router.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const databaseUnavailable = ['PROTOCOL_SEQUENCE_TIMEOUT','ETIMEDOUT','ECONNREFUSED','ENOTFOUND','ECONNRESET','ER_CON_COUNT_ERROR'].includes(error.code);
    const fileUnavailable = /^\/(?:images|files)\//.test(req.path) && (error.name === 'TimeoutError' || error.name === 'AbortError' || error instanceof TypeError);
    const status = error.status || (databaseUnavailable ? 503 : fileUnavailable ? 502 : 500);
    if (status >= 500) console.error('Public API failed', { path: req.path, code: error.code || error.name });
    res.status(status).set('Cache-Control', 'no-store').json({ success: false, message: error.status ? error.message : databaseUnavailable ? 'ฐานข้อมูลไม่พร้อมให้บริการ กรุณาลองใหม่ภายหลัง' : fileUnavailable ? 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์รูปภาพได้' : 'เกิดข้อผิดพลาดภายในระบบ' });
  });
  return router;
}
module.exports = { createPublicRouter };
