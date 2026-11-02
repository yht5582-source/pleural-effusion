'use strict';
(function(){
 const {CASES,QUIZ,MAP,TAGS,REFS}=PleuralTeach;
 const TABS=['tool','cases','quiz','map'];
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const LAB=[['pp','胸水 protein','g/dL'],['sp','血清 protein','g/dL'],['pl','胸水 LDH','U/L'],['sl','血清 LDH','U/L'],['ul','血清 LDH 正常上限','U/L'],['pa','胸水 albumin','g/dL'],['sa','血清 albumin','g/dL'],['ph','胸水 pH',''],['pg','胸水 glucose','mg/dL'],['nt','NT-proBNP','pg/mL'],['lymph','Lymphocytes','%'],['neut','Neutrophils','%'],['ada','ADA','U/L'],['chol','胸水 cholesterol','mg/dL'],['tg','胸水 TG','mg/dL']];
 const fmt=(v,d=2)=>v===null?'—':String(+v.toFixed(d));
 let showTab;

 function engineBox(c){
  const r=PleuralEngine.evaluate(c.data),[pr,lr,la]=r.criteria;
  const mark=x=>x.positive===true?'陽性':x.positive===false?'陰性':'未完成';
  const light={exudate:'滲出液',transudate:'漏出液',incomplete:'資料不足',invalid:'輸入需更正'}[r.light];
  const rows=[`<p><b>Light：${light}</b>｜蛋白比 ${fmt(pr.value)}（${mark(pr)}）、LDH 比 ${fmt(lr.value)}（${mark(lr)}）、LDH ${fmt(la.value,0)} 對門檻 ${fmt(la.threshold,0)} U/L（${mark(la)}）</p>`];
  if(r.spag!==null)rows.push(`<p>SPAG ${fmt(r.spag)} g/dL${r.pseudo?'：工具提示可能假性滲出液':''}</p>`);
  if(r.pseudoChyle)rows.push('<p>Cholesterol >200 mg/dL 且 TG 未 >110：工具提示假性乳糜胸</p>');
  rows.push(`<p>感染分層：${esc(r.infection.title)}</p>`,`<p>工具列出的方向：${r.ddx.map(x=>esc(x.title)).join('、')}</p>`);
  return `<div class="engine-box"><div class="eyebrow">工具即時計算</div>${rows.join('')}</div>`;
 }
 function renderCases(){
  document.getElementById('caseList').innerHTML=CASES.map((c,i)=>`<article class="case-card" id="${c.id}"><div class="case-top"><span class="case-no">病例 ${i+1}</span><h2>${esc(c.title)}</h2><span class="case-tag">${esc(c.tag)}</span></div>
   <p class="case-stem">${esc(c.stem)}</p><div class="lab-chips">${LAB.filter(([k])=>c.data[k]!==undefined).map(([k,l,u])=>`<div>${l}<b>${c.data[k]}${u?` <small>${u}</small>`:''}</b></div>`).join('')}</div>
   <p class="case-ask">${esc(c.ask)}</p><div class="case-actions"><button type="button" class="primary" data-show="${i}" aria-expanded="false">看判讀</button><button type="button" class="secondary" data-load="${i}">帶入工具</button></div>
   <div class="case-answer" hidden>${engineBox(c)}<h3>教學重點</h3><ul>${c.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul><div class="cite">出處：${esc(c.src)}</div></div></article>`).join('');
 }
 document.getElementById('caseList').addEventListener('click',e=>{
  const show=e.target.closest('[data-show]'),load=e.target.closest('[data-load]');
  if(show){const a=show.closest('.case-card').querySelector('.case-answer');a.hidden=!a.hidden;show.textContent=a.hidden?'看判讀':'收合判讀';show.setAttribute('aria-expanded',String(!a.hidden));}
  if(load){const c=CASES[+load.dataset.load];confirmAction('以示範病例取代目前輸入？',()=>{cases[c.id]={title:c.title,note:c.note,data:c.data};showTab('tool');loadCase(c.id);});}
 });

 let quizAns={},quizLv='all';
 function renderQuiz(){
  const L='ABCD';
  document.getElementById('quizList').innerHTML=QUIZ.map((x,i)=>{
   if(quizLv!=='all'&&x.lv!==quizLv)return '';
   const got=quizAns[i],done=got!==undefined;
   return `<article class="case-card"><div class="q-top">第 ${i+1} 題<span class="q-lv ${x.lv==='adv'?'adv':''}">${x.lv==='adv'?'高階':'基礎'}</span></div><p class="stem">${esc(x.q)}</p>
    <div class="opts">${x.o.map((t,j)=>`<button type="button" class="opt ${done&&j===x.a?'right':''} ${done&&j===got&&j!==x.a?'wrong':''}" data-q="${i}" data-o="${j}" ${done?'disabled':''}><b>${L[j]}</b><span>${esc(t)}</span></button>`).join('')}</div>
    ${done?`<div class="explain"><strong class="${got===x.a?'ok':'bad'}">${got===x.a?'答對':'答錯，正確答案 '+L[x.a]}</strong>。${esc(x.e)}<div class="cite">出處：${esc(x.s)}</div></div>`:''}</article>`;
  }).join('');
  const sc=lv=>{const q=QUIZ.map((x,i)=>[x,i]).filter(([x])=>lv==='all'||x.lv===lv),d=q.filter(([,i])=>quizAns[i]!==undefined);return [d.filter(([x,i])=>quizAns[i]===x.a).length,d.length,q.length];};
  const [r,d,n]=sc('all'),[br,bd]=sc('basic'),[ar,ad]=sc('adv');
  document.getElementById('quizScore').innerHTML=`已答 <b>${d}/${n}</b>，答對 <b>${r}</b>｜基礎 <b>${br}/${bd}</b>｜高階 <b>${ar}/${ad}</b>`;
 }
 document.getElementById('quizList').addEventListener('click',e=>{const b=e.target.closest('.opt');if(!b||b.disabled)return;quizAns[+b.dataset.q]=+b.dataset.o;const y=scrollY;renderQuiz();scrollTo(0,y);});
 document.getElementById('quizFilter').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;quizLv=b.dataset.v;document.querySelectorAll('#quizFilter button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderQuiz();});
 document.getElementById('quizReset').addEventListener('click',()=>{quizAns={};renderQuiz();});

 const mapSide=(list,side,title)=>`<div class="mm-side ${side}"><div class="mm-title">${title}</div>${list.map(([t,lv])=>`<div class="mm-node" data-side="${side}"><button type="button" class="mm-btn" aria-expanded="false"><span>${esc(t)}</span><i>＋</i></button><ul hidden>${lv.map(([x,s])=>`<li>${esc(x)}<small>${esc(s)}</small></li>`).join('')}</ul></div>`).join('')}</div>`;
 const mm=document.getElementById('mm');
 mm.innerHTML=`<svg class="links" aria-hidden="true"></svg>${mapSide(MAP.left,'left','診斷')}<div class="mm-root">胸水<small>Pleural effusion</small></div>${mapSide(MAP.right,'right','處置')}`;
 document.getElementById('mapTags').textContent='出處標記：'+TAGS;
 function drawMap(){
  const svg=mm.querySelector('svg.links');if(!mm.offsetParent||getComputedStyle(svg).display==='none')return;
  const o=mm.getBoundingClientRect(),rt=mm.querySelector('.mm-root').getBoundingClientRect(),cy=rt.top+rt.height/2-o.top;
  svg.setAttribute('viewBox',`0 0 ${o.width} ${o.height}`);
  svg.innerHTML=[...mm.querySelectorAll('.mm-node')].map(n=>{
   const b=n.querySelector('.mm-btn').getBoundingClientRect(),y=b.top+b.height/2-o.top,left=n.dataset.side==='left';
   const x1=left?rt.left-o.left:rt.right-o.left,x2=left?b.right-o.left:b.left-o.left,mx=(x1+x2)/2;
   return `<path class="${left?'l':'r'}" d="M${x1} ${cy} C${mx} ${cy} ${mx} ${y} ${x2} ${y}"/>`;
  }).join('');
 }
 function setNode(n,open){n.querySelector('ul').hidden=!open;const b=n.querySelector('.mm-btn');b.setAttribute('aria-expanded',String(open));b.querySelector('i').textContent=open?'－':'＋';}
 mm.addEventListener('click',e=>{const b=e.target.closest('.mm-btn');if(!b)return;const n=b.closest('.mm-node');setNode(n,n.querySelector('ul').hidden);drawMap();});
 document.getElementById('mapOpen').onclick=()=>{mm.querySelectorAll('.mm-node').forEach(n=>setNode(n,true));drawMap();};
 document.getElementById('mapClose').onclick=()=>{mm.querySelectorAll('.mm-node').forEach(n=>setNode(n,false));drawMap();};
 addEventListener('resize',drawMap);

 const refs=`<details><summary>教學內容的參考文獻（${REFS.length}）</summary><ol>${REFS.map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener noreferrer">${esc(t)} ↗</a></li>`).join('')}</ol></details>`;
 document.querySelectorAll('[data-refs]').forEach(e=>e.innerHTML=refs);

 showTab=id=>{
  TABS.forEach(t=>{document.getElementById(t).hidden=t!==id;document.getElementById('tab-'+t).setAttribute('aria-selected',String(t===id));});
  document.body.dataset.tab=id;
  if(id!=='tool'||location.hash)history.replaceState(null,'',id==='tool'?location.pathname+location.search:'#'+id);
  if(id==='map')drawMap();
 };
 const fromHash=()=>{const h=location.hash.slice(1);return TABS.includes(h)?h:null;};
 document.querySelector('.apptabs').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){showTab(b.dataset.t);scrollTo(0,0);}});
 addEventListener('hashchange',()=>{const h=fromHash();if(h)showTab(h);});
 renderCases();renderQuiz();showTab(fromHash()||'tool');
})();
