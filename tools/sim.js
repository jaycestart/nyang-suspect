// 봇끼리 끝까지 돌려 본다: node tools/sim.js [판수]
const G=require('../game.js');
let bad=0;
const reach=(pt,what)=>{if(!G.free(pt.x,pt.y)||!G.path(G.BUTTON.x?{x:G.BUTTON.x,y:G.BUTTON.y}:pt,pt)){bad++;console.log('갈 수 없음:',what,pt.x/G.T|0,pt.y/G.T|0)}};
G.STATIONS.forEach(s=>reach(s,s.n));G.VENTS.forEach((v,i)=>reach(v,'환풍구'+i));
for(const k in G.FIX)G.FIX[k].forEach(f=>reach(f,f.n));
reach(G.BUTTON,'버튼');
const N=+process.argv[2]||200,why={};let secs=0,stuck=0;
for(let g=0;g<N;g++){
 const r=G.createRoom('t',{manual:true}),_=r._;
 for(let i=0;i<8;i++)_.add('b'+i,i,null,true);
 // 사람 없이 시작: start 는 봇을 새로 채운다
 _.players.length;_.start();
 let t=0;while(_.phase!=='end'&&t<1800){r.tick(.1);t+=.1}
 if(_.phase!=='end'){stuck++;continue}
 secs+=t;
 const imp=_.players.filter(p=>p.alive&&p.role==='imp').length,air=_.sab;
 const k=!imp?'crew: 범인 검거':imp>=_.players.filter(p=>p.alive).length-imp?'imp: 수적 우세':_.players.every(p=>p.role!=='crew'||p.tasks.every(t=>t.done))?'crew: 임무 완료':'imp: 산소';
 why[k]=(why[k]||0)+1;r.close();
}
console.log({판:N,끝안남:stuck,평균초:Math.round(secs/(N-stuck||1)),...why,맵오류:bad});
