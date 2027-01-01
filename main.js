// Screens, menus, the display around the fight, and the controls.
const $=i=>document.getElementById(i),cv=$('game'),c=cv.getContext('2d');
let ui={screen:'title',sel:0,cur:[0,1],lock:[false,false],stage:0,psel:0,osel:0,moves:false,league:0,foe:0,row:0,btn:0,skb:0,skn:0,fight:0,gain:0,back:'tour'},paused=false,net=null; // net: set by net.js while playing online
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem('brawl-'+k);localStorage.setItem('brawl-'+k,v)}catch{return null}};
// Tournament progress stays in this browser
let prog={v:1,c:null,won:0,pts:0,sk:[],run:0};try{const d=JSON.parse(store('tour'));if(d?.v===1)prog={...prog,...d}}catch{}
const save=()=>store('tour',JSON.stringify(prog));
S.lv=Math.min(2,Math.max(0,+(store('level')??1)));mute=store('sound')==='off';quiet=store('music')==='off';

/* ---------- Bitmap lettering ---------- */
const G={};('0:3E5149453E 1:00427F4000 2:7249494946 3:2141494D33 4:1814127F10 5:2745454539 6:3C4A494931 7:4121110907 8:3649494936 9:464949291E A:7C1211127C B:7F49494936 C:3E41414122 D:7F4141413E E:7F49494941 F:7F09090901 G:3E41415173 H:7F0808087F I:00417F4100 J:2040413F01 K:7F08142241 L:7F40404040 M:7F021C027F N:7F0408107F O:3E4141413E P:7F09090906 Q:3E4151215E R:7F09192946 S:2649494932 T:03017F0103 U:3F4040403F V:1F2040201F W:3F4038403F X:6314081463 Y:0304780403 Z:6159494D43 !:00005F0000 .:0060600000 ,:0050300000 ::0000140000 -:0808080808 +:08083E0808 /:2010080402 (:001C224100 ):0041221C00 >:7F3E1C0800 <:00081C3E7F').split(' ').forEach(s=>{G[s[0]]=s.slice(2).match(/../g).map(h=>parseInt(h,16))});
function text(s,x,y,z=1,col='#fff1d6',al=0){
 s=String(s).toUpperCase();const adv=(5+(z>1?1.5:1))*z,w=s.length*adv-z;x=Math.round(x-w*al);
 const put=(ox,oy,k)=>{c.fillStyle=k;[...s].forEach((h,n)=>G[h]?.forEach((bits,u)=>{for(let v=0;v<7;v++)if(bits>>v&1)c.fillRect(Math.round(x+n*adv+u*z)+ox,y+v*z+oy,z+(z>1?1:0),z)}))};
 const e=z>2?2:1;for(const [u,v]of[[-e,0],[e,0],[0,-e],[0,e],[e,e],[-e,e],[e,-e],[-e,-e],[0,e*2],[e,e*2]])put(u,v,'#1a1424');put(0,0,col);
}
const panel=(x,y,w,h,a=.78)=>{c.fillStyle=`rgba(10,34,42,${a})`;c.fillRect(x,y,w,h);c.fillStyle='#fff1d6';c.fillRect(x,y,w,1);c.fillRect(x,y+h-1,w,1);c.fillRect(x,y,1,h);c.fillRect(x+w-1,y,1,h)};

