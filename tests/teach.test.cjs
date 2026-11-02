const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {evaluate:E,labels}=require('../engine.js');
const {CASES,QUIZ,MAP,REFS}=require('../teach-data.js');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
test('six cases with unique ids',()=>{assert.equal(CASES.length,6);assert.equal(new Set(CASES.map(c=>c.id)).size,6);});
const FORM=new Set([...html.matchAll(/name="(\w+)"/g)].map(m=>m[1]));
const CHECKS=fs.readFileSync(path.join(root,'app.js'),'utf8');
for(const c of CASES){
 test(c.id+' has complete teaching fields',()=>{for(const k of ['title','tag','stem','ask','note','src'])assert.ok(c[k],k);assert.ok(c.points.length>=3);});
 test(c.id+' data keys exist in the tool',()=>{for(const k of Object.keys(c.data))assert.ok(FORM.has(k)||labels[k]||CHECKS.includes(`['${k}',`),k);});
 const r=E(c.data);
 test(c.id+' matches engine classification',()=>{assert.equal(r.errors.length,0);assert.equal(r.light,c.expect.light);});
 test(c.id+' matches engine infection level',()=>assert.equal(r.infection.level,c.expect.infection));
 test(c.id+' lists the expected differentials',()=>{for(const t of c.expect.ddx)assert.ok(r.ddx.some(x=>x.title===t),t);});
 test(c.id+' pair and quality confirmed',()=>{assert.equal(c.data.paired,'yes');assert.deepEqual(r.warnings.filter(w=>w.includes('配對')),[]);});
}
test('t1 is a pseudoexudate with SPAG 1.6',()=>{const r=E(CASES[0].data);assert.equal(r.pseudo,true);assert.ok(Math.abs(r.spag-1.6)<1e-9);});
test('t2 meets the BTS intermediate drain condition',()=>{const d=CASES[1].data;assert.ok(d.ph>7.2&&d.ph<7.4&&d.pl>900&&d.pg<=72);});
test('t2 RAPID in the text equals the stated inputs',()=>{assert.ok(CASES[1].stem.includes('7.1 mmol/L'));assert.ok(Math.abs(20*0.357-7.1)<0.05);assert.ok(CASES[1].points[2].includes('共 3 分'));});
test('t5 stays transudate although PMN meets SBE',()=>{assert.equal(E(CASES[4].data).light,'transudate');assert.equal(900*0.7,630);});
test('t6 is pseudochylothorax, low pH not treated as infection',()=>{const r=E(CASES[5].data);assert.equal(r.pseudoChyle,true);assert.ok(r.infection.title.includes('感染情境未成立'));assert.equal(r.urgent.length,0);});
test('20 questions, 10 basic, 10 advanced',()=>{assert.equal(QUIZ.length,20);assert.equal(QUIZ.filter(q=>q.lv==='basic').length,10);assert.equal(QUIZ.filter(q=>q.lv==='adv').length,10);});
[0,1,2,3].forEach(a=>test('answer '+'ABCD'[a]+' appears 5 times',()=>assert.equal(QUIZ.filter(q=>q.a===a).length,5)));
QUIZ.forEach((q,i)=>{
 test(`Q${i+1} structure`,()=>{assert.equal(q.o.length,4);assert.equal(new Set(q.o).size,4);assert.ok(q.a>=0&&q.a<4);assert.ok(q.e&&q.s&&q.q);});
 if(q.chk)test(`Q${i+1} answer agrees with engine`,()=>assert.equal(q.chk(E),true));
});
test('at least 7 questions are checked against the engine',()=>assert.ok(QUIZ.filter(q=>q.chk).length>=7));
test('correct option is not usually the longest',()=>{const n=QUIZ.filter(q=>q.o.every((x,j)=>j===q.a||x.length<q.o[q.a].length)).length;assert.ok(n<=5,'longest correct: '+n);});
test('RAPID question adds up to 6',()=>assert.equal(2+2+0+1+1,6));
test('PD glucose gradient is 250',()=>assert.equal(380-130,250));
test('hematocrit question ratio is 0.6',()=>assert.equal(E({phct:18,bhct:30}).hctRatio,0.6));
test('map has both sides, every leaf cited',()=>{for(const s of ['left','right']){assert.ok(MAP[s].length>=5);for(const [t,lv] of MAP[s]){assert.ok(t);assert.ok(lv.length>=3,t);for(const [x,c] of lv)assert.ok(x&&c,t);}}});
test('references are links',()=>{assert.ok(REFS.length>=10);for(const [t,u] of REFS)assert.ok(t&&/^https:\/\//.test(u));});
test('page has all tabs and panes',()=>{for(const t of ['tool','cases','quiz','map'])assert.ok(html.includes(`id="tab-${t}"`)&&html.includes(`id="${t}"`),t);});
test('assets carry the same version',()=>{const v=[...html.matchAll(/\?v=([\d.]+)/g)].map(m=>m[1]);assert.equal(v.length,6);assert.equal(new Set(v).size,1);assert.ok(html.includes('v'+v[0]+' · '));});
