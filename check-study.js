/* study.html + index.html 冒烟测试: 卡片数/分类筛选/每日推荐/随机/返回键 + 截图 */
"use strict";
const { spawn } = require("child_process");
const fs = require("fs");
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const child = spawn(EDGE, [
  "--headless=new", "--disable-gpu", "--remote-debugging-port=9781",
  "--user-data-dir=C:/Users/aoxua/ZCodeProject/.edge-tmp5",
  "--no-first-run", "--window-size=1280,900", "about:blank"
], { stdio: "ignore" });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function getWsUrl() {
  for (let i = 0; i < 30; i++) {
    await sleep(500);
    try {
      const r = await fetch("http://127.0.0.1:9781/json/list");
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
    await rpc(ws, ++mid, "Page.enable", {});
    await rpc(ws, ++mid, "Page.addScriptToEvaluateOnNewDocument", {
      expression: "window.__errs=[];window.onerror=function(m){window.__errs.push(String(m))};"
    });
    const URL = "file:///C:/Users/aoxua/ZCodeProject/study.html";
    await rpc(ws, ++mid, "Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await rpc(ws, ++mid, "Page.navigate", { url: URL });
    await sleep(4000);

    // 冒烟检查
    const stat = await ev(`(function(){
      var cards=document.querySelectorAll('#gameGrid .game-card');
      var cats={};cards.forEach(function(c){var k=c.dataset.cat;cats[k]=(cats[k]||0)+1;});
      var dp=document.getElementById('dpName');
      return JSON.stringify({
        title:document.title,
        cards:cards.length, cats:cats,
        daily:dp?dp.textContent:'-',
        back:!!document.querySelector('a.back-portal'),
        errs:window.__errs
      });
    })()`);
    console.log("study 冒烟:", stat.result.result.value);

    // 点击分类测试筛选
    await ev(`document.querySelector('.cat-btn[data-cat="数学思维"]').click()`);
    await sleep(600);
    const filt = await ev(`JSON.stringify({info:document.getElementById('filterInfo').textContent, visible:document.querySelectorAll('#gameGrid .game-card:not(.hidden)').length})`);
    console.log("分类筛选[数学思维]:", filt.result.result.value);
    await ev(`document.querySelector('.cat-btn[data-cat="全部"]').click()`);
    await sleep(400);

    const shot = await rpc(ws, ++mid, "Page.captureScreenshot", { format: "png" });
    fs.writeFileSync("C:/Users/aoxua/ZCodeProject/study-desktop.png", Buffer.from(shot.result.data, "base64"));

    // 移动端
    await rpc(ws, ++mid, "Emulation.setDeviceMetricsOverride", { width: 390, height: 800, deviceScaleFactor: 1, mobile: true });
    await sleep(1500);
    const mob = await ev(`JSON.stringify({backVisible:(function(){var a=document.querySelector('a.back-portal');var r=a.getBoundingClientRect();return r.width>0&&r.top>=0;})(), cards:document.querySelectorAll('#gameGrid .game-card').length})`);
    console.log("study 移动端:", mob.result.result.value);
    const shot2 = await rpc(ws, ++mid, "Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: 390, height: 500, scale: 1 } });
    fs.writeFileSync("C:/Users/aoxua/ZCodeProject/study-mobile.png", Buffer.from(shot2.result.data, "base64"));

    // 入口页截图
    await rpc(ws, ++mid, "Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await rpc(ws, ++mid, "Page.navigate", { url: "file:///C:/Users/aoxua/ZCodeProject/index.html" });
    await sleep(2000);
    const portals = await ev(`JSON.stringify(Array.from(document.querySelectorAll('.portal')).map(function(p){return {label:p.querySelector('.portal-label').textContent, href:p.getAttribute('href'), hint:p.querySelector('.portal-hint').textContent}}))`);
    console.log("入口页按钮:", portals.result.result.value);
    const shot3 = await rpc(ws, ++mid, "Page.captureScreenshot", { format: "png" });
    fs.writeFileSync("C:/Users/aoxua/ZCodeProject/portal-2btn.png", Buffer.from(shot3.result.data, "base64"));
    console.log("截图完成: study-desktop/study-mobile/portal-2btn");
    ws.close();
  } catch (e) {
    console.error("CDP失败:", e.message);
  } finally {
    child.kill();
    process.exit(0);
  }
})();
