(function(){
const E=window.MawarithEngine;
const MODES=[
 {id:'A',t:'أصل المذهب المالكي',d:'لا ردّ على أصحاب الفروض، والفاضل لبيت المال.'},
 {id:'B',t:'المفتى به عند المتأخرين',d:'ردّ الفاضل على أصحاب الفروض غير الزوجين.'},
 {id:'C',t:'قانون الأسرة الجزائري',d:'الردّ (المادة 167) بلا ولاء، ويُفعَّل معه التنزيل وذوو الأرحام.'}];
const GROUPS=[
 ['الزوجان',[['husband','الزوج',1],['wives','الزوجات',4]]],
 ['الأصول',[['father','الأب',1],['mother','الأم',1],['gf','الجد (أبو الأب)',1],['gm_m','أم الأم',1],['gm_p','أم الأب',1],['gm_mm','أم أم الأم',1],['gm_pm','أم أم الأب',1]]],
 ['الفروع',[['sons','الأبناء',30],['daughters','البنات',30],['gsons','أبناء الابن',30],['gdaughters','بنات الابن',30]]],
 ['الإخوة والأخوات',[['fb','الإخوة الأشقاء',30],['fs','الأخوات الشقيقات',30],['pb','الإخوة لأب',30],['ps','الأخوات لأب',30],['mb','الإخوة لأم',30],['ms','الأخوات لأم',30]]],
 ['العصبات الأبعد',[['nfb','أبناء الأخ الشقيق',30],['npb','أبناء الأخ لأب',30],['ufb','الأعمام الأشقاء',30],['upb','الأعمام لأب',30],['cfb','أبناء العم الشقيق',30],['cpb','أبناء العم لأب',30],['mawla','المعتِق (الولاء)',1]]]];
let mode='A',gender='m',last=null,shareH='';
const val={};E.KEYS.forEach(k=>val[k]=0);
const $=s=>document.querySelector(s);
const TABS=['calc','learn','arham','takh','spec','find','rules','ex','refs','verify'];

function tab(t){document.querySelectorAll('.tab').forEach(e=>e.classList.toggle('on',e.id===t));document.querySelectorAll('#nav button[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===t));moreBtn.classList.toggle('on',['rules','ex','refs','spec','find','verify'].includes(t));if(t==='verify')try{drawVerify()}catch(e){console.error(e)}const ab=$('#actbar');if(ab)ab.hidden=(t!=='calc');if(window.__inited)try{history.replaceState(null,'','#'+(t==='calc'&&shareH?shareH:t))}catch(e){}
  if(t==='takh')drawTakh();if(t==='spec')drawSpec();if(t==='find')runFind();if(t==='learn'&&curL<0&&!chal)renderLessonList();}
const sheet=$('#moreSheet'),moreBtn=$('#moreBtn');
const closeSheet=()=>{sheet.hidden=true;moreBtn.setAttribute('aria-expanded','false')};
$('#nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='moreBtn'){sheet.hidden=!sheet.hidden;moreBtn.setAttribute('aria-expanded',String(!sheet.hidden));return}
  closeSheet();tab(b.dataset.t);window.scrollTo({top:0,behavior:'smooth'})};
sheet.onclick=e=>{const b=e.target.closest('button');if(!b)return;closeSheet();tab(b.dataset.t);window.scrollTo({top:0,behavior:'smooth'})};
document.addEventListener('click',e=>{if(!sheet.hidden&&!e.target.closest('#moreSheet,#moreBtn'))closeSheet()});
function stackify(c){c.querySelectorAll('table').forEach(tb=>{
  const rows=[...tb.querySelectorAll('tr')];if(!rows.length)return;
  const h=rows[0];const ths=[...h.children];
  if(ths.length<3||!ths.every(x=>x.tagName==='TH'))return;
  tb.classList.add('stack');h.classList.add('hd');
  const labels=ths.map(x=>x.innerHTML.replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim());
  rows.slice(1).forEach(r=>[...r.children].forEach((td,i)=>{if(td.tagName==='TD'&&labels[i]){td.setAttribute('data-label',labels[i]);if(td.textContent.trim().length>26)td.classList.add('lg')}}));
})}
['#out','#arOut','#tkOut','#spOut','#lessonView'].forEach(s=>{const el=$(s);if(!el)return;new MutationObserver(()=>stackify(el)).observe(el,{childList:true});stackify(el)});

function drawModes(){$('#modes').innerHTML=MODES.map(m=>`<button class="mode ${m.id===mode?'on':''}" data-m="${m.id}"><b>${m.t}</b><span>${m.d}</span></button>`).join('')}
$('#modes').onclick=e=>{const b=e.target.closest('.mode');if(!b)return;mode=b.dataset.m;if(mode==='C')val.mawla=0;drawModes();drawHeirs()};
$('#gender').onclick=e=>{const b=e.target.closest('button');if(!b)return;gender=b.dataset.g;setGender();drawHeirs()};
function setGender(){document.querySelectorAll('#gender button').forEach(b=>b.classList.toggle('on',b.dataset.g===gender));if(gender==='m')val.husband=0;else val.wives=0}

const openG=[true,true,true,false,false];
function visibleItems(items){return items.filter(([k])=>!(k==='husband'&&gender==='m')&&!(k==='wives'&&gender==='f')&&!(k==='mawla'&&mode==='C'))}
function updateBar(){
  const sel=[];let n=0;
  GROUPS.forEach(([t,items])=>visibleItems(items).forEach(([k,l])=>{if(val[k]>0){n+=val[k];sel.push(val[k]>1?`${l} (${val[k]})`:l)}}));
  const c=$('#abCount'),l=$('#abList');if(!c)return;
  c.textContent=n?`${sel.length} فئات من الورثة محددة`:'لم تحدد ورثة بعد';
  l.textContent=n?sel.join('، '):'اختر الورثة من القوائم أعلاه';
  $('#abGo').disabled=!n;
}
function drawHeirs(){
  let html='';
  GROUPS.forEach(([title,items],gi)=>{
    const its=visibleItems(items);const cnt=its.reduce((s,[k])=>s+val[k],0);
    const body=its.map(([k,l,mx])=>`<div class="hv tile ${val[k]?'has':''}"><label>${l}</label><div class="step"><button data-k="${k}" data-d="-1" aria-label="إنقاص ${l}">−</button><output>${val[k]}</output><button data-k="${k}" data-d="1" data-mx="${mx}" aria-label="زيادة ${l}">+</button></div></div>`).join('');
    html+=`<details class="grp2" data-g="${gi}"${openG[gi]||cnt?' open':''}><summary><span>${title}</span>${cnt?`<span class="badge">${cnt}</span>`:''}</summary><div class="grid2">${body}</div></details>`;
  });
  $('#heirs').innerHTML=html;updateBar();
}
$('#heirs').addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&d.dataset.g!==undefined)openG[+d.dataset.g]=d.open},true);
$('#heirs').onclick=e=>{const b=e.target.closest('button[data-k]');if(!b)return;const k=b.dataset.k,d=+b.dataset.d;
  const cap=+(document.querySelector(`button[data-k="${k}"][data-mx]`).dataset.mx);
  val[k]=Math.max(0,Math.min(cap,val[k]+d));drawHeirs()};

const fmtMoney=x=>{try{return x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}catch(e){return x.toFixed(2)}};
const pct=f=>(f.num()*100).toFixed(2).replace(/\.?0+$/,'')+'%';
const COLORS=['#1f5a43','#b5832a','#3d7cae','#a64b3c','#6e5aa8','#4a9a8a','#c1773b','#7a8b3a','#8a5a7a','#556b8d','#9b7b3a','#3c6f6f'];
const money=(f,net)=>net==null?null:fmtMoney(Number(f.n)*net/Number(f.d));
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const F=f=>f.d===1n?String(f.n):`<span class="fr"><b>${f.n}</b><b>${f.d}</b></span>`;
const unitsOf=(f,base)=>Number(f.mul(base).n/f.mul(base).d);

// ---------- أدلة مختصرة ----------
function dalil(key,kind){
  const a=[];
  if(['husband','wives'].includes(key))a.push('الزوجية: ﴿وَلَكُمْ نِصْفُ مَا تَرَكَ أَزْوَاجُكُمْ…﴾ و﴿وَلَهُنَّ الرُّبُعُ…﴾ (النساء: 12)');
  if(['sons','daughters'].includes(key))a.push('﴿يُوصِيكُمُ اللَّهُ فِي أَوْلَادِكُمْ لِلذَّكَرِ مِثْلُ حَظِّ الْأُنثَيَيْنِ…﴾ (النساء: 11)');
  if(['father','mother'].includes(key))a.push('﴿وَلِأَبَوَيْهِ لِكُلِّ وَاحِدٍ مِّنْهُمَا السُّدُسُ…﴾ (النساء: 11)');
  if(['mb','ms'].includes(key))a.push('﴿وَإِن كَانَ رَجُلٌ يُورَثُ كَلَالَةً… فَلِكُلِّ وَاحِدٍ مِّنْهُمَا السُّدُسُ…﴾ (النساء: 12)');
  if(['fb','fs','pb','ps'].includes(key))a.push('﴿يَسْتَفْتُونَكَ قُلِ اللَّهُ يُفْتِيكُمْ فِي الْكَلَالَةِ…﴾ (النساء: 176)');
  if(['gm_m','gm_p','gm_mm','gm_pm'].includes(key))a.push('السنّة: أن النبي ﷺ أعطى الجدة السدس');
  if(key==='gf')a.push('الجدّ كالأب في الإرث بالإجماع، واختُلف في حجبه الإخوة فأخذ المالكية بقول زيد بن ثابت');
  if(['gsons','gdaughters'].includes(key))a.push('أبناء الابن وبناته كالأبناء والبنات عند عدمهم (الفرع الوارث)');
  if(kind&&kind.includes('تعصيب'))a.push('التعصيب: «أَلْحِقُوا الفَرَائِضَ بِأَهْلِهَا، فَمَا بَقِيَ فَهُوَ لِأَوْلَى رَجُلٍ ذَكَرٍ» (متفق عليه)');
  return a;
}

// ---------- الشرح التعليمي ----------
function explain(r,ctx){
  let o=`<h3>شرح النتيجة خطوة خطوة</h3><div class="edu">`;
  const present=r.heirs.map(h=>h.count>1?`${h.label} (${h.count})`:h.label);
  o+=`<h4>١. من الذي يرث ومن الذي لا يرث؟</h4><p>الورثة الذين لهم نصيب في هذه المسألة: ${present.join('، ')}. `;
  if(r.blocked.length)o+=`وأما ${r.blocked.map(b=>b.label).join('، ')} فلا شيء لهم. والسبب أن القريب الأقرب أو الأقوى يحجب من هو أبعد منه، ويُسمّى هذا الحجب.</p><ul class="blocked">${r.blocked.map(b=>`<li><b>${b.label}</b>: ${b.reason}.</li>`).join('')}</ul>`;
  else o+=`ولم يُحجب أحد ممن أدخلتهم.</p>`;
  const fur=r.heirs.filter(h=>h.kind==='فرض'),asb=r.heirs.filter(h=>h.kind!=='فرض');
  o+=`<h4>٢. ما نوع كل نصيب؟</h4><p>الميراث نوعان: <b>فرض</b> وهو نصيب مقدَّر بنص (النصف والربع والثمن والثلثان والثلث والسدس)، و<b>تعصيب</b> وهو أخذ ما بقي بعد أصحاب الفروض أو أخذ المال كله عند الانفراد. `;
  o+=(fur.length?`في مسألتك أصحاب الفروض: ${fur.map(h=>h.label).join('، ')}. `:'لا يوجد أصحاب فروض صرفاً. ')+(asb.length?`وأصحاب التعصيب أو من جمعوا الفرض والتعصيب: ${asb.map(h=>h.label).join('، ')}.`:'ولا عاصب في المسألة.')+`</p>`;
  o+=`<h4>٣. لماذا أخذ كل وارث هذا النصيب؟</h4><ol class="steps">`;
  r.heirs.forEach(h=>{
    const d=dalil(h.key,h.kind);
    o+=`<li><b>${h.label}</b> ${h.count>1?`(${h.count} أشخاص): الجميع معاً <span class="frac">${h.share.str()}</span> ونصيب الفرد <span class="frac">${h.per.str()}</span>`:`: <span class="frac">${h.share.str()}</span>`}. ${esc(h.why)}.${d.length?`<div class="small">الأصل: ${d.join('؛ ')}.</div>`:''}</li>`;
  });
  o+=`</ol>`;
  o+=`<h4>٤. أصل المسألة وتصحيحها</h4><p>أصل المسألة هو أصغر عدد تنقسم عليه كل الأنصبة قسمة صحيحة، ويُسمّى المضاعف المشترك الأصغر لمقامات الأنصبة. هنا أصل المسألة <b>${r.base}</b>. فكل وارث يأخذ من هذه السهام: <i>نصيبه × ${r.base}</i>:</p><ul>`;
  r.heirs.forEach(h=>{o+=`<li>${h.label}: ${h.share.str()} × ${r.base} = <b>${h.units}</b> سهماً${h.count>1?` (لكل فرد ${h.unitsPer.str()})`:''}</li>`});
  if(!r.bayt.isZero())o+=`<li>الباقي غير الموزَّع: ${r.bayt.str()} × ${r.base} = <b>${unitsOf(r.bayt,r.base)}</b> سهماً</li>`;
  o+=`</ul><p>مجموع السهام = ${r.heirs.reduce((s,h)=>s+h.units,0)+unitsOf(r.bayt,r.base)} وهو يساوي أصل المسألة (${r.base})، فالقسمة سليمة.</p>`;
  if(r.awl)o+=`<p><b>العول:</b> كانت الفروض تحتاج إلى ${r.awl.from} سهماً لكن المسألة لا تحتمل إلا ما فيها من مال، فجُعل أصل المسألة ${r.awl.to} ودخل النقص على الجميع بنسبة سهامهم. فالزوج مثلاً لا ينال نصفه كاملاً من التركة بل ما يناسب سهمه من ${r.awl.to}.</p>`;
  o+=`<h4>٥. التحقق</h4><p>مجموع الأنصبة ${r.check.str()} (أي الواحد الصحيح) فلا زيادة ولا نقص.</p>`;
  if(ctx&&ctx.net!=null)o+=`<h4>٦. من النصيب إلى المبلغ</h4><p>مبلغ كل وارث = نصيبه من التركة × المبلغ الموروث (${fmtMoney(ctx.net)}). مثال: ${r.heirs[0].label}: ${r.heirs[0].share.str()} × ${fmtMoney(ctx.net)} = ${money(r.heirs[0].share,ctx.net)}.</p>`;
  return o+`</div>`;
}


// ---------- طريقة الجدول: أصل المسألة والسهام والعول والردّ والتصحيح ----------
const AD2=['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
const ar2=n=>String(n).replace(/\d/g,d=>AD2[d]);
function gfCard(r){
  const t=r.gfTable;if(!t)return '';
  const pc=f=>(Number((f.n*20000n+f.d)/(2n*f.d))/100).toLocaleString('en-US',{maximumFractionDigits:2})+'%';
  const rows=[
   {k:'المقاسمة',n:'المقاسمة (كأنه أخ)',h:`الباقي × 2 ÷ (2 + ${t.units}) = ${t.R.str()} × 2 ÷ ${2+t.units}`,v:t.A},
   {k:'ثلث الباقي',n:t.hasFard?'ثلث الباقي بعد الفروض':'ثلث جميع المال',h:t.hasFard?`${t.R.str()} ÷ 3`:'1 ÷ 3',v:t.B}
  ];
  if(t.hasFard)rows.push({k:'سدس جميع المال',n:'سدس جميع المال',h:'1 ÷ 6',v:t.C});
  let o=`<div class="card"><h2>جدول الأحظّ للجد (مذهب زيد)</h2><p class="small" style="margin:0 0 6px">يُحسب للجد كل احتمال، ويُعطى <b>الأكبر</b> منها. ${t.hasFard?`الفروض ${t.F.str()} من التركة، فالباقي ${t.R.str()}.`:'لا صاحب فرض في المسألة، فالتركة كلها (1) تُقسم، ولا يدخل سدس المال في المقارنة لأن الثلث أكبر منه.'} ورؤوس الإخوة (الذكر 2 والأنثى 1) = ${t.units}، ويُحسب الجد معهم برأسين.</p>`;
  o+=`<div class="tbl"><table><tr><th>الاحتمال</th><th>الحساب</th><th>قيمته</th><th>النسبة</th><th>الأحظّ</th></tr>`;
  rows.forEach(x=>{const win=x.k===t.how||(t.tie&&x.k==='ثلث الباقي'&&t.how==='المقاسمة');o+=`<tr${win?' style="background:#e6f4ea;font-weight:700"':''}><td class="who">${x.n}</td><td><span dir="ltr">${x.h}</span></td><td class="num">${x.v.str()}</td><td class="num">${pc(x.v)}</td><td>${win?'✓ الأحظّ':''}</td></tr>`});
  o+=`</table></div><p style="margin:8px 0 0"><b>الجد يأخذ:</b> ${t.share.str()} من التركة (${t.how}).${t.tie?' وقد تساوت المقاسمة وثلث الباقي، فلا فرق بينهما.':''} ثم يُقسم الباقي بين الإخوة.</p></div>`;
  return o;
}
function tashStages(T){
  if(!T||!T.blocks.some(b=>b.heads>1))return '';
  const part=T.part,fix=part>1,ck=T.checks;
  const bg={r:'background:#fdecea',y:'background:#fff6dc',g:'background:#e6f4ea'};
  let o=`<h3 style="margin:14px 0 6px">جدول التصحيح المفصّل: من المسألة الأصلية إلى القسمة النهائية</h3>`;
  o+=`<div class="tbl"><table><tr><th colspan="3">١) المسألة الأصلية${T.awl?` (بعد العول)`:T.radd?` (بعد الردّ)`:''}: من ${T.base1}</th><th colspan="2">٢) الانكسار</th><th>٣) التصحيح</th><th colspan="2">٤) القسمة النهائية</th></tr>`;
  o+=`<tr><th>الوارث</th><th>رؤوسه</th><th>سهام الفريق</th><th>سهامه ÷ رؤوسه</th><th>هل تنقسم؟</th><th>سهامه × جزء السهم (${part})</th><th>سهام الفريق ÷ رؤوسه</th><th>سهم الفرد</th></tr>`;
  T.blocks.forEach((b,bi)=>{
    const c=ck[bi],n=b.members.length,rs=n>1?` rowspan="${n}"`:'';
    const broken=!c.ok;
    let s2;
    if(b.heads<=1)s2=`رأس واحد: لا انكسار`;
    else if(c.ok)s2=`تنقسم بلا كسر ✓ (${b.u1/b.heads})`;
    else s2=`<b>لا تنقسم: انكسار ✗</b><br><span class="small">بين ${c.u} و ${c.heads}: ${c.relation}${c.relation==='توافق'?` (القاسم ${c.g}) فنأخذ وفق الرؤوس <span dir="ltr">${c.heads} ÷ ${c.g} = ${c.factor}</span>`:` فنأخذ الرؤوس كلها ${c.factor}`}</span>`;
    const per=b.u2/b.heads;
    b.members.forEach((m,i)=>{
      o+=`<tr><td class="who">${m.label}${m.count>1?' ('+m.count+')':''}</td><td class="num">${m.count*m.w}</td>`;
      if(!i)o+=`<td class="num"${rs}>${b.u1}</td><td class="num"${rs}><span dir="ltr">${b.u1} ÷ ${b.heads}</span></td><td${rs} style="${broken?bg.r:''}">${s2}</td><td class="num"${rs} style="${fix?bg.y:''}"><span dir="ltr">${b.u1} × ${part} = <b>${b.u2}</b></span></td><td class="num"${rs}><span dir="ltr">${b.u2} ÷ ${b.heads} = ${per}</span></td>`;
      o+=`<td class="num" style="${bg.g}"><b>${m.perU}</b>${m.w>1?`<br><span class="small" dir="ltr">(${per} × ${m.w})</span>`:''}</td></tr>`;
    });
  });
  if(T.restU>0)o+=`<tr><td class="who">${T.restLabel||'الباقي'}</td><td></td><td class="num">${T.restU/part}</td><td></td><td></td><td class="num"><span dir="ltr">${T.restU/part} × ${part} = <b>${T.restU}</b></span></td><td></td><td></td></tr>`;
  o+=`<tr><th colspan="2">المجموع</th><th class="num">${T.base1}</th><th></th><th></th><th class="num"><span dir="ltr">${T.base1} × ${part} = ${T.base2}</span></th><th class="num">${T.base2}</th><th></th></tr></table></div>`;
  const bad=T.blocks.map((b,i)=>({b,c:ck[i]})).filter(x=>!x.c.ok);
  o+=`<ol class="small" style="margin:8px 0 0"><li><b>المسألة الأصلية:</b> أصلها ${T.asl}${T.base1!==T.asl?` وصارت ${T.base1} بعد ${T.awl?'العول':'الردّ'}`:''}، وسهام كل فريق مكتوبة في أول الجدول.</li>`;
  if(bad.length){
    o+=`<li><b>الانكسار:</b> ${bad.map(x=>`${x.b.members.map(m=>m.label).join(' و')}: سهامهم ${x.c.u} لا تنقسم على ${x.c.heads} رؤوس`).join('، ')}.${T.blocks.some((b,i)=>ck[i].ok&&b.heads>1)?' وبقية الفرق تنقسم سهامها.':''}</li>`;
    o+=`<li><b>التصحيح:</b> ${bad.length>1?`الأعداد المأخوذة ${bad.map(x=>x.c.factor).join(' و')}: ${T.cfSteps.join(' ')} `:''}فجزء السهم = <b>${part}</b>، فنضرب المسألة (${T.base1}) وسهام كل فريق فيه، فتصحّ من <b>${T.base2}</b>.</li>`;
  }else o+=`<li><b>الانكسار:</b> لا انكسار، فكل فريق تنقسم سهامه على رؤوسه، وجزء السهم 1.</li>`;
  o+=`<li><b>القسمة النهائية:</b> نقسم سهام كل فريق بعد التصحيح على رؤوسه فيخرج سهم الرأس، والذكر في الفريق المختلط برأسين. ونصيب الوارث من التركة = سهمه ÷ ${T.base2}.</li></ol>`;
  return o;
}
// جدول الكتب الحديثة (كما في كتاب المواريث لمحند مشنان): الورثة صفوف، والفرض، ثم أعمدة المسائل (م1 وردية وجامعة وم2)
// وفوق كل عمود أصله، وفوق م2 جزء السهم. ع = عصبة، بـا = الباقي.
function bookTable(T,blk){
  const stk=t=>t.replace(/(\d+)\/(\d+)/g,'<span class="fr"><b>$1</b><b>$2</b></span>');
  const BD='border:1.5px solid #222;padding:5px 9px;text-align:center;min-width:46px;vertical-align:middle';
  const NB='border:none;padding:2px';
  const rest=T.restU>0,fix=T.part>1,pp=T.blocks.some(b=>b.count>1);
  const restL=T.restLabel||(mode==='A'?'بيت المال':'الباقي');
  const lbl=b=>b.members.map(m=>m.label+(m.count>1?' ('+m.count+')':'')).join(' + ');
  const fardOf=b=>{const t=String(b.fard||'');const f=(t.match(/\d+\/\d+/)||[])[0];
    if(/^الباقي تعصيباً/.test(t))return 'ع';
    if(f&&/تعصيباً/.test(t))return stk(f)+' + ع';
    if(f&&/فرضاً$/.test(t))return stk(f);
    return f?stk(f):esc(t);};
  const nB=T.blocks.length,R=T.radd||{};
  // أعمدة القيم: {t: عنوان أسفل، top: الخانة العليا (قد تكون سلسلتين)، mult: خانة الضارب، cell:(i)=>html|{html,rs}|null}
  const cols=[];
  const u0=i=>T.blocks[i].u0;
  cols.push({t:'م1',top:T.awl?[T.asl,T.base1]:[T.asl],cell:i=>`<b>${u0(i)}</b>`,rest:`<b>${T.restU/T.part}</b>`});
  if(T.kind==='ردية'&&R.spouseOnly){
    cols.push({t:'ردية',top:[1],cell:i=>'<b>1</b>',rest:'-'});
  }else if(T.kind==='ردية'&&R.spouse===false){
    cols.push({t:'ردية',top:[T.base1],cell:i=>`<b>${T.blocks[i].u1}</b>`,rest:'-'});
  }else if(T.kind==='ردية'&&R.spouse){
    const fl=new Set(R.fixed.map(f=>f.label)),isF=T.blocks.map(b=>fl.has(b.members.map(m=>m.label).join(' و')));
    const fu={};R.fixed.forEach(f=>fu[f.label]=f.u);
    let k=0;const ru=T.blocks.map((b,i)=>isF[i]?null:R.units[k++]);
    const rIdx=isF.map((f,i)=>f?-1:i).filter(i=>i>=0),contig=rIdx.every((x,y)=>y===0||x===rIdx[y-1]+1);
    cols.push({t:'زوجية',top:[R.base1],cell:i=>{
      if(isF[i])return `<b>${fu[T.blocks[i].members.map(m=>m.label).join(' و')]}</b>`;
      if(!contig)return `<b>بـا (${R.rr})</b>`;
      return i===rIdx[0]?{html:`<b>${R.rr}</b>`,rs:rIdx.length}:null;},rest:'-'});
    cols.push({t:'ردية',top:[R.T2],cell:i=>isF[i]?'<span class="small">-</span>':`<b>${ru[i]}</b>`,rest:'-'});
    cols.push({t:'جامعة',top:[T.base1],cell:i=>`<b>${T.blocks[i].u1}</b>`,rest:'-'});
  }
  if(fix)cols.push({t:'م2',top:[T.base2],mult:T.part,cell:i=>`<b>${T.blocks[i].u2}</b>`,rest:`<b>${T.restU}</b>`});
  let o=`<div class="tbl"><table dir="rtl" style="border-collapse:collapse;margin:auto;width:auto"><tr><td style="${NB}"></td><td style="${NB}"></td>${cols.map(c=>c.mult!=null?`<td style="${BD}"><b>${c.mult}</b></td>`:`<td style="${NB}"></td>`).join('')}${pp?`<td style="${NB}"></td>`:''}</tr>`;
  o+=`<tr><td style="${NB}"></td><td style="${NB}"></td>${cols.map(c=>`<td style="${NB}"><div style="display:flex;gap:0;justify-content:center">${c.top.map(x=>`<span style="${BD};min-width:40px"><b>${x}</b></span>`).join('')}</div></td>`).join('')}${pp?`<td style="${NB}"></td>`:''}</tr>`;
  const spans=cols.map(()=>0);
  const rowsN=nB+(rest?1:0);
  for(let i=0;i<rowsN;i++){
    const isRest=i>=nB,b=T.blocks[i];
    o+=`<tr><td style="${BD};text-align:right;font-weight:700;white-space:nowrap">${isRest?restL:lbl(b)}</td><td style="${BD}">${isRest?'ع':fardOf(b)}</td>`;
    cols.forEach((c,ci)=>{
      if(isRest){o+=`<td style="${BD}">${c.rest}</td>`;return;}
      if(spans[ci]>0){spans[ci]--;return;}
      const v=c.cell(i);
      if(v===null)return;
      if(typeof v==='object'){spans[ci]=v.rs-1;o+=`<td style="${BD}" rowspan="${v.rs}">${v.html}</td>`;}
      else o+=`<td style="${BD}">${v}</td>`;
    });
    if(pp)o+=isRest?`<td style="${BD}">-</td>`:`<td style="${BD};font-size:.85em">${b.members.map(m=>(b.members.length>1?m.label+': ':'')+m.perU).join('<br>')}</td>`;
    o+='</tr>';
  }
  (blk||[]).forEach(x=>{o+=`<tr><td style="${BD};text-align:right;white-space:nowrap;color:#666">${x.label||nmK(x.key,x.count||1)}${(x.count||1)>1?' ('+x.count+')':''}</td><td style="${BD}"><b>ح</b></td>${cols.map(()=>`<td style="${BD};color:#666">0</td>`).join('')}${pp?`<td style="${BD}">-</td>`:''}</tr>`});
  o+=`<tr><td style="${NB}"></td><td style="${NB}"></td>${cols.map(c=>`<td style="${BD};background:#f4f1e8;font-weight:700">${c.t}</td>`).join('')}${pp?`<td style="${BD};background:#f4f1e8;font-weight:700">سهم الفرد</td>`:''}</tr></table></div>`;
  return o;
}
function ladderCard(T,blk){
  blk=(blk||[]).filter(x=>x&&x.key);
  const why=blk.length?`<p class="small" style="margin:6px 0 0"><b>سبب الحجب (ح):</b> ${blk.map(x=>`${esc(x.label||nmK(x.key,1))}: ${esc(x.reason||'')}`).join('؛ ')}.</p>`:'';
  return `<div class="card"><h2>الجدول على طريقة الكتب الحديثة</h2><p class="small" style="margin:0 0 6px">فوق كل عمود أصل المسألة التي يمثلها (وفوق م2 جزء السهم). الرمز ع للعصبة، وح للمحجوب، وبـا للباقي بعد الفروض.</p>${bookTable(T,blk)}${why}</div>`;
}
function tableCard(r,tza){
  let T;try{T=E.buildTable(r)}catch(e){T=null}
  if(!T||!T.consistent)return '';
  const mid=!!(T.awl||T.radd), fix=T.part>1, rest=T.restU>0, pp=T.blocks.some(b=>b.count>1);
  const restL=T.restLabel||(mode==='A'?'بيت المال':'الباقي');
  const kindTxt={'عادلة':'عادلة: السهام = الأصل','عائلة':'عائلة (عالت من '+T.asl+' إلى '+T.base1+')','ردية':'ردّية'+(T.radd&&T.radd.spouseOnly?' (على أحد الزوجين)':''),'ناقصة':'ناقصة: بقي للباقي بلا ردّ'}[T.kind];
  let o=`<div class="card"><h2>شرح الحل</h2><p class="small" style="margin:0 0 6px">أصل المسألة، ثم العول أو الردّ إن وُجد، ثم التصحيح، وكل ذلك قبل الحساب الكسري والمبالغ. والجدول أعلاه هو جدول الحل.</p>`;
  o+=`<div><span class="chip g">أصل المسألة: ${T.asl}</span><span class="chip">${kindTxt}</span>${fix?`<span class="chip">تصحّ من ${T.base2} (جزء السهم ${T.part})</span>`:`<span class="chip">تصحّ من ${T.base2}</span>`}</div>`;
  if(tza)o+=`<p class="small">ملاحظة: الجدول يقسم ما يبقى من التركة بعد التنزيل على الورثة الموجودين.</p>`;
  o+=tashStages(T);
  o+=`<details class="edu-d" open style="margin-top:12px"><summary>خطوات الحل بالتفصيل</summary><div class="edu">${T.steps.map((st,i)=>`<h4>${ar2(i+1)}. ${esc(st.title)}</h4>${st.ps.map(p=>`<p>${esc(p)}</p>`).join('')}`).join('')}</div></details></div>`;
  return ladderCard(T,r.blocked)+SYM_LEGEND+o;
}

// ---------- الحساب ----------
function run(ev){
  const input={};E.KEYS.forEach(k=>input[k]=val[k]);
  if(gender==='m')input.husband=0;else input.wives=0;
  const r=E.solve(input,mode);
  const estate=parseFloat($('#estate').value),funeral=parseFloat($('#funeral').value)||0,debts=parseFloat($('#debts').value)||0,beq=parseFloat($('#bequest').value)||0;
  let T=null;
  if($('#tzOn').checked){
    const ex=[['#tzC1','الأحفاد يرثون جدّهم فعلاً، فلا تنزيل (المادة 171).'],['#tzC2','الجدّ أعطاهم مثل نصيب أصلهم، فلا تنزيل (المادة 172).'],['#tzC3','الأحفاد ورثوا من أصلهم ما يغني، فلا تنزيل (المادة 172).']].find(x=>$(x[0]).checked);
    T=E.solveTanzil(input,mode,{type:$('#tzType').value,males:$('#tzM').value,females:$('#tzF').value,exclude:ex?ex[1]:null});
  }
  const tza=T&&T.applicable?T:null;
  let net=null,after=null,tzAmt=0,pre='';
  if(isFinite(estate)&&estate>0){
    after=estate-funeral-debts;
    if(after<0){pre+=`<div class="err">التجهيز والديون تزيد على التركة، فلا شيء للورثة.</div>`;after=0}
    tzAmt=tza?after*tza.tz.num():0;
    let b=beq;const third=Math.max(0,after/3-tzAmt);
    if(b>third){pre+=`<div class="note">الوصية (${fmtMoney(b)}) أكثر مما يتسع له الثلث${tza?' بعد التنزيل':''} (${fmtMoney(third)}). النافذ بلا إجازة هو ${fmtMoney(third)}، وما زاد يتوقف على إجازة الورثة البالغين الراشدين، فحُسبت على المتاح.</div>`;b=third}
    net=after-tzAmt-b;
    pre+=`<div class="card"><h3 style="margin-top:0">من التركة إلى المبلغ الموروث</h3><div class="tbl"><table>
      <tr><td>إجمالي التركة</td><td class="num">${fmtMoney(estate)}</td></tr>
      <tr><td>− التجهيز والدفن</td><td class="num">${fmtMoney(funeral)}</td></tr>
      <tr><td>− الديون</td><td class="num">${fmtMoney(debts)}</td></tr>
      ${tza?`<tr><td>− التنزيل (وصية واجبة، ${tza.tz.str()} من التركة)</td><td class="num">${fmtMoney(tzAmt)}</td></tr>`:''}
      <tr><td>− الوصية الاختيارية النافذة</td><td class="num">${fmtMoney(b)}</td></tr>
      <tr><th>الموروث بين الورثة</th><th class="num">${fmtMoney(net)}</th></tr></table></div>
      <p class="small" style="margin-bottom:0">الترتيب: التجهيز، ثم الديون، ثم التنزيل إن وُجد، ثم الوصية الاختيارية في بقية الثلث، ثم الميراث.</p></div>`;
  }
  let o=pre;
  if(T&&!T.applicable){o+=T.errors.length?`<div class="err">${T.errors.join('<br>')}</div>`:`<div class="note">${esc(T.reason)}</div>`}
  if(r.errors.length&&!r.heirs.length){o+=`<div class="err">${r.errors.join('<br>')}</div>`;$('#out').innerHTML=o;last=null;return}
  last={r,net,mode,fac:tza?tza.factor:null};
  const fac=tza?tza.factor:null;
  o+=gfCard(r);
  o+=tableCard(r,tza);
  o+=`<div class="card"><h2>النتيجة</h2>`;
  const chips=r.special.map(s=>`<span class="chip">${s}</span>`).join('')+(tza?'<span class="chip">التنزيل</span>':'');
  if(chips)o+=`<div>${chips}</div>`;
  o+=`<div class="glance">${r.heirs.map(hh=>`<span><b>${hh.label}</b>${hh.share.str()}</span>`).join('')}${!r.bayt.isZero()?`<span><b>${mode==='A'?'بيت المال':'الباقي'}</b>${r.bayt.str()}</span>`:''}</div>`;
  o+=`<p class="small" style="margin:6px 0">أصل المسألة: <b>${r.base}</b> سهماً${r.awl?` (عالت من ${r.awl.from} إلى ${r.awl.to})`:''}.${tza?' والأنصبة التالية من الباقي بعد التنزيل.':''}</p>`;
  if(r.errors.length)o+=`<div class="err">${r.errors.join('<br>')}</div>`;
  const parts=r.heirs.map((hh,i)=>({l:hh.label,f:fac?hh.share.mul(fac):hh.share,c:COLORS[i%COLORS.length]}));
  if(tza)tza.groups.forEach(g=>parts.push({l:g.label+' (تنزيل)',f:g.share,c:'#d4a64a'}));
  if(!r.bayt.isZero())parts.push({l:mode==='A'?'الباقي (بيت المال)':'الباقي (غير موزَّع)',f:fac?r.bayt.mul(fac):r.bayt,c:'#b9b19b'});
  o+=`<div class="bar">${parts.map(p=>`<i title="${p.l}" style="width:${p.f.num()*100}%;background:${p.c}"></i>`).join('')}</div><div class="legend">${parts.map(p=>`<span><b style="background:${p.c}"></b>${p.l} ${pct(p.f)}</span>`).join('')}</div>`;
  o+=`<div class="tbl" style="margin-top:12px"><table><tr><th>الوارث</th><th>العدد</th><th>النصيب</th><th>النسبة</th><th>السهام من ${r.base}</th>${tza?'<th>من أصل التركة</th>':''}${net!=null?'<th>المبلغ</th><th>نصيب الفرد</th>':''}<th>الحالة والسبب</th></tr>`;
  r.heirs.forEach(hh=>{
    o+=`<tr><td class="who"><b>${hh.label}</b></td><td class="num">${hh.count}</td><td class="num frac">${F(hh.share)}</td><td class="num">${pct(hh.share)}</td><td class="num">${hh.units}</td>${tza?`<td class="num">${F(hh.share.mul(fac))}</td>`:''}${net!=null?`<td class="num">${money(hh.share,net)}</td><td class="num">${hh.count>1?money(hh.per,net):'—'}</td>`:''}<td><span class="chip g">${hh.kind}</span> <span class="small">${esc(hh.why)}</span></td></tr>`;
  });
  if(!r.bayt.isZero())o+=`<tr><td class="who"><b>${mode==='A'?'بيت المال':'الباقي'}</b></td><td class="num">—</td><td class="num frac">${F(r.bayt)}</td><td class="num">${pct(r.bayt)}</td><td class="num">${unitsOf(r.bayt,r.base)}</td>${tza?`<td class="num">${r.bayt.mul(fac).str()}</td>`:''}${net!=null?`<td class="num">${money(r.bayt,net)}</td><td class="num">—</td>`:''}<td class="small">لا عاصب ولا ردّ في هذه الصيغة.</td></tr>`;
  o+=`</table></div>`;
  if(!r.bayt.isZero()&&mode==='C')o+=`<div class="note" style="margin-top:8px">بقي جزء من التركة لا يرثه أحد ممن أدخلتَ. في القانون الجزائري يؤول إلى ذوي الأرحام (المادة 168): استعمل تبويب «ذوو الأرحام» إن وُجدوا.</div>`;
  o+=`</div>`;
  if(tza){
    o+=`<div class="card"><h2>التنزيل: كيف حُسب؟</h2><ol class="steps">
      <li>نفترض أن ${tza.type==='son'?'الابن':'البنت'} المتوفى قبل أبيه كان حيّاً، فتصير المسألة: ${tza.hyp.heirs.map(x=>x.label+' '+x.share.str()).join('، ')}.</li>
      <li>نصيب ذلك الأصل لو بقي حيّاً = <b>${tza.fShare.str()}</b> من التركة (المادة 170).</li>
      <li>سقف التنزيل ثلث التركة (1/3). ${tza.capped?`النصيب أكبر من الثلث فيُقتصر على <b>1/3</b>، والزيادة لا تنفذ إلا بإجازة الورثة.`:`النصيب لا يتجاوز الثلث فيؤخذ كاملاً: <b>${tza.tz.str()}</b>.`}</li>
      <li>يُخرج التنزيل أولاً قبل الوصية الاختيارية وقبل قسمة الميراث، ثم يُقسَّم الباقي (${tza.factor.str()} من التركة) على الورثة الموجودين بالأنصبة المبيّنة في الجدول أعلاه.</li>
      <li>يقتسم الأحفاد نصيب أصلهم قسمة ميراث للذكر مثل حظ الأنثيين.</li></ol>
      <div class="tbl"><table><tr><th>المنزَّل</th><th>العدد</th><th>من التركة</th><th>النسبة</th>${after!=null?'<th>المبلغ</th><th>نصيب الفرد</th>':''}</tr>
      ${tza.groups.map(g=>`<tr><td><b>${g.label}</b></td><td class="num">${g.count}</td><td class="num frac">${F(g.share)}</td><td class="num">${pct(g.share)}</td>${after!=null?`<td class="num">${money(g.share,after)}</td><td class="num">${g.count>1?money(g.per,after):'—'}</td>`:''}</tr>`).join('')}</table></div>
      <div class="note" style="margin-top:8px">ملاحظة: يُحسب هنا التنزيل من التركة بعد التجهيز والديون، ثم تُقسَّم بقية التركة على الورثة الباقين بأنصبتهم. بعض الشروح تحسب النتيجة بصورة أخرى، فراجع المحكمة أو الموثّق عند التطبيق.</div></div>`;
  }
  if(r.steps.length){o+=`<div class="card"><h3 style="margin-top:0">المسائل الخاصة في هذه التركة</h3><ol class="steps">${r.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></div>`}
  o+=`<details class="card edu-d"${window.innerWidth>700?' open':''}><summary>شرح تعليمي مفصّل: لماذا هذه الأنصبة؟</summary>${explain(r,{net})}</details>`;
  if(mode==='C')o+=`<div class="note">ذكّرنا بأن الصيغة الجزائرية هنا تحسب الردّ، وتحسب التنزيل إن فعّلته، وذوي الأرحام في تبويب مستقل.</div>`;
  $('#out').innerHTML=o;
  extras();
  if(ev!==false)$('#out').scrollIntoView({behavior:'smooth',block:'start'});
}
$('#go').onclick=run;$('#abGo').onclick=run;
$('#reset').onclick=()=>{E.KEYS.forEach(k=>val[k]=0);['estate','funeral','debts','bequest'].forEach(i=>$('#'+i).value='');$('#tzOn').checked=false;$('#out').innerHTML='';last=null;shareH='';drawHeirs()};

// ---------- ذوو الأرحام ----------
const ar={spouse:'',c1:[{m:0,f:0}],c2:{mgf:0,gmfm:0},c3:[{type:'fs',m:0,f:0}],c4:{pm:0,pf:0,mm:0,mf:0}};
const ANC=[['fs','أخت شقيقة'],['ps','أخت لأب'],['ms','أخت لأم'],['fb','أخ شقيق'],['pb','أخ لأب'],['mb','أخ لأم']];
const numIn=(path,v)=>`<input type="number" min="0" value="${v}" data-p="${path}" style="width:80px">`;
function drawAr(){
  let o=`<div class="grp"><div class="t">الصنف الأول: أولاد البنات وأولاد بنات الابن (وإن نزلوا)</div><p class="small">كل فرع هو أولاد بنت واحدة متوفاة.</p>`;
  ar.c1.forEach((x,i)=>o+=`<div class="row" style="margin:4px 0">فرع ${i+1}: ذكور ${numIn('c1.'+i+'.m',x.m)} إناث ${numIn('c1.'+i+'.f',x.f)} <button class="btn alt" data-del="c1.${i}" style="padding:4px 12px">حذف</button></div>`);
  o+=`<button class="btn alt" data-add="c1" style="padding:5px 14px">+ فرع</button></div>`;
  o+=`<div class="grp"><div class="t">الصنف الثاني: الأجداد والجدات الرحميون</div><div class="row">أبو الأم ${numIn('c2.mgf',ar.c2.mgf)} أم أبي الأم ${numIn('c2.gmfm',ar.c2.gmfm)}</div></div>`;
  o+=`<div class="grp"><div class="t">الصنف الثالث: أولاد الأخوات وبنات الإخوة</div><p class="small">كل فرع هو أولاد أخت أو أخ واحد ميّت، فاختر الأصل.</p>`;
  ar.c3.forEach((x,i)=>o+=`<div class="row" style="margin:4px 0">فرع ${i+1}: أولاد <select data-p="c3.${i}.type" style="font:inherit;padding:5px;border:1px solid var(--line);border-radius:8px">${ANC.map(a=>`<option value="${a[0]}"${a[0]===x.type?' selected':''}>${a[1]}</option>`).join('')}</select> ذكور ${numIn('c3.'+i+'.m',x.m)} إناث ${numIn('c3.'+i+'.f',x.f)} <button class="btn alt" data-del="c3.${i}" style="padding:4px 12px">حذف</button></div>`);
  o+=`<button class="btn alt" data-add="c3" style="padding:5px 14px">+ فرع</button></div>`;
  o+=`<div class="grp"><div class="t">الصنف الرابع: الأعمام لأم والعمات والأخوال والخالات</div><div class="row">أعمام لأم ${numIn('c4.pm',ar.c4.pm)} عمات ${numIn('c4.pf',ar.c4.pf)} أخوال ${numIn('c4.mm',ar.c4.mm)} خالات ${numIn('c4.mf',ar.c4.mf)}</div></div>`;
  $('#arBody').innerHTML=o;
}
function setPath(p,v){const a=p.split('.');let o=ar;for(let i=0;i<a.length-1;i++)o=o[a[i]];o[a[a.length-1]]=v}
$('#arBody').addEventListener('input',e=>{const p=e.target.dataset.p;if(!p)return;setPath(p,e.target.tagName==='SELECT'?e.target.value:Math.max(0,parseInt(e.target.value)||0))});
$('#arBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.add){ar[b.dataset.add].push(b.dataset.add==='c1'?{m:0,f:0}:{type:'fs',m:0,f:0});drawAr()}
  if(b.dataset.del){const [c,i]=b.dataset.del.split('.');ar[c].splice(+i,1);drawAr()}});
