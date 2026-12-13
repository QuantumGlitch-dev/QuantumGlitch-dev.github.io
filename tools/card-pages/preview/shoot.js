const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const desk = {viewport: {width: 1280, height: 860}, deviceScaleFactor: 2};
  const runs = [
    ['phone-print', devices['iPhone 13'], '/herding-cats/c/bread_loaf/?c=print#A5R0-000-FMG'],
    ['phone-ask', devices['Pixel 7'], '/herding-cats/c/bread_flour/?c=ask#A5R0-000-FMG'],
    ['phone-thanks', devices['iPhone SE'], '/herding-cats/c/bread_royal/?c=thanks#A5R0-000-FMG'],
    ['phone-box', devices['iPhone 13'], '/herding-cats/c/bread_croissant/?c=box#AN80-000-FMR'],
    ['phone-holo', devices['iPhone 13'], '/herding-cats/c/bread_rosette/?c=box#AN80-000-FMR'],
    ['phone-gift', devices['iPhone 13'], '/herding-cats/gift/bread/?c=gift#A420-G15Z-8M03-X61D-06R-4R0'],
    ['phone-nocode', devices['iPhone 13'], '/herding-cats/c/bread_twins/'],
    ['desk-print', desk, '/herding-cats/c/bread_loaf/?c=print#A5R0-000-FMG'],
    ['desk-box', desk, '/herding-cats/c/bread_croissant/?c=box#AN80-000-FMR'],
    ['desk-gift', desk, '/herding-cats/gift/bread/?c=gift#A420-G15Z-8M03-X61D-06R-4R0'],
  ];
  for (const [name, dev, path] of runs) {
    const ctx = await b.newContext({...dev});
    const p = await ctx.newPage();
    const errs = [];
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('pageerror', e => errs.push(String(e)));
    p.on('requestfailed', r => errs.push('FAILED ' + r.url()));
    p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
    await p.goto('http://localhost:8765' + path, {waitUntil: 'networkidle'});
    await p.waitForTimeout(300);
    await p.screenshot({path: `/tmp/shots2/${name}.png`, fullPage: false});
    await p.screenshot({path: `/tmp/shots2/${name}-full.png`, fullPage: true});
    const info = await p.evaluate(() => {
      const f = document.querySelector('.front');
      return {kick: document.getElementById('kick').textContent, code: document.getElementById('codeV').textContent,
        codeShown: !document.getElementById('code').hidden,
        front: f ? [f.naturalWidth, f.naturalHeight, Math.round(f.getBoundingClientRect().width), f.complete] : null,
        ios: document.getElementById('toIos').href,
        note: document.getElementById('note').hidden ? '' : document.getElementById('note').textContent};
    });
    console.log(name, JSON.stringify(info), errs.length ? 'ERRORS ' + errs.join(' | ') : '');
    await ctx.close();
  }
  await b.close();
})();