/* ---------- Menus ---------- */
const DUMMY=['STANDS','BLOCKS','FIGHTS','SPECIALS'];
const fightAs=(p1,p2,stage)=>{if(net)return netStart(p1,p2,stage);S.f=[mk(0,p1),mk(1,p2)];S.stage=stage;S.cpu=[false,S.mode!=='two'];ui.screen='fight';paused=false;labels();startMatch()};
const toTitle=()=>{ui={...ui,screen:'title',sel:0,lock:[false,false]};paused=false;S.phase='idle';S.pr=[];S.sup=null;S.mode='two';fx=[];labels()};
const toSelect=m=>{S.mode=m;S.phase='idle';ui.screen='select';ui.lock=[false,false];paused=false;labels()};
const toTour=()=>{S.mode='tour';S.phase='idle';S.pr=[];S.sup=null;fx=[];paused=false;ui.screen='tour';const n=Math.min(prog.won,FIGHTS.length-1);ui.league=FIGHTS[n].a;ui.foe=FIGHTS[n].n;ui.row=0;ui.btn=0;labels()};
const enterTour=()=>prog.c&&FIGHTERS[prog.c]?toTour():toSelect('tour');
const toSkills=()=>{ui.screen='skills';ui.skb=0;ui.skn=0;S.phase='idle';S.mode='tour';paused=false;labels()};
const fightNo=()=>ui.league*4+ui.foe;
function startTour(n){
 if(n>prog.won||n>=FIGHTS.length)return beep('no');
 const e=FIGHTS[n],q=Math.min(2,S.lv*.5+n/11*.8+(e.boss?.1:0)+prog.run*.4),lo=LEVELS[Math.floor(q)],hi=LEVELS[Math.ceil(q)],lvl={};for(const k in lo)if(k!=='name')lvl[k]=lo[k]+(hi[k]-lo[k])*(q%1);
 ui.fight=n;S.mode='tour';S.f=[mk(0,prog.c),mk(1,e.c)];S.stage=TOUR[e.a].stage;S.cpu=[false,true];
 S.f[0].sk=[...prog.sk];Object.assign(S.f[1],{sk:e.skills||[],lvl,tough:1+n*.01+(e.boss?.08:0)+prog.run*.2,alt:e.alt||(e.c===prog.c?1:0)});
 ui.screen='fight';paused=false;labels();startMatch();
}
function matchOver(){
 ui.screen='over';ui.osel=0;ui.gain=0;
 if(S.mode==='tour'&&S.wins[0]>S.wins[1]&&ui.fight===prog.won){ui.gain=FIGHTS[ui.fight].boss?2:1;prog.won++;prog.pts+=ui.gain;save()}
}
const owned=k=>prog.sk.includes(k),canLearn=(b,n)=>!NEEDS[n].length||NEEDS[n].some(q=>owned(SKILLS[b].nodes[q][0]));
function learn(b,n){const [k,,,cost]=SKILLS[b].nodes[n];if(owned(k)||!canLearn(b,n)||prog.pts<cost)return beep('no');prog.sk.push(k);prog.pts-=cost;save();beep('special')}
function resetSkills(){for(const b of SKILLS)for(const n of b.nodes)if(owned(n[0]))prog.pts+=n[3];prog.sk=[];save();beep('wave')}
const TBTN=()=>[prog.won>=FIGHTS.length?'NEW RUN':'FIGHT','SKILLS: '+prog.pts,'FIGHTER','MENU'];
function tourBtn(n){
 if(n===0){if(prog.won>=FIGHTS.length){prog.run++;prog.won=0;save();beep('super');toTour()}else startTour(fightNo())}
 else if(n===1)toSkills();else if(n===2)toSelect('tour');else toTitle();
}
function turnLeague(d){const n=ui.league+d;if(n<0||n>2)return false;ui.league=n;ui.foe=d>0?0:3;beep('move');return true}
function items(){
 if(paused&&net)return [['GO ON',()=>pause(false)],['MOVE LIST',()=>{ui.moves=!ui.moves}],['LEAVE ONLINE GAME',()=>leave()]];
 if(paused)return [['GO ON',()=>pause(false)],['MOVE LIST',()=>{ui.moves=!ui.moves}],...(S.mode==='tour'?[['LEAVE FIGHT',toTour]]:[]),...(S.mode==='training'?[['DUMMY: '+DUMMY[S.dummy],()=>{S.dummy=(S.dummy+1)%4}]]:[]),['QUIT TO MENU',toTitle]];
 if(ui.screen==='title')return [['2 PLAYERS',()=>toSelect('two')],['PLAY ONLINE',()=>openOnline()],['VS COMPUTER',()=>toSelect('cpu')],['TOURNAMENT',enterTour],['TRAINING',()=>toSelect('training')],['< LEVEL: '+LEVELS[S.lv].name+' >',()=>level(1)]];
 if(ui.screen==='over'){
  if(S.mode==='tour')return [[S.wins[0]>S.wins[1]?'GO ON':'TRY AGAIN',S.wins[0]>S.wins[1]?toTour:()=>startTour(ui.fight)],['SKILLS: '+prog.pts+(prog.pts===1?' POINT':' POINTS'),toSkills],['QUIT TO MENU',toTitle]];
  return [['REMATCH',()=>fightAs(S.f[0].c,S.f[1].c,S.stage)],['CHANGE FIGHTERS',()=>toSelect(S.mode)],['QUIT TO MENU',toTitle]]}
 return [];
}
const selKey=()=>paused?'psel':ui.screen==='over'?'osel':'sel';
function level(d){S.lv=(S.lv+d+3)%3;store('level',S.lv);beep('move')}
function lockIn(i){
 beep('pick');
 if(!ui.lock[0])ui.lock[0]=true;else ui.lock[1]=true;

 if(S.mode==='tour'){prog.c=ROSTER[ui.cur[0]];save();toTour();return}
 if(ui.lock[0]&&ui.lock[1])ui.screen='stage';
}
// i: which player pressed. b: u d l r, ok or back
function nav(i,b){
 if(paused||ui.screen==='title'||ui.screen==='over'){
  if(ui.screen==='over'&&!paused&&S.t<45)return;
  const L=items(),k=selKey();if(!L.length)return;ui[k]=Math.min(ui[k],L.length-1);
  if(b==='u'||b==='d'){ui[k]=(ui[k]+(b==='d'?1:-1)+L.length)%L.length;beep('move')}
  else if((b==='l'||b==='r')&&!paused&&ui.screen==='title'&&ui.sel===5)level(b==='r'?1:-1);
  else if(b==='ok'){beep('pick');L[ui[k]][1]()}
  else if(b==='back'&&paused)pause(false);
 }else if(ui.screen==='select'){
  const two=S.mode==='two',w=two?i:ui.lock[0]?1:0;
  if(b==='back'){if(ui.lock[w]||(!two&&ui.lock[0])){ui.lock[two?w:0]=false;beep('no')}else if(S.mode==='tour'&&prog.c)toTour();else toTitle();return}
  if(ui.lock[w])return;
  if('lrud'.includes(b)){ui.cur[w]=(ui.cur[w]+{r:1,l:9,d:5,u:5}[b])%10;beep('move')}
  else if(b==='ok'){if(two){ui.lock[w]=true;beep('pick');if(ui.lock[0]&&ui.lock[1])ui.screen='stage'}else lockIn(i)}
 }else if(ui.screen==='tour'){
  if(b==='back')return toTitle();
  if(b==='u'||b==='d'){ui.row=1-ui.row;beep('move')}
  else if(b==='ok'){if(ui.row)tourBtn(ui.btn);else startTour(fightNo())}
  else if(ui.row){ui.btn=(ui.btn+(b==='r'?1:3))%4;beep('move')}
  else{const n=ui.foe+(b==='r'?1:-1);if(n<0||n>3)turnLeague(b==='r'?1:-1);else{ui.foe=n;beep('move')}}
 }else if(ui.screen==='skills'){
  const n=ui.skn;
  if(b==='back')return toTour();
  if(b==='ok')return n===5?resetSkills():learn(ui.skb,n);
  if(b==='d')ui.skn=[1,3,3,4,5,0][n];else if(b==='u')ui.skn=[5,0,0,1,3,4][n];
  else if(b==='r'){if(n===1)ui.skn=2;else{ui.skb=(ui.skb+1)%3;if(n===2)ui.skn=1}}
  else if(b==='l'){if(n===2)ui.skn=1;else{ui.skb=(ui.skb+2)%3;if(n===1)ui.skn=2}}
  beep('move');
 }else if(ui.screen==='stage'){
  if(b==='back'){ui.screen='select';ui.lock=[false,false];beep('no')}
  else if('lrud'.includes(b)){ui.stage=(ui.stage+(b==='r'||b==='d'?1:2))%3;beep('move')}
  else if(b==='ok')fightAs(ROSTER[ui.cur[0]],ROSTER[ui.cur[1]],ui.stage);
 }
}
const inFight=()=>ui.screen==='fight'&&!paused;
function pause(v){if(v&&ui.screen!=='fight')return;paused=v;window.paused_=v&&!net;ui.psel=0;ui.moves=false;held=[{},{}];if(net)net.hold={};labels()}
function labels(){window.paused_=paused&&!net;$('pause').textContent=paused?'Resume':net?'Menu':'Pause';$('pause').disabled=ui.screen!=='fight'}

