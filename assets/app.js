(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'$'+Math.round(n).toLocaleString('en-US');
const rng=(a,b)=>Math.round(a)===Math.round(b)?money(a):money(a)+' – '+money(b);
const up={pcp:'uc',uc:'er',er:'er'};

/* ---------- state ---------- */
const st={sex:'male',view:'front',region:null,sym:new Set(),sev:'moderate',dur:'days',sel:null,pinned:false,set:'pcp',setTouched:false,cov:'cash',ft:'all',
 ins:{cp_pcp:27,cp_uc:50,cp_er:0,ded:1955,coi:20,oop:10600},zip:'',loc:null,places:null,origin:null,note:''};
try{const sv=JSON.parse(localStorage.getItem('pathwise3')||'{}');if(sv.ins)Object.assign(st.ins,sv.ins);if(sv.cov)st.cov=sv.cov;if(sv.zip)st.zip=sv.zip;if(sv.sex==='female')st.sex='female'}catch(e){}
const save=()=>{try{localStorage.setItem('pathwise3',JSON.stringify({ins:st.ins,cov:st.cov,zip:st.zip,sex:st.sex}))}catch(e){}};

const SK=Object.keys(SRC);
{const sb=$$('.stats b');if(sb.length>2){sb[0].textContent=SY.length;sb[1].textContent=CO.length;sb[2].textContent=SK.length}}

/* ---------- body figure ---------- */
// anatomical part -> symptom region, per view
const PART={front:{head:'head',hair:'head',neck:'head',trapezius:'head',chest:'chest',abs:'abdomen',obliques:'abdomen',deltoids:'arms',biceps:'arms',triceps:'arms',forearm:'arms',hands:'arms',adductors:'legs',quadriceps:'legs',knees:'legs',tibialis:'legs',calves:'legs',ankles:'legs',feet:'legs'},
 back:{head:'head',hair:'head',neck:'head',trapezius:'back','upper-back':'back','lower-back':'back',gluteal:'back',deltoids:'arms',triceps:'arms',forearm:'arms',hands:'arms',adductors:'legs',hamstring:'legs',calves:'legs',ankles:'legs',feet:'legs'}};
const ORDER={front:['head','chest','abdomen','arms','legs','skin'],back:['head','back','arms','legs','skin']};
const svg=$('#body'),tip=$('#tip');
function drawBody(){
 const b=BODY[st.sex][st.view],map=PART[st.view],groups={};
 b.p.forEach(p=>{const r=map[p.s];if(!r)return;(groups[r]=groups[r]||[]).push(...p.d.map(d=>`<path d="${d}"${p.s==='hair'?' class="hair"':''}/>`))});
 svg.setAttribute('viewBox',b.vb);
 svg.innerHTML=`<path class="o" d="${b.o}"/>`+Object.entries(groups).map(([r,ps])=>`<g data-r="${r}" tabindex="0" role="button" aria-label="${esc(REG[r])}">${ps.join('')}</g>`).join('');
 $('#regs').innerHTML=ORDER[st.view].map(r=>`<button data-r="${r}">${esc(REG[r])}</button>`).join('');
 paintBody();
}
function paintBody(){
 $$('#body g[data-r]').forEach(g=>{g.classList.toggle('sel',g.dataset.r===st.region);g.setAttribute('aria-pressed',g.dataset.r===st.region)});
 $$('.regs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===st.region));
 $$('[data-sex]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sex===st.sex));
 $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===st.view));
}
function hover(r){$$('#body g[data-r]').forEach(g=>g.classList.toggle('hov',g.dataset.r===r));$$('.regs button').forEach(b=>b.classList.toggle('hov',b.dataset.r===r))}
function pickRegion(r){
 st.region=r;
 const needView=r==='back'?'back':(r==='chest'||r==='abdomen')?'front':null;
 if(needView&&needView!==st.view){st.view=needView;drawBody()}else paintBody();
 renderReg();renderSteps();
}
svg.addEventListener('click',e=>{const g=e.target.closest('g[data-r]');if(g)pickRegion(g.dataset.r)});
svg.addEventListener('keydown',e=>{const g=e.target.closest('g[data-r]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pickRegion(g.dataset.r)}});
svg.addEventListener('pointermove',e=>{
 const g=e.target.closest('g[data-r]');hover(g?g.dataset.r:null);
 if(!g||e.pointerType==='touch'){tip.classList.remove('on');return}
 const box=$('.bodyw').getBoundingClientRect();tip.textContent=REG[g.dataset.r];tip.style.left=(e.clientX-box.left)+'px';tip.style.top=(e.clientY-box.top)+'px';tip.classList.add('on');
});
svg.addEventListener('pointerleave',()=>{hover(null);tip.classList.remove('on')});
$('#regs').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b)pickRegion(b.dataset.r)});
$('#regs').addEventListener('pointerover',e=>{const b=e.target.closest('[data-r]');hover(b?b.dataset.r:null)});
$('#regs').addEventListener('pointerleave',()=>hover(null));
$$('[data-sex]').forEach(b=>b.onclick=()=>{st.sex=b.dataset.sex;save();drawBody()});
$$('[data-view]').forEach(b=>b.onclick=()=>{st.view=b.dataset.view;if(st.view==='back'&&(st.region==='chest'||st.region==='abdomen'))st.region=null;if(st.view==='front'&&st.region==='back')st.region=null;drawBody();renderReg();renderSteps()});

/* ---------- steps ---------- */
function renderSteps(){
 const s1=!!st.region||st.sym.size>0,s2=st.sym.size>0;
 $$('#steps [data-s]').forEach(el=>{const n=+el.dataset.s;el.className=(n===1&&s1)||(n===2&&s2)?'done':(n===1&&!s1)||(n===2&&s1&&!s2)||(n===3&&s2)?'on':''});
}

/* ---------- examples ---------- */
const EXS=[{n:'Sore throat and fever',r:'head',s:['sorethroat','fever','swollenglands']},{n:'Lower back pain',r:'back',s:['lowback','stiffness']},{n:'Twisted ankle',r:'legs',s:['anklepain','swelling','injury']},{n:'Burning when peeing',r:'abdomen',s:['burnurine','frequrine']}];
$('#ex').insertAdjacentHTML('beforeend',EXS.map((x,i)=>`<button data-x="${i}">${esc(x.n)}</button>`).join(''));
$('#ex').addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b)return;const x=EXS[+b.dataset.x];st.sym=new Set(x.s);st.pinned=false;st.setTouched=false;pickRegion(x.r);update();$('#causes').scrollIntoView()});

