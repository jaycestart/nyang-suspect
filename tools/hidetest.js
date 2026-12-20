// 숨바꼭질 모드·15명 시험 + 맵별 승률: node tools/hidetest.js [맵당 판수]
const G=require('../game.js');
const check=(c,n)=>{console.log((c?'  ok  ':' FAIL ')+n);if(!c)process.exitCode=1};
function room(cfg,want){
 const got=[],r=G.createRoom('t',{manual:true,force:()=>want}),s=r.join({send:m=>got.push(JSON.parse(m))}),say=o=>s.message(JSON.stringify(o));
 say({t:'join',name:'나',v:G.VER});say({t:'cfg',map:0,mode:2,...cfg});say({t:'start'});
 return{r,_:r._,got,say,me:r._.players.find(p=>!p.bot)};
}
const at=(p,i)=>{const s=G.MAPS[0].SPOTS[i];p.x=s.sx;p.y=s.sy},last=(g,t)=>g.filter(m=>m.t===t).pop();
for(const M of G.MAPS){
 check(M.SPOTS.length>=20&&M.SPOTS.every(s=>M.free(s.sx,s.sy)&&M.path(M.BUTTON,{x:s.sx,y:s.sy})&&M.los({x:s.sx,y:s.sy},s)&&G.dist({x:s.sx,y:s.sy},s)<G.SPOT_R),M.def.name+' 숨을 자리 '+M.SPOTS.length+'곳 모두 갈 수 있음');
}
let {r,_,got,say,me}=room({total:15,seek:1},'crew');
check(_.players.length===15&&new Set(_.players.map(p=>p.color)).size===15&&new Set(_.players.map(p=>p.name)).size===15,'15마리 — 색·이름이 모두 다름');
check(_.players.filter(p=>p.role==='imp').length===1,'술래 1마리');
const sk=_.players.find(p=>p.role==='imp'),bot=_.players.find(p=>p.bot&&p.role==='crew');
for(const p of _.players)if(p.bot)p.frz=p===sk?20:1e9;
say({t:'hide',i:0});check(me.hid<0,'멀리서는 못 숨음');
at(me,0);say({t:'hide',i:0});check(me.hid===0,'가구 앞에서 숨기');
at(bot,0);check(!_.hideIn(bot,0),'한 자리에 한 마리만');
const x0=me.x;say({t:'m',x:me.x+5,y:me.y,ep:me.ep});check(me.x===x0,'숨은 동안 못 움직임');
r.tick(.1);check(last(got,'s').h===0,'내 화면에 숨은 상태가 전달됨');
at(sk,0);check(!_.search(sk,0)&&me.alive,'눈 감은 술래는 못 뒤짐');
sk.frz=0;sk.cd=0;_.kill(sk,me);check(me.alive,'숨은 고양이는 잡기로 못 잡음');
at(sk,1);_.search(sk,1);check(sk.cd>1&&me.alive,'빈 곳을 뒤지면 잠깐 쉼');
sk.cd=0;at(sk,0);_.search(sk,0);check(!me.alive&&last(got,'found').id===me.id,'뒤지면 들킴');
check(me.role==='crew','들켜도 술래가 되지는 않음');
_.button(bot);check(_.phase==='play','숨바꼭질에는 회의 없음');
// 새는 정보 없는지: 술래 화면에 숨은 고양이 위치가 오면 안 된다
({r,_,got,say,me}=room({total:15,seek:1},'imp'));
const v=_.players.find(p=>p.bot);for(const p of _.players)if(p.bot)p.frz=1e9,p.hid=-1;
me.x=v.x+60;me.y=v.y;r.tick(.1);check(!last(got,'s').p.length,'눈 감은 동안 아무도 안 보임');
me.frz=0;r.tick(.1);check(last(got,'s').p.some(q=>q[0]===v.id),'눈 뜨면 안 숨은 고양이가 보임');
v.hid=0;r.tick(.1);check(!last(got,'s').p.some(q=>q[0]===v.id),'숨은 고양이 위치는 술래에게 안 감');
for(const p of _.players)if(p!==me)p.alive=false;r.tick(.1);check(last(got,'end').win==='imp','모두 찾으면 술래 승리');
({r,_,got,say,me}=room({htime:60,hide:10},'crew'));for(const p of _.players)if(p.role==='imp')p.frz=1e9;
for(let i=0;i<720&&_.phase==='play';i++)r.tick(.1);check(last(got,'end')&&last(got,'end').win==='crew','시간이 다 되면 숨은 쪽 승리');
// 15명 꽉 참
{const R=G.createRoom('f',{manual:true}),logs=[];for(let i=0;i<16;i++){const l=[];logs.push(l);R.join({send:m=>l.push(JSON.parse(m))}).message(JSON.stringify({t:'join',name:'냥',v:G.VER,color:0}))}
 check(logs[14].some(m=>m.t==='you')&&logs[15].some(m=>m.t==='err'),'사람 15명까지 들어오고 16번째는 막힘');
 check(new Set(R._.players.map(p=>p.color)).size===15,'사람 15명 색이 모두 다름')}
const N=+process.argv[2]||60;
for(const[total,seek]of[[8,1],[15,2]])for(const M of G.MAPS){
 let crew=0,stuck=0,secs=0,left=0;
 for(let g=0;g<N;g++){const R=G.createRoom('s',{manual:true});Object.assign(R.cfg,{map:M.id,mode:2,total,seek});if(process.env.HT)R.cfg.htime=+process.env.HT;R._.start();
  let t=0;while(R._.phase!=='end'&&t<400){R.tick(.1);t+=.1}
  if(R._.phase!=='end'){stuck++;continue}
  secs+=t;const k=R._.players.filter(p=>p.role==='crew'&&p.alive).length;left+=k;if(k)crew++}
 console.log(M.def.icon,M.def.name,total+'마리 술래'+seek,'| 숨은 쪽 승률',Math.round(crew/N*100)+'%','| 평균',Math.round(secs/(N-stuck||1))+'초 남은',(left/N).toFixed(1),'| 안 끝남',stuck);
}
