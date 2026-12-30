// The app's real CSS text (not the browser's re-serialised copy, which drops var() shorthands), with the media queries already decided for one window size.
const fs = require('fs'); const postcss = require('/home/user/Grade_flow_AI/video/node_modules/postcss'); const { open, signIn } = require('./lib.cjs');
const OUT = '/home/user/Grade_flow_AI/video/src/captured/';
(async () => {
  for (const [file, width, height] of [['app.css', 1440, 810], ['app-mobile.css', 390, 844]]) {
    const { browser, page } = await open({ width, height }); await page.goto('http://localhost:3210/login'); await page.waitForSelector('.auth-card');
    const text = await page.evaluate(async () => (await Promise.all([...document.styleSheets].filter((s) => s.href && s.href.startsWith(location.origin)).map((s) => fetch(s.href).then((r) => r.text())))).join('\n'));
    const root = postcss.parse(text); const queries = new Set(); root.walkAtRules('media', (r) => { queries.add(r.params); });
    const yes = await page.evaluate((qs) => Object.fromEntries(qs.map((q) => [q, matchMedia(q).matches])), [...queries]);
    const unwrap = (node) => node.walkAtRules('media', (r) => { if (yes[r.params]) r.replaceWith(r.nodes); else r.remove(); }); for (let i = 0; i < 4; i++) unwrap(root);
    root.walkAtRules(/font-face|import|charset/, (r) => { r.remove(); });
    root.walkRules((r) => { if (r.parent?.type === 'atrule' && /keyframes/.test(r.parent.name)) return; r.selectors = r.selectors.map((s) => s.replace(/(^|[\s>+~])(:root|html)(?=[\s:{[.>]|$)/g, '$1.gf-root').replace(/(^|[\s>+~])body(?=[\s:{[.>]|$)/g, '$1.gf-body')); });
    root.walkDecls((d) => { d.value = d.value.replace(/(-?\d*\.?\d+)(dvh|svh|lvh|vh)\b/g, (_, n) => `${+(n * height / 100).toFixed(3)}px`).replace(/(-?\d*\.?\d+)(dvw|vw)\b/g, (_, n) => `${+(n * width / 100).toFixed(3)}px`); });
    fs.writeFileSync(OUT + file, root.toString()); console.log(file, text.length, '->', root.toString().length, 'media', Object.values(yes).filter(Boolean).length + '/' + queries.size);
    await browser.close();
  }
})();
