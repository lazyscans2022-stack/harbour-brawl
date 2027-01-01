// The fight itself. step() advances one frame (1/60 s). Nothing in here draws.
const mk=(i,c)=>({c,x:STAGE/2+(i?70:-70),y:0,vx:0,vy:0,face:i?-1:1,st:'idle',t:0,hp:HP,lag:HP,meter:0,mv:null,hit:false,con:false,n:0,seq:0,
 push:0,buf:null,bt:0,walk:0,flash:0,inv:0,cn:0,cd:0,jug:0,jabs:0,hist:[],pt:{p:-99,k:-99},stun:0,low:false,react:'high',shake:0,show:null});
let S={phase:'idle',mode:'two',lv:1,cpu:[false,false],stage:0,t:0,round:1,wins:[0,0],clock:ROUND_SECS*60,stop:0,shake:0,msg:'',pr:[],sup:null,dummy:0,f:[mk(0,'brick'),mk(1,'mako')]};
let held=[{},{}],cam=(STAGE-W)/2,tick=0;
const has=(f,k)=>!!f.sk&&f.sk.includes(k);
const FREE=new Set(['idle','walk','crouch']),AIRBORNE=new Set(['fall','down','held']);
const F=f=>FIGHTERS[f.c], mv=(f,n=f.mv)=>F(f).sp[n]||MOVES[n], special=n=>/^s[123u]$/.test(n);
function startRound(){
 S.f=S.f.map((f,i)=>({...mk(i,f.c),meter:S.mode==='training'?100:Math.max(f.meter,has(f,'ready')?50:0),sk:f.sk,lvl:f.lvl,tough:f.tough,alt:f.alt}));
 Object.assign(S,{clock:ROUND_SECS*60,phase:'intro',t:0,stop:0,shake:0,pr:[],sup:null});held=[{},{}];cam=(STAGE-W)/2;resetArt();
}
function startMatch(){S.wins=[0,0];S.round=1;S.f.forEach(f=>f.meter=0);startRound();beep('start')}
const set=(f,st,t=0)=>{f.st=st;f.t=t};
function press(i,b){const f=S.f[i],o=b==='p'?'k':'p';f.pt[b]=tick;f.buf=b==='t'||tick-f.pt[o]<=4?'t':b;f.bt=9}

