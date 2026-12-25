// 채팅 욕설 가리기와 신고 시험: node tools/chattest.js (회의 때만 말할 수 있어 대기실에서 말한다)
const G=require('../game.js');let bad=0;const ok=(c,n)=>{console.log((c?'  ok  ':' FAIL ')+n);if(!c){bad++;process.exitCode=1}};
const room=G.createRoom("1234",{manual:true}),join=(name)=>{const log=[],s=room.join({send:m=>log.push(JSON.parse(m)),close(){}});s.message(JSON.stringify({t:'join',v:G.VER,name,color:0}));const id=log.find(m=>m.t==='you').id;return{id,log,send:o=>s.message(JSON.stringify(o)),chats:()=>log.filter(m=>m.t==='chat').map(m=>m.text)}};
const a=join('가나'),b=join('다라'),c=join('시발냥');const wait=()=>{for(let i=0;i<30;i++)room.tick(.05)};
wait();a.send({t:'chat',text:'야 시발 병.신 fuck'});wait();ok(b.chats().pop()==='야 ** *** ****','욕설 가리기 → '+b.chats().pop());
for(const s of['시발점이 어디야','다시 발표해','새끼 고양이다','보지 마','자지 말고 일해','병신춘향']){a.send({t:'chat',text:s});wait();ok(b.chats().pop()===s,'그대로: '+s)}
ok(a.log.filter(m=>m.t==='lobby').pop().players.some(p=>p.name==='**냥'),'이름도 가리기');
b.send({t:'flag',id:a.id});b.send({t:'flag',id:a.id});ok(!b.log.some(m=>m.t==='muted'),'한 사람이 여러 번 신고해도 안 막힘');
c.send({t:'flag',id:a.id});ok(b.log.some(m=>m.t==='muted'&&m.id===a.id),'두 사람이 신고하면 막힘');
const n=b.chats().length;a.send({t:'chat',text:'들려?'});wait();ok(b.chats().length===n,'막힌 사람 말은 안 감');b.send({t:'chat',text:'안녕'});wait();ok(c.chats().pop()==='안녕','다른 사람은 됨');
