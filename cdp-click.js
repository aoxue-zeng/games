/* CDP 完整点击流: 模拟用户从开始营业到柜台交易的每一步点击 */
"use strict";
const { spawn } = require("child_process");
const fs = require("fs");
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const child = spawn(EDGE, [
  "--headless=new", "--disable-gpu", "--remote-debugging-port=9782",
  "--user-data-dir=" + __dirname + "\\.edge-tmp5",
  "--no-first-run", "--window-size=1280,1500", "about:blank"
], { stdio: "ignore" });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function getWsUrl() {
  for (let i = 0; i < 30; i++) {
    await sleep(500);
    try {
      const r = await fetch("http://127.0.0.1:9782/json/list");
      const list = await r.json();
      const p = list.find(t => t.type === "page");
      if (p) return p.webSocketDebuggerUrl;
    } catch (e) { }
  }
  throw new Error("无法连接");
}
function rpc(ws, id, method, params) {
  return new Promise((resolve) => {
    const onMsg = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id === id) { ws.removeEventListener("message", onMsg); resolve(m); }
    };
    ws.addEventListener("message", onMsg);
    ws.send(JSON.stringify({ id, method, params: params || {} }));
  });
}
const click = (sel) => `(function(){var b=document.querySelector('${sel}');if(!b)return 'NO_EL';if(b.onclick)b.onclick();else b.click();return 'OK';})()`;

(async () => {
  const exceptions = [];
  try {
    const ws = new WebSocket(await getWsUrl());
    await new Promise(r => ws.addEventListener("open", r));
    let mid = 0;
    ws.addEventListener("message", (ev) => {
      const m = JSON.parse(ev.data);
      if (m.method === "Runtime.exceptionThrown") {
        const d = m.params.exceptionDetails;
        exceptions.push((d.exception && d.exception.description || d.text || "").slice(0, 250));
      }
    });
    await rpc(ws, ++mid, "Runtime.enable", {});
    await rpc(ws, ++mid, "Page.enable", {});
    await rpc(ws, ++mid, "Emulation.setDeviceMetricsOverride", { width: 1280, height: 1500, deviceScaleFactor: 1, mobile: false });
    await rpc(ws, ++mid, "Page.navigate", { url: "https://zengaoxuan.com/weiren/" });
    await sleep(5000);

    const step = async (name, sel, wait) => {
      const r = await rpc(ws, ++mid, "Runtime.evaluate", { expression: click(sel), returnByValue: true });
      await sleep(wait || 800);
      const s = await rpc(ws, ++mid, "Runtime.evaluate", {
        expression: `(function(){
          var act=document.querySelector('.screen.active');
          var rep=document.getElementById('siteReport');
          var fb=document.getElementById('overlay-feedback');
          return JSON.stringify({active:act?act.id:'none',report:!!rep,fbOpen:fb&&!fb.classList.contains('hidden'),energy:(window.Site&&Site.energy)?Site.energy():'?'});
        })()`, returnByValue: true
      });
      console.log("▶", name, "→", r.result.result.value, "|", s.result.result.value);
      if (r.result.result.value !== "OK") console.log("   ⚠️", sel, "未找到或未绑定");
      return s.result.result.value;
    };

    await step("1.开始营业", "#btn-start", 1500);
    await step("2.简报-开始", "#rpGo", 1200);
    await step("3.开店营业", "#btn-day-go", 1200);
    await step("4.放大镜检查", "#btn-inspect", 500);
    await step("5.问名字", ".ask-btn", 500);
    await step("6.出售", "#btn-sell", 1200);
    await step("7.反馈继续", "#btn-fb-next", 1000);

    const shot = await rpc(ws, ++mid, "Page.captureScreenshot", { format: "png" });
    if (shot.result && shot.result.data) fs.writeFileSync(__dirname + "/click-flow.png", Buffer.from(shot.result.data, "base64"));
    console.log("JS异常数:", exceptions.length);
    exceptions.slice(0, 5).forEach(e => console.log("  💥", e));
    ws.close();
  } catch (e) {
    console.error("CDP失败:", e.message, exceptions);
  } finally {
    child.kill();
    process.exit(0);
  }
})();