/* ---------- What is on screen ---------- */
const nm=i=>FIGHTERS[S.f[i].c].name;
function hud(){
 const bw=148,y=12;
 S.f.forEach((f,i)=>{
  const x=i?W-14-bw:14,q=v=>Math.round(bw*v/HP),r=(v,col,yy,h)=>{const w=q(v);c.fillStyle=col;c.fillRect(i?x:x+bw-w,yy,w,h)},lo=f.hp<=25;
  c.fillStyle='#1a1424';c.fillRect(x-3,y-3,bw+6,15);c.fillStyle='#fff1d6';c.fillRect(x-2,y-2,bw+4,13);c.fillStyle='#5e1a26';c.fillRect(x,y,bw,9);
  r(f.lag,'#fff',y,9);r(f.hp,lo?'#ff5a3c':'#ffcf3f',y,9);r(f.hp,lo?'#ff9a76':'#fff09a',y+1,2);r(f.hp,lo?'#c23326':'#e59a24',y+7,2);
  text(nm(i)+(S.cpu[i]?S.mode==='training'?' - DUMMY':' - CPU':net?.me===i?' - YOU':''),i?x+bw:x,y+16,1,'#fff1d6',i);
  if(S.mode!=='training')for(let k=0;k<WINS;k++){const wx=i?x+4+k*11:x+bw-10-k*11;c.fillStyle='#1a1424';c.fillRect(wx-1,y+15,9,9);c.fillStyle=S.wins[i]>k?'#ff6b4a':'#36586a';c.fillRect(wx,y+16,7,7);if(S.wins[i]>k){c.fillStyle='#ffd2b0';c.fillRect(wx+1,y+17,2,2)}}
  // super meter
  const mw=104,mx=i?W-14-mw:14,full=f.meter>=100,mv_=Math.round(mw*f.meter/100);
  c.fillStyle='#1a1424';c.fillRect(mx-2,H-13,mw+4,9);c.fillStyle='#17404b';c.fillRect(mx,H-11,mw,5);c.fillStyle=full?(tick%16<8?'#fff':'#8ff0dd'):'#3fb8b0';c.fillRect(i?mx+mw-mv_:mx,H-11,mv_,5);
  if(full&&S.phase==='fight')text('SUPER',i?mx-4:mx+mw+5,H-12,1,'#8ff0dd',i);
  if(f.show){text(f.show.n+' HITS',i?W-14:14,48,2,'#ffcf3f',i);text(f.show.d+' DAMAGE',i?W-14:14,66,1,'#fff1d6',i)}
  if(f.note)text(f.note.s,i?W-14:14,f.show?78:50,1,'#ff9a76',i);
 });
 if(S.mode==='training')text('PRACTICE',W/2,13,1,'#fff1d6',.5);
 else{const s=Math.ceil(S.clock/60);text(String(s).padStart(2,'0'),W/2,9,3,s<=10&&S.phase==='fight'&&tick%30<15?'#ff6b4a':'#fff1d6',.5)}
}
const demo=ROSTER.map(k=>({f:mk(0,k),b:null}));
function doll(i,x,y,face,al=0,cheer=false,dark){const d=demo[i];d.f.face=face;d.f.st=cheer?'win':'idle';if(tick!==d.t){const t=poseFor(d.f,i).t;d.b=d.b?d.b.map((v,j)=>v+(t[j]-v)*.2):t;d.t=tick}shadow(c,x,y,24);drawBody(c,d.f,d.b,x,y,al,{dark})}
const TINT=['#c95a3c','#2b6f95','#c98a2c','#4f6b62','#5f7f35','#b0587a','#4a4870','#b3702f','#7d2b4a','#4f6470'];
const frame_=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,2);c.fillRect(x,y+h-2,w,2);c.fillRect(x,y,2,h);c.fillRect(x+w-2,y,2,h)};
function menu(L,x,y,k,w=132){
 panel(x-w/2,y-6,w,L.length*14+8);hits=[];
 L.forEach((l,n)=>{const on=ui[k]===n,yy=y+n*14;if(on){c.fillStyle='#d9523f';c.fillRect(x-w/2+2,yy-3,w-4,13)}text(l[0],x,yy,1,on?'#fff':'#cfe3dc',.5);hits.push([x-w/2,yy-4,w,14,n])});
}
let hits=[];

