const { datasets, PROVINCES } = require('../config/publicDatasets');
function createPublicModel(pools) {
  const query = (pool, sql, values = []) => pools[pool].query({ sql, values, timeout: 15000 });
  function conditions(dataset, filters) {
    const clauses = [], values = [];
    if (dataset.scope) {
      const provinces = dataset.scopeNames ? Object.values(PROVINCES) : Object.keys(PROVINCES);
      clauses.push(`${dataset.scope} IN (${provinces.map(() => '?').join(',')})`);
      values.push(...provinces);
    }
    if (dataset.condition) clauses.push(dataset.condition);
    for (const [key, column] of Object.entries(dataset.filters)) {
      if (filters[key] === undefined) continue;
      let value = filters[key];
      if (key === 'province' && dataset.scopeNames) value = PROVINCES[value];
      clauses.push(`${column} = ?`); values.push(value);
    }
    if (dataset.date && filters.start_date) { clauses.push(`${dataset.date} >= ?`); values.push(filters.start_date); }
    if (dataset.date && filters.end_date) { clauses.push(`${dataset.date} < DATE_ADD(?, INTERVAL 1 DAY)`); values.push(filters.end_date); }
    if (dataset.search && filters.search) {
      clauses.push(`(${dataset.search.map(column => `${column} LIKE ?`).join(' OR ')})`);
      values.push(...dataset.search.map(() => `%${filters.search}%`));
    }
    return { where: clauses.length ? ` WHERE ${clauses.join(' AND ')}` : '', values };
  }
  async function list(name, filters) {
    const dataset = datasets[name];
    const { where, values } = conditions(dataset, filters);
    const [[count]] = await query(dataset.pool, `SELECT COUNT(*) AS total FROM ${dataset.from}${where}`, values);
    const [rows] = await query(dataset.pool, `SELECT ${dataset.fields.join(', ')} FROM ${dataset.from}${where} ORDER BY ${dataset.order} LIMIT ? OFFSET ?`, [...values, filters.limit, filters.offset]);
    const withFileUrls = row => {
      row.file_url = `/api/public/v2/files/${row.upload_id}`;
      if (String(row.extension || '').replace(/^\./, '').toLowerCase() !== 'pdf') row.image_url = `/api/public/v2/images/${row.upload_id}`;
      return row;
    };
    if (name === 'images' || name === 'files') rows.forEach(withFileUrls);
    if ((name === 'measures/1' || name === 'activities') && rows.length) {
      const activityList = name === 'activities';
      const ids = rows.map(row => activityList ? row.activity_id : row.record_id);
      const fileFields = 'u.upload_id, u.measure1_id, u.file_type, u.extension, u.file_size';
      const uploadQuery = activityList
        ? `SELECT m.activity_id, ${fileFields} FROM measure1_upload u JOIN measure1 m ON u.measure1_id = m.measure1_id WHERE m.activity_id IN (${ids.map(() => '?').join(',')}) AND ${datasets.files.condition} ORDER BY u.upload_id`
        : `SELECT ${fileFields} FROM measure1_upload u WHERE u.measure1_id IN (${ids.map(() => '?').join(',')}) AND ${datasets.files.condition} ORDER BY u.upload_id`;
      const [uploads] = await query('measures', uploadQuery, ids);
      const grouped = new Map();
      for (const upload of uploads) {
        const key = String(activityList ? upload.activity_id : upload.measure1_id);
        if (activityList) delete upload.activity_id;
        withFileUrls(upload);
        const group = grouped.get(key) || [];
        group.push(upload); grouped.set(key, group);
      }
      for (const row of rows) {
        row.attachments = grouped.get(String(activityList ? row.activity_id : row.record_id)) || [];
        row.images = row.attachments.filter(attachment => attachment.image_url);
      }
    }
    return { rows, total: Number(count.total) };
  }
  async function image(id) {
    const [rows] = await query('measures', `SELECT u.file_path FROM ${datasets.files.from} WHERE u.upload_id = ? AND a.prov_code IN (${Object.keys(PROVINCES).map(() => '?').join(',')}) AND ${datasets.files.condition} LIMIT 1`, [id, ...Object.keys(PROVINCES)]);
    return rows[0];
  }
  async function aggregate(name, filters, expressions, groups) {
    const dataset = datasets[name];
    const { where, values } = conditions(dataset, filters);
    const sql = `SELECT ${expressions.join(', ')} FROM ${dataset.from}${where}${groups.length ? ` GROUP BY ${groups.join(', ')}` : ''}`;
    const [[count]] = await query(dataset.pool, `SELECT COUNT(*) AS total FROM (${sql}) counted`, values);
    const [rows] = await query(dataset.pool, `${sql}${groups.length ? ` ORDER BY ${groups.join(', ')}` : ''} LIMIT ? OFFSET ?`, [...values, filters.limit, filters.offset]);
    return { rows, total: Number(count.total) };
  }
  return { query, list, image, aggregate, conditions };
}
module.exports = { createPublicModel };
