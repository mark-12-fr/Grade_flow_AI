// Films the real app as live HTML + CSS ("snapshots"), so every screen stays sharp at any zoom in the film.
const fs = require('fs'); const path = require('path');
const { open, signIn, DATA } = require('./lib.cjs');
const OUT = '/home/user/Grade_flow_AI/video/src/captured';
const VIEW = { width: 1440, height: 810 };

/** Runs in the page: the app's own style rules that apply at this window size, with page-level selectors pointed at a wrapper. */
function flattenCss() {
  const vw = innerWidth / 100, vh = innerHeight / 100; const out = [];
  const fix = (css) => css
    .replace(/(^|[\s,{}])(:root|html)(?=[\s,{:[.])/g, '$1.gf-root').replace(/(^|[\s,{}>])body(?=[\s,{:.[])/g, '$1.gf-body')
    .replace(/(-?\d*\.?\d+)(dvh|svh|lvh|vh)\b/g, (_, n) => `${+(n * vh).toFixed(3)}px`).replace(/(-?\d*\.?\d+)(dvw|vw)\b/g, (_, n) => `${+(n * vw).toFixed(3)}px`);
  const walk = (rules) => { for (const r of rules) {
    if (r instanceof CSSMediaRule) { if (matchMedia(r.conditionText).matches) walk(r.cssRules); }
    else if (r instanceof CSSSupportsRule) { if (CSS.supports(r.conditionText)) walk(r.cssRules); }
    else if (r instanceof CSSFontFaceRule || r instanceof CSSImportRule) continue;
    else if (r instanceof CSSKeyframesRule) out.push(r.cssText);
    else out.push(fix(r.cssText));
  } };
  for (const sheet of document.styleSheets) { try { walk(sheet.cssRules); } catch { /* the web font sheet of another site */ } }
  return out.join('\n');
}

/** Runs in the page: the body as plain HTML, with what was typed or ticked written into it and pictures inlined. */
async function grabHtml() {
  document.querySelectorAll('input').forEach((el) => { if (el.type === 'checkbox') { el.toggleAttribute('checked', el.checked); if (el.indeterminate) el.setAttribute('data-indeterminate', ''); } else el.setAttribute('value', el.value); });
  document.querySelectorAll('select').forEach((el) => [...el.options].forEach((o) => o.toggleAttribute('selected', o.selected)));
  const clone = document.body.cloneNode(true);
  clone.querySelectorAll('script, .splash, next-route-announcer, link, noscript').forEach((el) => el.remove());
  const cache = {};
  for (const img of clone.querySelectorAll('img')) {
    const src = img.getAttribute('src'); if (!src || src.startsWith('data:')) continue;
    cache[src] ??= await fetch(src).then((r) => r.blob()).then((b) => new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); }));
    img.setAttribute('src', cache[src]);
  }
  clone.querySelectorAll('.xl-text').forEach((el, i) => el.setAttribute('data-i', i));
  return { html: clone.innerHTML, bodyClass: document.body.className, height: document.documentElement.scrollHeight, scrollY: window.scrollY, scrolls: [...document.querySelectorAll('.sf10-list, .xl-scroll, .rank-scroll')].map((e) => [e.className, e.scrollTop]) };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { browser, page } = await open({ ...VIEW });
  const index = {};
  const snap = async (name) => {
    const data = await page.evaluate(grabHtml);
    fs.writeFileSync(path.join(OUT, `${name}.html`), data.html);
    index[name] = { height: data.height, scrollY: data.scrollY, scrolls: data.scrolls };
    await page.screenshot({ path: `${__dirname}/look/snap-${name}.png` });
    console.log('snap', name, Math.round(data.html.length / 1024) + ' KB', 'page', data.height, 'scroll', data.scrollY);
  };
  const noToast = async () => { const b = page.locator('.toast .toast-close'); if (await b.isVisible().catch(() => false)) await b.click(); await page.waitForTimeout(450); };
  const step = async (n) => { await page.click(`.step-link:nth-child(${n})`); await page.waitForTimeout(900); };

  await signIn(page); await page.waitForTimeout(600); await noToast();
  fs.writeFileSync(path.join(OUT, 'app.css'), await page.evaluate(flattenCss));
  await snap('upload-empty');

  // Reading the file: hold the server's answer for a moment so the card can be copied while it is really running.
  await page.route('**/api/import', async (route) => { const res = await route.fetch(); await new Promise((r) => setTimeout(r, 1500)); await route.fulfill({ response: res }); });
  await page.setInputFiles('#file-upload', { name: 'Grade 12 HUMSS-A.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: fs.readFileSync(DATA + '/class_record.xlsx') });
  await page.waitForSelector('.reading'); await page.waitForTimeout(900); await snap('upload-reading');
  await page.waitForSelector('#file-info'); await page.waitForTimeout(500); await snap('upload-ready');
  const imported = await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('gradeflow', 1); r.onsuccess = () => { const q = r.result.transaction('state').objectStore('state').getAll(); q.onsuccess = () => ok(q.result); }; }));
  fs.writeFileSync(`${__dirname}/state-imported.json`, JSON.stringify(imported[0]));
  await noToast(); await page.unroute('**/api/import');

  // How the messy headers were read: the app's own mapping table.
  await page.goto('http://localhost:3210/v4n9x2'); await page.waitForSelector('.ai-mapping-table'); await page.waitForTimeout(900); await page.evaluate(() => { document.querySelector('.ai-notes').open = true; }); await page.waitForTimeout(500); await snap('verification');
  fs.writeFileSync(`${__dirname}/mapping.json`, JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.ai-mapping-table tbody tr')].map((r) => [...r.cells].map((c) => c.textContent)))));
  await page.goto('http://localhost:3210/k8m2q7'); await page.waitForSelector('#file-info'); await page.waitForTimeout(700);

  // SF9: Maria Clara, before anything is drafted.
  await step(2); await page.fill('.sf10-search input', 'Maria'); await page.waitForTimeout(300); await page.fill('.sf10-search input', ''); await page.waitForTimeout(400);
  await snap('sf9-list');
  await page.click('.sf10-row:nth-child(14) .sf10-row-main'); await page.waitForTimeout(1300); await snap('sf9-maria');

  // Auto-fill helper: the real job, paced by the app over about six seconds.
  await page.evaluate(() => window.scrollTo(0, 0)); await page.click('details.sf10-edit summary'); await page.waitForTimeout(700); await snap('sf9-helper');
  await page.click('.sf9-ai-item:first-child button'); await page.waitForTimeout(2600); await snap('sf9-deciding');
  await page.waitForSelector('.toast.show, .toast[class*=show]', { timeout: 20000 }).catch(() => {}); await page.waitForTimeout(3800); await snap('sf9-decided'); await noToast();
  await page.click('details.sf10-edit summary'); await page.waitForTimeout(600);
  await page.click('.sf10-row:nth-child(14) .sf10-row-main'); await page.waitForTimeout(1300); await snap('sf9-maria-full');

  // The missing grade: Juan Miguel, second quarter.
  await page.click('.sf10-row:nth-child(12) .sf10-row-main'); await page.waitForTimeout(1300); await snap('sf9-missing');
  const spot = await page.evaluate(() => { const m = document.querySelector('.xl-missing').getBoundingClientRect(); return { x: m.x + m.width / 2, y: m.y + m.height / 2 }; });
  await page.mouse.click(spot.x, spot.y); await page.waitForTimeout(200); await snap('sf9-missing-selected');
  await page.keyboard.type('89'); await page.waitForTimeout(150); await snap('sf9-missing-typing');
  await page.keyboard.press('Enter'); await page.waitForTimeout(900); await snap('sf9-missing-fixed');
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(500); await snap('sf9-complete');

  // Ranking, history, settings.
  await page.click('a[href="/m3b8k6"]'); await page.waitForTimeout(1000); await snap('ranking');
  await page.click('.profile-card'); await page.waitForTimeout(6500); await snap('settings');
  await page.click('a[href="/h9j4y2"]'); await page.waitForTimeout(900); await snap('history');
  const full = await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('gradeflow', 1); r.onsuccess = () => { const q = r.result.transaction('state').objectStore('state').getAll(); q.onsuccess = () => ok(q.result); }; }));
  fs.writeFileSync(`${__dirname}/state-complete.json`, JSON.stringify(full[0]));
  fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify({ view: VIEW, snaps: index }, null, 1));
  await browser.close();
})();
