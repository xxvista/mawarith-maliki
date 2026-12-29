const E=require('./engine.js');
const t=(name,inp,mode,exp)=>{const r=E.solve(inp,mode);const got={};r.heirs.forEach(h=>got[h.key]=h.share.str());if(!r.bayt.isZero())got.bayt=r.bayt.str();
 const ok=JSON.stringify(Object.keys(exp).sort().map(k=>[k,exp[k]]))===JSON.stringify(Object.keys(got).sort().map(k=>[k,got[k]]));
 console.log(ok?'PASS':'FAIL',name, ok?'':JSON.stringify(got)+' vs '+JSON.stringify(exp), r.errors.join('|'));};
t('عمرية1 زوج+أبوان',{husband:1,father:1,mother:1},'A',{husband:'1/2',mother:'1/6',father:'1/3'});
t('عمرية2 زوجة+أبوان',{wives:1,father:1,mother:1},'A',{wives:'1/4',mother:'1/4',father:'1/2'});
t('أكدرية',{husband:1,mother:1,gf:1,fs:1},'A',{husband:'1/3',mother:'2/9',gf:'8/27',fs:'4/27'});
t('مشتركة',{husband:1,mother:1,mb:2,fb:1},'A',{husband:'1/2',mother:'1/6',mb:'2/9',fb:'1/9'});
t('عول زوج+شقيقتان+أم',{husband:1,fs:2,mother:1},'A',{husband:'3/8',fs:'1/2',mother:'1/8'});
t('منبرية زوجة+بنتان+أبوان',{wives:1,daughters:2,father:1,mother:1},'A',{wives:'1/9',daughters:'16/27',father:'4/27',mother:'4/27'});
t('بنت+بنت ابن+أخ',{daughters:1,gdaughters:1,fb:1},'A',{daughters:'1/2',gdaughters:'1/6',fb:'1/3'});
t('جد+5إخوة+جدة',{gf:1,fb:5,gm_m:1},'A',{gf:'5/18',fb:'5/9',gm_m:'1/6'});
t('بنت+شقيقة',{daughters:1,fs:1},'A',{daughters:'1/2',fs:'1/2'});
t('رد A بنت+أم',{daughters:1,mother:1},'A',{daughters:'1/2',mother:'1/6',bayt:'1/3'});
t('رد B بنت+أم',{daughters:1,mother:1},'B',{daughters:'3/4',mother:'1/4'});
t('رد C زوج+بنت',{husband:1,daughters:1},'C',{husband:'1/4',daughters:'3/4'});
t('رد C زوج فقط',{husband:1},'C',{husband:'1'});
t('جدتان',{gm_m:1,gm_p:1},'A',{gm_m:'1/12',gm_p:'1/12',bayt:'5/6'});
t('أب+ابن',{father:1,sons:1},'A',{father:'1/6',sons:'5/6'});
t('ابن+بنت',{sons:1,daughters:1},'A',{sons:'2/3',daughters:'1/3'});
t('زوجة+ابن',{wives:2,sons:1},'A',{wives:'1/8',sons:'7/8'});
t('جد+أخ+زوج',{husband:1,gf:1,fb:1},'A',{husband:'1/2',gf:'1/4',fb:'1/4'});
t('جد+أخ شقيق+أخ لأب مقاسمة',{gf:1,fb:1,pb:1},'A',{gf:'1/3',fb:'2/3'});
t('جد+شقيقة+إخوة لأب',{gf:1,fs:1,pb:2},'A',{gf:'1/3',fs:'1/2',pb:'1/6'});
t('أخ لأم+أخت لأم',{mb:1,ms:1},'A',{mb:'1/6',ms:'1/6',bayt:'2/3'});
t('جد+أم+أخ لأم',{gf:1,mother:1,mb:1},'A',{gf:'2/3',mother:'1/3'});
t('أم+شقيق+شقيقة',{mother:1,fb:1,fs:1},'A',{mother:'1/6',fb:'5/9',fs:'5/18'});
t('عم',{ufb:2,upb:1},'A',{ufb:'1'});
t('بنتان+بنت ابن+ابن ابن',{daughters:2,gdaughters:1,gsons:1},'A',{daughters:'2/3',gsons:'2/9',gdaughters:'1/9'});
t('زوج+أم+أخوان لأم+شقيق + شقيقة',{husband:1,mother:1,mb:2,fb:1,fs:1},'A',{husband:'1/2',mother:'1/6',mb:'1/6',fb:'1/12',fs:'1/12'});

const r=E.solve({husband:1,fs:2,mother:1},'A');console.log('awl',JSON.stringify(r.awl),'base',r.base,r.heirs.map(h=>h.label+':'+h.units));
const r2=E.solve({husband:1,mother:1,gf:1,fs:1},'A');console.log('akd base',r2.base,r2.heirs.map(h=>h.label+':'+h.units));
const r3=E.solve({wives:2,daughters:2,father:1,mother:1},'A');console.log(r3.base,r3.heirs.map(h=>h.label+':'+h.units+' per '+h.per.str()));

