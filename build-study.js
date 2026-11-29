/* 从 games.html 生成 study.html 学习中心: 精选41个学习游戏, 换分类/文案, 其余保持一致 */
"use strict";
const fs = require("fs");
let src = fs.readFileSync(__dirname + "/games.html", "utf8");

// 41个学习游戏 → 新分类映射
const PICK = {
  "math.html": "数学思维", "24points.html": "数学思维", "2048.html": "数学思维",
  "guess.html": "数学思维", "sudoku.html": "数学思维", "thermometer.html": "数学思维",
  "sorting.html": "数学思维",
  "practice.html": "文字语言", "typing.html": "文字语言", "hangman.html": "文字语言",
  "anagram.html": "文字语言", "wordsearch.html": "文字语言", "linkup.html": "文字语言",
  "memory.html": "记忆反应", "memory-evo.html": "记忆反应", "simonsays.html": "记忆反应",
  "say.html": "记忆反应", "reaction.html": "记忆反应", "whackmole.html": "记忆反应",
  "spotdiff.html": "记忆反应",
  "sokoban.html": "逻辑推理", "maze.html": "逻辑推理", "hanoi.html": "逻辑推理",
  "lights.html": "逻辑推理", "slide.html": "逻辑推理", "jigsaw.html": "逻辑推理",
  "m-puzzle.html": "逻辑推理", "pipes.html": "逻辑推理", "sweeper.html": "逻辑推理",
  "balanceball.html": "逻辑推理", "dungeon1.html": "逻辑推理", "redstone.html": "逻辑推理",
  "piano.html": "音乐节奏", "music.html": "音乐节奏", "m-rhythm.html": "音乐节奏",
  "rhythm.html": "音乐节奏",
  "reversi.html": "棋类策略", "checkers.html": "棋类策略", "gomoku.html": "棋类策略",
  "game-maker.html": "创造编程", "pixel.html": "创造编程"
};

// 1) 提取卡片块
const cards = {};
const re = /<a href="([^"]+)" class="game-card"[^>]*>[\s\S]*?<\/a>/g;
let m;
while ((m = re.exec(src)) !== null) cards[m[1]] = m[0];
const missing = Object.keys(PICK).filter(f => !cards[f]);
if (missing.length) { console.error("缺少卡片:", missing); process.exit(1); }
const grid = Object.keys(PICK).map(f => cards[f].replace(/data-cat="[^"]*"/, 'data-cat="' + PICK[f] + '"')).join("\n\n      ");

// 2) 分类按钮
const CATS = [
  ["全部", 41, ""], ["数学思维", 7, "🧮"], ["文字语言", 6, "🔤"], ["记忆反应", 7, "🧠"],
  ["逻辑推理", 12, "🧩"], ["音乐节奏", 4, "🎵"], ["棋类策略", 3, "♟️"], ["创造编程", 2, "💡"]
];
const catBar = CATS.map(([n, c, e], i) =>
  '        <button class="cat-btn' + (i === 0 ? ' active' : '') + '" data-cat="' + n + '">' + (e ? e + ' ' : '') + n + ' <span class="cat-cnt" id="cnt-' + n + '">' + c + '</span></button>'
).join("\n");

// 3) 精确切片替换工具
function cut(s, startMark, endMark, replacement) {
  const a = s.indexOf(startMark);
  if (a < 0) throw new Error("start not found: " + startMark.slice(0, 40));
  const b = s.indexOf(endMark, a + startMark.length);
  if (b < 0) throw new Error("end not found after: " + startMark.slice(0, 40));
  return s.slice(0, a + startMark.length) + replacement + s.slice(b + endMark.length);
}
function replaceOne(s, from, to) {
  if (!s.includes(from)) throw new Error("not found: " + from.slice(0, 40));
  return s.replace(from, to);
}

// 4) 应用替换
src = replaceOne(src, /<title>[^<]*<\/title>/.source ? "<title>AoXuan · 像素世界</title>" : "", "<title>AoXuan · 学习中心</title>");
src = replaceOne(src, 'href="games.html" class="logo"', 'href="study.html" class="logo"');
src = replaceOne(src, '<a href="games.html">首页</a>', '<a href="study.html">首页</a>');
src = replaceOne(src, "⛏️ 189 个游戏 · 11 大分类", "📚 41 个学习游戏 · 7 大分类");
src = replaceOne(src, "欢迎来到我的像素世界 ⛏🌲💎", "边玩边学，越玩越聪明 📚🧠✨");
src = src.replace(/<p class="hero-desc">[^<]*<\/p>/, '<p class="hero-desc">数学 · 文字 · 记忆 · 逻辑 · 音乐</p>');
src = replaceOne(src, "欢迎来到 AoXuan 的像素世界！⛏", "欢迎来到 AoXuan 学习中心！📚");

// 分类栏: 从 catBar 开始切到 filterInfo 文本
src = cut(src,
  '<div class="cat-bar" id="catBar">',
  '显示全部 189 个游戏',
  '\n' + catBar + '\n      </div>\n    </div>\n    <p class="center" id="filterInfo" style="color:#fff;text-shadow:2px 2px 0 #000;font-size:14px;margin:8px 0 0;">显示全部 41 个学习游戏');

// 游戏网格: 整体替换
src = cut(src,
  '<div class="game-grid" id="gameGrid">',
  '\n    </div>\n  </section>',
  '\n      ' + grid + '\n');

// 更新列表
src = cut(src, "var UPDATES=[", "\n  ];",
  `
    {date:'11-29',text:'📚 学习中心上线：从游戏大厅精选41个学习游戏，数学/文字/记忆/逻辑/音乐/棋类/创造七大分类',isNew:true},
    {date:'11-29',text:'🏠 入口门户新增学习通道+游戏大厅顶栏新增返回键',isNew:true},
    {date:'11-07',text:'🧺新增归类大师：动物/水果/交通等8大类闪电分类，连击越高分越多',isNew:false},
    {date:'10-29',text:'🗼新增汉诺塔+点灯关灯，经典逻辑谜题锻炼推理力',isNew:false},
    {date:'09-20',text:'🔤新增猜单词/字母重组，背单词也能玩游戏',isNew:false}
  ];`);
// 注: cut 保留 startMark("var UPDATES=[") + replacement(以\n开头, 结尾含"];"), 原结尾"\n  ];"被消费

// 最近玩过 localStorage 命名空间独立
src = src.split("'aox_recent'").join("'aox_recent_study'");

fs.writeFileSync(__dirname + "/study.html", src, "utf8");
const cardsN = (src.match(/class="game-card"/g) || []).length;
console.log("study.html 生成:", cardsN, "卡片,", src.length, "字节");
const ok = ["学习中心", "cnt-数学思维", "cnt-创造编程", "aox_recent_study", "41 个学习游戏", "data-cat=\"逻辑推理\""].every(s => src.includes(s));
console.log("关键内容检查:", ok ? "OK" : "FAIL");
