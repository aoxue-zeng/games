/* CDP 手机模拟诊断 weiren v2: 进游戏后量 出售/拒绝 可点性 */
/* 用法: node cdp-weiren-mobile.js [视口高度,默认844] */
"use strict";
const { spawn } = require("child_process");
const fs = require("fs");
const http = require("http");
const path = require("path");
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const ROOT = __dirname;
const PORT = 8021;

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(path.join(ROOT, p), (err, data) => {
    if (err) { res.writeHead(404); res.end("404"); return; }
    const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".woff2": "font/woff2", ".flac": "audio/flac" }[path.extname(p).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": mime });
    res.end(data);
  });
});
server.listen(PORT);

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function getWsUrl(port) {
  for (let i = 0; i < 30; i++) {
    await sleep(500);
    try {
      const r = await fetch("http://127.0.0.1:" + port + "/json/list");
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
    ws.send(JSON.stringify({ id, method, params: params || {} }));
  });
}

const PROBE = `(function(){
  // 隐藏Edge headless注入的调试层, 还原真实手机环境
  ['siteReportDIV'].forEach(function(id){var e=document.getElementById(id);if(e)e.style.display='none';});
  var out={iw:innerWidth,ih:innerHeight,
    activeScreen:(document.querySelector('.screen.active')||{}).id||'NONE'};
  ["btn-sell","btn-reject","btn-inspect"].forEach(function(id){
    var b=document.getElementById(id); if(!b){out[id]="NULL";return;}
    var r=b.getBoundingClientRect();
    var cx=Math.round(r.left+r.width/2), cy=Math.round(r.top+r.height/2);
    var chain=document.elementsFromPoint(cx,cy)||[];
    var pageEl=chain.filter(function(e){return e.id!=='siteReportDIV';})[0];
    var isBtn=chain.indexOf(b)>=0; // 链上有按钮本身→点得到
    out[id]={rect:{t:Math.round(r.top),b:Math.round(r.bottom),l:Math.round(r.left),rt:Math.round(r.right)},
      cx:cx,cy:cy, offBottom:r.bottom>innerHeight+1,
      inHitChain:isBtn,
      chain: chain.slice(0,5).map(function(e){return e.id?('#'+e.id):(e.tagName+'.'+(e.className||''));}),
      topEl: pageEl? (pageEl.id?('#'+pageEl.id):(pageEl.tagName+'.'+pageEl.className)) : 'null'};
  });
  var c=document.querySelector('.counter');
  if(c){var cr=c.getBoundingClientRect();out.counter={t:Math.round(cr.top),b:Math.round(cr.bottom)};}
  return JSON.stringify(out);
})()`;

