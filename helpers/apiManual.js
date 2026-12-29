const fs = require('node:fs');
const path = require('node:path');

const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

function inline(source) {
  let result = '';
  let cursor = 0;
  const tokens = /`([^`]+)`|\[([^\]]+)\]\(([^\s)]+)\)|\*\*([^*]+)\*\*/g;
  for (const match of source.matchAll(tokens)) {
    result += escapeHtml(source.slice(cursor, match.index));
    if (match[1] !== undefined) result += `<code>${escapeHtml(match[1])}</code>`;
    else if (match[2] !== undefined) {
      const href = match[3];
      result += /^(?:https?:\/\/|#|\/(?!\/)|docs\/api\/)/i.test(href)
        ? `<a href="${escapeHtml(href)}">${inline(match[2])}</a>`
        : inline(match[2]);
    } else result += `<strong>${escapeHtml(match[4])}</strong>`;
    cursor = match.index + match[0].length;
  }
  return result + escapeHtml(source.slice(cursor));
}

// Render the manual's headings, anchors, tables, paragraphs and fenced examples.
// Raw HTML is escaped, except for the manual's explicit, validated anchor IDs.
function renderMarkdown(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const html = [];
  const navigation = [];
  let anchor = '';
  let headingNumber = 0;
  let sectionOpen = false;
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    if (!line.trim()) continue;
    const fence = line.match(/^```([\w-]*)\s*$/);
    if (fence) {
      const code = [];
      while (++index < lines.length && !/^```\s*$/.test(lines[index])) code.push(lines[index]);
      html.push(`<div class="example"><div class="example-bar"><span>${escapeHtml(fence[1] || 'text')}</span><button type="button" class="copy-button">คัดลอก</button></div><pre><code>${escapeHtml(code.join('\n'))}</code></pre></div>`);
      continue;
    }
    const explicitAnchor = line.match(/^<a id="([a-zA-Z0-9_-]+)"><\/a>$/);
    if (explicitAnchor) {
      anchor = explicitAnchor[1];
      continue;
    }
    const heading = line.match(/^(#{1,3}) (.+)$/);
    if (heading) {
      const level = heading[1].length;
      const id = anchor || `section-${++headingNumber}`;
      anchor = '';
      if (sectionOpen) html.push('</section>');
      html.push(`<section class="manual-section" id="${id}"><h${level}>${inline(heading[2])}<a class="permalink" href="#${id}" aria-label="ลิงก์หัวข้อนี้">#</a></h${level}>`);
      sectionOpen = true;
      if (level > 1) navigation.push({ id, level, title: heading[2].replace(/[`*]/g, '') });
      continue;
    }
    if (line.startsWith('|')) {
      const rows = [];
      while (index < lines.length && lines[index].startsWith('|')) rows.push(lines[index++]);
      index--;
      const cells = row => row.replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(cell => cell.trim().replace(/\\\|/g, '|'));
      const body = rows.slice(2).map(row => `<tr>${cells(row).map(cell => `<td>${inline(cell)}</td>`).join('')}</tr>`).join('');
      html.push(`<div class="table-scroll" role="region" aria-label="ตารางข้อมูล" tabindex="0"><table><thead><tr>${cells(rows[0]).map(cell => `<th scope="col">${inline(cell)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`);
      continue;
    }
    const paragraph = [line];
    while (index + 1 < lines.length && lines[index + 1].trim() && !/^(?:#|```|\||<a id=)/.test(lines[index + 1])) paragraph.push(lines[++index]);
    html.push(`<p>${inline(paragraph.join(' '))}</p>`);
  }
  if (sectionOpen) html.push('</section>');
  return {
    content: html.join('\n'),
    navigation: navigation.map(item => `<li class="nav-level-${item.level}"><a href="#${item.id}">${escapeHtml(item.title)}</a></li>`).join('\n'),
  };
}

function createManualMiddleware() {
  const root = path.resolve(__dirname, '..');
  const assets = path.join(root, 'docs', 'manual');
  return (req, res, next) => {
    if (!['GET', 'HEAD'].includes(req.method)) return next();
    try {
      if (req.path === '/') {
        if (!req.originalUrl.split('?')[0].endsWith('/')) return res.redirect(302, `${req.baseUrl}/`);
        const rendered = renderMarkdown(fs.readFileSync(path.join(root, 'API_EXPORT_MANUAL.md'), 'utf8'));
        const template = fs.readFileSync(path.join(assets, 'index.html'), 'utf8');
        return res.type('html').send(template.replace('<!-- NAVIGATION -->', () => rendered.navigation).replace('<!-- CONTENT -->', () => rendered.content));
      }
      if (req.path === '/manual.md') return res.download(path.join(root, 'API_EXPORT_MANUAL.md'));
      if (['/manual.css', '/manual.js', '/fonts.css', '/swagger-font.css'].includes(req.path)) return res.sendFile(path.join(assets, req.path.slice(1)));
      const fontFiles = ['NotoSansThai-Variable.ttf', 'OFL-NotoSansThai.txt', 'THSarabun.ttf', 'THSarabun Bold.ttf', 'THSarabun Italic.ttf', 'THSarabun BoldItalic.ttf', 'LICENSE.txt'];
      if (req.path.startsWith('/fonts/')) {
        const filename = decodeURIComponent(req.path.slice('/fonts/'.length));
        if (!fontFiles.includes(filename)) return next();
        return res.sendFile(path.join(assets, 'fonts', filename), { maxAge: '7d' });
      }
      if (req.path === '/docs/api/requests/') {
        const files = fs.readdirSync(path.join(root, 'docs/api/requests')).filter(name => /^[\w-]+\.json$/.test(name)).sort();
        return res.type('html').send(`<!doctype html><html lang="th"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ตัวอย่าง Request body</title><link rel="stylesheet" href="../../../manual.css"><main class="downloads"><a href="../../../">กลับคู่มือ</a><h1>ตัวอย่าง Request body</h1><p>เลือกไฟล์ตัวอย่าง JSON เพื่อเปิดหรือบันทึกใช้งาน</p><ul>${files.map(name => `<li><a href="${name}" download>${name}</a></li>`).join('')}</ul></main></html>`);
      }
      if (/^\/docs\/api\/(?:APISmog\.postman_collection\.json|route-examples\.json|requests\/[\w-]+\.json)$/.test(req.path)) {
        return res.sendFile(path.join(root, req.path.slice(1)));
      }
      return next();
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = { createManualMiddleware, renderMarkdown };
