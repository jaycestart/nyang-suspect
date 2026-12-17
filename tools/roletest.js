// 의사·경찰 규칙 시험: node tools/roletest.js
const G=require('../game.js');
const check=(c,n)=>{console.log((c?'  ok  ':' FAIL ')+n);if(!c)process.exitCode=1};
const got=[];let want='doctor';
const r=G.createRoom('t',{manual:true,force:()=>want}),_=r._;
const seat=r.join({send:s=>got.push(JSON.parse(s))}),say=o=>seat.message(JSON.stringify(o));
say({t:'join',name:'나',v:G.VER});say({t:'cfg',map:0});say({t:'start'});
let me=_.players.find(p=>!p.bot);
check(me.job==='doctor'&&me.role==='crew','의사로 시작');
check(_.players.filter(p=>p.job==='police'&&p.role==='crew').length===1,'경찰 한 마리');
let imp=_.players.find(p=>p.role==='imp'),v=_.players.find(p=>p.role==='crew'&&p!==me);
const near=(a,b)=>{a.x=b.x=G.MAPS[0].BUTTON.x;a.y=b.y=G.MAPS[0].BUTTON.y+110};
near(me,v);say({t:'ability',id:v.id});
check(v.shield&&me.used,'보호막이 걸림');
near(imp,v);imp.cd=0;_.kill(imp,v);
check(v.alive&&!v.shield&&imp.cd>0,'첫 공격은 막히고 보호막이 사라짐');
near(imp,v);imp.cd=0;_.kill(imp,v);check(!v.alive,'두 번째 공격은 통함');
const w=_.players.find(p=>p.role==='crew'&&p.alive&&p!==me);
near(me,w);say({t:'ability',id:w.id});check(!w.shield,'한 회의 사이에 한 번만');
_.meeting(me,null);for(let i=0;i<900&&_.phase==='meet';i++)r.tick(.1);
for(let i=0;i<100&&_.phase==='eject';i++)r.tick(.1);
if(_.phase==='play')check(!me.used,'회의가 끝나면 다시 쓸 수 있음');
// 경찰
want='police';_.players.length;
const r2=G.createRoom('u',{manual:true,force:()=>want}),g2=[],s2=r2.join({send:s=>g2.push(JSON.parse(s))}),say2=o=>s2.message(JSON.stringify(o));
say2({t:'join',name:'나',v:G.VER});say2({t:'cfg',map:0});say2({t:'start'});
const me2=r2._.players.find(p=>!p.bot),i2=r2._.players.find(p=>p.role==='imp');
check(me2.job==='police','경찰로 시작');
near(me2,i2);say2({t:'ability',id:i2.id});
check(g2.some(m=>m.t==='ability'&&m.id===i2.id&&m.imp===true),'범인을 조사하면 범인이라고 나옴');
// 끄면 없음
const r3=G.createRoom('v',{manual:true}),s3=r3.join({send(){}}),say3=o=>s3.message(JSON.stringify(o));
say3({t:'join',name:'나',v:G.VER});say3({t:'cfg',map:0});say3({t:'cfg',doctor:0,police:0});say3({t:'start'});
check(!r3._.players.some(p=>p.job),'설정에서 끄면 두 역할이 없음');
// 봇 경찰이 회의에서 말함 (회의 때 기억이 지워지던 버그 포함)
const r4=G.createRoom('w',{manual:true}),g4=[],s4=r4.join({send:s=>g4.push(JSON.parse(s))}),say4=o=>s4.message(JSON.stringify(o));
say4({t:'join',name:'나',v:G.VER});say4({t:'cfg',map:0});say4({t:'start'});
const me4=r4._.players.find(p=>!p.bot),cop=r4._.players.find(p=>p.bot&&p.role==='crew'),i4=r4._.players.find(p=>p.role==='imp'&&p!==me4);
for(const p of r4._.players)p.job=null;cop.job='police';
near(cop,i4);r4._.ability(cop,i4);r4._.meeting(cop,null);
for(let i=0;i<260;i++)r4.tick(.1);
check(g4.some(m=>m.t==='chat'&&m.id===cop.id&&m.text.includes('경찰인데')),'경찰 봇이 회의에서 범인을 말함');