/* ---------- region panel ---------- */
function renderReg(){
 const r=st.region;
 if(!r){$('#reg').innerHTML=`<div class="pick"><b style="color:var(--ink)">Where does it hurt?</b> Tap the body, search above, or choose an area.<div class="regs">${Object.keys(REG).map(k=>`<button data-pr="${k}">${esc(REG[k])}</button>`).join('')}</div></div>`;return}
 const cs=CO.filter(c=>c.r.includes(r)),ss=SY.filter(s=>s.r.includes(r));
 $('#reg').innerHTML=`<div class="rh"><h3>${esc(REG[r])}</h3><button class="lnk" data-pr="">Change area</button></div>
 <span class="lbl" style="margin-top:14px">Symptoms here <span style="font-weight:400">· red dot means a warning sign</span></span>
 <div class="chips">${ss.map(s=>`<button class="chip${s.lv?' rf':''}" data-s="${s.id}" aria-pressed="${st.sym.has(s.id)}">${esc(s.n)}</button>`).join('')}</div>
 <span class="lbl" style="margin-top:20px">Common issues here</span>
 <div class="conds">${cs.map(c=>`<button data-c="${c.id}" class="${st.sel===c.id?'sel':''}">${esc(c.n)}<small>${esc(SET[c.care])}${c.chr?' · ongoing':''}</small></button>`).join('')}</div>`;
}
$('#reg').addEventListener('click',e=>{
 const s=e.target.closest('[data-s]'),c=e.target.closest('[data-c]'),pr=e.target.closest('[data-pr]');
 if(pr){pickRegion(pr.dataset.pr||null);return}
 if(s)toggleSym(s.dataset.s);
 if(c){const cd=CM[c.dataset.c];cd.s.slice(0,2).forEach(x=>st.sym.add(x));st.sel=cd.id;st.pinned=true;st.setTouched=false;update();$('#causes').scrollIntoView()}
});
function toggleSym(id){st.sym.has(id)?st.sym.delete(id):st.sym.add(id);st.pinned=false;st.setTouched=false;update()}
function renderMine(){
 const a=[...st.sym];
 $('#minew').hidden=!a.length;
 $('#mine').innerHTML=a.map(id=>`<button class="chip${SYM[id].lv?' rf':''}" data-x="${id}" aria-label="Remove ${esc(SYM[id].n)}">${esc(SYM[id].n)} <b aria-hidden="true">×</b></button>`).join('');
}
$('#mine').addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(b)toggleSym(b.dataset.x)});
$('#clr').onclick=()=>{st.sym.clear();st.sel=null;st.pinned=false;st.setTouched=false;update()};

function seg(id,key,after){
 const el=$('#'+id);
 const paint=()=>el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st[key]));
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st[key]=b.dataset.v;paint();after&&after()});
 paint();return paint;
}
seg('sev','sev',()=>{st.setTouched=false;update()});
seg('dur','dur',()=>update());
const paintSet=seg('set','set',()=>{st.setTouched=true;renderCost();renderCare()});
seg('cov','cov',()=>{save();renderCost();renderCare()});
seg('ft','ft',()=>renderCare());

