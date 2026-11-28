// ===== 保守压缩 v2: 全站HTML去注释/空白 + 核心CSS/JS (备份先行, 备份只存最原始版) =====
// 安全前提(已扫描确认): 全站无模板字符串/无<pre>/<textarea>/script内无<!--
var fs=require('fs'),path=require('path');
var ROOT=__dirname,BAK=path.join(ROOT,'_backup_pre_min');
if(!fs.existsSync(BAK))fs.mkdirSync(BAK);

function minCSS(s){
 return s
  .replace(/\/\*[\s\S]*?\*\//g,'')     // 注释
  .replace(/\s*([{}:;,>])\s*/g,'$1')    // 分隔符周围空白
  .replace(/;}/g,'}')
  .replace(/\n{2,}/g,'\n')
  .replace(/^[ \t]+/gm,'')
  .trim();
}
function minJS(s){
 var lines=s.split('\n'),out=[];
 lines.forEach(function(l){
  var t=l.trim();
  if(t.indexOf('//')===0)return;          // 整行行注释
  if(t.indexOf('/*')===0&&t.indexOf('*/')===t.length-2)return; // 单行块注释
  out.push(l.replace(/\s+$/,''));         // 行尾空白
 });
 return out.join('\n');
}
function minHTML(s){
 return s
  .replace(/<!--(?!\[if)[\s\S]*?-->/g,'') // 注释(保留条件注释)
  .replace(/[ \t]+$/gm,'')                // 行尾空白
  .replace(/\n{3,}/g,'\n\n')              // 连续空行
  .trim();
}
var stats=[],skipped=0;
function run(f,type){
 var p=path.join(ROOT,f);
 if(!fs.existsSync(p)){console.log('跳过(不存在): '+f);return;}
 var src=fs.readFileSync(p,'utf8');
 var bak=path.join(BAK,f);                 // 备份只保留最原始版, 不覆盖
 if(!fs.existsSync(bak))fs.writeFileSync(bak,src);
 var out=type==='css'?minCSS(src):type==='js'?minJS(src):minHTML(src);
 if(out.length<src.length-10){
  fs.writeFileSync(p,out);
  stats.push(f+': '+(src.length/1024).toFixed(1)+'KB → '+(out.length/1024).toFixed(1)+'KB (-'+(100-out.length/src.length*100).toFixed(0)+'%)');
 }else skipped++;
}
// 全站HTML
fs.readdirSync(ROOT).filter(function(f){return/\.html$/i.test(f);})
 .forEach(function(f){run(f,'html');});
// 核心CSS/JS (port-shop.js含模板字符串, 有模板字符串/test-*/debug-*一律不动)
['style.css'].forEach(function(f){run(f,'css');});
['sound.js','mobile.js','shared.js'].forEach(function(f){run(f,'js');});
var totalKB=stats.length+' 个文件压缩, '+skipped+' 个无收益跳过';
console.log(stats.join('\n'));
console.log('\n'+totalKB);
console.log('备份目录: '+BAK+' (仅保存最原始版本)');
