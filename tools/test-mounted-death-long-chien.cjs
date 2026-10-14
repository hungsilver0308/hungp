const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const bundle = fs.readFileSync(path.join(root, 'assets/game.hungp-v158.js'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'js/horse-death-assets.json')));
function fn(name, next) {
  return bundle.slice(bundle.indexOf(`function ${name}(`), bundle.indexOf(`function ${next}(`, bundle.indexOf(`function ${name}(`)));
}
async function main() {
  const draw = [];
  const images = new Map();
  const ctx = { window: {}, location: { origin: 'https://hungp.pages.dev' }, console };
  let pos = bundle.indexOf('window.JXLOOK=');
  vm.runInNewContext(bundle.slice(pos, bundle.indexOf(';', pos) + 1), ctx);
  pos = bundle.indexOf('window.JFX=');
  vm.runInNewContext(bundle.slice(pos, bundle.indexOf(';', pos) + 1), ctx);
  const getImage = url => {
    if (!images.has(url)) images.set(url, { url, complete: true, naturalWidth: 100 });
    return images.get(url);
  };
  Object.assign(ctx, {
    fetch: async () => ({ ok: true, json: async () => manifest }),
    nf: image => image.complete && image.naturalWidth > 0,
    z: getImage, Yf: () => .8, xf: sprite => Math.min(3.2, sprite.n * sprite.ms / 1000), u: (n, a, b) => Math.max(a, Math.min(b, n)),
    R: { drawImage: image => draw.push(image.url) },
    HQlayer: () => { throw Error('Live horse overlay used during death'); },
    setTimeout() {},
  });
  Object.assign(ctx.window, { img: getImage, imageReady: ctx.nf, setInterval: callback => setImmediate(callback), clearInterval: clearImmediate });
  ctx.nm = ctx.window.JXLOOK;
  ctx.am = { 头部: 0, 发型: 1, 肩膀: 4, 躯体: 5, 左手: 6, 右手: 7, 左手武器: 8, 右手武器: 9, 马前: 12, 马中: 13, 马后: 14 };
  ctx.om = Object.fromEntries(Object.entries(ctx.am).map(([key, value]) => [value, key]));
  ctx.sm = { 头部: 'helm', 发型: 'helm', 肩膀: 'armor', 躯体: 'armor', 左手: 'armor', 右手: 'armor', 左手武器: 'weapon', 右手武器: 'weapon', 马前: 'horse', 马中: 'horse', 马后: 'horse' };
  ctx.cm = (sex, ref) => ref.startsWith('m:') ? 'm/' + ref.slice(2) : sex + '/' + ref;
  ctx.ym = { st: 120, run: 85 };
  vm.runInNewContext(fn('vm', 'bm').split('var ym=')[0], ctx);
  vm.runInNewContext(fn('xm', 'Sm'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/horse-death-v23-2.js'), 'utf8'), ctx);
  await new Promise(resolve => setImmediate(resolve));
  await new Promise(resolve => setImmediate(resolve));
  const api = ctx.window.__vliHorseDeathV235;
  assert.equal(api.status().merged, true);
  assert.equal(api.status().mountedDeathSheets, 126);
  assert.equal(api.status().missingRows.length, 0);
  let renders = 0;
  for (const sex of ['m', 'f']) for (const [kind, entry] of Object.entries(manifest.rows)) {
    for (const sheet of Object.values(entry.layers)) {
      const png = fs.readFileSync(path.join(root, sheet.path));
      assert.equal(png.readUInt32BE(16), sheet.meta[0] * sheet.meta[4]);
      assert.equal(png.readUInt32BE(20), sheet.meta[1] * sheet.meta[5]);
    }
    const config = { sx: sex, ride: 1, key: 'hero', rows: { horse: 8, helm: 1, armor: 1, weapon: 0 }, asc: ctx.nm.assoc[sex]['空手'][1] };
    ctx.j = { jx: config };
    ctx.I = { eq: { horse: { k: 7, spr: `horse${kind.padStart(3, '0')}.spr` } } };
    assert.equal(api.resolveRow(config, ctx.I.eq.horse), entry.row);
    const before = JSON.stringify(config);
    for (let direction = 0; direction < 8; direction++) {
      draw.length = 0;
      assert.ok(ctx.xm('die', direction, .4, 100, 100, 1, 1, 'hero', true));
      for (const sheet of Object.values(entry.layers)) assert.ok(draw.includes(`https://hungp.pages.dev/${sheet.path}`), `${sex}/${kind}/${direction} missing ${sheet.ref}`);
      assert.ok(draw.some(url => url.includes('_bd_002_de01')), 'Equipped rider death layer missing');
      assert.equal(JSON.stringify(config), before, 'Death mutated live mount config');
      renders++;
    }
  }
  const config = ctx.j.jx;
  assert.equal(api.resolveRow(config, { k: 35, spr: 'horse009.spr' }), 334, 'Item kind incorrectly treated as sprite ID');
  const fallbackImage = getImage('https://hungp.pages.dev/img/jx/m/vli_pc_k75_hb_die.png');
  fallbackImage.complete = false;
  assert.equal(api.renderRow(config, { spr: 'horse075.spr' }), 334, 'Loading sprite must use preloaded fallback');
  fallbackImage.complete = true;
  config.rows.horse = 23;
  ctx.nm.tabs[config.sx].马中[23] = { 骑马站立: 'm:ma_hb_035_rd01' };
  assert.equal(api.resolveRow(config, null), 335, 'AI rendered mount row not resolved');

  let originalProcCalls = 0, parentCalls = 0;
  ctx.window.R = { fx: [], quiet: false };
  ctx.window.H = { x: 0, y: 100 };
  ctx.window.skillFx = () => parentCalls++;
  ctx.window.skillEventFx = () => originalProcCalls++;
  ctx.localStorage = { getItem: () => null };
  ctx.Image = class { set src(url) { this.naturalWidth = 100; this.naturalHeight = 100; this.onload(); } };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/cai-bang-long-chien-fx.js'), 'utf8'), ctx);
  const hit = ctx.window.JFX.m[166].hit;
  for (let direction = 0; direction < 16; direction++) {
    const origin = { x: 0, y: 0 };
    const target = { x: Math.cos(direction * Math.PI / 8) * 200, y: Math.sin(direction * Math.PI / 8) * 200 };
    ctx.window.R.fx.length = 0;
    ctx.window.skillFx(origin, target, { id: 357 });
    ctx.window.skillEventFx(target, { id: 357 }, null, origin);
    const missiles = ctx.window.R.fx.filter(event => event.k === 'mis');
    assert.equal(missiles.length, 1, 'Duplicate native player-to-target proc');
    const missile = missiles[0];
    assert.equal(missile.hit, hit, 'Must share Phi Long collision sprite');
    assert.ok((missile.x1 - missile.x2) * (target.x - origin.x) + (missile.y1 - missile.y2) * (target.y - 14 - (origin.y - 20)) > 0, 'Dragon spawned on player side');
    ctx.j = ctx.window.R;
    vm.runInNewContext(fn('Cf', 'wf'), ctx);
    missile.t = 0;
    assert.equal(ctx.Cf(missile, missile.life), true);
    assert.equal(missile.k, 'boom');
    assert.equal(missile.s, hit);
  }
  assert.equal(parentCalls, 16, 'Phi Long parent renderer replaced');
  assert.equal(originalProcCalls, 0);
  ctx.window.skillEventFx({ x: 1, y: 2 }, { id: 372 });
  assert.equal(originalProcCalls, 1, 'Other skills changed');
  console.log(`PASS: ${renders} mounted death renders, 126 PNG dimensions, sprite/fallback/AI mapping, 16 dragon directions and native collision transitions.`);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