/* ---------- search ---------- */
const q=$('#q'),sug=$('#sug');let sugI=-1,sugL=[];
const norm=s=>s.toLowerCase().replace(/[^a-z0-9 ]/g,' ');
q.addEventListener('input',()=>{
 const v=norm(q.value).trim();sugI=-1;
 if(!v){sug.hidden=true;return}
 const words=v.split(/\s+/);
 const hit=t=>words.every(w=>norm(t).split(/\s+/).some(x=>x.startsWith(w)));
 sugL=[
  ...Object.entries(REG).filter(([k,n])=>hit(n+' '+k)).map(([k,n])=>({k:'r',id:k,n,t:'Body area'})),
  ...SY.filter(s=>hit(s.n+' '+s.kw)).map(s=>({k:'s',id:s.id,n:s.n,t:st.sym.has(s.id)?'Added':'Symptom'})),
  ...CO.filter(c=>hit(c.n)).map(c=>({k:'c',id:c.id,n:c.n,t:'Condition'}))
 ].slice(0,9);
 sug.innerHTML=sugL.length?sugL.map((x,i)=>`<button role="option" data-i="${i}"><span>${esc(x.n)}</span><small>${x.t}</small></button>`).join(''):`<p class="mut" style="padding:12px 14px;font-size:15px;margin:0">No match for “${esc(q.value)}”. Try a simpler word like “pain”, “rash” or “cough”, or tap the body.</p>`;
 sug.hidden=false;
});
function choose(x){
 if(x.k==='r')pickRegion(x.id);
 if(x.k==='s'){st.sym.add(x.id);st.pinned=false;st.setTouched=false;if(!SYM[x.id].r.includes(st.region))pickRegion(SYM[x.id].r[0]);update()}
 if(x.k==='c'){const cd=CM[x.id];cd.s.slice(0,2).forEach(s=>st.sym.add(s));st.sel=cd.id;st.pinned=true;st.setTouched=false;pickRegion(cd.r[0]);update();$('#causes').scrollIntoView()}
 q.value='';sug.hidden=true;
}
sug.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)choose(sugL[+b.dataset.i])});
q.addEventListener('keydown',e=>{
 if(sug.hidden||!sugL.length)return;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sugI=(sugI+(e.key==='ArrowDown'?1:-1)+sugL.length)%sugL.length;sug.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',i===sugI))}
 if(e.key==='Enter'){e.preventDefault();choose(sugL[Math.max(sugI,0)])}
 if(e.key==='Escape')sug.hidden=true;
});
document.addEventListener('click',e=>{if(!e.target.closest('.srch'))sug.hidden=true});

/* ---------- ranking and warning signs ---------- */
function rankAll(){
 const U=[...st.sym];if(!U.length)return[];
 return CO.map(c=>{
  const w=c.s.map((s,i)=>i<2?2:1),tot=w.reduce((a,b)=>a+b,0);
  const hit=c.s.filter(s=>st.sym.has(s));if(!hit.length)return null;
  const mw=c.s.reduce((a,s,i)=>a+(st.sym.has(s)?w[i]:0),0);
  let sc=.55*(mw/tot)+.45*(hit.length/U.length);
  if(st.region&&c.r.includes(st.region))sc+=.04;
  if(st.dur==='long')sc*=c.chr?1.15:.92;
  if(st.dur==='hours')sc*=c.chr?.9:1.05;
  if(st.sev==='severe'&&c.care!=='pcp')sc*=1.06;
  if(st.sev==='mild'&&c.care==='er'&&!hit.some(s=>SYM[s].lv))sc*=.85;
  const urg=hit.some(s=>SYM[s].lv);
  return{c,sc:Math.min(sc,.99),hit,urg,miss:c.s.filter(s=>!st.sym.has(s))};
 }).filter(x=>x&&(x.sc>.18||x.urg)).sort((a,b)=>(b.urg-a.urg)||(b.sc-a.sc));
}
function getFlags(){
 const U=st.sym,h=a=>a.every(x=>U.has(x)),f=[];
 U.forEach(id=>{const s=SYM[id];if(s.lv)f.push({lv:s.lv,m:s.msg})});
 if(h(['chestpain','sob']))f.push({lv:'call',m:'Chest pain together with shortness of breath needs emergency evaluation.'});
 if(U.has('chestpain')&&st.sev==='severe')f.push({lv:'call',m:'Severe chest pain should be checked in an emergency room.'});
 if(h(['fever','stiffneck']))f.push({lv:'today',m:'Fever with a stiff neck can be meningitis. Get seen right away.'});
 if(U.has('headinjury')&&(U.has('vomiting')||U.has('confusion')))f.push({lv:'call',m:'Vomiting or confusion after a head injury needs an emergency room.'});
 if(U.has('legswelling')&&(U.has('sob')||U.has('painbreath')))f.push({lv:'call',m:'A swollen leg with breathing trouble can mean a clot has reached the lungs.'});
 if(U.has('abpain')&&st.sev==='severe')f.push({lv:'today',m:'Severe belly pain is worth same-day emergency care.'});
 if(U.has('flankpain')&&U.has('fever'))f.push({lv:'today',m:'Side pain with fever can be a kidney infection or infected stone. Get seen today.'});
 if(U.has('jointred')&&U.has('fever'))f.push({lv:'today',m:'A hot, swollen joint with fever needs same-day care to rule out infection.'});
 return f;
}
const careFor=(c,flags)=>{if(flags.length)return'er';if(!c)return'pcp';let k=c.care;if(st.sev==='severe')k=up[k];return k};

