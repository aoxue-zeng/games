// 修复bash污染 + 插入虚空下行密道(满级宠物专属, 90000px零提示)
var fs=require('fs');
var t=fs.readFileSync('index.html','utf8');
// 1. 清除污染行
var bad='function raw() { [native code] }\n';
if(t.indexOf(bad)>=0){t=t.replace(bad,'');console.log('✓ 清除污染行');}
if(t.indexOf('voidDescent')>=0&&t.indexOf('secretGrid')>=0){console.log('密道已存在,完成');process.exit(0);}
var ST='<\/script>';
var html=[
'<div id="voidDescent" style="height:0;width:100%;"></div>',
'<div id="secretHall" style="display:none;" class="container center">',
'  <h1 class="title-3d" style="font-size:30px;">🔒 隐藏清单</h1>',
'  <p class="subtitle">你把虚空走到了尽头…</p>',
'  <div class="game-grid" id="secretGrid" style="margin-top:16px;"></div>',
'  <p style="color:#7a8ca8;font-size:12px;margin-top:20px;">这里只有把伙伴养到满级的旅人才能抵达。</p>',
'</div>',
'<script>',
'(function(){',
'  function init(){',
'    var v=document.getElementById(\'voidDescent\'),h=document.getElementById(\'secretHall\');',
'    if(!v||!h)return;',
'    var ok=false;',
'    try{ok=!!(window.Site&&Site.petIsMax&&Site.petIsMax());}catch(e){}',
'    if(!ok){if(v.parentNode)v.parentNode.removeChild(v);if(h.parentNode)h.parentNode.removeChild(h);return;} // 未满级: 密道不存在, 零提示',
'    v.style.height=\'90000px\';',
'    h.style.display=\'\';',
'    var list=(window.Site&&Site.HIDDEN_GAMES)||[];',
'    var s=\'\';',
'    list.forEach(function(g){',
'      s+=\'<a href="\'+g.f+\'" class="game-card" data-cat="隐藏清单"><div class="thumb" style="background:linear-gradient(135deg,#2a1a4a,#0a1428);">\'+g.i+\'</div><div class="info"><h3>\'+g.n+\'</h3><p>深藏于虚空尽头的秘密游戏…</p></div></a>\';',
'    });',
'    var gr=document.getElementById(\'secretGrid\');',
'    if(gr)gr.innerHTML=s;',
'  }',
'  if(document.readyState===\'loading\')document.addEventListener(\'DOMContentLoaded\',init);else init();',
'})();',
ST
].join('\n');
var i=t.lastIndexOf('</body>');
if(i<0){console.log('✗ 找不到</body>');process.exit(1);}
t=t.slice(0,i)+html+'\n'+t.slice(i);
fs.writeFileSync('index.html',t);
console.log('✓ 虚空密道已插入, 尾部校验: '+(t.slice(-30).indexOf('</html>')>=0?'OK':'异常'));