// ---- tanzil / arham / takharuj
const tzr=E.solveTanzil({sons:3,father:1,mother:1},'A',{type:'son',males:0,females:1});
console.log('tz f',tzr.fShare.str(),'tz',tzr.tz.str(),'capped',tzr.capped,tzr.actual.heirs.map(h=>h.label+' '+h.share.str()).join('|'),'factor',tzr.factor.str());
const tzc=E.solveTanzil({daughters:1},'A',{type:'daughter',males:2,females:1});
console.log('tz2 f',tzc.fShare.str(),'tz',tzc.tz.str(),'capped',tzc.capped,tzc.groups.map(g=>g.label+' '+g.share.str()).join('|'));
const tzn=E.solveTanzil({},'A',{type:'son',males:1,females:0});console.log('tz none',tzn.reason.slice(0,40));
const ar1=E.solveArham({spouse:'husband',c1:[{m:1,f:1}]});console.log('arham1',ar1.heirs.map(h=>h.label+' '+h.share.str()).join('|'),ar1.errors);
const ar3=E.solveArham({c3:[{type:'fs',m:1,f:1},{type:'ms',m:1,f:0}]});console.log('arham3',ar3.heirs.map(h=>h.label+' '+h.share.str()).join('|'),ar3.errors);
const ar4=E.solveArham({spouse:'wife',c4:{pm:1,pf:1,mm:0,mf:1}});console.log('arham4',ar4.heirs.map(h=>h.label+' '+h.share.str()).join('|'),ar4.errors);
const ar2=E.solveArham({c2:{mgf:1,gmfm:1}});console.log('arham2',ar2.heirs.map(h=>h.label+' '+h.share.str()).join('|'));
const base=E.solve({sons:2,wives:1,mother:1},'A');
const tk=E.takharuj(base.heirs,{key:'wives',k:1,mode:'estate'});console.log('tk est',tk.rows.map(r=>r.label+' '+r.newShare.str()).join('|'));
const tk2=E.takharuj(base.heirs,{key:'wives',k:1,mode:'payer',payer:'mother'});console.log('tk payer',tk2.rows.map(r=>r.label+' '+r.newShare.str()).join('|'));
const tk3=E.takharuj(base.heirs,{key:'wives',k:1,mode:'payer',payer:'all'});console.log('tk all',tk3.rows.map(r=>r.label+' '+r.newShare.str()).join('|'));

// ---- special cases: haml / mafqud / khuntha / munasakha
const chk=(n,got,exp)=>console.log(got===exp?'PASS':'FAIL',n,got===exp?'':got+' vs '+exp);
{const h=E.solveHaml({wives:1,father:1,mother:1},'A',{type:'child',maxN:1});
 chk('haml given',h.given.map(g=>g.key+' '+g.share.str()).join('|'),'wives 1/8|father 1/6|mother 1/6');chk('haml held',h.held.str(),'13/24');
 chk('haml maxN2 held',E.solveHaml({wives:1,father:1,mother:1},'A',{type:'child',maxN:2}).held.str(),'16/27');}
{const m=E.solveMafqud({wives:1,mother:1,sons:2},'A','sons');chk('mafqud given',m.rows.map(r=>r.key+' '+r.given.str()).join('|'),'wives 1/8|mother 1/6|sons 17/48');}
{const k=E.solveKhuntha({mother:1},'A','child');chk('khuntha',k.rows[0].avg.str()+'/'+k.khuntha.avg.str(),'1/6/2/3');
 chk('khuntha usib rejected',E.solveKhuntha({mother:1},'A','usib').errors.length>0,true);}
{const m=E.munasakha({wives:1,sons:1,daughters:1},'A','sons',{wives:1,mother:1,sons:1},'A',{mother:'wives'});
 chk('munasakha',[m.errors.length,m.relation,m.T1,m.T2,m.J].join(','),'0,توافق,24,24,288');}

// ---- طريقة الجدول (أصل المسألة، العول، الردّ، التصحيح): يجب أن تطابق الحساب الكسري
(function(){
  const ks=E.KEYS;let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
  let n=0,bad=0;
  for(let i=0;i<5000;i++){const inp={};const k=1+Math.floor(rnd()*5);
    for(let j=0;j<k;j++){const key=ks[Math.floor(rnd()*ks.length)];inp[key]=1+Math.floor(rnd()*(['husband','father','mother','gf','mawla'].includes(key)?1:4))}
    for(const m of['A','B','C']){const r=E.solve(inp,m);if(!r.heirs.length)continue;n++;const T=E.buildTable(r);if(!T||!T.consistent||T.base2!==r.base)bad++}}
  console.log(bad?'FAIL':'PASS','جدول الحل مطابق للمحرك',n,'حالة');
  const c=(name,inp,m,kind,asl,base2)=>{const T=E.buildTable(E.solve(inp,m));const ok=T.kind===kind&&T.asl===asl&&T.base2===base2;console.log(ok?'PASS':'FAIL','جدول',name,ok?'':JSON.stringify([T.kind,T.asl,T.base2]))};
  c('عول زوج+شقيقتان+أم',{husband:1,fs:2,mother:1},'A','عائلة',6,8);
  c('أكدرية',{husband:1,mother:1,gf:1,fs:1},'A','عائلة',6,27);
  c('ردّ مع زوج',{husband:1,daughters:1,mother:1},'B','ردية',12,16);
  c('ردّ بلا زوج',{daughters:1,mother:1},'B','ردية',6,4);
  c('تصحيح ابنان+بنت',{sons:2,daughters:1},'A','عادلة',5,5);
})();

