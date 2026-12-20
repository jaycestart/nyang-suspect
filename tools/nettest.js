// 온라인 시험: 두 명이 방을 만들고 들어가 시작·채팅까지. node tools/nettest.js [ws주소]
const WebSocket=require(require('path').resolve(__dirname,'../../sullae-run/node_modules/ws'));
const URL_=process.argv[2]||'ws://localhost:8787/nyang',origin='http://localhost:8788';
const open=first=>new Promise((ok,no)=>{const ws=new WebSocket(URL_,{origin}),log=[];ws.log=log;
 ws.on('error',no);ws.on('open',()=>{ws.send(JSON.stringify(first));ok(ws)});ws.on('message',m=>log.push(JSON.parse(m)))});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const check=(c,n)=>{console.log((c?'  ok  ':' FAIL ')+n);if(!c)process.exitCode=1};
(async()=>{
 const a=await open({t:'create',name:'방장',color:0,v:5});
 for(let i=0;i<150&&!a.log.some(m=>m.t==='you');i++)await wait(500);
 const you=a.log.find(m=>m.t==='you');check(you&&/^\d{4}$/.test(you.code),'방 만들기 '+(you&&you.code));
 const b=await open({t:'join',code:you.code,name:'친구',color:1,v:5});await wait(1500);
 check(b.log.some(m=>m.t==='you'),'코드로 참가');
 check(a.log.filter(m=>m.t==='lobby').pop().players.length===2,'방장 화면에 두 명');
 a.send(JSON.stringify({t:'start'}));await wait(2000);
 check(a.log.some(m=>m.t==='start')&&b.log.some(m=>m.t==='start'),'둘 다 경기 시작');
 check(b.log.filter(m=>m.t==='lobby').pop().players.length===8,'빈자리는 봇 6마리');
 check(b.log.some(m=>m.t==='s')&&b.log.some(m=>m.t==='pos'),'위치·상태가 옴');
 b.close();await wait(800);
 check(a.readyState===1,'한 명이 나가도 경기 계속');
 const c=await open({t:'join',code:'0000'});await wait(1200);
 check(c.log.some(m=>m.t==='err'),'없는 코드는 안내 문구');
 a.close();c.close();
})().catch(e=>{console.error('오류',e.message);process.exit(1)});