$('#arSp').onclick=e=>{const b=e.target.closest('button');if(!b)return;ar.spouse=b.dataset.s;document.querySelectorAll('#arSp button').forEach(x=>x.classList.toggle('on',x===b))};
$('#arGo').onclick=()=>{
  const r=E.solveArham(ar);const M=parseFloat($('#arMoney').value);const net=isFinite(M)&&M>0?M:null;
  if(r.errors.length&&!r.heirs.length){$('#arOut').innerHTML=`<div class="err">${r.errors.join('<br>')}</div>`;return}
  let o=`<div class="card"><h2>نتيجة ذوي الأرحام</h2><div class="tbl"><table><tr><th>الوارث</th><th>العدد</th><th>النصيب</th><th>النسبة</th>${net?'<th>المبلغ</th><th>نصيب الفرد</th>':''}<th>السبب</th></tr>`;
  r.heirs.forEach(h=>{o+=`<tr><td><b>${h.label}</b></td><td class="num">${h.count}</td><td class="num frac">${F(h.share)}</td><td class="num">${pct(h.share)}</td>${net?`<td class="num">${money(h.share,net)}</td><td class="num">${h.count>1?money(h.per,net):'—'}</td>`:''}<td class="small">${esc(h.why)}</td></tr>`});
  o+=`</table></div></div><div class="card"><h3 style="margin-top:0">شرح الخطوات</h3><ol class="steps">${r.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${r.notes.map(n=>`<div class="note" style="margin-top:8px">${esc(n)}</div>`).join('')}${r.errors.length?`<div class="err">${r.errors.join('<br>')}</div>`:''}<p class="small">القاعدة: الأقرب درجةً يحجب الأبعد، وكل ذي رحم يأخذ نصيب من يُدلي به إلى الميت لو كان حيّاً. وقد سُمّي هذا مذهب أهل التنزيل.</p></div>`;
  $('#arOut').innerHTML=o;$('#arOut').scrollIntoView({behavior:'smooth',block:'start'});
};

// ---------- التخارج ----------
let tkSel={key:'',k:1,mode:'estate',payer:'all'};
function drawTakh(){
  if(!last){$('#tkBody').innerHTML=`<div class="note">احسب مسألة في تبويب «الحاسبة» أولاً، ثم عُد هنا.</div>`;$('#tkOut').innerHTML='';return}
  const hs=last.r.heirs;if(!hs.find(h=>h.key===tkSel.key))tkSel.key=hs[0].key;
  const cur=hs.find(h=>h.key===tkSel.key);
  const opt=(v,l,s)=>`<option value="${v}"${s?' selected':''}>${l}</option>`;
  $('#tkBody').innerHTML=`<div class="grid">
   <div class="fld"><label>الوارث الخارج</label><select id="tkKey" style="font:inherit;padding:7px;border:1px solid var(--line);border-radius:10px;width:100%">${hs.map(h=>opt(h.key,h.label,h.key===tkSel.key)).join('')}</select></div>
   <div class="fld"><label>كم شخصاً منهم يخرج؟ (حتى ${cur.count})</label><input type="number" id="tkK" min="1" max="${cur.count}" value="${Math.min(tkSel.k,cur.count)}"></div>
   <div class="fld"><label>صورة التخارج</label><select id="tkMode" style="font:inherit;padding:7px;border:1px solid var(--line);border-radius:10px;width:100%">${opt('estate','يأخذ مبلغاً من التركة نفسها',tkSel.mode==='estate')}${opt('payer','يشتري نصيبه وارث أو جميع الورثة من مالهم',tkSel.mode==='payer')}</select></div>
   <div class="fld" id="tkPayerBox" style="display:${tkSel.mode==='payer'?'block':'none'}"><label>من يدفع؟</label><select id="tkPayer" style="font:inherit;padding:7px;border:1px solid var(--line);border-radius:10px;width:100%">${opt('all','جميع الورثة الباقين',tkSel.payer==='all')}${hs.filter(h=>h.key!==tkSel.key).map(h=>opt(h.key,h.label,h.key===tkSel.payer)).join('')}</select></div>
   <div class="fld"><label>المبلغ القابل للقسمة (اختياري)</label><input type="number" id="tkEstate" min="0" step="any" value="${last.net||''}"></div>
   <div class="fld"><label>ما يُدفع أو يأخذه الخارج (اختياري)</label><input type="number" id="tkX" min="0" step="any" placeholder="0"></div></div>
   <div class="row" style="margin-top:10px"><button class="btn" id="tkGo">احسب التخارج</button></div>`;
  $('#tkKey').onchange=e=>{tkSel.key=e.target.value;tkSel.k=1;drawTakh()};
  $('#tkMode').onchange=e=>{tkSel.mode=e.target.value;drawTakh()};
  $('#tkGo').onclick=runTakh;
  $('#tkOut').innerHTML='';
}
// جدول التخارج على نمط الكتب الحديثة: م1 (الأصلية)، م2 (بغير الخارج وفي خانته «ص»)، م.جامعة
function takhBook(res,r){
  const num=f=>Number(f.n),den=f=>Number(f.d);
  const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),lcm=(a,b)=>a/gcd(a,b)*b;
  const J=r.base,stk=t=>t.replace(/(\d+)\/(\d+)/g,'<span class="fr"><b>$1</b><b>$2</b></span>');
  const BD='border:1.5px solid #222;padding:4px 8px;text-align:center;vertical-align:middle;min-width:42px',NB='border:none;padding:2px';
  const ex=r.heirs.find(h=>h.label===res.label);if(!ex)return '';
  const rows=[];
  r.heirs.forEach(h=>{
    const u=Number(h.unitsPer.n/h.unitsPer.d),fd=(h.share.str().match(/\d+\/\d+/)||[null])[0];
    if(h===ex){rows.push({label:h.label+(res.k>1||h.count>1?' ('+res.k+')':''),fard:fd,u1:u*res.k,exit:true});
      if(h.count>res.k)rows.push({label:h.label+' ('+(h.count-res.k)+')',fard:fd,u1:u*(h.count-res.k),key:h.key,rem:true})}
    else rows.push({label:h.label+(h.count>1?' ('+h.count+')':''),fard:fd,u1:u*h.count,key:h.key})});
  const rem=rows.filter(x=>!x.exit);
  // نصيب كل صف بعد التخارج من 1 (الحصص الأصلية متناسبة)
  const T1=rem.reduce((a,x)=>a+x.u1,0);
  let b2=1;const fr2=rem.map(x=>{const g=gcd(x.u1,T1);return[x.u1/g,T1/g]});fr2.forEach(f=>{b2=lcm(b2,f[1])});
  rem.forEach((x,i)=>{x.u2=fr2[i][0]*(b2/fr2[i][1])});
  const d=ex.unitsPer.n?Number(ex.unitsPer.n/ex.unitsPer.d)*res.k:0,g=gcd(d,b2),f1=b2/g,f2=d/g,Jn=J*f1;
  rem.forEach(x=>{x.uj=x.u1*f1+x.u2*f2});
  if(rem.reduce((a,x)=>a+x.uj,0)!==Jn)return '';
  let o=`<div class="tbl" style="overflow:auto"><table dir="rtl" style="border-collapse:collapse;margin:auto;width:auto">
  <tr><td style="${NB}"></td><td style="${NB}"></td><td style="${BD}"><b>${f1}</b></td><td style="${NB}"></td><td style="${BD}"><b>${f2}</b></td><td style="${NB}"></td></tr>
  <tr><td style="${NB}"></td><td style="${NB}"></td><td style="${BD}"><b>${J}</b></td><td style="${NB}"></td><td style="${BD}"><b>${b2}</b></td><td style="${BD};background:#eef6ee"><b>${Jn}</b></td></tr>`;
  rows.forEach(x=>{o+=`<tr><td style="${BD};text-align:right;font-weight:700;white-space:nowrap">${x.label}</td><td style="${BD}">${x.fard?stk(x.fard):'ع'}</td><td style="${BD}"><b>${x.u1}</b></td>
   <td style="${BD}">${x.exit?'ص':`<b>${x.u2}</b>`}</td><td style="${BD}">${x.exit?'-':`<b>${x.uj}</b>`}</td></tr>`;});
  o+=`<tr><td style="${NB}"></td><td style="${NB}"></td><td style="${BD};background:#f4f1e8;font-weight:700">م1</td><td style="${BD};background:#f4f1e8;font-weight:700">م2</td><td style="${BD};background:#f4f1e8;font-weight:700">م.جامعة</td></tr></table></div>
  <p class="small">م1: التركة قبل التخارج. م2: مسألة الباقين وحدهم بنسبة أنصبتهم، وتُوضع «ص» في خانة الخارج. سهم الخارج في م1 = ${d}، وأصل م2 = ${b2}، ${d%b2===0?'ينقسم عليه':(g>1?'بينهما توافق':'بينهما تباين')}، فنضرب م1 في ${f1} وم2 في ${f2}: م.جامعة = ${J} × ${f1} = ${Jn}.</p>`;
  return o}
function runTakh(){
  tkSel.k=parseInt($('#tkK').value)||1;if($('#tkPayer'))tkSel.payer=$('#tkPayer').value;
  const hs=last.r.heirs.map(h=>({key:h.key,label:h.label,count:h.count,share:h.share,per:h.per}));
  const res=E.takharuj(hs,{key:tkSel.key,k:tkSel.k,mode:tkSel.mode,payer:tkSel.payer});
  if(res.errors.length){$('#tkOut').innerHTML=`<div class="err">${res.errors.join('<br>')}</div>`;return}
  const M=parseFloat($('#tkEstate').value);const X=parseFloat($('#tkX').value)||0;const hasM=isFinite(M)&&M>0;
  const T=res.rows.reduce((s,r)=>s.add(r.share),E.fr(0));
  let o=`<div class="card"><h2>نتيجة التخارج</h2><p>الخارج: <b>${res.k>1?res.k+' من ':''}${res.label}</b> ونصيبه الأصلي <span class="frac">${res.exitShare.str()}</span> (${pct(res.exitShare)}) من التركة.</p><p>${res.note}</p>`;
  o+=`<div class="tbl"><table><tr><th>الوارث</th><th>العدد</th><th>النصيب الأصلي</th><th>بعد التخارج</th><th>النسبة</th>${hasM?'<th>يستلم</th><th>يدفع</th><th>الصافي</th>':''}</tr>`;
  const pool=tkSel.mode==='estate'?M-X:M;
  res.rows.forEach(r=>{
    let pay=0;
    if(tkSel.mode==='payer')pay=tkSel.payer==='all'?X*r.share.num()/T.num():(r.key===tkSel.payer?X:0);
    const got=hasM?Number(r.newShare.n)*pool/Number(r.newShare.d):0;
    o+=`<tr><td><b>${r.label}</b></td><td class="num">${r.count}</td><td class="num frac">${F(r.share)}</td><td class="num frac">${F(r.newShare)}</td><td class="num">${pct(r.newShare)}</td>${hasM?`<td class="num">${fmtMoney(got)}</td><td class="num">${pay?fmtMoney(pay):'—'}</td><td class="num">${fmtMoney(got-pay)}</td>`:''}</tr>`;
  });
  o+=`</table></div>`;
  if(hasM)o+=`<p class="small">الخارج يتلقّى ${fmtMoney(X)} ${tkSel.mode==='estate'?'من التركة':'من الدافعين'}، وكان نصيبه الأصلي ${money(res.exitShare,M)}.${X<Number(res.exitShare.n)*M/Number(res.exitShare.d)?' فهو يتنازل عن الفرق برضاه.':''}</p>`;
  if(tkSel.mode==='estate'||tkSel.payer==='all'){let b='';try{b=takhBook(res,last.r)}catch(e){b=''}if(b)o+=`<h3>الجدول على طريقة الكتب الحديثة</h3>${b}${SYM_LEGEND}`}
  o+=`<div class="note">التخارج عقد صلح يلزم فيه رضا الخارج وبلوغه ورشده، وصحة المقابل شرعاً، ويُوثَّق عند الموثّق. هذا الحساب لتوضيح الأنصبة فقط.</div></div>`;
  $('#tkOut').innerHTML=o;$('#tkOut').scrollIntoView({behavior:'smooth',block:'start'});
}


// ---------- حالات خاصة: الحمل والمفقود والخنثى والمناسخات ----------
const sp={tab:'haml',haml:{type:'child',maxN:2},maf:{key:''},kh:{type:'child',n:1},mun:{steps:[]},iq:{groups:[{muq:{},acc:{}}]},sl:{kind:'release',key:'',k:1,g:'1',q:'0',dist:'prop',to:null,ratio:{},a:'1/4',fk:'',fc:1,ff:''}};
const MUN_ORD=['الأولى','الثانية','الثالثة','الرابعة','الخامسة'];
const newMunStep=()=>{const p2={};E.KEYS.forEach(k=>p2[k]=0);return{dead:'',g2:'m',p2,links:{}}};
sp.mun.steps.push(newMunStep());
const munEng=st=>{const p2=Object.assign({},st.p2);if(st.g2==='m')p2.husband=0;else p2.wives=0;return{deadId:st.dead,p2,mode,links:st.links}};
const munRows=i=>{const r=E.munasakhaChain(curInput(),mode,sp.mun.steps.slice(0,i).map(munEng));return r.errors.length?null:r.rows};
const munRowLbl=r=>`${r.label}${r.count>1?' ('+r.count+')':''} — ${r.stage?'من ورثة الميت الثاني':'من ورثة الميت الأول'}${r.stage>1?' (المسألة '+MUN_ORD[r.stage]+')':''}`;
const SPT=[['haml','الحمل'],['mafqud','المفقود'],['kh','الخنثى'],['mun','المناسخات'],['iq','الإقرار بوارث'],['sl','الصلح والبيع']];
const selH=(id,opts,cur)=>`<select id="${id}" style="font:inherit;padding:8px;border:1px solid var(--line);border-radius:10px;width:100%;min-height:44px">${opts.map(([v,l])=>`<option value="${v}"${String(v)===String(cur)?' selected':''}>${l}</option>`).join('')}</select>`;
const nmK=(k,c)=>E.NAMES[k][c>1?1:0];
function curInput(){const i={};E.KEYS.forEach(k=>i[k]=val[k]);if(gender==='m')i.husband=0;else i.wives=0;return i}
function curKeys(){const i=curInput();return E.KEYS.filter(k=>i[k]>0)}
function spHead(){
  const i=curInput();const ks=curKeys();
  const l=ks.map(k=>`${nmK(k,i[k])}${i[k]>1?' ('+i[k]+')':''}`).join('، ');
  return `<div class="note">الورثة المأخوذون من تبويب «الحاسبة»: <b>${l||'لم يُحدَّد أحد بعد'}</b>. الصيغة: <b>${MODES.find(m=>m.id===mode).t}</b>.<div class="row" style="margin-top:8px"><button class="btn alt" id="spEdit">تعديل الورثة في الحاسبة</button></div></div>
  <div class="fld" style="margin:10px 0"><label>المبلغ القابل للقسمة (اختياري)</label><input type="number" id="spMoney" min="0" step="any" placeholder="0"></div>`;
}
function spNet(){const M=parseFloat(($('#spMoney')||{}).value);return isFinite(M)&&M>0?M:null}

