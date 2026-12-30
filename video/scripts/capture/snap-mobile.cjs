const { open, signIn } = require('./lib.cjs'); const { snapper, css, noToast, putState } = require('./shared.cjs'); const fs = require('fs');
(async () => {
  const state = JSON.parse(fs.readFileSync(__dirname + '/state-complete.json'));
  const { browser, page } = await open({ width: 390, height: 844 }); const snap = snapper(page);
  await signIn(page); await page.waitForTimeout(500); await putState(page, state); await page.goto('http://localhost:3210/p6t3z8'); await page.waitForSelector('.xl-paper'); await page.waitForTimeout(6500);
  await css(page, 'app-mobile.css'); await snap('mobile-sf9');
  await page.goto('http://localhost:3210/backup-files'); await page.waitForSelector('.backup-files-card', { timeout: 15000 }); await page.waitForTimeout(600); await snap('mobile-backup');
  await page.goto('http://localhost:3210/m3b8k6'); await page.waitForSelector('.rank-table'); await page.waitForTimeout(900); await snap('mobile-ranking');
  await browser.close();
})();
