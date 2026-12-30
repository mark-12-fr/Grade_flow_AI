const fs = require('fs'); const path = require('path'); const { flattenCss, grabHtml } = require('./page-fns.cjs');
const OUT = '/home/user/Grade_flow_AI/video/src/captured';
exports.OUT = OUT;
exports.snapper = (page) => async (name) => { const d = await page.evaluate(grabHtml); fs.writeFileSync(path.join(OUT, `${name}.html`), d.html); await page.screenshot({ path: `${__dirname}/look/snap-${name}.png` }); console.log('snap', name, Math.round(d.html.length / 1024) + 'KB', 'page', d.height, 'scroll', d.scrollY, JSON.stringify(d.scrolls)); };
exports.css = async (page, name) => fs.writeFileSync(path.join(OUT, name), await page.evaluate(flattenCss));
exports.noToast = async (page) => { const b = page.locator('.toast .toast-close'); if (await b.isVisible().catch(() => false)) await b.click(); await page.waitForTimeout(450); };
/** Puts a saved workspace into this browser for the signed-in (fictional) teacher, then reloads. */
exports.putState = async (page, state) => { await page.evaluate((s) => new Promise((ok) => { const r = indexedDB.open('gradeflow', 1); r.onsuccess = () => { const t = r.result.transaction('state', 'readwrite'); t.objectStore('state').put(s, 'app:00000000-0000-4000-8000-000000000091'); t.oncomplete = () => ok(); }; }), state); };