// ---- المناسخات المتعددة: مجموع سهام الأحياء = الجامعة، ومجموع الأنصبة = 1
(function(){
  const z={};E.KEYS.forEach(k=>z[k]=0);const P=o=>Object.assign({},z,o);
  const r=E.munasakhaChain(P({wives:1,sons:1,daughters:1}),'A',[{deadId:'0:sons',p2:P({wives:1,daughters:1}),mode:'A'},{deadId:'0:daughters',p2:P({husband:1,sons:1}),mode:'A'}]);
  const tot=r.rows.reduce((s,x)=>s.add(x.all),r.bayt);
  const ok=!r.errors.length&&r.J===96&&tot.eq(E.fr(1));
  console.log(ok?'PASS':'FAIL','مناسخات متعددة',r.errors.join('|'),r.J,tot.str());
  let bad=0,n=0,seed=3;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
  const pool=['sons','daughters','mother','father','wives','husband','fb','fs','mb'];
  for(let i=0;i<2000;i++){
    const rp=()=>{const o=P({});const k=1+Math.floor(rnd()*3);for(let j=0;j<k;j++){const key=pool[Math.floor(rnd()*pool.length)];o[key]=1+Math.floor(rnd()*(['father','mother','husband'].includes(key)?1:3))}if(o.husband)o.wives=0;return o};
    const p1=rp();let rr=E.munasakhaChain(p1,'B',[]);if(rr.errors.length||!rr.rows.length)continue;
    const steps=[];let cur=rr;
    for(let s=0;s<2;s++){const cand=cur.rows;if(!cand.length)break;const d=cand[Math.floor(rnd()*cand.length)];steps.push({deadId:d.id,p2:rp(),mode:'B',links:{}});const t=E.munasakhaChain(p1,'B',steps);if(t.errors.length){steps.pop();break}cur=t}
    n++;const t=E.munasakhaChain(p1,'B',steps);
    const sum=t.rows.reduce((a,x)=>a.add(x.all),t.bayt);
    if(t.errors.length||!sum.eq(E.fr(1)))bad++;
  }
  console.log(bad?'FAIL':'PASS','مناسخات عشوائية',n);
})();
// ---- الجد مع الإخوة: حالات منصوص عليها في المقطع المنقول من «بغية المقتصد» (شرح بداية المجتهد) ومتن مختصر خليل (الشاملة 807/596)
t('جد: أم+جد+5 إخوة من 18',{mother:1,gf:1,fb:5},'A',{mother:'1/6',gf:'5/18',fb:'5/9'});
t('جد: خرقاء أم+جد+شقيقة من 9',{mother:1,gf:1,fs:1},'A',{mother:'1/3',gf:'4/9',fs:'2/9'});
t('جد: أكدرية بأخت لأب',{husband:1,mother:1,gf:1,ps:1},'A',{husband:'1/3',mother:'2/9',gf:'8/27',ps:'4/27'});
t('جد: معادّة جد+شقيقة+أخ لأب من 10',{gf:1,fs:1,pb:1},'A',{gf:'2/5',fs:'1/2',pb:'1/10'});
t('جد: معادّة شقيقتان+أخ لأب لا شيء له',{gf:1,fs:2,pb:1},'A',{gf:'1/3',fs:'2/3'});
t('جد: مع 4 إخوة ثلث المال',{gf:1,fb:4},'A',{gf:'1/3',fb:'2/3'});
t('جد: لم يبق إلا السدس فيسقط الإخوة',{daughters:2,mother:1,gf:1,fb:1},'A',{daughters:'2/3',mother:'1/6',gf:'1/6'});
t('جد: ثلث الباقي مع صاحب فرض',{wives:1,gf:1,fb:3},'A',{wives:'1/4',gf:'1/4',fb:'1/2'});
// ---- حالات منصوص عليها في الرسالة لابن أبي زيد القيرواني (بنص نشرة بشرح التتائي، من باب الإخوة والجد والأكدرية)
t('رسالة: شقيقة+أختان لأب (السدس تكملة الثلثين)',{fs:1,ps:2},'A',{fs:'1/2',ps:'1/6',bayt:'1/3'});
t('رسالة: شقيقتان+أخت لأب لا شيء لها',{fs:2,ps:1},'A',{fs:'2/3',bayt:'1/3'});
t('رسالة: شقيقتان+أخ لأب+أخت لأب (الباقي للذكر مثل حظ الأنثيين)',{fs:2,pb:1,ps:1},'A',{fs:'2/3',pb:'2/9',ps:'1/9'});
t('رسالة: مشتركة بشقيقة يُعال لها',{husband:1,mother:1,mb:2,fs:1},'A',{husband:'1/3',mother:'1/9',mb:'2/9',fs:'1/3'});
t('رسالة: أخ لأم واحد فليست مشتركة',{husband:1,mother:1,mb:1,fb:1},'A',{husband:'1/2',mother:'1/6',mb:'1/6',fb:'1/6'});
t('رسالة: الإخوة لأب لا يشاركون في المشتركة',{husband:1,mother:1,mb:2,pb:1},'A',{husband:'1/2',mother:'1/6',mb:'1/3'});
t('رسالة: معادّة جد+شقيقة+أخت لأب',{gf:1,fs:1,ps:1},'A',{gf:'1/2',fs:'1/2'});
t('رسالة: معادّة جد+شقيقة+أخ لأب+أخت لأب',{gf:1,fs:1,pb:1,ps:1},'A',{gf:'1/3',fs:'1/2',pb:'1/9',ps:'1/18'});
t('رسالة: جد مع أربع أخوات يقاسم',{gf:1,fs:4},'A',{gf:'1/3',fs:'2/3'});
// ---- الجدات في الرسالة: الأمّية الأقرب تنفرد، والأبوية الأقرب أو المساوية تشارك
t('رسالة: أم الأب أقرب مع أم أم الأم فالسدس بينهما',{gm_p:1,gm_mm:1},'A',{gm_p:'1/12',gm_mm:'1/12',bayt:'5/6'});
t('رسالة: أم الأم أقرب مع أم أم الأب فتنفرد',{gm_m:1,gm_pm:1},'A',{gm_m:'1/6',bayt:'5/6'});
t('رسالة: أم أم الأب مع أم أم الأم تتساويان',{gm_pm:1,gm_mm:1},'A',{gm_pm:'1/12',gm_mm:'1/12',bayt:'5/6'});
// ---- حاشية الصاوي على الشرح الصغير (فصل الجد مع الإخوة): صور المقاسمة والثلث وثلث الباقي والسدس
t('صاوي: جد+أخ نصف المال',{gf:1,fb:1},'A',{gf:'1/2',fb:'1/2'});
t('صاوي: جد+أختان نصف المال',{gf:1,fs:2},'A',{gf:'1/2',fs:'1/2'});
t('صاوي: جد+أخت الثلثان',{gf:1,fs:1},'A',{gf:'2/3',fs:'1/3'});
t('صاوي: جد+أخ+أخت الخمسان',{gf:1,fb:1,fs:1},'A',{gf:'2/5',fb:'2/5',fs:'1/5'});
t('صاوي: جد+3 أخوات الخمسان',{gf:1,fs:3},'A',{gf:'2/5',fs:'3/5'});
t('صاوي: جد+أخوان+أخت الثلث من 105',{gf:1,fb:2,fs:1},'A',{gf:'1/3',fb:'8/15',fs:'2/15'});
t('صاوي: زوجة+جد+شقيق+أخ لأب',{wives:1,gf:1,fb:1,pb:1},'A',{wives:'1/4',gf:'1/4',fb:'1/2'});
t('صاوي: بنتان+زوجة+جد+أخ من 24 (السدس)',{daughters:2,wives:1,gf:1,fb:1},'A',{daughters:'2/3',wives:'1/8',gf:'1/6',fb:'1/24'});
t('صاوي: جدة+جد+أخ المقاسمة من 12',{gm_m:1,gf:1,fb:1},'A',{gm_m:'1/6',gf:'5/12',fb:'5/12'});
t('صاوي: زوج+جدة+جد+أخ تستوي المقاسمة والسدس',{husband:1,gm_m:1,gf:1,fb:1},'A',{husband:'1/2',gm_m:'1/6',gf:'1/6',fb:'1/6'});
t('صاوي: أم+جد+أخوان من 18',{mother:1,gf:1,fb:2},'A',{mother:'1/6',gf:'5/18',fb:'5/9'});
t('صاوي: زوج+جد+3 إخوة',{husband:1,gf:1,fb:3},'A',{husband:'1/2',gf:'1/6',fb:'1/3'});
t('صاوي: زوج+جد+أخوان تستوي الثلاثة',{husband:1,gf:1,fb:2},'A',{husband:'1/2',gf:'1/6',fb:'1/3'});
t('صاوي: زوج+أم+جد+أخ يسقط الأخ لاستغراق الفروض',{husband:1,mother:1,gf:1,fb:1},'A',{husband:'1/2',mother:'1/3',gf:'1/6'});
t('صاوي: زوج+أم+جد+أختان لا عول',{husband:1,mother:1,gf:1,fs:2},'A',{husband:'1/2',mother:'1/6',gf:'1/6',fs:'1/6'});
// ---- المالكية وشبه المالكية (الصاوي): يسقط الأخ ويأخذ الجد الثلث
t('صاوي: المالكية أخ لأب وأخوان لأم',{husband:1,mother:1,gf:1,pb:1,mb:2},'A',{husband:'1/2',mother:'1/6',gf:'1/3'});
t('صاوي: شبه المالكية أخ شقيق وأخوان لأم',{husband:1,mother:1,gf:1,fb:1,mb:2},'A',{husband:'1/2',mother:'1/6',gf:'1/3'});
t('صاوي: المالكية بأخ وأخت لأم',{husband:1,mother:1,gf:1,pb:1,mb:1,ms:1},'A',{husband:'1/2',mother:'1/6',gf:'1/3'});
t('المالكية لا تُطبَّق على قانون الأسرة',{husband:1,mother:1,gf:1,pb:1,mb:2},'C',{husband:'1/2',mother:'1/6',gf:'1/6',pb:'1/6'});
{const r=E.solve({mother:1,gf:1,fb:5},'A');const ok=r.steps.concat(r.notes||[]).join('|').includes('المتقدمون')||JSON.stringify(r).includes('المتقدمون');console.log(ok?'PASS':'FAIL','ملاحظة المتأخرين والمتقدمين في أم وجد وإخوة');}
// ---- قانون الأسرة (م 158) وأمثلة مقال «القواعد الحسابية لميراث الجد مع الإخوة…» (مجلة الدراسات القانونية والاقتصادية 8/1، 2025، ص 342-349)
t('م158: زوجة+جد+بنت+أخ شقيق من 16',{wives:1,gf:1,daughters:1,fb:1},'C',{wives:'1/8',gf:'3/16',daughters:'1/2',fb:'3/16'});
t('م158: بنتان+جد+3 إخوة أشقاء السدس',{daughters:2,gf:1,fb:3},'C',{daughters:'2/3',gf:'1/6',fb:'1/6'});
t('م158: زوجة+جد+4 إخوة لأب+أخت لأب من 36',{wives:1,gf:1,pb:4,ps:1},'C',{wives:'1/4',gf:'1/4',pb:'4/9',ps:'1/18'});
t('م158: جد+3 إخوة أشقاء+أختان شقيقتان من 24',{gf:1,fb:3,fs:2},'C',{gf:'1/3',fb:'1/2',fs:'1/6'});
// ---- شرح الرحبية (مصدر شافعي على مذهب زيد، لا يُحتجّ به مالكياً): ص 100-107، 123
t('الرحبية: زوج+أم+جد+أخ: للجد السدس ويسقط الأخ (مذهب زيد)',{husband:1,mother:1,gf:1,fb:1},'A',{husband:'1/2',mother:'1/3',gf:'1/6'});
t('الرحبية: زوج+بنتان+جد+إخوة: الجد السدس وتعول 12 إلى 13',{husband:1,daughters:2,gf:1,fb:2},'A',{husband:'3/13',daughters:'8/13',gf:'2/13'});
t('الرحبية: بنتان+زوج+أم+جد+إخوة: لا يفضل شيء فيُفرض للجد السدس ويزاد العول إلى 15',{husband:1,daughters:2,mother:1,gf:1,fb:2},'A',{husband:'1/5',mother:'2/15',daughters:'8/15',gf:'2/15'});
t('الرحبية: أم+جد+3 إخوة: ثلث الباقي، من 18',{mother:1,gf:1,fb:3},'A',{mother:'1/6',gf:'5/18',fb:'5/9'});
t('الرحبية: أم+جد+شقيقة+أخوان لأب (تسعينية زيد) من 36',{mother:1,gf:1,fs:1,pb:2},'A',{mother:'1/6',gf:'5/18',fs:'1/2',pb:'1/18'});
t('الرحبية: جد+شقيقة+أخ وأخت لأب (من 18)',{gf:1,fs:1,pb:1,ps:1},'A',{gf:'1/3',fs:'1/2',pb:'1/9',ps:'1/18'});
// ---- بداية المجتهد (ابن رشد، متن الكتاب، ميراث الجد، ص 677-679): مذهب زيد وبه قال مالك
t('ابن رشد: جد+أخت واحدة: مقاسمة',{gf:1,fs:1},'A',{gf:'2/3',fs:'1/3'});
t('ابن رشد: جد+4 أخوات: يقاسمهن (يستوي مع الثلث)',{gf:1,fs:4},'A',{gf:'1/3',fs:'2/3'});
t('ابن رشد: جد+5 أخوات: له الثلث لأنه أفضل من المقاسمة',{gf:1,fs:5},'A',{gf:'1/3',fs:'2/3'});
t('ابن رشد: جد+أخ: مقاسمة',{gf:1,fb:1},'A',{gf:'1/2',fb:'1/2'});
t('ابن رشد: الأكدرية من 27 (وبه قال مالك)',{husband:1,mother:1,gf:1,fs:1},'A',{husband:'1/3',mother:'2/9',gf:'8/27',fs:'4/27'});
t('ابن رشد: الخرقاء على قول زيد',{mother:1,gf:1,fs:1},'A',{mother:'1/3',gf:'4/9',fs:'2/9'});
// ---- شرح الزرقاني على الموطأ (رقم 1074): الأكدرية تكون بالأخت الشقيقة أو لأب، وأصلها 6 وتعول إلى 9 ثم تصح من 27؛ ولا يُعاد بالإخوة للأم
t('الزرقاني: الأكدرية بأخت لأب (ومثلها الأخت للأب) من 27',{husband:1,mother:1,gf:1,ps:1},'A',{husband:'1/3',mother:'2/9',gf:'8/27',ps:'4/27'});
t('الزرقاني: لا يُعاد بالإخوة للأم: جد+شقيقة+أخ لأم',{gf:1,fs:1,mb:1},'A',{gf:'2/3',fs:'1/3'});
// ---- بداية المجتهد (فصل الردّ) وحاشية التاج والإكليل على مختصر خليل (باب الفرائض): أصل المذهب لا ردّ والباقي لبيت المال؛ ومسائل مذكورة فيه
t('التاج والإكليل: لا ردّ، بنتان+أم والباقي لبيت المال',{daughters:2,mother:1},'A',{daughters:'2/3',mother:'1/6',bayt:'1/6'});
t('التاج والإكليل: لا ردّ، شقيقة+أخت لأم والباقي لبيت المال',{fs:1,ms:1},'A',{fs:'1/2',ms:'1/6',bayt:'1/3'});
t('التاج والإكليل: زوج وحده له النصف والباقي لبيت المال',{husband:1},'A',{husband:'1/2',bayt:'1/2'});
t('التاج والإكليل: شقيقتان+أخوات لأب+ابن أخ لأب: الثلث لابن الأخ ولا شيء للأخوات لأب',{fs:2,ps:3,npb:1},'A',{fs:'2/3',npb:'1/3'});
t('التاج والإكليل: المشتركة (الحمارية) بجدة بدل الأم',{husband:1,gm_m:1,mb:2,fb:1},'A',{husband:'1/2',gm_m:'1/6',mb:'2/9',fb:'1/9'});
// ---- قول المتأخرين في الردّ: الدردير والصاوي (أقرب المسالك وحاشيته) كما في أسهل المدارك للكشناوي (ج3 ص301 و330 و334)، ومقال د. أحمد البهي (ع 79، ص 560-562): يُردّ على ذوي السهام بقدر ما ورثوا إلا الزوجين، فإن لم يوجد ذو سهم فذوو الأرحام
t('البهي: ردّ على بنتين وأم بنسبة الفروض (غير الزوجين)',{daughters:2,mother:1},'B',{daughters:'4/5',mother:'1/5'});
t('البهي: ردّ على شقيقة وأخت لأم بنسبة الفروض',{fs:1,ms:1},'B',{fs:'3/4',ms:'1/4'});
t('البهي: لا ردّ على الزوجة مع صاحب فرض، والردّ على الأخت لأم',{wives:1,ms:1},'B',{wives:'1/4',ms:'3/4'});
t('البهي: لا ردّ على الزوج وحده في صيغة المتأخرين، فالباقي لبيت المال',{husband:1},'B',{husband:'1/2',bayt:'1/2'});
// ---- أسهل المدارك للكشناوي (ج3 ص335) نقلاً عن الصاوي عن الشنشوري على الرحبية (شافعي): أصول مسائل الردّ بالأرقام (2 و3 و4 و5 و8 و16 و32 و40)، صيغة المتأخرين
t('الكشناوي: أصل الردّ 2: جدة وأخ لأم',{gm_m:1,mb:1},'B',{gm_m:'1/2',mb:'1/2'});
t('الكشناوي: أصل الردّ 2: زوج وأم',{husband:1,mother:1},'B',{husband:'1/2',mother:'1/2'});
t('الكشناوي: أصل الردّ 3: أم وولداها',{mother:1,mb:2},'B',{mother:'1/3',mb:'2/3'});
t('الكشناوي: أصل الردّ 4: أم وبنت',{mother:1,daughters:1},'B',{mother:'1/4',daughters:'3/4'});
t('الكشناوي: أصل الردّ 4: زوجة وأم وولداها',{wives:1,mother:1,mb:2},'B',{wives:'1/4',mother:'1/4',mb:'1/2'});
t('الكشناوي: أصل الردّ 5: أم وشقيقة',{mother:1,fs:1},'B',{mother:'2/5',fs:'3/5'});
t('الكشناوي: أصل الردّ 8: زوجة وبنت',{wives:1,daughters:1},'B',{wives:'1/8',daughters:'7/8'});
t('الكشناوي: أصل الردّ 16: زوجة وشقيقة وأخت لأب',{wives:1,fs:1,ps:1},'B',{wives:'1/4',fs:'9/16',ps:'3/16'});
t('الكشناوي: أصل الردّ 32: زوجة وبنت وبنت ابن',{wives:1,daughters:1,gdaughters:1},'B',{wives:'1/8',daughters:'21/32',gdaughters:'7/32'});
t('الكشناوي: أصل الردّ 40: زوجة وبنت وبنت ابن وجدة',{wives:1,daughters:1,gdaughters:1,gm_m:1},'B',{wives:'1/8',gm_m:'7/40',daughters:'21/40',gdaughters:'7/40'});
// ---- شرح الزرقاني على مختصر خليل وحاشية البناني (ج8 ص369-372 و403-411)
t('الزرقاني على خليل: زوجة+جد+أخ: المقاسمة من 8',{wives:1,gf:1,fb:1},'A',{wives:'1/4',gf:'3/8',fb:'3/8'});
t('الزرقاني على خليل: شقيق وأخوان لأب وجد: للجد الثلث',{gf:1,fb:1,pb:2},'A',{gf:'1/3',fb:'2/3'});
t('الزرقاني على خليل: المفقود حياً: زوج+أم+أب+شقيقة',{husband:1,mother:1,father:1,fs:1},'A',{husband:'1/2',mother:'1/6',father:'1/3'});
t('الزرقاني على خليل: المفقود ميتاً: زوج+أم+شقيقة تعول إلى 8',{husband:1,mother:1,fs:1},'A',{husband:'3/8',mother:'1/4',fs:'3/8'});
// اختبارات لا تظهر في «التوثيق» (لأنها ليست من نوع t): الخنثى والمفقود
const tkh=(name,inp,type,exp)=>{const r=E.solveKhuntha(inp,'A',type);const got={khuntha:r.khuntha.avg.str()};r.rows.forEach(x=>got[x.key]=x.avg.str());
 const ok=JSON.stringify(Object.entries(exp).sort())===JSON.stringify(Object.entries(got).sort());console.log(ok?'PASS':'FAIL',name,ok?'':JSON.stringify(got)+' vs '+JSON.stringify(exp));};
