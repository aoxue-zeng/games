// 把军团4的商店+合成台移植到军团3（锚点精确替换，任何锚点不唯一即中止）
const fs=require('fs');
const f='legion3.html';
let s=fs.readFileSync(f,'utf8');
function rep(anchor,replacement,label){
 const n=s.split(anchor).length-1;
 if(n!==1){console.log('✗ 锚点['+label+'] 出现'+n+'次，中止！');process.exit(1);}
 s=s.replace(anchor,replacement);
 console.log('✓ '+label);
}
// 1. CSS
rep("#toast{position:absolute;top:48px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.85);border:2px solid #ffd700;padding:5px 14px;font-size:19px;border-radius:6px;display:none;z-index:15;white-space:nowrap;}",
`#toast{position:absolute;top:48px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.85);border:2px solid #ffd700;padding:5px 14px;font-size:19px;border-radius:6px;display:none;z-index:15;white-space:nowrap;}
#shop{position:absolute;inset:0;background:rgba(0,0,0,.74);display:none;align-items:center;justify-content:center;z-index:22;padding:10px;}
.shop-grid{display:grid;grid-template-columns:repeat(2,200px);gap:8px;max-height:56vh;overflow-y:auto;justify-content:center;}
.sitem{background:#22304a;border:2px solid #4a6080;border-radius:8px;padding:7px 9px;text-align:left;cursor:pointer;font-family:'VT323',monospace;font-size:17px;line-height:1.25;color:#fff;}
.sitem:hover{border-color:#ffd700;}
.sitem.no{opacity:.45;}
.sitem .sp{color:#ffd700;}
.sitem .sd{color:#9ab;font-size:14px;}
.scat{font-family:'Press Start 2P',monospace;font-size:9px;color:#ffd700;margin:8px 0 4px;}`,'CSS');
// 2. HTML
rep('<div id="toast"></div>','<div id="toast"></div>\n<div id="shop"><div class="panel" id="shopPanel" style="max-width:460px;"></div></div>','HTML');
// 3. 商店数据定义（K表后）
rep("em:{hp:46,dmg:7,range:24,rate:28,sp:1.55,melee:1,r:7}\n};",
`em:{hp:46,dmg:7,range:24,rate:28,sp:1.55,melee:1,r:7}
};
// ===== 商店：永久强化(可进化) + 材料卷轴 + 合成台 =====
var SHOP=[
 {id:'wpn',i:'⚔️',n:'武器强化',d:'英雄伤害+20%（永久）',cost:120,inc:60,max:5,perm:1,
  evo:{n:'炎狱魔刃',cost:400,d:'伤害再+80%',i:'🔥'}},
 {id:'arm',i:'🛡️',n:'护甲强化',d:'生命上限+15%并治疗（永久）',cost:100,inc:50,max:5,perm:1,
  evo:{n:'不朽龙鳞甲',cost:380,d:'血量再+50%，受伤-20%',i:'🐲'}},
 {id:'boot',i:'👟',n:'疾速之靴',d:'英雄移速+15%（永久）',cost:80,inc:40,max:3,perm:1,
  evo:{n:'风神之靴',cost:300,d:'移速再+35%',i:'🌪️'}},
 {id:'amulet',i:'💰',n:'金币护符',d:'被动收入+2金/5秒（永久）',cost:150,inc:70,max:3,perm:1,
  evo:{n:'点金之手',cost:350,d:'被动x2.5，击杀金+30%',i:'🤑'}},
 {id:'regen',i:'❤️',n:'再生吊坠',d:'英雄每2秒回1血（永久）',cost:130,inc:60,max:3,perm:1,
  evo:{n:'凤凰之心',cost:320,d:'每秒回3血',i:'🪶'}},
 {id:'potion',i:'🧪',n:'治疗药水',d:'立即回复150生命',cost:60,inc:15,max:0},
 {id:'bombx',i:'💣',n:'集束炸弹',d:'全场敌人受60伤',cost:100,inc:20,max:0},
 {id:'hour',i:'🕐',n:'时间沙漏',d:'立即重置技能+大招冷却',cost:90,inc:20,max:0},
 {id:'repair',i:'🧱',n:'城墙修复',d:'我方主城回复150血',cost:80,inc:20,max:0},
 {id:'mercs',i:'👥',n:'雇佣兵队',d:'立即召唤3名队友',cost:220,inc:30,max:0}
];
var MATS=[
 {id:'scale',i:'🐉',n:'龙鳞',cost:40,inc:5},
 {id:'dust',i:'✨',n:'魔尘',cost:25,inc:3},
 {id:'holy',i:'💧',n:'圣水',cost:30,inc:4},
 {id:'mys',i:'🪙',n:'秘银锭',cost:55,inc:8}
];
var SCROLLS=[
 {id:'flame',i:'📜',n:'炎龙卷轴',cost:150,d:'解锁配方：炎龙吐息器'},
 {id:'phoenix',i:'📜',n:'凤凰卷轴',cost:180,d:'解锁配方：凤凰羽毛'},
 {id:'titan',i:'📜',n:'泰坦卷轴',cost:170,d:'解锁配方：泰坦战鼓'},
 {id:'fortune',i:'📜',n:'财神卷轴',cost:130,d:'解锁配方：财神秘匣'},
 {id:'slayer',i:'📜',n:'屠龙卷轴',cost:260,d:'解锁配方：龙魂大剑(永久)'}
];
var RECIPES=[
 {id:'flamethrower',i:'🔥',n:'炎龙吐息器',scroll:'flame',need:{scale:8,dust:5},once:1,d:'全屏敌人250伤+敌塔150伤'},
 {id:'phoenixfeather',i:'🪶',n:'凤凰羽毛',scroll:'phoenix',need:{holy:10,scale:4},once:1,d:'英雄满血+6秒无敌'},
 {id:'titandrum',i:'🥁',n:'泰坦战鼓',scroll:'titan',need:{mys:6,dust:8},once:1,d:'全军攻击+50%持续30秒'},
 {id:'fortunecase',i:'💰',n:'财神秘匣',scroll:'fortune',need:{mys:3,dust:3},once:1,d:'立刻获得500金'},
 {id:'dragonsword',i:'⚔',n:'龙魂大剑',scroll:'slayer',need:{scale:15,mys:8},once:0,d:'永久：伤害+80%攻速+20%'}
];
var upg={wpn:0,arm:0,boot:0,amulet:0,regen:0},shopBought={};
var evo={wpn:0,arm:0,boot:0,amulet:0,regen:0};
var mats={},scrollsOwn={},crafted={},dragonSword=0,armyBuff=0,shopTab=0;`,'商店数据');
// 4. start() 重置
rep("heroLv=1;skillCD=0;enhT=0;invT=0;invisT=0;rageT=0;waveN=0;waveT=1800;",
`heroLv=1;skillCD=0;enhT=0;invT=0;invisT=0;rageT=0;waveN=0;waveT=1800;
 upg={wpn:0,arm:0,boot:0,amulet:0,regen:0};shopBought={};
 evo={wpn:0,arm:0,boot:0,amulet:0,regen:0};mats={};scrollsOwn={};crafted={};dragonSword=0;armyBuff=0;shopTab=0;`,'start重置');
