/* ============================================================
   voice.js — AoXuan 网站语音模块 (Web Speech API)
   朗读: AOXVoice.speak(text, lang, opts)  lang 'zh'/'en'
         AOXVoice.stop() / setEnabled(v) / isEnabled()
         AOXVoice.strip(html) HTML转纯文本
   语音输入(仅Chrome/Edge): AOXVoice.listen(cb) / sttSupported()
   右上角自动注入 🗣️ 朗读开关, 持久化 localStorage['mc_voice']
   ============================================================ */
(function (global) {
  "use strict";
  var SS = global.speechSynthesis, SU = global.SpeechSynthesisUtterance;
  var SR = global.SpeechRecognition || global.webkitSpeechRecognition;
  var supported = !!(SS && SU);

  var enabled = true;
  try { if (localStorage.getItem('mc_voice') === '0') enabled = false; } catch (e) {}

  /* ---- 语音列表(异步加载, 优先本地语音, 其次 zh-CN / en-US) ---- */
  var zhVoice = null, enVoice = null;
  function pickVoices() {
    if (!supported) return;
    var vs = SS.getVoices() || [];
    if (!vs.length) return;
    function pick(matchAll) {
      return vs.filter(function (v) { return matchAll(v) && v.localService; })[0]
          || vs.filter(matchAll)[0] || null;
    }
    zhVoice = pick(function (v) { return /^zh([-_]|$)/i.test(v.lang) && /CN|cmn/i.test(v.lang + v.name); })
           || pick(function (v) { return /^zh/i.test(v.lang); });
    enVoice = pick(function (v) { return /^en([-_]|$)/i.test(v.lang) && /US/i.test(v.lang); })
           || pick(function (v) { return /^en/i.test(v.lang); });
  }
  if (supported) {
    pickVoices();
    if (typeof SS.addEventListener === 'function') SS.addEventListener('voiceschanged', pickVoices);
    else SS.onvoiceschanged = pickVoices;
  }

  /* ---- HTML 转纯文本(朗读助手回答用): 换行转停顿, 去标签/emoji, 截断300字 ---- */
  function strip(html) {
    var s = String(html == null ? '' : html);
    s = s.replace(/<br\s*\/?>/gi, '，').replace(/<\/(p|div|li|h\d)>/gi, '。');
    s = s.replace(/<[^>]+>/g, '');
    s = s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
         .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    s = s.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{2190}-\u{21FF}]/gu, '');
    s = s.replace(/\s+/g, ' ').trim();
    return s.substring(0, 300);
  }

  /* ---- 朗读. opts: {interrupt:false 不打断队列, rate, pitch, volume} ---- */
  var errToasted = false;   // 首次朗读出错时提示一次(常见: Chrome 只有联网语音/无语音包)
  function buildUtterance(text, lang, opts, retryNoVoice) {
    var u = new SU(text);
    var isEn = (lang === 'en');
    u.lang = isEn ? 'en-US' : 'zh-CN';
    var v = isEn ? enVoice : zhVoice;
    if (v && !retryNoVoice) u.voice = v;
    u.rate = opts.rate || (isEn ? 0.85 : 1);   // 英文慢速便于跟读
    u.pitch = opts.pitch || 1.05;
    u.volume = (opts.volume != null) ? opts.volume : 1;
    u.onerror = function (ev) {
      try { console.warn('[AOXVoice] 朗读出错:', ev.error || ev, '| 语音:', (v && v.name) || '默认'); } catch (e2) {}
      if (!errToasted) {
        errToasted = true;
        if (typeof global.toast === 'function') toast('⚠️ 朗读不可用(' + (ev.error || '未知') + ')，换 Edge 浏览器试试');
      }
    };
    return u;
  }
  function speak(text, lang, opts) {
    if (!supported || !enabled) return;
    text = (text == null) ? '' : String(text);
    if (!text) return;
    opts = opts || {};
    var launch = function (retryNoVoice) {
      try {
        var u = buildUtterance(text, lang, opts, retryNoVoice);
        var firstHandler = u.onerror;
        if (!retryNoVoice) {
          // 指定语音出错时自动降级为浏览器默认语音重试一次
          u.onerror = function (ev) {
            firstHandler(ev);
            try { SS.cancel(); setTimeout(function () { launch(true); }, 80); } catch (e2) {}
          };
        }
        SS.speak(u);
        if (SS.paused) SS.resume();
      } catch (e) {}
    };
    try {
      if (opts.interrupt !== false) {
        SS.cancel();
        // Chrome 已知问题: cancel 后立即 speak 可能被吞, 延迟发射
        setTimeout(function () { launch(false); }, 60);
      } else {
        launch(false);
      }
    } catch (e) {}
  }
  function stop() { try { if (SS) SS.cancel(); } catch (e) {} }
  function setEnabled(v) {
    enabled = !!v;
    if (!enabled) stop();
    try { localStorage.setItem('mc_voice', enabled ? '1' : '0'); } catch (e) {}
  }
  function isEnabled() { return enabled; }

  /* ---- 语音输入: cb = {partial(t), final(t), error(code), end()} ---- */
  function listen(cb) {
    if (!SR) { if (cb && cb.error) cb.error('not-supported'); return null; }
    try {
      var rec = new SR();
      rec.lang = 'zh-CN';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.onresult = function (ev) {
        var fin = '', par = '';
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          if (ev.results[i].isFinal) fin += ev.results[i][0].transcript;
          else par += ev.results[i][0].transcript;
        }
        if (fin && cb && cb.final) cb.final(fin);
        else if (par && cb && cb.partial) cb.partial(par);
      };
      rec.onerror = function (ev) { if (cb && cb.error) cb.error(ev.error || 'unknown'); };
      rec.onend = function () { if (cb && cb.end) cb.end(); };
      rec.start();
      return rec;
    } catch (e) { if (cb && cb.error) cb.error('start-failed'); return null; }
  }
  function sttSupported() { return !!SR; }

  /* ---- iOS/微信内核: 首次用户手势内预解锁 TTS(播一个静音空格) ---- */
  var unlocked = false;
  function unlock() {
    if (unlocked || !supported) return;
    unlocked = true;
    try { var u = new SU(' '); u.volume = 0; SS.speak(u); } catch (e) {}
  }
  document.addEventListener('touchend', unlock, { once: true, passive: true });
  document.addEventListener('mousedown', unlock, { once: true });

  /* ---- 看门狗: Chrome 长句被暂停的 bug 兜底 ---- */
  setInterval(function () { try { if (supported && SS.speaking && SS.paused) SS.resume(); } catch (e) {} }, 5000);

  /* ---- 诊断: 控制台执行 AOXVoice.diag() 查看语音环境 ---- */
  function diag() {
    var vs = supported ? (SS.getVoices() || []) : [];
    return {
      supported: supported,
      enabled: enabled,
      voices: vs.length,
      zh: zhVoice ? zhVoice.name + (zhVoice.localService ? '(本地)' : '(联网)') : null,
      en: enVoice ? enVoice.name + (enVoice.localService ? '(本地)' : '(联网)') : null,
      tip: '无zh语音时Chrome仅提供联网语音(国内可能静音), 建议用 Edge 浏览器'
    };
  }

  /* ---- 右上角 🗣️ 开关按钮(排在音效开关下方) ---- */
  function initToggle() {
    if (!supported) return;                      // 无 TTS 环境不显示
    if (document.querySelector('.voice-toggle')) return;
    var css = document.createElement('style');
    css.textContent =
      '.voice-toggle{position:fixed;top:64px;right:14px;width:44px;height:44px;background:var(--mc-night,#0d1b2a);border:3px solid #000;box-shadow:inset -2px -2px 0 rgba(0,0,0,.3),inset 2px 2px 0 rgba(255,255,255,.15);font-size:20px;cursor:pointer;z-index:200;display:flex;align-items:center;justify-content:center;transition:transform .1s;-webkit-tap-highlight-color:transparent}' +
      '.voice-toggle:hover{transform:translateY(-2px)}.voice-toggle:active{transform:translateY(1px)}' +
      '.voice-toggle.muted{color:#555;opacity:.6}' +
      '.voice-toggle.speaking{animation:vtPulse 1s infinite}@keyframes vtPulse{50%{box-shadow:0 0 0 4px rgba(77,208,225,.5)}}' +
      '@media(max-width:768px){.voice-toggle{top:56px;right:8px;width:40px;height:40px}}';
    document.head.appendChild(css);
    var btn = document.createElement('button');
    btn.className = 'voice-toggle' + (enabled ? '' : ' muted');
    btn.title = '开关朗读语音';
    btn.textContent = '🗣️';
    btn.addEventListener('click', function () {
      setEnabled(!enabled);
      btn.classList.toggle('muted', !enabled);
      if (typeof global.toast === 'function') toast(enabled ? '🗣️ 朗读已开启' : '🤫 朗读已关闭');
      if (enabled) speak('朗读已开启', 'zh');
    });
    document.body.appendChild(btn);
  }

  global.AOXVoice = {
    speak: speak, stop: stop, setEnabled: setEnabled, isEnabled: isEnabled,
    strip: strip, listen: listen, sttSupported: sttSupported, supported: supported, diag: diag
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initToggle);
  else initToggle();
})(window);