function moveList(){
 panel(14,14,W-28,H-28,.95);
 S.f.forEach((f,i)=>{
  const x=24+i*180,me=F(f),K=i?'KL':'FG',D=i?['DOWN','DOWN']:['S','S'];
  text(me.name,x,22,2,i?'#ffcf3f':'#ff9a76');
  const [p,k]=K;[[me.sp.s1.label,'DOWN, TOWARD + '+p],[me.sp.s2.label,'DOWN, AWAY + '+k],[me.sp.s3.label,'DOWN, DOWN + '+p],[me.sp.su.label,'DOWN, DOWN + '+k+' FULL'],['THROW',p+' + '+k],['LAUNCHER','DOWN + TOWARD + '+p],['SIDE KICK','TOWARD + '+k],['ROUNDHOUSE','AWAY + '+k]].forEach(([a,b],n)=>{text(a,x,44+n*18,1,'#fff1d6');text(b,x,53+n*18,1,'#8fd0c8')});
 });
}
function draw(){
 c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;hits=[];
 const blink=calm||tick%60<40,sc_=ui.screen,cheer=S.phase==='ko'||sc_==='over';
 if(sc_==='fight'||sc_==='over'){
  if(S.shake&&!calm)c.translate(S.shake%4<2?Math.min(3,S.shake>>1):-Math.min(3,S.shake>>1),S.shake%2?2:-1);
  STAGES[S.stage].draw(c,cheer);
  if(S.sup){c.fillStyle='rgba(8,14,26,.72)';c.fillRect(-4,-4,W+8,H+8);const f=S.f[S.sup.i],x=f.x-cam,y=FLOOR-46;for(let k=0;k<26;k++){const q=k/26*Math.PI*2+S.sup.t*.02,r=30+((S.sup.t*9+k*37)%90);c.fillStyle=k%2?'#fff1d6':'#8ff0dd';for(let u=0;u<16;u++)c.fillRect(Math.round(x+Math.cos(q)*(r+u*2)),Math.round(y+Math.sin(q)*(r+u*2)),2,1)}}
  const o=S.f[1].st==='atk'||S.f[1].st==='airatk'||S.f[1].st==='held'?[0,1]:[1,0];
  for(const i of o){sprite(c,S.f[i],i);trail(c,i)}
  drawShots(c);drawFx(c);
  c.setTransform(1,0,0,1,0,0);hud();
  if(S.sup)text(S.sup.label,W/2,150,2,'#8ff0dd',.5);
  if(S.phase==='intro'){if(S.t<75)text(S.mode==='training'?'PRACTICE':S.wins[0]===WINS-1&&S.wins[1]===WINS-1?'FINAL ROUND':'ROUND '+S.round,W/2,76,4,'#fff1d6',.5);else text('FIGHT!',W/2,70,6,'#ffcf3f',.5);if(S.mode==='tour'){const e=FIGHTS[ui.fight];text(e.boss?'BOSS: '+e.title:'FIGHT '+(ui.fight+1)+' OF '+FIGHTS.length,W/2,112,1,e.boss?'#ffcf3f':'#fff1d6',.5)}}
  if(S.phase==='ko'){if(S.t<120)text(S.msg,W/2,70,6,'#ff6b4a',.5);else text(S.winner<0?'DRAW':nm(S.winner)+' WINS',W/2,76,4,'#ffcf3f',.5)}
  if(sc_==='over'){
   const d=S.wins[0]===S.wins[1],won=S.wins[0]>S.wins[1];
   text(S.mode==='tour'&&won&&ui.fight===FIGHTS.length-1?'CHAMPION OF THE HARBOUR':S.mode==='tour'?(won?nm(1)+' IS BEATEN':'NOT THIS TIME'):d?'DRAW GAME':S.f[0].c===S.f[1].c?'PLAYER '+(won?1:2)+' WINS IT':nm(won?0:1)+' TAKES IT',W/2,48,2,'#ffcf3f',.5);
   if(ui.gain)text('+'+ui.gain+(ui.gain>1?' SKILL POINTS':' SKILL POINT'),W/2,68,1,'#8fe0a0',.5);
   if(S.t>45)menu(items(),W/2,86,'osel',132);
  }
  if(S.mode==='training'&&S.dummy===3&&!paused){const o=S.f[1],p=S.pr.find(p=>p.o===1&&(p.x-S.f[0].x)*p.vx<0),m=p?p.lv:(o.st==='atk'||o.st==='airatk')&&mv(o);if(m)text(m.over?'DUCK!':m.under||m.grab?'JUMP!':'DODGE BACK!',W/2,62,2,'#8ff0dd',.5)}
  if(S.mode==='training'&&S.phase==='fight'&&!paused)text('DUMMY '+DUMMY[S.dummy]+' - T TO CHANGE',W/2,38,1,'#cfe3dc',.5);
 }else if(sc_==='title'){
  cam=108;STAGES[0].draw(c,false);
  doll(0,62,FLOOR,1);doll(1,322,FLOOR,-1);
  text('HARBOUR',W/2,10,5,'#ffcf3f',.5);text('BRAWL',W/2,54,5,'#ff6b4a',.5);
  menu(items(),W/2,104,'sel',132);
  text('MOVE TO CHOOSE, PUNCH OR ENTER TO PICK',W/2,199,1,'#fff1d6',.5);
 }else if(sc_==='select'){
  cam=108;STAGES[1].draw(c,false);c.fillStyle='rgba(8,30,36,.72)';c.fillRect(0,0,W,H);
  const two=S.mode==='two',second=!two&&ui.lock[0];
  text(two?'CHOOSE YOUR FIGHTERS':second?'CHOOSE THE OPPONENT':'CHOOSE YOUR FIGHTER',W/2,8,2,'#ffcf3f',.5);
  ROSTER.forEach((k,n)=>{const x=10+n%5*73,y=26+Math.floor(n/5)*64,a=ui.cur[0]===n,b=ui.cur[1]===n&&(two||second);
   c.fillStyle=TINT[n];c.fillRect(x,y,70,61);c.fillStyle='rgba(255,241,214,.15)';for(let q=0;q<3;q++)c.fillRect(x,y+10+q*20,70,8);
   c.drawImage(bust(k,0,70,61),x,y);
   if(b)frame_(x-2,y-2,74,65,'#ffcf3f');if(a)frame_(x-(b?0:2),y-(b?0:2),b?70:74,b?61:65,'#ff6b4a');hits.push([x,y,70,61,n]);
   text(FIGHTERS[k].name,x+35,y+51,1,'#fff1d6',.5);
   if(a)text(ui.lock[0]?'P1 OK':'P1',x+4,y+4,1,'#ffb39a');if(b)text((two?'P2':'CPU')+(ui.lock[1]?' OK':''),x+67,y+4,1,'#ffe27a',1);
  });
  const show=(n,x,al)=>{const me=FIGHTERS[ROSTER[n]];text(me.name,x,158,2,al?'#ffcf3f':'#ff9a76',al);['POWER','SPEED','WEIGHT'].forEach((s,k)=>{const X=al?x-92:x;text(s,X,174+k*11,1,'#cfe3dc');for(let u=0;u<5;u++){c.fillStyle='#1a1424';c.fillRect(X+43+u*10,173+k*11,9,9);c.fillStyle=u<me.stats[k]?(al?'#ffcf3f':'#ff6b4a'):'#1f4650';c.fillRect(X+44+u*10,174+k*11,7,7)}})};
  show(ui.cur[0],12,0);if(two||second)show(ui.cur[1],W-12,1);
  const wait=two?(ui.lock[0]&&!ui.lock[1]?'WAITING FOR P2':ui.lock[1]&&!ui.lock[0]?'WAITING FOR P1':'PUNCH TO PICK'):'PUNCH TO PICK';if(blink)text(wait,W/2,180,1,'#fff1d6',.5);text('KICK TO GO BACK',W/2,194,1,'#cfe3dc',.5);
 }else if(sc_==='tour')tourScreen(blink);
 else if(sc_==='skills')skillScreen();
 else if(sc_==='stage'){
  cam=ui.stage===2?200:108;STAGES[ui.stage].draw(c,false);
  doll(ui.cur[0],100,FLOOR,1);doll(ui.cur[1],284,FLOOR,-1,ui.cur[0]===ui.cur[1]?1:0);
  text('CHOOSE A STAGE',W/2,14,2,'#fff1d6',.5);text('< '+STAGES[ui.stage].name+' >',W/2,40,2,'#ffcf3f',.5);
  if(blink)text('PUNCH TO START',W/2,199,1,'#fff1d6',.5);
  hits=[[0,0,120,H,'l'],[264,0,120,H,'r'],[120,0,144,H,'ok']];
 }
 if(net){if(sc_==='select')text('YOU ARE P'+(net.me+1),W/2,206,1,net.me?'#ffcf3f':'#ff9a76',.5);if(sc_==='fight'&&net.wait>25)text('WAITING FOR YOUR FRIEND',W/2,140,1,'#ffcf3f',.5);text('PING '+ping(),W/2,sc_==='select'?170:H-12,1,'#cfe3dc',.5)}
 if(paused){if(ui.moves)moveList();else{c.fillStyle='rgba(8,42,50,.6)';c.fillRect(0,0,W,H);text(net?'STILL ON!':'PAUSED',W/2,42,4,'#fff1d6',.5);menu(items(),W/2,92,'psel',140)}}
}

