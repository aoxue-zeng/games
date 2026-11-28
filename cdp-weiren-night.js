/* CDP 回归: weiren 夜市扩库 — 玩完第1天 → 夜市23件 → 买套话+折扣 → 次日生效验证 */
"use strict";
const { spawn } = require("child_process");
const fs = require("fs");
const http = require("http");
const path = require("path");
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const ROOT = path.join(__dirname, "..");
const PORT = 8022;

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
      const page = (await r.json()).find(t => t.type === "page");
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

(async () => {
  const child = spawn(EDGE, [
    "--headless=new", "--disable-gpu", "--remote-debugging-port=9832",
    "--user-data-dir=" + __dirname + "\\.edge-tmp-night",
    "--no-first-run", "about:blank"
  ], { stdio: "ignore" });

  const failures = []; let total = 0;
  const T = (name, cond, detail) => {
    total++;
    if (cond) console.log("  ✓ " + name);
    else { failures.push(name); console.log("  ✗ " + name + (detail ? " → " + detail : "")); }
  };
  try {
    const ws = new WebSocket(await getWsUrl(9832));
    await new Promise(r => ws.addEventListener("open", r));
    let mid = 0;
    const evalJs = async (expr) => {
      const r = await rpc(ws, ++mid, "Runtime.evaluate", { expression: expr, returnByValue: true });
      if (r.result.exceptionDetails) throw new Error("evaluate失败: " + (r.result.exceptionDetails.text || ""));
      return r.result.result.value;
    };
    await rpc(ws, ++mid, "Runtime.enable", {});
    await rpc(ws, ++mid, "Page.enable", {});
    await rpc(ws, ++mid, "Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await rpc(ws, ++mid, "Emulation.setTouchEmulationEnabled", { maxTouchPoints: 5 });
    await rpc(ws, ++mid, "Page.navigate", { url: "http://localhost:" + PORT + "/weiren/index.html" });
    await sleep(4000);

    console.log("=== weiren 夜市扩库 端到端 ===");
    // 进游戏
    await evalJs("document.getElementById('btn-start').click()");
    await sleep(1200);
    await evalJs("var g=document.getElementById('rpGo');if(g)g.click();");
    await sleep(1200);
    await evalJs("var g=document.getElementById('btn-day-go');if(g)g.click();");
    await sleep(1500);

    // 第1天: 全程拒绝(最坏-40信誉仍安全), 打完4位客人到日结
    for (let i = 0; i < 8; i++) {
      const st = await evalJs(`(function(){
        var btn=document.getElementById('btn-reject');
        var fb=document.getElementById('btn-fb-next');
        var dayGo=document.getElementById('btn-day-go');
        if(dayGo&&document.querySelector('.screen.active')&&document.querySelector('.screen.active').id==='screen-stage')return 'stage';
        if(fb){fb.click();return 'fb';}
        if(btn){btn.click();return 'decide';}
        return 'none';
      })()`);
      await sleep(450);
      if (st === "stage") break;
    }
    const dayEnd = await evalJs(`(function(){
      var scr=document.querySelector('.screen.active');
      return scr?scr.id:'none';
    })()`);
    T("第1天打烊进入日结", dayEnd === "screen-stage", dayEnd);
    // 前往夜市
    await evalJs("var g=document.getElementById('btn-day-go');if(g)g.click();");
    await sleep(1500);

    // 夜市断言
    const shop = await evalJs(`(function(){
      var buys=[].slice.call(document.querySelectorAll('.goods-buy'));
      var buffBuys=buys.filter(function(b){return b.dataset.type==='buff'});
      var toolBuys=buys.filter(function(b){return b.dataset.type==='tool'});
      var head=[].slice.call(document.querySelectorAll('.panel-head')).map(function(h){return h.textContent}).join('|');
      return JSON.stringify({buffN:buffBuys.length,toolN:toolBuys.length,
        head20:/20\\/108/.test(head),head111:/111 件/.test(document.body.textContent),
        mirrorTxt:(toolBuys.find(function(b){return b.dataset.key==='mirror'})||{}).textContent||''});
    })()`);
    const shopV = JSON.parse(shop);
    T("每日特供 20 件上架", shopV.buffN === 20, "实际" + shopV.buffN);
    T("永久装备 3 件常驻", shopV.toolN === 3, "实际" + shopV.toolN);
    T("文案:今晚 20/108", shopV.head20);
    T("文案:总库 111 件", shopV.head111);

    // 买当前货架上第一个买得起的一次性杂货(每日随机上架,不能假设具体品名)
    const bought = JSON.parse(await evalJs(`(function(){
      var before=[].slice.call(document.querySelectorAll('.goods-buy')).find(function(b){return b.dataset.type==='tool'&&b.dataset.key==='mirror'});
      var target=[].slice.call(document.querySelectorAll('.goods-buy')).find(function(b){return b.dataset.type==='buff'&&!b.disabled});
      if(!target)return JSON.stringify({bought:false,mirrorBefore:before?before.textContent:''});
      target.click();
      return JSON.stringify({bought:true,key:target.dataset.key,p:target.dataset.p,
        mirrorBefore:before?before.textContent:''});
    })()`));
    await sleep(800);
    const afterBuy = JSON.parse(await evalJs(`(function(){
      var buys=[].slice.call(document.querySelectorAll('.goods-buy'));
      var mirror=buys.find(function(b){return b.dataset.type==='tool'&&b.dataset.key==='mirror'});
      var owned=[].slice.call(document.querySelectorAll('.goods-item.owned .goods-info b'));
      var stats=document.querySelector('.stage-stats').textContent;
      return JSON.stringify({mirrorTxt:mirror?mirror.textContent:'NONE',
        ownedNames:owned.map(function(o){return o.textContent}),stats:stats.slice(0,80)});
    })()`));
    T("货架杂货购入1件", bought.bought && afterBuy.ownedNames.length === 1, JSON.stringify(afterBuy.ownedNames));
    // b标签内嵌"一次性·明日生效"小字, 取纯品名: 去icon+空格, 截到第一个空格
    const boughtName = ((afterBuy.ownedNames[0] || "").slice(2).trim().split(" ")[0]) || "";
    T("明日增益列出所购品名", boughtName && afterBuy.stats.indexOf(boughtName) >= 0, afterBuy.stats);
    T(bought.bought && /↓/.test(afterBuy.mirrorTxt) ? "折扣生效 " + afterBuy.mirrorTxt : "无折扣商品上架,镜价不变 " + afterBuy.mirrorTxt,
      bought.bought ? (/↓/.test(afterBuy.mirrorTxt) || afterBuy.mirrorTxt === bought.mirrorBefore) : true,
      afterBuy.mirrorTxt);

    // 截图夜市(滚动区)
    const shot = await rpc(ws, ++mid, "Page.captureScreenshot", { format: "png" });
    if (shot.result && shot.result.data) fs.writeFileSync(__dirname + "/weiren-night.png", Buffer.from(shot.result.data, "base64"));

    // 回家睡觉 → 第2天
    await evalJs("var g=document.getElementById('btn-day-go');if(g)g.click();");
    await sleep(1500);
    const day2 = await evalJs(`(function(){
      var scr=document.querySelector('.screen.active');
      var st=document.body.textContent;
      return JSON.stringify({screen:scr?scr.id:'none',
        buff:/今日生效/.test(st),
        nameShown:st.indexOf(${JSON.stringify(boughtName)})>=0});
    })()`);
    const day2V = JSON.parse(day2);
    T("进入第2天开场", day2V.screen === "screen-stage", day2V.screen);
    T("今日增益列出昨晚所购(" + boughtName + ")", day2V.buff && day2V.nameShown, JSON.stringify(day2V));
    // 开店 → ask-count 可读且为 剩 N(基础2/套话加成后更高)
    await evalJs("var g=document.getElementById('btn-day-go');if(g)g.click();");
    await sleep(1500);
    const ask = await evalJs(`(function(){
      var el=document.getElementById('ask-count');
      return JSON.stringify({txt:el?el.textContent:'NONE'});
    })()`);
    const askV = JSON.parse(ask);
    T("第2天追问次数显示正常", /剩 \d/.test(askV.txt), askV.txt);

    const shot2 = await rpc(ws, ++mid, "Page.captureScreenshot", { format: "png" });
    if (shot2.result && shot2.result.data) fs.writeFileSync(__dirname + "/weiren-night-day2.png", Buffer.from(shot2.result.data, "base64"));

    console.log("\n结果: " + total + " 项, 失败 " + failures.length);
    ws.close();
    process.exit(failures.length ? 1 : 0);
  } catch (e) {
    console.error("CDP失败:", e.message);
    process.exit(1);
  } finally {
    child.kill();
    server.close();
  }
})();
