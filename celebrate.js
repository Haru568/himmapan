// ฉากฉลองเมื่อบอสตาย: แสดงกิลด์ที่โจมตีบอสมากที่สุด พร้อมตัวละครและชื่อสมาชิกทุกคน
// ใช้ทั้งในเกม (ui.js) และหน้าครูขึ้นจอ (teacher.html)
window.Celebrate = (function () {
  var BASE = window.IMG_BASE != null ? window.IMG_BASE : 'assets/characters/';
  var img = function (id) { return BASE + id + '.webp'; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var css = [
    '.cel{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;overflow:auto;padding:3vh 3vw 2vh;',
    'background:radial-gradient(ellipse at 50% 30%,rgba(70,44,150,.98),rgba(10,6,30,.99) 70%);color:#f4efff;font-family:"Sarabun",system-ui,sans-serif;animation:celIn .5s ease}',
    '@keyframes celIn{from{opacity:0}to{opacity:1}}',
    '.cel h1,.cel h2{font-family:"Prompt",system-ui,sans-serif;margin:0;text-align:center}',
    '.cel .cel-top{display:flex;align-items:center;gap:2vw;margin-bottom:1vh}',
    '.cel .cel-boss{width:min(13vw,140px);filter:grayscale(1) brightness(.6);animation:celFall 1.2s ease forwards}',
    '@keyframes celFall{0%{transform:none;opacity:1}60%{transform:rotate(-8deg) translateY(4px)}100%{transform:rotate(-14deg) translateY(16px) scale(.9);opacity:.55}}',
    '.cel h1{font-size:clamp(26px,4.2vw,56px);color:#ffe3a3;text-shadow:0 0 24px rgba(245,200,107,.6)}',
    '.cel .cel-sub{font-size:clamp(16px,2vw,24px);color:#d8cdfa;text-align:center}',
    '.cel .cel-guild{margin:1.2vh 0 .8vh;padding:.35em 1.4em;border-radius:999px;font-family:"Prompt",sans-serif;font-weight:700;font-size:clamp(22px,3vw,40px);',
    'color:#140d33;box-shadow:0 0 40px var(--gc);background:var(--gc);animation:celPop .6s .5s both cubic-bezier(.2,1.6,.4,1)}',
    '.cel .cel-dmg{font-size:clamp(15px,1.8vw,22px);color:#ffe3a3;margin-bottom:1.6vh;text-align:center;animation:celIn .6s .8s both}',
    '.cel .cel-grid{display:grid;grid-template-columns:repeat(var(--cols,4),clamp(104px,12vw,170px));justify-content:center;gap:1.6vh 1.2vw}',
    '.cel .cel-m{text-align:center;background:rgba(255,255,255,.07);border:2px solid var(--gc);border-radius:18px;padding:6px 6px 8px;animation:celPop .5s both cubic-bezier(.2,1.6,.4,1)}',
    '.cel .cel-m img{width:100%;height:clamp(64px,12vh,140px);object-fit:contain;filter:drop-shadow(0 6px 12px rgba(0,0,0,.5));animation:celBob 2.4s ease-in-out infinite}',
    '.cel .cel-m b{display:block;font-family:"Prompt",sans-serif;font-size:clamp(13px,1.4vw,19px);line-height:1.25;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.cel .cel-m small{display:block;color:#ffe3a3;font-size:clamp(12px,1.1vw,15px)}',
    '.cel .cel-m.mvp{border-color:#ffe3a3;box-shadow:0 0 26px rgba(255,227,163,.7)}',
    '.cel .cel-m.mvp::before{content:"👑";display:block;font-size:26px;margin:-26px 0 -6px}',
    '@keyframes celPop{from{opacity:0;transform:scale(.4) translateY(30px)}to{opacity:1;transform:none}}',
    '@keyframes celBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}',
    '.cel .cel-close{margin-top:2vh;border:1px solid rgba(245,200,107,.5);background:#f5c86b;color:#140d33;font-family:"Prompt",sans-serif;font-weight:700;font-size:18px;padding:10px 28px;border-radius:12px;cursor:pointer}',
    '.cel-cf{position:fixed;top:-12px;width:10px;height:16px;z-index:9001;pointer-events:none;animation:celDrop linear forwards}',
    '@keyframes celDrop{to{transform:translateY(110vh) rotate(720deg)}}'
  ].join('');
  function ensureCss() {
    if (document.getElementById('cel-css')) return;
    var s = document.createElement('style'); s.id = 'cel-css'; s.textContent = css; document.head.appendChild(s);
  }
  function confetti(n) {
    var colors = ['#f5c86b', '#e57bb8', '#5dcad5', '#9b7bea', '#7fd99a', '#ff8a3d'];
    for (var i = 0; i < n; i++) {
      var d = document.createElement('div'); d.className = 'cel-cf';
      d.style.left = (Math.random() * 100) + 'vw'; d.style.background = colors[i % colors.length];
      d.style.animationDuration = (2.2 + Math.random() * 2) + 's'; d.style.animationDelay = (Math.random() * 1.2) + 's';
      document.body.appendChild(d);
      setTimeout(function (el) { el.remove(); }.bind(null, d), 5000);
    }
  }
  // board: ผลจาก action=board  opts: { bossName, bossImg, color(guild)->สี, charOk(id)->bool, onClose }
  function leader(board) {
    var gs = (board && board.guilds || []).slice().sort(function (a, b) { return (b.boss - a.boss) || (b.score - a.score); });
    return gs[0] && (gs[0].boss || gs[0].score) ? gs[0] : null;
  }
  function show(board, opts) {
    opts = opts || {};
    ensureCss();
    var g = leader(board); if (!g) return null;
    var color = (opts.color && opts.color(g.guild)) || '#f5c86b';
    var mvp = g.members.reduce(function (m, x) { return x.boss > (m ? m.boss : 0) ? x : m; }, null);
    var members = g.members.map(function (m, i) {
      var ch = m.char && (!opts.charOk || opts.charOk(m.char)) ? m.char : 'hanuman';
      return '<div class="cel-m' + (mvp && m === mvp ? ' mvp' : '') + '" style="animation-delay:' + (0.9 + i * 0.15).toFixed(2) + 's">' +
        '<img src="' + img(ch) + '" alt="" style="animation-delay:' + (i * 0.3).toFixed(1) + 's">' +
        '<b>' + esc(m.name || ('เลขที่ ' + m.number)) + '</b><small>' + (m.boss ? '⚔ ' + m.boss : 'เลขที่ ' + esc(m.number)) + '</small></div>';
    }).join('');
    var el = document.createElement('div'); el.className = 'cel'; el.style.setProperty('--gc', color);
    var n = g.members.length; el.style.setProperty('--cols', n <= 5 ? Math.max(n, 1) : n <= 8 ? 4 : 5);
    el.innerHTML = '<div class="cel-top">' + (opts.bossImg ? '<img class="cel-boss" src="' + img(opts.bossImg) + '" alt="">' : '') +
      '<div><h1>ปราบ' + esc(opts.bossName || 'บอส') + 'สำเร็จ!</h1><div class="cel-sub">กิลด์ที่โจมตีมากที่สุดวันนี้</div></div></div>' +
      '<div class="cel-guild">🏆 กิลด์' + esc(g.guild) + '</div>' +
      '<div class="cel-dmg">ความเสียหายรวม ' + g.boss + ' · สมาชิก ' + g.members.length + ' คน</div>' +
      '<div class="cel-grid">' + members + '</div>' +
      (opts.noClose ? '' : '<button class="cel-close">' + esc(opts.closeText || 'ไปต่อ') + '</button>');
    document.body.appendChild(el);
    confetti(160); setTimeout(function () { if (el.isConnected) confetti(100); }, 2500);
    var close = function () { el.remove(); if (opts.onClose) opts.onClose(); };
    var b = el.querySelector('.cel-close'); if (b) b.onclick = close;
    return { el: el, close: close };
  }
  return { show: show, leader: leader };
})();
