// 대기실에서 끊겼을 때: node tools/beattest.js
const G=require('../game.js'),check=(c,n)=>{console.log((c?'  ok  ':' FAIL ')+n);if(!c)process.exitCode=1};
const R=G.createRoom('t',{manual:true}),P=()=>R._.players,J=f=>{const log=[],s=R.join({send:m=>log.push(JSON.parse(m))});s.message(JSON.stringify({t:'join',v:G.VER,...f}));return{s,log,last:t=>log.filter(m=>m.t===t).pop(),say:o=>s.message(JSON.stringify(o))}};
const a=J({name:'가'}),b=J({name:'나'}),c=J({name:'다'});
a.say({t:'hi'});check(a.last('hi'),'살아 있는지 묻으면 대답');
b.s.closed();R.tick(1);check(P().length===3,'대기실에서 끊겨도 자리를 맡아 둠');
const b2=J({re:b.last('you').k});check(b2.last('you').id===b.last('you').id&&P().length===3,'같은 자리로 돌아옴');
R.tick(20);check(P().length===3,'돌아온 뒤에는 지워지지 않음');
a.s.closed();R.tick(1);const a2=J({re:a.last('you').k});check(a2.last('lobby').host===a.last('you').id,'방장이 잠깐 끊겨도 방장 그대로');
c.s.closed();R.tick(16);check(P().length===2,'15초 넘게 안 오면 자리 비움');
b2.say({t:'bye'});b2.s.closed();check(P().length===1,'나가기를 누르면 바로 나감');
const d=J({name:'라'});d.s.closed();a2.say({t:'start'});check(P().find(p=>p.id===d.last('you').id).bot,'끊긴 사이 시작하면 봇이 맡음');
const d2=J({re:d.last('you').k});check(d2.last('start')&&!P().find(p=>p.id===d.last('you').id).bot,'시작한 뒤에도 경기로 바로 들어옴');
const e=J({name:'마'});e.s.closed();
const R2=G.createRoom('u',{manual:true}),s2=R2.join({send(){}});s2.message(JSON.stringify({t:'join',v:G.VER,name:'혼자'}));s2.closed();R2.tick(16);check(R2._.players.length===0&&R2.size()===1,'방장 혼자 끊겨도 방은 남음');R2.tick(80);check(R2.size()===0,'90초 뒤에는 방이 사라짐');
