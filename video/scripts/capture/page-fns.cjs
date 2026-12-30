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


module.exports = { flattenCss, grabHtml };
