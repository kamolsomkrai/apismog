// Read-only HTTP verification against the currently running API.
const assert = require('node:assert/strict');
const base = process.argv[2] || 'http://localhost:3000';
(async () => {
  const docs = await fetch(new URL('/api-docs/',base));
  assert.equal(docs.status,200);
  assert.match(docs.headers.get('content-security-policy'),/img-src[^;]*blob:/);
  await docs.arrayBuffer();
  console.log('PASS Swagger document CSP allows Blob image previews');
  let passed = 0;
  for (const extension of ['jpg','pdf']) {
    const list = await fetch(new URL(`/api/public/v2/files?extension=${extension}&limit=5`,base));
    assert.equal(list.status,200);
    const body = await list.json();
    assert(!JSON.stringify(body).includes('file_name'));
    assert(!JSON.stringify(body).includes('file_path'));
    assert(body.data.length, `No ${extension} attachments are available for verification`);
    let verified = false;
    for (const row of body.data) {
      assert.match(row.file_url,/^https?:\/\//,'File URL must be absolute');
      if (row.image_url) assert.match(row.image_url,/^https?:\/\//,'Image URL must be absolute');
      const response = await fetch(new URL(row.file_url,base), { signal: AbortSignal.timeout(15000) });
      const bytes = Buffer.from(await response.arrayBuffer());
      if (response.status !== 200) { console.log(JSON.stringify({ extension, status: response.status })); continue; }
      const expectedType = extension === 'pdf' ? 'application/pdf' : 'image/jpeg';
      if (response.headers.get('content-type') !== expectedType) {
        console.log(JSON.stringify({ metadataTypeMismatch: true, extension, actualType: response.headers.get('content-type') }));
        continue;
      }
      if (extension === 'pdf') {
        assert.equal(bytes.subarray(0,5).toString(),'%PDF-');
        assert.equal(response.headers.get('content-description'),'File Transfer');
        assert(!row.image_url);
      } else assert.equal(bytes.subarray(0,3).toString('hex'),'ffd8ff');
      assert.match(response.headers.get('content-disposition'),/^inline;/);
      assert.match(response.headers.get('content-disposition'),new RegExp(`file-${row.upload_id}\\.(jpg|pdf)$`));
      // Both paths must return the same file with the same actual type.
      const legacy = await fetch(new URL(`/api/public/v2/images/${row.upload_id}`,base));
      assert.equal(legacy.status,200);
      assert.equal(legacy.headers.get('content-type'),response.headers.get('content-type'));
      assert.deepEqual(Buffer.from(await legacy.arrayBuffer()),bytes);
      const activityResponse = await fetch(new URL(`/api/public/v2/activities?activity_id=${row.activity_id}`,base));
      assert.equal(activityResponse.status,200);
      const activityBody = await activityResponse.json();
      const activity = activityBody.data.find(activity=>String(activity.activity_id)===String(row.activity_id));
      assert(activity,'Attachment parent activity must be returned');
      const attached = activity.attachments.find(file=>String(file.upload_id)===String(row.upload_id));
      assert(attached,'Activity must include the existing attachment');
      assert.equal(attached.file_url,row.file_url);
      assert.equal(activity.images.some(file=>String(file.upload_id)===String(row.upload_id)),extension !== 'pdf');
      assert(!JSON.stringify(activity).includes('file_path'));
      assert(!JSON.stringify(activity).includes('file_name'));
      console.log(JSON.stringify({ verified: true, extension, type: response.headers.get('content-type'), bytes: bytes.length, canonicalAndLegacyMatch: true }));
      console.log(JSON.stringify({ activityVerified: true, images: activity.images.length, attachments: activity.attachments.length }));
      passed++; verified = true; break;
    }
    assert(verified,`No accessible ${extension} attachment verified`);
  }
  const original = await fetch(new URL('/api/public/v2/images/12526',base));
  assert.equal(original.status,200);
  assert.equal(original.headers.get('content-type'),'image/jpeg');
  assert((await original.arrayBuffer()).byteLength > 0);
  console.log('PASS reported image endpoint /api/public/v2/images/12526');
  console.log(JSON.stringify({ attachmentTypesVerified: passed, noDatabaseWrites: true }));
})().catch(error => { console.error(error.message); process.exitCode = 1; });
