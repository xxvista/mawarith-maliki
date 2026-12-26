// يستخرج حالات التحقق من test.js ليعرضها الموقع ويعيد تشغيلها في المتصفح
const fs=require('fs');
const lines=fs.readFileSync(__dirname+'/test.js','utf8').split('\n');
let group='اختبارات داخلية على المسائل المشهورة (غير منسوبة إلى نص بعينه)';const out=[];
const names=new Set();
for(const ln of lines){
  const h=ln.match(/^\/\/ ---- (.+)$/);if(h){group=h[1].trim();continue}
  if(!/^t\(.*\);\s*$/.test(ln))continue;
  try{new Function('t',ln)((name,inp,mode,exp)=>out.push({g:group,n:name,i:inp,m:mode,e:exp}))}catch(e){}
}
process.stdout.write(JSON.stringify(out));
