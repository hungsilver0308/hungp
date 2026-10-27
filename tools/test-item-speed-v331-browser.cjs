const fs = require('fs'), path = require('path'), cp = require('child_process'), assert = require('node:assert/strict');
const {chromium} = require(path.resolve(path.dirname(process.execPath), '../node_modules/playwright'));
const root = path.join(__dirname, '..'), live = process.argv.includes('--live');
async function run(browser, baseline = false) {
 const context = await browser.newContext({viewport: {width: 1440, height: 900}}), page = await context.newPage(), errors = [];
 page.on('pageerror', e => errors.push(e.message));
 if (!live || baseline) await page.route('https://hungp.pages.dev/**', route => {
  const p = new URL(route.request().url()).pathname;
  if (p === '/' || p === '/assets/game.hungp-v294.js') {
   const body = baseline && p.includes('/assets/') ? cp.execFileSync('git', ['show', 'af4503a:assets/game.hungp-v294.js'], {cwd: root, maxBuffer: 20000000}) : fs.readFileSync(path.join(root, p === '/' ? 'index.html' : p.slice(1)));
   return route.fulfill({contentType: p === '/' ? 'text/html' : 'text/javascript', body});
  }
  return route.continue();
 });
 await page.goto('https://hungp.pages.dev/', {waitUntil: 'domcontentloaded'});
 await page.waitForFunction(() => typeof window.calc === 'function' && typeof window.newSave === 'function', null, {timeout: 45000});
 if (!baseline) await page.waitForFunction(() => window.VLI_ITEM_SPEED_CAP?.version === 331, null, {timeout: 45000});
 const result = await page.evaluate(() => {
  stopGameLoop(); closeModal(true); S = newSave(); S.fac = 'gaibang'; S.lvl = 200; S.sk = {}; S.ride = true;
  // Isolate item arithmetic from faction/requirements; use actual collectors and growth formulas.
  canEquip = () => true;
  const id = key => ATTR_ID[key], row = (key, v) => ({a: id(key), p: [v, 0, 0]});
  const make = (d, extras = {}) => ({uid: 'speed-' + d, n: 'Kiểm thử tốc độ', d, k: 2, s: 0, lvl: 150, base: [], mag: [], req: [], enh: 0, plv: 0, ...extras});
  const horse = make(10, {base: [[id('fastwalkrun_p'), 80, 80], [id('attackspeed_v'), 80, 80], [id('castspeed_v'), 80, 80], [id('lifemax_v'), 500, 500]], enh: 10, plv: 10, hlv: 20});
  const boot = make(5, {base: [[id('fastwalkrun_p'), 80, 80], [id('lifemax_v'), 200, 200]], enh: 10, plv: 10});
  const weapon = make(0, {base: [[id('attackspeed_v'), 60, 60], [id('castspeed_v'), 60, 60], [id('strength_v'), 20, 20]], mag: [row('attackspeed_yan_v', 60), row('castspeed_yan_v', 60)], leg: true, enh: 10, plv: 10});
  const equipment = {horse, boot, weapon};
  Object.values(equipment).forEach(capItemStats);
  S.eq = equipment;
  const raw = JSON.stringify(equipment), on = calc().A;
  const tooltips = Object.fromEntries(Object.entries(equipment).map(([key, item]) => [key, itemLines(item)]));
  const immutable = JSON.stringify(equipment) === raw;
  S.ride = false; const off = calc().A; S.ride = true;
  const originalBook = thanMaCollectionAttr;
  thanMaCollectionAttr = attrs => {originalBook(attrs); addAttr(attrs, 'fastwalkrun_p', [25, 0, 0]);};
  const withBook = calc().A.fastwalkrun_p[0]; thanMaCollectionAttr = originalBook;
  // Values below the cap and penalties must retain native results.
  const small = make(0, {base: [[id('attackspeed_v'), 20, 20], [id('castspeed_v'), -20, -20]], enh: 5});
  S.eq = {weapon: small}; const below = calc().A;
  // Exercise actual taming level growth with non-speed fields intact.
  const training = make(10, {base: [[id('fastwalkrun_p'), 80, 80], [id('lifemax_v'), 500, 500]], hlv: 0, hxp: 0});
  S.eq = {horse: training}; R.quiet = true; R.P = calc();
  horseGainXp(1e9); const trained = calc().A, level = training.hlv;
  // All eleven slot types support independent physical/magic attack caps.
  const slots = Array.from({length: 11}, (_, d) => {
   const item = make(d, {base: [[id('attackspeed_v'), 80, 80], [id('castspeed_v'), 80, 80]], enh: 10, plv: 10});
   S.eq = {[d === 10 ? 'horse' : d === 5 ? 'boot' : 'weapon']: item};
   const a = calc().A; return [d, a.attackspeed_v?.[0], a.castspeed_v?.[0]];
  });
  return {version: window.VLI_ITEM_SPEED_CAP?.version || 330, on, off, tooltips, immutable, below, trained, level, slots, withBook};
 });
 assert.deepEqual(errors, []); await context.close(); return result;
}
(async () => {
 const browser = await chromium.launch({channel: 'msedge', headless: true});
 try {
  const old = live ? null : await run(browser, true), now = await run(browser);
  assert.equal(now.version, 331); assert.equal(now.immutable, true);
  assert.equal(now.on.fastwalkrun_p[0], 200); assert.equal(now.off.fastwalkrun_p[0], 100);
  assert.equal(now.on.attackspeed_v[0], 200); assert.equal(now.on.castspeed_v[0], 200);
  assert.equal(now.withBook, 225, 'Bonuses outside items remain uncapped');
  assert(now.on.attackspeed_yan_v[0] > 0 && now.on.attackspeed_yan_v[0] <= 100);
  for (const [d, attack, cast] of now.slots) {assert.equal(attack, 100, 'Attack slot ' + d); assert.equal(cast, 100, 'Cast slot ' + d);}
  assert.equal(now.below.attackspeed_v[0], 28); assert.equal(now.below.castspeed_v[0], old ? old.below.castspeed_v[0] : 0);
  assert.equal(now.level, 20); assert.equal(now.trained.fastwalkrun_p[0], 100);
  const speed = key => /^(fastwalkrun|attackspeed|castspeed)(_yan)?_[pv]$/.test(key);
  if (old) {
   for (const key of ['on', 'off', 'trained', 'below']) {
    const strip = a => Object.fromEntries(Object.entries(a).filter(([name]) => !speed(name)));
    assert.deepEqual(strip(now[key]), strip(old[key]), 'Non-speed attributes changed: ' + key);
   }
   assert(old.on.fastwalkrun_p[0] > now.on.fastwalkrun_p[0]);
  }
  for (const lines of Object.values(now.tooltips)) {
   assert(lines.some(([, text]) => text.includes('tối đa 100%/món')));
   for (const [, text] of lines.filter(([, text]) => text.includes('tối đa 100%/món'))) assert(!/\b(1[1-9]\d|[2-9]\d\d)\s*%/.test(text), text);
  }
  console.log(JSON.stringify({version: now.version, mountedMovement: now.on.fastwalkrun_p[0], onFootMovement: now.off.fastwalkrun_p[0], physicalSpeed: now.on.attackspeed_v[0], castSpeed: now.on.castspeed_v[0], slots: now.slots.length, tamingLevel: now.level, sourceUnchanged: now.immutable, nonSpeedRegression: old ? 'identical to v330' : 'covered locally', tooltips: now.tooltips}));
 } finally {await browser.close();}
})().catch(e => {console.error(e.stack); process.exitCode = 1;});