// 5. heroMaxHp
rep("function heroMaxHp(){var d=HERODEFS[curHero];return Math.round(d.hp*(1+(heroLv-1)*.15));}",
"function heroMaxHp(){var d=HERODEFS[curHero];return Math.round(d.hp*(1+(heroLv-1)*.15)*(1+.15*upg.arm)*(evo.arm?1.5:1));}",'heroMaxHp');
// 6. moveU 靴子
rep("if(inZone(u.x,u.y,'ice'))sp*=1.4;",
"if(inZone(u.x,u.y,'ice'))sp*=1.4;\n if(u===hero)sp*=1+.15*upg.boot+(evo.boot?.35:0);",'靴子');
// 7. actU
rep("if(u.cd>0)u.cd--;var rg=u.range,lm=(u===hero)?lvMul():1;",
"if(u.cd>0)u.cd--;\n var rg=u.range,lm=(u===hero)?lvMul()*(1+.2*upg.wpn)*(evo.wpn?1.8:1)*(dragonSword?1.8:1):1;\n if(u.team==='blue'&&armyBuff>0)lm*=1.5;",'actU伤害');
rep("var rt=u.rate;if(u===hero&&rageT>0)rt=Math.round(rt*.5);",
"var rt=u.rate;if(u===hero&&rageT>0)rt=Math.round(rt*.5);\n if(u===hero&&dragonSword)rt=Math.round(rt*.8);",'actU攻速');
// 8. hit 减伤+金币加成
rep("if(t===hero&&invT>0){floats.push({x:t.x,y:t.y-18,txt:'圣盾!',col:'#4dd0e1',life:30});return;}",
"if(t===hero&&invT>0){floats.push({x:t.x,y:t.y-18,txt:'圣盾!',col:'#4dd0e1',life:30});return;}\n if(t===hero&&evo.arm)dmg=Math.round(dmg*.8);",'龙鳞甲减伤');
rep("var rew=Math.round(60*diff.gold);","var rew=Math.round(60*diff.gold*(evo.amulet?1.3:1));",'英雄奖金');
rep("var extra=Math.round((40+15*heroLv)*(from===hero?2:1));","var extra=Math.round((40+15*heroLv)*(from===hero?2:1)*(evo.amulet?1.3:1));",'额外奖金');
rep("var rew2=Math.round(8*diff.gold);","var rew2=Math.round(8*diff.gold*(evo.amulet?1.3:1));",'小兵金币');
// 9. 被动收入+回血+战鼓
rep("if(tick%50===0)gold+=Math.round(5*diff.gold);",
"if(tick%50===0)gold+=Math.round(5*diff.gold)+Math.round(2*upg.amulet*(evo.amulet?2.5:1));",'被动收入');
rep("if(hero._dead){hero._rt--;if(hero._rt<=0){hero._dead=false;hero.hp=hero.maxhp;hero.x=bases[0].x+20;hero.y=bases[0].y;toast('英雄复活！');}}",
"if(hero._dead){hero._rt--;if(hero._rt<=0){hero._dead=false;hero.hp=hero.maxhp;hero.x=bases[0].x+20;hero.y=bases[0].y;toast('英雄复活！');}}\n if(upg.regen>0&&tick%(evo.regen?60:120)===0&&!hero._dead)hero.hp=Math.min(hero.maxhp,hero.hp+upg.regen*(evo.regen?3:1));\n if(armyBuff>0){armyBuff--;if(armyBuff===0)toast('🥁 泰坦战鼓效果结束');}",'回血+战鼓');
// 10. 商店按钮
rep("addBtn('⏸暂停','',function(){paused=!paused;SFX.click();},'small');",
"addBtn('🛒商店','',function(){toggleShop();},'skill');\n addBtn('⏸暂停','',function(){paused=!paused;SFX.click();},'small');",'商店按钮');
// 11. hudUpd 商店金币
rep("if(bs[6])bs[6].innerHTML=ultCD>0?'💥大招<br><span class=\"c\">'+Math.ceil(ultCD/60)+'s</span>':'💥大招<br><span class=\"c\">就绪</span>';",
"if(bs[6])bs[6].innerHTML=ultCD>0?'💥大招<br><span class=\"c\">'+Math.ceil(ultCD/60)+'s</span>':'💥大招<br><span class=\"c\">就绪</span>';\n if(bs[8])bs[8].innerHTML='🛒商店<br><span class=\"c\">'+gold+'金';",'HUD商店');
fs.writeFileSync(f,s);
console.log('--- 商店函数块注入 ---');
// 12. 注入商店函数（从军团4提取）
const l4=fs.readFileSync('legion4.html','utf8');
const m=l4.match(/\/\/ ===== 商店 =====[\s\S]*?\n}\n(?=\/\/ ===== 开始页 =====)/);
if(!m){console.log('✗ 军团4商店块提取失败');process.exit(1);}
let s2=fs.readFileSync(f,'utf8');
if(s2.includes('// ===== 商店 =====')){console.log('已存在商店块，跳过');}
else{
 const n=s2.split('// ===== 开始页 =====').length-1;
 if(n!==1){console.log('✗ 开始页锚点'+n+'次');process.exit(1);}
 s2=s2.replace('// ===== 开始页 =====',m[0]+'\n// ===== 开始页 =====');
 fs.writeFileSync(f,s2);
 console.log('✓ 商店函数块注入完成');
}
