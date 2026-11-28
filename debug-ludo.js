// ludo单局诊断: 每5秒打印状态
var cp=require('fs');
process.chdir(__dirname);
var m=require('./test-board.js'); // 不行,会全跑。改为复制加载函数
