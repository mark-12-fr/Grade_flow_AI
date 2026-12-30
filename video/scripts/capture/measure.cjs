const fs = require('fs'); const { chromium } = require('playwright'); const OUT = '/home/user/Grade_flow_AI/video/src/captured/';
const want = {
  'upload-empty': ['.docs-row.upload-inline', '#browse-sf9', '.docs-upload', '.card', '.page-heading h1', '.docs-item:nth-child(1)', '.sidebar', '.topbar'],
  'upload-reading': ['.reading', '.reading-bar', '.reading-time', '.docs-item:nth-child(1)', '.reading-steps li:nth-child(4)', '.card'],
  'upload-ready': ['#file-info', '.file-type-icon', '#selected-filename', '.toast', '.card'],
  verification: ['.ai-notes', '.ai-mapping-table', '.ai-mapping-table tbody tr:nth-child(6)', '.ai-mapping-table tbody tr:nth-child(7)', '.ai-notes-body'],
  'sf9-maria': ['.xl-paper', '.xl-slot', '.preview-bar', '.preview-who', '.preview-canvas', '.sf10-list', '.sf10-row:nth-child(14)', '.page-heading .pill', '.preview-bar .student-pager', '[data-ref="AA9"]', '.sf10-edit', '.sf10-issues'],
  'sf9-maria-full': ['.xl-paper', '.preview-bar', '[data-ref="AA9"]', '[data-ref="M51"]', '[data-ref="P69"]', '.preview-canvas', '.sf10-edit'],
  'sf9-helper': ['.sf10-edit', '.sf9-ai-item:nth-child(1) button', '.sf9-ai-item:nth-child(2) button', '.sf9-ai-block', '.xl-paper', '[data-ref="M51"]'],
  'sf9-deciding': ['.reading', '.sf9-ai-item:nth-child(1) button', '.sf9-ai-block', '.xl-paper', '[data-ref="M51"]', '.preview-bar'],
  'sf9-missing': ['.sf10-issues', '.sf10-issue-link', '.xl-paper', '[data-cell="AC11"]', '.preview-bar', '.preview-bar .student-pager .icon-btn:nth-child(1)', '.preview-bar .student-pager .icon-btn:nth-child(3)', '.page-heading .pill', '.preview-canvas'],
  'sf9-fixed': ['.xl-paper', '[data-cell="AC11"]', '.preview-bar', '.page-heading .pill', '.sf10-row:nth-child(12) .sf10-quality'],
  'sf10-maria': ['.xl-paper', '.xl-slot:nth-child(2) .xl-paper', '.xl-scroll', '[data-ref="AT118"]', '[data-ref="J198"]', '.preview-bar'],
  ranking: ['.rank-stats', '.rank-table', '.rank-table tbody tr:nth-child(1)', '.rank-table tbody tr:nth-child(3)', '.rank-card', '.rank-table tbody tr:nth-child(3) .rank-avg'],
  'school-selected': ['.sf10-actions', '.sf10-actions .btn:nth-of-type(1)', '.sf10-check input', '.sf10-list', '.page-heading .pill', '.sf10-browser'],
  'school-zipped': ['.toast', '.sf10-actions .btn:nth-of-type(1)'],
  settings: ['.workspace-card:nth-child(2)', '.workspace-cloud-status', '.workspace-card-foot .btn', '.theme-toggle', '.profile-card'],
};
const files = { 'sf9-fixed': 'sf9-missing-fixed' };
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 1440, height: 810 } }); const css = fs.readFileSync(OUT + 'app.css', 'utf8'); const all = {};
  await page.setContent('<!doctype html><html><body style="margin:0"><div id="host" style="width:1440px;height:810px;transform:translateZ(0);overflow:hidden"></div></body></html>'); await page.evaluate(() => { window.R = document.getElementById('host').attachShadow({ mode: 'open' }); });
  for (const [name, sel] of Object.entries(want)) {
    const html = fs.readFileSync(`${OUT}${files[name] ?? name}.html`, 'utf8');
    all[name] = await page.evaluate(({ html, css, sel }) => { R.innerHTML = `<style>${css}</style><style>*,*::before,*::after{animation:none!important;transition:none!important}.scroller{width:100%;height:100%;overflow:hidden}.sf10-list,.xl-scroll,.rank-scroll{overflow:hidden!important}.xl-scroll{scrollbar-gutter:auto!important}</style><div class="scroller"><div class="gf-root" data-theme="light"><div class="gf-body">${html}</div></div></div>`;
      const r1 = (n) => Math.round(n * 10) / 10; const out = { page: R.querySelector('.scroller').scrollHeight }; for (const s of sel) { const e = R.querySelector(s); if (!e) { out[s] = null; continue; } const r = e.getBoundingClientRect(); out[s] = [r1(r.x), r1(r.y), r1(r.width), r1(r.height)]; } return out; }, { html, css, sel });
  }
  await b.close(); fs.writeFileSync(__dirname + '/boxes.json', JSON.stringify(all)); for (const [k, v] of Object.entries(all)) console.log(k, JSON.stringify(v));
})();