/* ---------- Tournament screens ---------- */
function tourScreen(blink){
 const T=TOUR[ui.league];cam=T.stage===2?200:108;STAGES[T.stage].draw(c,false);c.fillStyle='rgba(8,24,32,.66)';c.fillRect(0,0,W,H);
 text(T.name,W/2,7,2,'#ffcf3f',.5);
 if(ui.league>0){text('<',10,8,2,'#fff1d6');hits.push([0,0,40,26,'pl'])}if(ui.league<2){text('>',W-20,8,2,'#fff1d6');hits.push([W-40,0,40,26,'pr'])}
 c.fillStyle='#fff1d6';c.fillRect(24,70,W-48,2);
 T.foes.forEach((e,n)=>{
  const no=ui.league*4+n,x=15+n*90,y=30,shut=no>prog.won,done=no<prog.won,on=ui.foe===n;
  c.fillStyle='#1a1424';c.fillRect(x-2,y-2,88,84);c.fillStyle=shut?'#22424b':TINT[ROSTER.indexOf(e.c)];c.fillRect(x,y,84,80);c.fillStyle='rgba(255,241,214,.13)';for(let q=0;q<4;q++)c.fillRect(x,y+8+q*20,84,8);
  c.drawImage(bust(e.c,e.alt||0,84,80,shut),x,y);if(e.boss)frame_(x,y,84,80,'#ffcf3f');if(on)frame_(x-3,y-3,90,86,ui.row?'#cfe3dc':'#ff6b4a');
  text(shut?'LOCKED':FIGHTERS[e.c].name,x+42,y+69,1,shut?'#8fb0b0':'#fff1d6',.5);
  if(done)text('BEATEN',x+4,y+5,1,'#8fe0a0');else if(!shut&&blink)text('NEXT',x+4,y+5,1,'#ffcf3f');if(e.boss)text('BOSS',x+80,y+5,1,'#ffcf3f',1);
  hits.push([x,y,84,80,n]);
 });
 const e=T.foes[ui.foe],shut=fightNo()>prog.won;panel(12,120,W-24,54,.9);
 text(shut?'LOCKED':e.title||(FIGHTERS[e.c].name+(e.alt?' RETURNS':'')),20,127,2,'#ffcf3f');
 if(shut)text('BEAT THE FIGHTER BEFORE TO GET HERE',20,150,1,'#cfe3dc');
 else{text(e.say,20,148,1,'#fff1d6');text(e.skills?'KNOWS: '+e.skills.map(k=>SKILLS.flatMap(b=>b.nodes).find(n=>n[0]===k)[1]).join(', '):FIGHTERS[e.c].blurb,20,161,1,'#8fd0c8')}
 if(prog.won>=FIGHTS.length)text('CHAMPION',W-20,128,2,'#8fe0a0',1);
 const names=TBTN();names[2]='FIGHTER: '+FIGHTERS[prog.c].name;const ws=[62,80,126,62];let x=18;
 names.forEach((l,n)=>{const on=ui.row&&ui.btn===n;c.fillStyle='#1a1424';c.fillRect(x-1,182,ws[n]+2,19);c.fillStyle=on?'#d9523f':n===1&&prog.pts?'#2f7a5c':'#1f4650';c.fillRect(x,183,ws[n],17);text(l,x+ws[n]/2,188,1,'#fff',.5);hits.push([x,183,ws[n],17,10+n]);x+=ws[n]+6});
 if(prog.run)text('RUN '+(prog.run+1),W-14,206,1,'#ffcf3f',1);
}
// 8 by 8 pictures, one byte per row
const ICON={heavy:'007E7FFF7F7E3C00',reach:'00040EFFFF0E0400',counter:'3C4299A5A599423C',combo:'60909E791E091906',crit:'1818DBFF7E3C6642',skin:'7EFFFFFF7E7E3C18',guard:'7E8199BDBD5A2418',rise:'183C7EFF3C3C3C3C',wind:'66FFFFFF7E3C1800',iron:'183C7EFFFF7E3C18',focus:'3C7EC3DBDBC37E3C',train:'C0E07038DD0E1B31',ready:'00FF81F1F181FF00',drain:'18183C7E7EFF7E3C',over:'0E1C387E1C387060'};
const NODE=[[0,34],[-30,62],[30,62],[0,90],[0,120]];
function skillScreen(){
 cam=200;STAGES[2].draw(c,false);c.fillStyle='rgba(8,24,32,.84)';c.fillRect(0,0,W,H);
 text('SKILL TREE',12,7,2,'#ffcf3f');text(prog.pts+(prog.pts===1?' POINT':' POINTS')+' TO SPEND',W-12,10,1,prog.pts?'#8fe0a0':'#cfe3dc',1);
 SKILLS.forEach((B,b)=>{
  const X=66+b*126;text(B.name,X,24,1,B.col,.5);
  const dot=(a,z)=>{const [x0,y0]=NODE[a],[x1,y1]=NODE[z],lit=owned(B.nodes[a][0]);c.fillStyle=lit?B.col:'#3a5a62';const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let k=0;k<=n;k++)c.fillRect(Math.round(X+x0+(x1-x0)*k/n)-1,Math.round(11+y0+(y1-y0)*k/n)-1,2,2)};dot(0,1);dot(0,2);dot(1,3);dot(2,3);dot(3,4);
  B.nodes.forEach(([k,,,cost],n)=>{
   const [dx,dy]=NODE[n],x=X+dx-11,y=dy,have=owned(k),open=canLearn(b,n),on=ui.skb===b&&ui.skn===n;
   c.fillStyle=on?'#fff':'#1a1424';c.fillRect(x-2,y-2,26,26);c.fillStyle=have?B.col:open?'#2b5661':'#1b333b';c.fillRect(x,y,22,22);if(have){c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x,y,22,3)}
   const I=ICON[k].match(/../g).map(h=>parseInt(h,16));c.fillStyle=have?'#1a1424':open?'#fff1d6':'#56757c';I.forEach((r,v)=>{for(let u=0;u<8;u++)if(r>>(7-u)&1)c.fillRect(x+3+u*2,y+3+v*2,2,2)});
   if(!have&&cost>1)text(cost,x+19,y+15,1,'#ffcf3f',.5);
   hits.push([x-2,y-2,26,26,b*10+n]);
  })});
 panel(10,148,W-20,46,.95);
 if(ui.skn===5){text('START OVER',18,154,2,'#ffcf3f');text('TAKE BACK EVERY POINT AND CHOOSE AGAIN',18,174,1,'#fff1d6')}
 else{const [k,nm_,d,cost]=SKILLS[ui.skb].nodes[ui.skn],have=owned(k),open=canLearn(ui.skb,ui.skn);text(nm_,18,154,2,SKILLS[ui.skb].col);text(d,18,172,1,'#fff1d6');
  text(have?'LEARNED':!open?'LEARN THE SKILL ABOVE IT FIRST':'COSTS '+cost+(cost>1?' POINTS':' POINT')+(prog.pts>=cost?'. PUNCH TO LEARN':''),18,183,1,have?'#8fe0a0':open&&prog.pts>=cost?'#ffcf3f':'#8fb0b0')}
 const on=ui.skn===5;c.fillStyle=on?'#d9523f':'#1f4650';c.fillRect(W-98,198,86,14);text('START OVER',W-55,202,1,'#fff',.5);hits.push([W-98,198,86,14,99]);
 c.fillStyle='#1f4650';c.fillRect(12,198,60,14);text('BACK',42,202,1,'#fff',.5);hits.push([12,198,60,14,'back']);
}

