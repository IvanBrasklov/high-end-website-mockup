// Screenshot one element of a page at desktop, hover and phone sizes.
// Usage: node shot.js <page.html> "<css selector>" <output dir>
const path = require('path');
const { chromium } = require('playwright');
const [page = 'index.html', sel = 'body', out = '.'] = process.argv.slice(2);
const repo = path.resolve(__dirname, '../../../..');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('file://' + path.join(repo, page));
  await p.waitForTimeout(1500);
  const el = await p.$(sel);
  if (!el) { console.error('No element matches ' + sel); await b.close(); process.exit(1); }
  await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(800);
  await el.screenshot({ path: path.join(out, 'desktop.png') });
  const box = await el.boundingBox();
  await p.mouse.move(box.x + Math.min(box.width * .4, 500), box.y + Math.min(box.height * .2, 120));
  await p.waitForTimeout(700);
  await el.screenshot({ path: path.join(out, 'hover.png') });
  await p.mouse.move(0, 0);
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(600);
  await (await p.$(sel)).screenshot({ path: path.join(out, 'mobile.png') });
  await b.close();
  console.log('Saved desktop.png, hover.png and mobile.png in ' + path.resolve(out));
})();
