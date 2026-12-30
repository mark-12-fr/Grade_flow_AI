const { open, signIn, uploadSf9, DATA, WORK } = require('./lib.cjs'); const { snapper, noToast } = require('./shared.cjs'); const fs = require('fs');
(async () => {
  const { browser, page } = await open({ width: 1440, height: 810 }); const snap = snapper(page);
  await signIn(page); await page.waitForTimeout(500); await noToast(page);
  await page.setInputFiles('#file-upload', { name: 'Grade 12 - All Strands.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: fs.readFileSync(DATA + '/school_list.xlsx') });
  await page.waitForSelector('#file-info', { timeout: 60000 }); await page.waitForTimeout(400); await snap('school-ready'); await noToast(page);
  await page.click('.step-link:nth-child(2)'); await page.waitForTimeout(1500);
  await page.click('details.sf10-edit summary'); await page.waitForTimeout(500); await page.click('.sf9-ai-item:first-child button'); await page.waitForSelector('.reading', { state: 'detached', timeout: 30000 }); await page.waitForTimeout(600); await noToast(page); await page.click('details.sf10-edit summary'); await page.waitForTimeout(500);
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300); await snap('school-list');
  await page.click('.sf10-check input'); await page.waitForTimeout(300); await snap('school-selected');
  const dl = page.waitForEvent('download', { timeout: 120000 });
  await page.click('.sf10-actions .btn:nth-of-type(1)'); await page.waitForFunction(() => /section [5-9] of/.test(document.querySelector('.sf10-actions').textContent), null, { timeout: 60000, polling: 20 }).catch(() => console.log('missed progress')); await snap('school-zipping');
  const file = await dl; await file.saveAs(WORK + '/school.zip'); console.log('zip', file.suggestedFilename()); await page.waitForTimeout(500); await snap('school-zipped'); await noToast(page);
  await page.click('a[href="/m3b8k6"]'); await page.waitForTimeout(1200); await snap('school-ranking');
  await browser.close();
})();
