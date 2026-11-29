/* 端到端测试大厅来源记忆: 门户→games→游戏(应返回games) / 门户→study→游戏(应返回study) */
"use strict";
const { spawn } = require("child_process");
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const child = spawn(EDGE, [
  "--headless=new", "--disable-gpu", "--remote-debugging-port=9782",
  "--user-data-dir=C:/Users/aoxua/ZCodeProject/.edge-tmp6",
  "--no-first-run", "--window-size=1280,900", "about:blank"
], { stdio: "ignore" });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function getWsUrl() {
  for (let i = 0; i < 30; i++) {
    await sleep(500);
    try {
      const r = await fetch("http://127.0.0.1:9782/json/list");
      const list = await r.json();
      const page = list.find(t => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch (e) { }
  }
  throw new Error("无法连接调试端口");
}
function rpc(ws, id, method, params) {
  return new Promise((resolve) => {
    const onMsg = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id === id) { ws.removeEventListener("message", onMsg); resolve(m); }
    };
    ws.addEventListener("message", onMsg);
    ws.send(JSON.stringify({ id, method, params }));
  });
}
(async () => {
  try {
    const ws = new WebSocket(await getWsUrl());
    await new Promise(r => ws.addEventListener("open", r));
    let mid = 0;
    const ev = (expr) => rpc(ws, ++mid, "Runtime.evaluate", { expression: expr, returnByValue: true });
    const nav = (url) => rpc(ws, ++mid, "Page.navigate", { url });
    await rpc(ws, ++mid, "Page.enable", {});
    const BASE = "file:///C:/Users/aoxua/ZCodeProject/";

    // 流程A: 门户 → 学习 → 数学闯关
    await nav(BASE + "index.html"); await sleep(1500);
    await ev(`document.querySelector('a.portal-study').click()`); await sleep(2500);
    console.log("入口1:", await ev(`location.pathname.split('/').pop()`).then(r => r.result.result.value));
    await ev(`document.querySelector('a[href="math.html"].game-card').click()`); await sleep(2500);
    console.log("进入2:", await ev(`location.pathname.split('/').pop()`).then(r => r.result.result.value));
    const backA = await ev(`JSON.stringify({logo:document.querySelector('.topbar a.logo').getAttribute('href'), back:Array.from(document.querySelectorAll('a[href]')).filter(a=>/大厅|首页/.test(a.textContent)).map(a=>a.getAttribute('href'))})`);
    console.log("study来源返回链接:", backA.result.result.value);

    // 流程B: 直接回门户 → 游戏 → 贪吃蛇
    await nav(BASE + "index.html"); await sleep(1500);
    await ev(`document.querySelector('a.portal-game').click()`); await sleep(2500);
    await ev(`document.querySelector('a[href="snake.html"].game-card').click()`); await sleep(2500);
    console.log("进入3:", await ev(`location.pathname.split('/').pop()`).then(r => r.result.result.value));
    const backB = await ev(`JSON.stringify({logo:document.querySelector('.topbar a.logo').getAttribute('href'), back:Array.from(document.querySelectorAll('a[href]')).filter(a=>/大厅|首页/.test(a.textContent)).map(a=>a.getAttribute('href'))})`);
    console.log("games来源返回链接:", backB.result.result.value);

    // 流程C: study 进游戏后点返回大厅, 应回 study 并能再进游戏
    await nav(BASE + "study.html"); await sleep(2000);
    await ev(`document.querySelector('a[href="24points.html"].game-card').click()`); await sleep(2500);
    const backHref = await ev(`(document.querySelector('a[href="study.html"],a[href="games.html"]')||{}).getAttribute ? document.querySelector('a[href="study.html"],a[href="games.html"]').getAttribute('href') : 'none'`);
    console.log("24points返回:", backHref.result.result.value);
    await ev(`Array.from(document.querySelectorAll('a')).find(a=>/返回大厅/.test(a.textContent)).click()`); await sleep(2500);
    console.log("返回落地:", await ev(`location.pathname.split('/').pop()`).then(r => r.result.result.value));
    ws.close();
  } catch (e) {
    console.error("CDP失败:", e.message);
  } finally {
    child.kill();
    process.exit(0);
  }
})();
