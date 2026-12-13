/* ============================================================
   skins.js — AoXuan 百万皮肤系统 (Web 纯前端, 无依赖)
   - SkinGen.get(id)  确定性生成 1,000,000 个皮肤 (编号 0~999999)
     免费池 0~989999 / 至尊池(充值专享) 990000~999999
   - SkinBank 钻石钱包 (aox_diamonds)
   - SkinSys 拥有/装备注册 (aox_skins / aox_skin_eq) + 全站特效应用
   - 特效: 方块重着色/emoji雨/彩虹背景/雷电框/点击粒子/光标拖尾
   - 技能(perk): 经验/钻石/签到/宠物/宝箱/巧克力/每日/抽卡 加成
   ============================================================ */
(function (global) {
  "use strict";
  var doc = global.document;

  /* ---------- 存储(带 aox_ 前缀, 自动避开 XP 钩子) ---------- */
  function sget(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function sset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function sdel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function toast(msg) {
    if (typeof global.toast === 'function') { global.toast(msg); return; }
    try { console.log('[skins] ' + msg); } catch (e) {}
  }
  function dayStr(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* ---------- 稀有度 ---------- */
  var TIERS = {
    common:  { name: '普通', chip: '#9e9e9e', price: 50 },
    rare:    { name: '稀有', chip: '#42a5f5', price: 200 },
    epic:    { name: '史诗', chip: '#ab47bc', price: 800 },
    legend:  { name: '传说', chip: '#ffd700', price: 3000 },
    supreme: { name: '至尊', chip: '#ff3d71', price: 0 }   // 充值专享, 不直售
  };
  var TIER_ORDER = { common: 0, rare: 1, epic: 2, legend: 3, supreme: 4 };

  /* ---------- 名称素材 ---------- */
  var NAME_PRE = ['闪耀', '暗黑', '机械', '彩虹', '冰霜', '熔岩', '幻影', '黄金', '星空', '翡翠', '雷霆', '水晶', '像素', '霓虹', '钻石', '王者', '圣光', '暗夜', '猫猫', '狗狗', '泡泡', '糖果', '疾风', '烈焰', '寒冰', '神秘', '远古', '魔法', '赛博', '月影'];
  var NAME_CORE = ['方块', '骑士', '法师', '刺客', '国王', '公主', '神龙', '凤凰', '机器人', '外星人', '熊猫', '兔子', '狐狸', '鲨鱼', '恐龙', '宇航员', '巫师', '精灵', '武士', '忍者', '史莱姆', '苦力怕', '末影人', '狼王', '虎尊', '独角兽', '战车', '飞艇', '堡垒', '宝石'];
  var NAME_SUF = ['I', 'II', 'III', 'MAX', 'Pro', 'Plus', '·觉醒', '·进化', '·终极', '·完全体', '·超凡', '·无双', '·神话', '·典藏', '·限定', '·闪光', '·幻彩', '·王者', '·荣耀', '·传奇'];
  var EMOJIS = ['🎮', '👾', '🎯', '🚀', '⭐', '🌙', '☀️', '🍄', '⛏️', '💎', '🏆', '🎭', '🦊', '🐼', '🐸', '🐙', '🦄', '🐉', '👑', '🔥', '❄️', '🌈', '⚡', '🌟', '🎵', '🪐', '🍔', '🧨', '🛡️', '⚔️'];

  /* ---------- 特效类型 ---------- */
  var EFFECTS = [
    { id: 'blocks',  name: '经典方块', emoji: '⬛', desc: '专属配色的像素方块飘落' },
    { id: 'stars',   name: '星星闪烁', emoji: '✨', desc: '满天星星闪烁点缀' },
    { id: 'snow',    name: '雪花飘飘', emoji: '❄️', desc: '雪花缓缓飘落' },
    { id: 'rainbow', name: '彩虹渐变', emoji: '🌈', desc: '页面背景流动彩虹' },
    { id: 'sakura',  name: '樱花飞舞', emoji: '🌸', desc: '樱花瓣漫天飞舞' },
    { id: 'notes',   name: '音符飘落', emoji: '🎵', desc: '音符从天而降' },
    { id: 'pixel',   name: '像素雨',   emoji: '🌧️', desc: '黑客帝国式绿色代码雨' },
    { id: 'firefly', name: '萤火虫',   emoji: '🪲', desc: '发光萤火虫四处游荡' },
    { id: 'coins',   name: '金币雨',   emoji: '🪙', desc: '金币哗啦啦地下' },
    { id: 'fire',    name: '火焰拖尾', emoji: '🔥', desc: '鼠标移动带火焰粒子' },
    { id: 'thunder', name: '雷电边框', emoji: '⚡', desc: '页面边框闪电环绕发光' },
    { id: 'hearts',  name: '爱心泡泡', emoji: '💗', desc: '点击冒出爱心' }
  ];

  /* ---------- 技能(数值按稀有度倍率缩放) — 不产免费钻石, 只做加成/折扣 ---------- */
  var PERKS = [
    { id: 'exp',      name: '经验加成',  unit: '%',  base: 5,  fmt: function (v) { return '经验获取 +' + v + '%'; } },
    { id: 'task',     name: '任务奖励',  unit: '%',  base: 5,  fmt: function (v) { return '每日任务钻石 +' + v + '%'; } },
    { id: 'pet',      name: '宠物卖萌',  unit: '%',  base: 10, fmt: function (v) { return '宠物卖萌冷却 -' + v + '%'; } },
    { id: 'lucky',    name: '宝箱加速',  unit: '%',  base: 10, fmt: function (v) { return '幸运宝箱冷却 -' + v + '%'; } },
    { id: 'choco',    name: '胜场犒赏',  unit: '%',  base: 10, fmt: function (v) { return '游戏胜利巧克力 +' + v + '%'; } },
    { id: 'gachadisc', name: '扭蛋折扣', unit: '%',  base: 5,  fmt: function (v) { return '扭蛋价格 -' + v + '%'; } },
    { id: 'gacha',    name: '抽卡幸运',  unit: '%',  base: 2,  fmt: function (v) { return '扭蛋出史诗+概率 +' + v + '%'; } },
    { id: 'discount', name: '皮肤折扣',  unit: '%',  base: 3,  fmt: function (v) { return '皮肤购买立减 ' + v + '%'; } }
  ];
  var TIER_MULT = { common: 1, rare: 2, epic: 3, legend: 5, supreme: 8 };

  /* ---------- 确定性哈希 ---------- */
  function hash32(n) {
    n = (n ^ 61) ^ (n >>> 16);
    n = (n + (n << 3)) | 0;
    n = n ^ (n >>> 4);
    n = Math.imul(n, 0x27d4eb2d);
    n = n ^ (n >>> 15);
    return n >>> 0;
  }
  function h(id, salt) { return hash32((id ^ Math.imul(salt, 0x9E3779B1)) >>> 0); }

  /* ---------- 生成器: SkinGen.get(id) ---------- */
  function get(id) {
    id = Math.floor(+id || 0);
    if (!isFinite(id)) id = 0;
    id = ((id % 1000000) + 1000000) % 1000000;
    /* 彩蛋皮肤: 520520 剧场之光 (秘密剧场全集奖励) */
    if (id === 520520) {
      return {
        id: 520520, tier: 'legend', tierName: TIERS.legend.name, chip: TIERS.legend.chip,
        name: '【剧场之光·限定】', emoji: '🎭',
        effect: 'rainbow', effectName: '彩虹渐变', effectDesc: '页面背景流动彩虹 + 剧场限定彩带',
        palette: ['hsl(300,90%,60%)', 'hsl(190,90%,45%)'], hue: 300,
        perk: { id: 'task', name: '任务奖励', val: 25, unit: '%', desc: '每日任务钻石 +25%' },
        price: 0, supreme: false
      };
    }
    var supreme = id >= 990000;
    var r1 = h(id, 1), v = r1 % 100;
    var tier = supreme ? 'supreme' : (v < 70 ? 'common' : v < 90 ? 'rare' : v < 98 ? 'epic' : 'legend');
    var t = TIERS[tier];
    var r2 = h(id, 2), r3 = h(id, 3), r4 = h(id, 4), r5 = h(id, 5), r6 = h(id, 6);

    var hue = supreme ? (40 + (r3 % 30)) : (r3 % 360);   // 至尊固定金色调
    var sat = supreme ? 100 : (65 + r5 % 25);
    var palette = [
      'hsl(' + hue + ',' + sat + '%,58%)',
      'hsl(' + ((hue + 40 + (r5 % 40)) % 360) + ',' + (sat + 5) + '%,42%)'
    ];
    if (supreme) { palette[0] = 'hsl(' + hue + ',100%,60%)'; palette[1] = 'hsl(' + ((hue + 50) % 360) + ',100%,45%)'; }

    var eff = EFFECTS[supreme ? (r6 % EFFECTS.length) : (r2 % EFFECTS.length)];
    var perkDef = PERKS[r4 % PERKS.length];
    var perkVal = Math.round(perkDef.base * (supreme ? 8 : TIER_MULT[tier]));
    if (supreme) perkVal = Math.max(perkVal, perkDef.base * 5);

    var name, emoji;
    if (supreme) {
      var si = h(id, 7);
      name = '【至尊·' + NAME_CORE[si % NAME_CORE.length] + NAME_SUF[(si >>> 3) % NAME_SUF.length] + '】';
      emoji = ['👑', '🐉', '🦄', '🔥', '💎', '🌟', '⚔️', '🛡️', '🚀', '👽'][si % 10];
    } else {
      name = NAME_PRE[r2 % NAME_PRE.length] + NAME_CORE[r3 % NAME_CORE.length]
           + (tier === 'common' ? '' : NAME_SUF[r4 % NAME_SUF.length]);
      emoji = EMOJIS[r5 % EMOJIS.length];
    }

    return {
      id: id, tier: tier, tierName: t.name, chip: t.chip,
      name: name, emoji: emoji,
      effect: eff.id, effectName: eff.name, effectDesc: eff.desc,
      palette: palette, hue: hue,
      perk: { id: perkDef.id, name: perkDef.name, val: perkVal, unit: perkDef.unit, desc: perkDef.fmt(perkVal) },
      price: supreme ? 0 : t.price,
      supreme: supreme
    };
  }
  var SkinGen = { get: get, TIERS: TIERS, EFFECTS: EFFECTS, PERKS: PERKS, TOTAL: 1000000,
    tierOf: function (id) {   // 廉价: 只算稀有度(商店全池扫描用)
      id = ((Math.floor(+id || 0) % 1000000) + 1000000) % 1000000;
      if (id >= 990000) return 'supreme';
      var v = h(id, 1) % 100;
      return v < 70 ? 'common' : v < 90 ? 'rare' : v < 98 ? 'epic' : 'legend';
    } };

  /* ---------- 任务限定皮肤(固定编号+真实条件) ---------- */
  function playedCount() { var p = sget('aox_played', {}); var n = 0; for (var k in p) n++; return n; }
  var TASK_SKINS = [
    { id: 111111, cond: '等级达到 3 级',        ok: function () { var e = sget('aox_exp', 0); return e >= 300; } },
    { id: 222222, cond: '玩过 10 个不同游戏',   ok: function () { return playedCount() >= 10; } },
    { id: 333333, cond: '宠物达到 5 级',        ok: function () { var p = sget('pet_v2', {}); return (p.level | 0) >= 5; } },
    { id: 444444, cond: '创作过 1 首音乐',      ok: function () { return (sget('music_vault', [])).length >= 1; } },
    { id: 555555, cond: '创作过 1 个游戏',      ok: function () { return (sget('game_vault', [])).length >= 1; } },
    { id: 777777, cond: '累计签到 7 天',        ok: function () { var c = sget('aox_checkin', {}); return (c.total | 0) >= 7; } },
    { id: 888888, cond: '开过 10 次幸运宝箱',   ok: function () { return (sget('aox_lucky', 0) | 0) >= 10; } },
    { id: 135246, cond: '达成 5 个成就',        ok: function () { var a = sget('aox_ach', {}); var n = 0; for (var k in a) n++; return n >= 5; } }
  ];
  function taskSkinOf(id) { for (var i = 0; i < TASK_SKINS.length; i++) if (TASK_SKINS[i].id === id) return TASK_SKINS[i]; return null; }

  /* ---------- 钻石钱包 ---------- */
  var Bank = {
    get: function () { return sget('aox_diamonds', 0) | 0; },
    earn: function (n, why) {
      n = Math.max(0, Math.round(n));
      if (!n) return;
      var bal = this.get() + n;
      sset('aox_diamonds', bal);
      if (why) toast('💎 +' + n + (why ? '（' + why + '）' : ''));
      this.refreshHud();
      return bal;
    },
    spend: function (n, why) {
      n = Math.round(n);
      var bal = this.get();
      if (bal < n) { toast('💎 不够啦！还差 ' + (n - bal) + '（去玩游戏/做任务赚钻石）'); return false; }
      sset('aox_diamonds', bal - n);
      if (why) toast('💎 -' + n + (why ? '（' + why + '）' : ''));
      this.refreshHud();
      return true;
    },
    refreshHud: function () {
      var el = doc.getElementById('hudDiaN');
      if (el) el.textContent = this.get();
    }
  };

  /* ---------- 拥有 / 装备 ---------- */
  function ownsMap() { return sget('aox_skins', {}); }
  var Reg = {
    owns: function (id) { return !!ownsMap()[id]; },
    count: function () { var m = ownsMap(), n = 0; for (var k in m) n++; return n; },
    grant: function (id, why) {
      var m = ownsMap();
      if (m[id]) { toast('已经拥有过这个皮肤啦'); return false; }
      m[id] = Date.now();
      sset('aox_skins', m);
      var sk = get(id);
      toast((why ? why + '：' : '获得皮肤 ') + sk.emoji + ' ' + sk.name);
      return true;
    },
    equipped: function () {
      var id = sget('aox_skin_eq', null);
      return (id == null) ? null : id;
    },
    equip: function (id) {
      if (!this.owns(id)) { toast('还没有拥有这个皮肤哦'); return false; }
      sset('aox_skin_eq', id);
      applySkin(true);
      toast('已换上 ' + get(id).emoji + ' ' + get(id).name);
      return true;
    },
    unequip: function () {
      sdel('aox_skin_eq');
      applySkin(true);
      toast('已卸下皮肤，恢复默认');
    }
  };

  /* ---------- 技能读取 ---------- */
  function perk(id) {
    var eq = Reg.equipped();
    if (eq == null) return 0;
    var sk = get(eq);
    return (sk.perk.id === id) ? sk.perk.val : 0;
  }

  /* ---------- VIP / 虚拟充值 ---------- */
  var VIP_BANDS = [
    { min: 990000, max: 993999, vip: 1, need: 6 },
    { min: 994000, max: 997999, vip: 2, need: 98 },
    { min: 998000, max: 999999, vip: 3, need: 648 }
  ];
  function vipLv() {
    var t = sget('aox_recharge_total', 0);
    return t >= 648 ? 3 : t >= 98 ? 2 : t >= 6 ? 1 : 0;
  }
  function vipNeed(v) { return v >= 3 ? 648 : v === 2 ? 98 : 6; }
  function supremeClaimable(id) {
    for (var i = 0; i < VIP_BANDS.length; i++) {
      var b = VIP_BANDS[i];
      if (id >= b.min && id <= b.max) return vipLv() >= b.vip;
    }
    return false;
  }

  /* ============================================================
     视觉应用: 装备皮肤 → 背景/方块/特效/助手emoji/点击粒子/拖尾
     ============================================================ */
  var FX_STYLE_DONE = false;
  var sparkHandler = null, trailHandler = null, lastTrail = 0;

  function injectFxStyle() {
    if (FX_STYLE_DONE) return;
    FX_STYLE_DONE = true;
    var st = doc.createElement('style');
    st.textContent =
      '@keyframes skinSpark{to{transform:translate(var(--dx),var(--dy)) rotate(540deg) scale(.15);opacity:0}}' +
      '.skin-spark{position:fixed;width:10px;height:10px;pointer-events:none;z-index:99999;border:2px solid rgba(0,0,0,.25);animation:skinSpark .6s ease-out forwards}' +
      '@keyframes skinTrail{to{transform:scale(.1) rotate(90deg);opacity:0}}' +
      '.skin-trail{position:fixed;width:9px;height:9px;pointer-events:none;z-index:99998;border:2px solid rgba(0,0,0,.2);animation:skinTrail .5s linear forwards}' +
      '@keyframes skinRainbowBg{0%{filter:hue-rotate(0)}100%{filter:hue-rotate(360deg)}}' +
      'body.skin-rainbow{animation:skinRainbowBg 8s linear infinite}' +
      '@keyframes skinThunder{0%,100%{box-shadow:inset 0 0 24px 6px rgba(255,238,88,.35)}50%{box-shadow:inset 0 0 60px 14px rgba(255,238,88,.7)}}' +
      'body.skin-thunder{animation:skinThunder 1.6s infinite}';
    doc.head.appendChild(st);
  }

  function spawnSpark(x, y, colors, emoji) {
    var s = doc.createElement(emoji ? 'div' : 'div');
    s.className = emoji ? 'skin-spark' : 'skin-spark';
    s.style.left = (x - 5) + 'px';
    s.style.top = (y - 5) + 'px';
    if (emoji) { s.textContent = emoji; s.style.background = 'none'; s.style.border = 'none'; s.style.fontSize = '16px'; s.style.width = 'auto'; s.style.height = 'auto'; }
    else { s.style.background = colors[(Math.random() * colors.length) | 0]; }
    var ang = Math.random() * Math.PI * 2, dist = 30 + Math.random() * 50;
    s.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
    s.style.setProperty('--dy', Math.sin(ang) * dist - 20 + 'px');
    doc.body.appendChild(s);
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 650);
  }

  function clearFx() {
    doc.body.classList.remove('skin-rainbow', 'skin-thunder');
    if (sparkHandler) { doc.removeEventListener('click', sparkHandler); sparkHandler = null; }
    if (trailHandler) { doc.removeEventListener('mousemove', trailHandler); trailHandler = null; }
    var old = doc.getElementById('skinFxLayer');
    if (old) old.parentNode.removeChild(old);
  }

  function restyleBlocks(sk) {
    var blocks = doc.querySelectorAll('.float-block');
    var emojiEff = { stars: '✨', snow: '❄️', sakura: '🌸', notes: '🎵', coins: '🪙' }[sk.effect];
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      if (emojiEff) {
        b.textContent = emojiEff;
        b.style.background = 'none';
        b.style.border = 'none';
        b.style.fontSize = (14 + (i % 3) * 6) + 'px';
        b.style.opacity = '.85';
        b.style.boxShadow = 'none';
      } else if (sk.effect === 'pixel') {
        b.textContent = '';
        b.style.background = 'repeating-linear-gradient(90deg,#00e676 0,#00e676 4px,#003b16 4px,#003b16 8px)';
        b.style.width = '10px';
        b.style.height = (30 + (i % 4) * 26) + 'px';
        b.style.opacity = '.6';
      } else if (sk.effect === 'firefly') {
        b.textContent = '';
        b.style.background = sk.palette[0];
        b.style.borderRadius = '50%';
        b.style.boxShadow = '0 0 12px 4px ' + sk.palette[0];
        b.style.width = '10px';
        b.style.height = '10px';
        b.style.opacity = '.9';
      } else {
        b.textContent = '';
        b.style.background = 'repeating-linear-gradient(90deg,' + sk.palette[0] + ' 0,' + sk.palette[0] + ' 8px,' + sk.palette[1] + ' 8px,' + sk.palette[1] + ' 16px)';
        b.style.width = ''; b.style.height = '';
        b.style.borderRadius = ''; b.style.boxShadow = '';
        b.style.opacity = '.45';
      }
    }
  }

  function applySkin(force) {
    var eq = Reg.equipped();
    injectFxStyle();
    clearFx();
    if (eq == null) {   // 未装备: 恢复默认背景变量
      doc.body.style.removeProperty('--bg-top');
      doc.body.style.removeProperty('--bg-bot');
      restyleDefault();
      var fab = doc.querySelector('.ai-fab');
      if (fab && fab.dataset.defaultEmoji) fab.textContent = fab.dataset.defaultEmoji;
      return;
    }
    var sk = get(eq);
    doc.body.setAttribute('data-skin', sk.tier + '-' + sk.effect);
    doc.body.style.setProperty('--bg-top', sk.palette[0]);
    doc.body.style.setProperty('--bg-bot', sk.palette[1]);
    if (sk.effect === 'rainbow') doc.body.classList.add('skin-rainbow');
    if (sk.effect === 'thunder') doc.body.classList.add('skin-thunder');
    restyleBlocks(sk);

    // 点击粒子(所有皮肤) / 爱心特效换 emoji
    var sparkEmoji = (sk.effect === 'hearts') ? '💗' : null;
    sparkHandler = function (e) { spawnSpark(e.clientX, e.clientY, sk.palette, sparkEmoji); };
    doc.addEventListener('click', sparkHandler);

    // 光标拖尾: 史诗以上 或 火焰特效
    var tierLv = TIER_ORDER[sk.tier];
    if (sk.effect === 'fire' || tierLv >= TIER_ORDER.epic) {
      var tColor = sk.effect === 'fire' ? ['#ff9800', '#e53935', '#ffd700'] : sk.palette;
      trailHandler = function (e) {
        var now = Date.now();
        if (now - lastTrail < 40) return;
        lastTrail = now;
        var t = doc.createElement('div');
        t.className = 'skin-trail';
        t.style.left = (e.clientX - 4) + 'px';
        t.style.top = (e.clientY - 4) + 'px';
        t.style.background = tColor[(Math.random() * tColor.length) | 0];
        doc.body.appendChild(t);
        setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 520);
      };
      doc.addEventListener('mousemove', trailHandler);
    }

    // 助手 emoji 换装
    var fab = doc.querySelector('.ai-fab');
    if (fab) {
      if (!fab.dataset.defaultEmoji && !fab.dataset.skinSet) fab.dataset.defaultEmoji = fab.textContent;
      fab.dataset.skinSet = '1';
      fab.textContent = sk.emoji;
    }
  }

  function restyleDefault() {
    // 恢复共享默认配色
    var DEF = [['#5fb53f', '#3d8b2a'], ['#8b5a2b', '#6b4220'], ['#7f7f7f', '#555555'], ['#4dd0e1', '#00838f'], ['#ffd700', '#b8860b']];
    var blocks = doc.querySelectorAll('.float-block');
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i], p = DEF[i % DEF.length];
      b.textContent = '';
      b.style.background = 'repeating-linear-gradient(90deg,' + p[0] + ' 0,' + p[0] + ' 8px,' + p[1] + ' 8px,' + p[1] + ' 16px)';
      b.style.borderRadius = ''; b.style.boxShadow = '';
      b.style.width = ''; b.style.height = '';
      b.style.opacity = ''; b.style.fontSize = '';
    }
  }

  /* ---------- 每日任务 ---------- */
  var TASKS = [
    { id: 'play',  name: '玩 3 局游戏',   target: 3, reward: 30 },
    { id: 'win',   name: '赢 1 局游戏',   target: 1, reward: 50 },
    { id: 'box',   name: '开 1 次幸运宝箱', target: 1, reward: 20 },
    { id: 'gacha', name: '抽 1 次皮肤卡', target: 1, reward: 20 },
    { id: 'pay',   name: '充值 1 次(开个玩笑)', target: 1, reward: 10 }
  ];
  function tasksToday() {
    var k = 'aox_tasks_' + dayStr();
    var t = sget(k, null);
    if (!t) { t = { day: dayStr(), c: {}, claim: {} }; sset(k, t); }
    return t;
  }
  function track(taskId, n) {
    var t = tasksToday();
    t.c[taskId] = (t.c[taskId] | 0) + (n || 1);
    sset('aox_tasks_' + t.day, t);
  }
  function claimTask(taskId) {
    var def = null;
    for (var i = 0; i < TASKS.length; i++) if (TASKS[i].id === taskId) def = TASKS[i];
    if (!def) return false;
    var t = tasksToday();
    if (t.claim[taskId]) { toast('今天已领取过啦'); return false; }
    if ((t.c[taskId] | 0) < def.target) { toast('还没完成：' + def.name); return false; }
    t.claim[taskId] = 1;
    sset('aox_tasks_' + t.day, t);
    var rew = Math.round(def.reward * (1 + perk('task') / 100));   // 皮肤任务奖励加成
    Bank.earn(rew, '任务·' + def.name);
    return true;
  }
  /* 一键领取: 所有已完成未领取的任务, 返回 {count, total} 或 null */
  function claimAllTasks() {
    var t = tasksToday();
    var total = 0, n = 0;
    for (var i = 0; i < TASKS.length; i++) {
      var def = TASKS[i];
      if (t.claim[def.id]) continue;
      if ((t.c[def.id] | 0) < def.target) continue;
      t.claim[def.id] = 1;
      total += Math.round(def.reward * (1 + perk('task') / 100));
      n++;
    }
    if (!n) return null;
    sset('aox_tasks_' + t.day, t);
    Bank.earn(total, '一键领取 ' + n + ' 个任务');
    return { count: n, total: total };
  }
  function claimableCount() {
    var t = tasksToday(), n = 0;
    for (var i = 0; i < TASKS.length; i++) {
      var def = TASKS[i];
      if (!t.claim[def.id] && (t.c[def.id] | 0) >= def.target) n++;
    }
    return n;
  }

  /* ---------- 扭蛋 ---------- */
  var GACHA_COST = 100;
  function gachaCost() {   // 皮肤"扭蛋折扣"技能生效
    return Math.max(50, Math.round(GACHA_COST * (1 - perk('gachadisc') / 100)));
  }
  function gachaFreeToday() { return sget('aox_gacha_date', '') !== dayStr(); }
  function gachaRoll() {
    var cost = gachaCost();
    var free = gachaFreeToday();
    if (!free && !Bank.spend(cost, '扭蛋一抽')) return null;
    if (free) sset('aox_gacha_date', dayStr());
    track('gacha');
    var luck = perk('gacha') / 100;
    var r = Math.random();
    // 至尊皮肤不进扭蛋池(充值专享), 抽中至尊区间升格为传说+补偿钻石
    var tier = (r < 0.01 + luck * 0.3) ? 'legend'
             : (r < 0.05 + luck * 2) ? 'legend'
             : (r < 0.15 + luck * 4) ? 'epic'
             : (r < 0.40 + luck * 4) ? 'rare' : 'common';
    var id, jackpot = false;
    if (r < 0.01 + luck * 0.3) { jackpot = true; Bank.earn(100, '超级幸运补偿'); }
    // 在免费池中按 tier 抽: 命中扫描(最多试 300 次)
    var want = { legend: 98, epic: 90, rare: 70, common: 0 }[tier];  // v 值下界
    var cap = { legend: 100, epic: 98, rare: 90, common: 70 }[tier];
    for (var i = 0; i < 300; i++) {
      var cand = (Math.random() * 990000) | 0;
      var v = h(cand, 1) % 100;
      if (v >= want && v < cap) { id = cand; break; }
    }
    if (id == null) id = (Math.random() * 990000) | 0;
    var dup = Reg.owns(id);
    Reg.grant(id, '扭蛋抽出');
    if (dup) { Bank.earn(40, '重复皮肤自动折算'); }
    return { id: id, sk: get(id), dup: dup, jackpot: jackpot };
  }

  /* ---------- 首次礼盒(只送皮肤不送钻石 — 钻石要靠做任务赚) ---------- */
  function starterGift() {
    if (sget('aox_skin_init', false)) return;
    sset('aox_skin_init', true);
    for (var i = 0; i < 3; i++) {
      var id = (Math.random() * 990000) | 0;
      if (!Reg.owns(id)) Reg.grant(id, '新人礼盒');
    }
    var m = ownsMap();
    var first = null;
    for (var k in m) { first = +k; break; }
    if (Reg.equipped() == null && first != null) sset('aox_skin_eq', first);
    setTimeout(function () { toast('🎁 新人礼盒：3 个随机皮肤！💎钻石要靠做每日任务赚哦'); }, 1500);
  }

  /* ---------- 导出 ---------- */
  global.SkinGen = SkinGen;
  global.SkinBank = Bank;
  global.SkinSys = {
    get: get, Reg: Reg, Bank: Bank, perk: perk,
    applySkin: applySkin, restyleBlocks: restyleBlocks,
    TASK_SKINS: TASK_SKINS, taskSkinOf: taskSkinOf,
    tasksToday: tasksToday, track: track, claimTask: claimTask, claimAllTasks: claimAllTasks, claimableCount: claimableCount, TASKS: TASKS,
    gachaRoll: gachaRoll, gachaFreeToday: gachaFreeToday, gachaCost: gachaCost, GACHA_COST: GACHA_COST,
    vipLv: vipLv, vipNeed: vipNeed, supremeClaimable: supremeClaimable,
    recharge: function (yuan) {
      yuan = +yuan || 0;
      var pk = 'aox_pay_' + dayStr();
      var cnt = sget(pk, 0) | 0;
      if (cnt >= 3) return false;   // 免责声明承诺的每日3次上限
      sset(pk, cnt + 1);
      track('pay');
      var t = sget('aox_recharge_total', 0);
      sset('aox_recharge_total', t + yuan);
      Bank.earn(yuan * 100, '虚拟充值 ¥' + yuan);
      return true;
    },
    payCountToday: function () { return sget('aox_pay_' + dayStr(), 0) | 0; },
    rechargeTotal: function () { return sget('aox_recharge_total', 0); },
    dayStr: dayStr
  };

  /* ---------- 启动: 新人礼盒 + 应用已装备皮肤 ---------- */
  function boot() {
    starterGift();
    var eq = Reg.equipped();
    if (eq != null) applySkin();
    Bank.refreshHud();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