let R=[],F=[];
function update(){
 R=rankAll();F=getFlags();
 if(!(st.pinned&&st.sel))st.sel=R[0]?R[0].c.id:null;
 else if(!R.find(x=>x.c.id===st.sel)){const c=CM[st.sel];R.unshift({c,sc:0,hit:c.s.filter(s=>st.sym.has(s)),miss:c.s.filter(s=>!st.sym.has(s)),picked:1})}
 if(!st.setTouched){st.set=careFor(st.sel&&CM[st.sel],F);paintSet()}
 renderMine();renderReg();renderSteps();renderFlags();renderRank();renderDet();renderCost();renderCare();
}
const ICW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v4M12 17.5v.5"/></svg>';
function renderFlags(){
 if(!F.length){$('#flags').innerHTML='';return}
 const call=F.some(f=>f.lv==='call'),ms=[...new Set(F.map(f=>f.m))];
 $('#flags').innerHTML=`<div class="flag ${call?'call':'today'}" role="alert">${ICW}<h3>${call?'Call 911 or go to the nearest ER now':'Get medical care today'}</h3>
 <ul>${ms.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>
 <p style="margin-top:6px">${call?'Don’t drive yourself. <a href="tel:911">Call 911</a> (dial 9-1-1). The causes below are for context only.':'An urgent care or ER can see you without an appointment. <a href="#care">Find one nearby</a>.'}</p></div>`;
}
const lab=x=>x.picked?['You picked','s']:x.urg?['Fits a warning sign','e']:x.sc>=.6?['Strong match','s']:x.sc>=.38?['Possible','']:['Less likely',''];
function renderRank(){
 const n=st.sym.size;
 $('#csub').textContent=n?`Ranked by how well ${n} symptom${n>1?'s':''} fit. Pick one to see details, costs and where to go.`:'Add symptoms above to see what might be going on.';
 if(!R.length){$('#rank').innerHTML=`<div class="empty">${n?'No close matches in this guide. A primary care visit is a good next step if symptoms persist.':'Nothing yet. Tap the body or try an example to get started.'}</div>`;return}
 $('#rank').innerHTML=R.slice(0,6).map((x,i)=>{const [t,k]=lab(x),er=x.c.care==='er';return`<button data-c="${x.c.id}" class="${st.sel===x.c.id?'sel':''}" aria-pressed="${st.sel===x.c.id}">
 <span class="n">${i+1}</span><span class="t">${esc(x.c.n)}</span><span class="m ${er?'e':k}">${er&&!x.urg?'Emergency · ':''}${t}</span>
 <span class="bar"><i style="width:${Math.round((x.picked?.5:x.sc)*100)}%"></i></span>
 <span class="w">Matches ${x.hit.map(s=>SYM[s].n.toLowerCase()).join(', ')}</span></button>`}).join('');
}
$('#rank').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;st.sel=b.dataset.c;st.pinned=true;st.setTouched=false;st.set=careFor(CM[st.sel],F);paintSet();renderRank();renderDet();renderCost();renderCare();renderReg()});
function renderDet(){
 const x=R.find(r=>r.c.id===st.sel);
 if(!x){$('#det').innerHTML='<h3>Your results will appear here</h3><p class="mut">Each likely cause comes with a plain-English explanation, what to expect, what you can do now, and where to go: primary care, urgent care or the emergency room.</p>';return}
 const c=x.c,k=careFor(c,F);
 $('#det').innerHTML=`<div><span class="lbl">${x.picked?'Selected condition':'Why it fits'}</span><h3>${esc(c.n)}</h3><p style="margin-top:12px;font-size:17px">${esc(c.ab)}</p></div>
 <div class="why">${c.s.map(s=>`<span class="${st.sym.has(s)?'y':''}">${st.sym.has(s)?'✓ ':''}${esc(SYM[s].n)}</span>`).join('')}</div>
 <div class="go ${k==='er'?'er':''}"><span class="mut" style="font-size:14px">Where to go</span><b>${SET[k]}</b><span class="mut" style="font-size:14px">${k!==c.care?'Upgraded because of '+(F.length?'warning signs':'severity'):''}</span><a class="btn" href="#care" style="margin-inline-start:auto;min-height:40px">Find nearby</a></div>
 <div class="dl"><div><h4>What to expect</h4><p>${esc(c.ex)}</p></div><div><h4>What you can do now</h4><p>${esc(c.now)}</p></div></div>
 ${x.miss.length&&!x.picked?`<p class="mut" style="font-size:14px">Also common with this: ${x.miss.map(s=>SYM[s].n.toLowerCase()).join(', ')}.</p>`:''}
 <a class="btn" href="#costs" style="align-self:flex-start">See cost estimate</a>`;
}

