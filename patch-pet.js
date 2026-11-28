// shared.js: 宠物弹窗可关闭+自动弹仅一次
var fs=require('fs');
var t=fs.readFileSync('shared.js','utf8');
var ok=0;
// 1) 弹窗加"稍后再说"
var old1="+ cards + '</div></div>';";
if(t.indexOf(old1)>=0){
 var nw1="+ cards + '</div>' +\n        '<div style=\"margin-top:16px\"><button id=\"petLaterBtn\" style=\"cursor:pointer;background:#22344e;border:2px solid #000;box-shadow:0 3px 0 #000;padding:8px 22px;color:#9ab;font-size:13px\">稍后再说 ✕</button></div></div>';";
 t=t.replace(old1,nw1);ok++;console.log('✓ 弹窗加关闭键');
}else console.log('✗ 弹窗HTML定位失败');
// 2) 绑定关闭
var old2="b.onclick = function () { Site.adopt(b.dataset.pet); };\n      });\n    },";
if(t.indexOf(old2)>=0){
 var nw2="b.onclick = function () { Site.adopt(b.dataset.pet); };\n      });\n      var lb = m.querySelector && m.querySelector('#petLaterBtn');\n      if (lb) lb.onclick = function () { try { localStorage.setItem('aox_pet_later', '1'); } catch (e) { } m.remove(); };\n    },";
 t=t.replace(old2,nw2);ok++;console.log('✓ 绑定关闭事件');
}else console.log('✗ 按钮绑定定位失败');
// 3) 自动弹出条件
var marker="if (!Site.pet() && /index";
var i=t.indexOf(marker);
if(i>=0){
 var j=t.indexOf('{',i);
 var cond="if (!Site.pet() && !localStorage.getItem('aox_pet_later') && /index";
 t=t.slice(0,i)+cond+t.slice(i+marker.length);ok++;console.log('✓ 自动弹仅一次(点过稍后不再弹)');
}else console.log('✗ 自动弹出定位失败');
if(ok===3){fs.writeFileSync('shared.js',t);console.log('✓✓ shared.js 写入完成');}
else{console.log('有定位失败, 未写入任何改动');process.exit(1);}
