const { open, signIn } = require('./lib.cjs'); const { snapper, noToast, putState } = require('./shared.cjs'); const { withSf10, G12 } = require('./sf10-data.cjs'); const fs = require('fs');
(async () => {
  const state = withSf10(JSON.parse(fs.readFileSync(__dirname + '/state-complete.json')), G12); fs.writeFileSync(__dirname + '/state-sf10.json', JSON.stringify(state));
  const { browser, page } = await open({ width: 1440, height: 810 }); const snap = snapper(page);
  await signIn(page); await page.waitForTimeout(500); await putState(page, state); await page.goto('http://localhost:3210/s7c1d4'); await page.waitForSelector('.xl-paper'); await page.waitForTimeout(900);
  await page.click('.sf10-row:nth-child(14) .sf10-row-main'); await page.waitForTimeout(1300); await snap('sf10-maria');
  const at = await page.evaluate(() => { const p = document.querySelectorAll('.xl-paper')[1]; const t = [...p.querySelectorAll('.xl-text')].find((e) => e.textContent === '91'); const s = document.querySelector('.xl-scroll'); const a = t.getBoundingClientRect(), b = s.getBoundingClientRect(); s.scrollTop += a.top - b.top - b.height / 2; return [t.textContent, Math.round(s.scrollTop), s.scrollHeight]; }); console.log('91 on the SF10', at);
  await page.waitForTimeout(300); await snap('sf10-maria-91');
  for (const [n, name] of [[1, 'sf10-maria.pdf']]) { const d = page.waitForEvent('download'); await page.click('.sf10-actions .btn:nth-of-type(' + n + ')'); const f = await d; await f.saveAs(__dirname + '/' + name); console.log('pdf', f.suggestedFilename()); await noToast(page); }
  await page.click('.step-link:nth-child(2)'); await page.waitForSelector('.xl-paper'); await page.waitForTimeout(700); await page.click('.sf10-row:nth-child(14) .sf10-row-main'); await page.waitForTimeout(900);
  const d = page.waitForEvent('download'); await page.click('.sf10-actions .btn:nth-of-type(1)'); const f = await d; await f.saveAs(__dirname + '/sf9-maria.pdf'); console.log('pdf', f.suggestedFilename()); await page.waitForTimeout(500); await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400); await snap('sf9-downloaded');
  await browser.close();
})();