/* ---------- costs ---------- */
const PLAN=.9; // insurer rates average about 90% of hospital cash prices (Wang et al., Health Affairs 2023)
const RXG=12,RXB=36; // average generic and preferred-brand copays (KFF 2026)
const sref=s=>s?s.split(',').map(k=>SK.indexOf(k)+1).filter(Boolean):[];
function lines(c,set){
 const L=VIS[set].map(v=>({n:v.n,d:v.d,lo:v.r[0],hi:v.r[1],k:'v',s:v.s}));
 if(!c)return L;
 [...(c.t||[]),...(c.x||[])].forEach(id=>{
  const it=IT[id];
  if(it.rx){L.push({n:it.n,d:it.d,lo:it.o[0],hi:it.o[1],k:it.otc?'otc':'rx',brand:it.brand,s:it.s});return}
  if(it.at.includes(set)){
   if(set==='er'&&!it.e){L.push({n:it.n,d:'Usually billed inside the ER facility fee',lo:0,hi:0,k:'inc',s:it.s});return}
   const r=set==='er'?it.e:it.o;L.push({n:it.n,d:it.d,lo:r[0],hi:r[1],k:'s',later:it.later,s:it.s});return}
  if(it.ref){L.push({n:it.n,d:'Referred to an outside imaging center or clinic',lo:it.o[0],hi:it.o[1],k:'s',s:it.s});return}
  L.push({n:it.n,d:'Usually not offered here',lo:0,hi:0,k:'na'});
 });
 (c.m||[]).forEach(m=>L.push({n:m.n,d:'Possible, not included in the total',lo:m.r[0],hi:m.r[1],k:'mb',s:m.s}));
 return L;
}
function total(c,set){
 const L=lines(c,set).filter(l=>l.k==='v'||l.k==='s'||l.k==='rx'||l.k==='otc'),I=st.ins;
 const cash=[0,1].map(j=>L.reduce((a,l)=>a+(j?l.hi:l.lo),0));
 const cp=+I['cp_'+set]||0,D=+I.ded||0,co=Math.min(+I.coi||0,100)/100,M=I.oop===''?Infinity:(+I.oop||0);
 const ins=[0,1].map(j=>{
  const v=x=>j?x.hi:x.lo;
  const visitAllowed=L.filter(l=>l.k==='v').reduce((a,l)=>a+PLAN*v(l),0);
  const svc=L.filter(l=>l.k==='s').reduce((a,l)=>a+PLAN*v(l),0);
  const pool=svc+(cp>0?0:visitAllowed);
  const ded=Math.min(pool,D),coin=Math.max(0,pool-D)*co;
  const rx=L.filter(l=>l.k==='rx').reduce((a,l)=>a+(j&&l.brand?RXB:RXG),0);
  const otc=L.filter(l=>l.k==='otc').reduce((a,l)=>a+v(l),0);
  const covered=Math.min(cp+ded+coin+rx,M);
  return{cp,ded,coin,rx,otc,t:covered+otc,plan:Math.max(0,visitAllowed+svc-Math.min(cp+ded+coin,M)),viaDed:cp===0};
 });
 return{cash,ins,L};
}
function renderCost(){
 const c=st.sel&&CM[st.sel],set=st.set,T=total(c,set),ins=st.cov==='ins',cpOn=+st.ins['cp_'+set]>0;
 $('#insf').hidden=!ins;
 $('#cth').innerHTML=c?`What ${esc(c.n.toLowerCase().replace(/\(.*\)/,'').trim())} could <em>cost</em>`:'What a visit could <em>cost</em>';
 const vis=lines(c,set),mx=Math.max(...vis.map(l=>l.hi),1);
 $('#items').innerHTML=vis.map(l=>{
  const pl=ins&&(l.k==='s'||(l.k==='v'&&!cpOn));
  const lo=pl?l.lo*PLAN:l.lo,hi=pl?l.hi*PLAN:l.hi;
  const pr=l.k==='na'?'—':l.k==='inc'?'Included':ins&&l.k==='v'&&cpOn?'Copay':ins&&l.k==='rx'?(l.brand?'$12 – $36 copay':'$12 copay'):rng(lo,hi);
  const sr=sref(l.s);
  return`<div class="it ${l.k}"><div><div class="nm">${esc(l.n)}</div><div class="nt">${esc(l.d)}${pl?' · plan rate':''}${l.later?' · per session':''}${sr.length?` · <a href="#src" class="sr">source ${sr.join(', ')}</a>`:''}</div></div><div class="pr">${pr}</div>
  ${l.k==='na'||l.k==='inc'?'':`<div class="rb"><i style="left:${lo/mx*100}%;width:${Math.max((hi-lo)/mx*100,1)}%"></i></div>`}</div>`}).join('');
 const k=c?careFor(c,F):'pcp';let warn='';
 if(c&&k==='er'&&set!=='er')warn='This usually needs an emergency room. A clinic will likely send you on, and you could pay twice.';
 else if(c&&k==='pcp'&&set==='er')warn='An ER visit for this usually costs far more than needed. Primary or urgent care can handle it.';
 if(!c)warn='Add symptoms to include tests and treatments. This shows the visit fee only.';
 const I=T.ins,big=[...T.L].sort((a,b)=>b.hi-a.hi)[0];
 $('#tot').innerHTML=`<span class="sub">${ins?'Your estimated out-of-pocket':'Estimated total, cash price'} · ${SET[set]}</span>
 <div class="big">${ins?rng(I[0].t,I[1].t):rng(T.cash[0],T.cash[1])}</div>
 ${ins?`<div class="sum">${I[0].viaDed?'<div><span>Visit fee</span><span>through deductible</span></div>':`<div><span>Visit copay</span><span>${money(I[0].cp)}</span></div>`}<div><span>Toward your deductible</span><span>${rng(I[0].ded,I[1].ded)}</span></div><div><span>Coinsurance (${Math.min(+st.ins.coi||0,100)}%)</span><span>${rng(I[0].coin,I[1].coin)}</span></div>${I[1].rx?`<div><span>Prescription copays</span><span>${rng(I[0].rx,I[1].rx)}</span></div>`:''}${I[1].otc?`<div><span>Over-the-counter</span><span>${rng(I[0].otc,I[1].otc)}</span></div>`:''}<div><span>Your plan pays about</span><span>${rng(I[0].plan,I[1].plan)}</span></div></div>`
 :`<div class="sum"><div><span>Biggest cost</span><span>${esc(big?big.n:'Visit')}</span></div><div><span>Before you go</span><span>Ask for the self-pay price</span></div></div>`}
 ${warn?`<div class="warn">${warn}</div>`:''}`;
 const all=['pcp','uc','er'].map(s=>{const t=total(c,s);return{s,r:ins?[t.ins[0].t,t.ins[1].t]:t.cash}}),M=Math.max(...all.map(a=>a.r[1]),1);
 $('#cmp').innerHTML=`<span class="lbl" style="margin:0">Same issue, three settings</span>`+all.map(a=>`<div class="row ${a.s===set?'on':''}"><span>${SET[a.s]}</span><span class="tr"><i style="left:${a.r[0]/M*100}%;width:${Math.max((a.r[1]-a.r[0])/M*100,1.5)}%"></i></span><span class="v">${rng(a.r[0],a.r[1])}</span></div>`).join('');
}
$('#srcl').innerHTML=SK.map(k=>`<li><a href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a></li>`).join('');
document.addEventListener('click',e=>{if(e.target.closest('.sr'))$('#src').open=true});
$$('#insf input').forEach(i=>{i.value=st.ins[i.id];i.addEventListener('input',()=>{st.ins[i.id]=i.value===''&&i.id==='oop'?'':Math.max(0,+i.value||0);save();renderCost();renderCare()})});

