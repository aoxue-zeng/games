// index收录: scope-paint/faker-mart卡片+META+计数182+分类+sniper描述更新
var fs=require('fs');
var t=fs.readFileSync('index.html','utf8');
var n=0;
if(t.indexOf('faker-mart.html')<0){
 // 卡片: 插在sniper卡片后
 var anchor='href="sniper.html" class="game-card"';
 var i=t.indexOf(anchor);
 var end=t.indexOf('</a>',i)+4;
 var cards='\n      <a href="faker-mart.html" class="game-card" data-cat="动作射击">\n        <span class="play-tag" style="background:#535353;">NEW</span>\n        <div class="thumb" style="background:linear-gradient(135deg,#2f7a3f,#0e1622);">🛒</div>\n        <div class="info">\n          <h3>伪人超市</h3>\n          <p>检查顾客揪出伪人！实体围攻·耐心值·蜘蛛网·精神值·伟人三军坦克战·巴士日循环·巧克力升级枪械！</p>\n        </div>\n      </a>\n      <a href="scope-paint.html" class="game-card" data-cat="创造休闲">\n        <span class="play-tag" style="background:#535353;">NEW</span>\n        <div class="thumb" style="background:linear-gradient(135deg,#3ddc6a,#08130a);">🎨</div>\n        <div class="info">\n          <h3>瞄准镜画板</h3>\n          <p>亲手画狙击镜/手枪镜准星，保存后在《狙击对决》里直接装备你画的瞄准镜！</p>\n        </div>\n      </a>';
 t=t.slice(0,end)+cards+t.slice(end);n++;
 // GAME_META
 var dm="'dino.html':";
 var j=t.indexOf(dm);
 var le=t.indexOf('\n',j);
 var meta="     'faker-mart.html':{icon:'🛒',bg:'linear-gradient(135deg,#2f7a3f,#0e1622)',cat:'动作射击',desc:'伪人超市·实体围攻·伟人三军'},\n     'scope-paint.html':{icon:'🎨',bg:'linear-gradient(135deg,#3ddc6a,#08130a)',cat:'创造休闲',desc:'画你的专属瞄准镜'},";
 t=t.slice(0,le+1)+meta+'\n'+t.slice(le+1);n++;
}
// 计数
t=t.replace(/180 个游戏/g,function(){n++;return '182 个游戏';});
t=t.replace(/180 个小游戏/g,function(){n++;return '182 个小游戏';});
t=t.replace(/id="cnt-全部">180</,function(){n++;return 'id="cnt-全部">182<';});
t=t.replace(/显示全部 180 个游戏/g,function(){n++;return '显示全部 182 个游戏';});
t=t.replace(/游戏数量<\/span>180</,function(){n++;return '游戏数量</span>182<';});
t=t.replace(/id="cnt-动作射击">57</,function(){n++;return 'id="cnt-动作射击">58<';});
// 创造休闲计数+1(先查现值)
var cm=t.match(/id="cnt-创造休闲">(\d+)</);
if(cm){var v=+cm[1]+1;t=t.replace('id="cnt-创造休闲">'+cm[1]+'<','id="cnt-创造休闲">'+v+'<');n++;}
// sniper卡片描述更新
t=t.replace('伪3D狙击场！固定平台+空气墙，高塔敌狙环伺。双枪位换枪、捡枪丢枪、<+>买子弹，一枪一个！','两军对峙！中间岩浆海+中央大桥互通，长城围栏+蹲伏掩体·技能树·床重生·夜袭·AI队友并肩！双枪位+买子弹，一枪一个！');
fs.writeFileSync('index.html',t);
console.log('✓ index收录完成 '+n+'处 (创造休闲计数: '+(cm?(+cm[1]+'→'+(+cm[1]+1)):'未找到')+')');