var SYM_LEGEND=`<details class="note" style="margin-top:10px"><summary><b>معاني الرموز والاختصارات في الجداول</b></summary><div class="tbl"><table><tr><th>الرمز</th><th>معناه</th></tr>
<tr><td>م</td><td>مسألة (م1 الأولى، م2 الثانية، م3 الثالثة)</td></tr>
<tr><td>م.جا</td><td>المسألة الجامعة</td></tr>
<tr><td>ع</td><td>عاصب: يأخذ الباقي بعد أصحاب الفروض</td></tr>
<tr><td>ح</td><td>محجوب: لا يرث لوجود من يحجبه</td></tr>
<tr><td>ص</td><td>المصالَح: الوارث الخارج في التخارج، ويُحذف نصيبه من م2</td></tr>
<tr><td>ق</td><td>المُقِرّ: الوارث الذي يُقرّ بوارث آخر</td></tr>
<tr><td>ت</td><td>تركة الميت الذي ستُقسم تركته في المرحلة التالية من المناسخة</td></tr>
<tr><td>بـا</td><td>الباقي</td></tr>
<tr><td>-</td><td>لا شيء له في هذه المسألة (أو ليس وارثاً بعد)</td></tr>
<tr><td>= ، + ، −</td><td>يساوي ، جمع ، طرح</td></tr>
<tr><td>× ، ÷</td><td>ضرب ، قسمة</td></tr>
<tr><td>&gt; ، &lt;</td><td>أكبر من ، أصغر من</td></tr>
<tr><td>≈</td><td>يُنزَّل منزلة / يُعتبر مثل</td></tr>
<tr><td>←</td><td>يتحوّل إلى</td></tr></table></div></details>`;
function iqPicker(w,gi){
  const st=sp.iq.groups[gi][w];
  return GROUPS.filter(g=>g[0]!=='العصبات الأبعد').map(([t,its])=>`<div class="grp"><div class="t">${t}</div><div class="hgrid">${its.filter(([k])=>!(w==='muq'&&!(curInput()[k]>0))&&!(k==='husband'||k==='wives')).map(([k,l,mx])=>`<div class="hv tile ${st[k]?'has':''}"><label>${l}</label><div class="step"><button data-ik="${k}" data-w="${w}" data-gi="${gi}" data-d="-1" aria-label="إنقاص">−</button><output>${st[k]||0}</output><button data-ik="${k}" data-w="${w}" data-gi="${gi}" data-d="1" aria-label="زيادة">+</button></div></div>`).join('')}</div></div>`).filter(x=>x.indexOf('class="hv')>0).join('');
}
function iqOut(inp){
  const r=E.iqrarG(inp,mode,sp.iq.groups);
  if(r.errors.length){return `<div class="err">${r.errors.join('<br>')}</div>`}
  const n=r.cols.length,hd=['م1 (الإنكار)',...r.cols.slice(1).map((c,i)=>'م'+(i+2)+' (إقرار '+(r.cols.length>2?'المقرّ '+(i+1):'')+')')];
  const roleTxt=x=>x.role==='muq'?' <b>(ق'+(r.cols.length>2?(x.gi+1):'')+')</b>':x.role==='acc'?' <i>— المُقَرّ به</i>':'';
  const t=`<div class="tbl"><table><tr><th rowspan="2">الوارث</th>${hd.map(h=>`<th>${h}</th>`).join('')}<th rowspan="2">م.جا (الجامعة)</th></tr>
  <tr>${r.cols.map(c=>`<th>الأصل ${c.base} <span class="small">× ${c.f}</span></th>`).join('')}</tr>
  ${r.rows.map(x=>`<tr><td><b>${x.label}${x.count>1?' ('+x.count+')':''}</b>${roleTxt(x)}</td>${x.cells.map(c=>`<td class="num">${c==null?'-':c}</td>`).join('')}<td class="num"><b>${x.uj}</b></td></tr>`).join('')}
  <tr><td>المجموع</td>${r.cols.map(c=>`<td class="num">${c.base}</td>`).join('')}<td class="num"><b>${r.J}</b></td></tr></table></div>`;
  const acc=r.rows.filter(x=>x.role==='acc').map(x=>`${x.label}${x.count>1?' ('+x.count+')':''}: ${x.uj} من ${r.J}`).join('، ');
  return `<div class="card"><h2>نتيجة الإقرار بوارث</h2>
  <p>تُحلّ مسألة الإنكار (م1) بلا المُقَرّ بهم، ثم لكل مُقِرّ مسألة إقرار تُحتسب فيها من أقرّ به هو فقط وتُوضع «ق» في خانته، ثم الجامعة: غير المقرّين يأخذون من م1، وكل مُقِرّ يأخذ من مسألته، وكل مُقَرّ به يأخذ ما نقص من يد من أقرّ به.</p>
  ${t}
  <div class="note"><b>نصيب المُقَرّ بهم:</b> ${acc}.</div>
  <div class="note"><b>تنبيه شرعي:</b> الإقرار لا يُثبت نسب المُقَرّ به عند المالكية ولا يغيّر نصيب من أنكر، وإنما يُعطى المُقَرّ به من حصة المُقِرّ ما كان سيُنقصه لو ثبت (ابن القصار، عيون الأدلة، المسألتان 35 و36). والجدول على طريقة محمد مشنان (ص278-287).</div>${SYM_LEGEND}</div>`;
}
function spPicker(i){
  const st=sp.mun.steps[i];
  return GROUPS.filter(g=>g[0]!=='العصبات الأبعد').map(([t,its])=>`<div class="grp"><div class="t">${t}</div><div class="hgrid">${its.filter(([k])=>!(st.g2==='m'&&k==='husband')&&!(st.g2==='f'&&k==='wives')).map(([k,l,mx])=>`<div class="hv tile ${st.p2[k]?'has':''}"><label>${l}</label><div class="step"><button data-sk="${k}" data-i="${i}" data-d="-1" aria-label="إنقاص">−</button><output>${st.p2[k]}</output><button data-sk="${k}" data-i="${i}" data-d="1" aria-label="زيادة">+</button></div></div>`).join('')}</div></div>`).join('');
}
function drawSpec(){
  const t=sp.tab;
  const seg=`<div class="seg" id="spSeg" style="display:flex;flex-wrap:wrap;margin-bottom:14px">${SPT.map(([k,l])=>`<button data-sp="${k}" class="${k===t?'on':''}" style="flex:1 1 15%">${l}</button>`).join('')}</div>`;
  let b='';
  const ks=curKeys();
  if(t==='haml'){
    b=`<p class="small">الحمل وارث بشرط وجوده وقت موت المورِّث وولادته حياً. قبل الولادة يُعطى كل وارث موجود اليقين (أقل نصيبيه في كل الاحتمالات) ويُوقف الباقي للحمل.</p>
    <div class="grid"><div class="fld"><label>الحمل هو</label>${selH('hmType',['child','gchild','fsib','psib','usib'].map(k=>[k,E.SPEC[k][2]]),sp.haml.type)}</div>
    <div class="fld"><label>أقصى ما يُقدَّر للحمل</label>${selH('hmMax',[[1,'ذكر واحد أو أنثى واحدة'],[2,'ذكران أو أنثيان (الأشهر عند التطبيقيين)'],[3,'ثلاثة'],[4,'أربعة (منقول عن مالك)']],sp.haml.maxN)}</div></div>
    <div class="row" style="margin-top:10px"><button class="btn" id="spGo">احسب ما يُعطى وما يُوقف</button></div>`;
  }else if(t==='mafqud'){
    if(!sp.maf.key||!ks.includes(sp.maf.key))sp.maf.key=ks[0]||'';
    b=`<p class="small">المفقود وارث: نحلّ مسألتين، يُفرض في الأولى حياً وفي الثانية ميتاً، ويُعطى كل وارث موجود الأقل، ويُوقف الباقي حتى يظهر أمره أو يحكم القاضي بموته. اختر أيّ الورثة هو المفقود (واحد منهم).</p>
    <div class="grid"><div class="fld"><label>المفقود هو</label>${selH('mfKey',ks.map(k=>[k,nmK(k,1)]),sp.maf.key)}</div></div>
    <div class="row" style="margin-top:10px"><button class="btn" id="spGo">احسب</button></div>`;
  }else if(t==='kh'){
    b=`<p class="small">الخنثى المشكل عند المالكية: يُحلّ حالَي الذكورة والأنوثة، ولكل وارث (والخنثى منهم) نصف مجموع نصيبيه. لا يكون الخنثى أباً ولا أماً ولا زوجاً، وإنما في جهات البنوة والأخوة.</p>
    <div class="grid"><div class="fld"><label>الخنثى هو</label>${selH('khType',['child','gchild','fsib','psib'].map(k=>[k,E.SPEC[k][2]]),sp.kh.type)}</div>
    <div class="fld"><label>عدد الخناثى</label>${selH('khN',[[1,'خنثى واحد'],[2,'خنثيان'],[3,'ثلاثة خناثى']],sp.kh.n)}</div></div>
    <p class="small">يُضاف الخنثى (أو الخناثى، وكلهم من الجهة نفسها) إلى الورثة المدخلين في الحاسبة.</p>
    <div class="row" style="margin-top:10px"><button class="btn" id="spGo">احسب</button></div>`;
  }else if(t==='sl'){
    b=slForm();
  }else if(t==='iq'){
    b=`<p class="small">إقرار بعض الورثة بوارث آخر لم يوافق عليه الباقون (كأخ أو أخت). المقرّون من الورثة المأخوذين من «الحاسبة»، والمُقَرّ به يُضاف. وإن أقرّ أكثر من وارث بوارثين مختلفين فأضف مُقِرّاً آخر.</p>
    ${sp.iq.groups.map((g,i)=>`<div class="card" style="margin:10px 0"><h3 style="margin-top:0">${sp.iq.groups.length>1?'المُقِرّ رقم '+(i+1):'المُقِرّ والمُقَرّ به'}</h3><h4>من المُقِرّون؟</h4>${iqPicker('muq',i)}<h4>من المُقَرّ به؟</h4>${iqPicker('acc',i)}</div>`).join('')}
    <div class="row" style="margin-top:10px">${sp.iq.groups.length<4?'<button class="btn alt" id="iqAdd">+ مُقِرّ آخر بوارث آخر</button>':''}${sp.iq.groups.length>1?'<button class="btn alt" id="iqDel">حذف الأخير</button>':''}<button class="btn" id="spGo">احسب</button></div>`;
  }else{
    b=`<div class="note"><b>الطريقة المبسّطة في أربع خطوات:</b><ol style="margin:6px 0 0"><li>نحلّ <b>المسألة الأولى</b> ونصحّحها (الورثة الحاليون في «الحاسبة»).</li><li>إذا مات أحد ورثتها قبل القسمة نحلّ <b>مسألته وحده</b> كأنه المتوفى الوحيد.</li><li>ننظر بين <b>سهامه</b> من المسألة الأولى و<b>مسألته</b>: انقسام أو توافق أو تباين.</li><li>نضرب السهام ونجمعها في <b>جامعة</b> واحدة، ثم نقسم عليها. وإن مات آخر كررنا الخطوات على ما سبق.</li></ol></div>`;
    sp.mun.steps.forEach((st,i)=>{
      const rows=munRows(i);
      b+=`<div class="card" style="margin:12px 0"><h3 style="margin-top:0">الميت رقم ${i+2} (المسألة ${MUN_ORD[i+1]})</h3>`;
      if(!rows||!rows.length){b+=`<div class="note">أدخل ورثة الميت السابق أولاً حتى تظهر قائمة الأحياء.</div></div>`;return}
      if(!rows.some(r=>r.id===st.dead))st.dead=rows[0].id;
      const dead=rows.find(r=>r.id===st.dead);
      if(st.gAuto!==st.dead){st.gAuto=st.dead;st.g2=['wives','mother','daughters','gdaughters','gm_m','gm_p','gm_mm','gm_pm','fs','ps','ms'].includes(dead.key)?'f':'m';if(st.g2==='m')st.p2.husband=0;else st.p2.wives=0}
      const cand=rows.filter(r=>r.id!==st.dead&&r.count===1);
      const linkKeys=E.KEYS.filter(k=>st.p2[k]===1&&!(st.g2==='m'&&k==='husband')&&!(st.g2==='f'&&k==='wives'));
      b+=`<div class="grid"><div class="fld"><label>الوارث الذي مات</label>${selH('mnDead_'+i,rows.map(r=>[r.id,munRowLbl(r)]),st.dead)}</div>
      <div class="fld"><label>جنس الميت</label><div class="seg"><button data-g2="m" data-i="${i}" class="${st.g2==='m'?'on':''}">ذكر</button><button data-g2="f" data-i="${i}" class="${st.g2==='f'?'on':''}">أنثى</button></div></div></div>
      <h4>ورثة ${dead.label}</h4>${spPicker(i)}
      ${linkKeys.length&&cand.length?`<h4>هل أحدهم من الأحياء السابقين؟ (اختياري)</h4><p class="small">مثلاً أمه هي زوجة الميت الأول. اربطهما ليُجمع نصيباهما في سطر واحد.</p>${linkKeys.map(k=>`<div class="fld" style="margin:6px 0"><label>${nmK(k,1)} هنا هو نفسه:</label>${selH('mnL_'+i+'_'+k,[['','شخص آخر'],...cand.map(r=>[r.id,munRowLbl(r)])],st.links[k]||'')}</div>`).join('')}`:''}</div>`;
    });
    b+=`<div class="row" style="margin-top:10px">${sp.mun.steps.length<4?'<button class="btn alt" id="mnAdd">+ ميت آخر بعده</button>':''}${sp.mun.steps.length>1?'<button class="btn alt" id="mnDel">حذف آخر ميت</button>':''}<button class="btn" id="spGo">احسب المناسخة</button></div>`;
  }
  $('#spBody').innerHTML=spHead()+seg+b;
  $('#spOut').innerHTML='';
}
$('#spBody').addEventListener('click',e=>{
  const bt=e.target.closest('button');if(!bt)return;
  if(bt.dataset.sp){sp.tab=bt.dataset.sp;drawSpec();return}
  if(bt.id==='spEdit'){tab('calc');window.scrollTo({top:0,behavior:'smooth'});return}
  if(bt.id==='mnAdd'){sp.mun.steps.push(newMunStep());drawSpec();return}
  if(bt.id==='mnDel'){sp.mun.steps.pop();drawSpec();return}
  if(bt.dataset.g2){const st=sp.mun.steps[+bt.dataset.i];st.g2=bt.dataset.g2;if(st.g2==='m')st.p2.husband=0;else st.p2.wives=0;delete st.links.husband;delete st.links.wives;drawSpec();return}
  if(bt.id==='iqAdd'){sp.iq.groups.push({muq:{},acc:{}});drawSpec();return}
  if(bt.id==='iqDel'){sp.iq.groups.pop();drawSpec();return}
  if(bt.dataset.ik){const st=sp.iq.groups[+bt.dataset.gi||0][bt.dataset.w],k=bt.dataset.ik,d=+bt.dataset.d,mx=(GROUPS.flatMap(g=>g[1]).find(x=>x[0]===k)||[0,0,30])[2];st[k]=Math.max(0,Math.min(mx,(st[k]||0)+d));if(!st[k])delete st[k];const y=window.scrollY;drawSpec();window.scrollTo(0,y);return}
  if(bt.dataset.sk){const st=sp.mun.steps[+bt.dataset.i],k=bt.dataset.sk,d=+bt.dataset.d;const mx=(GROUPS.flatMap(g=>g[1]).find(x=>x[0]===k)||[0,0,30])[2];st.p2[k]=Math.max(0,Math.min(mx,st.p2[k]+d));
    if(st.p2[k]!==1)delete st.links[k];const y=window.scrollY;drawSpec();window.scrollTo(0,y);return}
  if(bt.id==='spGo')runSpec();
});
$('#spBody').addEventListener('change',e=>{
  if(e.target.dataset.slto){const S=sp.sl,k=e.target.dataset.slto;S.to=(S.to||[]).filter(x=>x!==k);if(e.target.checked)S.to.push(k);return}
  if(e.target.dataset.slr){sp.sl.ratio[e.target.dataset.slr]=+e.target.value||1;return}
  const id=e.target.id;if(!id)return;
  if(id==='hmType')sp.haml.type=e.target.value;else if(id==='hmMax')sp.haml.maxN=+e.target.value;else if(id==='mfKey')sp.maf.key=e.target.value;else if(id==='khType')sp.kh.type=e.target.value;else if(id==='khN')sp.kh.n=+e.target.value;
  else if(id.startsWith('sl')){const S=sp.sl,v=e.target.value;if(id==='slKind'){S.kind=v}else if(id==='slKey'){S.key=v;S.to=null;S.k=1}else if(id==='slK')S.k=+v;else if(id==='slG')S.g=v;else if(id==='slQ')S.q=v;else if(id==='slDist')S.dist=v;else if(id==='slFk')S.fk=v;else if(id==='slA')S.a=v;else if(id==='slFf')S.ff=v;const y=window.scrollY;drawSpec();window.scrollTo(0,y)}
  else if(id.startsWith('mnDead_')){const i=+id.slice(7);sp.mun.steps[i].dead=e.target.value;sp.mun.steps[i].links={};sp.mun.steps.length=i+1;drawSpec()}
  else if(id.startsWith('mnL_')){const m=id.match(/^mnL_(\d+)_(.+)$/);sp.mun.steps[+m[1]].links[m[2]]=e.target.value}
});
const cell=(f,net)=>`<td class="num frac">${F(f)}</td><td class="num">${pct(f)}</td>${net!=null?`<td class="num">${money(f,net)}</td>`:''}`;
function runSpec(){
  const inp=curInput(),net=spNet(),t=sp.tab;let o='';
  if(!curKeys().length){$('#spOut').innerHTML=`<div class="err">حدّد الورثة في تبويب «الحاسبة» أولاً.</div>`;return}
  if(t==='haml'){
    const r=E.solveHaml(inp,mode,{type:sp.haml.type,maxN:sp.haml.maxN});
    if(r.errors.length){$('#spOut').innerHTML=`<div class="err">${[...new Set(r.errors)].join('<br>')}</div>`;return}
    o=`<div class="card"><h2>ما يُعطى الآن وما يُوقف للحمل</h2><p>الحمل: <b>${r.typeLabel}</b>. التقدير: حتى ${['','واحد','اثنين','ثلاثة','أربعة'][sp.haml.maxN]}.</p>
    <div class="tbl"><table><tr><th>الوارث</th><th>العدد</th><th>يُعطى الآن</th><th>النسبة</th>${net!=null?'<th>المبلغ</th>':''}</tr>
    ${r.given.map(g=>`<tr><td><b>${g.label}</b></td><td class="num">${g.count}</td>${cell(g.share,net)}</tr>`).join('')}
    <tr><td><b>الموقوف للحمل</b></td><td class="num">—</td>${cell(r.held,net)}</tr></table></div>
    <p class="small">يُعطى كل وارث <b>أقل</b> نصيبيه في كل الاحتمالات ليُؤمَن الرجوع عليه. ويُوقف الباقي: أكثر ما قد يستحقه الحمل هو <span class="frac">${F(r.hamalMax)}</span>${r.held.gt(r.hamalMax)?`، وما زاد على ذلك (<span class="frac">${F(r.held.sub(r.hamalMax))}</span>) يرجع للورثة بحسب الاحتمال الذي يتحقق`:''}.</p></div>`;
    const gh=r.given;
    o+=`<div class="card"><h2>القسمة بعد الولادة</h2><div class="tbl"><table><tr><th>إن وُلد</th><th>نصيب الحمل</th>${gh.map(g=>`<th>${g.label}</th>`).join('')}${r.scenarios.some(s=>!s.bayt.isZero())?'<th>بيت المال</th>':''}</tr>
    ${r.scenarios.map(s=>`<tr><td><b>${s.label}</b></td><td class="num frac">${F(s.hamal)}</td>${gh.map(g=>`<td class="num frac">${F(s.rows[g.key]?s.rows[g.key].per.mul(g.count):E.fr(0))}</td>`).join('')}${r.scenarios.some(x=>!x.bayt.isZero())?`<td class="num frac">${F(s.bayt)}</td>`:''}</tr>`).join('')}</table></div>
    <div class="note">بعد الولادة تُصحَّح القسمة بحسب ما وُلد فعلاً: يأخذ الحمل نصيبه، ويكمل الورثة ما نقص عليهم من الموقوف. وإن وُلد أكثر مما قُدِّر رجع على الورثة بما ينقص. وأقل مدة الحمل ستة أشهر وأقصاها في القانون الجزائري عشرة أشهر.</div></div>`;
  }else if(t==='mafqud'){
    const r=E.solveMafqud(inp,mode,sp.maf.key);
    if(r.errors.length){$('#spOut').innerHTML=`<div class="err">${r.errors.join('<br>')}</div>`;return}
    o=`<div class="card"><h2>نتيجة المفقود: ${r.mafqudLabel}</h2>
    <div class="tbl"><table><tr><th>الوارث</th><th>العدد</th><th>إن كان المفقود حياً</th><th>إن كان ميتاً</th><th>يُعطى الآن</th>${net!=null?'<th>المبلغ الآن</th>':''}</tr>
    ${r.rows.map(x=>`<tr><td><b>${x.label}</b></td><td class="num">${x.count}</td><td class="num frac">${F(x.alive)}</td><td class="num frac">${F(x.dead)}</td><td class="num frac">${F(x.given)}</td>${net!=null?`<td class="num">${money(x.given,net)}</td>`:''}</tr>`).join('')}
    <tr><td><b>المفقود (موقوف له)</b></td><td class="num">1</td><td class="num frac">${F(r.mafqudAlive)}</td><td class="num">0</td><td class="num frac">${F(r.held)}</td>${net!=null?`<td class="num">${money(r.held,net)}</td>`:''}</tr></table></div>
    <p class="small">المبلغ الموقوف <span class="frac">${F(r.held)}</span> يبقى محفوظاً: إن ظهر المفقود حياً أخذ نصيبه (<span class="frac">${F(r.mafqudAlive)}</span>) ويُردّ الباقي إلى الورثة. وإن حكم القاضي بموته أخذ الورثة الأحياء تمام نصيبهم في عمود «إن كان ميتاً».</p>
    <div class="note">مدة الانتظار عند المالكية: يُحكم بموته بعد مضيّ زمن التعمير، وقد ذكر الدسوقي في «حاشيته على الشرح الكبير» (موانع الميراث) أنه قُدِّر بسبعين سنة أو خمس وسبعين أو ثمانين. وفي قانون الأسرة الجزائري (المادة 109) يُقدِّر القاضي المدة بعد مضي أربع سنوات. وإن كان المفقود <b>مورِّثاً</b> فلا يُقسَّم ماله حتى يحكم القاضي بموته.</div></div>`;
  }else if(t==='sl'){
    $('#spOut').innerHTML=slOut(inp);return;
  }else if(t==='iq'){
    $('#spOut').innerHTML=iqOut(inp);return;
  }else if(t==='kh'){
    const r=E.solveKhuntha(inp,mode,sp.kh.type,sp.kh.n);
    if(r.errors.length){$('#spOut').innerHTML=`<div class="err">${r.errors.join('<br>')}</div>`;return}
    if(r.n>1){
    const nmS=m=>m===r.n?'كلهم ذكور':m===0?'كلهم إناث':m+' ذكور و'+(r.n-m)+' إناث';
    const sc=r.scen.slice().reverse();
    o=`<div class="card"><h2>نتيجة الخناثى المشكلين (${r.n})</h2><p>الخناثى: <b>${r.typeLabel}</b>. تُحلّ مسألة لكل تقدير ممكن، ويُوزَن كل تقدير بعدد صوره، ثم يُؤخذ المتوسط.</p>
    <div class="tbl"><table><tr><th>الوارث</th>${sc.map(c=>`<th>${nmS(c.m)}</th>`).join('')}<th>النصيب (المتوسط)</th><th>النسبة</th>${net!=null?'<th>المبلغ</th>':''}</tr>
    ${r.rows.map(x=>`<tr><td><b>${x.label}${x.count>1?' ('+x.count+')':''}</b></td>${sc.map(c=>`<td class="num frac">${F(x.per[c.m])}</td>`).join('')}${cell(x.avg,net)}</tr>`).join('')}
    <tr><td><b>كل خنثى</b></td>${sc.map(c=>{const k=r.khunthaPer[c.m];return `<td class="num frac">${F(k.male)} / ${F(k.female)}</td>`}).join('')}${cell(r.khuntha.avg,net)}</tr>
    ${r.bayt.avg.isZero()?'':`<tr><td><b>بيت المال</b></td><td colspan="${sc.length}"></td>${cell(r.bayt.avg,net)}</tr>`}</table></div>
    <div class="note">في خانة «كل خنثى» يظهر نصيبه إن كان ذكراً / إن كان أنثى في ذلك التقدير. أوزان التقادير: ${r.scen.slice().reverse().map(c=>nmS(c.m)+' = '+F(c.w)).join('، ')}. وعلى هذه الطريقة جاء مثال الزرقاني في خنثيين وعاصب: لكل خنثى 11/24 وللعاصب 2/24 (شرح الزرقاني على خليل ج8 ص409).</div></div>`;
    }else
    o=`<div class="card"><h2>نتيجة الخنثى المشكل</h2><p>الخنثى: <b>${r.typeLabel}</b>. المالكية: لكل وارث نصف مجموع نصيبيه.</p>
    <div class="tbl"><table><tr><th>الوارث</th><th>إن كان ذكراً</th><th>إن كان أنثى</th><th>النصيب (نصف المجموع)</th><th>النسبة</th>${net!=null?'<th>المبلغ</th>':''}</tr>
    ${r.rows.map(x=>`<tr><td><b>${x.label}${x.count>1?' ('+x.count+')':''}</b></td><td class="num frac">${F(x.male)}</td><td class="num frac">${F(x.female)}</td>${cell(x.avg,net)}</tr>`).join('')}
    <tr><td><b>الخنثى</b></td><td class="num frac">${F(r.khuntha.male)}</td><td class="num frac">${F(r.khuntha.female)}</td>${cell(r.khuntha.avg,net)}</tr>
    ${r.bayt.avg.isZero()?'':`<tr><td><b>بيت المال</b></td><td class="num frac">${F(r.bayt.male)}</td><td class="num frac">${F(r.bayt.female)}</td>${cell(r.bayt.avg,net)}</tr>`}</table></div>
    <div class="note">الطريقة: مسألة أولى يُفرض فيها الخنثى ذكراً، وثانية أنثى، ثم يُجمع نصيب كل وارث من المسألتين ويُقسَّم على اثنين. (وعند الحنفية يُعطى الأقل، وعند الشافعية اليقين مع الوقف.)</div></div>`;
  }else{
    const r=E.munasakhaChain(inp,mode,sp.mun.steps.map(munEng));
    if(r.errors.length){$('#spOut').innerHTML=`<div class="err">${r.errors.join('<br>')}</div>`;return}
    const stg=r.stages.map(s=>`<div class="card" style="margin:12px 0"><h3 style="margin-top:0">${s.title}${s.deadLabel?`: وفاة ${esc(s.deadLabel)}`:''}</h3>
      ${s.n===1?`<p class="small">الورثة الحاليون في «الحاسبة». المسألة <b>${s.kind||''}</b>، أصلها ${s.asl}، وتصحّ من <b>${s.base}</b>.</p>`:`<ol class="steps">${s.text.map(t=>`<li>${esc(t)}</li>`).join('')}</ol><p class="small">مسألة الميت: <b>${s.kind||''}</b>، أصلها ${s.asl}، وتصحّ من <b>${s.base}</b>.</p>`}
      <div class="tbl"><table><tr><th>الوارث</th><th>العدد</th><th>سهام الفرد من ${s.base}</th></tr>${s.heirs.map(h=>`<tr><td><b>${h.label}</b></td><td class="num">${h.count}</td><td class="num">${h.u}</td></tr>`).join('')}</table></div></div>`).join('');
    const last2=r.stages[r.stages.length-1];
    o=`<div class="card"><h2>جدول المناسخة على طريقة الكتب الحديثة</h2>${munBook(r)}${SYM_LEGEND}</div><div class="card"><h2>نتيجة المناسخة</h2><p class="small">الجامعة (المسألة التي تُقسم منها التركة كلها دفعة واحدة): <b>${r.J}</b> سهماً.</p>
    <div class="tbl"><table><tr><th>الوارث الحيّ</th><th>العدد</th><th>سهام الفرد من ${r.J}</th><th>نصيب الفرد</th><th>نصيب الجميع</th><th>النسبة</th>${net!=null?'<th>المبلغ للفرد</th>':''}<th>ملاحظة</th></tr>
    ${r.rows.map(x=>`<tr><td><b>${x.label}</b></td><td class="num">${x.count}</td><td class="num">${x.u}</td><td class="num frac">${F(x.per)}</td><td class="num frac">${F(x.all)}</td><td class="num">${pct(x.all)}</td>${net!=null?`<td class="num">${money(x.per,net)}</td>`:''}<td class="small">${x.notes.length?x.notes.join('، '):'من ورثة الميت الأول'}</td></tr>`).join('')}
    <tr><th>المجموع</th><th></th><th class="num">${r.rows.reduce((a,x)=>a+x.u*x.count,0)+r.baytU}</th><th></th><th></th><th></th>${net!=null?'<th></th>':''}<th></th></tr></table></div>
    ${r.baytU?`<p class="small">الباقي لبيت المال أو ذوي الأرحام: <span class="frac">${F(r.bayt)}</span> (${r.baytU} سهماً).</p>`:''}
    <div class="note">الأحياء وقت القسمة هم وحدهم من يرث، ومجموع سهامهم يساوي الجامعة ${r.J}. ${last2.n>1?'وهذه سهام كل مرحلة بالتفصيل:':''}</div></div>${stg}`;
  }
  $('#spOut').innerHTML=o;$('#spOut').scrollIntoView({behavior:'smooth',block:'start'});
}

// جدول المناسخات على نمط الكتب الحديثة: كتلة أعمدة لكل مسألة (الوارث | الفرض | السهام)، ثم عمود «جامعة» بعد كل مناسخة
function munBook(r){
  const stk=t=>t.replace(/(\d+)\/(\d+)/g,'<span class="fr"><b>$1</b><b>$2</b></span>');
  const BD='border:1.5px solid #222;padding:4px 8px;text-align:center;vertical-align:middle;min-width:38px';
  const NB='border:none;padding:2px';
  const st=r.stages,N=st.length;
  const rowsAll=[];st.forEach((s,i)=>{s.heirs.forEach(h=>rowsAll.push({stage:i,h,id:i+':'+h.key}));(s.blocked||[]).forEach(h=>rowsAll.push({stage:i,h,b:true,id:i+'b:'+h.key}))});
  const cols=[];// {kind:'name'|'fard'|'u'|'j', stage}
  st.forEach((s,i)=>{cols.push({k:'name',i},{k:'fard',i},{k:'u',i});if(i>=1)cols.push({k:'j',i})});
  const dead=new Set(),deadAt={};st.forEach((s,i)=>{if(s.deadId){deadAt[s.deadId]=i}});
  let o=`<div class="tbl" style="overflow:auto"><table dir="rtl" style="border-collapse:collapse;margin:auto;width:auto">`;
  // سطر المضاربات
  o+='<tr>'+cols.map(c=>{
    if(c.k==='u')return c.i>=1?`<td style="${BD}"><b>${st[c.i].f2}</b></td>`:`<td style="${NB}"></td>`;
    if(c.k==='j')return `<td style="${BD}"><b>${st[c.i].f1}</b></td>`;
    return `<td style="${NB}"></td>`}).join('')+'</tr>';
  // سطر الأصول
  o+='<tr>'+cols.map(c=>{
    if(c.k==='u'){const s=st[c.i];return `<td style="${BD}"><b>${s.base}</b></td>`}
    if(c.k==='j')return `<td style="${BD};background:#eef6ee"><b>${st[c.i].Jn}</b></td>`;
    return `<td style="${NB}"></td>`}).join('')+'</tr>';
  rowsAll.forEach((rw,ri)=>{
    o+='<tr>'+cols.map(c=>{
      if(c.k==='j'){
        if(rw.b)return rw.stage>c.i?`<td style="${BD}">-</td>`:`<td style="${BD};color:#666">0</td>`;
        const snap=st[c.i].snap.find(x=>x.id===rw.id);
        if(rw.stage>c.i)return `<td style="${BD}">-</td>`;
        if(snap)return `<td style="${BD}"><b>${snap.u}</b></td>`;
        return `<td style="${BD};font-weight:700">ت${deadAt[rw.id]!=null?deadAt[rw.id]+1:''}</td>`;}
      if(c.i!==rw.stage)return `<td style="${NB}"></td>`;
      if(c.k==='name')return `<td style="${BD};text-align:right;font-weight:700;white-space:nowrap">${rw.h.label}${rw.h.count>1?' ('+rw.h.count+')':''}</td>`;
      if(c.k==='fard'){if(rw.b)return `<td style="${BD}"><b>ح</b></td>`;const f=rw.h.share.match(/\d+\/\d+/),kd=rw.h.kind||'';const as=/تعصيب/.test(kd),fd=/فرض/.test(kd);return `<td style="${BD}">${as&&!fd?'ع':as&&f?stk(f[0])+' + ع':f?stk(f[0]):'ع'}</td>`}
      if(rw.b)return `<td style="${BD};color:#666">0</td>`;
      return `<td style="${BD}"><b>${rw.h.u}</b></td>`;
    }).join('')+'</tr>';
  });
  o+='<tr>'+cols.map(c=>{
    if(c.k==='name'||c.k==='fard')return `<td style="${NB}"></td>`;
    const lab=c.k==='u'?'م'+(c.i+1):'جامعة'+c.i;
    return `<td style="${BD};background:#f4f1e8;font-weight:700">${lab}</td>`}).join('')+'</tr></table></div>';
  return o+'<p class="small">فوق عمود كل مسألة أصلها، وفوقه العدد الذي تُضرب فيه سهامها (جزء السهم). والعدد الذي فوق «جامعة» هو الذي تُضرب فيه سهام الأحياء من المسألة السابقة. «ت» علامة على الميت الذي قُسمت تركته في المسألة التالية. «-» لم يكن وارثاً بعدُ.</p>';
}
// ---------- أمثلة ----------
const EX=[
 ['العمرية الأولى: زوج وأبوان',{husband:1,father:1,mother:1},'A'],
 ['العمرية الثانية: زوجة وأبوان',{wives:1,father:1,mother:1},'A'],
 ['الأكدرية',{husband:1,mother:1,gf:1,fs:1},'A'],
 ['المشتركة',{husband:1,mother:1,mb:2,fb:1},'A'],
 ['العول: زوج وشقيقتان وأم',{husband:1,fs:2,mother:1},'A'],
 ['المنبرية: زوجة وبنتان وأبوان',{wives:1,daughters:2,father:1,mother:1},'A'],
 ['جد وخمسة إخوة وجدة',{gf:1,fb:5,gm_m:1},'A'],
 ['جد وأخ شقيق وأخ لأب (المعادّة)',{gf:1,fb:1,pb:1},'A'],
 ['بنت وبنت ابن وأخ',{daughters:1,gdaughters:1,fb:1},'A'],
 ['بنت وأم: بين الأصل والردّ',{daughters:1,mother:1},'B'],
 ['زوج وبنت في القانون الجزائري',{husband:1,daughters:1},'C'],
 ['التنزيل: ثلاثة أبناء وأبوان وبنت لابن ميت',{sons:3,father:1,mother:1},'C',{tz:{type:'son',m:0,f:1}}]];
$('#exlist').innerHTML=EX.map((e,i)=>`<button data-i="${i}">${e[0]}</button>`).join('');
$('#exlist').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=EX[+b.dataset.i];
  E.KEYS.forEach(k=>val[k]=0);Object.assign(val,x[1]);
  gender=x[1].husband?'f':'m';mode=x[2];
  $('#tzOn').checked=!!x[3];if(x[3]){$('#tzType').value=x[3].tz.type;$('#tzM').value=x[3].tz.m;$('#tzF').value=x[3].tz.f;$('#tzBox').open=true}
  document.querySelectorAll('#gender button').forEach(bb=>bb.classList.toggle('on',bb.dataset.g===gender));
  drawModes();drawHeirs();tab('calc');run()};

