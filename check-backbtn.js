/* CDP 截图本地 games.html 顶栏: 验证返回键(桌面+移动) */
"use strict";
const { spawn } = require("child_process");
const fs = require("fs");
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const child = spawn(EDGE, [
  "--headless=new", "--disable-gpu", "--remote-debugging-port=9779",
  "--user-data-dir=" + __dirname + "\\.edge-tmp3",
  "--no-first-run", "--window-size=1280,900", "about:blank"
], { stdio: "ignore" });

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function getWsUrl() {
  for (let i = 0; i < 30; i++) {
    await sleep(500);
    try {
      const r = await fetch("http://127.0.0.1:9779/json/list");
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
    const URL = "file:///C:/Users/aoxua/ZCodeProject/games.html";

    for (const [name, w, h, mobile] of [["desktop", 1280, 800, false], ["mobile", 390, 720, true]]) {
      await rpc(ws, ++mid, "Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile });
      await rpc(ws, ++mid, "Page.navigate", { url: URL });
      await sleep(3000);
      const stat = await ev(`(function(){
        const a=document.querySelector('a.back-portal');
        if(!a) return JSON.stringify({fail:'no .back-portal'});
        const s=getComputedStyle(a);
        const r=a.getBoundingClientRect();
        const logo=document.querySelector('.topbar .logo');
        return JSON.stringify({
          text:a.textContent.trim(), href:a.getAttribute('href'),
          visible:r.width>0&&r.height>0&&s.display!=='none',
          inTopbar:r.top>=0&&r.top<60, fontSize:s.fontSize,
          logoVisible:!!logo&&logo.getBoundingClientRect().width>0
        });
      })()`);
      console.log(name + ":", stat.result.result.value);
      // 只截顶栏区域: 直接截视口顶部即可
      const shot = await rpc(ws, ++mid, "Page.captureScreenshot", {
        format: "png", clip: { x: 0, y: 0, width: w, height: 200, scale: 1 }
      });
      if (shot.result && shot.result.data) {
        fs.writeFileSync(__dirname + "\\backbtn-" + name + ".png", Buffer.from(shot.result.data, "base64"));
        console.log("截图: backbtn-" + name + ".png");
      }
    }
    ws.close();
  } catch (e) {
    console.error("CDP失败:", e.message);
  } finally {
    child.kill();
    process.exit(0);
  }
})();
