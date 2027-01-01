// Online play. Two browsers connect straight to each other and send only button presses.
// Both run the same fight, one frame at a time, and a frame only runs once both players' buttons for it are known.
// PeerJS and its free public service introduce the two browsers. The fight itself doesn't pass through it.
const SITE='https://lazyscans2022-stack.github.io/harbour-brawl/',ROOM='harbour-brawl-',LETTERS='ABCDEFGHJKMNPQRSTUVWXYZ23456789',BIT={l:1,r:2,u:4,d:8,p:16,k:32,t:64};
const box=$('online'),say=(s,bad)=>{$('netsay').textContent=s;$('netsay').className=bad?'bad':''};
let peer=null,links={};
const blocked=()=>!!window.claude||/claude/.test(location.hostname)||typeof RTCPeerConnection==='undefined';
function openOnline(msg,bad){
 if(document.fullscreenElement)document.exitFullscreen?.();
 $('netask').hidden=blocked();$('netroom').hidden=true;
 if(blocked()){say('Online play works on the GitHub version of the game: ');const a=document.createElement('a');a.href=SITE;a.target='_blank';a.rel='noopener';a.textContent=SITE;$('netsay').append(a)}
 else say(msg||'Create a room and send the link to your friend, or type the code they sent you.',bad);
 if(!box.open)box.showModal();
}
const library=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=ok;s.onerror=()=>no(new Error('library'));document.head.append(s)});
const hangUp=()=>{const p=peer;peer=null;links={};try{p?.destroy()}catch{}};
function trouble(e){
 if(net)return; // once connected, the two links report their own trouble
 const t=e?.type;hangUp();
 openOnline(t==='peer-unavailable'?'No room has that code. Check it, or ask your friend for a new link.':t==='browser-incompatible'?'This browser can’t play online. Try Chrome, Edge, Firefox or Safari.':'Couldn’t connect. Check your internet and try again.',true);
}
async function createRoom(){
 hangUp();say('Opening a room…');$('netask').hidden=true;
 try{await library()}catch(e){return trouble(e)}
 const code=Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>LETTERS[v%LETTERS.length]).join(''),p=peer=new Peer(ROOM+code,window.peerOptions||{});
 p.on('open',()=>{if(p!==peer)return;$('netcode').textContent=code;$('netlink').value=(blocked()?SITE:location.href.split('#')[0])+'#room-'+code;$('netroom').hidden=false;say('Room open. Send this link to your friend and keep this page open.')});
 p.on('connection',l=>{
  const first=Object.values(links)[0];if(p!==peer||net||(first&&first.peer!==l.peer))return l.close(); // a room holds two
  link(l,0);
 });
 // switching apps to send the link can cut a phone's line to the service, so the room opens again under the same code
 let opened=false;const again=()=>{if(p===peer&&!net&&!document.hidden&&p.disconnected&&!p.destroyed)p.reconnect()};
 p.on('open',()=>opened=true);p.on('disconnected',()=>setTimeout(again,1000));
 const back=()=>{if(p!==peer)document.removeEventListener('visibilitychange',back);else again()};document.addEventListener('visibilitychange',back);
 p.on('error',e=>{if(p!==peer)return;if(opened&&!p.destroyed){if(!net)setTimeout(again,3000)}else trouble(e)});
}
async function joinRoom(code){
 code=String(code).toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==6)return say('A room code has 6 letters and numbers.',true);
 hangUp();$('netask').hidden=true;say('Joining room '+code+'…');
 try{await library()}catch(e){return trouble(e)}
 const p=peer=new Peer(window.peerOptions||{});
 p.on('open',()=>{if(p!==peer)return;for(const n of['talk','keys'])link(p.connect(ROOM+code,{label:n,reliable:n==='talk',serialization:'json'}),1)});
 p.on('error',trouble);
 setTimeout(()=>{if(p===peer&&!net){hangUp();openOnline('Couldn’t reach your friend’s browser. Some office and college networks block this, so try another network or a phone hotspot.',true)}},25000);
}
function link(l,me){
 if(l.label!=='talk'&&l.label!=='keys')return l.close();
 links[l.label]=l;
 l.on('open',()=>{if(links.talk?.open&&links.keys?.open&&!net)meet(me)});
 l.on('data',d=>{try{if(net&&d&&typeof d==='object')(l.label==='talk'?hear:keysIn)(d)}catch(e){console.warn('Ignored a bad message',e)}});
 l.on('close',()=>{if(net&&links[l.label]===l)leave('Your friend left, or the connection dropped.')});
 l.on('error',()=>{if(!net)trouble()});
}
function meet(me){
 net={me,mid:0,n:0,delay:4,mine:[],theirs:[],early:[],got:0,ack:0,margin:0,tap:0,hold:{},rtt:[],wait:0,marks:{},fix:null};
 if(box.open)box.close();toSelect('two');ui.cur=[0,1];if(me===0)shareUi();
 $('leave').hidden=false;beep('start');net.beat=setInterval(()=>tell({t:'ping',at:performance.now()}),700);tell({t:'ping',at:performance.now()});
}
function leave(msg){
 if(net)clearInterval(net.beat);const was=net;net=null;$('leave').hidden=true;if(was&&!msg)try{links.talk.send({t:'bye'})}catch{}
 const p=peer;peer=null;links={};setTimeout(()=>{try{p?.destroy()}catch{}},250); // leaves time for the goodbye to go out
 if(/^#room-/.test(location.hash))history.replaceState(null,'',location.pathname);
 toTitle();if(msg)openOnline(msg,true);
}
const tell=d=>{try{links.talk?.send(d)}catch{}};

/* ---------- Menus: the room's creator keeps the one true copy, and the friend's presses are sent to it ---------- */
const shareUi=()=>tell({t:'ui',screen:ui.screen,cur:ui.cur,lock:ui.lock,stage:ui.stage,osel:ui.osel});
function netNav(b,pickAt){
 if(ui.screen==='over'&&b==='ok'&&S.t>=45&&(pickAt??ui.osel)===2)return leave();
 if(net.me===0)menuPress(0,b,pickAt);else tell({t:'nav',b,at:pickAt});
}
function menuPress(i,b,at){
 if(!['u','d','l','r','ok','back'].includes(b)||ui.screen==='fight')return;
 if(Number.isInteger(at)){if(ui.screen==='select'&&at>=0&&at<ROSTER.length&&!ui.lock[i])ui.cur[i]=at;if(ui.screen==='over'&&at>=0&&at<2)ui.osel=at}
 if(ui.screen==='select'&&b==='back'&&!ui.lock[i])return beep('no');
 if(ui.screen==='over'&&b==='ok'&&ui.osel===2)return; // leaving is up to the one who leaves
 nav(i,b);if(net&&ui.screen!=='fight')shareUi();
}
function netStart(a,b,stage){ // creator only
 const r=[...net.rtt].sort((x,y)=>x-y),slow=r.length?r[Math.floor(r.length*.8)]:80,delay=Math.max(2,Math.min(9,Math.ceil(slow/2/16.7)+1));
 tell({t:'start',mid:net.mid+1,a,b,stage,delay});begin(net.mid+1,a,b,stage,delay);
}
function begin(mid,a,b,stage,delay){
 Object.assign(net,{mid,n:0,delay,mine:new Array(delay).fill(0),theirs:net.early.length?net.early:new Array(delay).fill(0),early:[],got:0,ack:0,margin:0,tap:0,hold:{},wait:0,marks:{},fix:null});
 for(let k=0;k<delay;k++)net.theirs[k]=0;
 S.mode='two';S.f=[mk(0,a),mk(1,b)];S.stage=stage;S.cpu=[false,false];S.dummy=0;tick=0;ui.screen='fight';paused=false;labels();startMatch();
}
function hear(d){
 if(d.t==='ping')tell({t:'pong',at:d.at});
 else if(d.t==='pong'){const v=performance.now()-d.at;if(v>=0&&v<5000){net.rtt.push(v);if(net.rtt.length>12)net.rtt.shift()}}
 else if(d.t==='bye')leave('Your friend left the game.');
 else if(d.t==='nav'&&net.me===0)menuPress(1,d.b,d.at);
 else if(d.t==='again'&&net.me===0)tell({t:'state',mid:net.mid,n:net.n,tick,s:S});
 else if(net.me===1){
  if(d.t==='ui'){
   if([d.cur?.[0],d.cur?.[1]].every(v=>ROSTER[v])&&STAGES[d.stage]){ui.cur=[...d.cur];ui.lock=[!!d.lock?.[0],!!d.lock?.[1]];ui.stage=d.stage}
   ui.osel=[0,1,2].includes(d.osel)?d.osel:0;
   if((d.screen==='select'||d.screen==='stage')&&ui.screen!==d.screen){ui.screen=d.screen;S.phase='idle';paused=false;labels()}
  }else if(d.t==='start'&&FIGHTERS[d.a]&&FIGHTERS[d.b]&&STAGES[d.stage]&&d.mid===net.mid+1&&d.delay>=2&&d.delay<=9)begin(d.mid,d.a,d.b,d.stage,d.delay);
  else if(d.t==='mark'&&d.mid===net.mid){net.marks['h'+d.n]=d.v;compare(d.n)}
  else if(d.t==='state'&&d.mid===net.mid)net.fix=d;
 }
}

/* ---------- The fight ---------- */
function netKey(k,on){if(on){net.hold[k]=true;net.tap|=BIT[k]}else net.hold[k]=false}
function sample(){let v=net.tap;net.tap=0;for(const k of'lrud')if(net.hold[k])v|=BIT[k];return v}
function keysOut(){
 // every packet repeats all buttons the friend hasn't confirmed, so a lost packet costs nothing
 const from=Math.max(net.ack,net.mine.length-90);if(links.keys?.open)try{links.keys.send({m:net.mid,f:from,b:net.mine.slice(from),a:net.got,g:net.margin})}catch{}
}
function keysIn(d){
 const into=d.m===net.mid?net.theirs:d.m===net.mid+1?net.early:null;if(!into||!Array.isArray(d.b)||!(d.f>=0)||d.b.length>120)return;
 d.b.forEach((v,k)=>{into[d.f+k]??=v&127});
 if(into===net.theirs){while(net.theirs[net.got]!==undefined)net.got++;if(d.a>net.ack)net.ack=Math.min(d.a,net.mine.length);net.margin_=d.g}
}
function apply(i,v){held[i]={l:!!(v&1),r:!!(v&2),u:!!(v&4),d:!!(v&8)};if(v&16)press(i,'p');if(v&32)press(i,'k');if(v&64)press(i,'t')}
const mark=()=>S.f.map(f=>[f.x.toFixed(2),f.y.toFixed(2),f.hp,f.st,f.t,f.meter.toFixed(1)].join()).join('|')+S.clock;
function compare(n){const a=net.marks['h'+n],b=net.marks[n];if(a!==undefined&&b!==undefined){if(a!==b&&!net.asked){net.asked=true;tell({t:'again'})}delete net.marks['h'+n];delete net.marks[n]}}
function one(){
 const a=net.mine[net.n],b=net.theirs[net.n];apply(net.me,a);apply(1-net.me,b);step();net.n++;
 if(net.n%60===0){if(net.me===0)tell({t:'mark',mid:net.mid,n:net.n,v:mark()});else{net.marks[net.n]=mark();compare(net.n)}}
}
function repair(){ // take the creator's copy of the fight, then replay the frames since
 const d=net.fix;if(!d||d.n>net.n||ui.screen!=='fight')return;
 const now=net.n,q=mute;net.fix=null;net.asked=false;net.marks={};mute=true;
 try{S=d.s;tick=d.tick;net.n=d.n;while(net.n<now&&ui.screen==='fight')one();resetArt();S.f.forEach(animate)}finally{mute=q}
 net.marks={};
}
function netStep(){
 if(ui.screen!=='fight'){keysOut();return}
 if(net.mine.length<=net.n+net.delay)net.mine.push(sample());
 net.margin=net.got-net.n;keysOut();
 if(net.theirs[net.n]===undefined){if(++net.wait>1200)leave('The connection dropped.');return}
 net.wait=0;one();repair();
 // the computer that has fallen behind runs a little faster until both are level
 if(net&&ui.screen==='fight'&&net.margin-(net.margin_??0)>2&&net.n%5===0&&net.theirs[net.n]!==undefined&&net.mine[net.n]!==undefined){if(net.mine.length<=net.n+net.delay)net.mine.push(sample());one()}
}
const ping=()=>net.rtt.length?Math.round(net.rtt.reduce((a,b)=>a+b)/net.rtt.length):0;

$('create').onclick=()=>{wake();createRoom()};
$('joinform').onsubmit=e=>{e.preventDefault();wake();joinRoom($('code').value)};
$('copy').onclick=async()=>{const b=$('copy');$('netlink').select();try{await navigator.clipboard.writeText($('netlink').value);b.textContent='Copied'}catch{b.textContent='Press Ctrl+C'}setTimeout(()=>b.textContent='Copy link',1800)};
$('shut').onclick=()=>box.close();
box.addEventListener('close',()=>{if(!net)hangUp();cv.focus({preventScroll:true})});
$('leave').onclick=()=>leave();
addEventListener('pagehide',()=>{if(net)tell({t:'bye'})});
{const m=/^#room-([a-z0-9]{6})$/i.exec(location.hash);if(m){openOnline();if(!blocked())joinRoom(m[1])}}
