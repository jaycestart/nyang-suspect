// 술래잡기 모드·속도·장신구 시험 + 맵별 승률: node tools/tagtest.js [맵당 판수]
const G=require('../game.js');
const check=(c,n)=>{console.log((c?'  ok  ':' FAIL ')+n);if(!c)process.exitCode=1};
function room(cfg,want,look={}){
 const got=[],r=G.createRoom('t',{manual:true,force:()=>want}),s=r.join({send:m=>got.push(JSON.parse(m))}),say=o=>s.message(JSON.stringify(o));
 say({t:'join',name:'나',v:G.VER,...look});say({t:'cfg',map:0,...cfg});say({t:'start'});
 return{r,_:r._,got,say,me:r._.players.find(p=>!p.bot)};
}
const near=(a,b)=>{const B=G.MAPS[0].BUTTON;a.x=b.x=B.x;a.y=b.y=B.y+110};
let {r,_,got,say,me}=room({mode:1,imps:1},'imp');
check(me.role==='imp'&&me.frz>0,'술래는 처음에 얼어 있음');
check(_.players.every(p=>!p.job&&!p.tasks.length),'술래잡기에는 임무·의사·경찰 없음');
let v=_.players.find(p=>p.role==='crew');
near(me,v);say({t:'kill',id:v.id});check(v.role==='crew','얼어 있을 때는 못 잡음');
me.frz=0;me.cd=0;near(me,v);say({t:'kill',id:v.id});
check(v.role==='imp'&&v.alive,'잡힌 고양이는 술래가 됨');
check(got.some(m=>m.t==='tagged'&&m.id===v.id),'잡힘 알림이 옴');
_.button(me);check(_.phase==='play','술래잡기에는 회의 없음');
_.sabotage(me,'air');check(!_.sab,'술래잡기에는 방해 공작 없음');
for(const p of _.players)p.role='imp';r.tick(.1);
check(_.phase==='end'&&_.end&&got.some(m=>m.t==='end'&&m.win==='imp'),'모두 잡히면 술래 승리');
({r,_,got,say,me}=room({mode:1,imps:1},'crew'));
for(const p of _.players)p.bot&&(p.frz=1e9);
for(let i=0;i<1400&&_.phase==='play';i++)r.tick(.1);
check(got.some(m=>m.t==='end'&&m.win==='crew'),'시간이 다 되면 도망자 승리');
for(const sp of[75,175]){
 const x=room({speed:sp},'crew');x.me.x=1000;x.me.y=1000;
 const far=G.SPEED*1.25*1.4+20; // 100% 기준 한 번에 허용되는 거리
 check(x.r.cfg.speed===sp&&x.got.find(m=>m.t==='start').speed===sp,'속도 '+sp+'% 설정이 전달됨');
}
({r,_,got,say,me}=room({},'crew',{hat:3,acc:2}));
check(me.hat===3&&me.acc===2,'모자·장신구가 저장됨');
check(got.filter(m=>m.t==='lobby').pop().players.find(p=>p.id===me.id).hat===3,'다른 사람에게 모자가 전달됨');
const N=+process.argv[2]||120;
for(const M of G.MAPS){
 let crew=0,stuck=0,secs=0;
 for(let g=0;g<N;g++){
  const R=G.createRoom('s',{manual:true});R.cfg.map=M.id;R.cfg.mode=1;R._.start();
  let t=0;while(R._.phase!=='end'&&t<200){R.tick(.1);t+=.1}
  if(R._.phase!=='end'){stuck++;continue}
  secs+=t;if(R._.players.some(p=>p.role==='crew'))crew++;
 }
 console.log(M.def.icon,M.def.name,'| 도망자 승률',Math.round(crew/N*100)+'%','| 평균',Math.round(secs/(N-stuck||1))+'초','| 안 끝남',stuck);
}