tkh('الزرقاني على خليل (ص407): ابن+خنثى: 7/12 و5/12',{sons:1},'child',{khuntha:'5/12',sons:'7/12'});
tkh('الزرقاني على خليل (ص408): بنت+أخ+خنثى: 3 و2 و1 من 6',{daughters:1,fb:1},'child',{khuntha:'1/2',daughters:'1/3',fb:'1/6'});
tkh('الزرقاني على خليل (ص408) مع تصحيح البناني: خنثى+أخ لأب: 3/4 و1/4',{pb:1},'child',{khuntha:'3/4',pb:'1/4'});
tkh('الدسوقي (موانع الميراث): الأكدرية بخنثى: 45 و30 و25 و8 من 108',{husband:1,mother:1,gf:1},'fsib',{khuntha:'2/27',husband:'5/12',mother:'5/18',gf:'25/108'});
tkh('الدسوقي (موانع الميراث): زوج وأخ لأم وأخ لأب خنثى: 84',{husband:1,mb:1},'psib',{khuntha:'8/21',husband:'13/28',mb:'13/84'});
{const h=E.solveHaml({wives:1,father:1,mother:1},'A',{type:'child',maxN:1});const g={};h.given.forEach(x=>g[x.key]=x.share.str());
 const ok=g.wives==='1/8'&&g.father==='1/6'&&g.mother==='1/6'&&h.held.str()==='13/24';
 console.log(ok?'PASS':'FAIL','الدسوقي (موانع الميراث): زوجة حامل وأبوان: 3 و4 و4 ويوقف 13 من 24',ok?'':JSON.stringify(g)+h.held.str());}
{const m=E.solveMafqud({husband:1,mother:1,fs:1,father:1},'A','father');const g={};m.rows.forEach(x=>g[x.key]=x.given.str());
 const ok=g.husband==='3/8'&&g.mother==='1/6'&&g.fs==='0'&&m.held.str()==='11/24';
 console.log(ok?'PASS':'FAIL','الزرقاني (ص404): المفقود الأب: للزوج 9/24 وللأم 4/24 ويوقف 11/24',ok?'':JSON.stringify(g)+m.held.str());}
{const r=E.solveKhuntha({pb:1},'A','child',2);const ok=r.khuntha.avg.str()==='11/24'&&r.rows[0].avg.str()==='1/12';
 console.log(ok?'PASS':'FAIL','الزرقاني على خليل (ص409): خنثيان وعاصب: 11/24 و11/24 و2/24');}
