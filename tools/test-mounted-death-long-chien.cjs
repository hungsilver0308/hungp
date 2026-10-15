const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const bundle = fs.readFileSync(path.join(root,fs.readFileSync(path.join(root,'index.html'),'utf8').match(/src="\.\/(assets\/game\.hungp-[^"?]+)/)[1]), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'js/horse-death-assets.json')));
function fn(name, next) {
  return bundle.slice(bundle.indexOf(`function ${name}(`), bundle.indexOf(`function ${next}(`, bundle.indexOf(`function ${name}(`)));
}
async function main() {
  const draw = [];
  const drawDetails = [];
  const rotations = [];
  const translations = [];
  const flips = [];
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
    R: { globalAlpha: 1, drawImage(image, ...coords) { draw.push(image.url); drawDetails.push({url:image.url,coords,alpha:this.globalAlpha}); }, save() {}, restore() {}, translate(x,y) { translations.push([x,y]); }, rotate(angle) { assert.ok(Number.isFinite(angle)); rotations.push(angle); }, scale(x,y) { assert.equal(x,-1); assert.equal(y,1); flips.push([x,y]); }, beginPath() {}, ellipse() {}, fill() {} },
    HQlayer: () => { throw Error('Live horse overlay used during death'); },
    setTimeout() {},
  });
  Object.assign(ctx.window, { img: getImage, imageReady: ctx.nf, setInterval: callback => setImmediate(callback), clearInterval: clearImmediate });
  pos = bundle.indexOf('window.JX_HORSE_ASSETS=');
  vm.runInNewContext(bundle.slice(pos, bundle.indexOf(';', pos) + 1), ctx);
  Object.assign(ctx.window.JXLOOK.sheets, ctx.window.JX_HORSE_ASSETS.sheets);
  for (const sex of ['m', 'f']) for (const layer of ['马前', '马中', '马后']) Object.assign(ctx.window.JXLOOK.tabs[sex][layer], ctx.window.JX_HORSE_ASSETS.tabs[sex][layer]);
  ctx.nm = ctx.window.JXLOOK;
  const extraStart = bundle.indexOf('const JX_HORSE_EXTRA_ROWS=');
  vm.runInNewContext(bundle.slice(extraStart, bundle.indexOf('if(im(),jxMergeExtraHorseRows()', extraStart)) + ';jxMergeExtraHorseRows();', ctx);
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
    const config = { sx: sex, ride: 1, key: 'hero', rows: { horse: entry.row, helm: 1, armor: 1, weapon: 0 }, asc: ctx.nm.assoc[sex]['空手'][1] };
    ctx.j = { jx: config };
    ctx.I = { eq: { horse: { k: 7, spr: `horse${kind.padStart(3, '0')}.spr` } } };
    assert.equal(api.resolveRow(config, ctx.I.eq.horse), entry.row);
    const before = JSON.stringify(config);
    for (let direction = 0; direction < 8; direction++) for (const deathTime of [0, .4, .8, 2]) {
      draw.length = 0; drawDetails.length = 0; rotations.length = 0;
      assert.ok(ctx.xm('die', direction, deathTime, 100, 100, 1, 1, 'hero', true));
      for (const sheet of Object.values(entry.layers)) {
        const url = `https://hungp.pages.dev/${sheet.path}`;
        assert.ok(draw.includes(url), `${sex}/${kind}/${direction} missing ${sheet.ref}`);
        const detail = drawDetails.find(frame => frame.url === url);
        if (deathTime === 0) assert.equal(detail.coords[0], 0, 'Native death must start on first frame');
        if (deathTime >= .8) assert.equal(detail.coords[0], (sheet.meta[4] - 1) * sheet.meta[0], 'Native death must reach and hold last frame');
      }
      assert.equal(rotations.length, 0, 'Native death must never be simulated by rotating a still');
      assert.ok(draw.some(url => url.includes('_bd_002_de01')), 'Equipped rider death layer missing');
      assert.equal(JSON.stringify(config), before, 'Death mutated live mount config');
      renders++;
    }
  }
  // Every live sprite must retain its actual row, regardless of inventory icon,
  // PC kNN ID, sex, direction, or whether death sheets have loaded.
  let liveRenders = 0;
  for (const sex of ['m', 'f']) for (const [row, states] of Object.entries(ctx.nm.tabs[sex].马中)) {
    if (!states['骑马站立']) continue;
    const config = { sx: sex, ride: 1, key: 'hero', rows: { horse: Number(row), helm: 1, armor: 1, weapon: 0 }, asc: ctx.nm.assoc[sex]['空手'][1] };
    ctx.j = { jx: config };
    ctx.I = { eq: { horse: { k: 34, spr: 'horse034.spr' } } };
    assert.equal(api.resolveRow(config, ctx.I.eq.horse), Number(row));
    assert.equal(api.renderState(config).native, false);
    let heldFrames;
    for (let direction = 0; direction < 8; direction++) for (const time of [0, .2, .45, .8, 1.6, 5]) {
      draw.length = 0; drawDetails.length = 0; rotations.length = 0;
      assert.ok(ctx.xm('die', direction, time, 100, 100, 1, .05, 'hero', true));
      const action = config.asc.st;
      for (const layer of ['马前', '马中', '马后']) {
        const ref = ctx.nm.tabs[sex][layer][row][action];
        const url = 'https://volamidle.pages.dev/img/jx/' + ctx.cm(sex, ref) + '.webp';
        assert.ok(draw.includes(url));
        const detail = drawDetails.find(draw => draw.url === url);
        assert.equal(detail.alpha, 1, 'Corpse must not fade');
        const sourceDir = direction >= 1 && direction <= 3 ? 2 : 6;
        assert.equal(detail.coords[1], sourceDir * detail.coords[3], 'Corpse must use a horizontal side-view sprite');
        assert.equal(detail.coords[6], detail.coords[2], 'Width changed');
        assert.equal(detail.coords[7], detail.coords[3], 'Height changed');
      }
      assert.ok(!draw.some(url => url.includes('vli_pc_k')), 'Live mount replaced by unrelated PC sprite');
      assert.equal(config.rows.horse, Number(row));
      assert.equal(rotations.length, 3, 'All mount layers must fall together');
      const angle = Math.PI;
      assert.equal(rotations[0], angle, 'No fall animation: must be on ground from first death frame');
      const horseFrames = drawDetails.filter(frame => frame.url.includes('/ma_hh_') || frame.url.includes('/ma_hb_') || frame.url.includes('/ma_ht_'));
      if (time === 0) heldFrames = JSON.stringify(horseFrames);
      assert.equal(JSON.stringify(horseFrames), heldFrames, 'Fallback horse must stay completely static');

      liveRenders++;
    }
  }

  // An icon numbered 036 does not identify the displayed camel/horse sprite.
  const config = ctx.j.jx;
  assert.equal(api.renderRow(config, { spr: 'horse036.spr' }), config.rows.horse);
  const nativeHorseApi = ctx.window.__vliHorseDeathV235;
  delete ctx.window.__vliHorseDeathV235;
  draw.length = 0;
  assert.ok(ctx.xm('die', 6, .4, 100, 100, 1, 1, 'hero', true));
  assert.ok(!draw.some(url => url.includes('vli_pc_k')), 'Manifest startup changed horse type');
  ctx.window.__vliHorseDeathV235 = nativeHorseApi;

  // Mounted AI associations omit asc.die: verify the actual AI draw branch
  // still calls xm instead of falling through to the unmounted renderer.
  let aiMountedDeathDraws = 0;
  const realXm = ctx.xm;
  ctx.xm = (...args) => { aiMountedDeathDraws++; return realXm(...args); };
  ctx.Jd = 1; ctx.N = { x: 0, y: 0 }; ctx.Qf = () => 0; ctx.dp = () => {};
  ctx.Ed = () => { throw Error('Mounted AI fell back to unmounted avatar'); };
  ctx.j.aiPlayers = [{ x:100,y:100,act:'die',dir:2,actT:5,dead:true,mounted:true,jx:config,attack:{},P:{},hp:0,max:1,lvl:1,name:'Test',animKey:'hero',scale:1 }];
  const aiStart = bundle.indexOf('window.__drawAIPlayers=');
  vm.runInNewContext(bundle.slice(aiStart, bundle.indexOf('try{Object.defineProperty(window,"AI_PLAYERS"',aiStart)),ctx);
  ctx.window.__drawAIPlayers(ctx.R,true);
  assert.equal(aiMountedDeathDraws,1);
  ctx.xm = realXm;

  let originalProcCalls = 0, parentCalls = 0;
  ctx.window.R = { fx: [], quiet: false };
  ctx.window.H = { x: 0, y: 100 };
  ctx.window.skillFx = () => parentCalls++;
  ctx.window.skillEventFx = () => originalProcCalls++;
  ctx.localStorage = { getItem: () => null };
  ctx.document = { createElement() { return { getContext() { return { drawImage() {}, getImageData() { return { data: new Uint8ClampedArray([255,180,80,255]) }; }, putImageData() {} }; }, toDataURL() { return 'data:image/png;base64,'; } }; } };
  ctx.Image = class { set src(url) { this.naturalWidth = 100; this.naturalHeight = 100; this.onload?.(); } };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/cai-bang-long-chien-fx.js'), 'utf8'), ctx);
  const hit = ctx.window.JFX.m[166].hit;
  ctx.sf=1.4;
  vm.runInNewContext(fn('Sf','Cf'),ctx);
  vm.runInNewContext(fn('wf','kf').split('var Tf=')[0],ctx);
  for (let direction = 0; direction < 16; direction++) {
    const origin = { x: 0, y: 0 };
    const target = { x: Math.cos(direction * Math.PI / 8) * 200, y: Math.sin(direction * Math.PI / 8) * 200 };
    ctx.window.R.fx.length = 0;
    ctx.window.skillFx(origin, target, { id: 357 });
    ctx.window.skillEventFx(target, { id: 357 }, null, origin);
    const missiles = ctx.window.R.fx.filter(event => event.k === 'mis');
    assert.equal(missiles.length, 1, 'Duplicate native player-to-target proc');
    const missile = missiles[0];
    assert.equal(missile.hit, undefined, 'Upward head must not explode in the sky');
    assert.equal(missile.s.renderScale, .9);
    assert.equal(missile.x1, target.x); assert.equal(missile.x2, target.x);
    assert.equal(missile.y1, target.y); assert.equal(missile.y2, target.y-160);
    assert.equal(missile.dir,12);
    assert.equal(missile.rotation,-Math.PI/2);
    assert.equal(ctx.window.R.fx.length,3);
    const groundHit=ctx.window.R.fx.find(event=>event.k==='boom'&&event.s===hit);
    assert.equal(groundHit.s,hit); assert.equal(groundHit.x,target.x); assert.equal(groundHit.y,target.y-14);
    const ring=ctx.window.R.fx.find(event=>event.s.f.includes('cast_1073'));
    assert.ok(ring); assert.equal(ring.x,missile.x1); assert.equal(ring.y,missile.y1);
    assert.equal(ring.t,missile.t); assert.equal(missile.flipX,target.x<=origin.x);

    drawDetails.length=0; translations.length=0; flips.length=0; missile.t=0; ctx.wf(missile);
    const firstDraw=drawDetails[0];
    assert.equal(firstDraw.coords[6],missile.s.w*1.4*.9);
    missile.t=missile.life/2; ctx.wf(missile);
    assert.ok(Math.abs(translations[1][1]-translations[0][1]+80)<1e-8);
    assert.equal(rotations.at(-1),-Math.PI/2);
    assert.equal(flips.length,missile.flipX?2:0);
    assert.equal(firstDraw.coords[1],12*missile.s.h);
    const headCenter=missile.s.w===140?[58,62]:[82.5,88];
    assert.ok(Math.abs(firstDraw.coords[4]+headCenter[0]*1.4*.9)<1e-8,'Visible head center must align with projectile anchor X');
    assert.ok(Math.abs(firstDraw.coords[5]+headCenter[1]*1.4*.9)<1e-8,'Visible head center must align with projectile anchor Y');
    ctx.j = ctx.window.R;
    vm.runInNewContext(fn('Cf', 'wf'), ctx);
    missile.t = 0;
    assert.equal(ctx.Cf(missile, missile.life), false);
    assert.equal(missile.k, 'mis');

  }
  for (const [casterX,targetX,expected] of [[200,100,true],[0,100,false],[100,100,true]]) {
    ctx.window.R.fx.length=0;
    ctx.window.skillEventFx({x:targetX,y:50},{id:357},null,{x:casterX,y:50});
    assert.equal(ctx.window.R.fx.find(event=>event.k==='mis').flipX,expected,'Flip must use actual attack origin');
  }
  ctx.window.VLI_LONG_CHIEN_FX.setQuality('native');
  ctx.window.R.fx.length=0; ctx.window.skillEventFx({x:10,y:20},{id:357},null,{x:0,y:0});
  assert.equal(ctx.window.R.fx.find(event=>event.k==='mis').s.renderScale,.9);
  assert.equal(parentCalls, 16, 'Phi Long parent renderer replaced');
  assert.equal(originalProcCalls, 0);
  ctx.window.skillEventFx({ x: 1, y: 2 }, { id: 372 });
  assert.equal(originalProcCalls, 1, 'Other skills changed');
  console.log(`PASS: ${renders} native death renders + ${liveRenders} exact live-mount death renders, 126 PNG dimensions, static full-size ground poses from t=0 with no transition/fade, mounted AI route, 16 caster directions: x0.9 head centered on ring, upward head mirrors according to target left/right of caster; light ring at head spawn point.`);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
