import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
});
try {
  const p = await browser.newPage();
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.goto('file://' + process.cwd() + '/dist/GrandCyclissimo.html?q=low&still');
  await p.waitForFunction(() => window.GC, null, {timeout:90000});
  await p.evaluate(() => { GC.hold(true); GC.go('set'); });
  const link = p.getByRole('button', {name:'Credits',exact:true});
  await link.click();
  const dialog = p.locator('#credits');
  await dialog.waitFor();
  const text = await dialog.textContent();
  for (const f of ['LICENSE','node_modules/three/LICENSE','assets/fonts/OFL-1.1.txt','assets/fonts/Apache-2.0.txt','assets/fonts/NOTICES.txt']) {
    assert.ok(text.includes(readFileSync(f,'utf8').trim()),f);
  }
  const courier=dialog.locator('svg');
  assert.equal(await courier.evaluate(el=>getComputedStyle(el).animationDuration),'0.68s');
  // Browser startup can stall the first animation frame on software rendering.
  // Keep the duration assertion above and observe the actual finished state.
  await p.waitForFunction(()=>document.querySelector('#credits svg')?.getAnimations()
    .some(a=>a.animationName==='dispatch'&&a.playState==='finished'),null,{timeout:5000});
  assert.equal(await courier.evaluate(el=>getComputedStyle(el).opacity),'0');
  await p.keyboard.press('Escape');
  await dialog.waitFor({state:'detached'});
  assert.ok(await link.evaluate(el=>el===document.activeElement));
  await p.setViewportSize({width:358,height:590});
  await p.emulateMedia({reducedMotion:'reduce'});
  await link.click();
  assert.equal(await courier.evaluate(el=>el.getAnimations().length),0);
  for (const summary of await dialog.locator('summary').all()) await summary.click();
  assert.ok(await dialog.locator('article').evaluate(el=>el.scrollWidth<=el.clientWidth));
  await dialog.getByRole('button',{name:'Close'}).click();
  await dialog.waitFor({state:'detached'});
  assert.deepEqual(errors,[]);
  console.log('Offline notices, focus, motion and narrow layout passed.');
} finally { await browser.close(); }