/* ---------- care finder ---------- */
const TY={er:{n:'Emergency room',q:'emergency room',best:'Warning signs, severe pain, breathing trouble and serious injuries. Open 24/7.',col:'#d23a2b'},
 hosp:{n:'Hospital, ER not confirmed',q:'hospital',best:'',col:'#e8958b'},
 uc:{n:'Urgent care',q:'urgent care',best:'Same-day care for infections, sprains, cuts and fevers. Walk-ins welcome.',col:'#df8a00'},
 pcp:{n:'Primary care',q:'primary care doctor',best:'Ongoing or mild issues, follow-ups and referrals. Usually needs an appointment.',col:'#2a46d6'},
 sp:{n:'Specialist',q:'specialist',best:'',col:'#8a8378'}};
const gm=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
const gd=d=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(d);
const am=q=>'https://maps.apple.com/?q='+encodeURIComponent(q);
const pill=(k,label)=>`<span class="pill" style="--dot:${TY[k].col}">${esc(label||TY[k].n)}</span>`;
function estText(k){
 const c=st.sel&&CM[st.sel];if(k==='sp'||k==='hosp')return'';
 const t=total(c,k),r=st.cov==='ins'?[t.ins[0].t,t.ins[1].t]:t.cash;
 return`${c?'Typical cost for '+esc(c.n.toLowerCase())+' here':'Typical visit fee'}: <b style="color:var(--ink)">${rng(r[0],r[1])}</b> ${st.cov==='ins'?'out of pocket':'cash'}`;
}
function renderCare(){
 const c=st.sel&&CM[st.sel],rec=c?careFor(c,F):'pcp';
 $('#ftsp').textContent=c&&c.sp?c.sp:'Specialists';
 $('#fsub').textContent=c?`For ${c.n.toLowerCase()}, ${SET[rec].toLowerCase()} is the best fit. Enter a city or ZIP code, or use your location.`:'Enter a city or ZIP code, or use your location.';
 if(st.places){renderLive();return}
 const types=['er','uc','pcp','sp'].filter(k=>st.ft==='all'||st.ft===k).filter(k=>k!=='sp'||(c&&c.sp));
 const near=st.loc?`near ${st.loc.lat.toFixed(4)},${st.loc.lon.toFixed(4)}`:st.zip?'near '+st.zip:'near me';
 $('#cres').innerHTML=(st.note?`<div class="note">${esc(st.note)}</div>`:'')+`<div class="tg">${types.map(k=>{
  const t=TY[k],q=(k==='sp'?(c.spq||c.sp):t.q)+' '+near,est=estText(k);
  return`<div class="tc card ${k===rec?'rec':''}"><div class="top"><h3>${k==='sp'?esc(c.sp):t.n}</h3>${k===rec?'<span class="pill best">Best fit</span>':''}</div>
  <p>${k==='sp'?`For follow-up on ${esc(c.n.toLowerCase())}. Many plans need a referral first.`:t.best}</p>
  ${est?`<p>${est}</p>`:''}
  <div class="acts"><a class="btn pri" href="${gd(q)}" target="_blank" rel="noopener">Directions to nearest</a><a class="btn" href="${gm(q)}" target="_blank" rel="noopener">Google Maps</a><a class="btn" href="${am(q)}" target="_blank" rel="noopener">Apple Maps</a></div></div>`}).join('')}</div>`;
}

