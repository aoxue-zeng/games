// index.html 收录 sniper: GAME_META条目 + 计数179→180 + 动作射击56→57
var fs=require('fs');
var t=fs.readFileSync('index.html','utf8');
var n=0;
// GAME_META: 在 'dino.html': 条目行后插入
var dm="'dino.html':";
var j=t.indexOf(dm);
if(j<0){console.log('✗ 找不到GAME_META dino条目');process.exit(1);}
var lineEnd=t.indexOf('\n',j);
var metaLine="     'sniper.html':     {icon:'🎯',bg:'linear-gradient(135deg,#3b6fd4,#0a1428)',cat:'动作射击',desc:'伪3D狙击对决，双枪位+买弹+巧克力'},";
if(t.indexOf("'sniper.html':")<0){t=t.slice(0,lineEnd+1)+metaLine+"\n"+t.slice(lineEnd+1);n++;}
// 计数: 5处 179→180
t=t.replace(/179 个游戏/g,function(){n++;return '180 个游戏';});
t=t.replace(/179 个小游戏/g,function(){n++;return '180 个小游戏';});
t=t.replace(/id="cnt-全部">179</,function(){n++;return 'id="cnt-全部">180<';});
t=t.replace(/显示全部 179 个游戏/g,function(){n++;return '显示全部 180 个游戏';});
t=t.replace(/游戏数量<\/span>179</,function(){n++;return '游戏数量</span>180<';});
// 动作射击分类计数 56→57
t=t.replace(/id="cnt-动作射击">56</,function(){n++;return 'id="cnt-动作射击">57<';});
fs.writeFileSync('index.html',t);
console.log('✓ 完成 '+n+' 处修改, sniper引用数: '+(t.match(/sniper\.html/g)||[]).length);