// مناسخات محمد مشنان «المواريث» ص246-247 (مثال 1): جامعة2 = 288 (تحقق برمجي، لا يدخل في «التوثيق»)
{const r=E.munasakhaChain({wives:1,mother:1,daughters:1,fs:1},'A',[
 {deadId:'0:daughters',p2:{mother:1,gm_m:1,husband:1,sons:1},mode:'A',links:{mother:'0:wives'}},
 {deadId:'0:fs',p2:{mother:1,husband:1,sons:1},mode:'A',links:{mother:'0:mother'}}]);
 const g=r.rows.map(x=>x.label+':'+x.u).join(',');
 console.log(r.J===288&&g==='الزوجة:60,الأم:58,الزوج:36,الابن:84,الزوج:15,الابن:35'?'PASS':'FAIL','مناسخات ثلاثة أموات (مشنان ص246): 288 والزوجة 60 والأم 10+48 والزوج 36 والابن 84 وزوج 15 وابن 35',g)}
// الإقرار بوارث: أمثلة محمد مشنان ص278-283 وقاعدة ابن القصار (عيون الأدلة، مسألة 35 و36). تحقق برمجي.
{const q=(name,inp,muq,acc,exp)=>{const r=E.iqrar(inp,'A',muq,acc);const g=r.errors.length?r.errors.join('|'):r.J+':'+r.rows.map(x=>x.role+x.key+x.count+'='+x.uj).join(',');
 console.log(g===exp?'PASS':'FAIL','إقرار بوارث: '+name,g===exp?'':g+' vs '+exp)};
 q('مشنان ص278: زوجة وأخوان وأختان، تقرّ الأختان بأخ',{wives:1,fb:2,fs:2},{fs:2},{fb:1},'32:nonewives1=8,nonefb2=8,accfb1=2,muqfs2=3');
 q('مشنان ص279: زوج وأخ وأختان، تقرّ الأختان بأخت',{husband:1,fb:1,fs:2},{fs:2},{fs:1},'40:nonehusband1=20,nonefb1=10,muqfs2=4,accfs1=2');
 q('مشنان ص281: زوجة وأخ وأخت، تقرّ الأخت بأخ وأخت',{wives:1,fb:1,fs:1},{fs:1},{fb:1,fs:1},'24:nonewives1=6,nonefb1=12,accfb1=2,muqfs1=3,accfs1=1');
 q('مشنان ص283: أم وأخت لأب وعم شقيق، تقرّ الأخت لأب بأخت شقيقة وأخت لأم',{mother:1,ps:1,ufb:1},{ps:1},{fs:1,ms:1},'12:nonemother1=4,accfs1=3,muqps1=2,accms1=1,noneufb1=2');
 q('ابن القصار (مسألة 35): ابنان يقرّ أحدهما بثالث فيعطيه ثلث ما في يده',{sons:2},{sons:1},{sons:1},'6:nonesons1=3,muqsons1=2,accsons1=1');
 q('ابن القصار (مسألة 36): ابن وحيد يقرّ بأخ فيعطيه نصف ما في يده',{sons:1},{sons:1},{sons:1},'2:muqsons1=1,accsons1=1');}