function hav(a,b,c,d){const R=3958.8,r=x=>x*Math.PI/180,dl=r(c-a),dn=r(d-b);const h=Math.sin(dl/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
async function jfetch(u,o,ms=12000){const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),ms);try{const r=await fetch(u,{...o,signal:ac.signal});if(!r.ok)throw new Error(r.status);return await r.json()}finally{clearTimeout(tm)}}
function classify(t){
 const nm=(t.name||'')+' '+(t.healthcare||'');
 const spc=(t['healthcare:speciality']||'').toLowerCase();
 if(t.amenity==='hospital'||t.healthcare==='hospital')return t.emergency==='yes'?'er':t.emergency==='no'?'pcp':'hosp';
 if(/urgent|walk.?in|immediate care|express care|minute ?clinic|citymd|patient first|medexpress|carenow|concentra|gohealth|afc /i.test(nm)||t.healthcare==='urgent_care')return'uc';
 if(spc&&!/general|family|primary|internal/.test(spc))return'sp';
 return'pcp';
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function toPlace(t,y,x,o){
 if(y==null||!t.name)return null;
 const street=[t['addr:housenumber'],t['addr:street']].filter(Boolean).join(' ');
 return{name:t.name,k:classify(t),spc:t['healthcare:speciality']||'',lat:+y,lon:+x,mi:hav(o.lat,o.lon,+y,+x),addr:[street,t['addr:city']].filter(Boolean).join(', '),ph:t.phone||t['contact:phone']||''};
}
// Nominatim: fast; hospitals, clinics and doctors; one request per second per its usage policy
async function nomPlaces(o){
 const dy=.16,dx=.16/Math.cos(o.lat*Math.PI/180),vb=[o.lon-dx,o.lat+dy,o.lon+dx,o.lat-dy].map(n=>n.toFixed(4)).join(',');
 const out=[];
 for(const [i,a] of ['hospital','clinic','doctors'].entries()){
  if(i)await sleep(1100);
  const j=await jfetch('https://nominatim.openstreetmap.org/search?format=jsonv2&bounded=1&limit=40&extratags=1&addressdetails=1&amenity='+a+'&viewbox='+vb);
  j.forEach(r=>{const ad=r.address||{},t={...(r.extratags||{}),name:r.name,[r.category]:r.type,'addr:housenumber':ad.house_number,'addr:street':ad.road,'addr:city':ad.city||ad.town||ad.village||ad.suburb};out.push(toPlace(t,r.lat,r.lon,o))});
 }
 return out.filter(Boolean);
}
// Overpass: fuller results including urgent care; main server, then a public mirror
async function opPlaces(o){
 const OP=['https://overpass-api.de/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
 const a=`(around:12000,${o.lat},${o.lon})`;
 const ql=`[out:json][timeout:30];(nwr["amenity"="hospital"]${a};nwr["healthcare"="hospital"]${a};nwr["amenity"="clinic"]${a};nwr["healthcare"="clinic"]${a};nwr["amenity"="doctors"]${a};nwr["healthcare"="doctor"]${a};nwr["healthcare"="urgent_care"]${a};);out center tags 300;`;
 let err;
 for(const u of OP){try{const d=await jfetch(u,{method:'POST',body:'data='+encodeURIComponent(ql),headers:{'Content-Type':'application/x-www-form-urlencoded'}},35000);return(d.elements||[]).map(e=>toPlace(e.tags||{},e.lat??e.center?.lat,e.lon??e.center?.lon,o)).filter(Boolean)}catch(e){err=e}}
 throw err;
}
let searchId=0;
async function liveSearch(lat,lon,label){
 const id=++searchId,o={lat,lon,label};
 $('#cres').innerHTML='<div class="prog" role="status">Looking up hospitals, urgent care and doctors near '+esc(label)+'…</div>';
 let all=[];
 const merge=arr=>{
  if(id!==searchId)return;
  const seen=new Map();
  [...all,...arr].forEach(p=>{const key=p.name.toLowerCase()+'|'+Math.round(p.lat*300)+'|'+Math.round(p.lon*300);const prev=seen.get(key);seen.set(key,prev?{...prev,k:prev.k==='hosp'&&p.k==='er'?'er':prev.k,ph:prev.ph||p.ph,addr:prev.addr||p.addr,spc:prev.spc||p.spc}:p)});
  all=[...seen.values()].sort((a,b)=>a.mi-b.mi);
  st.places=all;st.origin=o;st.note='';renderLive();
 };
 const op=opPlaces(o).then(merge,()=>null);
 let nomOk=true;
 try{merge(await nomPlaces(o))}catch(e){nomOk=false}
 if(!nomOk||!all.length){await op;if(id===searchId&&!all.length)throw new Error('no data')}
}

/* map */
let map=null,mk=[],tiles=null;
const dark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches};
const tileURL=()=>`https://{s}.basemaps.cartocdn.com/${dark()?'dark_all':'light_all'}/{z}/{x}/{y}{r}.png`;
function setTiles(){if(!map)return;if(tiles)map.removeLayer(tiles);tiles=L.tileLayer(tileURL(),{maxZoom:19,subdomains:'abcd',attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors © <a href="https://carto.com/attributions">CARTO</a>'}).addTo(map)}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',setTiles);
new MutationObserver(setTiles).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
function loadLeaflet(){return new Promise((res,rej)=>{if(window.L)return res();const l=document.createElement('link');l.rel='stylesheet';l.href='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';document.head.appendChild(l);const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)})}

function renderLive(){
 const c=st.sel&&CM[st.sel],rec=c?careFor(c,F):'pcp',spk=c&&c.spk?new RegExp(c.spk,'i'):null;
 const isRec=p=>p.k===rec||(rec==='er'&&p.k==='hosp');
 const isSpec=p=>p.k==='sp'&&spk&&spk.test(p.spc+' '+p.name);
 let groups;
 if(st.ft==='all'){
  const best=st.places.filter(isRec).slice(0,6);
  const spec=st.places.filter(p=>!best.includes(p)&&isSpec(p)).slice(0,4);
  const rest=st.places.filter(p=>!best.includes(p)&&!spec.includes(p)&&(p.k!=='sp'||!spk)).slice(0,24);
  groups=[[`Best fit${c?' for '+esc(c.n.toLowerCase()):''}`,TY[rec].n,best],[c&&c.sp?esc(c.sp):'',spec.length?'Matching specialists':'',spec],['Also nearby','Nearest first',rest]].filter(g=>g[2].length);
 }else{
  let P=st.places.filter(p=>p.k===st.ft||(st.ft==='er'&&p.k==='hosp'));
  if(st.ft==='sp'&&spk){const m=P.filter(isSpec);if(m.length)P=m}
  groups=[[st.ft==='sp'&&c&&c.sp?esc(c.sp):TY[st.ft].n+(st.ft==='er'?'s and hospitals':''),'Nearest first',P.slice(0,30)]];
 }
 const shown=groups.flatMap(g=>g[2]);
 const spq=c?(c.spq||c.sp||'specialist'):'specialist';
 const est=estText(rec);
 let idx=0;
 $('#cres').innerHTML=`<div class="note">${shown.length} places near ${esc(st.origin.label)}, from OpenStreetMap, which can be incomplete.${est?' '+est+'.':''} <a href="${gm((st.ft==='sp'?spq:TY[st.ft==='all'?rec:st.ft].q)+' near '+st.origin.lat+','+st.origin.lon)}" target="_blank" rel="noopener">More on Google Maps</a> · <button class="lnk" id="reset" style="padding:0">Clear results</button></div>
 <div class="live"><div class="ll" id="ll">${shown.length?groups.map(([t,sub,arr])=>`<h3 class="grp">${t}<small>${sub}</small></h3>`+arr.map(p=>{const i=idx++;const lab=p.k==='sp'&&p.spc?p.spc.split(';')[0].replace(/_/g,' ').replace(/^./,m=>m.toUpperCase()):'';
  return`<div class="pl card" data-i="${i}"><div class="nm">${esc(p.name)}</div><div class="ds">${p.mi.toFixed(1)} mi</div>
  <div class="mt">${pill(p.k,lab)}${p.addr?`<span class="sep">${esc(p.addr)}</span>`:''}${p.ph?`<span class="sep"><a href="tel:${esc(p.ph.replace(/[^+\d]/g,''))}">${esc(p.ph)}</a></span>`:''}</div>
  <div class="acts"><a class="btn pri" href="${gd(p.lat+','+p.lon)}" target="_blank" rel="noopener">Directions</a><a class="btn" href="https://maps.apple.com/?daddr=${p.lat},${p.lon}" target="_blank" rel="noopener">Apple Maps</a></div></div>`}).join('')).join(''):'<div class="prog">Nothing of this type found nearby. Try another type or the Google Maps link above.</div>'}</div>
 <div class="mapc card"><div id="map" aria-label="Map of nearby care"></div><div class="legend">${['er','hosp','uc','pcp','sp'].map(k=>`<span style="--dot:${TY[k].col}"><i></i>${TY[k].n}</span>`).join('')}<span style="--dot:var(--ink)"><i></i>You</span></div></div></div>`;
 $('#reset').onclick=()=>{st.places=null;renderCare()};
 loadLeaflet().then(()=>{
  if(map){map.remove();map=null;tiles=null}
  map=L.map('map',{scrollWheelZoom:false}).setView([st.origin.lat,st.origin.lon],13);
  setTiles();
  const ink=getComputedStyle(document.body).color;
  L.circleMarker([st.origin.lat,st.origin.lon],{radius:7,color:'#fff',weight:3,fillColor:ink,fillOpacity:1}).addTo(map).bindTooltip('You');
  mk=shown.map(p=>L.circleMarker([p.lat,p.lon],{radius:8,color:'#fff',weight:2,fillColor:TY[p.k].col,fillOpacity:1}).addTo(map).bindPopup(`<b>${esc(p.name)}</b><br>${esc(TY[p.k].n)} · ${p.mi.toFixed(1)} mi<br><a href="${gd(p.lat+','+p.lon)}" target="_blank" rel="noopener">Directions</a>`));
  if(mk.length)map.fitBounds(L.featureGroup(mk).getBounds().pad(.12),{maxZoom:15});
 }).catch(()=>{$('#map').innerHTML='<div class="prog">The map couldn’t load. Directions links still work.</div>'});
 $('#ll').onclick=e=>{const el=e.target.closest('.pl');if(!el||e.target.closest('a'))return;const i=+el.dataset.i;$$('.pl').forEach(x=>x.classList.toggle('on',x===el));if(map&&mk[i]){map.setView(mk[i].getLatLng(),16);mk[i].openPopup()}};
}
function fallback(note){st.places=null;st.note=note;renderCare()}
$('#ff').addEventListener('submit',async e=>{
 e.preventDefault();const v=$('#zip').value.trim();if(!v)return;st.zip=v;st.loc=null;save();
 $('#cres').innerHTML='<div class="prog" role="status">Finding '+esc(v)+'…</div>';
 try{
  const g=await jfetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&q='+encodeURIComponent(v));
  if(!g.length){fallback(`Couldn’t find “${v}”. Try a ZIP code or “City, State”.`);return}
  await liveSearch(+g[0].lat,+g[0].lon,g[0].display_name.split(',').slice(0,2).join(','));
 }catch(err){fallback(`Live listings couldn’t load right now; the map data service may be busy. Each option below opens real results near ${v} in your maps app, with turn-by-turn directions.`)}
});
$('#geo').onclick=()=>{
 if(!navigator.geolocation){fallback('Location isn’t available in this browser. These links search near you once your maps app opens.');return}
 $('#cres').innerHTML='<div class="prog" role="status">Getting your location…</div>';
 navigator.geolocation.getCurrentPosition(async p=>{
  st.loc={lat:p.coords.latitude,lon:p.coords.longitude};st.zip='';
  try{await liveSearch(st.loc.lat,st.loc.lon,'your location')}catch(err){fallback('Live listings couldn’t load right now. These links open results near your location in your maps app.')}
 },()=>{st.loc=null;fallback('Location access was blocked. These links search near you once your maps app opens.')},{timeout:9000,maximumAge:300000});
};
$('#zip').value=st.zip;

drawBody();update();
})();
