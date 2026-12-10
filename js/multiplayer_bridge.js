/* ==========================================================================
   VÕ LÂM IDLE - MULTIPLAYER & CLOUD SAVE BRIDGE
   1. Đăng ký / Đăng nhập tài khoản & Lưu đám mây MongoDB Atlas.
   2. Tự động đồng bộ tiến trình (Auto Cloud Save) khi game lưu.
   3. Kết nối WebSocket Multiplayer & Đồng bộ thế giới trực tuyến.
   ========================================================================== */
'use strict';

(function () {
  console.log('[MultiplayerBridge] Khởi động cầu nối Online & Cloud Save...');

  let token = localStorage.getItem('volam_token') || '';
  let currentUser = localStorage.getItem('volam_username') || '';
  let ws = null;
  let otherPlayers = new Map();
  let lastMoveSent = 0;
  let exitQueued = false, exitRetryAttempted = false;
  let isSaving = false;
  let restoreLock = false;
  // Cloud revision this browser's characters descend from. Saves carry it; the server refuses a save whose
  // revision is not the latest (another browser saved in between), and the player is asked what to keep.
  // Until the cloud characters have been read (sync), this browser uploads nothing.
  // v359: the account keeps every character slot of the game (jxidle, jxidle_2, jxidle_3), not only the active one.
  let synced = false, conflictOpen = false, paused = false;
  function syncInfo() { try { return JSON.parse(localStorage.getItem('volam_sync') || 'null'); } catch (e) { return null; } }
  function setSync(rev, slots) { try { const o = { user: currentUser.toLowerCase(), rev: Number(rev) || 0, all: 1 }; const prev = syncInfo(); if (slots) o.meta = metaOf(slots); else if (prev && prev.meta && prev.user === o.user) o.meta = prev.meta; localStorage.setItem('volam_sync', JSON.stringify(o)); } catch (e) {} synced = true; }
  // v827: what the account holds per slot after the last sync ({slot: {id, name, lvl}}), so an upload that would replace a character
  // of the account by a different, lower one (or drop it) is noticed: asked on "Lưu ngay", skipped on the automatic exit save.
  function metaOf(slots) { const m = {}; for (const [k, v] of Object.entries(slots || {})) { const x = info(v); if (x) m[k] = { id: x.id, name: x.name, lvl: x.lvl }; } return m; }
  function risky(all) {
    const s = syncInfo(), meta = s && s.user === currentUser.toLowerCase() && s.meta;
    if (!meta) return [];
    const out = [];
    for (const [k, c] of Object.entries(meta)) {
      const x = all[k] ? info(all[k]) : null;
      if (!x) { if (c.lvl > 1) out.push(`• Ô ${slotNo(k)}: máy chủ "${c.name}" cấp ${c.lvl} sẽ bị xoá`); continue; }
      const sameC = c.id ? c.id === x.id : c.name === x.name;
      if (!sameC && x.lvl < c.lvl) out.push(`• Ô ${slotNo(k)}: máy chủ "${c.name}" cấp ${c.lvl} sẽ bị thay bằng "${x.name}" cấp ${x.lvl}`);
    }
    return out;
  }
  // A revision recorded before v359 described a single slot, so it does not prove the other slots are in sync.
  function syncedRev() { const s = syncInfo(); return s && s.user === currentUser.toLowerCase() && s.all ? s.rev : null; }

  // Save slot and signature exactly like the game (iu/du in the bundle): slot 0 is "jxidle", slot n is
  // "jxidle_<n+1>", and a save is {d, h} where h is the salted hash of d. A save written with a wrong h is
  // rejected by the game as edited, which is why cloud restores used to show no character.
  // v827: the game's own active slot (window.SLOT). jxidle_slot holds "menu" while the player switches characters, and the exit
  // save that runs as the page reloads read that as slot 1: the character being left was uploaded into slot 1 of the account.
  function slotKey() {
    const g = window.SLOT;
    const n = Number.isInteger(g) && g >= 0 ? g : (parseInt(localStorage.getItem('jxidle_slot'), 10) || 0);
    return n > 0 ? 'jxidle_' + (n + 1) : 'jxidle';
  }
  function saveHash(text) {
    const salt = (typeof window.SAVE_SALT === 'string' && window.SAVE_SALT) || 'jx-idle-v1:';
    let t = 3735928559, n = 1103547991; const r = salt + text;
    for (let i = 0; i < r.length; i++) { const c = r.charCodeAt(i); t = Math.imul(t ^ c, 2654435761); n = Math.imul(n ^ c, 1597334677); }
    t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(n ^ n >>> 13, 3266489909);
    n = Math.imul(n ^ n >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909);
    return (4294967296 * (2097151 & n) + (t >>> 0)).toString(36);
  }
  // The active character's complete signed save, written by the game itself (exportSave saves first).
  function currentRaw() {
    try {
      if (typeof window.exportSave === 'function' && window.S && window.S.fac) {
        const text = decodeURIComponent(escape(atob(window.exportSave())));
        const p = JSON.parse(text);
        if (p && typeof p.d === 'string') return text;
      }
    } catch (e) {}
    return localStorage.getItem(slotKey());
  }
  function signedSave(state) {
    if (typeof state === 'string') {
      try { const p = JSON.parse(state); if (p && typeof p.d === 'string') return JSON.stringify({ d: p.d, h: saveHash(p.d) }); state = p; } catch (e) { return null; }
    }
    if (!state || typeof state !== 'object') return null;
    const d = JSON.stringify(state);
    return JSON.stringify({ d, h: saveHash(d) });
  }

  // 1. Quản lý Đăng nhập & Đăng ký & Cloud Save
  const SLOT_RE = /^jxidle(_\d+)?$/;
  const info = text => { try { const p = typeof text === 'string' ? JSON.parse(text) : text; const st = p && typeof p.d === 'string' ? JSON.parse(p.d) : p; return st && st.fac ? { id: st.rankId || '', name: st.name || '', lvl: Number(st.lvl) || 1, xp: Number(st.xp) || 0, d: p && typeof p.d === 'string' ? p.d : JSON.stringify(st) } : null; } catch (e) { return null; } };
  const slotNo = key => key === 'jxidle' ? 1 : parseInt(key.slice(7), 10);
  // Every character of this browser, {slotKey: signed save}; the active one is taken fresh from the game.
  function collectLocal() {
    const out = {}, active = slotKey();
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!SLOT_RE.test(k) || k === active) continue;
      const v = localStorage.getItem(k);
      if (info(v)) out[k] = v;
    }
    const cur = currentRaw();
    if (cur && info(cur)) out[active] = cur;
    return out;
  }
  // The account's characters from a server answer (older accounts stored only one save, for slot 1).
  function cloudSlots(data) {
    let map = null;
    if (data.all) { try { map = JSON.parse(data.all); } catch (e) { map = null; } }
    if (!map || typeof map !== 'object') map = data.raw ? { jxidle: data.raw } : data.state ? { jxidle: data.state } : {};
    const out = {};
    for (const [k, v] of Object.entries(map)) { if (!SLOT_RE.test(k)) continue; const signed = signedSave(v); if (signed && info(signed)) out[k] = signed; }
    return out;
  }

  // manual: the player pressed "Lưu ngay" (or chose to upload): a refused save then asks what to keep. An automatic
  // save that is refused (the account was saved from another browser since) pauses cloud saving on this browser
  // instead, so two open browsers never keep replacing each other.
  async function triggerCloudSave(manual = false, chosen = false) {
    if (!manual) return false;
    if (!token || !currentUser || isSaving || !synced || conflictOpen || restoreLock || (paused && !manual)) return false;
    const all = collectLocal(), keys = Object.keys(all);
    const baseRev = syncedRev();
    if (!keys.length || baseRev === null) return false;
    const raw = all[slotKey()] || all[keys[0]];
    const warn = chosen ? [] : risky(all);
    if (warn.length && !(await uiConfirm751(`Lưu lên máy chủ sẽ thay nhân vật khác trên tài khoản:\n${warn.join('\n')}\n\nOK: vẫn lưu.\nHủy: không lưu.`))) return false;

    isSaving = true;
    updateCloudStatus('Đang lưu...');
    try {
      const res = await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ raw, all: JSON.stringify(all), baseRev, saveId: newSaveId() })
      });
      const d = await res.json().catch(() => ({}));
      if (res.status === 401) { signOutLocal('Phiên đăng nhập đã hết hạn, hãy đăng nhập lại.'); return false; }
      if (d.ok) { paused = false; setSync(d.rev, all); localStorage.removeItem(pendingExitKey()); updateCloudStatus('Mây ✓'); return true; }
      if (d.conflict) {
        isSaving = false;
        if (manual) { paused = false; await reconcile(d, 'save'); return false; }
        if (!paused) {
          paused = true;
          updateCloudStatus('Tạm dừng lưu');
          uiAlert751('Tài khoản vừa được lưu từ trình duyệt hoặc máy khác, nên trình duyệt này tạm dừng lưu đám mây để không ghi đè các nhân vật đó.\n\nMuốn chơi tiếp ở đây: tải lại trang (sẽ hỏi chọn bản nào) hoặc bấm "Lưu ngay" trong mục Tài khoản.');
        }
        return false;
      }
      updateCloudStatus(res.ok ? 'Lỗi lưu' : 'Máy chủ lỗi ' + res.status);
    } catch (e) {
      updateCloudStatus('Mất mạng');
    } finally {
      isSaving = false;
    }
    return false;
  }

  /* v751: the account dialogs are drawn in the page. Native alert/confirm are dismissed at once in some embedded browsers (the Claude
     desktop browser pane among them): confirm() answered "Hủy" twice, so logging in with a different character on this browser always
     ended in "Đã đăng xuất". Without a document (tests) the native calls are used. */
  function uiDialog751(text, cancel) {
    const doc = typeof document !== 'undefined' ? document : null;
    if (!doc || typeof doc.createElement !== 'function' || !doc.body) return Promise.resolve(cancel ? confirm(text) : (alert(text), true));
    return new Promise(done => {
      const wrap = doc.createElement('div');
      wrap.style.cssText = 'position:fixed;inset:0;z-index:1000001;/* v837: above the account window (999999) */background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:12px';
      const box = doc.createElement('div');
      box.style.cssText = 'max-width:420px;width:100%;background:linear-gradient(180deg,#1c140c,#0e0a06);border:1px solid #8a6a36;border-radius:8px;box-shadow:0 8px 28px #000c;padding:14px 16px;color:#e8dcc8;font:13px/1.5 "IBM Plex Mono",monospace';
      const p = doc.createElement('div'); p.style.cssText = 'white-space:pre-wrap;margin-bottom:12px;max-height:60vh;overflow:auto'; p.textContent = text;
      const row = doc.createElement('div'); row.style.cssText = 'display:flex;gap:8px;justify-content:flex-end';
      const mk = (label, val, main) => { const b = doc.createElement('button'); b.type = 'button'; b.textContent = label; b.style.cssText = 'padding:6px 16px;border-radius:5px;cursor:pointer;font:inherit;border:1px solid ' + (main ? '#ca8a04;background:#ca8a04;color:#fff' : '#6b5a3a;background:#2a2218;color:#e8dcc8'); b.onclick = () => { wrap.remove(); done(val); }; return b; };
      if (cancel) row.appendChild(mk('Hủy', false, false));
      row.appendChild(mk('OK', true, true));
      box.appendChild(p); box.appendChild(row); wrap.appendChild(box); doc.body.appendChild(wrap);
    });
  }
  const uiAlert751 = text => uiDialog751(text, false), uiConfirm751 = text => uiDialog751(text, true);
  function signOutLocal(message) {
    token = ''; currentUser = ''; synced = false;
    localStorage.removeItem('volam_token'); localStorage.removeItem('volam_username');
    updateAuthPill();
    if (message) uiAlert751(message);
  }
  const same = (a, b) => a && b && (a.d === b.d || (a.name === b.name && a.lvl === b.lvl && a.xp === b.xp));
  const label = (key, x) => `ô ${slotNo(key)}: "${x.name}" cấp ${x.lvl}`;
  // Bring this browser and the account together (cloud = {rev, all, raw, state} from login, /api/state or a refused
  // save). Characters that exist on one side only are simply added to the other; only slots holding a different
  // character on each side need the player's answer. Replaced characters keep a copy (<slot>_cloudprev).
  async function reconcile(cloudData, why) {
    if (conflictOpen) return 'busy';
    conflictOpen = true;
    let reload = false;
    try {
      const rev = Number(cloudData.rev) || 0;
      const cloud = cloudSlots(cloudData), local = collectLocal(), active = slotKey();
      const cloudKeys = Object.keys(cloud).filter(k => { const x = info(cloud[k]); return x && (x.lvl > 1 || x.xp > 0); });
      const localKeys = Object.keys(local);
      const write = (key, value) => {
        const prev = localStorage.getItem(key);
        if (prev && prev !== value) { try { localStorage.setItem(key + '_cloudprev', prev); } catch (e) {} }
        localStorage.setItem(key, value);
        if (key === active || !localKeys.length) reload = true;
      };
      // This browser continues the latest revision: nothing to ask.
      if (why !== 'save' && syncedRev() === rev && localKeys.length) { setSync(rev, cloud); return 'same'; }
      // The same character (same rank id) on both sides: the further one (level, then experience) wins, no question.
      const ahead = (a, b) => a.lvl > b.lvl || (a.lvl === b.lvl && a.xp >= b.xp);
      const sameChar = (a, b) => a && b && (a.id ? a.id === b.id : a.name === b.name);
      const pending = cloudKeys.filter(k => local[k] && !same(info(local[k]), info(cloud[k])));
      const newer = pending.filter(k => sameChar(info(local[k]), info(cloud[k])) && !ahead(info(local[k]), info(cloud[k])));
      const older = pending.filter(k => sameChar(info(local[k]), info(cloud[k])) && ahead(info(local[k]), info(cloud[k])));
      const diff = pending.filter(k => !newer.includes(k) && !older.includes(k));
      const cloudOnly = cloudKeys.filter(k => !local[k]);
      const localOnly = localKeys.filter(k => !cloud[k] || !cloudKeys.includes(k));
      let keepLocal = true;
      if (diff.length) {
        const lines = diff.map(k => `• Ô ${slotNo(k)}: trình duyệt "${info(local[k]).name}" cấp ${info(local[k]).lvl}, máy chủ "${info(cloud[k]).name}" cấp ${info(cloud[k]).lvl}`).join('\n');
        const head = why === 'save' ? 'Tài khoản vừa được lưu từ nơi khác.\n' : '';
        if (await uiConfirm751(`${head}Các ô nhân vật sau khác nhau giữa trình duyệt này và máy chủ:\n${lines}\n\nOK: dùng bản trên máy chủ cho các ô này (bản hiện tại được giữ bản sao).\nHủy: giữ bản của trình duyệt này (sẽ hỏi có đưa lên máy chủ không).`)) keepLocal = false;
        else if (!(await uiConfirm751(`Đưa các nhân vật của trình duyệt này lên máy chủ, thay cho bản trên máy chủ ở các ô trên?\n\nOK: thay trên máy chủ.\nHủy: đăng xuất, giữ nguyên cả hai.`))) {
          signOutLocal('Đã đăng xuất. Nhân vật trên trình duyệt này và trên máy chủ đều được giữ nguyên.');
          return 'none';
        }
      }
      // Characters only in the account come to this browser; differing slots follow the answer.
      for (const k of cloudOnly.concat(newer)) write(k, cloud[k]);
      if (!keepLocal) for (const k of diff) write(k, cloud[k]);
      if (!localKeys.length && cloudKeys.length) {
        // No character here yet: open the first cloud character.
        const first = cloudKeys.includes('jxidle') ? 'jxidle' : cloudKeys.sort((a, b) => slotNo(a) - slotNo(b))[0];
        localStorage.setItem('jxidle_slot', String(slotNo(first) - 1));
      }
      setSync(rev, cloud);
      const added = cloudOnly.concat(newer, keepLocal ? [] : diff);
      if (reload) {
        restoreLock = true;
        await uiAlert751('Đã tải nhân vật từ máy chủ:\n' + added.map(k => '• ' + label(k, info(cloud[k]))).join('\n') + (diff.length && !keepLocal ? '\nBản cũ của trình duyệt này được giữ bản sao.' : ''));
        location.reload();
        return 'cloud';
      }
      if (added.length) uiAlert751('Đã thêm nhân vật từ máy chủ vào trình duyệt này:\n' + added.map(k => '• ' + label(k, info(cloud[k]))).join('\n') + '\nVào mục chọn nhân vật để chơi.');
      // Anything this browser has that the account lacks (or the player chose to keep) goes up now.
      if (localOnly.length || older.length || (diff.length && keepLocal)) {
        if (why !== 'save' && !(diff.length && keepLocal)) { updateCloudStatus('Chưa lưu đám mây'); return 'local'; }
        conflictOpen = false;
        const ok = await triggerCloudSave(true, diff.length && keepLocal);
        if (diff.length && keepLocal) uiAlert751(ok ? 'Đã đưa nhân vật của trình duyệt này lên máy chủ.' : 'Chưa lưu được lên máy chủ, hãy thử lại.');
        return 'local';
      }
      return added.length ? 'merged' : 'same';
    } finally {
      conflictOpen = false;
    }
  }
  // A browser that was already signed in reads the cloud character before it uploads anything.
  async function startupSync() {
    if (!token || !currentUser) return;
    await retryPendingExit();
    updateCloudStatus('Đang kiểm tra...');
    try {
      const res = await fetch('/api/state', { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.status === 401) { signOutLocal('Phiên đăng nhập đã hết hạn, hãy đăng nhập lại để đồng bộ nhân vật.'); return; }
      const d = await res.json().catch(() => null);
      // A non-JSON answer is the server (or the Pages gateway) failing, not the player's internet.
      if (!d) { updateCloudStatus('Máy chủ lỗi ' + res.status); setTimeout(startupSync, 30000); return; }
      if (!d.ok) { updateCloudStatus('Lỗi đồng bộ'); setTimeout(startupSync, 30000); return; }
      // Wait until the game has loaded the character of this browser.
      for (let i = 0; i < 60 && (typeof window.exportSave !== 'function' || (localStorage.getItem(slotKey()) && !(window.S && window.S.fac))); i++) await new Promise(r => setTimeout(r, 500));
      const result = await reconcile(d, 'startup');
      if (result !== 'none' && result !== 'cloud') updateCloudStatus(result === 'local' ? 'Chưa lưu đám mây' : 'Mây ✓');
    } catch (e) {
      updateCloudStatus('Mất mạng');
      setTimeout(startupSync, 30000);
    }
  }

  // v434: an exit intent survives a browser that closes before its request finishes.
  function newSaveId() { return window.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2); }
  function pendingExitKey() { return 'volam_exit_'+currentUser.toLowerCase(); }
  function readPendingExit() { try { return JSON.parse(localStorage.getItem(pendingExitKey())||'null'); } catch(e) { return null; } }
  async function retryPendingExit() {
    if(exitRetryAttempted)return;
    const pending=readPendingExit();if(!pending?.data||!token||!currentUser)return;
    exitRetryAttempted=true;
    try {
      const res=await fetch('/api/save',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify(pending.data)});
      const data=await res.json();
      if(data.ok) { localStorage.removeItem(pendingExitKey());let a=null;try{a=JSON.parse(pending.data.all)}catch(e){}setSync(data.rev,a); }
      // A stale exit never overwrites a different browser's newer save. Keep the local copy for manual resolution.
      else if(data.conflict) { paused=true;updateCloudStatus('Lần thoát trước chưa lưu'); }
    } catch(e) {}
  }
  function queueExitSave(event) {
    if(exitQueued||restoreLock||!token||!currentUser||!synced||conflictOpen||paused)return;
    const all=collectLocal(),keys=Object.keys(all),baseRev=syncedRev();if(!keys.length||baseRev===null)return;
    if(risky(all).length){updateCloudStatus('Chưa lưu đám mây');return;}/* v827: never replace another character of the account unasked */
    const data={raw:all[slotKey()]||all[keys[0]],all:JSON.stringify(all),baseRev,saveId:newSaveId()};
    try { localStorage.setItem(pendingExitKey(),JSON.stringify({data})); } catch(e) { /* Existing local slots remain; still try the exit transport. */ }
    exitQueued=true;
    const envelope=JSON.stringify({type:'save_exit',token,...data});
    // The live socket has no 64 KiB keepalive body limit. The server authenticates and acknowledges this save.
    try { if(ws?.readyState===WebSocket.OPEN){ws.send(envelope);return;} } catch(e) {}
    try {
      const blob=new Blob([envelope],{type:'text/plain;charset=UTF-8'});
      if(blob.size<60000&&navigator.sendBeacon)navigator.sendBeacon((window.HUNGP_API||'')+'/api/save-exit',blob);
    } catch(e) {}
    // A pending large/unsent payload is retried once on the next signed-in startup; local progress is retained.
  }
  window.addEventListener('pagehide',queueExitSave);
  window.addEventListener('pageshow',()=>{exitQueued=false;});

  // Local saves stay local. Preserve the existing restore guard without scheduling a network save.
  try {
    const originalSetItem = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function(k,v) {
      if (restoreLock && /^jxidle(_\d+)?(_bak)?$|^jxidle_slot$/.test(k)) return;
      originalSetItem(k,v);
    };
  } catch(e) {}

  // 2. Giao diện Nút Tài Khoản trên Header
  function setupAccountUI() {
    const header = document.getElementById('top');
    if (!header) {
      setTimeout(setupAccountUI, 300);
      return;
    }

    let authPill = document.getElementById('bridgeAuthPill');
    if (!authPill) {
      authPill = document.createElement('div');
      authPill.id = 'bridgeAuthPill';
      authPill.style.cssText = 'display:inline-flex;align-items:center;gap:5px;background:#18181b;border:1px solid #ca8a04;padding:4px 10px;border-radius:14px;font-size:11px;color:#fef08a;cursor:pointer;margin-right:4px;user-select:none;font-weight:600;box-shadow:0 2px 4px rgba(0,0,0,0.5);';
      authPill.onclick = openAuthModal;
      // Chèn trước nút quà giftBtn
      const giftBtn = document.getElementById('giftBtn');
      if (giftBtn && giftBtn.parentNode) {
        giftBtn.parentNode.insertBefore(authPill, giftBtn);
      } else {
        header.appendChild(authPill);
      }
    }
    updateAuthPill();
  }

  function updateAuthPill() {
    const pill = document.getElementById('bridgeAuthPill');
    if (!pill) return;
    if (currentUser) {
      pill.innerHTML = `🟢 <span>${currentUser}</span> <small style="color:#86efac;font-size:10px" id="cloudStatusTxt">(Lưu thủ công)</small>`;
      pill.title = `Tài khoản: ${currentUser} — bấm Lưu ngay để lưu đám mây`;
    } else {
      pill.innerHTML = `<i class="auth-ico743" aria-hidden="true"></i><span>Đăng nhập</span>`;
      pill.title = `Nhấp để Đăng nhập hoặc Tạo tài khoản lưu đám mây`;
    }
  }

  function updateCloudStatus(txt) {
    const el = document.getElementById('cloudStatusTxt');
    if (el) el.textContent = `(${txt})`;
  }

  function openAuthModal() {
    let modal = document.getElementById('bridgeAuthModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'bridgeAuthModal';
      modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:999999;display:flex;align-items:center;justify-content:center;font-family:sans-serif;';
      modal.innerHTML = `
        <div style="background:#18181b;border:2px solid #ca8a04;border-radius:8px;padding:22px;width:330px;color:#fff;box-shadow:0 12px 30px rgba(0,0,0,0.9);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <h3 style="margin:0;color:#fef08a;font-size:16px;">Tài Khoản & Lưu Đám Mây</h3>
            <button id="closeBridgeModal" style="background:none;border:none;color:#aaa;font-size:20px;cursor:pointer;padding:0 4px;">✕</button>
          </div>
          <div id="authFormArea">
            <div style="display:flex;gap:6px;margin-bottom:12px;">
              <button id="tabBtnLogin" style="flex:1;padding:6px;background:#ca8a04;color:#fff;border:none;border-radius:4px;font-weight:bold;cursor:pointer;">Đăng nhập</button>
              <button id="tabBtnReg" style="flex:1;padding:6px;background:#27272a;color:#aaa;border:none;border-radius:4px;cursor:pointer;">Tạo tài khoản</button>
            </div>
            <input id="authUsername" type="text" placeholder="Tên tài khoản (viết liền)" style="width:100%;box-sizing:border-box;padding:9px;margin-bottom:8px;background:#27272a;border:1px solid #52525b;color:#fff;border-radius:4px;font-size:12px;outline:none;">
            <input id="authPassword" type="password" placeholder="Mật khẩu" style="width:100%;box-sizing:border-box;padding:9px;margin-bottom:12px;background:#27272a;border:1px solid #52525b;color:#fff;border-radius:4px;font-size:12px;outline:none;">
            <button id="btnSubmitAuth" style="width:100%;padding:10px;background:#ca8a04;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;font-size:13px;">⚔ XÁC NHẬN</button>
            <div id="authMsg" style="margin-top:10px;font-size:12px;color:#ef4444;text-align:center;"></div>
          </div>
          <div id="authLoggedInArea" style="display:none;text-align:center;">
            <p style="margin:6px 0 10px;font-size:14px;">Đang đăng nhập: <b id="loggedInName" style="color:#38bdf8;"></b></p>
            <p style="font-size:11.5px;color:#a1a1aa;line-height:1.4;">Chỉ lưu đám mây khi bấm Lưu ngay hoặc thoát game. Hãy bấm Lưu ngay trước khi đổi thiết bị.</p>
            <div style="display:flex;gap:8px;margin-top:14px;">
              <button id="btnManualSaveBridge" style="flex:1;padding:8px;background:#22c55e;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;font-size:12px;">☁️ Lưu ngay</button>
              <button id="btnLogoutBridge" style="flex:1;padding:8px;background:#ef4444;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:12px;">Đăng xuất</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      let isRegMode = false;
      const tabLogin = document.getElementById('tabBtnLogin');
      const tabReg = document.getElementById('tabBtnReg');
      const submitBtn = document.getElementById('btnSubmitAuth');
      const msg = document.getElementById('authMsg');

      tabLogin.onclick = () => {
        isRegMode = false;
        tabLogin.style.background = '#ca8a04'; tabLogin.style.color = '#fff'; tabLogin.style.fontWeight = 'bold';
        tabReg.style.background = '#27272a'; tabReg.style.color = '#aaa'; tabReg.style.fontWeight = 'normal';
        submitBtn.textContent = '⚔ ĐĂNG NHẬP';
        msg.textContent = '';
      };
      tabReg.onclick = () => {
        isRegMode = true;
        tabReg.style.background = '#ca8a04'; tabReg.style.color = '#fff'; tabReg.style.fontWeight = 'bold';
        tabLogin.style.background = '#27272a'; tabLogin.style.color = '#aaa'; tabLogin.style.fontWeight = 'normal';
        submitBtn.textContent = '⚔ TẠO TÀI KHOẢN MỚI';
        msg.textContent = '';
      };

      submitBtn.onclick = async () => {
        const u = document.getElementById('authUsername').value.trim();
        const p = document.getElementById('authPassword').value.trim();
        if (!u || !p) { msg.textContent = 'Vui lòng nhập đầy đủ tên tài khoản và mật khẩu!'; return; }
        msg.textContent = 'Đang xử lý...';
        msg.style.color = '#eab308';

        try {
          const endpoint = isRegMode ? '/api/register' : '/api/login';
          const bodyData = { username: u, password: p };
          if (isRegMode) {
            const all = collectLocal(), keys = Object.keys(all);
            if (keys.length) { bodyData.all = JSON.stringify(all); bodyData.raw = all[slotKey()] || all[keys[0]]; }
          }
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bodyData)
          });
          const d = await res.json();
          if (!d.ok) {
            msg.style.color = '#ef4444';
            msg.textContent = d.error || d.message || 'Thất bại!';
            return;
          }

          token = d.token;
          currentUser = d.user ? d.user.username : u;
          localStorage.setItem('volam_token', token);
          localStorage.setItem('volam_username', currentUser);
          updateAuthPill();
          sendWsAuth();
          modal.style.display = 'none';

          if (isRegMode) {
            // The new account holds this browser's character as revision 1.
            setSync(d.rev || 1, bodyData.all ? JSON.parse(bodyData.all) : null);
            uiAlert751(`Chào mừng ${currentUser}! Đã tạo tài khoản và lưu các nhân vật của trình duyệt này lên máy chủ.`);
            return;
          }
          try { localStorage.removeItem('volam_sync'); } catch (e) {}
          if (readPendingExit()) { await startupSync(); return; }
          const result = await reconcile({ rev: d.rev, all: d.all, raw: d.raw, state: d.state }, 'login');
          if (result === 'same') uiAlert751(`Chào mừng ${currentUser}! Nhân vật trên trình duyệt này và trên máy chủ giống nhau.`);
          else if (result === 'local') updateCloudStatus('Chưa lưu đám mây');
          return;
          modal.style.display = 'none';
        } catch (err) {
          msg.style.color = '#ef4444';
          msg.textContent = 'Lỗi kết nối máy chủ!';
        }
      };

      document.getElementById('closeBridgeModal').onclick = () => modal.style.display = 'none';
      document.getElementById('btnManualSaveBridge').onclick = async () => {
        if (!synced) { await startupSync(); if (!synced) return; }
        const ok = await triggerCloudSave(true);
        if (ok) { modal.style.display = 'none'; uiAlert751('Đã lưu nhân vật lên máy chủ.'); } // v837: the account window closes when the saved notice shows
        else if (token && !conflictOpen && !restoreLock) uiAlert751('Chưa lưu được lên máy chủ, hãy thử lại sau.');
      };
      document.getElementById('btnLogoutBridge').onclick = async () => {
        if (synced && !restoreLock) { const saved = await triggerCloudSave(true); if (!saved) queueExitSave(); }
        token = '';
        currentUser = '';
        synced = false;
        localStorage.removeItem('volam_token');
        localStorage.removeItem('volam_username');
        localStorage.removeItem('volam_sync');
        updateAuthPill();
        modal.style.display = 'none';
        uiAlert751('Đã đăng xuất tài khoản.');
      };
    }

    const formArea = document.getElementById('authFormArea');
    const loggedArea = document.getElementById('authLoggedInArea');
    const nameEl = document.getElementById('loggedInName');
    if (currentUser) {
      formArea.style.display = 'none';
      loggedArea.style.display = 'block';
      nameEl.textContent = currentUser;
    } else {
      formArea.style.display = 'block';
      loggedArea.style.display = 'none';
    }
    modal.style.display = 'flex';
  }

  // 3. WebSocket Multiplayer
  function connectWs() {
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = location.host || 'localhost:8080';
    try {
      ws = new WebSocket(window.HUNGP_WS || `${proto}//${host}/api/ws`);
    } catch (e) {
      return;
    }

    ws.onopen = () => {
      console.log('[MultiplayerBridge] Đã nối WebSocket thành công');
      sendWsAuth();
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'save_exit_result') {
          const pending = readPendingExit();
          if (msg.ok && pending?.data?.saveId === msg.saveId) { localStorage.removeItem(pendingExitKey()); let a = null; try { a = JSON.parse(pending.data.all); } catch (e) {} setSync(msg.rev, a); }
        } else if (msg.type === 'players' && Array.isArray(msg.list)) {
          for (const p of msg.list) otherPlayers.set(p.id, p);
        } else if (msg.type === 'player_leave' && msg.id) {
          otherPlayers.delete(msg.id);
        }
      } catch (e) {}
    };

    ws.onclose = () => {
      setTimeout(connectWs, 5000);
    };
  }

  function sendWsAuth() {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({
      type: 'auth',
      token: token,
      name: currentUser || 'Hiệp Khách'
    }));
  }

  window.VLI_CLOUD_SAVE434={version:'434',manual:()=>triggerCloudSave(true),exit:queueExitSave,retry:retryPendingExit};

  // Khởi động
  window.addEventListener('DOMContentLoaded', () => {
    setupAccountUI();
    connectWs();
    setTimeout(startupSync, 1500);
  });
})();
