const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({...devices['iPhone 13'], permissions: ['clipboard-read', 'clipboard-write']});
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8765/herding-cats/c/bread_loaf/?c=print#A5R0-000-FMG', {waitUntil: 'networkidle'});
  const before = await p.evaluate(() => { const r = document.getElementById('code').getBoundingClientRect(); const b = document.getElementById('copy').getBoundingClientRect(); return [Math.round(r.height), Math.round(b.width)]; });
  await p.click('#copy');
  await p.waitForTimeout(200);
  const after = await p.evaluate(() => { const r = document.getElementById('code').getBoundingClientRect(); const b = document.getElementById('copy'); return [Math.round(r.height), Math.round(b.getBoundingClientRect().width), b.textContent, document.getElementById('copied').textContent]; });
  await p.locator('#code').screenshot({path: '/tmp/shots2/code-copied.png'});
  const clip = await p.evaluate(() => navigator.clipboard.readText().catch(e => 'ERR ' + e));
  await p.waitForTimeout(4200);
  const reset = await p.evaluate(() => [document.getElementById('copy').textContent, document.getElementById('copied').textContent]);
  console.log('box h/btn w before', before, 'after', after, 'clipboard', clip, 'reset', reset, errs);
  await b.close();
})();
