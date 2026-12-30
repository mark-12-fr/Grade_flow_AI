// Pictures of the 16 real report cards (grades left out: they fly in), for the 3D scene. Maria Clara's is larger for the close-up.
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const V = path.resolve(__dirname, '../..'); const forms = JSON.parse(fs.readFileSync(V + '/src/captured/forms.json')); const html = fs.readFileSync(V + '/src/captured/sf9-maria-full.html', 'utf8');
const rows = [9, 10, 11, 12, 13, 16, 17, 18, 19, 31, 36, 37, 39, 40, 42, 44, 45, 46]; const grades = rows.flatMap((r) => [`AA${r}`, `AC${r}`, `AD${r}`]);
// What the class record does not hold yet (observed values) and what is worked out later (averages) is still blank at this point of the story.
[51, 53, 56, 59, 62, 66, 69].forEach((r) => 'MNOP'.split('').forEach((c) => grades.push(c + r))); grades.push('AD24', 'AD50');
const FONTS = ['Carlito-Regular:Carlito:400', 'Carlito-Bold:Carlito:700', 'LiberationSans-Regular:Liberation Sans:400', 'LiberationSans-Bold:Liberation Sans:700'].map((s) => { const [f, n, w] = s.split(':'); return `@font-face{font-family:"${n}";font-weight:${w};src:url(data:font/ttf;base64,${fs.readFileSync(`${V}/public/fonts/${f}.ttf`).toString('base64')})}`; }).join('');
(async () => {
  const b = await chromium.launch(); fs.mkdirSync(V + '/public/tex', { recursive: true }); const names = Object.keys(forms.texts); const sizes = [];
  await Promise.all([0, 1, 2, 3].map(async (lane) => {
    const shots = names.map((n, i) => ({ n, i })).filter(({ i }) => i % 4 === lane); const pages = {};
    for (const { n, i } of shots) {
      const dpr = n.startsWith('Santos') ? 2.6 : 1.1; const page = pages[dpr] ??= await (await b.newContext({ viewport: { width: 1288, height: 874 }, deviceScaleFactor: dpr })).newPage();
      await page.setContent(`<style>${FONTS}body{margin:0}.xl-paper{position:relative;background:#fff;color:#000;overflow:hidden;width:1288px!important;height:874px!important;transform:none!important}.xl-paper>*{position:absolute}.xl-line{background:#000}.xl-box{overflow:hidden}.xl-text{display:flex;overflow:visible;line-height:1.12;box-sizing:border-box}</style><div id="x"></div>`);
      await page.evaluate(({ html, own, grades }) => { const d = new DOMParser().parseFromString(html, 'text/html'); const p = d.querySelector('.xl-paper'); p.querySelectorAll('.xl-selected,.xl-input').forEach((e) => e.remove()); p.querySelectorAll('[data-ref]').forEach((e) => { const r = e.dataset.ref; e.textContent = grades.includes(r) ? '' : own[r] ?? ''; }); document.getElementById('x').appendChild(document.importNode(p, true)); return document.fonts.ready; }, { html, own: forms.texts[n], grades });
      await page.waitForTimeout(120); const file = `${V}/public/tex/card-${String(i).padStart(2, '0')}.jpg`; await page.screenshot({ path: file, type: 'jpeg', quality: 88 }); sizes.push(`${i}:${Math.round(fs.statSync(file).size / 1024)}KB`);
    }
  }));
  await b.close(); console.log(names.length, 'cards', sizes.join(' '));
})();