// ================== الدروس التفاعلية ==================
const LESSONS=[
/* ===== القسم الأول: مدخل وأحكام عامة ===== */
{g:'القسم الأول: مدخل وأحكام عامة',t:'مدخل إلى علم الفرائض',s:'المبادئ العشرة: الحد والموضوع والثمرة والفضل...',
 b:`<p><b>المواريث لغة:</b> جمع ميراث، من الإرث وهو البقية والأصل. وقد بيّن القرافي أن المعنى منطبق على العلم، فهو بقية انتقلت من السلف إلى الخلف.</p>
 <p><b>اصطلاحاً:</b> علم يُعرف به من يرث ومن لا يرث ومقدار ما لكل وارث (الدردير). وعرّفه بعض المعاصرين بأنه علم بقواعد فقهية وحسابية يُعرف بها نصيب كل وارث من التركة.</p>
 <p>ينبغي لمن أراد التأسس في أي علم أن يعرف <b>مبادئه العشرة</b>:</p>
 <ol><li><b>حدّه:</b> ما سبق.</li><li><b>موضوعه:</b> التركات من حيث قسمتها وبيان نصيب كل وارث منها.</li><li><b>ثمرته:</b> إيصال الحقوق إلى ذويها على وفق ما شرعه الله، والبعد عن الظلم والجور في قسمة التركات.</li><li><b>نسبته:</b> من العلوم الشرعية.</li><li><b>فضله:</b> من أجلّ العلوم؛ فقد سمّى الله الفرائض «حدوداً»، وقدّرها بنفسه، ووعد من أطاعه فيها بالجنة وتوعّد من عصاه فيها بالنار.</li><li><b>واضعه:</b> علم قرآني تنزيل من الله، وأجمع الصحابة على غالب مسائله.</li><li><b>اسمه:</b> المواريث، ويسمى الفرائض (لأن غالب من يرث يرث بالفرض).</li><li><b>استمداده:</b> من الكتاب والسنة وإجماع الصحابة.</li><li><b>حكمه:</b> فرض كفاية؛ إذا قام به من يكفي سقط عن الباقين (وقد يتعيّن على طلبة العلم عند العزوف عنه).</li><li><b>مسائله:</b> ميراث أصحاب الفروض، والعصبات، والمحجوبون، والردّ ونحوه.</li></ol>
 <div class="note">قال تعالى بعد آيات المواريث: «تلك حدود الله ومن يطع الله ورسوله يدخله جنات تجري من تحتها الأنهار خالدين فيها وذلك الفوز العظيم» (النساء 13).</div>`,
 e:[
 {t:'mcq',q:'موضوع علم المواريث هو:',o:['التركات من حيث قسمتها وبيان نصيب كل وارث','الوصايا والهبات','عقد الزواج وآثاره','الديون وأحكامها'],a:0,w:'موضوعه التركات من حيث قسمتها وبيان نصيب كل وارث.'},
 {t:'mcq',q:'حكم تعلّم علم المواريث وتعليمه:',o:['فرض عين على كل مسلم','فرض كفاية','مستحب فقط','مباح'],a:1,w:'فرض كفاية، إذا قام به من يكفي سقط عن الباقين.'},
 {t:'mcq',q:'لماذا سُمّي علم المواريث بعلم «الفرائض»؟',o:['لأن الصلاة فريضة','لأن غالب من يرث يرث بالفرض','لأنه يدرس الزكاة','لأن الفرائض أكثر من التعصيب في الحساب فقط'],a:1,w:'سُمّي بذلك لأن غالب من يرث يرث بالفرض المقدّر.'},
 {t:'mcq',q:'ثمرة علم المواريث وغايته:',o:['جمع المال','إيصال الحقوق إلى ذويها وتجنّب الظلم في قسمة التركات','تقليل عدد الورثة','حفظ الأنساب فقط'],a:1,w:'الثمرة هي إيصال الحقوق إلى أصحابها وفق ما شرعه الله.'}]},

{t:'الحقوق المتعلقة بالتركة',s:'التجهيز ثم الديون ثم الوصية ثم الميراث',
 b:`<p>قبل أن تُقسَّم التركة بين الورثة تتعلق بها حقوق مرتبة:</p>
 <ol><li><b>مؤونة التجهيز:</b> ثمن ماء الغسل والكفن والحنوط وأجرة الغاسل وحافر القبر، وتُقدَّم على جميع الحقوق كما يُقدَّم المفلس بنفقته ولباسه على غرمائه. (وعند الأئمة الثلاثة تُقدَّم الحقوق المتعلقة بعين التركة قبلها.)</li>
 <li><b>الديون المتعلقة بعين التركة:</b> كالدين الذي فيه رهن، وأرش جناية العبد برقبته، وكالزكاة المتعلقة بعين المال.</li>
 <li><b>الديون المرسلة في الذمة:</b> التي لا تتعلق بعين التركة، سواء كانت لله كالزكاة والكفارة وفدية الصيام ودين الحج، أو لآدمي كالقرض والأجرة وثمن المبيع. ويُسوّى بين الديون بالحصص إن لم تف التركة بالجميع.</li>
 <li><b>الوصية:</b> تمليك مضاف إلى ما بعد الموت، وتنفذ في حدود <b>الثلث</b> وبشرط ألا تكون لوارث، وما زاد يتوقف على إجازة الورثة.</li>
 <li><b>الميراث:</b> وهو آخر الحقوق، يُقسَّم ما بقي على الورثة الشرعيين فرضاً أو تعصيباً أو بهما.</li></ol>
 <p><b>سؤال تأمّل:</b> لماذا ذُكرت الوصية قبل الدين في الآية «من بعد وصية يوصي بها أو دين» مع أن الدين مقدَّم في التنفيذ؟ الجواب: اهتماماً بالوصية لأنها تبرّع قد يتهاون الورثة في إخراجه، أما الدين فله من يطالب به.</p>
 <div class="note">مثال: تركة 100000 والتجهيز 5000 والديون 20000. الباقي للوصية والميراث 75000. فإن أوصى بـ 50000 لغير وارث نفذ منها ثلث الباقي وهو 25000 بلا إجازة، ويبقى للورثة 50000.</div>`,
 e:[
 {t:'mcq',q:'ما أول ما يُخرَج من التركة؟',o:['الوصية','تجهيز الميت ودفنه','الديون المرسلة','نصيب الورثة'],a:1,w:'يبدأ بالتجهيز، ثم الديون، ثم الوصية، ثم الميراث.'},
 {t:'mcq',q:'تركة 90000 لا ديون ولا تجهيز، وأوصى الميت لغير وارث بـ 50000. كم ينفذ بلا إجازة الورثة؟',o:['50000','45000','30000','90000'],a:2,w:'الوصية النافذة بلا إجازة هي الثلث: 90000 ÷ 3 = 30000.'},
 {t:'mcq',q:'الوصية لوارث:',o:['نافذة دائماً','نافذة في الثلث','لا تنفذ إلا بإجازة بقية الورثة','باطلة ولو أجازوا'],a:2,w:'«لا وصية لوارث»: تتوقف على إجازة بقية الورثة.'},
 {t:'mcq',q:'مات رجل وعليه دين وزكاة لم يؤدّها وفدية صيام. كيف تُعامل هذه الحقوق؟',o:['تسقط بالموت','ديون في الذمة تُخرج قبل الوصية والميراث','تُخرج من الثلث','تُؤخَّر بعد الميراث'],a:1,w:'حقوق الله المالية كحقوق الآدميين ديون تُقدَّم على الوصية والميراث.'}]},

{t:'أركان الميراث وشروطه',s:'المورِّث والوارث والموروث، وشروط الإرث الثلاثة',
 b:`<p><b>أركان الميراث ثلاثة،</b> لا تتحقق ماهيته إلا بها:</p>
 <ol><li><b>المورِّث:</b> الميت ومن في حكمه، الذي ترك مالاً أو حقاً.</li><li><b>الوارث:</b> الحيّ الذي يستحق الإرث بسبب من أسبابه.</li><li><b>الموروث (التركة):</b> كل ما يتركه الميت من أموال وحقوق.</li></ol>
 <p><b>الشرط:</b> ما يلزم من عدمه العدم، ولا يلزم من وجوده الوجود. <b>وشروط الميراث ثلاثة</b> متفق عليها، فإن فقد شرط منها فلا ميراث:</p>
 <ol><li><b>تحقق موت المورِّث:</b> حقيقةً، أو حكماً كالمفقود يحكم القاضي بموته، أو تقديراً كجنين انفصل ميتاً بجناية على أمه.</li><li><b>تحقق حياة الوارث بعد موت المورِّث:</b> حقيقةً أو تقديراً كالحمل.</li><li><b>العلم بجهة الإرث ودرجته:</b> قرابة أو زوجية أو ولاء، وكم درجة تفصله عن الميت.</li></ol>
 <div class="note"><b>السبب</b> يلزم من وجوده الوجود ومن عدمه العدم (كالنكاح والنسب). <b>الشرط</b> يلزم من عدمه العدم. <b>المانع</b> يلزم من وجوده العدم، ولا يلزم من عدمه وجود ولا عدم.</div>
 <p><b>فرع مهم:</b> إذا مات اثنان في حادث كغرق أو هدم وجُهل أيهما مات أولاً، فلا يتوارثان لعدم تحقق حياة الوارث بعد موت المورِّث.</p>`,
 e:[
 {t:'mcq',q:'أي هذه ليس من أركان الميراث؟',o:['المورِّث','الوارث','الموروث (التركة)','القاضي'],a:3,w:'الأركان: المورِّث، الوارث، الموروث.'},
 {t:'mcq',q:'مات أخوان في حادث هدم ولا يُعلم أيهما مات أولاً. هل يرث أحدهما الآخر؟',o:['نعم، الأكبر يرث الأصغر','نعم، الأصغر يرث الأكبر','لا، لعدم تحقق حياة الوارث بعد موت المورِّث','نعم، بالتساوي'],a:2,w:'لم يتحقق شرط حياة الوارث بعد موت المورِّث، فلا توارث بينهما، وترثهما ورثتهما الآخرون.'},
 {t:'mcq',q:'الجنين الذي كان حياً في بطن أمه عند موت مورِّثه ثم وُلد حياً:',o:['لا يرث لأنه لم يولد بعد','يرث لأن حياته متحققة تقديراً عند الموت','يرث نصف نصيبه','يرث بإجازة الورثة'],a:1,w:'حياة الوارث تتحقق حقيقة أو تقديراً كالحمل.'},
 {t:'mcq',q:'تعريف «المانع» في علم المواريث:',o:['ما يلزم من وجوده العدم ولا يلزم من عدمه وجود ولا عدم','ما يلزم من عدمه العدم','ما يلزم من وجوده الوجود','ما يبيح القسمة'],a:0,w:'المانع: يلزم من وجوده عدم الإرث، ولا يلزم من عدمه الإرث.'}]},

{t:'أسباب الإرث',s:'النكاح والنسب والولاء عند المالكية',
 b:`<p>الأسباب ثلاثة، وبيانها على مذهب المالكية:</p>
 <h3>1) النكاح (الزوجية)</h3>
 <p>كل عقد نكاح صحيح وإن لم يحصل دخول، بل طردوا السببية حتى في الأنكحة المختلف فيها إذا ثبت فيها النسب وسقط الحدّ. فالزوجان يتوارثان بالعقد ما دامت الزوجية قائمة.</p>
 <ul><li>يرتفع الإرث بالطلاق <b>البائن</b> أو الخلع.</li><li>الطلاق <b>الرجعي</b>: ترث الزوجة ما دامت في العدة.</li><li>الطلاق في <b>مرض الموت</b> يثبت به الإرث للمطلَّقة (قضاء عثمان رضي الله عنه) معاملةً للفاعل بنقيض قصده.</li><li>لا تستحق صداقاً إن مات قبل الدخول ولم يُسمَّ لها صداق، وترث.</li></ul>
 <h3>2) النسب (القرابة أو الرحم)</h3>
 <p>الاتصال بين إنسانين بولادة قريبة أو بعيدة: «وأولو الأرحام بعضهم أولى ببعض في كتاب الله». وينقسم إلى:</p>
 <ul><li><b>الأصول:</b> الأب والجد وإن علا.</li><li><b>الفروع:</b> الابن وابن الابن وإن نزل.</li><li><b>الحواشي:</b> الإخوة وأبناؤهم، والأعمام وأبناؤهم.</li></ul>
 <h3>3) الولاء</h3>
 <p>رابطة بين السيد المعتِق وعتيقه، أجراها الشرع مجرى النسب: «الولاء لمن أعتق». وهو عصوبة يرث بها المعتِق عند عدم عصبة النسب، فيحوز المال كله إذا انفرد، أو ما بقي بعد أصحاب الفروض. والموالي ثلاثة: مولى الرجل الذي أعتقه، ومولى أبيه، ومولى أمه.</p>
 <div class="note">حصر الأسباب في ثلاثة مبنيّ على القول بعدم توريث بيت المال (كما قال النفراوي). وعصوبة الولاء مؤخرة عن عصوبة النسب.</div>`,
 e:[
 {t:'mcq',q:'عقد رجل على امرأة ولم يدخل بها ثم مات. هل ترثه؟',o:['لا، لأنه لم يدخل','نعم، فالإرث يثبت بالعقد الصحيح','نصف نصيبها','بإجازة الورثة'],a:1,w:'النكاح سبب للإرث بمجرد العقد الصحيح ولو لم يقع دخول.'},
 {t:'mcq',q:'طلّق رجل زوجته طلاقاً رجعياً ثم مات وهي في العدة. حكمها:',o:['لا ترث','ترث لأن الزوجية لم تنقطع بالرجعي','ترث نصف نصيبها','ترث الثمن دائماً'],a:1,w:'الطلاق الرجعي لا يقطع الزوجية في العدة، فترث.'},
 {t:'mcq',q:'من «الحواشي» في أقسام القرابة؟',o:['الأب','الابن','الأخ وابن الأخ','الجد'],a:2,w:'الحواشي: الإخوة وأبناؤهم والأعمام وأبناؤهم. أما الأصول فالأب والجد، والفروع الابن وابن الابن.'},
 {t:'mcq',q:'ترتيب عصوبة الولاء بالنسبة إلى عصوبة النسب:',o:['مقدَّمة عليها','مساوية لها','متأخرة عنها','لا علاقة بينهما'],a:2,w:'الولاء يرث عند عدم عصبة النسب.'}]},

{t:'موانع الإرث السبعة',s:'«عش لك رزق»: عدم الاستهلال، الشك، اللعان، الكفر، الرق، الزنا، القتل',
 b:`<p>قد تتوفر الأسباب والشروط ولا ينتقل المال لوجود <b>مانع</b>. وقد جمعها المالكية في سبعة تُحفظ بعبارة <b>«عش لك رزق»</b>:</p>
 <ol>
 <li><b>ع: عدم الاستهلال.</b> المولود الذي لم يستهلّ صارخاً أو بحركة تدل على الحياة لا يرث. وعلامات الحياة عند المالكية: الصراخ أو البكاء أو العطاس أو التنفس أو حركة زائدة عن العادة.</li>
 <li><b>ش: الشك.</b> الشك في السابق بالموت (كالغرقى والهدمى)، أو في الوجود (كالمفقود)، أو في الجهة، أو الذكورة والأنوثة (كالخنثى) فيمنع حتى يُرفع الشك.</li>
 <li><b>ل: اللعان.</b> إذا حصل اللعان بين الزوجين فُرّق بينهما ولم يتوارثا، ولا توارث بين الأب وولد نفاه باللعان.</li>
 <li><b>ك: الكفر.</b> «لا يرث المسلم الكافر ولا الكافر المسلم» (متفق عليه). بل منع المالكية التوارث بين أهل ملتين كافرتين، لأن الكفر عندهم ملل.</li>
 <li><b>ر: الرق.</b> الرقيق لا يملك، فلو ورث لكان الإرث لسيده الأجنبي عن الميت.</li>
 <li><b>ز: الزنا.</b> لا توارث بين الزاني وولد الزنا، ويتوارث ولد الزنا وأمه لأنه ينسب إليها.</li>
 <li><b>ق: القتل.</b> «لا يرث القاتل شيئاً». والقتل العمد العدوان يمنع من الإرث مطلقاً. وعند مالك: القاتل خطأً يرث من مال المقتول دون الدية.</li></ol>
 <div class="note">التعميم في الأصل: منع القاتل من الإرث سدّاً للذريعة، فقد يقتل المورِّث ليتعجل إرثه.</div>
 <div class="note">وفي «التاج والإكليل» (باب موانع الإرث): قاتل العمد لا يرث من التركة ولا من الدية، والقاتل خطأً يرث من ماله دون الدية، وقال خليل إنهما يرثان الولاء، وقال سحنون: لا يرث الولاء قاتل العمد. وما يتركه العبد المرتد أو الكافر فلسيده (ابن أبي زيد). وإن مات اثنان ولم يُعلم السابق منهما لم يرث أحدهما الآخر، وإرث كل منهما لمن بقي من ورثته.</div>
  <div class="note">وفي «الشرح الكبير» وحاشية الدسوقي (موانع الميراث): القاتل المانع من قتل عمداً عدواناً، ولو أتى بشبهة تدرأ القصاص (كرمي الوالد ولده بحجر فمات)، فلا يرث من المال ولا من الدية، أما قاتل الخطأ فيرث من المال دون الدية. وألحق الدردير بالخطأ ما لو قصد وارثٌ قتل مورِّثه ولم يندفع إلا بالقتل فقتله المورِّث، فيرث من المال لا من الدية. وفي الصبي والمجنون نقل الدسوقي عن طفي أن عمدهما كالخطأ وقال إنه الظاهر، خلافاً لما حكاه عج عن أبي بكر الأستاذ. وقال إن المشهور في المذهب أن القاتل مطلقاً يرث الولاء، خلافاً لأصبغ القائل إن قاتل العمد لا يرث الولاء. وإذا تقاتلت طائفتان متأولتان ورث بعضهم بعضاً (كيوم الجمل وصفين). وفي الاختلاف في الدين: لا توارث بين اليهودي والنصراني، وما سواهما ملة واحدة عند المصنف، وقيل ملل. وفي مجهول التأخر: مات رجل وزوجته وثلاثة بنين له منها تحت هدم، وترك الأب زوجة أخرى وتركت الزوجة ابناً من غيره: للزوجة الأخرى الربع وما بقي للعاصب، ومال الزوجة لابنها الحي، وسدس مال البنين لأخيهم لأمهم وباقيه للعاصب.</div>`,
 e:[
 {t:'mcq',q:'ماذا يرمز الحرف «ك» في عبارة «عش لك رزق»؟',o:['الكتابة','الكفر','الكفالة','الكسب'],a:1,w:'ك: الكفر. ع: عدم الاستهلال. ش: الشك. ل: اللعان. ر: الرق. ز: الزنا. ق: القتل.'},
 {t:'mcq',q:'مات رجل مسلم وله ابن نصراني. هل يرثه الابن؟',o:['نعم بالفرض','نعم بالتعصيب','لا، اختلاف الدين مانع','لا إلا بإجازة الورثة'],a:2,w:'«لا يرث المسلم الكافر ولا الكافر المسلم».'},
 {t:'mcq',q:'ابن قتل أباه عمداً عدواناً. حكمه:',o:['يرث نصيبه كاملاً','لا يرث لأن القتل العمد العدوان مانع','يرث نصف نصيبه','يرث من الدية فقط'],a:1,w:'القتل العمد العدوان مانع من الإرث، وفي الباب «لا يرث القاتل شيئاً».'},
 {t:'mcq',q:'ولد وُلد حياً وصرخ ثم مات بعد ساعة. هل يكون «عدم الاستهلال» مانعاً في حقه؟',o:['نعم، لأنه مات','لا، فقد استهلّ وتحققت حياته فيرث ثم يُورَّث عنه','نعم لأنه لم يعش يوماً','لا يرث إلا من أمه'],a:1,w:'استهلّ صارخاً فتحققت حياته، فهو وارث، ثم يرثه ورثته.'},
 {t:'mcq',q:'ولد الزنا وأمه:',o:['لا يتوارثان','يتوارثان لأنه ينسب إليها','يرثها فقط ولا ترثه','يتوارثان بإجازة الورثة'],a:1,w:'يتوارث ولد الزنا وأمه لأنه ينسب إليها، ولا توارث بينه وبين الزاني.'}]},

{t:'مصادر المواريث: القرآن والسنة والإجماع',s:'آيات المواريث والأحاديث والإجماع',
 b:`<h3>أولاً: القرآن</h3>
 <p><b>الموضع الأول: آيات عامة بلا تفصيل:</b></p>
 <ul><li>النساء 7: «للرجال نصيب مما ترك الوالدان والأقربون وللنساء نصيب مما ترك الوالدان والأقربون مما قل منه أو كثر نصيباً مفروضاً».</li><li>الأنفال 75: «وأولو الأرحام بعضهم أولى ببعض في كتاب الله».</li></ul>
 <p><b>الموضع الثاني: آيات تفصيلية، وهي عمدة المواريث:</b></p>
 <ul><li><b>النساء 11</b> (الآية العظمى): ميراث الأولاد والأبوين، «للذكر مثل حظ الأنثيين»، وثلثا البنات، ونصف الواحدة، وسدس كل من الأبوين مع الولد، وثلث الأم، وسدسها مع الإخوة.</li><li><b>النساء 12:</b> ميراث الزوجين (النصف والربع، والربع والثمن)، والإخوة لأم (السدس للواحد والثلث للجمع)، وأحكام الوصية والدين.</li><li><b>النساء 176</b> (آية الكلالة الثانية): ميراث الإخوة والأخوات الأشقاء ولأب عند عدم الأصول والفروع.</li></ul>
 <h3>ثانياً: السنة</h3>
 <ul><li>«ألحقوا الفرائض بأهلها فما بقي فهو لأولى رجل ذكر» (البخاري ومسلم)، أصل التعصيب.</li><li>حديث سعد بن أبي وقاص: «الثلث والثلث كثير»، أصل حدّ الوصية.</li><li>«لا يرث المسلم الكافر ولا الكافر المسلم».</li><li>حديث امرأة سعد بن الربيع: للبنتين الثلثان، وللمرأة الثمن، وما بقي للأخ (العم).</li><li>حديث ابن مسعود: لبنت النصف، ولبنت الابن السدس تكملة الثلثين، وما بقي للأخت.</li></ul>
 <h3>ثالثاً: الإجماع</h3>
 <ul><li>ميراث الجدة (السدس): قضى به النبي ﷺ، وشهد به المغيرة ومحمد بن مسلمة عند أبي بكر.</li><li>اشتراك الزوجات في الربع أو الثمن.</li><li>ميراث الجد الصحيح عند عدم الأب، فيأخذ منزلة الأب.</li></ul>`,
 e:[
 {t:'mcq',q:'كم عدد الآيات التفصيلية في المواريث؟',o:['اثنتان','ثلاث (النساء 11 و12 و176)','أربع','ست'],a:1,w:'هي: النساء 11، والنساء 12، والنساء 176.'},
 {t:'mcq',q:'أي آية تبيّن ميراث الإخوة والأخوات الأشقاء ولأب؟',o:['النساء 11','النساء 12','النساء 176','الأنفال 75'],a:2,w:'آية الكلالة الثانية (النساء 176).'},
 {t:'mcq',q:'الحديث «ألحقوا الفرائض بأهلها فما بقي فلأولى رجل ذكر» أصل:',o:['الوصية','الحجب','التعصيب','العول'],a:2,w:'هو الأصل في التعصيب.'},
 {t:'mcq',q:'حديث ابن مسعود في «بنت وبنت ابن وأخت» تضمّن أن لبنت الابن:',o:['النصف','الثلث','السدس تكملة الثلثين','لا شيء'],a:2,w:'للبنت النصف، ولبنت الابن السدس تكملة الثلثين، وما بقي للأخت.'}]},

{t:'الوارثون وطرق الإرث',s:'15 من الرجال و10 من النساء، والفروض الستة',
 b:`<h3>الوارثون من الرجال (15)</h3>
 <p>الابن، ابن الابن وإن نزل، الأب، الجد وإن علا، الأخ الشقيق، الأخ لأب، الأخ لأم، ابن الأخ الشقيق، ابن الأخ لأب، العم الشقيق، العم لأب، ابن العم الشقيق، ابن العم لأب، الزوج، المعتِق.</p>
 <h3>الوارثات من النساء (10)</h3>
 <p>البنت، بنت الابن، الأم، الجدة من جهة الأم، الجدة من جهة الأب، الأخت الشقيقة، الأخت لأب، الأخت لأم، الزوجة، المعتِقة.</p>
 <h3>طرق الإرث</h3>
 <ol><li><b>الإرث بالفرض:</b> نصيب مقدَّر شرعاً لوارث خاص، لا يزيد إلا بالعول ولا ينقص إلا بالرد.</li><li><b>الإرث بالتعصيب:</b> لا نصيب مقدَّر، بل يأخذ ما بقي بعد الفروض أو المال كله عند الانفراد.</li><li><b>ذوو الأرحام:</b> الأقارب غير أصحاب الفروض والعصبات (كأولاد البنات والخالات والعمات)، ولا يرثون عند المالكية الأولين، ويرثون في القانون الجزائري.</li></ol>
 <h3>الفروض الستة</h3>
 <p>النصف (1/2)، ونصفه الربع (1/4)، ونصف نصفه الثمن (1/8). والثلثان (2/3)، ونصفهما الثلث (1/3)، ونصف نصفهما السدس (1/6).</p>
 <h3>أصحاب الفروض الاثنا عشر</h3>
 <p><b>الرجال (4):</b> الأب، الجد الصحيح، الأخ لأم، الزوج. <b>النساء (8):</b> الزوجة، الأم، الجدة الصحيحة، البنت، بنت الابن، الأخت الشقيقة، الأخت لأب، الأخت لأم.</p>`,
 e:[
 {t:'mcq',q:'عدد الفروض المقدَّرة في القرآن:',o:['أربعة','خمسة','ستة','ثمانية'],a:2,w:'النصف والربع والثمن والثلثان والثلث والسدس.'},
 {t:'mcq',q:'أي هؤلاء ليس من أصحاب الفروض؟',o:['الزوج','الأخ لأم','العم الشقيق','الجد الصحيح'],a:2,w:'العم عاصب بنفسه، وليس له فرض مقدَّر.'},
 {t:'mcq',q:'عدد أصحاب الفروض من الرجال:',o:['2','4','6','8'],a:1,w:'الأب، الجد الصحيح، الأخ لأم، الزوج.'},
 {t:'mcq',q:'الثمن هو نصف:',o:['النصف','الربع','الثلث','السدس'],a:1,w:'النصف ونصفه الربع ونصف نصفه الثمن.'},
 {t:'mcq',q:'من هم ذوو الأرحام؟',o:['أصحاب الفروض','العصبات','الأقارب غير أصحاب الفروض والعصبات','الزوجان'],a:2,w:'كأولاد البنات والخالات والعمات. لا يرثون إلا عند عدم أصحاب الفروض والعصبات (عند المتأخرين).'}]},

/* ===== القسم الثاني: الفروض والحجب والتعصيب ===== */
{g:'القسم الثاني: الفروض والحجب والتعصيب',t:'أصحاب الفروض وحالاتهم',s:'حالات كل وارث بالفرض',
 b:`<table class="tb"><thead><tr><th>الوارث</th><th>حالاته</th></tr></thead><tbody>
 <tr><td><b>الزوج</b></td><td>1/2 بلا فرع وارث للزوجة (منه أو من غيره). 1/4 مع الفرع الوارث.</td></tr>
 <tr><td><b>الزوجة</b></td><td>1/4 بلا فرع وارث للزوج. 1/8 مع الفرع الوارث. وتشترك الزوجات في الفرض.</td></tr>
 <tr><td><b>الأب</b></td><td>1/6 فرضاً مع الفرع الوارث المذكر. 1/6 + الباقي تعصيباً مع الفرع المؤنث. تعصيباً فقط عند عدم الفرع الوارث.</td></tr>
 <tr><td><b>الأم</b></td><td>1/6 مع الفرع الوارث أو جمع من الإخوة. 1/3 عند عدمهما. وفي العمريتين ثلث الباقي.</td></tr>
 <tr><td><b>الجد الصحيح</b></td><td>1/6 مع الفرع المذكر. 1/6 + الباقي مع الفرع المؤنث. تعصيب عند عدم الفرع (وله أحكام مع الإخوة). يُحجب بالأب وبالجد الأقرب.</td></tr>
 <tr><td><b>الجدة</b></td><td>1/6 للواحدة أو أكثر بالتساوي. تُحجب بالأم، والقريبة من جهتها تحجب البعيدة، وإذا اجتمعت أمّية وأبوية فالأمّية الأقرب تنفرد بالسدس، وإن كانت الأبوية أقرب أو تساوتا اقتسمتاه (الرسالة لابن أبي زيد)، والأب والجد يحجبان أمهما.</td></tr>
 <tr><td><b>الإخوة لأم</b></td><td>1/6 للواحد، 1/3 للاثنين فأكثر بالتساوي (للذكر مثل الأنثى). يُحجبون بالفرع الوارث مطلقاً وبالأصل المذكر.</td></tr>
 <tr><td><b>البنت</b></td><td>1/2 للواحدة. 2/3 للاثنتين فأكثر. تعصيب بالغير مع الابن.</td></tr>
 <tr><td><b>بنت الابن</b></td><td>1/2 للواحدة، 2/3 للمتعددات، 1/6 تكملة الثلثين مع بنت صلبية واحدة. تعصّب بابن الابن. تُحجب بالابن أو بابن الابن الأعلى منها.</td></tr>
 <tr><td><b>الأخت الشقيقة</b></td><td>1/2 للواحدة، 2/3 للمتعددات، تعصيب بالغير مع الأخ الشقيق، وتعصيب مع الغير مع البنت أو بنت الابن. تُحجب بالأب وبالابن وابن الابن.</td></tr>
 <tr><td><b>الأخت لأب</b></td><td>مثل الشقيقة عند فقدها، و1/6 تكملة الثلثين مع شقيقة واحدة. تُحجب بالشقيقتين المستغرقتين للثلثين ما لم يعصّبها أخ لأب.</td></tr></tbody></table>
 <div class="note"><b>الفرع الوارث:</b> الأبناء والبنات وأبناء الابن وبناته وإن نزلوا. وجوده ينقل الزوج من النصف إلى الربع، والزوجة من الربع إلى الثمن، والأم من الثلث إلى السدس.</div>`,
 e:[
 {t:'calc',h:{wives:1,sons:1},m:'A'},
 {t:'calc',h:{husband:1,mother:1,fb:1},m:'A',base:1},
 {t:'mcq',q:'توفي رجل عن زوجة وبنت وأب وأم. كم نصيب الزوجة؟',o:['1/4','1/8','1/6','1/3'],a:1,w:'وُجد فرع وارث (البنت) فتنزل الزوجة من الربع إلى الثمن.'},
 {t:'calc',h:{husband:1,daughters:1},m:'A'},
 {t:'calc',h:{daughters:1,gdaughters:1,fb:1},m:'A',note:'بنت وبنت ابن وأخ شقيق: لاحظ السدس تكملة الثلثين.'}]},

{t:'الحجب',s:'من يمنع من؟ حجب الحرمان وحجب النقصان',
 b:`<p><b>الحجب</b> أن يمنع وارثٌ وارثاً آخر من الميراث كله (<b>حجب حرمان</b>) أو من بعضه (<b>حجب نقصان</b>). ولا يُحجب حجب حرمان من أصحاب الفروض: الزوجان، والأبوان، والبنت الصلبية (فهؤلاء لا يسقطون أبداً).</p>
 <ul><li>الابن يحجب ابن الابن، ويحجب الإخوة كلهم.</li><li>الأب يحجب الجد، ويحجب الإخوة كلهم.</li><li>الابن والأب (والجد) يحجبون الإخوة لأم، والفرع الوارث مطلقاً يحجبهم.</li><li>الأم تحجب كل الجدات، والجدة القريبة تحجب البعيدة من جهتها، والأمّية الأقرب تحجب الأبوية الأبعد، أما الأبوية الأقرب فتشاركها الأمّية الأبعد، والأب يحجب أم الأب.</li><li>الفرع الوارث ينقص نصيب الزوجين والأم (نقصان).</li><li>البنتان الصلبيتان تحجبان بنات الابن إلا إذا كان معهن ابن ابن يعصّبهن (حجب استغراق للثلثين).</li><li>الشقيقتان تحجبان الأخوات لأب إلا إذا كان معهن أخ لأب.</li></ul>
 <div class="note">الأشخاص الذين يُدلون إلى الميت بواسطة وارث يُحجبون بتلك الواسطة غالباً: فابن الابن يرث بواسطة الابن، فإذا وُجد الابن حجبه. واستثناء: الإخوة لأم يرثون مع أمهم.</div>`,
 e:[
 {t:'calc',h:{sons:1,gsons:1,father:1},m:'A'},
 {t:'calc',h:{father:1,fb:2,mb:1},m:'A',note:'لاحظ أن الإخوة محجوبون بالأب وأن الأم هنا لا تأخذ الثلث الكامل لوجود جمع من الإخوة.'},
 {t:'calc',h:{fs:2,ps:1,mother:1},m:'A',note:'الشقيقتان استغرقتا الثلثين فحُجبت الأخت لأب (حجب استغراق).'},
 {t:'mcq',q:'من يحجب الجدة أم الأم؟',o:['الأب','الأم','الأخ','الزوج'],a:1,w:'الأم تحجب الجدات كلهنّ. أما الأب فيحجب أم الأب فقط.'},
 {t:'mcq',q:'الأخ لأم يسقط بوجود:',o:['الأخ الشقيق','الجد (أبو الأب)','الجدة','الزوج'],a:1,w:'الإخوة لأم يسقطون بالفرع الوارث والأب والجد (عند المالكية).'},
 {t:'mcq',q:'أي هؤلاء لا يُحجبون حجب حرمان أبداً؟',o:['الجد','الأخ لأب','الزوجان والأبوان والبنت الصلبية','بنت الابن'],a:2,w:'الزوجان والأبوان والولد الصلبي لا يسقطون، وقد ينقص نصيبهم فقط.'}]},

{t:'التعصيب',s:'بالنفس، بالغير، ومع الغير',
 b:`<p><b>العاصب</b> من لا فريضة مسمّاة له، فيأخذ ما بقي بعد أصحاب الفروض، أو المال كله إذا انفرد. دليله: «ألحقوا الفرائض بأهلها فما بقي فلأولى رجل ذكر».</p>
 <h3>1) العصبة بالنفس</h3>
 <p>كل ذكر لا يتوسّط في نسبه إلى الميت أنثى. ومرتبتهم: <b>البنوّة، ثم الأبوّة، ثم الأخوّة، ثم العمومة</b>، ويُقدَّم الأقرب فالأقرب:</p>
 <p>الابن، ابن الابن وإن نزل، الأب، الجد الصحيح وإن علا، الأخ الشقيق، الأخ لأب، بنو الإخوة، العم الشقيق، العم لأب، بنوهم، ثم المعتِق.</p>
 <h3>2) العصبة بالغير</h3>
 <p>إناث يصرن عصبة بوجود ذكر مماثل لهن في الجهة والدرجة، بشرط أن يأخذ الذكر ضعف الأنثى: البنت مع الابن، بنت الابن مع ابن الابن، الأخت الشقيقة مع الأخ الشقيق، الأخت لأب مع الأخ لأب.</p>
 <h3>3) العصبة مع الغير</h3>
 <p>الأخت الشقيقة أو لأب مع البنت أو بنت الابن، فتصير عصبة لأن البنت أخذت فرضها، وهي أولى بالباقي (حديث ابن مسعود).</p>
 <h3>تلخيص حالات الإرث</h3>
 <ul><li><b>يرثون بالفرض فقط (7):</b> الزوج، الأخ لأم، الزوجة، الأم، الأخت لأم، الجدة أم الأم، الجدة أم الأب.</li><li><b>يرثون بالتعصيب فقط (11 رجلاً):</b> الابن، ابن الابن، الأخ الشقيق، ابن الأخ الشقيق، الأخ لأب، ابن الأخ لأب، العم الشقيق، ابن العم الشقيق، العم لأب، ابن العم لأب، والمعتِق.</li><li><b>الأب والجد:</b> أحياناً بالفرض وأحياناً بالتعصيب، وفي حالة ثالثة يجمعان بينهما (مع الفرع المؤنث).</li><li><b>أربع نساء:</b> البنت، وبنت الابن، والأخت الشقيقة، والأخت لأب، أحياناً بالفرض وأحياناً بالتعصيب، ولا يجمعن بينهما أبداً.</li></ul>`,
 e:[
 {t:'calc',h:{sons:2,daughters:1},m:'A'},
 {t:'calc',h:{daughters:1,fs:1},m:'A',note:'الأخت الشقيقة هنا عاصبة مع الغير (مع البنت).'},
 {t:'calc',h:{fb:1,fs:1,mother:1},m:'A'},
 {t:'mcq',q:'بنتان وأخ شقيق. ما نصيب الأخ؟',o:['النصف','الثلث','لا شيء','الربع'],a:1,w:'للبنتين الثلثان فرضاً، والباقي وهو الثلث للأخ الشقيق تعصيباً.'},
 {t:'mcq',q:'من الذي يجمع بين الفرض والتعصيب في حالة واحدة؟',o:['الابن','البنت','الأب مع الفرع المؤنث','الأم'],a:2,w:'الأب مع البنت: له السدس فرضاً، ثم يأخذ الباقي تعصيباً.'},
 {t:'mcq',q:'القاعدة في العاصب بالنفس:',o:['كل أنثى ترث','كل ذكر لا يتوسط في نسبه إلى الميت أنثى','كل قريب ذكراً كان أو أنثى','كل من لا فرض له'],a:1,w:'فابن البنت ليس عاصباً لأنه يتوسط بينه وبين الميت أنثى.'}]},

/* ===== القسم الثالث: الحساب والمسائل الخاصة ===== */
{nw:1,g:'القسم الثالث: الحساب والمسائل الخاصة',t:'أصول المسائل',s:'الأصول السبعة، وكيف نستخرج أصل المسألة، وجدول السهام',
 b:`<p><b>أصل المسألة</b> هو أصغر عدد صحيح يخرج منه نصيب كل وارث عدداً صحيحاً من السهام. وبه نحوّل الكسور إلى سهام يسهل جمعها وقسمتها.</p>
 <h3>الأصول السبعة</h3>
 <p>مخارج الفروض هي: 2، 3، 4، 6، 8، 12، 24. وهي <b>الأصول السبعة</b>. ولا يخرج أصل أي مسألة فيها فروض عن هذه الأصول (أما المسائل العائلة فيزيد أصلها بالعول، وقد أفردنا له درساً).</p>
 <div class="tbl"><table><tr><th>الأصل</th><th>الفروض التي تدخل فيه</th><th>مثال</th></tr>
 <tr><td class="num">2</td><td>النصف وحده (مع الباقي)</td><td>زوج وأخت شقيقة: 1 + 1</td></tr>
 <tr><td class="num">3</td><td>الثلث والثلثان</td><td>أب وأم: للأم 1 وللأب 2 (الباقي)</td></tr>
 <tr><td class="num">4</td><td>الربع مع النصف</td><td>زوج وابن: للزوج 1 وللابن 3</td></tr>
 <tr><td class="num">6</td><td>السدس مع الثلث أو الثلثين أو النصف</td><td>أم وبنت وأخ شقيق: 1 + 3 + 2</td></tr>
 <tr><td class="num">8</td><td>الثمن مع النصف</td><td>زوجة وابن: للزوجة 1 وللابن 7</td></tr>
 <tr><td class="num">12</td><td>الربع مع السدس أو الثلث أو الثلثين</td><td>زوج وأم وابن: 3 + 2 + 7</td></tr>
 <tr><td class="num">24</td><td>الثمن مع السدس أو الثلثين</td><td>زوجة وأب وأم وبنت: 3 + 5 + 4 + 12</td></tr></table></div>
 <h3>طريقة استخراجه (خطوة بخطوة)</h3>
 <ol><li>اكتب نصيب كل وارث من الفروض (مثل: الزوج 1/4، الأم 1/6).</li>
 <li>انظر في <b>مقامات</b> الفروض (4 و6)، وخذ أصغر عدد يقبل القسمة على كل مقام (المضاعف المشترك الأصغر): هنا 12. هذا هو أصل المسألة.</li>
 <li><b>سهم الوارث = نصيبه × أصل المسألة</b>: الزوج 1/4 × 12 = 3، والأم 1/6 × 12 = 2.</li>
 <li>العاصب يأخذ <b>الباقي</b> بعد الفروض: 12 − (3 + 2) = 7 للابن.</li>
 <li>تحقّق: مجموع السهام (3 + 2 + 7 = 12) يساوي الأصل.</li></ol>
 <h3>حالتان خاصتان</h3>
 <ul><li><b>لا صاحب فرض في المسألة</b> (الورثة كلهم عصبة): أصل المسألة هو <b>عدد الرؤوس</b>، والذكر برأسين والأنثى برأس. فابنان وبنت أصلها 5 (2 + 2 + 1).</li>
 <li><b>وارث واحد صاحب فرض ومعه عاصب</b> أو أكثر: الأصل هو مقام الفرض، ويأخذ العاصب الباقي. فزوجة وابن أصلها 8.</li></ul>
 <h3>اكتشاف النسب بين المقامات (اختصاراً)</h3>
 <p>إذا تماثل المقامان فالأصل أحدهما، وإذا تداخلا (أحدهما يقسم الآخر) فالأصل الأكبر منهما، وإذا توافقا (لهما قاسم مشترك) فالأصل حاصل ضرب أحدهما في وفق الآخر، وإذا تباينا فالأصل حاصل ضربهما. مثال التوافق: المقامان 4 و6 بينهما توافق بالنصف، فالأصل 4 × (6 ÷ 2) = 12. ومثال التباين: 3 و8 فالأصل 24.</p>
 <h3>مثال محلول بالجدول</h3>
 <p>زوجة وأب وأم وبنت. الأنصبة: الزوجة 1/8، الأم 1/6، الأب 1/6 + الباقي (تعصيباً)، البنت 1/2. المقامات 8 و6 و2 فالأصل 24.</p>
 <div class="tbl"><table><tr><th>الوارث</th><th>النصيب</th><th>الحساب</th><th>السهام من 24</th></tr>
 <tr><td>الزوجة</td><td>1/8</td><td>1/8 × 24</td><td class="num">3</td></tr>
 <tr><td>الأم</td><td>1/6</td><td>1/6 × 24</td><td class="num">4</td></tr>
 <tr><td>البنت</td><td>1/2</td><td>1/2 × 24</td><td class="num">12</td></tr>
 <tr><td>الأب</td><td>1/6 فرضاً + الباقي تعصيباً</td><td>4 + (24 − 19)</td><td class="num">5</td></tr>
 <tr><th>المجموع</th><th></th><th></th><th class="num">24</th></tr></table></div>
 <div class="note">بعد معرفة الأصل والسهام ننظر: إن زادت السهام على الأصل فالمسألة <b>عائلة</b> (درس العول)، وإن نقصت ولا عاصب فهي <b>ردّية</b> أو يبقى الباقي لبيت المال (درس الردّ)، وإن انكسرت السهام على الرؤوس احتجنا إلى <b>التصحيح</b> (درسه التالي).</div>`,
 e:[
 {t:'calc',h:{husband:1,mother:1,sons:1},m:'A',base:1,note:'زوج وأم وابن: استخرج الأصل ثم الأنصبة.'},
 {t:'calc',h:{father:1,mother:1},m:'A',base:1,note:'للأم الثلث وللأب الباقي.'},
 {t:'mcq',q:'أصل مسألة فيها الربع والسدس:',o:['12','24','6','8'],a:0,w:'المقامان 4 و6 بينهما توافق، فالأصل 4 × 3 = 12.'},
 {t:'mcq',q:'أصل مسألة فيها الثمن والسدس:',o:['12','24','8','48'],a:1,w:'المقامان 8 و6 بينهما توافق بالنصف: 8 × 3 = 24.'},
 {t:'mcq',q:'إذا كان الورثة ابنين وبنتاً فقط، فأصل المسألة:',o:['3','4','5','6'],a:2,w:'لا صاحب فرض، فالأصل عدد الرؤوس: 2 + 2 + 1 = 5.'}]},

{nw:1,t:'تصحيح المسائل (عند الانكسار)',s:'جزء السهم، والنسب الأربع، وجدول التصحيح',
 b:`<p><b>الانكسار</b> هو ألا تنقسم سهام فريق من الورثة على عدد رؤوسهم قسمة صحيحة، كأن يكون لثلاثة إخوة 7 سهام. و<b>التصحيح</b> هو تكبير المسألة بضربها في عدد مناسب (<b>جزء السهم</b>) حتى يصير لكل فرد عدد صحيح من السهام.</p>
 <h3>معنى الرؤوس</h3>
 <ul><li>الوارثون من جنس واحد يُحسب كل واحد منهم برأس (3 إخوة = 3 رؤوس).</li>
 <li>إذا اجتمع الذكور والإناث في العصبة (أبناء وبنات، إخوة وأخوات) فالذكر برأسين والأنثى برأس، لأن للذكر مثل حظ الأنثيين. فابنان وبنت = 5 رؤوس.</li>
 <li>الفريق هو الورثة الذين يشتركون في نصيب واحد (كالأبناء مع البنات).</li></ul>
 <h3>خطوات التصحيح</h3>
 <ol><li><b>أصّل المسألة</b> وأخرج السهام (وأجرِ العول أو الردّ إن لزم).</li>
 <li><b>قابل</b> سهام كل فريق بعدد رؤوسه. إن انقسمت بلا كسر (<b>انقسام</b>) فلا انكسار على هذا الفريق.</li>
 <li>إن لم تنقسم فانظر العلاقة بين السهام والرؤوس:
   <ul><li><b>توافق</b> (لهما قاسم مشترك أكبر من 1): نأخذ <b>وفق الرؤوس</b>، أي الرؤوس ÷ القاسم.</li>
   <li><b>تباين</b> (لا قاسم مشترك غير 1): نأخذ <b>الرؤوس كلها</b>.</li></ul></li>
 <li>إن انكسرت على فريق واحد فالعدد المأخوذ هو <b>جزء السهم</b>. وإن انكسرت على أكثر من فريق قارن بين الأعداد المأخوذة <b>فيما بينها</b> بالنسب الأربع:
 <div class="tbl"><table><tr><th>النسبة بين العددين</th><th>متى</th><th>ما نأخذه</th><th>مثال</th></tr>
 <tr><td>تماثل</td><td>العددان متساويان</td><td>أحدهما</td><td>2 و2 ← 2</td></tr>
 <tr><td>تداخل</td><td>الأصغر يقسم الأكبر</td><td>الأكبر</td><td>2 و4 ← 4</td></tr>
 <tr><td>توافق</td><td>لهما قاسم مشترك</td><td>أحدهما × وفق الآخر</td><td>4 و6 ← 4 × 3 = 12</td></tr>
 <tr><td>تباين</td><td>لا قاسم مشترك</td><td>حاصل ضربهما</td><td>2 و5 ← 10</td></tr></table></div></li>
 <li><b>جزء السهم</b> هو الناتج النهائي. نضرب فيه <b>أصل المسألة</b> (بعد العول أو الردّ) فتصحّ المسألة، ونضرب فيه <b>سهام كل وارث</b>.</li>
 <li><b>سهم الفرد</b> = سهام الفريق بعد التصحيح ÷ رؤوسه (× 2 للذكر في الفريق المختلط).</li>
 <li>تحقّق: مجموع السهام بعد التصحيح = المسألة المصحَّحة.</li></ol>
 <h3>كيف نقرأ جدول التصحيح؟</h3><p>الجدول في كل مثال أدناه بأربع مراحل متتابعة تُقرأ من اليمين إلى اليسار: <b>(١) المسألة الأصلية</b> بسهام كل فريق، ثم <b>(٢) الانكسار</b> وفيه نقسم سهام الفريق على رؤوسه (والخلية الحمراء تدل على انكسار)، ثم <b>(٣) التصحيح</b> وفيه نضرب السهام في جزء السهم (الخلية الصفراء)، ثم <b>(٤) القسمة النهائية</b> وفيها نقسم السهام الجديدة على الرؤوس فنحصل على سهم كل فرد (الخلية الخضراء).</p><h3>الأمثلة</h3><p><b>1) انقسام (لا انكسار): أب وأم وبنتان.</b> البنتان رأسان وسهامهما 4، و4 ÷ 2 = 2 قسمة صحيحة، فلا تصحيح.</p>[[TASH:{"h":{"father":1,"mother":1,"daughters":2}}]]<p><b>2) توافق بين السهام والرؤوس: زوجة وستة إخوة أشقاء.</b> سهام الإخوة 3 ورؤوسهم 6، والقاسم المشترك 3، فنأخذ وفق الرؤوس 6 ÷ 3 = 2.</p>[[TASH:{"h":{"wives":1,"fb":6}}]]<p><b>3) تباين بين السهام والرؤوس: أم وأربعة إخوة أشقاء.</b> سهام الإخوة 5 ورؤوسهم 4، ولا قاسم مشترك بينهما، فنأخذ الرؤوس كلها 4.</p>[[TASH:{"h":{"mother":1,"fb":4}}]]<p><b>4) فريق مختلط (ذكور وإناث): زوجة وابنان وبنت.</b> رؤوس الأولاد: الابنان 4 والبنت 1، فالمجموع 5. وسهامهم 7 لا تنقسم على 5، فنأخذ 5.</p>[[TASH:{"h":{"wives":1,"sons":2,"daughters":1}}]]<p><b>5) فريقان منكسران، العددان متماثلان: زوجتان وأم وأخوان شقيقان.</b> الزوجتان تأخذان 2 والأخوان 2، والعددان 2 و2 متماثلان فنكتفي بأحدهما.</p>[[TASH:{"h":{"wives":2,"mother":1,"fb":2}}]]<p><b>6) فريقان منكسران، العددان متداخلان: زوجتان وأم وأربعة إخوة.</b> الزوجتان 2 والإخوة 4، و2 داخل في 4 فنأخذ الأكبر 4.</p>[[TASH:{"h":{"wives":2,"mother":1,"fb":4}}]]<p><b>7) فريقان منكسران، العددان متباينان: زوجتان وأم وخمسة إخوة.</b> الزوجتان 2 والإخوة 5، ولا قاسم مشترك بينهما، فنضرب 2 × 5 = 10.</p>[[TASH:{"h":{"wives":2,"mother":1,"fb":5}}]]<p><b>8) فريقان منكسران، العددان متوافقان: أربع زوجات وأم وستة إخوة.</b> الزوجات 4 والإخوة 6، والقاسم المشترك 2، فنضرب أحدهما في وفق الآخر: 4 × 3 = 12.</p>[[TASH:{"h":{"wives":4,"mother":1,"fb":6}}]]<p><b>9) التصحيح بعد العول: زوجة وأم وخمس أخوات شقيقات.</b> عالت المسألة من 12 إلى 13، ونقارن سهام الأخوات 8 برؤوسهن 5 بعد العول فتباينا، فنأخذ 5.</p>[[TASH:{"h":{"wives":1,"mother":1,"fs":5}}]]<div class="note"><b>أخطاء شائعة:</b> مقارنة السهام بالرؤوس قبل العول؛ ونسيان أن الذكر برأسين؛ وضرب السهام في عدد الرؤوس بدل جزء السهم؛ ونسيان ضرب سهام الوارث الفرد الذي لا انكسار عليه (كالأم في الأمثلة أعلاه) في جزء السهم؛ ومقارنة الأعداد الناتجة من الفريقين بالنسب الأربع قبل أخذ وفق الرؤوس. وللتجربة افتح التمارين وانقر «افتح في الحاسبة» فيظهر جدول التصحيح.</div>`,
 e:[
 {t:'mcq',q:'فريق سهامه 3 ورؤوسه 6. العلاقة بينهما:',o:['انقسام','توافق','تباين','تماثل'],a:1,w:'القاسم المشترك 3، فهو توافق، ونأخذ وفق الرؤوس: 6 ÷ 3 = 2.'},
 {t:'mcq',q:'فريق سهامه 5 ورؤوسه 4. العدد الذي نأخذه للتصحيح:',o:['1','4','5','20'],a:1,w:'متباينان فنأخذ الرؤوس كلها: 4.'},
 {t:'mcq',q:'العددان الناتجان 2 و4، فجزء السهم:',o:['2','4','6','8'],a:1,w:'2 داخل في 4 (تداخل)، فنأخذ الأكبر 4.'},
 {t:'mcq',q:'زوجة وأم وخمسة إخوة أشقاء: تصحّ المسألة من:',o:['12','24','60','72'],a:2,w:'الأصل 12 والإخوة 7 سهام على 5 رؤوس تباين، فجزء السهم 5: 12 × 5 = 60.'},
 {t:'mcq',q:'ننظر في الانكسار:',o:['قبل العول أو الردّ','بعد العول أو الردّ','قبل استخراج الأصل','بعد حساب المبالغ'],a:1,w:'نقارن السهام بعد العول أو الردّ (أي من الأصل الجديد) بالرؤوس.'},
 {t:'calc',h:{wives:2,mother:1,fb:2},m:'A',base:1,note:'تصحّ من 24: انقر «افتح في الحاسبة» لترى جدول التصحيح.'},
 {t:'calc',h:{wives:1,mother:1,fb:4},m:'A',base:1,note:'تباين: جزء السهم 4.'}]},

{nw:1,t:'العول',s:'متى تعول المسألة، وكيف ينقص الجميع، والأصول التي تعول',
 b:`<p><b>العول لغةً:</b> الارتفاع والزيادة. و<b>اصطلاحاً:</b> زيادة سهام الفروض على أصل المسألة، فيُزاد في الأصل ليتسع للفروض كلها، ويدخل النقص على جميع أصحاب الفروض بنسبة سهامهم.</p>
 <h3>متى تكون المسألة عائلة؟</h3>
 <p>إذا زاد مجموع سهام الفروض على أصل المسألة، أي زاد مجموع الفروض على الواحد الصحيح، <b>ولم يوجد عاصب</b> يأخذ الباقي. فالعول لا يكون إلا في مسائل أصحاب الفروض. وإذا وُجد عاصب فهو يأخذ الباقي، ولا يكون بعد الفروض ما يُعال به.</p>
 <h3>الأصول التي تعول</h3>
 <div class="tbl"><table><tr><th>الأصل</th><th>يعول إلى</th></tr>
 <tr><td class="num">6</td><td>7 و8 و9 و10</td></tr>
 <tr><td class="num">12</td><td>13 و15 و17</td></tr>
 <tr><td class="num">24</td><td>27 فقط</td></tr></table></div>
 <p>أما الأصول 2 و3 و4 و8 فلا تعول أبداً.</p>
 <h3>خطوات حل المسألة العائلة</h3>
 <ol><li>استخرج الأصل والسهام كما في درس الأصول.</li>
 <li>اجمع السهام. إن زادت على الأصل فالمسألة عائلة.</li>
 <li>اجعل <b>مجموع السهام هو أصل المسألة الجديد</b> (العائل).</li>
 <li>نصيب كل وارث = سهمه ÷ العائل (بدل سهمه ÷ الأصل).</li>
 <li>انظر بعد ذلك في الانكسار على العائل (درس التصحيح).</li>
 <li>تحقّق: مجموع الأنصبة = 1.</li></ol>
 <h3>أمثلة محلولة بالجداول</h3>
 <p><b>1) من 6 إلى 7:</b> زوج وأخت شقيقة وأم الأم. للزوج النصف 3، وللأخت الشقيقة النصف 3، ولأم الأم السدس 1. المجموع 7 > 6.</p>
 <div class="tbl"><table><tr><th>الوارث</th><th>النصيب</th><th>السهام من 6</th><th>بعد العول من 7</th></tr>
 <tr><td>الزوج</td><td>1/2</td><td class="num">3</td><td>3/7</td></tr>
 <tr><td>الأخت الشقيقة</td><td>1/2</td><td class="num">3</td><td>3/7</td></tr>
 <tr><td>أم الأم</td><td>1/6</td><td class="num">1</td><td>1/7</td></tr>
 <tr><th>المجموع</th><th></th><th class="num">7</th><th>7/7 = 1</th></tr></table></div>
 <p><b>2) من 6 إلى 8:</b> زوج وأختان شقيقتان وأم. للزوج 3، وللأختين الثلثان 4، وللأم السدس 1 (لوجود إخوة). المجموع 8 فتعول إلى 8: للزوج 3/8، وللأختين 4/8 = 1/2، وللأم 1/8.</p>
 <p><b>3) من 6 إلى 9:</b> زوج وأختان شقيقتان وأختان لأم. للزوج 3، وللشقيقتين 4، ولأختين لأم الثلث 2. المجموع 9: الزوج 3/9 = 1/3، والشقيقتان 4/9، والأختان لأم 2/9.</p>
 <p><b>4) من 6 إلى 10:</b> زوج وأختان شقيقتان وأختان لأم وأم: السهام 3 + 4 + 2 + 1 = 10.</p>
 <p><b>5) من 12 إلى 13:</b> زوج وبنتان وأم. للزوج الربع 3، وللبنتين الثلثان 8، وللأم السدس 2. المجموع 13: الزوج 3/13، والبنتان 8/13، والأم 2/13.</p>
 <p><b>6) من 12 إلى 15:</b> زوج وبنتان وأبوان: الزوج 3، والبنتان 8، والأب 2، والأم 2. المجموع 15: الزوج 3/15 = 1/5، والبنتان 8/15، ولكل من الأبوين 2/15.</p>
 <p><b>7) من 12 إلى 17:</b> زوجة وأختان شقيقتان وأم وأختان لأم: الزوجة 3، والشقيقتان 8، والأم 2، والأختان لأم 4. المجموع 17.</p>
 <p><b>8) من 24 إلى 27:</b> زوجة وبنتان وأبوان: الزوجة الثمن 3، والبنتان الثلثان 16، ولكل من الأبوين السدس 4. المجموع 27. وتُسمى «المنبرية» عند كثير من الفرضيين.</p>
 <div class="tbl"><table><tr><th>الوارث</th><th>النصيب</th><th>السهام من 24</th><th>بعد العول من 27</th></tr>
 <tr><td>الزوجة</td><td>1/8</td><td class="num">3</td><td>3/27 = 1/9</td></tr>
 <tr><td>البنتان</td><td>2/3</td><td class="num">16</td><td>16/27</td></tr>
 <tr><td>الأب</td><td>1/6</td><td class="num">4</td><td>4/27</td></tr>
 <tr><td>الأم</td><td>1/6</td><td class="num">4</td><td>4/27</td></tr>
 <tr><th>المجموع</th><th></th><th class="num">27</th><th>27/27 = 1</th></tr></table></div>
 <h3>العول والتصحيح</h3>
 <p>إذا انكسرت السهام على الرؤوس بعد العول فنصحّح على الأصل العائل: زوجة وأم وخمس أخوات شقيقات: الأصل 12، وتعول إلى 13، والأخوات 8 سهام على 5 رؤوس تباين، فجزء السهم 5 وتصحّ من 65.</p>`,
 e:[
 {t:'calc',h:{husband:1,fs:2,mother:1},m:'A',base:1,note:'مسألة عائلة. أصل المسألة بعد العول هو 8.'},
 {t:'calc',h:{husband:1,daughters:2,mother:1},m:'A',base:1,note:'تعول من 12 إلى 13.'},
 {t:'calc',h:{wives:1,daughters:2,father:1,mother:1},m:'A',base:1,note:'المنبرية: من 24 إلى 27.'},
 {t:'mcq',q:'الأصل الذي لا يعول أبداً:',o:['6','12','24','8'],a:3,w:'الأصول التي تعول هي 6 و12 و24 فقط.'},
 {t:'mcq',q:'زوج وبنتان وأبوان: تعول المسألة من 12 إلى:',o:['13','15','17','27'],a:1,w:'3 + 8 + 2 + 2 = 15.'},
 {t:'mcq',q:'يدخل النقص في العول على:',o:['الزوجين فقط','البنات فقط','جميع أصحاب الفروض بنسبة سهامهم','العصبة فقط'],a:2,w:'العول نقص يعمّ أصحاب الفروض جميعاً بنسبة سهامهم.'}]},

{nw:1,t:'الردّ',s:'متى يُردّ الباقي، وعلى من، وكيف يتغير أصل المسألة',
 b:`<p><b>الردّ لغةً:</b> الإعادة والإرجاع. و<b>اصطلاحاً:</b> إعطاء ما بقي من التركة بعد الفروض لأصحاب الفروض بنسبة فروضهم، إذا لم يوجد عاصب.</p>
 <h3>الحكم</h3>
 <p>على قول المتأخرين من المالكية: إذا بقي شيء بعد الفروض ولا عاصب، <b>يُردّ</b> الباقي على أصحاب الفروض غير الزوجين بنسبة فروضهم، ولا يُصرف إلى بيت المال.</p>
 <p>وفي الحاسبة اختر «صيغة المتأخرين» ليظهر الردّ في الجدول والنتيجة.</p>
 <h3>ما تقوله المصادر المالكية، وما يثبت منها وما لا يثبت</h3>
 <ul>
 <li><b>أصل المذهب: لا ردّ.</b> ذكر ابن رشد في «بداية المجتهد» أن زيد بن ثابت لا يقول بالردّ ويجعل الفاضل في بيت المال، وبه قال مالك والشافعي، وأن جلّ الصحابة على الردّ ما عدا الزوجين. ونقل القرافي في «الذخيرة» (كتاب الفرائض، الباب الثامن، المسألة الثانية) أن زيداً ومالكاً والشافعي منعوا الردّ على غير الزوجين، واحتجّ لذلك بأن آيات الفروض قدّرت الأنصبة وبأن الردّ يبطل حق بيت المال. وفي «التاج والإكليل» عند قول خليل: «ثم بيت المال ولا يرد ولا يدفع لذوي الأرحام»: بيت المال عند عدم العصبة يأخذ ما بقي بعد الفروض، ونُقل عن الطرطوشي أن الفاضل يُردّ لبيت المال.</li>
 <li><b>خلاف داخل الأصل نفسه:</b> قال أشهب: لا بد لكل ميت من وارث بعينه، فيُوقف المال فإن يُئس منه تُصدّق به. وقال إسماعيل القاضي: يُجعل في بيت المال، وصحّحه ابن الكاتب (التاج والإكليل). وعن ابن القاسم أن من مات ولا وارث له يُتصدّق بماله إلا أن يكون الإمام كعمر بن عبد العزيز (القوانين الفقهية، نقلاً عن أسهل المدارك).</li>
 <li><b>قول المتأخرين: الردّ عند عدم انتظام بيت المال.</b> في «أسهل المدارك» للكشناوي (ج3 ص301 و330) عن الدردير: عدم الردّ هو المشهور في المذهب، لكن الذي اعتمده المتأخرون الردّ على ذوي السهام، فإن لم يكن فعلى ذوي الأرحام، ويُردّ على كل ذي سهم بقدر ما ورث <b>إلا الزوج والزوجة فلا ردّ عليهما</b> (وعبّر الدردير بـ«إجماعاً»). وفيه عن البحيري (عن عيون المسائل) اتفاق شيوخ المذهب بعد المائتين على توريث ذوي الأرحام والردّ على ذوي السهام لعدم انتظام بيت المال، وفيه أيضاً قول بالتصدق بالمال إذا لم ينتظم بيت المال. وفي التاج والإكليل عن «بعض أصحابنا» الأمر نفسه: بيت المال إن كان الإمام عدلاً وإلا فالردّ على ذوي السهام. وفي القوانين الفقهية (نقلاً عن الكشناوي ص301) أن الطرطوشي حكى هذا عن المذهب. وفي مقال د. أحمد البهي (ع 79، ص 560-562) أن العمل والفتوى اليوم عند المالكية على الردّ، ناقلاً عن ابن يونس أنه لو أدرك مالك وأصحابه زماننا لجعلوا الميراث لذوي الأرحام إذا انفردوا أو الردّ على من يجب له الردّ من ذوي السهام.</li>
 <li><b>طريقة العمل:</b> في «أسهل المدارك» (ص334-335) عن الصاوي والشنشوري أن مسائل الردّ التي لا زوج فيها كلها من ستة (تُقتطع منها)، وإذا وُجد أحد الزوجين أُخذ فرضه من مخرجه ثم قُسم الباقي على من يُردّ عليه؛ وأصول مسائل الردّ ثمانية: 2 و3 و4 و5 و8 و16 و32 و40. وكل هذه الأصول تطابق حساب الحاسبة (انظر «التوثيق»).</li>
  <li><b>شرح الزرقاني على مختصر خليل وحاشية البناني (ج8 ص375-377):</b> يقرر الزرقاني أن بيت المال وارث بالتعصيب وهو المشهور، «منتظماً أو غير منتظم»، فلا يُردّ على ذوي السهام بل يُدفع الباقي إلى بيت المال، ثم يورد قولاً منسوباً إلى «علي» بأنه يُردّ على كل وارث بقدر ما ورث سوى الزوج والزوجة «فلا يرد عليهما إجماعاً». وفي حاشية البناني عن الحطاب: الذي ذكره غير واحد عن المذهب تقييد بيت المال بأن يصرفه الوالي في وجوهه، وإلا تُصدِّق به، وقيل لذوي الأرحام (نصّ عليه ابن عرفة عن الطرطوشي وعن الباجي عن ابن القاسم). وفيها عن البحيري ما سبق من اتفاق شيوخ المذهب بعد المائتين، ثم قول الطرطوشي إنه ينبغي تقييد «الأمرين» بأن يكون الإمام عدلاً (ولعل المراد بالأمرين عدم الردّ وعدم توريث ذوي الأرحام، وهذا استنتاج من السياق لأن النص مقطوع بين صفحتين).</li>
</ul>
 <div class="note"><b>ما بقي غير محسوم:</b> (1) الدردير والصاوي متأخرون، ولم يصلنا نصّ من المتقدمين يستبعد الزوجين، وقد كرّر الزرقاني (ص375) عبارة «إجماعاً» نفسها؛ وقد نقل القرافي نفسه أن عثمان وجابر بن زيد قالا بالردّ على الزوجين، ونقل ابن يونس الإجماع على خلافه، فاستبعادهما عند المالكية معتمد لكن دعوى الإجماع فيه محلّ نظر. (2) جدول الأصول المذكورة (2 إلى 40) منقول عن الشنشوري، وهو شرح على الرحبية (شافعي)، فهو شاهد حسابي لا نصّ مالكي في الحكم. (3) ما بعد الردّ: يرى الدردير أن ذوي الأرحام يرثون عند عدم ذي سهم يُردّ عليه، وهذا ما تُنبّه إليه الحاسبة فقط ولا تحسبه. (4) «بعد المائتين» لم تُحدَّد في النص بالهجري أو غيره، و«بعض أصحابنا» في التاج والإكليل لم يُسمَّ فيه، ويُنسب المعنى ذاته (تقييد الأمرين بعدالة الإمام) إلى الطرطوشي في القوانين الفقهية وفي حاشية البناني، فالتطابق راجح لكن التاج نفسه لم يصرّح بالاسم. ولذلك تُعدّ «صيغة المتأخرين» في الحاسبة قول المتأخرين المعتمد في أصله، مع النظر في «التوثيق» لحالات الاختبار المنسوبة لكل مصدر.</div>
 <h3>شروط الردّ</h3>
 <ol><li>وجود صاحب فرض على الأقل.</li><li>عدم وجود عاصب (وإلا أخذ الباقي).</li><li>وجود فاضل عن الفروض (أي أن مجموع السهام أقل من الأصل).</li></ol>
 <h3>من يُردّ عليه؟</h3>
 <p>أصحاب الفروض كلهم إلا الزوجين (الزوج والزوجة)، وإلا الأب والجد لأنهما عصبة. فيُردّ على البنت وبنت الابن والأم والجدة والأخت والإخوة لأم، ونحوهم.</p>
 <h3>الحالات وطريقة الحل</h3>
 <p><b>الحالة الأولى: صنف واحد ممن يُردّ عليهم ولا زوج:</b> تُقسم التركة بينهم بحسب رؤوسهم. فأختان لأم: لكل واحدة 1/2.</p>
 <p><b>الحالة الثانية: صنفان فأكثر ولا زوج:</b> يصير أصل المسألة هو <b>مجموع سهامهم</b> (بعد اختصارها إن أمكن). مثال: بنت وأم. الأصل 6: للبنت 3 وللأم 1، والمجموع 4 وبقي 2. فنجعل الأصل 4: للبنت 3/4 وللأم 1/4.</p>
 <div class="tbl"><table><tr><th>الوارث</th><th>النصيب</th><th>السهام من 6</th><th>بعد الردّ من 4</th></tr>
 <tr><td>البنت</td><td>1/2</td><td class="num">3</td><td>3/4</td></tr>
 <tr><td>الأم</td><td>1/6</td><td class="num">1</td><td>1/4</td></tr>
 <tr><th>المجموع</th><th></th><th class="num">4 (وبقي 2)</th><th class="num">4/4 = 1</th></tr></table></div>
 <p>ومثال آخر: أم وأختان لأم. الأم 1/6 (سهم 1) والأختان 1/3 (سهمان)، والمجموع 3 من 6. فيصير الأصل 3: للأم 1/3، وللأختين لأم 2/3.</p>
 <p><b>الحالة الثالثة: مع أحد الزوجين.</b> الزوج أو الزوجة لا يُردّ عليه، فنحلّ مسألتين:</p>
 <ol><li><b>مسألة الزوج:</b> نخرج له فرضه من أصل مناسب، ونعرف ما بقي بعده.</li>
 <li><b>مسألة الردّ:</b> نقسم ما بقي على من يُردّ عليهم بنسبة سهامهم (كما في الحالة الثانية).</li>
 <li>نقارن الباقي بعد فرض الزوج بمجموع سهام الردّ: <b>انقسام</b> (يقبل القسمة) فالأصل كما هو، أو <b>توافق</b> أو <b>تباين</b> فنضرب أصل مسألة الزوج في العدد المناسب.</li></ol>
 <p><b>مثال (انقسام):</b> زوج وبنت. للزوج الربع، وللبنت النصف، والباقي ربع. أصل المسألة 4: للزوج 1 وللبنت 2، والباقي 1 لا يُردّ على الزوج. نقسم الباقي على سهام الردّ وهي 1 (البنت وحدها): 1 ÷ 1 انقسام. فيأخذ الزوج 1 من 4 (الربع)، وتأخذ البنت 3 من 4 (3/4).</p>
 <p><b>مثال (تباين):</b> زوجة وبنت وأم. الأصل 24: للزوجة 3، وللبنت 12، وللأم 4، والمجموع 19 والباقي 5. نخرج مسألة الزوجة: لها الثمن 1 من 8، والباقي 7. سهام الردّ للبنت والأم: 12 و4 تُختصر بالقسمة على 4 فتصير 3 و1، ومجموعها 4. والباقي 7 مع 4 متباينان، فنضرب أصل 8 في 4 فتصير 32: للزوجة 4، وللأم 7 (1 × 7)، وللبنت 21 (3 × 7). ومجموع السهام 4 + 7 + 21 = 32.</p>
 <div class="tbl"><table><tr><th>الوارث</th><th>السهام من 24</th><th>بعد الردّ من 32</th><th>النصيب</th></tr>
 <tr><td>الزوجة</td><td class="num">3</td><td class="num">4</td><td>1/8</td></tr>
 <tr><td>الأم</td><td class="num">4</td><td class="num">7</td><td>7/32</td></tr>
 <tr><td>البنت</td><td class="num">12</td><td class="num">21</td><td>21/32</td></tr>
 <tr><th>المجموع</th><th class="num">19</th><th class="num">32</th><th>32/32 = 1</th></tr></table></div>
 <p>فمن بقي له فرضه الثابت (الزوجة 1/8) لا يتغير نصيبه، ويقتسم من يُردّ عليهم الباقي بنسبة فروضهم.</p>
 <h3>الفرق بين الردّ والعول</h3>
 <div class="tbl"><table><tr><th></th><th>العول</th><th>الردّ</th></tr>
 <tr><td>سبب المسألة</td><td>الفروض تزيد على الأصل</td><td>الفروض تنقص عن الأصل ولا عاصب</td></tr>
 <tr><td>الأثر على الأصل</td><td>يزيد (الأصل = مجموع السهام)</td><td>ينقص (الأصل = مجموع سهام من يُردّ عليهم)</td></tr>
 <tr><td>الأثر على الورثة</td><td>ينقص نصيب كل صاحب فرض</td><td>يزيد نصيب من يُردّ عليهم</td></tr></table></div>`,
 e:[
 {t:'calc',h:{daughters:1,mother:1},m:'B',base:1,note:'صيغة المتأخرين: يُردّ الباقي بنسبة السهام 3 : 1.'},
 {t:'calc',h:{husband:1,daughters:1},m:'B',base:1,note:'لا يُردّ على الزوج.'},
 {t:'mcq',q:'من لا يُردّ عليه من أصحاب الفروض؟',o:['البنت','الأم','الزوج أو الزوجة','الأخت لأم'],a:2,w:'الردّ لأصحاب الفروض غير الزوجين.'},
 {t:'mcq',q:'بنت وأم: أصل المسألة بعد الردّ:',o:['6','4','3','2'],a:1,w:'السهام 3 و1، فمجموعها 4، وهو الأصل الجديد.'},
 {t:'mcq',q:'على قول المتأخرين من المالكية إذا بقي شيء بعد الفروض ولا عاصب:',o:['يُردّ على أصحاب الفروض غير الزوجين','يُعطى للزوج','يُقسم بالتساوي على كل الورثة','يُوقف دائماً'],a:0,w:'يُردّ الباقي على أصحاب الفروض غير الزوجين بنسبة فروضهم.'}]},

{t:'الجد والإخوة (مذهب زيد)',s:'جدول الأحظّ للجد: المقاسمة، أو ثلث الباقي، أو سدس المال',
 b:`<p>إذا اجتمع الجد (أبو الأب) مع الإخوة الأشقاء أو لأب، فالمالكية على مذهب <b>زيد بن ثابت</b>: لا يحجب الجد الإخوة، بل يُعطى <b>الأحظّ</b> له، أي <b>الأكبر</b> مما يأتي من الاحتمالات. والمطلوب منا أن نحسبها كلها ثم نختار أكبرها.</p>
 <h3>الاحتمالات التي نقارن بينها</h3>
 <div class="tbl"><table><tr><th>الاحتمال</th><th>معناه</th><th>طريقة حسابه</th><th>متى يدخل في المقارنة</th></tr>
 <tr><td><b>1) المقاسمة</b></td><td>يقتسم الجد الباقي مع الإخوة كأنه أخ</td><td>الباقي × 2 ÷ (2 + رؤوس الإخوة)</td><td>دائماً</td></tr>
 <tr><td><b>2) ثلث الباقي</b></td><td>ثلث ما بقي بعد أصحاب الفروض</td><td>الباقي ÷ 3</td><td>دائماً (وإن لم يوجد صاحب فرض فهو ثلث جميع المال)</td></tr>
 <tr><td><b>3) سدس جميع المال</b></td><td>سدس التركة كلها</td><td><span dir="ltr">1 ÷ 6</span></td><td>عند وجود صاحب فرض في المسألة</td></tr></table></div>
 <p>رؤوس الإخوة: الأخ برأسين والأخت برأس (للذكر مثل حظ الأنثيين)، ويُحسب الجد في المقاسمة برأسين لأنه كأخ ذكر. فجد مع أخوين: 2 + 4 = 6 رؤوس، فللجد 2/6 = 1/3 من الباقي.</p>
 <h3>خطوات الحل</h3>
 <ol><li>أعطِ أصحاب الفروض فروضهم (إن وُجدوا) واحسب <b>الباقي</b> بعدهم.</li>
 <li>احسب <b>المقاسمة</b>: الباقي × 2 ÷ (2 + رؤوس الإخوة).</li>
 <li>احسب <b>ثلث الباقي</b>، ثم <b>سدس المال</b> (إن وُجد صاحب فرض).</li>
 <li><b>قارن</b> القيم الثلاث (حوّلها إلى مقام واحد أو إلى نسبة مئوية).</li>
 <li>يأخذ الجد <b>الأكبر</b> منها، ويأخذ الإخوة ما بقي بعده.</li>
 <li>تحقّق أن المجموع يساوي الواحد.</li></ol>
 <h3>الأمثلة في جدول واحد: المقارنة وما يأخذه الجد</h3>
 <p>الخلية المظلَّلة بالأخضر مع علامة ✓ هي <b>أكبر</b> القيم في الصف، فهي الأحظّ للجد. وإن لم يكن في المسألة صاحب فرض فالباقي = 1 ويكون العمود الثاني «ثلث المال»، ولا يدخل سدس المال في المقارنة.</p>
 <div class="tbl"><table><tr><th>المسألة</th><th>الباقي بعد الفروض</th><th>رؤوس الإخوة</th><th>1) المقاسمة<br><span class="small">الباقي × 2 ÷ (2 + الرؤوس)</span></th><th>2) ثلث الباقي أو المال<br><span class="small">الباقي ÷ 3</span></th><th>3) سدس المال<br><span class="small">1 ÷ 6</span></th><th>نصيب الجد (الأكبر)</th><th>ما يبقى لبقية الورثة</th></tr>
 <tr><td><b>جد وأخ</b></td><td class="num">1</td><td class="num">2</td><td class="num" style="background:#e6f4ea;font-weight:700">1/2 ✓</td><td class="num" >1/3</td><td class="num" >—</td><td class="num"><b>1/2</b></td><td>الأخ 1/2</td></tr>
 <tr><td><b>جد وأخت</b></td><td class="num">1</td><td class="num">1</td><td class="num" style="background:#e6f4ea;font-weight:700">2/3 ✓</td><td class="num" >1/3</td><td class="num" >—</td><td class="num"><b>2/3</b></td><td>الأخت 1/3</td></tr>
 <tr><td><b>جد وأخوان</b></td><td class="num">1</td><td class="num">4</td><td class="num" style="background:#e6f4ea;font-weight:700">1/3 ✓</td><td class="num" style="background:#e6f4ea;font-weight:700">1/3 ✓</td><td class="num" >—</td><td class="num"><b>1/3</b></td><td>الأخوان 2/3 (لكل أخ 1/3)</td></tr>
 <tr><td><b>جد وثلاثة إخوة</b></td><td class="num">1</td><td class="num">6</td><td class="num" >1/4</td><td class="num" style="background:#e6f4ea;font-weight:700">1/3 ✓</td><td class="num" >—</td><td class="num"><b>1/3</b></td><td>الإخوة 2/3 (لكل أخ 2/9)</td></tr>
 <tr><td><b>جد وخمسة إخوة وجدة</b></td><td class="num">5/6</td><td class="num">10</td><td class="num" >5/36</td><td class="num" style="background:#e6f4ea;font-weight:700">5/18 ✓</td><td class="num" >1/6</td><td class="num"><b>5/18</b></td><td>الجدة 1/6، والإخوة 5/9 (لكل أخ 1/9)</td></tr>
 <tr><td><b>زوج وأم وجد وأخوان</b></td><td class="num">1/3</td><td class="num">4</td><td class="num" >1/9</td><td class="num" >1/9</td><td class="num" style="background:#e6f4ea;font-weight:700">1/6 ✓</td><td class="num"><b>1/6</b></td><td>الزوج 1/2، والأم 1/6، والأخوان 1/6 (لكل أخ 1/12)</td></tr>
 <tr><td><b>زوج وجد وأخ</b></td><td class="num">1/2</td><td class="num">2</td><td class="num" style="background:#e6f4ea;font-weight:700">1/4 ✓</td><td class="num" >1/6</td><td class="num" >1/6</td><td class="num"><b>1/4</b></td><td>الزوج 1/2، والأخ 1/4</td></tr></table></div>
 <h3>تفصيل حساب الأمثلة</h3>
 <ul>
 <li><b>جد وأخ:</b> رؤوس الإخوة 2. المقاسمة <span dir="ltr">1 × 2 ÷ (2 + 2) = 1/2</span> وهي أكبر من ثلث المال 1/3.</li>
 <li><b>جد وأخت:</b> رؤوس الإخوة 1. المقاسمة <span dir="ltr">1 × 2 ÷ (2 + 1) = 2/3</span> وهي أكبر من 1/3، فللأخت 1/3.</li>
 <li><b>جد وأخوان:</b> رؤوس الإخوة 4. المقاسمة <span dir="ltr">1 × 2 ÷ 6 = 1/3</span> وتساوي ثلث المال، فلا فرق بينهما.</li>
 <li><b>جد وثلاثة إخوة:</b> رؤوس الإخوة 6. المقاسمة <span dir="ltr">1 × 2 ÷ 8 = 1/4</span> وهي أقل من ثلث المال 1/3، فيأخذ الجد الثلث.</li>
 <li><b>جد وخمسة إخوة وجدة:</b> للجدة 1/6 فالباقي 5/6، ورؤوس الإخوة 10. المقاسمة <span dir="ltr">5/6 × 2 ÷ 12 = 5/36</span>، وثلث الباقي <span dir="ltr">5/6 ÷ 3 = 5/18</span>، وسدس المال 1/6 = 3/18. الأكبر ثلث الباقي. والتحقق: <span dir="ltr">5/18 + 3/18 + 10/18 = 1</span>.</li>
 <li><b>زوج وأم وجد وأخوان:</b> للزوج 1/2 وللأم 1/6 (لوجود إخوة)، فالفروض 2/3 والباقي 1/3. المقاسمة <span dir="ltr">1/3 × 2 ÷ 6 = 1/9</span>، وثلث الباقي <span dir="ltr">1/3 ÷ 3 = 1/9</span>، وسدس المال 1/6 وهو الأكبر. والتحقق: <span dir="ltr">1/2 + 1/6 + 1/6 + 1/6 = 1</span>.</li>
 <li><b>زوج وجد وأخ:</b> الباقي بعد الزوج 1/2. المقاسمة <span dir="ltr">1/2 × 2 ÷ 4 = 1/4</span>، وثلث الباقي 1/6، وسدس المال 1/6. الأكبر المقاسمة. والتحقق: <span dir="ltr">1/2 + 1/4 + 1/4 = 1</span>.</li>
 </ul>
 <h3>ضابط حسابي يساعد على التوقع (استنتاج من الحساب)</h3>
 <ul><li><b>المقاسمة وثلث الباقي:</b> تساوي المقاسمة ثلث الباقي إذا كانت رؤوس الإخوة 4 (كأخوين). فإن كانت رؤوس الإخوة أقل من 4 فالمقاسمة أحظّ، وإن كانت أكثر من 4 فثلث الباقي أحظّ.</li>
 <li><b>سدس المال:</b> يكون أحظّ عندما يكثر الفروض فيقلّ الباقي، حتى يصير ثلث الباقي أقل من سدس المال (أي إذا زاد مجموع الفروض على النصف) وتكون المقاسمة أقل منه أيضاً.</li></ul>
 <p class="small">هذا الضابط مأخوذ من المقارنة الحسابية للقيم أعلاه، فاحسب القيم الثلاث دائماً ولا تكتفِ به.</p>
 <h3>حالة خاصة: سقوط الأخ مع الجد (المالكية وشبه المالكية)</h3>
 <p>صورتها: <b>زوج وأم وجد وأخ واحد، ومعهم أخوان لأم فأكثر</b> (أو أخ وأخت لأم). الحكم عند المالكية أن <b>يسقط الأخ ويأخذ الجد الثلث وحده</b>، وهو خلاف ما تعطيه القاعدة العامة التي تقدمت.</p>
 <div class="tbl"><table><tr><th>الصورة</th><th>الزوج</th><th>الأم</th><th>الجد</th><th>الأخ</th></tr>
 <tr><td>بالقاعدة العامة (قول زيد): المقاسمة تساوي السدس</td><td class="num">1/2</td><td class="num">1/6</td><td class="num">1/6</td><td class="num">1/6</td></tr>
 <tr><td><b>عند المالكية</b></td><td class="num">1/2</td><td class="num">1/6</td><td class="num"><b>1/3</b></td><td class="num">لا شيء</td></tr></table></div>
 <ul><li><b>للأم السدس</b> لا الثلث، لتعدّد الإخوة، مع أن الجد يحجب الإخوة لأم حجب حرمان.</li>
 <li><b>سبب سقوط الأخ:</b> يقول الجد للأخ: لو كنتَ دوني لم ترث شيئاً، لأن الثلث الباقي بعد الزوج والأم يأخذه أولاد الأم، وأنا أحجب كل من يرث من جهة الأم، فآخذ الثلث وحدي.</li>
 <li><b>الاسم:</b> إن كان الأخ <b>لأب</b> سُميت «المالكية»، وقيل لأن مالكاً لم يخالف زيداً إلا فيها، إذ أعطى زيدٌ الأخ لأب السدس وأسقطه مالك. وإن كان الأخ <b>شقيقاً</b> سُميت «شبه المالكية»، لأنه لم يرد فيها نص عن مالك وألحقها أصحابه بالأولى، فحكمها مالكي بالإلحاق لا بالنص.</li>
 <li>وإن لم يكن مع الأخ إخوة لأم (زوج وأم وجد وأخ) فالأخ ساقط أيضاً، لأن الفروض استغرقت التركة: 1/2 + 1/3 + 1/6، ويأخذ الجد السدس.</li></ul>
 <p class="small">مأخوذ من حاشية الصاوي على الشرح الصغير. الحكم في هذه الصورة بعينها، فلا يُقاس عليه غيرها بلا نص. وقد جُعل في الحاسبة في الوضعين الأول والثاني، أما قانون الأسرة فيجري فيه على القاعدة العامة.</p>
 <h3>الجد لا ينقص عن السدس: إذا لم يبقَ بعد الفروض سدس</h3>
 <p>إذا استغرقت الفروض التركة، أو بقي بعدها <b>أقل من السدس</b>، فلا يسقط الجد ولا يأخذ أقل من السدس. يُفرض له <b>سدس جميع المال</b>، وتسقط الإخوة، وتعول المسألة بتمام السدس.</p>
 <div class="tbl"><table><tr><th>الصورة</th><th>الفروض</th><th>الجد</th><th>الأصل والعول</th></tr>
 <tr><td>زوج وبنتان وجد وأخ</td><td>الزوج 1/4، البنتان 2/3 (يبقى 1/12 وهو أقل من السدس)</td><td class="num">2/13</td><td>من 12 تعول إلى 13</td></tr>
 <tr><td>زوج وبنتان وأم وجد وإخوة</td><td>لا يبقى شيء</td><td class="num">2/15</td><td>من 12 تعول إلى 15</td></tr></table></div>
 <ul><li><b>أصل الحكم (مالكي):</b> ابن رشد في بداية المجتهد: للجد «السدس من رأس المال لا ينقص منه». الزرقاني في شرح الموطأ يعلّل فرض السدس بأنه «لا ينقص عنه». الصاوي: السدس لا ينقص عنه بحال.</li>
 <li><b>التصريح بالعول في هذه الصور:</b> ورد في شرح الرحبية (شافعي) وفي مقال القواعد الحسابية لميراث الجد (قانون الأسرة الجزائري). أما المصادر المالكية التي رجعنا إليها فتنص على الأصل، وعول المسألة نتيجة حسابية له؛ ونظيره عند المالكية الأكدرية، إذ يُفرض للجد فيها السدس وتعول من 6 إلى 9.</li></ul>
 <h3>خلاف داخل المذهب: معادّة الإخوة لأب</h3>
 <p>انفرد زيد بمعادّة الجد بالإخوة لأب مع الأشقاء، وخالفه كثير من الفقهاء الذين أخذوا بقوله في الفرائض، لأن الإخوة لأب لا يرثون مع الأشقاء فلا معنى لإدخالهم في العد، وفي ذلك حيف على الجد. نقله الزرقاني عن ابن عبد البر. والحاسبة تأخذ بالمعادّة، وهي قول زيد وبه قال مالك.</p>
 <h3>ما يتبع ذلك</h3>
 <ul><li><b>إذا اجتمع الجد مع إخوة أشقاء وإخوة لأب</b> فالأشقاء <b>يعدّون</b> الإخوة لأب على الجد (المعادّة) ليقلّ نصيبه، ثم يعود نصيب الإخوة لأب إلى الأشقاء.</li>
 <li><b>الأخت الشقيقة المنفردة</b> لا تزيد على فرضها (النصف)، والأختان الشقيقتان لا تزيدان على الثلثين، ويرجع الزائد إلى الإخوة لأب إن وُجدوا وإلا إلى الجد.</li>
 <li>وفي الحاسبة يظهر لك <b>جدول الأحظّ للجد</b> تلقائياً عند إدخال الجد مع الإخوة.</li></ul>`,
 e:[
 {t:'calc',h:{gf:1,fb:2},m:'A'},
 {t:'calc',h:{gf:1,fb:5,gm_m:1},m:'A'},
 {t:'calc',h:{husband:1,gf:1,fb:1},m:'A'},
 {t:'calc',h:{gf:1,fb:1,pb:1},m:'A',note:'المعادّة: الأخ لأب يُعدّ على الجد ثم يسقط.'},
 {t:'mcq',q:'جد وثلاثة إخوة أشقاء: الأحظّ للجد:',o:['المقاسمة (1/4)','ثلث المال (1/3)','سدس المال (1/6)','النصف'],a:1,w:'المقاسمة 1 × 2 ÷ 8 = 1/4، وثلث المال 1/3، والأكبر ثلث المال.'},
 {t:'mcq',q:'زوج وأم وجد وأخوان شقيقان: الأحظّ للجد:',o:['المقاسمة (1/9)','ثلث الباقي (1/9)','سدس جميع المال (1/6)','لا شيء'],a:2,w:'الباقي بعد الزوج والأم 1/3، فالمقاسمة وثلث الباقي 1/9 لكل منهما، والسدس 1/6 أكبر.'},
 {t:'calc',h:{husband:1,mother:1,gf:1,pb:1,mb:2},m:'A',note:'المالكية: يسقط الأخ لأب ويأخذ الجد الثلث وحده.'},
 {t:'mcq',q:'زوج وأم وجد وأخ لأب وأخوان لأم: نصيب الجد عند المالكية:',o:['1/6','1/3','1/2','1/4'],a:1,w:'يسقط الأخ لأب ويأخذ الجد الباقي كله: 1 − 1/2 − 1/6 = 1/3.'},
 {t:'calc',h:{husband:1,daughters:2,gf:1,fb:1},m:'A',note:'الباقي بعد الفروض أقل من السدس: يُفرض للجد السدس وتعول المسألة من 12 إلى 13.'},
 {t:'mcq',q:'زوج وبنتان وجد وأخ: نصيب الجد:',o:['1/12','1/6','2/13','لا شيء'],a:2,w:'يُفرض للجد السدس (2 من 12) ولا ينقص عنه، فتعول المسألة إلى 13 فيكون نصيبه 2/13.'},
 {t:'mcq',q:'جد وأخ شقيق: نصيب الجد:',o:['1/3','1/2','1/6','2/3'],a:1,w:'المقاسمة 1 × 2 ÷ 4 = 1/2 وهي أكبر من ثلث المال.'},
 {t:'mcq',q:'كم رأساً يُحسب للجد في المقاسمة؟',o:['رأس واحد','رأسان','ثلاثة رؤوس','لا يُحسب'],a:1,w:'يُعامل كأخ ذكر، والذكر برأسين.'}]},

{t:'المسائل الخاصة المشهورة',s:'العمريتان، الأكدرية، المشتركة',
 b:`<ul><li><b>العمريتان:</b> زوج أو زوجة مع الأبوين. تأخذ الأم <b>ثلث الباقي</b> بعد فرض الزوج/الزوجة، لا ثلث التركة كلها، حتى لا تأخذ الأم أكثر من ضعف الأب.</li>
 <li><b>الأكدرية:</b> زوج وأم وجد وأخت. تعول المسألة من 6 إلى 9 ثم يقتسم الجد والأخت نصيبيهما للذكر مثل حظ الأنثيين فتصحّ من 27.</li>
 <li><b>المشتركة:</b> زوج وأم وإخوة لأم وأخ شقيق. استغرقت الفروض التركة، فعند المالكية يُشرَّك الأخ الشقيق مع الإخوة لأم في ثلثهم.</li></ul>`,
 e:[
 {t:'calc',h:{husband:1,father:1,mother:1},m:'A'},
 {t:'calc',h:{wives:1,father:1,mother:1},m:'A'},
 {t:'calc',h:{husband:1,mother:1,gf:1,fs:1},m:'A',base:1},
 {t:'calc',h:{husband:1,mother:1,mb:2,fb:1},m:'A'},
 {t:'mcq',q:'في العمرية الأولى (زوج وأبوان)، تأخذ الأم:',o:['ثلث التركة','سدس التركة','ثلث الباقي بعد فرض الزوج','نصف الباقي'],a:2,w:'ثلث الباقي، فيكون للزوج 1/2 وللأم 1/6 وللأب 1/3.'}]},

/* ===== القسم الرابع: القانون الجزائري ===== */
/* ===== القسم الرابع: الحمل والمفقود والخنثى ===== */
{g:'القسم الرابع: الحمل والمفقود والخنثى والمناسخات',t:'ميراث الحمل',s:'شروطه، وما يُوقف له، وكيف تُقسَّم التركة قبل ولادته',
 b:`<p><b>الحمل</b> هو ما في بطن المرأة من ولد. وهو وارث بإجماع الفقهاء إذا تحقق شرطان:</p>
 <ol><li><b>وجوده في البطن عند موت المورِّث:</b> بأن تلده لأقصى مدة الحمل فأقل من يوم الموت (أقل مدة الحمل ستة أشهر). وقد اختلفوا في أقصاها: نُسب إلى المالكية خمس سنين، ونُقل عن مالك روايات أخرى (أربع سنين، وثلاث)، ونُقل عن محمد بن عبد الله بن الحكم سنة هلالية وروي عنه تسعة أشهر (علال طحطاح، «ميراث الحمل في الفقه الإسلامي وتقنين الأسرة الجزائري»، مجلة البحوث والدراسات القانونية والسياسية، العدد الخامس عشر، ص106-107)، وحدّدها <b>قانون الأسرة الجزائري بعشرة أشهر</b> (المادة 42).</li>
 <li><b>انفصاله حياً حياة مستقرة:</b> ويُعرف بالاستهلال (الصراخ) أو العطاس أو البكاء أو الرضاع أو حركة بيّنة. فإن وُلد ميتاً فلا ميراث له وكأنه لم يكن.</li></ol>
 <h3>كيف نقسم قبل الولادة؟</h3>
 <ol><li>إن أمكن الانتظار حتى تضع الحامل فهو الأولى.</li>
 <li>إن طلب الورثة القسمة: يُنظر في أحوال الحمل (ذكر أو أنثى أو أكثر، أو يُولد ميتاً)، ويُعامل الورثة <b>الموجودون بالأضرّ</b> لهم، فيُعطى كل واحد <b>اليقين</b> (أقل نصيبيه في الاحتمالات)، ويُوقف الباقي للحمل.</li>
 <li>من لا يتأثر بالحمل (كالجدة) يأخذ نصيبه كاملاً. ومن لا يرث إلا في بعض الاحتمالات لا يُعطى شيئاً.</li>
 <li>بعد الولادة يأخذ الحمل نصيبه، وما بقي من الموقوف يرجع لمستحقه. وإن نقص الموقوف (ولد أكثر مما قدّرنا) رجع على الورثة بما ينقص.</li></ol>
 <div class="note"><b>القدر الذي يُوقف:</b> اختلف الفقهاء: فالمنقول عن مالك (كأبي حنيفة في رواية) توقيف أكثر النصيبين لعدد من البنين أو البنات، وعند غيرهم نصيب ذكرين أو أنثيين، وعند أبي يوسف ذكر واحد أو أنثى واحدة مع أخذ كفيل. والمعتمد في الكتب التطبيقية الاحتياط بأكثر الأضرّ. ويُرجع في التفصيل إلى ما قرّره الأستاذ في المحاضرة.</div>
 <div class="note">وفي «التاج والإكليل» (كتاب الفرائض، باب موانع الإرث) عن الزاهي: من هلك وزوجته حامل لم تُنفَّذ وصاياه ولا تأخذ زوجته أدنى سهميها حتى تضع. وذكر اللخمي في المسألة خمسة أقوال. فالنص الذي في المواق يوقف القسمة إلى الوضع، وهو الأولى كما في الخطوة الأولى أعلاه.</div>
 <div class="note"><b>الدردير وحاشية الدسوقي (موانع الميراث):</b> وصف الدسوقي وقف القسم للحمل إلى وضعه بأنه المشهور من المذهب، وهو يشمل الورثة وأصحاب الوصايا، ويشمل الحمل من زوجة الميت أو أمته أو زوجة أخيه أو أمته أو زوجة ابنه أو أمته، بل ولو كان من أم الميت أخاً له لأمه إن لم يوجد من يحجبه. وعن أشهب أن يُعجَّل أدنى السهمين: فإن مات عن زوجة حامل وأبوين فالمسألة من 24، تأخذ الزوجة 3 ولكل من الأبوين 4، ويُوقف 13؛ فإن وضعت أنثى أخذت 12 من الموقوف ورُدّ الواحد الباقي إلى الأب تعصيباً، وإن وضعت ذكراً أخذ الثلاثة عشر كلها. وردّ الدسوقي هذا القول بأن التركة قد تتلف قبل الوضع فتأخذ الزوجة مثلاً دون غيرها، ولا رجوع عليها لأنها أخذته بوجه جائز. وإن تعدّى الورثة فقسموا وأبقوا للحمل أوفر الحظين ثم هلك ما أبقوه رجع على المليء منهم، ثم يتبع المليءُ المعدمَ. وتُخرج الحاسبة هذه الأعداد في تبويب «الحمل» (جنين واحد): للزوجة 1/8 وللأب 1/6 وللأم 1/6 ويُوقف 13/24.</div>
 <h3>في قانون الأسرة الجزائري</h3>
 <ul><li><b>المادة 42:</b> أقل مدة الحمل ستة أشهر وأقصاها عشرة أشهر.</li><li><b>المادة 43:</b> يُنسب الولد لأبيه إذا وُضع الحمل خلال عشرة أشهر من تاريخ الانفصال أو الوفاة.</li><li><b>المادة 134:</b> لا يرث الحمل إلا إذا وُلد حياً، ويُعتبر حياً إذا استهلّ صارخاً أو بدت منه علامة ظاهرة بالحياة.</li><li><b>المادة 173:</b> يُوقف من التركة للحمل أكثر من حظ ابن واحد أو بنت واحدة إذا كان يشارك الورثة أو يحجبهم حجب نقصان، فإن كان يحجبهم حجب حرمان وُقف الكل ولم تُقسَّم التركة حتى تضع الحامل حملها.</li><li><b>المادة 222:</b> يُرجع فيما لا نص فيه إلى أحكام الشريعة الإسلامية.</li></ul>
 <p class="small">عرض هذه المواد علال طحطاح في مقاله المذكور (ص108-112)، ورأى أن المادة 173 أخذت بالرأي القائل بوقف نصيب واحد ولم تنص على كفيل يضمن للورثة الذين تنقص أنصبتهم عند تعدد الحمل، وأن تُستكمل بالمادة 222. ويقابل هذه القاعدة في الحاسبة اختيار جنين واحد في تبويب «الحمل».</p>
 <h3>مثال محلول</h3>
 <p>توفي عن <b>زوجة حامل</b> (الحمل منه) وأب وأم. لو وُلد الحمل حياً فللزوجة 1/8 وللأم 1/6 وللأب 1/6. ولو وُلد ميتاً فللزوجة 1/4 وللأم 1/4 وللأب 1/2. فيُعطى كل منهم أقل النصيبين: الزوجة 1/8 (3/24)، والأم 1/6 (4/24)، والأب 1/6 (4/24). ويُوقف الباقي وهو 13/24 للحمل. فإن وُلد ابناً أخذ 13/24 كاملة.</p>`,
 e:[
 {t:'calc',h:{wives:1,father:1,mother:1,sons:1},m:'A',note:'هذا الحل إن وُلد الحمل ابناً حياً. قارن نصيب الزوجة بما تأخذه إن وُلد ميتاً.'},
 {t:'calc',h:{wives:1,father:1,mother:1},m:'A',note:'هذا الحل إن وُلد الحمل ميتاً (العمرية الثانية): لكل من الزوجة والأم 1/4.'},
 {t:'mcq',q:'في المثال، كم يُعطى للزوجة ابتداءً (قبل الولادة)؟',o:['1/4','1/8','1/6','1/3'],a:1,w:'تُعطى اليقين: أقل النصيبين، وهو 1/8 (إن وُلد الحمل حياً)، لأنها لو أُعطيت 1/4 ثم وُلد حياً لزاد عليها.'},
 {t:'mcq',q:'ولد الحمل ميتاً. ما حكمه في الميراث؟',o:['يرث ثم يُورَّث عنه','لا يرث ويُعدّ كأن لم يكن','يرث نصف نصيبه','يرث إن ولد قبل 6 أشهر'],a:1,w:'من شروط إرث الحمل أن ينفصل حياً حياة مستقرة، فإن وُلد ميتاً فلا ميراث له.'},
 {t:'mcq',q:'من الوارث الذي لا يتأثر نصيبه بالحمل فيُعطى نصيبه كاملاً؟',o:['الزوجة','الأم','الجدة','الأب'],a:2,w:'الجدة تأخذ السدس سواء وُجد الحمل أم لا (إن لم تُحجب)، بينما تتغير أنصبة الزوج والزوجة والأبوين بوجود الولد.'},
 {t:'mcq',q:'أقصى مدة للحمل في قانون الأسرة الجزائري:',o:['ستة أشهر','تسعة أشهر','عشرة أشهر','أربع سنين'],a:2,w:'المادة 42: أقل مدة الحمل ستة أشهر وأقصاها عشرة أشهر.'}]},

{t:'ميراث المفقود',s:'مدة الانتظار، وما يُعطاه الورثة وما يُوقف',
 b:`<p><b>المفقود:</b> من غاب فخفي خبره ولم تُعلم حياته ولا موته. وله حالتان في الميراث:</p>
 <h3>أولاً: المفقود وارثاً (يموت قريبه وهو مفقود)</h3>
 <ul><li>نحلّ <b>مسألتين</b>: الأولى نفرضه حياً، والثانية نفرضه ميتاً.</li><li>يُعطى كل وارث موجود <b>الأقل</b> من نصيبيه (الأضرّ به).</li><li>يُوقف الباقي (نصيب المفقود لو كان حياً) إلى أن يتبيّن أمره.</li><li>إن ظهر حياً أخذ ما وُقف له. وإن حكم القاضي بموته رُدّ الموقوف إلى الورثة، كل بحسب نصيبه الأوفر في حالة موت المفقود.</li></ul>
 <h3>ثانياً: المفقود مورِّثاً (يُقسَّم ماله)</h3>
 <p>لا يُقسَّم ماله على ورثته ما دام حكمه الحياة. فإذا حكم القاضي بموته قُسّم ماله بين <b>ورثته الأحياء وقت صدور الحكم</b>، ومن مات منهم قبل الحكم لا يرثه.</p>
 <p><b>نص المدونة في «التاج والإكليل» (كتاب الفرائض، باب موانع الإرث):</b> لا يقسم ورثة المفقود ماله حتى يمضي من الزمن ما لا يحيا إلى مثله، فيقسم بين ورثته حينئذ لا يوم فُقد. وإن مات له ولد وهو مفقود وُقف ميراثه منه، فإن جاء أخذه، وإن حُكم بموته بالتعمير فهو لورثة الابن يوم مات، ولا يرثه الأب بالشك. وقال ابن الحاجب: يوقف المشكوك فيه، فإن مضت مدة التعمير ولم يستبن أمره فكالموتى.</p>
 <h3>مثال المواق (عن ابن شاس)</h3>
 <p>ماتت عن زوج وأم وأخت وأب مفقود. إن كان الأب حياً: للزوج 3/6 وللأم 1/6 وللأب 2/6. وإن كان ميتاً: عالت إلى 8، فللزوج 3/8 وللأم 2/8 وللأخت 3/8. تتوافق المسألتان فتُضرب إحداهما في وفق الأخرى لتصير 24. للزوج يقيناً 9 (من 12 أو 9)، وللأم 4، ويوقف 11. فإن ظهر الأب حياً أخذ الزوج 3 زيادة والأب 8، وإن ثبت موته أو انقضت مدة التعمير أخذت الأخت 9 وزيدت الأم 2. وتخرج الحاسبة هذه الأعداد في تبويب «المفقود» (للزوج 3/8 وللأم 1/6 ويوقف 11/24).</p>
 <h3>مدة الانتظار عند المالكية</h3>
 <ul><li><b>زمن التعمير:</b> يُنتظر بالمفقود مضيّ زمن التعمير من ولادته، وقد قُدِّر بسبعين سنة أو خمس وسبعين أو ثمانين، وأحال الدردير في تقديره على باب المفقود (الدسوقي، حاشية الشرح الكبير، موانع الميراث).</li><li><b>إن كان الغالب عليه الهلاك</b> (كالمعركة أو غرق السفينة أو الجائحة): ينتظر به مدة تقدّرها الأحكام، وعند المالكية سنة بعد انفصال الصفّين في القتال.</li><li><b>في قانون الأسرة الجزائري (المادة 109):</b> يجوز الحكم بموت المفقود في الحرب أو الحالات الاستثنائية بعد أربع سنوات من التحري، وفي الحالات التي تغلب فيها السلامة يُفوَّض تقدير المدة للقاضي بعد مرور أربع سنوات من فقده.</li></ul>
 <div class="note"><b>الدردير وحاشية الدسوقي (موانع الميراث):</b> يُوقف مال المفقود إلى حكم الحاكم بموته بعد زمن التعمير، ولا يكفي مضيّ المدة وحدها للخلاف فيها، حتى إن من مات من ورثة المفقود بعد مضيها وقبل الحكم فلا شيء له من ماله (وبذلك أفتى المازري وغيره بحسب الدسوقي). ومحل الاحتياج إلى الحكم ما لم يثبت موته ببينة أو يمضِ له من ولادته مائة وعشرون سنة، فيُورث ماله ولا يحتاج إلى حكم (قاله شيخ الدسوقي). وإن مات مورِّث المفقود قُدِّر المفقود حياً ثم ميتاً، وأُعطي كل وارث غيره أقل نصيبيه، ووُقف المشكوك فيه. فإن مضت مدة التعمير فهو كمن جُهل تأخر موته، فلا إرث له وترثه ورثته الأحياء. وعلّل ابن مرزوق، فيما نقله الدسوقي، تعجيل القسمة للوارث المحقق في المفقود وتأخيرها في الحمل بأن مدة الحمل قصيرة غالباً فلا تتغير التركة، بخلاف المفقود فمدته طويلة.</div>
 <h3>مثال محلول</h3>
 <p>توفي عن زوجة وأم وابنين، أحدهما <b>مفقود</b>.<br>إن كان حياً: للزوجة 1/8، وللأم 1/6، ولكل ابن 17/48.<br>إن كان ميتاً: للزوجة 1/8، وللأم 1/6، وللابن الحاضر 17/24.<br>فيُعطى الحاضر <b>17/48</b> (الأقل)، ويُوقف 17/48 للمفقود. فإن ظهر حياً أخذه، وإن حُكم بموته أخذه الابن الحاضر ليصير له 17/24.</p>`,
 e:[
 {t:'calc',h:{wives:1,mother:1,sons:2},m:'A',note:'هذه الحالة التي يكون فيها المفقود حياً (ابنان). نصيب الابنين معاً 17/24.'},
 {t:'calc',h:{wives:1,mother:1,sons:1},m:'A',note:'وهذه الحالة التي يُفرض فيها المفقود ميتاً (ابن واحد).'},
 {t:'mcq',q:'في المثال: ما الذي يُعطاه الابن الحاضر ابتداءً؟',o:['17/24','17/48','1/2','7/24'],a:1,w:'يُعطى الأقل: 17/48 إن كان المفقود حياً، ويُوقف الباقي. ولو أُعطي 17/24 ثم ظهر المفقود حياً لزاد عليه.'},
 {t:'mcq',q:'ماتت عن زوج وأم وأخت وأب مفقود. كم يُعطى الزوج ابتداءً؟',o:['3/8','1/2','1/3','1/4'],a:0,w:'يُعطى الأقل من نصيبيه: 1/2 إن كان الأب حياً، و3/8 إن كان ميتاً (عالت المسألة)، فله 3/8 (9 من 24)، وتوقف 11/24.'},
 {t:'mcq',q:'مات رجل وله مال، وابنه مفقود. متى يُقسَّم مال هذا المفقود على ورثته؟',o:['فوراً','بعد سنة دائماً','بعد حكم القاضي بموته','بعد وفاة أبيه'],a:2,w:'لا يُقسَّم ماله ما دام محكوماً بحياته، فإذا حكم القاضي بموته قُسِّم على ورثته الأحياء وقت الحكم.'},
 {t:'mcq',q:'عند الدسوقي: هل يكفي مضيّ زمن التعمير وحده لقسمة مال المفقود؟',o:['يكفي مضيّ المدة وحدها','لا بد من حكم الحاكم بموته','تُقسَّم بعد سنة من الفقد','لا يُقسَّم ماله أبداً'],a:1,w:'ذكر الدسوقي أنه لا يكفي مضيّ المدة من غير حكم للخلاف فيها، إلا إن ثبت موته ببينة أو مضت مائة وعشرون سنة من ولادته.'},
 {t:'mcq',q:'كيف نعامل الورثة الموجودين عند وجود مفقود يؤثر في الميراث؟',o:['بأكثر النصيبين','بأقل النصيبين (الأضرّ بهم)','بالتساوي','لا يُعطون شيئاً'],a:1,w:'يُعطى كل وارث موجود اليقين (الأقل)، ويُوقف الباقي حتى يتبيّن أمر المفقود.'}]},

{t:'ميراث الخنثى',s:'الخنثى المشكل: المسألتان ونصف مجموع الحالين',
 b:`<p><b>الخنثى:</b> من له آلة الذكر وآلة الأنثى معاً، أو من ليس له شيء منهما. وهو قسمان:</p>
 <ul><li><b>غير مشكل:</b> تظهر علامة تميّزه (كالبول من آلة معينة، أو نبات اللحية أو الحيض) فيُلحق بالذكر أو بالأنثى.</li><li><b>مشكل:</b> لا يُعلم هل هو ذكر أو أنثى، وهو موضوع هذا الدرس.</li></ul>
 <p>ولا يكون الخنثى أباً ولا أماً ولا زوجاً ولا زوجة ولا جداً ولا جدة. وإنما يكون في جهات أربع: <b>البنوة، الأخوة، العمومة، الولاء</b>.</p>
 <h3>حكمه عند المالكية</h3>
 <p>يُعطى <b>نصف نصيب ذكر ونصف نصيب أنثى</b>، أي نصف مجموع النصيبين. أما باقي الورثة فيُعاملون بالطريقة نفسها، فلكل وارث نصف مجموع نصيبيه في الحالين. (وعند الحنفية يُعطى الأقل، وعند الشافعية اليقين مع وقف الباقي.)</p>
 <h3>طريقة الحل</h3>
 <ol><li>مسألة أولى نفرضه فيها <b>ذكراً</b> ونحدّد نصيب كل وارث.</li><li>مسألة ثانية نفرضه فيها <b>أنثى</b> ونحدّد نصيب كل وارث.</li><li>نجمع نصيبي كل وارث (ومنهم الخنثى) ونقسم على اثنين.</li></ol>
 <h3>مثال محلول (1)</h3>
 <p>ابن وولد خنثى. إن كان ذكراً: لكل منهما 1/2. إن كان أنثى: للابن 2/3 وللأنثى 1/3. فللابن (1/2 + 2/3) ÷ 2 = <b>7/12</b>، وللخنثى (1/2 + 1/3) ÷ 2 = <b>5/12</b>.</p>
 <h3>مثال محلول (2)</h3>
 <p>زوج وأم وشقيق خنثى. إن كان أخاً: الزوج 1/2، الأم 1/3، الأخ 1/6. إن كان أختاً: عالت المسألة إلى 8، فالزوج 3/8، الأم 1/4، الأخت 3/8. فالزوج (1/2 + 3/8) ÷ 2 = <b>7/16</b>، والأم (1/3 + 1/4) ÷ 2 = <b>7/24</b>، والخنثى (1/6 + 3/8) ÷ 2 = <b>13/48</b>. ومجموعها 21/48 + 14/48 + 13/48 = 1.</p>
 <h3>مثالان من الدسوقي</h3>
 <p><b>الأكدرية بخنثى:</b> زوج وأم وجد وأخ شقيق خنثى. إن كان ذكراً فللزوج 1/2 وللأم 1/3 وللجد 1/6 ولا شيء للأخ. وإن كان أنثى فهي الأكدرية: للزوج 9/27 وللأم 6/27 وللجد 8/27 وللأخت 4/27. فللزوج (1/2 + 1/3) ÷ 2 = <b>5/12</b>، وللأم (1/3 + 2/9) ÷ 2 = <b>5/18</b>، وللجد (1/6 + 8/27) ÷ 2 = <b>25/108</b>، وللخنثى (0 + 4/27) ÷ 2 = <b>2/27</b>؛ أي من 108: 45 و30 و25 و8.</p>
 <p><b>زوج وأخ لأم وأخ لأب خنثى:</b> إن كان ذكراً فالمسألة من 6: للزوج 3 وللأخ لأم 1 وللخنثى 2. وإن كان أنثى فهي من 6 وتعول إلى 7: للزوج 3 وللأخ لأم 1 وللأخت لأب 3. فالحاصل من المسألتين 42، وتُضرب في حالتي الخنثى فتصير 84: للزوج <b>39/84</b> (13/28) وللأخ لأم <b>13/84</b> وللخنثى <b>32/84</b> (8/21)، فيرث الخنثى هنا بالأنوثة أكثر.</p>
 <div class="note">قال الدسوقي (موانع الميراث) إن معنى «نصف نصيبي ذكر وأنثى» أن يأخذ نصف نصيبه هو في حال فرضه ذكراً وحال فرضه أنثى، لا نصف نصيب الذكر المحقق ونصف نصيب الأنثى المحققة المقابلين له، وهو ما فهمه ابن خروف بحسب الدسوقي. وعدّ للخنثى خمسة أحوال: يرث بالجهتين وإرثه بالذكورة أكثر (كابن أو أخ شقيق أو لأب)، أو بالذكورة فقط (كالعم)، أو بالأنوثة فقط (كالأخت في الأكدرية)، أو يتساوى إرثه (كالأخ لأم)، أو يرث بالأنوثة أكثر. وذكر أن أصنافه سبعة: الأولاد وأولادهم، والإخوة وأولادهم، والأعمام وأولادهم، والموالي.</div>
 <div class="note">وفي «التاج والإكليل» (باب موانع الإرث، ميراث الخنثى): مثال ابن شاس في ولدين أحدهما ذكر والآخر خنثى يعطي الخنثى 5 من 12 والذكر 7، ومثاله في خنثيين وعاصب يعطي كل خنثى 11 من 24 والعاصب 2. وفي علامات الإشكال عن الطرطوشي: إن بال من الذكر فهو ذكر، وإن بال من الفرج فأنثى، فإن بال منهما نُظر الأكثر، ثم ينظر عند البلوغ إلى اللحية والثدي والحيض والاحتلام.</div>
 <div class="note">اقتراح تطبيقي: شغّل الحاسبة مرتين (مرة بأخ شقيق ومرة بأخت شقيقة) ثم اجمع النصيبين لكل وارث وقسّمه على اثنين.</div>`,
 e:[
 {t:'calc',h:{husband:1,mother:1,fb:1},m:'A',note:'المسألة الأولى: الخنثى ذكر (أخ شقيق).'},
 {t:'calc',h:{husband:1,mother:1,fs:1},m:'A',note:'المسألة الثانية: الخنثى أنثى (أخت شقيقة). لاحظ العول.'},
 {t:'mcq',q:'في المثال الثاني (زوج وأم وشقيق خنثى)، ما نصيب الزوج عند المالكية؟',o:['1/2','3/8','7/16','7/24'],a:2,w:'(1/2 + 3/8) ÷ 2 = 7/16.'},
 {t:'mcq',q:'زوج وأم وجد وأخ شقيق خنثى (الأكدرية بخنثى). ما نصيب الخنثى؟',o:['4/27','2/27','1/6','لا شيء'],a:1,w:'لا يرث إن كان ذكراً، وإن كان أنثى فله 4/27: (0 + 4/27) ÷ 2 = 2/27.'},
 {t:'mcq',q:'ابن وخنثى ولد. ما نصيب الخنثى؟',o:['1/2','1/3','5/12','7/12'],a:2,w:'(1/2 + 1/3) ÷ 2 = 5/12.'},
 {t:'mcq',q:'أي هؤلاء لا يمكن أن يكون خنثى؟',o:['الأخ الشقيق','الولد','الزوج','العم'],a:2,w:'الخنثى لا يكون أباً ولا أماً ولا زوجاً ولا زوجة ولا جداً ولا جدة، فجهاته البنوة والأخوة والعمومة والولاء.'},
 {t:'mcq',q:'الحكم المالكي في الخنثى المشكل:',o:['يُعطى نصيب ذكر','يُعطى نصيب أنثى','يُعطى نصف نصيب ذكر ونصف نصيب أنثى','لا يرث'],a:2,w:'يُعطى نصف نصيب ذكر ونصف نصيب أنثى، أي نصف مجموع النصيبين.'}]},

{t:'حل المناسخات',s:'موت وارث أو أكثر قبل قسمة التركة',
 b:`<p><b>المناسخات</b> جمع مناسخة، من النسخ بمعنى النقل والتحويل. واصطلاحاً: أن يموت شخص ولا تُقسَّم تركته حتى يموت وارث أو أكثر من ورثته، فتنتقل حصصهم إلى ورثتهم. فيكون عندنا <b>ميت أول</b> ومسألة أولى، و<b>ميت ثانٍ</b> ومسألة ثانية.</p>
 <p>والغاية: معرفة نصيب كل وارث حيّ من التركتين معاً في قسمة واحدة، تجنّباً لقسمتين متتاليتين.</p>
 <h3>الأحوال الثلاثة</h3>
 <ol><li><b>أن يكون ورثة الميت الثاني هم الأحياء من ورثة الأول بالنسبة نفسها:</b> فلا عمل، نقسم التركة على الأحياء كأن الميت الثاني لم يكن. مثال: مات عن ثلاثة أبناء ثم مات أحدهم عن أخويه فقط: فتُقسَّم التركة على الأخوين الباقيين، لكل منهما النصف.</li>
 <li><b>أن تنقسم سهام الميت الثاني من المسألة الأولى على مسألته انقساماً صحيحاً:</b> تكون الجامعة هي <b>المسألة الأولى</b> نفسها، ويأخذ ورثة الثاني نصيبه بنسبة مسألتهم.</li>
 <li><b>ألا تنقسم</b> سهامه على مسألته: فننظر بين سهامه ومسألته الثانية:
 <ul><li><b>التوافق</b> (يشتركان في عامل مشترك أكبر غير 1): نضرب <b>وفق</b> المسألة الثانية في المسألة الأولى.</li><li><b>التباين</b> (لا عامل مشترك غير 1): نضرب <b>كل</b> المسألة الثانية في المسألة الأولى.</li></ul></li></ol>
 <h3>خطوات الحل</h3>
 <ol><li>صحّح المسألة الأولى وعيّن سهام كل وارث.</li><li>صحّح مسألة الميت الثاني وحدّد سهام ورثته.</li><li>قارن بين سهام الميت الثاني من الأولى ومسألته الثانية (انقسام أو توافق أو تباين).</li><li>حدّد <b>الجامعة</b>.</li><li>اضرب سهام ورثة الأولى (غير الميت الثاني) في <b>جزء السهم</b> (وفق الثانية أو كلها)، واضرب سهام ورثة الثانية في <b>سهام الميت الثاني مقسومة على القاسم المشترك</b>.</li><li>اجمع نصيب من ورث من المسألتين، وتحقق أن المجموع يساوي الجامعة.</li></ol>
 <h3>مثال محلول</h3>
 <p>مات رجل عن <b>زوجة وابن وبنت</b>، ثم مات الابن قبل القسمة عن <b>زوجة وأم (هي زوجة الميت الأول) وابن</b>.</p>
 <p><b>المسألة الأولى:</b> أصلها 24: للزوجة 3، وللابن 14، وللبنت 7.</p>
 <p><b>المسألة الثانية (الابن):</b> أصلها 24: لزوجته 3 (1/8)، ولأمه 4 (1/6)، ولابنه 17.</p>
 <p>سهام الميت الثاني 14 ومسألته 24: يوافق بينهما بالنصف (القاسم المشترك 2). وفق الثانية = 12، فالجامعة = 24 × 12 = <b>288</b>.</p>
 <ul><li>الزوجة الأولى (أم الميت الثاني): 3 × 12 + 4 × 7 = 36 + 28 = <b>64</b>.</li><li>البنت: 7 × 12 = <b>84</b>.</li><li>زوجة الابن: 3 × 7 = <b>21</b>.</li><li>ابن الابن: 17 × 7 = <b>119</b>.</li></ul>
 <p>المجموع: 64 + 84 + 21 + 119 = 288 ✓.</p>
 <div class="note">طريقة التحقق بالكسور: نصيب الزوجة الأولى = 1/8 + (14/24 × 1/6) = 18/144 + 14/144 = 32/144 = 2/9، وهو يساوي 64/288.</div>`,
 e:[
 {t:'calc',h:{wives:1,sons:1,daughters:1},m:'A',base:1,note:'المسألة الأولى في المثال: أصلها 24.'},
 {t:'calc',h:{wives:1,mother:1,sons:1},m:'A',base:1,note:'المسألة الثانية في المثال (الميت الثاني).'},
 {t:'mcq',q:'في المثال، العلاقة بين سهام الميت الثاني (14) ومسألته (24) هي:',o:['انقسام','توافق بالنصف','تباين','تماثل'],a:1,w:'العامل المشترك الأكبر بين 14 و24 هو 2، فهو توافق بالنصف، ووفق المسألة الثانية = 12.'},
 {t:'mcq',q:'جامعة المثال هي:',o:['24','48','288','336'],a:2,w:'الجامعة = المسألة الأولى × وفق الثانية = 24 × 12 = 288.'},
 {t:'mcq',q:'ما نصيب الزوجة الأولى من المسألتين معاً في المثال؟',o:['1/8','2/9','1/4','1/6'],a:1,w:'64/288 = 2/9، فقد أخذت 1/8 من الأولى و1/6 من حصة ابنها الميت.'},
 {t:'mcq',q:'سهام الميت الثاني 5 ومسألته الثانية 6. ما العلاقة وما العمل؟',o:['انقسام، فالجامعة هي الأولى','توافق، نضرب الوفق','تباين، نضرب كل المسألة الثانية في الأولى','لا عمل'],a:2,w:'5 و6 لا يشتركان في عامل غير 1، فهما متباينان، فنضرب 6 كاملة في المسألة الأولى.'},
 {t:'mcq',q:'مات رجل عن ثلاثة أبناء، ثم مات أحدهم عن أخويه فقط قبل القسمة. كم يأخذ كل من الأخوين من تركة الأب؟',o:['1/3','1/2','1/4','2/3'],a:1,w:'ورثة الثاني هم الأخوان الباقيان بالنسبة نفسها، فلا عمل: تُقسَّم التركة بينهما نصفين.'}]},

{g:'القسم الخامس: الردّ وذوو الأرحام والتنزيل',t:'الردّ وذوو الأرحام',s:'القديم والمتأخرون، وطريقة أهل التنزيل',
 b:`<h3>الردّ</h3>
 <p>الردّ: إذا بقي شيء بعد الفروض ولا عاصب، فهل يُردّ على أصحاب الفروض؟</p>
 <ul><li><b>أصل المذهب المالكي:</b> لا ردّ، والباقي لبيت المال (المنتظم العادل).</li><li><b>المفتى به عند المتأخرين:</b> يُردّ على أصحاب الفروض غير الزوجين عند عدم انتظام بيت المال.</li><li><b>طريقة الردّ عند المتأخرين:</b> يُردّ الباقي على أصحاب الفروض غير الزوجين بنسبة فروضهم.</li></ul>
 <h3>ذوو الأرحام</h3>
 <p>الأقارب الذين ليسوا أصحاب فروض ولا عصبة (كأولاد البنات والأخوال والخالات والعمات). والمذهب المالكي في أصله القديم <b>لا يرى توريثهم</b>، ويصرف الباقي إلى بيت المال المنتظم. أما المتأخرون من المالكية فذهبوا إلى توريثهم عند عدم أصحاب الفروض والعصبة <b>على طريقة أهل التنزيل</b>، أي أن ينزَّل كل قريب منزلة من يدلي به إلى الميت. وتُرتَّب طوائفهم في أربعة أصناف: الأول أولاد البنات وأولاد بنات الابن، ثم الثاني الأجداد والجدات الرحميون (كأبي الأم)، ثم الثالث أولاد الأخوات وبنات الإخوة، ثم الرابع العمات والأعمام لأم والأخوال والخالات؛ ولا ينتقل الحق إلى صنف إلا عند فقد الذي قبله.</p>
 <div class="note">جرّب حاسبة «الأرحام» في الموقع لترى توزيع هؤلاء خطوةً بخطوة.</div>`,
 e:[
 {t:'calc',h:{daughters:1,mother:1},m:'B',note:'صيغة المتأخرين: يُردّ الباقي.'},
 {t:'calc',h:{husband:1,daughters:1},m:'C',note:'عند المتأخرين يُردّ على البنت دون الزوج.'},
 {t:'mcq',q:'في أصل المذهب المالكي إذا بقي شيء بعد الفروض ولا عاصب:',o:['يُردّ على أصحاب الفروض','يذهب لبيت المال','يُقسَّم على ذوي الأرحام','يُقسَّم بالتساوي'],a:1,w:'لا ردّ عند المالكية الأولين، والباقي لبيت المال.'},
 {t:'mcq',q:'من لا يُردّ عليه عند المتأخرين؟',o:['البنت','الأم','الزوج','الأخت الشقيقة'],a:2,w:'الردّ يكون على أصحاب الفروض غير الزوجين.'}]},

{t:'التنزيل (الوصية الواجبة)',s:'المواد 169 إلى 172',
 b:`<p>نصّت المادة 169 من قانون الأسرة: «من توفي وله أحفاد وقد مات مورِّثهم قبله أو معه وجب تنزيلهم منزلة أصلهم في التركة». ولاحظ:</p>
 <ul><li>التنزيل <b>بقوة القانون</b> (واجب)، لا يحتاج إلى وصية من الجد، فإن أوصى لهم فهي وصية اختيارية.</li><li>الأحفاد المستفيدون: أولاد الابن وأولاد البنت الذين مات أصلهم قبل الجد أو معه.</li></ul>
 <h3>الشروط</h3>
 <ul><li>أن يكون الحفيد <b>غير وارث</b> في تركة الجد (محجوباً أو من ذوي الأرحام)، فإن ورث ولو قليلاً فلا تنزيل.</li><li>ألا يكون الجد قد أعطاه بغير عوض بقدر ما يستحق.</li></ul>
 <h3>المقدار</h3>
 <ul><li>بقدر حصة أصلهم لو بقي حيّاً، على ألا يتجاوز <b>ثلث التركة</b>.</li><li>يُقسَّم بين الأحفاد: <b>للذكر مثل حظ الأنثيين</b>.</li><li>يُخرج من التركة <b>قبل</b> الوصية الاختيارية، ثم يقسّم الباقي على الورثة.</li></ul>
 <div class="note">مثال: ثلاثة أبناء وأب وأم، ومعهم بنت ابن مات أبوها قبل الجد. لو كان الابن الميت حياً لكانوا أربعة أبناء: لكل ابن 1/6. فتأخذ البنت المنزَّلة 1/6، ويقسم الباقي 5/6 على الورثة بنسبة أنصبتهم.</div>`,
 e:[
 {t:'mcq',q:'في المثال: ثلاثة أبناء وأب وأم وبنت ابن ميت. ما نصيب المنزَّلة؟',o:['1/3','1/4','1/6','1/8'],a:2,w:'لو بقي أبوها حياً لورث 1/6 (كل ابن من أربعة يرث ثلثي المال أي 1/6)، وهذا دون الثلث فتأخذه.'},
 {t:'mcq',q:'أقصى مقدار للتنزيل من التركة هو:',o:['النصف','الثلث','الربع','السدس'],a:1,w:'بقدر حصة أصلهم، على ألا يتجاوز ثلث التركة.'},
 {t:'mcq',q:'توفي عن بنت واحدة وبنت ابن (أبوها ميت قبله). هل تُنزَّل بنت الابن؟',o:['نعم دائماً','لا، لأنها ترث السدس تكملة الثلثين','نعم بالنصف','لا، لأنها أنثى'],a:1,w:'هي وارثة فعلاً (السدس تكملة الثلثين)، ومن ورث لا يُنزَّل.'},
 {t:'mcq',q:'يُقسَّم المنزَّل بين الأحفاد:',o:['بالتساوي','للذكر مثل حظ الأنثيين','للأكبر','حسب الحاجة'],a:1,w:'للذكر مثل حظ الأنثيين.'},
 {t:'mcq',q:'التنزيل في القانون الجزائري:',o:['اختياري يحتاج وصية','واجب بقوة القانون','خاص بأولاد البنات فقط','خاص بالذكور فقط'],a:1,w:'«وجب تنزيلهم»: يتم بقوة القانون دون حاجة إلى وصية.'}]},

{t:'التخارج',s:'خروج وارث من القسمة بمقابل',
 b:`<p><b>لغةً:</b> مشتق من «تخارج»، وهو البروز والنفاذ عن الشيء.</p>
 <p><b>اصطلاحاً:</b> تصالح الورثة على ترك بعضهم نصيبه من التركة لبعضهم الآخر مقابل شيء معلوم.</p>
 <h3>شرح التعريف</h3>
 <ul><li><b>«تصالح الورثة»:</b> اتفاق بالتراضي. ولا يُشترط وجود نزاع في الإرث.</li><li><b>«ترك بعضهم نصيبه لبعضهم»:</b> تنازل عن النصيب كالبيع أو الهبة، فلا يصح إلا من بالغ عاقل لأن فيه إسقاطاً للحق مقابل عوض.</li><li><b>«مقابل شيء معلوم»:</b> شرط جوهري، فلا بد أن يكون العوض معلوماً ومحدداً، من التركة أو من خارجها.</li></ul>
 <h3>أقسامه</h3>
 <p><b>باعتبار الأطراف:</b> تخارج البعض من الكل، وتخارج الكل من البعض، وتخارج البعض من البعض. <b>وباعتبار المقابل:</b> بعوض من التركة، أو بعوض من خارجها.</p>
 <p>وقد ذكر علي حيدر (درر الحكام): إن كانت التركة نقداً وبدل الصلح من <b>جنس آخر</b> صح الصلح قليلاً كان أو كثيراً بشرط التقابض في المجلس.</p>
 <h3>شروط صحة التخارج (عرض لما ذكره الباحث عبد القادر رحّال)</h3>
 <p class="small">العرض الآتي تلخيص لمقال منشور، وليس نصاً منقولاً، وما فيه من نسبة أقوال إلى المذاهب هو عزو الباحث نفسه إلى كتبهم.</p>
 <ol><li><b>أن يكون بين الورثة:</b> فإن كان المشتري أجنبياً وردَ البيع على حصة الوارث، فهو بيع عادي تسري عليه أحكام البيع، وليس تخارجاً.</li>
 <li><b>أن يكون الخارجُ مالكاً لما يخارج عنه:</b> فهو يبيع حصته الشائعة في التركة، والبائع لا بد أن يكون مالكاً أو وكيلاً.</li>
 <li><b>أن تكون الحصة معلومة أو قابلة للتعيين:</b> والأصل منع التصالح على المجهول. وينقل الباحث أن الشافعية يمنعونه، وأن الحنفية والحنابلة يجيزونه، وأن المالكية يجيزونه عند تعذّر معرفة القدر فقط، مع بقاء المنع إن أمكنت معرفته (نقلاً عن الحطاب والدردير بحسب عزو الباحث).</li>
 <li><b>أن يكون بدل التخارج مالاً معلوماً متقوَّماً مقدوراً على تسليمه:</b> فإن اتحد جنس البدل مع جنس ما في التركة من الربويات روعيت أحكام الربا والصرف، ومنها التقابض في المجلس. وإن كان عرضاً فلا يُشترط التقابض (نقلاً عن العيني وابن جزي وغيرهما بحسب عزو الباحث).</li>
 <li><b>ألا تكون التركة مستغرقة بالديون:</b> لقاعدة «لا تركة إلا بعد سداد الديون»، فيبطل العقد إن انعدم محله.</li></ol>
 <h3>الجانب القانوني (بحسب الباحث)</h3>
 <p>يذكر الباحث أن قانون الأسرة الجزائري لم يتناول التخارج لا صراحةً ولا ضمناً، ويعدّه نقصاً تشريعياً. ويُخرّجه على بيع التركة في القانون المدني، ويشير إلى مواده 361 (التزامات البائع) و404 (البائع للتركة لا يضمن إلا صفته وارثاً ما لم يُتفق على خلافه) و405 (نفاذ بيع التركة في حق الغير بإجراءات نقل الحقوق).</p>
 <h3>صلح الوارث عند المالكية من مصادرهم</h3>
 <p class="small">مصدر هذا القسم «المدونة» (كتاب الصلح، باب مصالحة المرأة من مورثها)، و«شرح الخرشي على مختصر خليل» مع حاشية العدوي، و«الشرح الكبير» للدردير مع حاشية الدسوقي (باب الصلح، مسألة «وعن إرث زوجة»)، و«التاج والإكليل» للمواق (باب الصلح). والعرض تلخيص، وما بين علامتي التنصيص نصٌّ قصير منقول.</p>
 <ul>
 <li><b>التكييف:</b> يدخل صلح الوارث عند خليل في «الصلح على غير المدّعى به بيعٌ»، ولذلك تجري عليه أحكام البيع والصرف والربا. وفي المدونة على لسان ابن القاسم: «الصلح بيع من البيوع».</li>
 <li><b>أن يكون العوض من التركة نفسها:</b> إذا ترك الميت ذهباً وورقاً وعروضاً، فصالح الورثةُ الزوجةَ (أو غيرها) بذهب من التركة قدر نصيبها من الذهب أو أقل جاز، بشرط حضور الذهب المصالَح عنه كله. وما تركته من الباقي هبةٌ للورثة، فيُراعى فيها الحوز قبل موتها، فإن ماتت قبله بطلت وكان لورثتها.</li>
 <li><b>أخذُ أكثر من النصيب:</b> يجيزه المالكية إذا كان الزائد ديناراً واحداً، لأن البيع والصرف يجتمعان في دينار، بشرط حضور جميع المتروك وقلّة ما يخصها من الدراهم والعروض. ويشرح اللخمي (فيما نقله المواق) هذا بمثال: إذا كانت دنانير التركة ثمانين ونصيب الزوجة منها عشرة، فأخذت عشرة دنانير من تلك الدنانير أو أقل جاز، وإن أعطاها الورثة العشرة من أموالهم منعه ابن القاسم ورآه ربا، لأنها كأنها باعت نصيبها من الدنانير والدراهم والعروض بهذه العشرة. وإن أخذت من دنانير الميت أحد عشر ديناراً جاز، لأن الصرف والبيع في دينار واحد جائز. ثم تفصّل حاشية الدسوقي الحالات إذا زاد على ذلك. وعليه فإن قاعدة «لا يأخذ المتخارج أكثر من نصيبه» ليست مطلقة عندهم، وهي بحسب ابن القاسم في المدونة مقيّدة بمنع صرفٍ مؤخَّر لا بسقف مالي مجرّد.</li>
 <li><b>أن يكون العوض من مال الورثة الخاص:</b> لا يجوز في الغالب بالدنانير أو الدراهم إذا كان في التركة نقد يبلغ حظُّها منه صرف دينار، لأنه يدخله التفاضل والتأخير والصرف. أما بالعروض فيجوز بشروط: أن يعرف الطرفان جميع التركة ويُسمّى كل صنف منها (دار ودابة وعبد ودين ونحوها)، وأن يحضر الموروث، وأن يُقرّ المدين ويحضر، وأن يخالف العرضُ المدفوع عرضَ الدَّين. وهذا موافق لشرط العلم بالمصالَح عنه الذي ذكره الباحثان.</li>
 <li><b>صلح أحد الورثة مع مدين التركة:</b> إذا صالح أحدُ الوارثين مدينَ التركة عن حقه بمال، فلشريكه الدخول معه فيما أخذ، ثم يكون الباقي من الدين بينهما (عند ابن يونس، نقله المواق)، وهذا ولو كان الصلح عن إنكار. ومثال خليل: لهما مائة دينار أصلها بينهما، فصالح أحدهما من جميع حقه على عشرة دنانير ولم يشخص إلى الغريم، أو شخص ولم يُعذر إلى شريكه. فشريكه مخيَّر بين تسليم ذلك ومتابعة الغريم بخمسين، أو أخذ خمسة من شريكه ومتابعة الغريم بخمسة وأربعين، ويبقى للمصالِح خمسة. فإن أُعذر إلى الشريك في الخروج معه أو في التوكيل فلم يفعل لم يدخل فيما اقتضاه. وفي الطعام تردد عند خليل.</li>
 <li><b>إذا كان في التركة دَين:</b> إن كان ذهباً أو فضة لم يجز الصلح بنقد من عند الوارث. وإن كان حيواناً أو عروضاً أو طعام قرض جاز بنقد إذا كان الغرماء حضوراً مقرّين وجرى وصف ذلك كله. وإن كان طعاماً مشترىً لم يجز لدخول بيع الطعام قبل استيفائه.</li>
 </ul>
 <p class="small">العناية في المصادر المالكية منصبّة على ضوابط الربا والصرف وبيع الدين والغرر، وأن الحساب الفرضي للأنصبة ليس موضوعها. وتبويب «الصلح والبيع» في الموقع يحسب الأنصبة فقط، وصحة العقد تُقرَّر بهذه الضوابط.</p>
 <h3>التخارج في تركة فيها حمل أو مفقود (عرض لما ذكره الباحث محمد فؤاد اللبان)</h3>
 <p class="small">تلخيص لبحث منشور، والعزو إلى المذاهب هو عزو الباحث، وسنده في الهوامش كتبٌ مثل «الشرح الكبير» للدردير و«المهذب» و«المغني».</p>
 <p><b>الأصل:</b> أن يقع التخارج بين ورثة أحياء موجودين، وأن يكون نصيب الخارج معلوماً محدداً. فإذا كان في التركة حمل أو مفقود صار النصيب مشكوكاً فيه، فبحث الفقهاء هل يصح التخارج أو القسمة قبل انكشاف الحال.</p>
 <p><b>الحمل:</b> ذكر الباحث قولين: الأول، وعزاه إلى المالكية على الراجح وإلى المشهور عند الشافعية، أن القسمة والتخارج لا يكونان قبل وضع الحمل، لأن الأنصبة مشكوك فيها والحقوق المالية تُبنى على اليقين. والثاني، وعزاه إلى وجه عند الحنفية وإلى الأصح عند الشافعية، أنهما يجوزان قبل الوضع دفعاً للضرر بطول الانتظار، ويُعامَل كل وارث بحاله:</p>
 <ul><li><b>من يرث في حال دون حال</b> (كالأخ الشقيق إن كان الحمل أنثى ورث الباقي، وإن كان ذكراً حُجب): لا يُعطى شيئاً ولا يتخارج حتى يتبين الحمل، لأن نصيبه مجهول.</li><li><b>من يرث بكل حال بنصيب ثابت</b> (كالزوجة مع الفرع الوارث): تأخذ نصيبها كاملاً ويصح تخارجها.</li><li><b>من يختلف نصيبه بين تقديرين:</b> يُعطى الأقل ويُوقف الباقي، أي يُعامل بالأضر.</li></ul>
 <p>وفي «التاج والإكليل» عن الزاهي: من هلك وزوجته حامل لم تأخذ زوجته أدنى سهميها حتى تضع، وللخمي في المسألة خمسة أقوال. فهذا النقل يوافق القول الأول ولا يوافق إعطاءها الأدنى قبل الوضع.</p>
 <p><b>المفقود:</b> إذا كان وارثاً وحيداً أُبقيت التركة حتى يتبين أمره أو تنقضي المدة القضائية. وإن كان معه غيره فللجمهور، بحسب الباحث، قسمة التركة على تقديرين: حياة المفقود ثم وفاته، ويُعامل الورثة بالأضر منهما، ويُحجز للمفقود الأحظّ له من التقديرين ويُودع عند أمين. فإن ظهر حياً أخذه، وإن ثبتت وفاته أو حكم القاضي بها رُدّ إلى مستحقيه وقت القسمة.</p>
 <p><b>أثر ذلك في التخارج:</b> يرى الباحث أن من لا يتأثر نصيبه بحياة المفقود ولا بوفاته، كزوجة لها الثمن لوجود أكثر من فرع وارث، يصح تخارجها ولا ينقض بظهور المفقود. أما المدة التي ينتظرها القاضي فيذكر الباحث فيها خلافاً (إطلاقها لاجتهاده أو تحديدها بسنوات).</p>
 <p><b>ما يمكن اختباره بالحاسبة:</b> ما سبق يوافق فكرة «الأضر» التي تطبقها تبويبات «الحمل» و«المفقود». وأما حكم صحة التخارج نفسه فمسألة فقهية لا تحسمها الحاسبة.</p>
 <div class="note">في الحساب: إن أخذ الخارج عوضاً من التركة نفسها قُسّم الباقي على من بقي بنسبة أنصبتهم الأصلية. وإن أخذ عوضاً من مال أحد الورثة حلّ هذا الوارث محله وأخذ نصيبه. استعمل تبويب «التخارج» في الموقع.</div>`,
 e:[
 {t:'mcq',q:'هل يشترط وجود نزاع بين الورثة لصحة التخارج؟',o:['نعم، لا يصح بدون نزاع','لا، يكفي التراضي','نعم أمام القاضي فقط','فقط بين الإخوة'],a:1,w:'التخارج لا يشترط فيه نزاع، وإنما يكفي التراضي.'},
 {t:'mcq',q:'الشرط الجوهري لصحة التخارج:',o:['أن يكون العوض معلوماً محدداً','أن يكون الخارج ذكراً','أن يخرج الأكبر','أن يكون العوض من التركة'],a:0,w:'لا بد أن يكون العوض معلوماً ومحدداً.'},
 {t:'mcq',q:'إذا استغرقت الديونُ التركةَ كلَّها فإن التخارج:',o:['صحيح لأن الورثة متراضون','باطل لانعدام محله، إذ لا تركة إلا بعد سداد الديون','صحيح بشرط حضور القاضي','صحيح إن كان العوض عرضاً'],a:1,w:'من الشروط التي ذكرها الباحث رحّال ألا تكون التركة مستغرقة بالديون، لقاعدة: لا تركة إلا بعد سداد الديون.'},
 {t:'mcq',q:'في تركة فيها حمل، زوجة لها الثمن لوجود فرع وارث في كل تقدير. هل يصح تخارجها بحسب ما عرضه الباحث؟',o:['لا، حتى يوضع الحمل مطلقاً','نعم، لأن نصيبها لا يتغير بحال الحمل','نعم بشرط حضور القاضي','لا، لأن الحمل وارث'],a:1,w:'ذكر الباحث أن من يرث بنصيب ثابت في كل الأحوال يأخذ نصيبه ويصح تخارجه، بخلاف من يرث في حال دون حال.'},
 {t:'mcq',q:'بحسب المدونة وشرح الخرشي والدسوقي، صلح الوارث بعوض من مال الورثة الخاص إذا كان في التركة نقد:',o:['جائز مطلقاً بأي عوض','لا يجوز بالنقد غالباً، ويجوز بالعروض إذا عُرفت التركة وحضرت','لا يجوز إلا بإذن القاضي','يجوز بالنقد ولو غابت التركة'],a:1,w:'المانع هو الصرف والتفاضل والتأخير في النقد، ويجوز بالعروض بشروط العلم بالتركة وحضورها وإقرار المدين.'},
 {t:'mcq',q:'لوارثين مائة دينار على غريم أصلها بينهما، فصالح أحدهما على عشرة من جميع حقه ولم يُعذر إلى شريكه. ماذا للشريك عند المالكية؟',o:['لا شيء له','يسلّم ويتبع الغريم بخمسين، أو يأخذ خمسة من شريكه ويتبع الغريم بخمسة وأربعين','يأخذ العشرة كاملة','يبطل الصلح'],a:1,w:'هذا مثال خليل في «التاج والإكليل» نقلاً عن المدونة: يُخيَّر الشريك بين التسليم ومتابعة الغريم بخمسين، وبين مشاركة المصالِح فيما أخذ فيأخذ خمسة ويتبع الغريم بخمسة وأربعين.'},
 {t:'mcq',q:'من يملك التخارج؟',o:['كل وارث ولو صغيراً','البالغ العاقل لأن فيه إسقاطاً للحق','الأب فقط','القاضي فقط'],a:1,w:'تنازل مالي كالبيع، لا يصح إلا من بالغ عاقل.'},
 {t:'mcq',q:'إن خرج وارث وأخذ مبلغاً من التركة نفسها، فإن الباقين يقتسمون الباقي:',o:['بالتساوي','بنسبة أنصبتهم الأصلية بعضها إلى بعض','للأكبر سناً','لبيت المال'],a:1,w:'يُقسَّم الباقي على الباقين بنسبة أنصبتهم الأصلية.'}]},

{t:'الإقرار بوارث',s:'إقرار بعض الورثة بوارث لم يثبت نسبه',
 b:`<p><b>تعريفه:</b> أن يُقرّ بعض الورثة بأن لهم وارثاً آخر (كأخ أو أخت) لا يوافقهم باقي الورثة على وجوده، ولم يثبت نسبه بالبيّنة.</p>
 <h3>أصل الحكم عند المالكية (نص مصدر)</h3>
 <p>نقل ابن القصار في «عيون الأدلة» (المسألتان 35 و36) أن المالكية في إقرار أحد الإخوة بأخ آخر مع إنكار الباقين: <b>لا يثبت نسب المُقَرّ به</b>، لأن قول المُقِرّ «هذا أخي» يتضمن دعوى على الميت (النسب) وهي غير مقبولة، ودعوى على نفسه (الإرث) وهي مقبولة في حقه. فيأخذ المُقَرّ به <b>مما في يد المُقِرّ</b> ما كان سيأخذه لو أقرّ معه الباقون.</p>
 <ul><li>إن كان المُقِرّ وارثاً وحيداً أعطى المُقَرّ به <b>نصف</b> ما في يده.</li><li>وإن كان أحد ابنين أعطاه <b>ثلث</b> ما في يده.</li></ul>
 <div class="note">ورد هذا في «عيون الأدلة» لابن القصار (كتاب الإقرار، تحقيق دار أسفار): المسألة 35 (ابنان يقرّ أحدهما بثالث فيعطيه ثلث ما في يده، ص289 وما بعدها بترقيم النسخة الإلكترونية) والمسألة 36 (ابن وحيد يقرّ بأخ فلا يثبت نسبه ويعطيه نصف ما في يده، ص302). وفي النص أن أبا حنيفة يوافق في الوحيد ويخالف في الابنين فيعطيه نصف ما في يده، وأن الشافعي يثبت النسب للوحيد.</div>
 <h3>الطريقة الحسابية (كما في كتاب محمد مشنان ص278-283)</h3>
 <ol><li><b>م1 (مسألة الإنكار):</b> نحلّ المسألة بالورثة الموجودين فقط، ولا نحسب المُقَرّ به.</li><li><b>م2 (مسألة الإقرار):</b> نحلّها بإضافة المُقَرّ به وارثاً كامل الاستحقاق، ونضع الرمز «ق» عند المُقِرّين.</li><li><b>الجامعة:</b> نوحّد الأصلين (بالتداخل أو التوافق أو التباين). غير المُقِرّين يأخذون من م1 (لأنهم أنكروا فلا ينقص نصيبهم)، والمُقِرّون يأخذون من م2، والمُقَرّ به يأخذ ما نقص من أيدي المُقِرّين: نصيبهم في م1 مطروحاً منه نصيبهم في م2.</li></ol>
 <h3>مثال (مشنان ص278)</h3>
 <p>زوجة وأخوان شقيقان وأختان شقيقتان، تُقرّ الأختان بأخ شقيق. م1 أصلها 8 وم2 أصلها 32. الجامعة 32: للزوجة 8، ولكل أخ شقيق (منكر) 8، ولكل أخت مُقِرّة 3، والمُقَرّ به 2 (= 4+4 من م1 مطروحاً منها 3+3 من م2).</p>
 <div class="note">في الموقع: «حالات خاصة» ثم «الإقرار بوارث». أمثلة الكتاب الأربعة (ص278 و279 و281 و283) تخرج مطابقة، وقاعدة ابن القصار (ابنان: الثلث، ابن وحيد: النصف) مختبَرة كذلك.</div>
 <h3>الإقرار بالنسب وبالوارث في «التاج والإكليل» (المواق، كتاب الإقرار)</h3>
 <ul>
 <li><b>من يستلحق:</b> الأب وحده. فلا تستلحق المرأة ولداً ولا يثبت نسبه منها (ابن رشد، والمدونة)، ولا يصح استلحاق الجد (مالك). ويلحق بمن استلحقه مجهولُ النسب ولو كبر أو أنكر، ما لم يكذّبه العقل (لصغر سنّ المستلحِق مثلاً) أو العادة، وما لم يكن رقيقاً لمن ينكره.</li>
 <li><b>استلحاق غير الولد</b> (أخ أو جد أو ابن ولد): لا يثبت به نسب مع وارث معروف، وقال سحنون إنه لا يعلم في ذلك خلافاً بين الناس. فإن لم يكن للمقرّ وارث معروف ولا موالٍ ففي استحقاق المقرّ له الميراث أقوال: فعن سحنون وأصبغ أنه يجوز الإقرار ويأخذ ميراثه ولا يثبت نسبه، وعن سحنون أيضاً (وقد رجّحه ابنه محمد) أنه لا يجوز لأن المسلمين يرثونه. واختلف النقل في نسبة القول الأول: عدّه ابن يونس قولة شاذة لابن القاسم، ونسبه أبو عمر إلى مالك وجمهور أصحابه، ونسبه ابن رشد إلى ابن القاسم في المدونة.</li>
 <li><b>إقرار عدلين من الورثة بوارث:</b> يثبت نسبه ويأخذ جميع إرثه من جميع التركة. فإن أقرّ من لا تثبت شهادته (واحد ولو عدلاً، أو جماعة غير عدول، أو نساء) فلا يثبت النسب بالإجماع، واختلفوا فيما يغرمونه. فعند أهل المدينة يستوفي المُقِرّ ما يجب له في حال الإقرار، فإن بقي في يده شيء مما أخذه في مسألة الإنكار دفعه إلى المُقَرّ به وإلا فلا شيء له. وهذا هو أصل الجامعة في الحاسبة. ونقل خليل عن ابن الحاجب أن العدل يحلف مع المُقَرّ به ويرث ولا يثبت النسب.</li>
 <li><b>أم وأخ، فتُقرّ الأم بأخ آخر:</b> تخرج نصف ما في يدها وهو السدس فيأخذه المُقَرّ له وحده، وهو قول مالك كما عزاه ابن شاس، واختيار محمد، وأظهر الأقوال عند ابن رشد. وقال ابن القاسم وأصبغ: نصف ما في يدها بين المُقَرّ له والأخ الآخر. ونبّه ابن عرفة إلى أن المسألة ليست في الموطأ خلافاً لظاهر نقل ابن شاس، وأنها أحد أربعة أقوال.</li>
 <li><b>«هذا أخي بل هذا»</b> من ابن وحيد: للأول نصف إرث أبيه، وللثاني نصف ما بقي في يده (سحنون)، وقيل له جميعه، وقال ابن رشد إن هذا أصح في النظر.</li>
 <li><b>نفى ولده بلعان ثم ادّعاه بعد موته:</b> إن ترك الولد ولداً لحق به وحُدّ، وإلا لم يُقبل قوله لأنه متّهم في ميراثه ولا يرثه (المدونة).</li>
 </ul>
 <h3>إقرار المريض لوارث (باب أركان الإقرار)</h3>
 <ul>
 <li>قال ابن الحاجب: لا يقبل إقرار المريض لمن يُتّهم عليه.</li>
 <li>ونقل المواق عن ابن رشد: إذا أقرّ لوارث <b>أبعد</b> ممن لم يقرّ له من الورثة (كمن أقرّ لعاصب وله أب، أو لأخ لأم وله أخ شقيق) جاز اتفاقاً. وإن أقرّ لوارث <b>مساوٍ أو أقرب</b> (كأحد أولاده أو لابنته وله عصبة) سقط اتفاقاً، إلا أن يكون له سبب يدل على صدقه، كأن يكون من لم يقرّ له عاقاً. وبين الحالين (كإقراره لأمه وله ابنة وأخ) قولان.</li>
 <li>وإقرار الزوج لزوجته في مرضه: إن عُلم ميله إليها سقط، وإن عُلم بغضه لها صحّ. فإن جُهل حاله فإن ورثه بكلالة سقط، وإن ورثه ولد ذكر واحد جاز، وكذا إن كانوا ذكوراً إلا أن يكون بعضهم صغيراً منها، وإن كان الولد إناثاً مع عصبة ففيه قولان.</li>
 </ul>
 <div class="note">الحاسبة تحسب نتيجة الإقرار بعد ثبوته على الوجه المبيَّن في الجامعة. أما ثبوته نفسه (الاتهام، والعدالة، وصفة الوارث) فمن أحكام الباب المذكورة أعلاه.</div>
 <h3>تعدد المُقِرّين (مشنان ص284-287)</h3>
 <p>إذا أقرّ أحد الورثة بوارث وأقرّ آخر بوارث مختلف، حُلّت مسألة الإنكار م1، ثم لكل مُقِرّ مسألة خاصة (م2 ثم م3) يُحتسب فيها من أقرّ به وحده. وفي الجامعة يأخذ كل مُقَرّ به ما نقص من يد من أقرّ به. مثال ص285: ابن وبنت، أقرّ الابن بأب وأقرّت البنت بابن: الجامعة 90، للابن 50 وللبنت 18 وللأب 10 وللابن المُقَرّ به 12 (وبالاختصار على 2: 25 و9 و5 و6 من 45).</p>
 <p>وإذا أقرّ الورثة كلهم ثبت النسب، فتُحلّ المسألة بإضافته وارثاً عادياً.</p>`,
 e:[
 {t:'mcq',q:'ما حكم نسب المُقَرّ به عند المالكية إذا أقرّ به أحد الورثة وأنكر الباقون؟',o:['يثبت نسبه كاملاً','لا يثبت نسبه ويأخذ مما في يد المُقِرّ','لا يأخذ شيئاً','يأخذ من أيدي المنكرين'],a:1,w:'لا يثبت نسبه، ويأخذ من يد المُقِرّ ما كان سيأخذه لو أقرّ معه الباقون.'},
 {t:'mcq',q:'في الجامعة، من أين يأخذ الوارث الذي أنكر؟',o:['من م1','من م2','من الوسط بين المسألتين','من المُقَرّ به'],a:0,w:'المنكر يأخذ نصيبه في مسألة الإنكار فلا ينقص بالإقرار.'},
 {t:'mcq',q:'ماتت امرأة عن أم وأخ، فأقرّت الأم بأخ آخر. كم يأخذ المُقَرّ له على القول الذي نقله المواق عن ابن شاس واختاره محمد؟',o:['السدس من التركة','الثلث من التركة','نصف التركة','لا شيء'],a:0,w:'تخرج الأم نصف ما في يدها وهو السدس (الثلث لها في مسألة الإنكار تنزل إلى السدس لو ثبت الأخ الثاني)، فيأخذه المُقَرّ له وحده. وهذا ما تعطيه الحاسبة: من 12 للأم 2 وللأخ المنكر 8 وللمُقَرّ له 2.'},
 {t:'mcq',q:'أقرّ عدلان من الورثة بوارث ثالث. ما أثر ذلك في النسب عند المالكية؟',o:['يثبت نسبه ويأخذ جميع إرثه','لا يثبت نسبه','يثبت نسبه ويأخذ نصف إرثه','لا يثبت إلا بحكم القاضي'],a:0,w:'قال المواق نقلاً عن ابن يونس: إن أقرّ رجلان عدلان ثبت نسب المُقَرّ به بشهادتهما وأخذ جميع موروثه من جميع المال.'},
 {t:'mcq',q:'ابن وحيد أقرّ بأخ له. كم يعطيه مما في يده؟',o:['نصفه','ثلثه','ربعه','لا شيء'],a:0,w:'يعطيه نصف ما في يده، لأنه لو أقرّ معه غيره لقسما التركة نصفين.'}]},

/* ===== القسم السادس: ملخصات للمراجعة (الجانب النظري) ===== */
{g:'القسم السادس: ملخصات للمراجعة (الجانب النظري)',t:'ملخص: الجد مع الإخوة في المذهب المالكي',s:'مذهب زيد، المعادّة، سقف الأخت، الأكدرية',
 b:`<p><b>القاعدة:</b> المالكية على مذهب زيد بن ثابت: الجد لا يحجب الإخوة الأشقاء ولا لأب (بخلاف الأب)، فإن لم يوجد إخوة فهو كالأب.</p>
 <h3>ما يأخذه الجد مع الإخوة</h3>
 <ul><li><b>إن لم يكن معهم صاحب فرض:</b> يأخذ الأحظّ له من: المقاسمة (كأنه أخ)، وثلث المال.</li>
 <li><b>إن كان معهم صاحب فرض:</b> يأخذ الأحظّ له من: المقاسمة، وثلث الباقي، وسدس جميع المال.</li></ul>
 <h3>المعادّة</h3><p>يعدّ الإخوة الأشقاء الإخوة لأب على الجد ليقلّ نصيبه، ثم يرجع نصيب الإخوة لأب إلى الأشقاء.</p>
 <p><b>سقف الأخت:</b> إذا كانت الشقيقة وحدها مع الإخوة لأب، فلا يزيد نصيبها على النصف ويرجع الباقي إلى الإخوة لأب.</p>
 <h3>الأكدرية</h3><p>زوج وأم وجد وأخت: تعول المسألة من 6 إلى 9، ثم يقتسم الجد والأخت نصيبيهما (4) للذكر مثل حظ الأنثيين فتصحّ من 27: للزوج 9، وللأم 6، وللجد 8، وللأخت 4.</p>
 <h3>أمثلة</h3>
 <div class="tbl"><table><tr><th>المسألة</th><th>الجد</th><th>الإخوة</th></tr>
 <tr><td>جد وأخوان شقيقان</td><td>1/3</td><td>2/3</td></tr>
 <tr><td>جد وخمسة إخوة وجدة</td><td>5/36 (المقاسمة 5/6 ÷ 6)، وثلث الباقي 5/18 هو الأحظّ</td><td>الجدة 1/6</td></tr></table></div>
 <div class="note"><b>تنبيه للطالب:</b> احسب الحالات الممكنة كلها (المقاسمة، وثلث الباقي، وسدس المال إن كان معه صاحب فرض) ثم خذ للجد الأحظّ منها، ولا تكتفِ بأول حالة تظهر لك.</div>`,
 e:[]},

{t:'ملخص: ميراث ذوي الأرحام عند المالكية',s:'القول القديم، وقول المتأخرين، والأصناف الأربعة',
 b:`<p><b>ذوو الأرحام:</b> الأقارب الذين ليسوا أصحاب فروض ولا عصبة (أولاد البنات، الأخوال، العمات...).</p>
 <ul><li><b>المذهب المالكي في أصله القديم:</b> لا يرثون، وما بقي بعد الفروض والعصبة يُصرف إلى بيت المال المنتظم.</li>
 <li><b>عند المتأخرين:</b> يرثون عند فقد أصحاب الفروض والعصبة، <b>على طريقة أهل التنزيل</b>: ينزَّل كل قريب منزلة من يدلي به إلى الميت.</li></ul>
 <p><b>الترتيب:</b> الفروض والعصبات، ثم الردّ على غير الزوجين، ثم ذوو الأرحام، ثم بيت المال. والزوج أو الزوجة يأخذ فرضه ثم يُعطى الباقي لذوي الأرحام.</p>
 <div class="tbl"><table><tr><th>الصنف</th><th>من هم</th><th>الطريقة</th></tr>
 <tr><td>الأول</td><td>أولاد البنات وأولاد بنات الابن</td><td>يُنزَّل كل فرع منزلة أصله ثم يقتسمون للذكر مثل حظ الأنثيين</td></tr>
 <tr><td>الثاني</td><td>الأجداد والجدات الرحميون</td><td>للذكر مثل حظ الأنثيين</td></tr>
 <tr><td>الثالث</td><td>أولاد الأخوات وبنات الإخوة</td><td>ينزَّل كل فرع منزلة أصله</td></tr>
 <tr><td>الرابع</td><td>العمات والأعمام لأم والأخوال والخالات</td><td>للأبوية الثلثان وللأمّيّة الثلث عند اجتماعهما</td></tr></table></div>
 <p><b>خطوات الحل:</b> (1) فرض الزوجين إن وُجدا. (2) تعيين أول صنف يوجد فيه أحد، فهو الوارث وحده. (3) توزيع الباقي على فروعه. (4) التحقق من أن المجموع واحد.</p>
 <div class="note"><b>تنبيه للطالب:</b> لا تنتقل إلى صنف من ذوي الأرحام إلا إذا فُقد الصنف الذي قبله، وللزوجين فرضهما أولاً ثم يُعطى الباقي. والحساب في هذا الملخص مبسّط ولا يفصّل تفاوت الدرجات وقوة القرابة.</div>`,
 e:[]},

{t:'ملخص: المناسخات بأبسط طريقة',s:'أربع خطوات وثلاث حالات: انقسام، توافق، تباين',
 b:`<p><b>المناسخة:</b> أن يموت وارث قبل قسمة تركة مورّثه، فتنتقل حصته إلى ورثته. نريد قسمة التركة <b>مرة واحدة</b> بين الأحياء.</p>
 <h3>الخطوات الأربع</h3>
 <ol><li>صحّح المسألة الأولى (ص1) واكتب سهام كل وارث.</li>
 <li>عيّن سهام الميت الثاني (س)، وحلّ مسألته وحدها وصحّحها (ص2).</li>
 <li>قارن (س) بـ(ص2): <b>انقسام</b> (س تقبل القسمة على ص2): ف1=1، ف2=س÷ص2، الجامعة ص1. <b>توافق</b> (قاسم مشترك ق): ف1=ص2÷ق، ف2=س÷ق، الجامعة ص1×ف1. <b>تباين:</b> ف1=ص2، ف2=س، الجامعة ص1×ص2.</li>
 <li>اضرب سهام الأحياء في ف1، وسهام ورثة الميت في ف2، واجمع لمن ورث من المسألتين، ثم تحقق أن المجموع = الجامعة.</li></ol>
 <p>إن مات أكثر من واحد فاجعل الجامعة الناتجة المسألة الأولى وكرّر.</p>
 <h3>أمثلة</h3>
 <ul><li><b>انقسام:</b> مات عن زوجة وابنين، ثم ماتت الزوجة عن ابنيها: ص1 = 16، س = 2، ص2 = 2. لكل ابن 7 + 1 = 8 من 16.</li>
 <li><b>تباين:</b> مات عن ابنين وبنت، ثم مات أحد الابنين عن ابن وبنت: ص1 = 5، س = 2، ص2 = 3. الجامعة 15: الابن الحي 6، البنت 3، ابن الميت 4، بنته 2.</li>
 <li><b>توافق:</b> مات عن زوجة وابن وبنت (24: 3، 14، 7)، ثم مات الابن عن زوجة وأم وابن (24: 3، 4، 17). س=14، ق=2، ف1=12، ف2=7، الجامعة 288.</li></ul>
 <div class="note">أخطاء شائعة: نسيان إسقاط الميت الثاني من المسألة الأولى، واستعمال الأصل قبل التصحيح، ونسيان جمع نصيب من ورث من المسألتين، وترك التحقق. وللتطبيق استعمل تبويب «المناسخات» في الحاسبة.</div>`,
 e:[]},

{t:'ملخص: التخارج',s:'التعريف والأقسام والصور الحسابية الثلاث',
 b:`<p><b>التخارج:</b> تصالح الورثة على ترك بعضهم نصيبه من التركة لبعضهم الآخر مقابل شيء معلوم. ولا يصح إلا من بالغ عاقل رشيد، وبعوض معلوم.</p>
 <p><b>أقسامه:</b> باعتبار الأطراف (البعض من الكل، الكل من البعض، البعض من البعض)، وباعتبار العوض (من التركة أو من خارجها).</p>
 <div class="tbl"><table><tr><th>الصورة</th><th>الحكم الحسابي</th></tr>
 <tr><td>العوض من التركة نفسها</td><td>يُقسم الباقي على الباقين بنسبة أنصبتهم الأصلية</td></tr>
 <tr><td>وارث واحد يدفع العوض</td><td>يضم نصيب الخارج إلى نصيبه</td></tr>
 <tr><td>الباقون جميعاً يدفعون</td><td>يقتسمون نصيب الخارج بنسبة أنصبتهم</td></tr></table></div>
 <p><b>مثال:</b> زوجة وابن وبنت (1/8، 7/12، 7/24). تخارجت الزوجة: إن دفع الابن وحده فله 17/24 وللبنت 7/24. وإن دفع الابن والبنت معاً فللابن 2/3 وللبنت 1/3.</p>
 <div class="note"><b>تنبيه للطالب:</b> لا يصح التخارج إلا برضا الخارج وبلوغه ورشده وبعوض معلوم. وبعد التخارج احسب نصيب كل وارث بإحدى الصور الثلاث، وتحقّق أن المجموع يساوي الواحد.</div>`,
 e:[]},

{t:'ملخص: ميراث الحمل والمفقود',s:'الشرطان، الحالات، الأقل والموقوف',
 b:`<h3>الحمل</h3>
 <p>يرث بشرطين: وجوده في الرحم وقت وفاة المورّث، وولادته حياً. والطريقة: نقدّر حالات الحمل المحتملة، ونعطي كل وارث <b>الأقل</b>، ونوقف الباقي إلى الولادة.</p>
 <p><b>مثال:</b> زوجة حامل وأم (الأصل 24): الزوجة 3/24 (إن وُلد حياً) أو 6/24 (إن لم يوجد)، فتعطى 3. والأم 4/24 أو 8/24، فتعطى 4. ويوقف 17/24. فإن وُلد ميتاً كُمّل لهما.</p>
 <h3>المفقود</h3>
 <p>نقدّره حياً ثم ميتاً، ونعطي كل وارث الأقل، ونوقف نصيب المفقود إلى ظهور حاله أو الحكم بموته.</p>
 <p><b>مثال:</b> زوجة وابن مفقود وبنت: للزوجة 3/24 في الحالين، وللبنت 7/24 (إن كان حياً) أو 12/24 (إن كان ميتاً) فتعطى 7. ويوقف 14/24 للمفقود.</p>
 <div class="note"><b>تنبيه للطالب:</b> لا تُعطِ الورثة إلا الأقل المتيقَّن، وأوقف الباقي حتى تظهر ولادة الحمل أو حال المفقود. واعتمد في مدة الحمل ومدة انتظار المفقود ما قُرّر لك في المحاضرة.</div>`,
 e:[]},

{t:'ملخص: ميراث الخنثى',s:'المشكل وغير المشكل ونصف مجموع الحالين',
 b:`<p><b>غير المشكل:</b> من ظهرت فيه علامات أحد الجنسين فيُعامل بها. و<b>المشكل:</b> من لم يتبين أمره.</p>
 <p><b>الطريقة (كما في المحاضرة):</b> نحلّ المسألة مرتين (ذكراً ثم أنثى)، ويأخذ كل وارث نصف مجموع نصيبيه.</p>
 <div class="tbl"><table><tr><th>المسألة: ابن وخنثى مشكل</th><th>ذكراً</th><th>أنثى</th><th>نصف المجموع</th></tr>
 <tr><td>الابن</td><td>1/2</td><td>2/3</td><td>7/12</td></tr>
 <tr><td>الخنثى</td><td>1/2</td><td>1/3</td><td>5/12</td></tr></table></div>
 <div class="note"><b>تنبيه للطالب:</b> احلل المسألة مرتين (ذكراً ثم أنثى)، وخذ نصف مجموع نصيب كل وارث، وتحقّق أن المجموع يساوي الواحد.</div>`,
 e:[]},

{t:'ملخص: التنزيل',s:'المواد 169 إلى 172: الشروط والسقف',
 b:`<p><b>التنزيل:</b> وصية واجبة لأحفاد الميت الذين مات أصلهم قبله أو معه، فينزَّلون منزلة أصلهم فيأخذون ما كان سيأخذه لو بقي حياً.</p>
 <h3>الشروط والمقدار</h3>
 <ul><li>أن يكون أصل المستحق ميتاً قبل المورّث أو معه.</li><li>ألا يكون المستحق وارثاً فعلاً.</li><li>ألا يكون المورّث قد أعطاه بغير عوض ما يساويه.</li><li><b>السقف:</b> لا يزيد على ثلث التركة، فإن زاد نقص إليه.</li></ul>
 <p><b>مثال:</b> مات عن ابنين وبنتين وحفيد من ابن مات قبله، ونصيب أصله 1/6 (دون الثلث). للحفيد 1/6، ويقسم 5/6 على الابنين والبنتين: لكل بنت 5/36، وللابنين معاً 5/9.</p>
 <p>التحقق: 6/36 + 5/36 + 5/36 + 20/36 = 1.</p>
 <div class="note"><b>تنبيه للطالب:</b> لا يستحق الحفيد التنزيل إلا بالشروط المذكورة، ولا يزيد نصيبه على الثلث، ثم يُقسم الباقي على الورثة بالفريضة. واعتمد في ترتيب الحساب ما قُرّر لك في المحاضرة.</div>`,
 e:[]},
];