/* ---------- Input ---------- */
function down_(i,k){
 wake();
 if(net&&!paused){if(ui.screen==='fight')netKey(k,true);else netNav(k==='p'?'ok':k==='k'?'back':k);return}
 if(inFight()){
  const p=S.cpu[1]&&S.mode!=='two'?0:i; // alone, both sets of keys move player 1
  if(k==='p'||k==='k'||k==='t'){press(p,k);if(k!=='t')held[p][k]=true}else held[p][k]=true;
 }else if(ui.moves){ui.moves=false;beep('no')}
 else nav(i,k==='p'?'ok':k==='k'?'back':k);
}
const up_=(i,k)=>{if(net)return netKey(k,false);held[0][k]=S.cpu[1]?false:i===0?false:held[0][k];held[i][k]=false};
addEventListener('keydown',e=>{
 if($('online').open)return;
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=KEYS[e.code],btn=e.target.tagName==='BUTTON';
 if(k){e.preventDefault();if(!e.repeat)down_(...k)}
 else if(e.code==='Escape'&&!e.repeat){e.preventDefault();wake();if(ui.screen==='fight'){if(ui.moves)ui.moves=false;else pause(!paused)}else if(net)netNav('back');else if(ui.screen!=='title'&&ui.screen!=='over')nav(0,'back')}
 else if(e.code==='Enter'&&!e.repeat&&!btn&&!inFight()){e.preventDefault();wake();if(ui.moves)ui.moves=false;else if(net&&!paused)netNav('ok');else nav(ui.screen==='select'&&ui.lock[0]?1:0,'ok')}
 else if(e.code==='KeyT'&&!e.repeat&&S.mode==='training'&&inFight()){S.dummy=(S.dummy+1)%4;beep('move')}
});
addEventListener('keyup',e=>{const k=KEYS[e.code];if(k)up_(...k)});
addEventListener('blur',()=>{if(net)net.hold={};else pause(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!net)pause(true)});
const at_=e=>{const r=cv.getBoundingClientRect(),z=Math.min(r.width/W,r.height/H),x=(e.clientX-r.left-(r.width-W*z)/2)/z,y=(e.clientY-r.top-(r.height-H*z)/2)/z;return hits.find(h=>x>=h[0]&&x<h[0]+h[2]&&y>=h[1]&&y<h[1]+h[3])?.[4]};
const pointed=e=>{const h=at_(e);if(typeof h!=='number'||ui.moves)return h;if(ui.screen==='select'&&!paused){const w=S.mode==='two'?(ui.lock[0]?1:0):ui.lock[0]&&S.mode!=='tour'?1:0;if(!ui.lock[w])ui.cur[w]=h}else if(ui.screen==='tour'&&!paused){if(h>=10){ui.row=1;ui.btn=h-10}else{ui.row=0;ui.foe=h}}else if(ui.screen==='skills'&&!paused){if(h===99)ui.skn=5;else{ui.skb=Math.floor(h/10);ui.skn=h%10}}else ui[selKey()]=h;return h};
cv.addEventListener('mousemove',e=>{if(!inFight()&&!(net&&!paused))pointed(e)});
cv.addEventListener('click',e=>{wake();cv.focus({preventScroll:true});if(ui.moves){ui.moves=false;return}if(inFight())return;if(net&&!paused){const h=at_(e);if(h!==undefined)typeof h==='string'?netNav(h):netNav('ok',h);return}const h=pointed(e);if(h===undefined)return;if(typeof h==='string'){if(h==='pl'||h==='pr')turnLeague(h==='pr'?1:-1);else nav(0,h)}else nav(ui.screen==='select'&&S.mode==='two'&&ui.lock[0]?1:0,'ok')});
const back_=()=>cv.focus({preventScroll:true});
$('pause').onclick=()=>{wake();pause(!paused);back_()};
const marks=()=>{$('sound').textContent='Sound: '+(mute?'off':'on');$('tune').textContent='Music: '+(quiet?'off':'on')};marks();
$('sound').onclick=()=>{mute=!mute;store('sound',mute?'off':'on');wake();marks();back_()};
$('tune').onclick=()=>{quiet=!quiet;store('music',quiet?'off':'on');wake();marks();back_()};
$('full').onclick=()=>{const p=document.fullscreenElement?document.exitFullscreen?.():cv.requestFullscreen?.();p?.catch?.(()=>{});back_()};
// touch controls, for playing the computer on a phone
const pad=$('stick');let padDir='';
const steer=e=>{const r=pad.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5,d=Math.hypot(x,y)<.13?'':(Math.abs(x)>Math.abs(y)*.42?(x>0?'r':'l'):'')+(Math.abs(y)>Math.abs(x)*.42?(y>0?'d':'u'):'');if(d===padDir)return;for(const k of 'lrud'){const a=d.includes(k),b=padDir.includes(k);if(a&&!b)down_(0,k);if(!a&&b)up_(0,k)}padDir=d};
pad.onpointerdown=e=>{e.preventDefault();try{pad.setPointerCapture(e.pointerId)}catch{}steer(e)};pad.onpointermove=e=>{if(e.buttons||e.pointerType==='touch')steer(e)};
pad.onpointerup=pad.onpointercancel=()=>{for(const k of padDir)up_(0,k);padDir=''};
for(const b of document.querySelectorAll('[data-k]')){b.onpointerdown=e=>{e.preventDefault();const k=b.dataset.k;down_(0,k)};b.onpointerup=b.onpointercancel=()=>{const k=b.dataset.k;if(k!=='t')up_(0,k)}}
$('pads').oncontextmenu=e=>e.preventDefault();