// الصلح والتخارج وبيع التركة على طريقة الجداول: أمثلة مشنان ص255-266
{const f=(n,d=1)=>({n,d});const q=(name,inp,sp,exp)=>{const r=E.sulh(inp,'A',sp);const g=r.errors.length?r.errors.join('|'):r.J+':'+r.groups.map(x=>x.role+x.key+x.count+'='+(r.kind==='part'?x.u2:x.uj)).join(',');
 console.log(g===exp?'PASS':'FAIL','صلح: '+name,g===exp?'':g+' vs '+exp)};
 q('ص255 بعدد الرؤوس',{husband:1,sons:1,daughters:1},{kind:'release',key:'husband',dist:'heads'},'8:exithusband1=0,remsons1=5,remdaughters1=3');
 q('ص256 بنسب مختلفة',{husband:1,sons:1,daughters:1},{kind:'release',key:'husband',dist:'ratio',ratio:{sons:1,daughters:2}},'12:exithusband1=0,remsons1=7,remdaughters1=5');
 q('ص258 ببعض السهام (النصف)',{sons:2,daughters:2},{kind:'release',key:'sons',k:1,g:f(1,2)},'24:exitsons1=4,remsons1=10,remdaughters2=5');
 q('ص259 ببعض السهام (الثلثان)',{sons:2,daughters:2},{kind:'release',key:'sons',k:1,g:f(2,3)},'18:exitsons1=2,remsons1=8,remdaughters2=4');
 q('ص264 بيع الأم نصيبها للأبناء',{husband:1,mother:1,sons:3,daughters:1},{kind:'release',key:'mother',to:['sons','daughters']},'84:exitmother1=0,otherhusband1=21,remsons3=18,remdaughters1=9');
 q('ص266 بيع نصف لأجنبي',{husband:1,mother:1,sons:3,daughters:1},{kind:'release',key:'mother',to:['sons','daughters'],q:f(1,2)},'84:exitmother1=0,otherhusband1=21,remsons3=16,remdaughters1=8,outoutsider1=7');
 q('ص261 جزء من التركة 1/4',{sons:2,daughters:1},{kind:'part',key:'sons',k:1,a:f(1,4)},'4:exitsons1=1,remsons1=2,remdaughters1=1');
 q('ص261 جزء من التركة 1/6',{sons:2,daughters:1},{kind:'part',key:'sons',k:1,a:f(1,6)},'18:exitsons1=3,remsons1=10,remdaughters1=5');
 q('ص262 الزوج 1/5',{husband:1,sons:1,daughters:2},{kind:'part',key:'husband',k:1,a:f(1,5)},'5:exithusband1=1,remsons1=2,remdaughters2=1');
 q('ص263 الزوج 3/5 والابن 1/4',{husband:1,sons:1,daughters:1},{kind:'part',key:'husband',k:1,a:f(3,5),fixed:[{key:'sons',count:1,frac:f(1,4)}]},'20:exithusband1=12,fixsons1=5,remdaughters1=3');}
