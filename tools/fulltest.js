// 온라인 15명 동시 접속 + 숨바꼭질 (게임 화면처럼 먹통이면 다시 붙는다): node tools/fulltest.js [ws주소] [초]
const WebSocket=require(require('path').resolve(__dirname,'../../sullae-run/node_modules/ws'));const G=require('../game.js');
const U=process.argv[2]||'ws://localhost:8787/nyang',LEN=+process.argv[3]||25,origin='http://localhost:8788',wait=ms=>new Promise(r=>setTimeout(r,ms));
const check=(c,n)=>{console.log((c?'  ok  ':' FAIL ')+n);if(!c)process.exitCode=1},all=[];let drops=0,gap=0;
class Cat{constructor(f){this.log=[];this.bytes=0;this.on=true;all.push(this);this.open(f)}
 open(f){const w=this.w=new WebSocket(U,{origin});this.heard=Date.now();this.up=false;
  w.on('error',()=>{});w.on('open',()=>w.send(JSON.stringify({v:G.VER,...f})));
  w.on('message',m=>{if(w!==this.w)return;const now=Date.now();if(this.up)gap=Math.max(gap,now-this.heard);this.heard=now;this.up=true;this.bytes+=m.length;const d=JSON.parse(m);if(d.t==='you'){this.key=d.k;this.code=d.code;this.id=d.id}this.log.push(d)});
  w.on('close',()=>{if(w===this.w)this.lost()})}
 lost(){if(!this.on||!this.key)return;drops++;const w=this.w;this.w=null;w.terminate();setTimeout(()=>this.on&&this.open({t:'join',code:this.code,re:this.key}),300)}
 beat(){if(!this.w||!this.key)return;if(Date.now()-this.heard>6500)this.lost();else this.say({t:'hi'})}
 say(o){if(this.w&&this.w.readyState===1)this.w.send(JSON.stringify(o))}
 last(t){return this.log.filter(m=>m.t===t).pop()}}
const until=async(f,s)=>{for(let i=0;i<s*4&&!f();i++)await wait(250);return f()};
(async()=>{
 const tm=setInterval(()=>all.forEach(c=>c.beat()),2000);
 const a=new Cat({t:'create',name:'방장'});await until(()=>a.key,75);const ws=[a];
 for(let i=1;i<15;i++)ws.push(new Cat({t:'join',code:a.code,name:'친구'+i,color:i}));
 check(await until(()=>ws.every(c=>c.key)&&a.last('lobby').players.length===15,20),'15명 모두 같은 방');
 const x=new Cat({t:'join',code:a.code,name:'늦은'});check(await until(()=>x.last('err'),10),'16번째는 꽉 찼다고 안내');
 a.say({t:'cfg',mode:2,hide:10});await until(()=>a.last('lobby').cfg.mode===2,10);check(a.last('lobby').cfg.seek===2,'숨바꼭질·술래 2마리');
 a.say({t:'start'});check(await until(()=>ws.every(c=>c.last('start')),20),'15명 모두 시작');
 const b0=ws.reduce((s,c)=>s+c.bytes,0);await wait(LEN*1000);
 console.log('      '+LEN+'초 동안 끊긴 횟수 '+drops+', 한 명당 초당 '+((ws.reduce((s,c)=>s+c.bytes,0)-b0)/15/LEN/1024).toFixed(1)+'KB');
 check(await until(()=>ws.every(c=>c.w&&c.last('s')&&Date.now()-c.heard<1500),15),'끊긴 사람까지 15명 모두 경기에 있음');
 check(new Set(ws.map(c=>c.id)).size===15&&ws.every(c=>c.last('start')),'모두 자기 고양이 그대로');
 clearInterval(tm)})().catch(e=>{console.error('오류',e.stack);process.exitCode=1}).finally(()=>all.forEach(c=>{c.on=false;c.say({t:'bye'});if(c.w)c.w.close()}));
