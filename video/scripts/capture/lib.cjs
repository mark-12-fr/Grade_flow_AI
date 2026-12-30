const { chromium } = require('playwright');
const APP = 'http://localhost:3210';
const DATA = '/home/user/Grade_flow_AI/video/data';
async function open({ width = 1440, height = 900, dpr = 1, theme = 'light', splash = false } = {}) {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr, acceptDownloads: true, locale: 'en-PH', timezoneId: 'Asia/Manila' });
  await context.addInitScript(({ theme, splash }) => { try { localStorage.setItem('theme', theme); localStorage.setItem('gf-intro-seen', '1'); if (!splash) sessionStorage.setItem('gf-splash', '1'); } catch {} }, { theme, splash });
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  return { browser, context, page };
}
async function signIn(page) {
  await page.goto(APP + '/login'); await page.waitForSelector('input[type=email]');
  await page.fill('input[type=email]', 'rosa.lim@bagongumaga.edu.ph'); await page.fill('input[autocomplete="current-password"]', 'local-only-91');
  await page.click('button[type=submit]'); await page.waitForURL('**/k8m2q7'); await page.waitForSelector('#browse-sf9');
}
async function uploadSf9(page, file) {
  await page.setInputFiles('#file-upload', file); await page.waitForSelector('#file-info', { timeout: 60000 });
}
const go = async (page, slug) => { await page.click(`a[href="/${slug}"]`); await page.waitForURL('**/' + slug); await page.waitForTimeout(700); };
module.exports = { open, signIn, uploadSf9, go, APP, DATA };
