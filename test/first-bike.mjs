// Check the no-bike route from the device screen with empty browser storage.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { priceOf } from '../src/garage.js';
import { START_CHANGE } from '../src/purse.js';

const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + process.cwd() + '/dist/Cycletropolis.html?q=low&still');
  await page.waitForFunction(() => window.RS, null, { timeout: 90000 });
  const simulate = () => page.evaluate(() => {
    RS.go('set');
    document.querySelector('[data-o=dev]').click();
    document.querySelector('[data-do=simride]').click();
  });
  await page.evaluate(() => RS.hold(true));
  const purse = () => page.evaluate(() => [RS.purse.c, RS.purse.b]);
  assert.deepEqual(await purse(), [START_CHANGE, []]);
  await simulate();
  await page.waitForFunction(() => document.querySelector('.shr.ready'), null, { timeout: 60000 });
  assert.equal(await page.evaluate(() => !!RS.ride), false);
  await page.evaluate(() => {
    RS.room.run(3, .1);
    RS.room.go('regular');
    RS.room.run(4, .1);
    RS.room.buy();
    RS.room.run(4, .1);
  });
  assert.deepEqual(await purse(), [START_CHANGE - priceOf('regular'), ['regular']]);
  await page.keyboard.press('Escape');
  await simulate();
  assert.equal(await page.evaluate(() => !!RS.ride && !RS.room.open), true);
  assert.deepEqual(errors, []);
  console.log('First bike purchase and simulated ride passed');
} finally {
  await browser.close();
}