(async () => {
  const HEIGHT = parseInt(process.argv[2] || "844", 10);
  const child = spawn(EDGE, [
    "--headless=new", "--disable-gpu", "--remote-debugging-port=9831",
    "--user-data-dir=" + __dirname + "\\.edge-tmp-mob",
    "--no-first-run", "about:blank"
  ], { stdio: "ignore" });

  const exceptions = [];
  try {
    const ws = new WebSocket(await getWsUrl(9831));
    await new Promise(r => ws.addEventListener("open", r));
    let mid = 0;
    ws.addEventListener("message", (ev) => {
      const m = JSON.parse(ev.data);
      if (m.method === "Runtime.exceptionThrown") {
        const d = m.params.exceptionDetails;
        exceptions.push((d.text || "") + " " + ((d.exception && d.exception.description) || "").slice(0, 200));
      }
    });
    await rpc(ws, ++mid, "Runtime.enable", {});
    await rpc(ws, ++mid, "Page.enable", {});
    await rpc(ws, ++mid, "Emulation.setDeviceMetricsOverride", { width: 390, height: HEIGHT, deviceScaleFactor: 3, mobile: true });
    await rpc(ws, ++mid, "Emulation.setTouchEmulationEnabled", { maxTouchPoints: 5 });
    await rpc(ws, ++mid, "Page.navigate", { url: "http://localhost:" + PORT + "/weiren/index.html" });
    await sleep(4000);

    // 进游戏: 标题→简报→开始→过场幕开店
    await rpc(ws, ++mid, "Runtime.evaluate", { expression: "document.getElementById('btn-start').click()", returnByValue: true });
    await sleep(1500);
    await rpc(ws, ++mid, "Runtime.evaluate", { expression: "var g=document.getElementById('rpGo');if(g)g.click();", returnByValue: true });
    await sleep(1500);
    await rpc(ws, ++mid, "Runtime.evaluate", { expression: "var g=document.getElementById('btn-day-go');if(g)g.click();", returnByValue: true });
    await sleep(2500);

    const probe = await rpc(ws, ++mid, "Runtime.evaluate", { expression: PROBE, returnByValue: true });
    const p = JSON.parse(probe.result.result.value);
    console.log("=== 视口 390x" + HEIGHT + " ===");
    console.log(JSON.stringify(p, null, 1));

    // 真实触摸 btn-sell 中心 (touchStart + touchEnd 两段)
    if (p["btn-sell"] && p["btn-sell"].cx !== undefined && !p["btn-sell"].offBottom) {
      const { cx, cy } = p["btn-sell"];
      await rpc(ws, ++mid, "Input.dispatchTouchEvent", { touchPoints: [{ x: cx, y: cy }] });
      await sleep(80);
      await rpc(ws, ++mid, "Input.dispatchTouchEvent", { touchPoints: [] });
      await sleep(1200);
      const chk = await rpc(ws, ++mid, "Runtime.evaluate", {
        expression: `(function(){
          var ov=document.getElementById('overlay-feedback');
          return JSON.stringify({feedbackShown: ov&&!ov.classList.contains('hidden'),
            verdict:(document.querySelector('.fb-verdict')||{}).textContent||''});
        })()`, returnByValue: true
      });
      console.log("真实触摸出售("+cx+","+cy+"):", chk.result.result.value);
      // 对照1: 鼠标事件点击 拒绝
      const rj = p["btn-reject"];
      await rpc(ws, ++mid, "Input.dispatchMouseEvent", { type: "mousePressed", x: rj.cx, y: rj.cy, button: "left", clickCount: 1 });
      await rpc(ws, ++mid, "Input.dispatchMouseEvent", { type: "mouseReleased", x: rj.cx, y: rj.cy, button: "left", clickCount: 1 });
      await sleep(1200);
      const chk2 = await rpc(ws, ++mid, "Runtime.evaluate", {
        expression: `(function(){
          var ov=document.getElementById('overlay-feedback');
          return JSON.stringify({feedbackShown: ov&&!ov.classList.contains('hidden'),
            verdict:(document.querySelector('.fb-verdict')||{}).textContent||''});
        })()`, returnByValue: true
      });
      console.log("鼠标点击拒绝("+rj.cx+","+rj.cy+"):", chk2.result.result.value);
      // 对照2: 程序化 click 出售 (证明decide链路)
      await rpc(ws, ++mid, "Runtime.evaluate", { expression: "var ov=document.getElementById('overlay-feedback');if(ov)ov.classList.add('hidden');document.getElementById('btn-sell').click();", returnByValue: true });
      await sleep(1200);
      const chk3 = await rpc(ws, ++mid, "Runtime.evaluate", {
        expression: `(function(){
          var ov=document.getElementById('overlay-feedback');
          return JSON.stringify({feedbackShown: ov&&!ov.classList.contains('hidden'),
            verdict:(document.querySelector('.fb-verdict')||{}).textContent||''});
        })()`, returnByValue: true
      });
      console.log("程序化click出售:", chk3.result.result.value);
    } else {
      console.log("⚠️ btn-sell 在视口外/不可测, 跳过触摸");
    }

    const shot = await rpc(ws, ++mid, "Page.captureScreenshot", { format: "png" });
    if (shot.result && shot.result.data) {
      fs.writeFileSync(__dirname + "/weiren-mob2-" + HEIGHT + ".png", Buffer.from(shot.result.data, "base64"));
      console.log("截图: weiren-mob2-" + HEIGHT + ".png");
    }
    console.log("JS异常:", exceptions.length ? exceptions.slice(0, 3) : "无");
    ws.close();
  } catch (e) {
    console.error("CDP失败:", e.message);
  } finally {
    child.kill();
    server.close();
    process.exit(0);
  }
})();
