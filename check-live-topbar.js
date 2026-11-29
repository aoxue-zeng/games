/* 对比线上(旧版)顶栏渲染: 确认导航换行为原有行为 */
"use strict";
const { spawn } = require("child_process");
const fs = require("fs");
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const child = spawn(EDGE, [
  "--headless=new", "--disable-gpu", "--remote-debugging-port=9780",
  "--user-data-dir=C:/Users/aoxua/ZCodeProject/.edge-tmp4",
  "--no-first-run", "--window-size=1280,300", "https://zengaoxuan.com/games.html?v=live" + Date.now()
], { stdio: "ignore" });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  let ws;
  for (let i = 0; i < 30; i++) {
    await sleep(500);
    try {
      const r = await fetch("http://127.0.0.1:9780/json/list");
      const l = await r.json();
      const p = l.find(t => t.type === "page");
      if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise(res => ws.addEventListener("open", res)); break; }
    } catch (e) { }
  }
  let mid = 0;
  const rpc = (method, params) => new Promise(res => {
    const id = ++mid;
    const f = e => { const d = JSON.parse(e.data); if (d.id === id) { ws.removeEventListener("message", f); res(d); } };
    ws.addEventListener("message", f);
    ws.send(JSON.stringify({ id, method, params }));
  });
  await sleep(10000);
  const st = await rpc("Runtime.evaluate", {
    expression: 'JSON.stringify({ready:document.readyState, back:(function(){var a=document.querySelector("a.back-portal");if(!a)return null;var r=a.getBoundingClientRect();return{text:a.textContent.trim(),href:a.getAttribute("href"),x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),visible:r.width>0};})(), navH:Math.round(document.querySelector(".topbar nav").getBoundingClientRect().height)})',
    returnByValue: true
  });
  console.log("线上版:", st.result && st.result.result ? JSON.stringify(st.result.result.value) : JSON.stringify(st).slice(0, 400));
  const s = await rpc("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: 1280, height: 120, scale: 1 } });
  fs.writeFileSync("C:/Users/aoxua/ZCodeProject/live-topbar.png", Buffer.from(s.result.data, "base64"));
  ws.close(); child.kill(); process.exit(0);
})();
