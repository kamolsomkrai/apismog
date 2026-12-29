// Read-only image verification; --configure may append the verified, non-secret
// FILE_SERVER_URL setting to the local ignored .env. No database writes.
require('dotenv').config({ quiet: true });
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const { createPublicRouter } = require('../routes/publicV2Routes');
const pool = require('../config/db2');
const { createPublicModel } = require('../models/publicModel');
const { datasetQuery } = require('../validation/publicQuery');
const { datasets } = require('../config/publicDatasets');
const { parse } = require('dotenv');
(async () => {
  let server;
  try {
    const hadSetting = !!process.env.FILE_SERVER_URL;
    if (!hadSetting) {
      const index = process.argv.indexOf('--web-root');
      if (index < 0 || !process.argv[index + 1]) throw new Error('FILE_SERVER_URL_NOT_CONFIGURED');
      const webRoot = path.resolve(process.argv[index + 1]);
      for (const name of ['.env', '.env.local']) {
        const file = path.join(webRoot, name);
        if (fs.existsSync(file)) {
          const setting = parse(fs.readFileSync(file)).FILE_SERVER_URL;
          if (setting) process.env.FILE_SERVER_URL = setting;
        }
      }
      if (!process.env.FILE_SERVER_URL) {
        const source = fs.readFileSync(path.join(webRoot,'app/api/assets/[...dir]/route.ts'),'utf8');
        const fallback = source.match(/process\.env\.FILE_SERVER_URL\s*\|\|\s*["']([^"']+)["']/)?.[1];
        if (fallback) process.env.FILE_SERVER_URL = fallback;
      }
    }
    if (!process.env.FILE_SERVER_URL) throw new Error('FILE_SERVER_URL_NOT_CONFIGURED');
    const model = createPublicModel({ measures: pool });
    const { rows } = await model.list('images', datasetQuery({ limit: '3' }, datasets.images));
    if (!rows.length) throw new Error('NO_IMAGE_RECORDS');
    const app = express(); app.use('/api/public/v2',createPublicRouter({ model }));
    server = app.listen(0,'127.0.0.1');
    await new Promise(resolve => server.once('listening',resolve));
    let passed = 0;
    for (const row of rows) {
      const response = await fetch(`http://127.0.0.1:${server.address().port}${row.image_url}`, { signal: AbortSignal.timeout(15000) });
      if (!response.ok) { console.log(JSON.stringify({ imageStatus: response.status })); await response.arrayBuffer(); continue; }
      const bytes = (await response.arrayBuffer()).byteLength;
      if (!response.headers.get('content-type')?.startsWith('image/') || !bytes) throw new Error('INVALID_IMAGE_RESPONSE');
      passed++;
      console.log(JSON.stringify({ verified: true, type: response.headers.get('content-type'), bytes }));
    }
    if (!passed) throw new Error('NO_IMAGES_VERIFIED');
    if (!hadSetting && process.argv.includes('--configure')) {
      const url = new URL(process.env.FILE_SERVER_URL);
      if (url.username || url.password || /[\r\n]/.test(process.env.FILE_SERVER_URL)) throw new Error('INVALID_FILE_SERVER_SETTING');
      const envPath = path.join(__dirname,'../.env');
      const current = fs.existsSync(envPath) ? fs.readFileSync(envPath,'utf8') : '';
      if (parse(current).FILE_SERVER_URL) throw new Error('CONFIG_CHANGED_DURING_VERIFICATION');
      fs.appendFileSync(envPath, `\n# Public measure image server (verified against the web configuration)\nFILE_SERVER_URL=${process.env.FILE_SERVER_URL}\n`);
      console.log('Configured FILE_SERVER_URL in local ignored .env');
    }
    console.log(JSON.stringify({ passed }));
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    await pool.end();
  }
})().catch(error => { console.error(error.code || error.message); process.exitCode = 1; });