LESSONS.forEach(l=>l.e.forEach(x=>{if(x.t!=='mcq')return;const c=x.o[x.a];for(let i=x.o.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x.o[i],x.o[j]]=[x.o[j],x.o[i]]}x.a=x.o.indexOf(c)}));
const PROG={};
try{Object.assign(PROG,JSON.parse(localStorage.getItem('mw_prog')||'{}'))}catch(e){}
const saveProg=()=>{try{localStorage.setItem('mw_prog',JSON.stringify(PROG))}catch(e){}};
const AD='٠١٢٣٤٥٦٧٨٩';
function parseFr(s){s=(s||'').trim().replace(/[٠-٩]/g,d=>AD.indexOf(d)).replace(/\s+/g,'').replace('÷','/');if(!s)return null;let m=s.match(/^(\d+)\/(\d+)$/);if(m&&+m[2]>0)return E.fr(+m[1],+m[2]);if(/^\d+$/.test(s))return E.fr(+s);return null}
function calcRows(h,m){
  const r=E.solve(h,m),rows=[];
  Object.keys(h).filter(k=>h[k]>0).forEach(k=>{
    const he=r.heirs.find(x=>x.key===k),bl=r.blocked.find(x=>x.key===k);
    const cnt=he?he.count:(bl?bl.count:h[k]);
    rows.push({key:k,label:he?he.label:(bl?bl.label:E.NAMES[k][h[k]>1?1:0]),count:cnt,exp:he?he.share:E.fr(0),why:he?he.why:(bl?bl.reason:'لا شيء له')});
  });
  if(!r.bayt.isZero())rows.push({key:'bayt',label:m==='A'?'بيت المال (الباقي)':'الباقي',count:0,exp:r.bayt,why:'ما بقي بعد الفروض ولا عاصب'});
  return {r,rows};
}
const LC=['A','B','C'];
let curL=-1,chal=null;
(()=>{let n=0;LESSONS.forEach((x,i)=>{if(x.nw){x.k='n'+i;n++}else x.k=n?i-n+1:i})})();
const exKey=(l,i)=>((LESSONS[l]&&LESSONS[l].k)!==undefined?LESSONS[l].k:l)+'-'+i;
function renderLessonList(){
  const done=l=>LESSONS[l].e.filter((_,i)=>PROG[exKey(l,i)]).length;
  const tot=PROG._t||0,ok=PROG._c||0;
  let o=`<div class="card"><h2>الدروس التفاعلية</h2><p>${LESSONS.length} درساً قصيراً، في كل درس شرح وتمارين تصحَّح فوراً. حلّ التمارين بنفسك ثم قارن مع الحل المفصّل.</p>
  <div class="row"><span class="chip g">إجابات صحيحة: ${ok}</span><span class="chip">محاولات: ${tot}</span><button class="btn alt" id="lsReset" style="padding:4px 14px">تصفير التقدّم</button><button class="btn" id="chalBtn">تحدٍّ عشوائي</button></div></div>
  <div class="lgrid">${LESSONS.map((x,i)=>`${x.g?`<h3 class="lgh">${x.g}</h3>`:''}<button class="lcard" data-l="${i}"><span class="ln">${i+1}</span><b>${x.t}</b><span class="small">${x.s}</span>${x.e.length?`<span class="bar2"><i style="width:${done(i)/x.e.length*100}%"></i></span><span class="small">${done(i)} من ${x.e.length} تمارين</span>`:'<span class="small">ملخص للمراجعة</span>'}</button>`).join('')}</div>`;
  $('#lessonView').innerHTML=o;
}
function exHtml(l,i,ex){
  const id=exKey(l,i);
  if(ex.t==='mcq')return `<div class="exc" data-ex="${id}"><div class="q"><span class="chip">سؤال</span> ${ex.q}</div><div class="opts">${ex.o.map((x,j)=>`<button class="opt" data-mcq="${l},${i},${j}">${x}</button>`).join('')}</div><div class="fb" id="fb-${id}"></div></div>`;
  const {rows}=calcRows(ex.h,ex.m);
  return `<div class="exc" data-ex="${id}"><div class="q"><span class="chip">تمرين حساب</span> الصيغة: <b>${MODES[LC.indexOf(ex.m)].t}</b>. أدخل نصيب كل وارث ككسر من التركة (مثل 1/6)، واكتب 0 لمن لا شيء له.${ex.note?`<div class="small">${ex.note}</div>`:''}</div>
   <div class="crow">${rows.map(r=>`<label>${r.label}${r.count>1?` (${r.count})`:''}<span class="small"> — نصيب الجميع</span><input data-k="${r.key}" placeholder="مثال 1/6" inputmode="text" dir="ltr"></label>`).join('')}${ex.base?`<label>أصل المسألة (عدد السهام)<input data-k="_base" placeholder="مثال 12" inputmode="numeric" dir="ltr"></label>`:''}</div>
   <div class="row" style="margin-top:8px"><button class="btn" data-chk="${l},${i}">تحقّق</button><button class="btn alt" data-sol="${l},${i}">الحل المفصّل</button><button class="btn alt" data-open="${l},${i}">افتح في الحاسبة</button></div><div class="fb" id="fb-${id}"></div><div id="sol-${id}"></div></div>`;
}
function expandLesson(h){return h.replace(/\[\[TASH:(\{.*?\})\]\]/g,(m,j)=>{try{const J=JSON.parse(j);return tashStages(E.buildTable(E.solve(Object.assign({},J.h),J.m||'A')))}catch(e){return ''}})}
function openLesson(l){
  curL=l;const x=LESSONS[l];
  $('#lessonView').innerHTML=`<div class="row" style="margin-bottom:8px"><button class="btn alt" id="lsBack">← كل الدروس</button><button class="btn" id="chalBtn">تحدٍّ عشوائي</button></div>
  <div class="card"><h2>الدرس ${l+1}: ${x.t}</h2><div class="edu">${expandLesson(x.b)}</div></div>
  <div class="card">${x.e.length?`<h2>التمارين</h2>${x.e.map((e,i)=>exHtml(l,i,e)).join('')}`:''}
  <div class="row" style="justify-content:space-between;margin-top:12px">${l>0?`<button class="btn alt" data-l="${l-1}">← الدرس السابق</button>`:'<span></span>'}${l<LESSONS.length-1?`<button class="btn" data-l="${l+1}">الدرس التالي →</button>`:'<span></span>'}</div></div>`;
  window.scrollTo({top:0,behavior:'smooth'});
}
function count(ok,id){PROG._t=(PROG._t||0)+1;if(ok){if(!PROG[id])PROG._c=(PROG._c||0)+1;PROG[id]=true}saveProg()}
function checkCalc(h,m,box,id,withBase){
  const {r,rows}=calcRows(h,m);let allOk=true,out='';
  rows.forEach(row=>{
    const inp=box.querySelector(`input[data-k="${row.key}"]`);const v=parseFr(inp.value);
    const ok=v&&v.eq(row.exp);if(!ok)allOk=false;
    out+=`<li class="${ok?'ok':'bad'}"><b>${row.label}</b>: ${ok?'صحيح ✓':(v?`ليس ${v.str()}`:'اكتب كسراً مثل 1/6')} ${ok?'':`— الصواب <b>${row.exp.str()}</b>`}<div class="small">${esc(row.why)}</div></li>`;
  });
  if(withBase){const b=box.querySelector('input[data-k="_base"]');const ok=b&&parseInt(b.value.replace(/[٠-٩]/g,d=>AD.indexOf(d)))===r.base;if(!ok)allOk=false;out+=`<li class="${ok?'ok':'bad'}"><b>أصل المسألة</b>: ${ok?'صحيح ✓':`الصواب <b>${r.base}</b>`}</li>`}
  count(allOk,id);
  return `<div class="verdict ${allOk?'ok':'bad'}">${allOk?'أحسنت! إجابتك صحيحة.':'راجع الإجابات المشار إليها ثم حاول مرة أخرى.'}</div><ul class="fbl">${out}</ul>`;
}
const POOL=[['husband','wives'],'father','mother','gf','gm_m','gm_p','sons','daughters','gsons','gdaughters','fb','fs','pb','ps','mb','ms','ufb'];
function randomProblem(){
  for(let t=0;t<200;t++){
    const h={};const n=2+Math.floor(Math.random()*3);
    if(Math.random()<.55){if(Math.random()<.5)h.wives=1+Math.floor(Math.random()*2);else h.husband=1}
    while(Object.keys(h).length<n){const k=POOL[1+Math.floor(Math.random()*(POOL.length-1))];h[k]=['sons','daughters','fb','fs','pb','ps','mb','ms','gsons','gdaughters'].includes(k)?1+Math.floor(Math.random()*3):1}
    const r=E.solve(h,'A');
    if(r.errors.length||r.heirs.length<2||r.heirs.length>5)continue;
    if(h.husband&&h.wives)continue;
    return h;
  }
  return {husband:1,mother:1,sons:1};
}
function openChallenge(){
  const h=randomProblem();chal={h,m:'A'};
  $('#lessonView').innerHTML=`<div class="row" style="margin-bottom:8px"><button class="btn alt" id="lsBack">← كل الدروس</button><button class="btn" id="chalBtn">مسألة أخرى</button></div>
  <div class="card"><h2>التحدّي العشوائي</h2><p class="small">مسألة جديدة في كل مرة. أصل المذهب المالكي. استعمل ما تعلمته، واكتب 0 لمن يُحجب. حاول أولاً قبل أن تضغط «الحل المفصّل».</p>${exHtml('c',0,{t:'calc',h,m:'A',base:1})}</div>`;
}
$('#lessonView').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.l!==undefined&&b.classList.contains('lcard')||(b.dataset.l!==undefined&&!b.classList.contains('lcard')))return openLesson(+b.dataset.l);
  if(b.id==='lsBack'){curL=-1;chal=null;return renderLessonList()}
  if(b.id==='chalBtn')return openChallenge();
  if(b.id==='lsReset'){Object.keys(PROG).forEach(k=>delete PROG[k]);saveProg();return renderLessonList()}
  if(b.dataset.mcq){const [l,i,j]=b.dataset.mcq.split(',').map(Number);const ex=LESSONS[l].e[i];const id=exKey(l,i);const ok=j===ex.a;
    b.parentNode.querySelectorAll('.opt').forEach((x,k)=>{x.classList.remove('okc','badc');if(k===ex.a&&ok||k===j&&!ok)x.classList.add(ok?'okc':'badc')});
    $('#fb-'+id).innerHTML=`<div class="verdict ${ok?'ok':'bad'}">${ok?'إجابة صحيحة ✓':'ليست هذه الإجابة، حاول مرة أخرى.'}</div>${ok?`<div class="small">${ex.w}</div>`:''}`;count(ok,id);return}
  if(b.dataset.chk){const [l,i]=b.dataset.chk.split(',');const ex=l==='c'?{h:chal.h,m:'A',base:1}:LESSONS[+l].e[+i];const id=exKey(l,i);const box=b.closest('.exc');
    $('#fb-'+id).innerHTML=checkCalc(ex.h,ex.m,box,id,!!ex.base);return}
  if(b.dataset.sol){const [l,i]=b.dataset.sol.split(',');const ex=l==='c'?{h:chal.h,m:'A'}:LESSONS[+l].e[+i];const id=exKey(l,i);
    const input=Object.assign({},ex.h);const r=E.solve(input,ex.m);const net=null;
    const _m=mode;mode=ex.m;let _tc='';try{_tc=tableCard(r,null)}catch(e){}mode=_m;const sc=$('#sol-'+id);sc.innerHTML=`${_tc}<div class="card" style="margin-top:10px">${explain(r,{net})}${r.steps.length?`<h3>مسائل خاصة</h3><ol class="steps">${r.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:''}</div>`;return}
  if(b.dataset.open){const [l,i]=b.dataset.open.split(',');const ex=l==='c'?{h:chal.h,m:'A'}:LESSONS[+l].e[+i];loadCalc(ex.h,ex.m);return}
});
function loadCalc(h,m){E.KEYS.forEach(k=>val[k]=0);Object.assign(val,h);gender=h.husband?'f':'m';mode=m;
  $('#tzOn').checked=false;document.querySelectorAll('#gender button').forEach(bb=>bb.classList.toggle('on',bb.dataset.g===gender));drawModes();drawHeirs();tab('calc');run()}

const VCASES=/*CASES*/[];
function drawVerify(){
  const body=$('#vBody');if(body.dataset.d)return;body.dataset.d=1;
  const NM={A:'الأول: المذهب المالكي الأصلي',B:'الثاني: المتأخرون (مع الرد)',C:'الثالث: قانون الأسرة'};
  const FR=k=>{try{return E.LABELS?E.LABELS[k]:k}catch(e){return k}};
  let ok=0,tot=0;const groups=[];const idx={};
  VCASES.forEach(c=>{let r,got={},pass=false,err='';
    try{r=E.solve(c.i,c.m);r.heirs.forEach(h=>got[h.key]=h.share.str());if(!r.bayt.isZero())got.bayt=r.bayt.str();
      pass=JSON.stringify(Object.keys(c.e).sort().map(k=>[k,c.e[k]]))===JSON.stringify(Object.keys(got).sort().map(k=>[k,got[k]]))}catch(e){err=String(e)}
    tot++;if(pass)ok++;
    const lab={};if(r)r.heirs.forEach(h=>lab[h.key]=h.label);
    const fmt=o=>Object.keys(o).map(k=>(k==='bayt'?'بيت المال':(lab[k]||k))+' '+o[k]).join('، ');
    if(!(c.g in idx)){idx[c.g]=groups.length;groups.push({g:c.g,rows:[]})}
    groups[idx[c.g]].rows.push(`<tr><td>${esc(c.n)}</td><td class="small">${NM[c.m]||c.m}</td><td class="small">${esc(fmt(c.e))}</td><td style="font-weight:700;color:${pass?'#1e7a3c':'#b3261e'}">${pass?'مطابق ✓':'غير مطابق ✗'}${pass?'':'<div class="small">'+esc(err||fmt(got))+'</div>'}</td></tr>`)});
  const sm=$('#vSum');sm.className='verdict '+(ok===tot?'ok':'bad');sm.textContent=`النتيجة: ${ok} من ${tot} حالة مطابقة للحكم المنصوص في مصدرها.`;
  body.innerHTML=groups.map(g=>`<h3 style="margin-top:16px">${esc(g.g)}</h3><div class="tbl"><table><tr><th>المسألة</th><th>الصيغة</th><th>الحكم المنصوص (أنصبة)</th><th>نتيجة المحرّك</th></tr>${g.rows.join('')}</table></div>`).join('');
}
document.querySelectorAll('main section.tab').forEach(stackify);
/*EXTRAS*/
setGender();drawModes();drawHeirs();drawAr();
const raw0=(location.hash||'').slice(1),h0=raw0.split('?')[0];tab(TABS.includes(h0)?h0:'calc');if(h0==='calc'&&raw0.includes('?'))applyQ(raw0.split('?')[1]);window.__inited=1;
})();
