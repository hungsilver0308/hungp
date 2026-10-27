/* Per-item effective speed limits. Stored rolls and non-speed stats are unchanged. */
function itemSpeedKey331(item, name) {
 const key = name.replace('_yan', '');
 if (!item || !Number.isInteger(item.d) || item.d < 0 || item.d > 10) return null;
 if (key === 'attackspeed_v' || key === 'castspeed_v') return key;
 return key === 'fastwalkrun_p' && (item.d === 5 || item.d === 10) ? key : null;
}
function itemSpeedPlan331(item, eq = I.eq) {
 const plan = Object.create(null);
 const add = (name, value) => {
  const key = itemSpeedKey331(item, name);
  if (!key) return;
  value = value === -1 ? 0 : value;
  const row = plan[key] || (plan[key] = {total: 0, positive: 0, scale: 1});
  row.total += value;
  if (value > 0) row.positive += value;
 };
 for (const [id, min, max] of item.base || []) {
  const name = At(id);
  if (!itemSpeedKey331(item, name)) continue;
  let value = (min + max) / 2;
  if (item.d === 10) value = wn(item, id, value);
  add(name, Dt(item, value));
 }
 const hidden = Hn(item, eq);
 (item.mag || []).forEach((row, index) => {
  if (index % 2 === 0 || Math.floor(index / 2) < hidden) add(At(row.a), row.p[0]);
 });
 if (item.set) (item.ext || []).slice(0, io(item, eq)).forEach(row => add(At(row.a), row.p[0]));
 for (const row of Object.values(plan)) {
  row.value = Math.min(100, row.total);
  if (row.total > 100) row.scale = Math.max(0, 1 - (row.total - 100) / row.positive);
 }
 return plan;
}
function itemSpeedLines331(item, eq = I.eq) {
 const lines = [], plan = itemSpeedPlan331(item, eq);
 for (const [key, row] of Object.entries(plan)) {
  lines.push(['b', He(key, [Math.round(row.value * 100) / 100, 0, 0]) + ' (tối đa 100%/món)']);
 }
 const hidden = Hn(item, eq);
 (item.mag || []).forEach((row, index) => {
  if (index % 2 !== 1 || Math.floor(index / 2) < hidden) return;
  const name = At(row.a);
  if (!itemSpeedKey331(item, name)) return;
  const p = row.p.map(value => value === -1 ? 0 : value);
  p[0] = Math.min(100, p[0]);
  lines.push(['h', He(name, p) + ' (ẩn' + ca(item, Math.floor(index / 2)) + '; tối đa 100%/món)']);
 });
 if (item.set) (item.ext || []).forEach((row, index) => {
  if (index < io(item, eq)) return;
  const name = At(row.a);
  if (!itemSpeedKey331(item, name)) return;
  const p = row.p.map(value => value === -1 ? 0 : value);
  p[0] = Math.min(100, p[0]);
  lines.push(['h', He(name, p) + ` (mặc ${Math.min(item.set.n1 * (index + 1), item.set.n2)} món cùng bộ; tối đa 100%/món)`]);
 });
 return lines;
}
window.VLI_ITEM_SPEED_CAP = Object.freeze({version: 331, limit: 100, scope: 'item', summary: itemSpeedPlan331});
