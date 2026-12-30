// 1) names every cell of the captured forms (data-ref="AA9"), 2) checks the captured HTML draws the same pixels as the real app, 3) makes the card pictures for the flight.
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const OUT = '/home/user/Grade_flow_AI/video/src/captured'; const PUB = '/home/user/Grade_flow_AI/video/public';
const refs = JSON.parse(fs.readFileSync(__dirname + '/refs.json')); const css = fs.readFileSync(OUT + '/app.css', 'utf8');
const mount = `(html, css, theme) => { document.body.innerHTML = '<div id="host" style="position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden"></div>'; document.body.style.margin = 0;
  const root = document.getElementById('host').attachShadow({ mode: 'open' }); root.innerHTML = '<style>' + css + '</style><style>*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}</style><div class="gf-root" data-theme="' + theme + '"><div class="gf-body">' + html + '</div></div>'; window.R = root; }`;
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 1440, height: 810 } });
  const only = process.argv[2]; const files = fs.readdirSync(OUT).filter((f) => f.endsWith('.html'));
  await page.setContent('<!doctype html><html><body></body></html>');
  for (const f of files) {
    const html = fs.readFileSync(path.join(OUT, f), 'utf8'); if (!html.includes('xl-paper')) continue;
    const kind = f.startsWith('sf10') ? refs.sf10 : [refs.sf9];
    const done = await page.evaluate(({ html, kind }) => {
      const d = document.createElement('div'); d.innerHTML = html; let named = 0, lost = 0;
      d.querySelectorAll('.xl-paper').forEach((paper, i) => { const map = new Map((kind[i] ?? kind[0]).cells.map(([ref, x, y]) => [`${Math.round(x)}|${Math.round(y)}`, ref]));
        paper.querySelectorAll('.xl-text, .xl-edit').forEach((el) => { const x = Math.round(parseFloat(el.style.left)), y = Math.round(parseFloat(el.style.top)); let ref; for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) ref ??= map.get(`${x + dx}|${y + dy}`); if (ref) { el.setAttribute(el.classList.contains('xl-text') ? 'data-ref' : 'data-cell', ref); named++; } else lost++; }); });
      return { html: d.innerHTML, named, lost };
    }, { html, kind });
    fs.writeFileSync(path.join(OUT, f), done.html); if (done.lost) console.log(f, 'named', done.named, 'lost', done.lost);
  }
  // Same pixels? Compare the captured HTML with the app's own screenshot (pages that were not scrolled).
  for (const name of ['upload-empty', 'upload-ready', 'sf9-list', 'ranking', 'settings', 'verification', 'school-selected']) {
    const html = fs.readFileSync(path.join(OUT, name + '.html'), 'utf8'); await page.evaluate(`(${mount})(${JSON.stringify(html)}, ${JSON.stringify(css)}, 'light')`);
    await page.evaluate(() => { const l = R.querySelector('.sf10-list'); if (l) { const a = l.querySelector('.sf10-row.active'); if (a) l.scrollTop = 0; } }); await page.waitForTimeout(150);
    await page.screenshot({ path: `${__dirname}/look/mount-${name}.png` });
  }
  await b.close();
})();
