/* ============================================================
 * AoXuan.World · 壁纸工坊 wallpaper.js
 * 手机/平板/电脑通用：内置像素壁纸 + 上传自定义壁纸（自动压缩）
 * 依赖：无（自包含，localStorage 持久化，键位 aox_wallpaper）
 * 用法：<script src="wallpaper.js?v=20261225a"></script>
 * URL 参数：?wp=moonlight 直接应用某款内置壁纸；?wp=open 打开面板
 * ============================================================ */
(function () {
  'use strict';
  var KEY = 'aox_wallpaper';

  function sget(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function sset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

  /* ---------- 内置像素壁纸（纯 CSS 渐变绘制，零图片资源） ---------- */
  var BUILT = [
    { id: 'moonlight', name: '月夜擂台', css:
      'radial-gradient(2px 2px at 40px 60px,#fff,transparent) 0 0/520px 340px repeat,' +
      'radial-gradient(2px 2px at 160px 30px,#ffe9c9,transparent) 0 0/520px 340px repeat,' +
      'radial-gradient(1px 1px at 310px 250px,#fff,transparent) 0 0/520px 340px repeat,' +
      'radial-gradient(circle 70px at 78% 18%,#ffeecf 0 56px,rgba(255,233,201,.14) 57px 92px,transparent 93px) 0 0/100% 100% no-repeat,' +
      'linear-gradient(180deg,#070312 0%,#141038 30%,#2a1654 50%,#5b2d86 64%,#a34a9e 73%,#e070a0 79%,#f7a76a 83.5%,#17102e 84%) 0 0/100% 100% no-repeat' },
    { id: 'starry', name: '星穹深空', css:
      'radial-gradient(2px 2px at 60px 130px,#fff,transparent) 0 0/420px 280px repeat,' +
      'radial-gradient(1px 1px at 210px 80px,#d9e6ff,transparent) 0 0/420px 280px repeat,' +
      'radial-gradient(2px 2px at 330px 160px,#ffd9ec,transparent) 0 0/420px 280px repeat,' +
      'radial-gradient(1px 1px at 90px 30px,#fff,transparent) 0 0/420px 280px repeat,' +
      'radial-gradient(circle 120px at 50% 30%,rgba(124,77,255,.35),transparent) 0 0/100% 100% no-repeat,' +
      'linear-gradient(180deg,#010106 0%,#0a0620 45%,#1a237e 80%,#0d1440 100%) 0 0/100% 100% no-repeat' },
    { id: 'meadow', name: '草原清晨', css:
      'radial-gradient(2px 2px at 100px 40px,#fff,transparent) 0 0/420px 260px repeat,' +
      'radial-gradient(circle 60px at 80% 18%,rgba(255,244,190,.9) 0 40px,rgba(255,244,190,.25) 41px 70px,transparent 71px) 0 0/100% 100% no-repeat,' +
      'radial-gradient(circle 8px at 20% 62%,#fff176 0 6px,transparent 7px) 0 0/260px 180px repeat,' +
      'linear-gradient(180deg,#7ec8f5 0%,#aee2ff 54%,#5fb53f 54%,#3d8b2a 78%,#6b4220 78%) 0 0/100% 100% no-repeat' },
    { id: 'lava', name: '熔岩洞窟', css:
      'radial-gradient(circle 160px at 18% 82%,rgba(229,83,0,.55),transparent) 0 0/100% 100% no-repeat,' +
      'radial-gradient(circle 130px at 78% 88%,rgba(255,112,40,.45),transparent) 0 0/100% 100% no-repeat,' +
      'radial-gradient(2px 2px at 200px 60px,#ffab6b,transparent) 0 0/380px 240px repeat,' +
      'radial-gradient(1px 1px at 320px 160px,#ff7043,transparent) 0 0/380px 240px repeat,' +
      'linear-gradient(180deg,#0d0200 0%,#2a0800 55%,#4a1500 80%,#1a0400 100%) 0 0/100% 100% no-repeat' },
    { id: 'snow', name: '雪原月光', css:
      'radial-gradient(2px 2px at 60px 40px,#fff,transparent) 0 0/420px 280px repeat,' +
      'radial-gradient(1px 1px at 220px 110px,#e3f2ff,transparent) 0 0/420px 280px repeat,' +
      'radial-gradient(2px 2px at 340px 220px,#fff,transparent) 0 0/420px 280px repeat,' +
      'radial-gradient(circle 64px at 24% 16%,#eaf4ff 0 50px,rgba(234,244,255,.15) 51px 88px,transparent 89px) 0 0/100% 100% no-repeat,' +
      'linear-gradient(180deg,#0d1b3a 0%,#274a7e 55%,#8fb8dd 80%,#dfeeff 100%) 0 0/100% 100% no-repeat' },
    { id: 'ocean', name: '深海世界', css:
      'radial-gradient(2px 2px at 80px 90px,rgba(180,240,255,.9),transparent) 0 0/360px 240px repeat,' +
      'radial-gradient(3px 3px at 260px 190px,rgba(180,240,255,.7),transparent) 0 0/360px 240px repeat,' +
      'radial-gradient(circle 200px at 50% 105%,rgba(0,229,255,.28),transparent) 0 0/100% 100% no-repeat,' +
      'linear-gradient(180deg,#010e1c 0%,#00344a 55%,#00606f 85%,#004d57 100%) 0 0/100% 100% no-repeat' },
    { id: 'sakura', name: '樱花谷', css:
      'radial-gradient(3px 3px at 120px 80px,#ffb7d5,transparent) 0 0/340px 240px repeat,' +
      'radial-gradient(2px 2px at 300px 200px,#ffe0ef,transparent) 0 0/340px 240px repeat,' +
      'radial-gradient(2px 2px at 40px 240px,#ff8abf,transparent) 0 0/340px 240px repeat,' +
      'radial-gradient(circle 180px at 50% 20%,rgba(255,214,235,.25),transparent) 0 0/100% 100% no-repeat,' +
      'linear-gradient(180deg,#1c1030 0%,#52306a 50%,#a35c8e 75%,#ff9ecb 100%) 0 0/100% 100% no-repeat' },
    { id: 'void', name: '虚空秘境', css:
      'radial-gradient(2px 2px at 50px 50px,#b388ff,transparent) 0 0/460px 300px repeat,' +
      'radial-gradient(1px 1px at 180px 140px,#e0d3ff,transparent) 0 0/460px 300px repeat,' +
      'radial-gradient(2px 2px at 380px 240px,#7c4dff,transparent) 0 0/460px 300px repeat,' +
      'radial-gradient(circle 150px at 50% 50%,rgba(124,77,255,.22),transparent) 0 0/100% 100% no-repeat,' +
      'linear-gradient(180deg,#000 0%,#0b0620 40%,#2a0a5e 75%,#0b0620 100%) 0 0/100% 100% no-repeat' }
  ];

  /* ---------- 样式 ---------- */
  var CSS = [
    '.wp-btn{position:fixed;top:66px;right:14px;width:44px;height:44px;z-index:200;cursor:pointer;',
    'background:#160f33;border:3px solid #000;box-shadow:inset 2px 2px 0 #3a2a70,inset -2px -2px 0 #0a0620,3px 3px 0 rgba(0,0,0,.4);',
    'font-size:20px;display:flex;align-items:center;justify-content:center;transition:transform .12s;user-select:none}',
    '.wp-btn:hover{transform:translate(-2px,-2px)}',
    '.wp-btn:active{transform:translateY(2px)}',
    '.wp-mask{position:fixed;inset:0;z-index:900;background:rgba(4,2,14,.7);display:none;align-items:center;justify-content:center;padding:14px}',
    '.wp-mask.open{display:flex}',
    '.wp-panel{width:680px;max-width:96vw;max-height:88vh;overflow-y:auto;background:#160f33;border:4px solid #000;',
    'box-shadow:inset 3px 3px 0 #3a2a70,inset -3px -3px 0 #0a0620,8px 8px 0 rgba(0,0,0,.5),0 0 40px rgba(124,77,255,.25);',
    'padding:22px;color:#e8dcff;font-family:"VT323","Microsoft YaHei",monospace;animation:wpIn .25s cubic-bezier(.2,.9,.3,1.3)}',
    '@keyframes wpIn{from{opacity:0;transform:translateY(26px) scale(.96)}to{opacity:1;transform:none}}',
    '.wp-panel h3{font-family:"Press Start 2P","PingFang SC","Microsoft YaHei",monospace;font-size:15px;color:#ffec8e;',
    'text-shadow:2px 2px 0 #000;margin:0 0 6px;letter-spacing:2px}',
    '.wp-panel .wp-sub{font-size:16px;color:#b8a8e8;margin:0 0 16px;line-height:1.5}',
    '.wp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:12px;margin-bottom:18px}',
    '.wp-swatch{position:relative;height:84px;border:3px solid #000;cursor:pointer;overflow:hidden;',
    'box-shadow:3px 3px 0 rgba(0,0,0,.4);transition:transform .15s;background-size:cover;background-position:center}',
    '.wp-swatch:hover{transform:translate(-2px,-3px) scale(1.03)}',
    '.wp-swatch.sel{box-shadow:0 0 0 3px #ffd54a,0 0 16px rgba(255,213,74,.6),3px 3px 0 rgba(0,0,0,.4)}',
    '.wp-swatch.sel::after{content:"✓";position:absolute;right:5px;bottom:3px;color:#ffec8e;font-size:20px;text-shadow:0 2px 3px #000}',
    '.wp-swatch span{position:absolute;left:0;right:0;bottom:0;background:rgba(6,3,18,.72);color:#fff;font-size:15px;',
    'text-align:center;padding:3px 0;letter-spacing:2px;text-shadow:1px 1px 0 #000}',
    '.wp-custom{border:3px dashed #4a3a78;padding:14px;margin-bottom:16px;text-align:center}',
    '.wp-custom .wp-cur{display:flex;align-items:center;gap:12px;justify-content:center;flex-wrap:wrap;margin-bottom:10px}',
    '.wp-custom .wp-thumb{width:96px;height:54px;border:2px solid #000;background-size:cover;background-position:center;box-shadow:2px 2px 0 rgba(0,0,0,.4)}',
    '.wp-custom .wp-nocur{font-size:15px;color:#8f7cc8}',
    '.wp-btnrow{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}',
    '.wp-act{font-family:"Press Start 2P","PingFang SC","Microsoft YaHei",monospace;font-size:11px;padding:12px 16px;cursor:pointer;',
    'color:#fff;background:#2a1e55;border:3px solid #000;box-shadow:0 4px 0 #17103a,inset 0 2px 0 #4a3a78;',
    'text-shadow:1px 1px 0 #000;transition:transform .1s;user-select:none}',
    '.wp-act:hover{transform:translate(-1px,-2px)}',
    '.wp-act:active{transform:translateY(2px);box-shadow:0 1px 0 #17103a}',
    '.wp-act.gold{color:#3a2000;background:linear-gradient(180deg,#ffe27a,#ffb02e);box-shadow:0 4px 0 #b3541e,inset 0 2px 0 #fff6c9;text-shadow:none}',
    '.wp-act.red{color:#ffd7d7;background:#8e2430;box-shadow:0 4px 0 #4a0e16,inset 0 2px 0 #b04050}',
    '.wp-act[hidden]{display:none}',
    '.wp-toast{position:fixed;bottom:34px;left:50%;transform:translateX(-50%) translateY(80px);z-index:950;opacity:0;',
    'background:#160f33;border:3px solid #ffd54a;color:#ffec8e;font-family:"VT323","Microsoft YaHei",monospace;font-size:18px;',
    'padding:12px 22px;box-shadow:4px 4px 0 rgba(0,0,0,.5);transition:transform .3s,opacity .3s;pointer-events:none;text-shadow:1px 1px 0 #000}',
    '.wp-toast.show{transform:translateX(-50%) translateY(0);opacity:1}',
    '.wp-layer{position:fixed;inset:0;z-index:0;pointer-events:none;background-position:center;background-size:cover;background-repeat:no-repeat}',
    '.wp-layer::after{content:"";position:absolute;inset:0;pointer-events:none;',
    'background:linear-gradient(180deg,rgba(6,3,18,.30),rgba(6,3,18,.12) 40%,rgba(6,3,18,.42))}',
    /* 皮肤商店的 .wrap 无定位层级，防止被壁纸盖住 */
    '.wrap{position:relative;z-index:1}',
    '@media (max-width:600px){.wp-btn{top:56px;right:8px;width:42px;height:42px}.wp-panel{padding:16px}.wp-grid{grid-template-columns:repeat(2,1fr)}.wp-swatch{height:96px}}',
    '@media (prefers-reduced-motion:reduce){.wp-panel{animation:none}}'
  ].join('\n');

  /* ---------- DOM ---------- */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function toast(msg) {
    var t = document.querySelector('.wp-toast');
    if (!t) { t = el('div', 'wp-toast'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  var mask, layer, input, gridEl, thumbEl, customBox;

  function build() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

    layer = el('div', 'wp-layer'); layer.id = 'wpLayer'; layer.style.display = 'none';
    document.body.insertBefore(layer, document.body.firstChild);

    var btn = el('button', 'wp-btn', '🖼');
    btn.type = 'button'; btn.title = '壁纸工坊（换壁纸 / 上传图片）'; btn.setAttribute('aria-label', '更换壁纸');
    btn.addEventListener('click', function () { openPanel(); });
    document.body.appendChild(btn);

    mask = el('div', 'wp-mask'); mask.id = 'wpMask';
    var panel = el('div', 'wp-panel');
    panel.appendChild(el('h3', null, '🖼 壁纸工坊'));
    panel.appendChild(el('p', 'wp-sub', '挑一款内置像素壁纸，或从手机相册上传你自己的图片（自动压缩适配手机存储）。所有门户页面都会生效！'));

    gridEl = el('div', 'wp-grid');
    BUILT.forEach(function (w) {
      var s = el('div', 'wp-swatch');
      s.style.background = w.css; s.style.backgroundSize = 'cover'; s.style.backgroundPosition = 'center';
      s.setAttribute('role', 'button'); s.tabIndex = 0; s.title = w.name;
      s.appendChild(el('span', null, w.name));
      s.addEventListener('click', function () { applyBuiltin(w.id); });
      s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); applyBuiltin(w.id); } });
      gridEl.appendChild(s);
    });
    panel.appendChild(gridEl);

    customBox = el('div', 'wp-custom');
    var cur = el('div', 'wp-cur');
    thumbEl = el('div', 'wp-thumb'); thumbEl.style.display = 'none';
    cur.appendChild(thumbEl);
    cur.appendChild(el('div', 'wp-nocur', customText()));
    customBox.appendChild(cur);
    var row = el('div', 'wp-btnrow');
    var up = el('button', 'wp-act gold', '📱 上传我的图片');
    up.type = 'button';
    input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*'; input.hidden = true;
    input.addEventListener('change', function () { if (input.files && input.files[0]) handleFile(input.files[0]); input.value = ''; });
    up.addEventListener('click', function () { input.click(); });
    var clearBtn = el('button', 'wp-act red', '🗑 清除自定义');
    clearBtn.type = 'button';
    clearBtn.addEventListener('click', function () {
      var w = sget(KEY, null);
      if (w && w.type === 'custom') { restoreDefault(); } else { toast('当前没有自定义壁纸'); }
    });
    row.appendChild(up); row.appendChild(clearBtn);
    customBox.appendChild(row);
    panel.appendChild(customBox);

    var foot = el('div', 'wp-btnrow');
    var reset = el('button', 'wp-act', '♻️ 恢复默认');
    reset.type = 'button';
    reset.addEventListener('click', function () { restoreDefault(); closePanel(); });
    var done = el('button', 'wp-act gold', '✔ 完成');
    done.type = 'button';
    done.addEventListener('click', closePanel);
    foot.appendChild(reset); foot.appendChild(done);
    panel.appendChild(foot);

    // 桌面拖拽上传
    panel.addEventListener('dragover', function (e) { e.preventDefault(); });
    panel.addEventListener('drop', function (e) {
      e.preventDefault();
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });

    mask.appendChild(panel);
    mask.addEventListener('click', function (e) { if (e.target === mask) closePanel(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });
    document.body.appendChild(mask);
    refreshCustom();
  }

  function customText() { return '上传后保存在这台设备的浏览器里'; }

  function openPanel() { mask.classList.add('open'); markSelected(); refreshCustom(); }
  function closePanel() { mask.classList.remove('open'); }

  function markSelected() {
    var w = sget(KEY, null);
    [].forEach.call(gridEl.children, function (s, i) {
      s.classList.toggle('sel', !!(w && w.type === 'builtin' && w.id === BUILT[i].id));
    });
  }

  function refreshCustom() {
    var w = sget(KEY, null);
    if (w && w.type === 'custom' && w.img) {
      thumbEl.style.display = 'block'; thumbEl.style.backgroundImage = 'url(' + w.img + ')';
    } else { thumbEl.style.display = 'none'; }
  }

  /* ---------- 应用 ---------- */
  function showLayer(bgCss) {
    layer.style.background = bgCss;
    layer.style.display = 'block';
    var nsky = document.querySelector('.nsky');       // 门户夜景层让位
    if (nsky) nsky.style.display = 'none';
  }
  function hideLayer() {
    layer.style.display = 'none';
    var nsky = document.querySelector('.nsky');
    if (nsky) nsky.style.display = '';
  }
  function applyBuiltin(id, silent) {
    var w = null;
    for (var i = 0; i < BUILT.length; i++) if (BUILT[i].id === id) w = { type: 'builtin', id: id, name: BUILT[i].name };
    if (!w) return;
    showLayer(BUILT.find ? BUILT.find(function (b) { return b.id === id; }).css : byId(id).css);
    if (!sset(KEY, w)) toast('⚠️ 壁纸已应用，但本设备无法保存');
    else if (!silent) toast('✅ 已换上「' + w.name + '」壁纸');
    markSelected(); refreshCustom();
  }
  function byId(id) { for (var i = 0; i < BUILT.length; i++) if (BUILT[i].id === id) return BUILT[i]; return null; }
  function restoreDefault() {
    try { localStorage.removeItem(KEY); } catch (e) {}
    hideLayer(); markSelected(); refreshCustom();
    toast('♻️ 已恢复默认壁纸');
  }

  /* ---------- 上传：压缩 → 持久化（逐级降质直到存得下） ---------- */
  function handleFile(file) {
    if (!file || (file.type && file.type.indexOf('image/') !== 0)) { toast('⚠️ 请选择图片文件'); return; }
    toast('⏳ 正在处理图片…');
    var reader = new FileReader();
    reader.onerror = function () { toast('⚠️ 图片读取失败，换一张试试'); };
    reader.onload = function (e) {
      var img = new Image();
      img.onerror = function () { toast('⚠️ 这种图片格式读不出来，请用 JPG/PNG'); };
      img.onload = function () {
        var attempts = [{ max: 1600, q: 0.85 }, { max: 1280, q: 0.8 }, { max: 1024, q: 0.72 }, { max: 800, q: 0.66 }];
        var dataURL = null, fallback = (typeof e.target.result === 'string' && e.target.result.length < 2400000) ? e.target.result : null;
        for (var i = 0; i < attempts.length; i++) {
          dataURL = compress(img, attempts[i].max, attempts[i].q);
          if (!dataURL) break;                      // canvas 画不了（如部分 HEIC）
          if (sset(KEY, { type: 'custom', img: dataURL })) {
            showLayer('#000000 url(' + dataURL + ') center/cover no-repeat');
            toast('✅ 自定义壁纸已上传并保存！');
            markSelected(); refreshCustom();
            return;
          }
        }
        // 压缩后仍存不下 → 尝试原图直存 → 再不行就仅本次生效
        if (fallback && sset(KEY, { type: 'custom', img: fallback })) {
          showLayer('#000000 url(' + fallback + ') center/cover no-repeat');
          toast('✅ 壁纸已上传（原图直存）'); markSelected(); refreshCustom(); return;
        }
        if (dataURL) {
          showLayer('#000000 url(' + dataURL + ') center/cover no-repeat');
          toast('⚠️ 设备存储已满：壁纸本次生效但不会记住');
        } else {
          toast('⚠️ 图片处理失败，请换 JPG/PNG 试试');
        }
        markSelected(); refreshCustom();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function compress(img, max, q) {
    try {
      var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
      if (!w || !h) return null;
      var scale = Math.min(1, max / Math.max(w, h));
      var cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
      var c = document.createElement('canvas'); c.width = cw; c.height = ch;
      var ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, cw, ch);
      var out = c.toDataURL('image/jpeg', q);
      return (out && out.length > 30) ? out : null;
    } catch (e) { return null; }
  }

  /* ---------- 对外 API ---------- */
  window.AOXWallpaper = {
    apply: function (id) { applyBuiltin(id, false); },
    reset: restoreDefault,
    open: openPanel,
    builtins: BUILT.map(function (b) { return { id: b.id, name: b.name }; })
  };

  /* ---------- 启动 ---------- */
  function init() {
    build();
    var saved = sget(KEY, null);
    if (saved && saved.type === 'builtin' && byId(saved.id)) applyBuiltin(saved.id, true);
    else if (saved && saved.type === 'custom' && saved.img) showLayer('#000000 url(' + saved.img + ') center/cover no-repeat');
    // URL 参数：?wp=<id> 应用内置壁纸；?wp=open 打开面板
    try {
      var m = location.search.match(/[?&]wp=([a-z]+)/i);
      if (m) {
        if (m[1].toLowerCase() === 'open') openPanel();
        else if (byId(m[1].toLowerCase())) applyBuiltin(m[1].toLowerCase(), true);
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