/* ---------- Loop ---------- */
let last=0,acc=0;
function advance(){if(net){netStep();if(!net||ui.screen==='fight')return}if(paused)return;if(ui.screen==='fight')step();else{tick++;S.t++;if(ui.screen==='over'){effects();S.f.forEach(animate)}}}
function frame(now){
 acc+=Math.min(100,now-last);last=now;let n=0;while(acc>=1000/60){acc-=1000/60;advance();n++}
 if(n){music(ui.screen==='fight'||ui.screen==='over'?STAGES[S.stage].music:'menu');draw()}
 requestAnimationFrame(frame);
}
$('fighters').innerHTML=ROSTER.map(k=>{const m=FIGHTERS[k],s=m.sp;return `<article class="${k}"><canvas width="96" height="112" data-f="${k}" aria-hidden="true"></canvas><div><h3>${m.name[0]+m.name.slice(1).toLowerCase()}</h3><p>${m.blurb}</p><dl><dt>${s.s1.label}</dt><dd>Down, toward + punch</dd><dt>${s.s2.label}</dt><dd>Down, away + kick</dd><dt>${s.s3.label}</dt><dd>Down, down + punch</dd><dt>${s.su.label}</dt><dd>Down, down + kick, full meter</dd></dl></div></article>`}).join('');
for(const k of document.querySelectorAll('[data-f]')){const g=k.getContext('2d'),f=mk(0,k.dataset.f);drawBody(g,f,poseFor(f,0).t,46,108,0)}
const hot=window.claude?.hot;
hot?.snapshot?.(()=>(net?{}:{v:3,S,ui,prog,paused}));
const boot=d=>{if(d?.v===3){S=d.S;ui=d.ui;prog=d.prog;paused=ui.screen==='fight'}resetArt();labels();S.f.forEach(animate);draw();requestAnimationFrame(t=>{last=t;frame(t)})};
hot?.ready?hot.ready(boot):boot(hot?.data);