/* Directions as on a number pad, always as if facing right: 6 forward, 4 back, 2 down */
function track(f,k){
 const x=((k.r?1:0)-(k.l?1:0))*f.face,y=(k.d?1:0)-(k.u?1:0),d=5+x-y*3,h=f.hist;
 if(!h.length||h[h.length-1][0]!==d){h.push([d,tick]);if(h.length>12)h.shift()}
}
const down=d=>d<=3;
function motion(f){
 const h=f.hist,n=h.length,starts=[];
 for(let i=0;i<n;i++)if(down(h[i][0])&&!(i&&down(h[i-1][0])))starts.push(h[i][1]);
 const s=starts.slice(-2);
 if(s.length===2&&tick-s[0]<=26&&tick-s[1]<=14)return 'dd';
 for(let i=n-1;i>=0&&tick-h[i][1]<=14;i--)if(h[i][0]===6||h[i][0]===4)for(let j=i-1;j>=0&&h[i][1]-h[j][1]<=22;j--)if(h[j][0]===2)return h[i][0]===6?'qf':'qb';
 return '';
}
function tapped(f,d){const h=f.hist,n=h.length;return n>=4&&h[n-1][0]===d&&h[n-2][0]===5&&h[n-3][0]===d&&h[n-1][1]===tick&&tick-h[n-3][1]<=14}
function resolve(f,k){
 const b=f.buf;
 if(b==='t')return f.y<0?'akick':'throw';
 if(b!=='p'&&b!=='k')return f.y<0&&!MOVES[b]?.air?null:b;     // the computer asks for moves by name
 if(f.y<0)return b==='p'?'apunch':'akick';
 const m=motion(f);
 if(b==='p'&&m==='dd')return 's3';
 if(b==='p'&&m==='qf')return 's1';
 if(b==='k'&&m==='qb')return 's2';
 if(b==='k'&&m==='dd'&&f.meter>=100)return 'su';
 const x=((k.r?1:0)-(k.l?1:0))*f.face;
 if(b==='p')return k.d?(x>0?'upper':'cjab'):x>0?'hook':x<0?'hammer':'jab';
 return k.d?(x>0?'slide':x<0?'sweep':'low'):x>0?'side':x<0?'round':'kick';
}
function attack(f,n){
 if(n==='su'&&f.meter<100)n='s1';
 const m=mv(f,n);f.buf=null;
 f.jabs=n==='jab'||n==='cjab'?f.jabs+1:f.jabs;
 Object.assign(f,{mv:n,hit:false,con:false,n:0,arm:false,seq:f.seq+1});if(special(n))f.hist=[];
 if(m.inv)f.inv=Math.max(f.inv,m.inv);
 set(f,f.y<0?'airatk':'atk');
 if(n==='su'){f.meter=0;S.sup={i:S.f.indexOf(f),t:42,label:m.label};beep('super')}
 else{if(special(n))f.meter=Math.min(100,f.meter+4);beep(special(n)?'special':m.dmg>=9?'whoosh':'swing')}
}
function chain(f,k){
 const m=mv(f);if(!f.con||!f.buf||f.t>m.su+m.act+10)return false;
 const n=resolve(f,k);if(!n||n==='throw')return false;
 const cur=f.mv,to=mv(f,n);
 if(special(cur)?(n==='su'&&f.meter>=100&&cur!=='su'):special(n)?(n!=='su'||f.meter>=100)&&(m.rank>0):f.y>=0&&(to.rank>(m.rank||9)||(m.rank===1&&to.rank===1&&f.jabs<3))){
  attack(f,n);
  // step with the opponent, so knockback doesn't break a chain
  const o=S.f[1-S.f.indexOf(f)],gap=Math.abs(o.x-f.x)-32;if(gap>0&&f.y>=0&&Math.sign(o.x-f.x)===f.face)f.push=f.face*Math.min(6.5,gap*.14+Math.abs(o.push));
  return true}
 return false;
}
function control(f,o,k){
 const dir=(k.r?1:0)-(k.l?1:0),me=F(f),i=S.f.indexOf(f);
 if(f.bt>0&&--f.bt===0)f.buf=null;
 if(f.inv)f.inv--;if(f.iron>0)f.iron--;
 f.t++;
 if(FREE.has(f.st)){
  f.cn=f.cd=f.jug=0;f.wb=f.gb=false;f.jabs=0;
  if(o.x!==f.x&&o.st!=='held')f.face=o.x>f.x?1:-1;
  f.vx=0;
  if(f.buf){const n=resolve(f,k);if(n){attack(f,n);return}}
  if(k.u){set(f,'prejump');f.jx=dir;return}
  if(tapped(f,6)){set(f,'dash');dust(f.x-f.face*12,4);return}
  if(tapped(f,4)){set(f,'back');f.inv=12;dust(f.x,4);return}
  if(k.d){if(f.st!=='crouch')set(f,'crouch');return}
  if(dir){f.vx=dir*(dir===f.face?me.walk:me.back);f.walk+=f.vx*f.face;if(f.st!=='walk')set(f,'walk')}
  else if(f.st!=='idle')set(f,'idle');
  return;
 }
 switch(f.st){
 case 'dash':f.vx=f.face*(f.t<10?5:2);if(f.buf&&f.t>3){const n=resolve(f,k);if(n){attack(f,n);f.push=f.face*2.2;break}}if(f.t>=14)set(f,'idle');break;
 case 'back':f.vx=-f.face*(f.t<9?5:1.2);if(f.t>=18)set(f,'idle');break;
 case 'prejump':f.vx=0;if(f.t>=4){f.vy=-me.jump;f.vx=(f.jx||0)*JUMPX*(me.walk/1.75);f.y=-.01;set(f,'air');dust(f.x,5);beep('jump')}break;
 case 'air':if(f.buf){const n=resolve(f,k);if(n)attack(f,n)}break;
 case 'atk':{
  const m=mv(f);
  if(f.buf==='t'&&f.t<=5&&!f.con&&m.rank){attack(f,'throw');break}
  if(chain(f,k))break;
  f.vx=0;
  if(m.step&&f.t<=m.su+2)f.vx=f.face*m.step;
  if(m.rush&&f.t>m.su&&f.t<=m.su+m.act){f.vx=f.face*m.rush*(f.con&&!m.multi?.35:1);if(f.t%4===0)dust(f.x-f.face*10,2)}
  if(m.hop&&f.t===(m.hopAt??Math.max(1,m.su-8))){f.vx=f.face*m.hop[0];f.vy=m.hop[1];f.y=-.01;f.st='airatk';dust(f.x,6)}
  if(m.proj){const v=m.proj.volley||[1,1],q=f.t-m.su-1;if(q>=0&&q%v[1]===0&&q/v[1]<v[0])shoot(f,i,m,q/v[1]===v[0]-1,q/v[1])}
  if(m.burst&&f.t===m.su+1)burst(f);
  if(f.t>=m.su+m.act+m.rec)set(f,m.low&&k.d?'crouch':'idle');
  break}
 case 'land':f.vx=0;if(f.t>=(f.lrec||5))set(f,'idle');break;
 case 'hit':case 'block':f.vx=0;if(f.t>=f.stun)set(f,f.low?'crouch':'idle');break;
 case 'down':f.vx*=.88;if(Math.abs(f.vx)>1&&f.t%3===0)dust(f.x,1);if(f.hp>0&&f.t>=(has(f,'rise')?16:30)){set(f,'getup');f.inv=28}break;
 case 'getup':f.vx=0;if(f.t>=(has(f,'rise')?16:25)){set(f,'idle');f.inv=Math.max(f.inv,4)}break;
 case 'throwing':{
  const m=mv(f),T=f.mv==='su'?34:22,q=Math.min(1,f.t/T),s=F(f).size;f.vx=0;
  if(f.t<=T){const a=f.tossBack?q*Math.PI:Math.sin(q*2.6)*1.7;o.x=f.x+f.face*Math.cos(a)*26*s;o.y=-Math.sin(Math.min(a,Math.PI*.55))*(f.mv==='throw'?46:62)*s;o.x=Math.round(o.x*1000)/1000;o.y=Math.round(o.y*1000)/1000;o.vx=o.vy=o.push=0;wall(o)}
  if(f.t===T){
   const d=f.tossBack?-f.face:f.face;o.face=-d;damage(f,o,m.dmg,m);o.prone=false;o.vx=d*m.toss[0]/F(o).mass;o.vy=m.toss[1]*.5;o.y=Math.min(o.y,-20);o.slam=true;o.wb=false;set(o,'fall');S.stop=8;S.shake=8;
   o.jug=MAX_JUGGLE;jolt(1-i,d*5,-2,o.x,o.y-40);spark(o.x,o.y-30,0,12);beep('heavy');
  }
  if(f.t>=T+20)set(f,'idle');break}
 }
}
function move(f){
 if(f.st==='held')return;
 f.x+=f.vx+f.push;f.push*=.86;if(Math.abs(f.push)<.1)f.push=0;
 if(f.y<0||f.vy<0){
  f.y+=f.vy;f.vy+=f.st==='fall'?GRAV*(1+f.jug*.05):GRAV;
  if(f.y>=0){
   const v=f.vy;f.y=0;f.vy=0;
   if(f.st==='fall'){
    if(!f.gb&&(f.slam||v>6.2)){f.gb=true;f.slam=false;f.y=-.01;f.vy=-Math.min(2.6,v*.3);f.vx*=.6;S.shake=Math.max(S.shake,7);dust(f.x,14);beep('slam')}
    else{set(f,'down');dust(f.x,8);S.shake=Math.max(S.shake,3);beep('thud')}
   }else if(f.st==='airatk'){f.vx=0;f.lrec=mv(f).lrec||5;set(f,'land');dust(f.x,3)}
   else{f.vx=0;f.lrec=3;set(f,'land');dust(f.x,3)}
  }
 }
}
function wall(f){
 const x=Math.max(18,Math.min(STAGE-18,f.x));
 if(x!==f.x&&f.st==='fall'&&Math.abs(f.vx)>2.4&&!f.wb&&f.y<0){f.wb=true;f.vx*=-.25;f.vy=Math.min(f.vy,-1.6);S.shake=9;S.stop=Math.max(S.stop,5);dust(x,10,f.y-30);beep('slam')}
 f.x=x;
}
const lowNow=f=>f.st==='crouch'||(f.st==='atk'&&mv(f).low)||((f.st==='hit'||f.st==='block')&&f.low);
function hurt(f){
 if(f.inv>0||f.st==='down'||f.st==='getup'||f.st==='held'||f.st==='throwing')return null;
 const s=F(f).size;
 if(f.st==='fall')return f.jug>=MAX_JUGGLE?null:[f.x-20,f.x+20,f.y-62*s,f.y-4];
 return f.y<0?[f.x-13*s,f.x+13*s,f.y-80*s,f.y-14]:[f.x-13*s,f.x+13*s,f.y-(lowNow(f)?55:83)*s,f.y];
}
// A high move misses anyone ducking, and a low one misses anyone who jumped. Someone knocked into the air can still be hit.
const clear=(m,b)=>!!(m.over&&b.y>=0&&lowNow(b)||m.under&&b.y<0&&b.st!=='fall');
const cross=(a,b)=>a&&b&&a[1]>=b[0]&&a[0]<=b[1]&&a[3]>=b[2]&&a[2]<=b[3];
function touching(a,b){
 if((a.st!=='atk'&&a.st!=='airatk')||a.hit)return null;
 const m=mv(a),s=F(a).size;
 if(a.t<=m.su||a.t>m.su+m.act)return null;
 if(m.grab)return !b.inv&&b.y>=0&&(FREE.has(b.st)||['atk','land','dash','back'].includes(b.st))&&Math.abs(a.x-b.x)<=m.grab?{m,grab:1}:null;
 if(!m.box||clear(m,b))return null;
 const h=hurt(b);if(!h)return null;
 const p=a.x+a.face*m.box[0]*s,q=a.x+a.face*(m.box[1]*s+(has(a,'reach')&&!m.label?7:0)),r=[Math.min(p,q),Math.max(p,q),a.y+m.box[2]*s,a.y+m.box[3]*s];
 if(!cross(r,h))return null;
 return {m,x:(Math.max(r[0],h[0])+Math.min(r[1],h[1]))/2,y:(Math.max(r[2],h[2])+Math.min(r[3],h[3]))/2};
}
const gain=(f,n)=>{f.meter=Math.min(100,f.meter+n*(has(f,'focus')?1.3:1))};
function damage(a,b,d,m){
 b.cn++;if(has(b,'skin'))d*=.9;if(b.tough)d/=b.tough;
 if(m)d*=m===F(a).sp.su?(has(a,'over')?1.3:1):m.label?(has(a,'train')?1.12:1):has(a,'heavy')?1.1:1;
 const n=Math.max(1,Math.round(d*F(a).pow*Math.max(.3,1-(has(a,'combo')?.07:.11)*(b.cn-1))));
 b.hp=Math.max(0,b.hp-n);b.cd+=n;b.flash=5;
 if(m?.label&&has(a,'drain'))a.hp=Math.min(HP,a.hp+Math.ceil(n*.25));
 if(b.hp>0&&b.hp<25&&has(b,'wind')&&!b.winded){b.winded=true;b.hp=Math.min(HP,b.hp+18);b.note={s:'SECOND WIND',t:70}}
 gain(a,n*1.1);gain(b,n*.6);
 if(b.cn>1)a.show={n:b.cn,d:b.cd,t:80};
 return n;
}
function grab(a,b,k){
 a.hit=a.con=true;const back=a.face>0?k.l:k.r;a.tossBack=!!back&&a.mv==='throw';a.vx=0;
 set(a,'throwing');set(b,'held');b.vx=b.vy=b.push=0;b.buf=null;S.stop=5;beep('grab');
}
// last: this is the final hit of a multi-hit move, or its only hit
function strike(a,b,m,x,y,k,away,last,pr){
 const back=away>0?k.r&&!k.l:k.l&&!k.r,ready=FREE.has(b.st)||b.st==='block';
 const guard=ready&&back&&b.y>=0&&(m.level==='low'?k.d:m.level==='high'?!k.d:true);
 const e=last&&m.last?{...m,...m.last}:last&&m.proj?.last?{...m,...m.proj.last}:m,multi=!last,wasLow=lowNow(b);
 b.buf=null;if(!pr)a.con=true;
 const shove=(v)=>{if((away>0?b.x>STAGE-26:b.x<26)&&a.y>=0&&!pr)a.push=-away*v;else b.push=away*v/F(b).mass};
 if(guard){
  b.face=-away;b.low=!!k.d;b.stun=m.guard;set(b,'block');shove(multi?m.kb:Math.max(3,m.kb));S.stop=Math.max(S.stop,4);
  if(m.label&&!has(b,'guard'))b.hp=Math.max(1,b.hp-Math.max(1,Math.round(e.dmg*.15)));
  gain(b,2);gain(a,2);jolt(S.f.indexOf(b),away*1.6,0,x,y);spark(x,y,1);beep('block');return;
 }
 const bm=b.st==='atk'&&mv(b);
 if(bm&&bm.armor&&!b.arm&&b.t<=bm.su+bm.act&&!(m===F(a).sp.su)){b.arm=true;b.hp=Math.max(1,b.hp-Math.round(e.dmg*.5));b.flash=6;S.stop=7;spark(x,y,1);beep('block');return}
 if(has(b,'iron')&&!(b.iron>0)&&b.y>=0&&b.cn===0&&m!==F(a).sp.su){b.iron=480;b.hp=Math.max(1,b.hp-Math.round(e.dmg*.4));b.flash=6;S.stop=6;b.note={s:'IRON BODY',t:60};spark(x,y,1);beep('block');return}
 const counter=(b.st==='atk'||b.st==='airatk')&&b.t<=mv(b).su;
 const crit=has(a,'crit')&&last&&Math.random()<.125,d=e.dmg*(counter?(has(a,'counter')?1.55:1.2):1)*(crit?1.5:1);
 if(counter)a.note={s:'COUNTER',t:50};
 if(crit)a.note={s:'CRITICAL',t:60};
 damage(a,b,d,m);b.face=-away;
 const heavy=e.dmg>=9||b.hp<=0;
 S.stop=Math.max(S.stop,b.hp<=0?16:multi?3:Math.round(4+e.dmg*.55));b.shake=S.stop;
 if(heavy)S.shake=Math.max(S.shake,Math.round(e.dmg*.6));
 spark(x,y,0,e.dmg,away);beep(heavy?'heavy':'hit');
 const l=e.launch||(b.y<0?[1.5,-3.8]:b.hp<=0?[1.9,-3.4]:crit?[1.6,-3.2]:null),M=F(b).mass;
 jolt(S.f.indexOf(b),away*(1.5+e.dmg*.42),(e.launch?-e.dmg*.3:m.react==='duck'?3:-.6),x,y);
 if(l){
  const inAir=b.y<0;b.jug++;b.y=Math.min(b.y,-.01);b.vy=(inAir&&!e.slam?Math.max(-5.2,l[1]):l[1])/Math.sqrt(M)*(b.hp<=0?1.1:1);
  b.vx=away*l[0]/M*(b.hp<=0?1.15:1);b.slam=!!e.slam;if(!inAir)b.prone=!!e.slam||(m.react==='duck');if(e.slam&&inAir)b.vy=5;b.push=0;set(b,'fall');
  if((away>0?b.x>STAGE-26:b.x<26)&&a.y>=0&&!pr)a.push=-away*2.4;
 }else{b.low=wasLow;b.react=m.react;b.stun=m.stun+(counter?5:0);set(b,'hit');shove(m.kb)}
}
function shoot(f,i,m,last,k){
 const p=m.proj,s=F(f).size,low=p.mix&&k%2; // mix: every second shot runs along the floor
 S.pr.push({o:i,mv:f.mv,kind:p.kind,x:f.x+f.face*30,y:(low?p.mix:p.y)*s,lv:p.mix?(low?{under:1}:{over:1}):m.over?{over:1}:m.under?{under:1}:{},vx:f.face*p.v,r:p.r,l:p.life,t:0,n:p.n||1,next:0,fin:!!last});beep(p.kind==='fire'?'fire':p.kind==='shock'?'slam':'wave');
}
function projectiles(ks){
 for(const p of S.pr){
  p.x+=p.vx;p.t++;p.l--;if(p.next>0)p.next--;
  if(p.x<-30||p.x>STAGE+30)p.l=0;
  for(const q of S.pr)if(q.o!==p.o&&q.l>0&&p.l>0&&Math.abs(p.x-q.x)<p.r+q.r&&Math.abs(p.y-q.y)<p.r+q.r+20){spark((p.x+q.x)/2,p.y,1);beep('block');if(--p.n<=0)p.l=0;if(--q.n<=0)q.l=0}
  const a=S.f[p.o],b=S.f[1-p.o],h=hurt(b);
  if(p.l>0&&p.next<=0&&S.phase==='fight'&&!clear(p.lv,b)&&cross([p.x-p.r,p.x+p.r,p.y-p.r,p.y+p.r],h)){
   const m=F(a).sp[p.mv],last=--p.n<=0&&(!m.proj.volley||p.fin),away=Math.sign(p.vx);
   strike(a,b,m,b.x-away*8,Math.max(h[2]+4,Math.min(p.y,h[3]-2)),ks[1-p.o],away,last,true);p.next=m.proj.gap||9;
   if(p.n<=0)p.l=0;else b.x+=0;
  }
 }
 S.pr=S.pr.filter(p=>p.l>0);
}
function endRound(w,msg){
 S.phase='ko';S.t=0;S.msg=msg;S.winner=w;
 if(w<0){S.wins[0]++;S.wins[1]++}else S.wins[w]++;
 beep(msg==='K.O.'?'ko':'bell');
}
function step(){
 tick++;S.t++;effects();
 if(S.shake)S.shake--;
 const [a,b]=S.f,live=S.phase==='fight',training=S.mode==='training';
 for(const f of S.f){
  if(f.flash)f.flash--;if(f.shake)f.shake--;
  if(f.show&&--f.show.t<=0)f.show=null;if(f.note&&--f.note.t<=0)f.note=null;
  if(f.lag>f.hp&&f.cn===0)f.lag=Math.max(f.hp,f.lag-1);if(f.lag<f.hp)f.lag=f.hp;
 }
 if(S.phase==='intro'&&S.t===80)beep('bell');
 if(S.phase==='intro'&&S.t>=115){S.phase='fight';S.t=0;a.buf=b.buf=null}
 if(S.sup){if(--S.sup.t<=0)S.sup=null;else{S.f.forEach((f,i)=>{if(i===S.sup.i)animate(f,i)});return}}
 const ks=live?[S.cpu[0]?think(0):held[0],S.cpu[1]?think(1):held[1]]:[{},{}];
 track(a,ks[0]);track(b,ks[1]);
 if(S.stop>0){S.stop--;return}
 if(S.phase==='ko'&&S.msg==='K.O.'&&S.t<80&&S.t%3)return;
 if(!live)a.buf=b.buf=null;
 if(S.phase==='ko'&&S.t>120)S.f.forEach((f,i)=>{if(S.winner===i&&FREE.has(f.st))set(f,'win')});
 const px=[a.x,b.x];
 // whoever is throwing goes second, so the held fighter follows this frame's hands
 const od=a.st==='throwing'?[1,0]:[0,1];for(const i of od)control(S.f[i],S.f[1-i],ks[i]);
 move(a);move(b);wall(a);wall(b);
 if(Math.abs(a.x-b.x)>W-56){a.x=px[0];b.x=px[1];if(Math.abs(a.x-b.x)>W-56){const m=(a.x+b.x)/2,s=Math.sign(a.x-b.x);a.x=m+s*(W-56)/2;b.x=m-s*(W-56)/2}}
 const solid=f=>!AIRBORNE.has(f.st)&&f.st!=='throwing';
 if(solid(a)&&solid(b)&&Math.abs(a.y-b.y)<50){const d=b.x-a.x,g=26-Math.abs(d);if(g>0){const s=d?Math.sign(d):a.x>STAGE/2?-1:1;a.x-=s*g/2;b.x+=s*g/2;wall(a);wall(b);const r=26-Math.abs(b.x-a.x);if(r>0){if(a.x<=18||a.x>=STAGE-18)b.x+=s*r;else a.x-=s*r}}}
 if(live){
  const hs=[touching(a,b),touching(b,a)];            // both checked first, so trades are fair
  if(hs[0]?.grab&&hs[1]?.grab){a.hit=b.hit=true;a.push=-a.face*4;b.push=-b.face*4;set(a,'block');set(b,'block');a.stun=b.stun=12;a.low=b.low=false;spark((a.x+b.x)/2,-55,1);beep('block')}
  else S.f.forEach((f,i)=>{
   const h=hs[i],o=S.f[1-i];if(!h)return;
   if(h.grab){if(!hs[1-i])grab(f,o,ks[i]);return}
   const m=h.m;f.n++;const last=!m.multi||f.n>=m.multi[0];f.hit=true;f.next=f.t+(m.multi?.[1]||0);
   strike(f,o,m,h.x,h.y,ks[1-i],o.x===f.x?f.face:Math.sign(o.x-f.x),last);
  });
  for(const f of S.f)if((f.st==='atk'||f.st==='airatk')&&f.hit){const m=mv(f);if(m.multi&&f.n<m.multi[0]&&f.t>=f.next)f.hit=false}
  projectiles(ks);
  if(training){S.clock=ROUND_SECS*60;for(const f of S.f){if(FREE.has(f.st)&&f.hp<HP)f.hp=f.lag=HP;if(f.hp<=0&&f.st==='down')f.hp=1;if(FREE.has(f.st))f.meter=100}}
  else{
   S.clock--;
   if(a.hp<=0||b.hp<=0)endRound(a.hp<=0&&b.hp<=0?-1:a.hp>0?0:1,'K.O.');
   else if(S.clock<=0)endRound(a.hp===b.hp?-1:a.hp>b.hp?0:1,'TIME UP');
  }
 }else S.pr=[];
 if(S.phase==='ko'&&S.t>=250){
  if(Math.max(...S.wins)>=WINS){S.phase='over';S.t=0;matchOver()}
  else{S.round++;startRound()}
 }
 S.f.forEach(animate);
 const want=Math.max(0,Math.min(STAGE-W,(a.x+b.x)/2-W/2));cam+=(want-cam)*.2;
}