// الحجب: أمثلة مشنان ص58-65 (الأنصبة وقائمة المحجوبين)
{const q=(name,inp,exp,blk)=>{const r=E.solve(inp,'C');const g=r.base+':'+r.heirs.map(h=>h.key+'='+h.share.str()).join(',');const b=(r.blocked||[]).map(x=>x.key).sort().join(',');
 const ok=g===exp&&(blk===undefined||b===blk);console.log(ok?'PASS':'FAIL','حجب: '+name,ok?'':g+' | '+b+' vs '+exp+' | '+blk)};
 q('ص61 أب وأم وابن وجد وجدة وابن ابن وبنت ابن',{father:1,mother:1,sons:1,gf:1,gm_m:1,gsons:1,gdaughters:1},'6:father=1/6,mother=1/6,sons=2/3','gdaughters,gf,gm_m,gsons');
 q('ص62 أم وأب وإخوة',{mother:1,father:1,fb:1,pb:1,mb:1},'6:father=5/6,mother=1/6','fb,mb,pb');
 q('ص62 بنتان وأخت لأب وأخت لأم وابن أخ وعم وابن عم',{daughters:2,ps:1,ms:1,nfb:1,ufb:1,cfb:1},'3:daughters=2/3,ps=1/3','cfb,ms,nfb,ufb');
 q('ص62 زوجة و4 بنات و3 بنات ابن و5 أخوات',{wives:1,daughters:4,gdaughters:3,fs:5,ps:1,ms:1},'24:wives=1/8,daughters=2/3,fs=5/24','gdaughters,ms,ps');
 q('ص63 زوجة وبنت وأم أم وأخ شقيق',{wives:1,daughters:1,gm_m:1,fb:1},'24:wives=1/8,gm_m=1/6,daughters=1/2,fb=5/24');
 q('ص64 القريب المبارك',{wives:1,daughters:2,gdaughters:3,gsons:1,fb:1},'24:wives=1/8,daughters=2/3,gsons=1/12,gdaughters=1/8','fb');
 q('ص65 زوجة وأختان وأخت لأب وابن أخ لأب',{wives:1,fs:2,ps:1,npb:1},'12:wives=1/4,fs=2/3,npb=1/12','ps');
 q('ص58 حجب النقصان: أم وأخت شقيقة وأخت لأب وعم',{mother:1,fs:1,ps:1,ufb:1},'6:mother=1/6,fs=1/2,ps=1/6,ufb=1/6');}
