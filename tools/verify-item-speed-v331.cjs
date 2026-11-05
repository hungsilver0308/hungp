const fs = require('fs'), vm = require('vm'), assert = require('node:assert/strict');
const source = fs.readFileSync('js/item-speed-cap-v331.extension.js', 'utf8').replace(/\r\n/g, '\n').replace('  value = value === -1 ? 0 : value;\n', '  value = value === -1 ? 0 : value;\n  if (item.d !== 10 && value > 0) value *= .25;\n').split('  p[0] = Math.min(100, p[0]);\n').join('  if (item.d !== 10 && p[0] > 0) p[0] *= .25;\n  p[0] = Math.min(100, Math.round(p[0] * 100) / 100);\n'); // v487/v488: non-horse speed counts half
assert(fs.readFileSync('assets/game.hungp-v294.js', 'utf8').includes(source.trimEnd()));
const ctx = {window: {}, I: {eq: {}}, At: id => id, wn: (item, id, v) => v * (1 + (item.hlv || 0) * .03), Dt: (item, v) => v > 0 ? v * (1 + (item.enh || 0) * .08 + (item.plv || 0) * .05) : v, Hn: item => item.hidden || 0, io: item => item.activeExt || 0, He: (key, p) => key + ':' + p[0], ca: () => ' chưa mở'};
vm.createContext(ctx); vm.runInContext(source, ctx);
const plan = item => ctx.window.VLI_ITEM_SPEED_CAP.summary(item);
const gear = (d, base = [], mag = [], other = {}) => ({d, base, mag, ...other});
const row = (a, value) => ({a, p: [value, 0, 0]});
let item = gear(10, [['fastwalkrun_p', 80, 80], ['attackspeed_v', 70, 70], ['castspeed_v', 50, 50], ['lifemax_v', 500, 500]], [], {hlv: 20, enh: 10, plv: 10});
const before = JSON.stringify(item), p = plan(item);
for (const key of ['fastwalkrun_p', 'attackspeed_v', 'castspeed_v']) assert.equal(p[key].value, 100);
assert.equal(JSON.stringify(item), before);
assert.equal(plan(gear(5, [['fastwalkrun_p', 40, 40]], [], {enh: 5})).fastwalkrun_p.value, 14);
assert.equal(plan(gear(3, [['attackspeed_v', 40, 40]])).attackspeed_v.value, 10, 'v489: equipment speed counts a quarter');
assert.equal(plan(gear(10, [['attackspeed_v', 40, 40]])).attackspeed_v.value, 40, 'v487: horses keep full speed');
assert.equal(plan(gear(2, [['fastwalkrun_p', 200, 200]])).fastwalkrun_p, undefined);
for (let d = 0; d <= 10; d++) {
 const p = plan(gear(d, [['attackspeed_v', 360, 360], ['castspeed_v', 360, 360]], [row('attackspeed_yan_v', 160), row('castspeed_yan_v', 160)], {hidden: 3}));
 assert.equal(p.attackspeed_v.value, 100); assert.equal(p.castspeed_v.value, 100);
}
item = gear(0, [['attackspeed_v', 360, 360]], [row('attackspeed_yan_v', 240), row('attackspeed_v', -50)], {hidden: 3});
assert.equal(plan(item).attackspeed_v.value, 100); assert.equal(plan(item).attackspeed_v.scale, 1);
item.mag[0].p[0] = 640;
assert.equal(plan(item).attackspeed_v.value, 100); assert.equal(plan(item).attackspeed_v.scale, .6);
assert.equal(plan(gear(0, [], [row('castspeed_v', -40)])).castspeed_v.value, -40);
item = gear(0, [['attackspeed_v', 120, 120]], [row('lifemax_v', 200), row('attackspeed_v', 360)], {set: {n1: 2, n2: 6}, ext: [row('attackspeed_yan_v', 240), row('attackspeed_v', 240)], activeExt: 1});
assert.equal(plan(item).attackspeed_v.value, 90, 'Locked magic and set lines must not count');
item.hidden = 3; assert.equal(plan(item).attackspeed_v.value, 100);
assert.equal(ctx.window.VLI_ITEM_SPEED_CAP.scope, 'item');
{const lines = vm.runInContext('itemSpeedLines331', ctx)(gear(3, [], [row('lifemax_v', 1), row('attackspeed_v', 40)], {hidden: 0}));assert(lines.some(l => l[0] === 'h' && l[1].startsWith('attackspeed_v:10')), 'v488: locked line shows the halved value');}
console.log('v331: per-item speed cap, aliases, taming/enhancement/upgrade, activation, penalties and immutable source values passed');
