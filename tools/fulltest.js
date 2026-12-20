// 온라인 15명 동시 접속 + 숨바꼭질: node tools/fulltest.js [ws주소]
const WebSocket=require(require('path').resolve(__dirname,'../../sullae-run/node_modules/ws'));const G=require('../game.js');
const U=process.argv[2]||'ws://localhost:8787/nyang',origin='http://localhost:8788',wait=ms=>new Promise(r=>setTimeout(r,ms));
const check=(c,n)=>{console.log((c?'  ok  ':' FAIL ')+n);if(!c)process.exitCode=1},socks=[];
const open=f=>new Promise((ok,no)=>{const w=new WebSocket(U,{origin});w.log=[];w.bytes=0;socks.push(w);w.on('error',no);w.on('message',m=>{w.bytes+=m.length;w.log.push(JSON.parse(m))});w.on('open',()=>{w.send(JSON.stringify({v:G.VER,...f}));ok(w)})});
const last=(w,t)=>w.log.filter(m=>m.t===t).pop();
(async()=>{
 const a=await open({t:'create',name:'방장'});for(let i=0;i<150&&!last(a,'you');i++)await wait(500);
 const code=last(a,'you').code,ws=[a];for(let i=1;i<15;i++)ws.push(await open({t:'join',code,name:'친구'+i,color:i}));await wait(1500);
 check(ws.every(w=>last(w,'you'))&&last(a,'lobby').players.length===15,'15명 모두 같은 방');
 const x=await open({t:'join',code,name:'늦은'});await wait(800);check(last(x,'err'),'16번째는 꽉 찼다고 안내');
 a.send(JSON.stringify({t:'cfg',mode:2,hide:10}));await wait(500);check(last(a,'lobby').cfg.mode===2&&last(a,'lobby').cfg.seek===2,'숨바꼭질·술래 2마리');
 a.send(JSON.stringify({t:'start'}));await wait(1500);check(ws.every(w=>last(w,'start')),'15명 모두 시작');
 const b0=ws.map(w=>w.bytes),t0=Date.now();await wait(5000);
 console.log('      한 명당 초당',Math.round((ws.reduce((s,w)=>s+w.bytes,0)-b0.reduce((s,v)=>s+v,0))/15/((Date.now()-t0)/1000)/102.4)/10+'KB, 화면 갱신',Math.round(last(a,'s')?a.log.filter(m=>m.t==='s').length/((Date.now()-t0)/1000+1.5):0)+'번');
 check(ws.every(w=>last(w,'s').h===-1&&last(w,'s').tag[1]===13),'모두에게 상태가 옴 (숨는 쪽 13마리)');
})().catch(e=>{console.error('오류',e.message);process.exitCode=1}).finally(()=>socks.forEach(w=>{try{w.send('{"t":"bye"}')}catch(e){}w.close()}));