// الإقرار: تعدد المقرّين والمقرّ بهم (مشنان ص284-287)
{const q=(name,inp,g,exp)=>{const r=E.iqrarG(inp,'A',g);const s=r.errors.length?r.errors.join('|'):r.J+':'+r.rows.map(x=>x.role+x.key+x.count+'='+x.uj).join(',');
 console.log(s===exp?'PASS':'FAIL','إقرار متعدد: '+name,s===exp?'':s+' vs '+exp)};
 q('ص285 ابن وبنت: الابن يقر بأب والبنت تقر بابن',{sons:1,daughters:1},[{muq:{sons:1},acc:{father:1}},{muq:{daughters:1},acc:{sons:1}}],'90:muqsons1=50,muqdaughters1=18,accfather1=10,accsons1=12');
 q('ص287 زوجة وأخ وأخت: الأخ يقر بأخ والأخت بأخ لأم',{wives:1,fb:1,fs:1},[{muq:{fb:1},acc:{fb:1}},{muq:{fs:1},acc:{mb:1}}],'180:nonewives1=45,muqfb1=54,muqfs1=35,accfb1=36,accmb1=10');
 q('التاج والإكليل (ابن شاس): أم وأخ، تقرّ الأم بأخ: للمُقَرّ له السدس',{mother:1,fb:1},[{muq:{mother:1},acc:{fb:1}}],'12:muqmother1=2,nonefb1=8,accfb1=2');}
