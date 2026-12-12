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

  /* ---- 语音列表(异步加载, 优先 zh-CN / en-US) ---- */
  var zhVoice = null, enVoice = null;
  function pickVoices() {
    if (!supported) return;
    var vs = SS.getVoices() || [];
    if (!vs.length) return;
    zhVoice = vs.filter(function (v) { return /^zh([-_]|$)/i.test(v.lang) && /CN|cmn/i.test(v.lang + v.name); })[0]
             || vs.filter(function (v) { return /^zh/i.test(v.lang); })[0] || null;
    enVoice = vs.filter(function (v) { return /^en([-_]|$)/i.test(v.lang) && /US/i.test(v.lang); })[0]
             || vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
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
  function speak(text, lang, opts) {
    if (!supported || !enabled) return;
    text = (text == null) ? '' : String(text);
    if (!text) return;
    opts = opts || {};
    try {
      if (opts.interrupt !== false) SS.cancel();
      var u = new SU(text);
      var isEn = (lang === 'en');
      u.lang = isEn ? 'en-US' : 'zh-CN';
      var v = isEn ? enVoice : zhVoice;
      if (v) u.voice = v;
      u.rate = opts.rate || (isEn ? 0.85 : 1);   // 英文慢速便于跟读
      u.pitch = opts.pitch || 1.05;
      u.volume = (opts.volume != null) ? opts.volume : 1;
      SS.speak(u);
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
    strip: strip, listen: listen, sttSupported: sttSupported, supported: supported
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initToggle);
  else initToggle();
})(window);
