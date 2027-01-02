/* Ôn tập Tin học THPT · dùng chung đăng nhập với game Vua Tin Học (mục 91, 30/12/2026).
   Game (…/cang-goi-tin/) và trang này (…/tin-hoc/) cùng tên miền nên dùng chung bộ nhớ trình duyệt:
   phiên đăng nhập của game nằm ở localStorage 'cgt-sync', tên học sinh ở 'cgt-ten', vai trò ở 'cgt-vt'.
   Chỉ ghi khi đã đăng nhập trong game. Ghi: lượt mở tài liệu, thời gian đọc thật (trang đang xem + có thao tác trong 60 giây),
   số lần bấm vào nội dung. Gửi gộp mỗi phút và khi rời trang, qua trạm của game (lệnh onTapGhi). */
(function () {
  var page = location.pathname.replace(/index\.html$/, '') || '/';
  var title = (document.title || page).slice(0, 120);
  var me = document.currentScript || document.querySelector('script[src*="ontap.js"]');
  var base = me ? me.src.replace(/tin-hoc\/ontap\.js.*$/, '') : '/';
  var GAME = base + 'cang-goi-tin/';
  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  var sess = ls('cgt-sync'), ten = ls('cgt-ten'), vt = ls('cgt-vt');
  var staff = ['chu', 'gv'].indexOf(vt) >= 0, gvk = ls('cgt-tk93') === 'gvk';
  var relay = '';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function phut(s) { s = +s || 0; if (s < 60) return s + ' giây'; var h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return (h ? h + ' giờ ' : '') + m + ' phút'; }
  window.otPhut = phut;

  function api(op, data) {
    return fetch(relay, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ op: op, session: sess }, data || {})) }).then(function (r) { return r.json(); });
  }
  var ready = new Promise(function (res) {
    var s = document.createElement('script'); s.src = GAME + 'cau-hinh.js';
    s.onload = function () { relay = (window.CGT_SYNC || {}).relay || ''; res(); };
    s.onerror = function () { res(); };
    document.head.appendChild(s);
  });
  window.otApi = function (op, data) { return ready.then(function () { if (!relay) throw new Error('relay'); return api(op, data); }); };
    /* 02/01/2027 mục 100: ghi kết quả "Tự xếp chu trình" (đúng hoàn toàn mới được điểm, trạm tính điểm giảm dần, tối đa 3 điểm mỗi chu trình) */
  window.otCC = function (c, n, ok, sec, rel) { return ready.then(function () { if (!sess || !relay) return null; return api('onTapGhi', { ev: [{ t: 'cc', p: page, c: String(c).slice(0, 60), n: String(n || '').slice(0, 120), ok: ok ? 1 : 0, sec: Math.round(sec) || 0, rel: +rel || 0 }] }); }); };
  window.otCCInfo = function () { return ready.then(function () { if (!sess || !relay) return null; return api('onTapCuaToi'); }); };
  window.otInfo = function () { return { sess: sess, ten: ten, vt: vt, staff: staff, gvk: gvk, game: GAME }; };

  /* ---------- ô chào ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.ot-auth{position:relative;font:600 14px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;z-index:60}' +
    '.ot-pill{appearance:none;display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:4px 14px;border-radius:999px;border:1px solid #c9d3e6;background:#fff;color:#1c2340!important;cursor:pointer;font:inherit;text-decoration:none!important;white-space:nowrap}' +
    '.ot-av{width:28px;height:28px;border-radius:50%;background:#2f6fe0;color:#fff;display:grid;place-items:center;font-weight:800;margin-left:-8px}' +
    '.ot-pop{position:absolute;right:0;top:calc(100% + 8px);width:min(320px,92vw);background:#fff;color:#1c2340;border:1px solid #dfe5f2;border-radius:14px;padding:14px;box-shadow:0 14px 34px rgba(0,0,0,.25);font-weight:400;font-size:14px;line-height:1.5}' +
    '.ot-pop[hidden]{display:none}.ot-pop p{margin:0 0 10px}.ot-s{color:#5b6482;font-size:13px}' +
    '.ot-auth .ot-pop a{display:flex;align-items:center;min-height:40px;border-top:1px solid #eef1f8;color:#2f6fe0!important;font-weight:600;text-decoration:none}' +
    '@media (max-width:600px){.ot-nm{display:none}}';
  document.head.appendChild(css);
  var host = document.getElementById('otAuth');
  var box = document.createElement('div'); box.className = 'ot-auth';
  if (host) host.appendChild(box);
  function draw() {
    if (!host) return;
    if (!sess) { box.innerHTML = '<a class="ot-pill" href="' + GAME + '" title="Đăng nhập trong game để lưu quá trình ôn tập">🎮 Đăng nhập trong Game</a>'; return; }
    var first = (ten || 'Em').trim().split(/\s+/).pop().charAt(0).toUpperCase();
    box.innerHTML = '<button type="button" class="ot-pill" id="otMe" aria-expanded="false"><span class="ot-av">' + esc(first) + '</span><span class="ot-nm">' + esc(ten ? 'Chào ' + ten.split(' ').slice(-1)[0] : 'Đã đăng nhập') + '</span></button>' +
      '<div class="ot-pop" id="otPop" hidden><p><b>' + esc(ten || 'Tài khoản game') + '</b><br><span class="ot-s">Đang dùng tài khoản của game Vua Tin Học.</span></p>' +
      '<p class="ot-s" id="otMine">Đang tải…</p>' +
      ((staff || gvk) ? '<a href="' + base + 'tin-hoc/dieu-hanh.html">🎛 Điều hành lớp (thầy cô)</a>' : '') + (staff ? '<a href="' + base + 'tin-hoc/thong-ke.html">📊 Thống kê ôn tập theo lớp</a>' : '') +
      '<a href="' + GAME + '">🎮 Về Game</a></div>';
    var b = box.querySelector('#otMe'), pop = box.querySelector('#otPop');
    b.onclick = function (e) { e.stopPropagation(); pop.hidden = !pop.hidden; b.setAttribute('aria-expanded', String(!pop.hidden)); if (!pop.hidden) mine(); };
  }
  document.addEventListener('click', function (e) { var p = box.querySelector('#otPop'); if (p && !box.contains(e.target)) p.hidden = true; });
  function mine() {
    flush();
    window.otApi('onTapCuaToi').then(function (r) {
      var el = box.querySelector('#otMine'); if (!el) return;
      if (!r || !r.ok) { el.textContent = r && r.err === 'session' ? 'Phiên đăng nhập hết hạn: em mở Game để đăng nhập lại.' : r && r.err === 'op' ? 'Trạm chưa cập nhật chức năng ôn tập.' : 'Chưa tải được thống kê.'; return; }
      var t = r.tong || { doc: 0, giay: 0, tt: 0 };
      el.innerHTML = 'Em đã mở tài liệu <b>' + t.doc + '</b> lần, đọc tổng <b>' + phut(t.giay) + '</b>, bấm vào nội dung <b>' + t.tt + '</b> lần.';
    }).catch(function () { var el = box.querySelector('#otMine'); if (el) el.textContent = 'Không kết nối được trạm.'; });
  }
  draw();

  /* ---------- ghi thống kê ---------- */
  var on = !!sess && !/(thong-ke|dieu-hanh)\.html$/.test(page);
  var Q = [], acc = 0, lastAct = Date.now(), lastLab = '', lastLabT = 0;
  function push(ev) { if (!on) return; Q.push(ev); if (Q.length > 200) Q.shift(); }
  function active() { lastAct = Date.now(); }
  ['pointerdown', 'keydown', 'scroll', 'touchstart', 'wheel'].forEach(function (t) { addEventListener(t, active, { passive: true, capture: true }); });
  var mm = 0; addEventListener('mousemove', function () { var n = Date.now(); if (n - mm > 4000) { mm = n; active(); } }, { passive: true });
  setInterval(function () { if (on && document.visibilityState === 'visible' && document.hasFocus() && Date.now() - lastAct < 60000) acc += 5; }, 5000);
  function flush(beacon) {
    if (!on || !relay) return;
    var ev = Q.slice(); if (acc > 0) ev.push({ t: 'time', p: page, n: title, sec: Math.min(acc, 900) });
    if (!ev.length) return; Q = []; acc = 0;
    var body = JSON.stringify({ op: 'onTapGhi', session: sess, ev: ev });
    if (beacon && navigator.sendBeacon) { try { if (navigator.sendBeacon(relay, new Blob([body], { type: 'text/plain;charset=utf-8' }))) return; } catch (e) {} }
    fetch(relay, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, keepalive: true })
      .then(function (r) { return r.json(); })
      .then(function (r) { if (r && (r.err === 'session' || r.err === 'op')) on = false; })
      .catch(function () { Q = ev.filter(function (x) { return x.t !== 'time'; }).concat(Q); });
  }
  window.otFlush = flush;
  /* 31/12 mục 92: học sinh mở lý thuyết từ một câu hỏi trong game */
  window.otVap = function (g, c) { if (!on) return; push({ t: 'vap', p: page, n: title, g: String(g || '').slice(0, 60), c: String(c || '').slice(0, 60) }); setTimeout(function () { flush(false); }, 1500); };
  setInterval(function () { flush(false); }, 60000);
  /* 02/01/2027 mục 99: nhịp tim "đang ôn tập" cho trang Điều hành lớp của thầy cô (30 giây, chỉ khi trang đang mở) */
  var beatOff = false;
  function beat(roi) { if (!on || staff || beatOff || (!roi && document.visibilityState !== 'visible')) return;
    ready.then(function () { if (!relay) return; fetch(relay, { method: 'POST', keepalive: !!roi, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ op: 'dhNhip', session: sess, k: 'ontap', r: roi ? 1 : 0, s: 'Ôn tập: ' + title }) })
      .then(function (r) { return r.json(); }).then(function (r) { if (r && (r.err === 'op' || r.err === 'session' || r.theoDoi === false)) beatOff = true; }).catch(function () {}); }); }
  setTimeout(beat, 2500); setInterval(beat, 30000);
  document.addEventListener('visibilitychange', function () { beat(document.visibilityState === 'hidden'); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(true); });
  addEventListener('pagehide', function () { flush(true); });
  function label(el) {
    var t = el.getAttribute('data-track') || el.getAttribute('aria-label') || el.innerText || el.textContent || el.getAttribute('href') || el.tagName;
    t = String(t).replace(/\s+/g, ' ').trim().slice(0, 60);
    var q = el.closest && el.closest('.q'); if (q) { var no = q.querySelector('.no'); if (no) t = no.textContent.trim() + ' · ' + t; }
    return t.slice(0, 90);
  }
  document.addEventListener('click', function (e) {
    if (!on || box.contains(e.target)) return;
    var el = e.target.closest && e.target.closest('button, a, [role="button"], summary, select, input, .opt, .dev, .mm-node, label');
    if (!el) return;
    var lab = label(el), n = Date.now(); if (lab === lastLab && n - lastLabT < 1000) return; lastLab = lab; lastLabT = n;
    push({ t: 'act', p: page, n: lab });
  }, true);
  if (on) {
    var k = 'ot-read:' + page, last = 0; try { last = +sessionStorage.getItem(k) || 0; } catch (e) {}
    if (Date.now() - last > 30 * 60000) { push({ t: 'read', p: page, n: title }); try { sessionStorage.setItem(k, String(Date.now())); } catch (e) {} }
    ready.then(function () { setTimeout(function () { flush(false); }, 3000); });
  }
})();
