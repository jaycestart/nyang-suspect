// 모든 맵을 봇끼리 끝까지 돌려 본다: node tools/sim.js [맵당 판수] [마리] [범인]
const G=require('../game.js');
const N=+process.argv[2]||150;let bad=0;
for(const M of G.MAPS){
 const reach=(pt,what)=>{if(!M.free(pt.x,pt.y)||!M.path(M.BUTTON,pt)){bad++;console.log(M.def.name,'갈 수 없음:',what,pt.x/G.T|0,pt.y/G.T|0)}};
 if(new Set(M.ROOMS.map(r=>r.n)).size!==M.ROOMS.length||M.ROOMS.some(r=>!r.n)){bad++;console.log(M.def.name,'방 이름 오류')}
 M.ROOMS.forEach(r=>reach({x:(r.cx+.5)*G.T,y:(r.cy+.5)*G.T},r.n));
 M.STATIONS.forEach(s=>reach(s,s.n));M.VENTS.forEach((v,i)=>reach(v,'환풍구'+i));
 for(const k in M.FIX)M.FIX[k].forEach(f=>reach(f,f.n));
 let crew=0,imp=0,stuck=0,secs=0;
 for(let g=0;g<N;g++){
  const r=G.createRoom('t',{manual:true}),_=r._;r.cfg.map=M.id;if(process.argv[3])r.cfg.total=+process.argv[3];if(process.argv[4])r.cfg.imps=+process.argv[4];_.start();
  let t=0;while(_.phase!=='end'&&t<2400){r.tick(.1);t+=.1}
  if(_.phase!=='end'){stuck++;continue}
  secs+=t;_.end.win;
  const i=_.players.filter(p=>p.alive&&p.role==='imp').length,done=_.players.every(p=>p.role!=='crew'||p.tasks.every(t=>t.done));
  if(!i||done)crew++;else imp++;r.close();
 }
 console.log(M.def.icon,M.def.name,'방',M.ROOMS.length,'| 고양이 승률',Math.round(crew/N*100)+'%','| 평균',Math.round(secs/(N-stuck||1))+'초','| 안 끝남',stuck);
}
console.log('맵 오류',bad);
