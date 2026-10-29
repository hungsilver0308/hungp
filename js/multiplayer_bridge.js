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
  let saveTimer = null;
  let isSaving = false;
  let restoreLock = false;
  // Cloud revision this browser's character descends from. Saves carry it; the server refuses a save whose
  // revision is not the latest (another browser saved in between), and the player is asked what to keep.
  // Until the cloud character has been read (sync), this browser uploads nothing.
  let synced = false, conflictOpen = false, paused = false;
  function syncInfo() { try { return JSON.parse(localStorage.getItem('volam_sync') || 'null'); } catch (e) { return null; } }
  function setSync(rev) { try { localStorage.setItem('volam_sync', JSON.stringify({ user: currentUser.toLowerCase(), rev: Number(rev) || 0, slot: slotKey() })); } catch (e) {} synced = true; }
  function syncedRev() { const s = syncInfo(); return s && s.user === currentUser.toLowerCase() && s.slot === slotKey() ? s.rev : null; }

  // Save slot and signature exactly like the game (iu/du in the bundle): slot 0 is "jxidle", slot n is
  // "jxidle_<n+1>", and a save is {d, h} where h is the salted hash of d. A save written with a wrong h is
  // rejected by the game as edited, which is why cloud restores used to show no character.
  function slotKey() {
    const n = parseInt(localStorage.getItem('jxidle_slot'), 10) || 0;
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
  // manual: the player pressed "Lưu ngay" (or chose to upload this character): a refused save then asks what to
  // keep. An automatic save that is refused (the account was saved from another browser since) pauses cloud saving
  // on this browser instead, so two open browsers never keep replacing each other.
  async function triggerCloudSave(manual = false) {
    if (!token || !currentUser || isSaving || !synced || conflictOpen || restoreLock || (paused && !manual)) return false;
    const raw = currentRaw();
    const baseRev = syncedRev();
    if (!raw || baseRev === null) return false;

    isSaving = true;
    updateCloudStatus('Đang lưu...');
    try {
      const res = await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ raw, baseRev })
      });
      const d = await res.json().catch(() => ({}));
      if (res.status === 401) { signOutLocal('Phiên đăng nhập đã hết hạn, hãy đăng nhập lại.'); return false; }
      if (d.ok) { paused = false; setSync(d.rev); updateCloudStatus('Mây ✓'); return true; }
      if (d.conflict) {
        isSaving = false;
        if (manual) { paused = false; await reconcile(d, 'save'); return false; }
        if (!paused) {
          paused = true;
          updateCloudStatus('Tạm dừng lưu');
          alert('Tài khoản vừa được lưu từ trình duyệt hoặc máy khác, nên trình duyệt này tạm dừng lưu đám mây để không ghi đè nhân vật đó.\n\nMuốn chơi tiếp ở đây: tải lại trang (sẽ hỏi chọn nhân vật nào) hoặc bấm "Lưu ngay" trong mục Tài khoản.');
        }
        return false;
      }
      updateCloudStatus('Lỗi lưu');
    } catch (e) {
      updateCloudStatus('Mất mạng');
    } finally {
      isSaving = false;
    }
    return false;
  }

  const info = text => { try { const p = typeof text === 'string' ? JSON.parse(text) : text; const st = p && typeof p.d === 'string' ? JSON.parse(p.d) : p; return st && st.fac ? { name: st.name || '', lvl: Number(st.lvl) || 1, xp: Number(st.xp) || 0, d: p && typeof p.d === 'string' ? p.d : JSON.stringify(st) } : null; } catch (e) { return null; } };
  function signOutLocal(message) {
    token = ''; currentUser = ''; synced = false;
    localStorage.removeItem('volam_token'); localStorage.removeItem('volam_username');
    updateAuthPill();
    if (message) alert(message);
  }
  // Decide between this browser's character and the cloud one (cloud = {rev, raw, state} from login, /api/state
  // or a refused save). Nothing is replaced without the player's answer, except: a browser without a character
  // takes the cloud one, and an account without a character takes this browser's.
  async function reconcile(cloudData, why) {
    if (conflictOpen) return 'busy';
    conflictOpen = true;
    try {
      const rev = Number(cloudData.rev) || 0;
      const savedStr = (cloudData.raw && signedSave(cloudData.raw)) || (cloudData.state && signedSave(cloudData.state)) || null;
      const key = slotKey(), previous = currentRaw() || localStorage.getItem(key);
      const local = previous && info(previous), cloud = savedStr && info(savedStr);
      const emptyCloud = !cloud || (cloud.lvl <= 1 && !(cloud.xp > 0));
      const useCloudNow = () => {
        if (previous) { try { localStorage.setItem(key + '_cloudprev', previous); } catch (e) {} }
        localStorage.setItem(key, savedStr);
        localStorage.setItem('jxidle_slot', String(key === 'jxidle' ? 0 : (parseInt(key.slice(7), 10) - 1)));
        setSync(rev);
        restoreLock = true;
        alert(`Đã tải nhân vật "${cloud.name}" cấp ${cloud.lvl} từ máy chủ.` + (local ? `\nNhân vật cũ của trình duyệt này ("${local.name}" cấp ${local.lvl}) được giữ bản sao.` : ''));
        location.reload();
        return 'cloud';
      };
      if (!local && cloud) return useCloudNow();
      if (!local || emptyCloud) { setSync(rev); conflictOpen = false; if (local) await triggerCloudSave(true); return 'local'; }
      // The same character, or this browser's character continues the latest cloud revision.
      // (the save text also holds timers, so the same character is recognised by name, level and experience)
      if (local.d === cloud.d || (local.name === cloud.name && local.lvl === cloud.lvl && local.xp === cloud.xp) || (why !== 'save' && syncedRev() === rev)) { setSync(rev); return 'same'; }
      const head = why === 'save' ? 'Nhân vật trên máy chủ vừa được lưu từ nơi khác.\n' : '';
      if (confirm(`${head}Trình duyệt này đang có nhân vật "${local.name}" cấp ${local.lvl}.\nTrên máy chủ là "${cloud.name}" cấp ${cloud.lvl}.\n\nOK: dùng nhân vật trên máy chủ (nhân vật hiện tại được giữ bản sao).\nHủy: giữ nhân vật hiện tại (sẽ hỏi có đưa nó lên máy chủ không).`)) return useCloudNow();
      if (confirm(`Đưa nhân vật "${local.name}" cấp ${local.lvl} của trình duyệt này lên máy chủ, thay cho "${cloud.name}" cấp ${cloud.lvl}?\n\nOK: thay nhân vật trên máy chủ bằng nhân vật này.\nHủy: đăng xuất, giữ nguyên cả hai.`)) {
        setSync(rev); conflictOpen = false; const ok = await triggerCloudSave(true);
        alert(ok ? `Đã đưa nhân vật "${local.name}" cấp ${local.lvl} lên máy chủ.` : 'Chưa lưu được lên máy chủ, hãy thử lại.');
        return 'local';
      }
      signOutLocal('Đã đăng xuất. Nhân vật trên trình duyệt này và trên máy chủ đều được giữ nguyên.');
      return 'none';
    } finally {
      conflictOpen = false;
    }
  }
  // A browser that was already signed in reads the cloud character before it uploads anything.
  async function startupSync() {
    if (!token || !currentUser) return;
    updateCloudStatus('Đang kiểm tra...');
    try {
      const res = await fetch('/api/state', { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.status === 401) { signOutLocal('Phiên đăng nhập đã hết hạn, hãy đăng nhập lại để đồng bộ nhân vật.'); return; }
      const d = await res.json();
      if (!d.ok) { updateCloudStatus('Lỗi đồng bộ'); setTimeout(startupSync, 30000); return; }
      // Wait until the game has loaded the character of this browser.
      for (let i = 0; i < 60 && (typeof window.exportSave !== 'function' || (localStorage.getItem(slotKey()) && !(window.S && window.S.fac))); i++) await new Promise(r => setTimeout(r, 500));
      const result = await reconcile(d, 'startup');
      if (result !== 'none' && result !== 'cloud') updateCloudStatus('Mây ✓');
    } catch (e) {
      updateCloudStatus('Mất mạng');
      setTimeout(startupSync, 30000);
    }
  }

  function queueCloudSave() {
    if (!token) return;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(triggerCloudSave, 4000); // Debounce 4s
  }

  // Hook localStorage.setItem để tự động phát hiện khi game lưu cục bộ
  try {
    const origSetItem = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function (k, v) {
      // While a cloud character is being loaded, the game must not save the character it still has in memory
      // over it (it saves on page hide/unload).
      if (restoreLock && /^jxidle(_\d+)?(_bak)?$|^jxidle_slot$/.test(k)) return;
      origSetItem(k, v);
      if (/^jxidle(_\d+)?$/.test(k) || k === 'jxidle_slot') {
        queueCloudSave();
      }
    };
  } catch (e) {
    console.warn('[Bridge] Không hook được localStorage:', e);
  }

  // Định kỳ sao lưu đám mây mỗi 35 giây
  setInterval(() => {
    if (token && currentUser) triggerCloudSave();
  }, 35000);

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
      pill.innerHTML = `🟢 <span>${currentUser}</span> <small style="color:#86efac;font-size:10px" id="cloudStatusTxt">(Mây ✓)</small>`;
      pill.title = `Tài khoản: ${currentUser} (Đang đồng bộ đám mây)`;
    } else {
      pill.innerHTML = `☁️ <span>Đăng nhập</span>`;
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
            <p style="font-size:11.5px;color:#a1a1aa;line-height:1.4;">Tiến trình nhân vật của bạn được tự động sao lưu vào MongoDB Atlas. Khi đổi thiết bị, chỉ cần đăng nhập lại tài khoản này.</p>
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
            const raw = currentRaw();
            if (raw) bodyData.raw = raw;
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
            setSync(d.rev || 1);
            alert(`Chào mừng ${currentUser}! Đã tạo tài khoản và lưu nhân vật hiện tại lên máy chủ.`);
            return;
          }
          try { localStorage.removeItem('volam_sync'); } catch (e) {}
          const result = await reconcile({ rev: d.rev, raw: d.raw, state: d.state }, 'login');
          if (result === 'same') alert(`Chào mừng ${currentUser}! Nhân vật trên trình duyệt này và trên máy chủ giống nhau.`);
          else if (result === 'local' && !(d.raw || (d.state && d.state.fac && Number(d.state.lvl) > 1))) alert(`Chào mừng ${currentUser}! Đã lưu nhân vật hiện tại lên máy chủ.`);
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
        if (ok) alert('Đã lưu nhân vật lên máy chủ.');
        else if (token && !conflictOpen && !restoreLock) alert('Chưa lưu được lên máy chủ, hãy thử lại sau.');
      };
      document.getElementById('btnLogoutBridge').onclick = () => {
        token = '';
        currentUser = '';
        synced = false;
        localStorage.removeItem('volam_token');
        localStorage.removeItem('volam_username');
        localStorage.removeItem('volam_sync');
        updateAuthPill();
        modal.style.display = 'none';
        alert('Đã đăng xuất tài khoản.');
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
      ws = new WebSocket(`${proto}//${host}`);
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
        if (msg.type === 'players' && Array.isArray(msg.list)) {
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

  // Khởi động
  window.addEventListener('DOMContentLoaded', () => {
    setupAccountUI();
    connectWs();
    setTimeout(startupSync, 1500);
  });
})();
