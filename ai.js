// The computer opponent. It uses the same moves as a player; only its reactions and choices change by level.
const pick=a=>a[Math.floor(Math.random()*a.length)];
function think(i){
 const f=S.f[i],o=S.f[1-i],R=Math.random,k={},L=f.lvl||LEVELS[S.lv],a=f.ai??={next:20,seq:-1,plan:'',blk:false,ok:true,con:-1};
 const d=Math.abs(o.x-f.x),fwd=o.x>f.x?'r':'l',back=fwd==='r'?'l':'r';
 if(S.mode==='training'){
  if(S.dummy===1){k[back]=1;const m=(o.st==='atk'||o.st==='airatk')&&mv(o),low=m&&m.level==='low'||S.pr.some(p=>p.o!==i&&F(o).sp[p.mv].level==='low');if(low)k.d=1;if(!m&&!S.pr.length&&f.st!=='block')return {};return k}
  if(S.dummy===0)return k;
  if(S.dummy===3){ // shows its four specials in turn, so the player can practise getting away
   if(!FREE.has(f.st)||o.st==='down'||o.st==='getup'||S.pr.length)return k;
   const n=['s1','s2','s3','su'][(a.turn||0)%4],m=F(f).sp[n],near=m.grab?m.grab-8:m.proj?190:m.hop?64:m.rush?96:44;
   if(d>near){a.next=Math.max(a.next,40);return {[fwd]:1}}
   if(--a.next<=0){a.next=95;a.turn=(a.turn||0)+1;f.buf=n;f.bt=6}
   return k}
 }
 // defend
 const m=(o.st==='atk'||o.st==='airatk')&&mv(o),pr=S.pr.find(p=>p.o!==i&&Math.sign(p.vx)===Math.sign(f.x-p.x)&&Math.abs(p.x-f.x)<85);
 const threat=pr||(m&&!m.grab&&m.box&&o.t<=m.su+m.act&&d<(m.rush?120:88)&&!o.con)||(f.st==='block'&&m&&m.multi);
 if(threat){
  const id=pr?'p'+pr.t+pr.x|0:o.seq;
  if(pr?a.pr!==1:a.seq!==id){a.seq=id;a.pr=pr?1:0;a.blk=R()<L.block;a.ok=R()<L.read;a.jump=pr?(pr.lv.under?R()<.7:!pr.lv.over&&R()<.35):!!m.under&&R()<.5;a.duck=!!(pr?pr.lv:m).over&&R()<.6}
  if(a.blk&&(FREE.has(f.st)||f.st==='block')&&(pr||o.t>=Math.min(3,m.su))){
   if(a.ok&&a.duck&&FREE.has(f.st)){k.d=1;a.next=Math.min(a.next,5);return k}
   if(a.ok&&a.jump&&FREE.has(f.st)&&(!pr||Math.abs(pr.x-f.x)<62+pr.r)){k.u=1;k[fwd]=1;return k}
   const lv=pr?F(o).sp[pr.mv].level:m.level,low=a.ok?lv==='low'||(lv==='mid'&&R()<.02):lv!=='low';
   k[back]=1;if(low)k.d=1;a.next=Math.min(a.next,6);return k;
  }
 }else a.pr=0;
 const ask=n=>{f.buf=n;f.bt=6};
 // follow up a hit
 if(f.st==='atk'&&f.con&&a.con!==f.seq){
  a.con=f.seq;const r=mv(f).rank;
  if(r&&R()<L.combo){const sp=F(f).sp,up=o.y<0;ask(f.meter>=100&&r>=2&&!sp.su.grab&&R()<.6?'su':r===1?pick(['kick','hook','low']):r===2?pick(['hook','upper','side','sweep']):r===3?pick(['s1','upper','side']):up?'s3':'s1');if(f.buf==='s1'&&sp.s1.grab)f.buf='s3'}
 }
 if(f.st==='air'&&f.vy>.5&&d<62&&o.y>-30&&R()<.25)ask(pick(['akick','akick','apunch']));
 if(!FREE.has(f.st)){return a.plan==='in'?{[fwd]:1}:k}
 // punish and anti-air
 if(o.y<-24&&o.st!=='fall'&&d<62&&a.aa!==o.seq+o.st){a.aa=o.seq+o.st;if(R()<L.air){ask(pick(['s3','upper','upper']));if(f.c==='tusk')f.buf='upper';return k}}
 if(o.st==='fall'&&o.jug<MAX_JUGGLE&&d<58&&o.y>-70&&o.vy>0&&a.jg!==o.jug){a.jg=o.jug;if(R()<L.combo){ask(pick(['jab','hook','kick']));return k}}
 if(--a.next<=0){
  a.next=L.think*(.6+R()*.9);
  const sp=F(f).sp,shot=['s1','s2'].find(n=>sp[n].proj&&(sp[n].proj.life>40||d<120)),r=R();
  if(o.st==='down'||o.st==='getup')a.plan=d>60?'in':r<.5?'low':'out';
  else if(R()<L.idle)a.plan='';
  else if(f.meter>=100&&(sp.su.grab?d<sp.su.grab:sp.su.proj?d>60:d<70)&&!(sp.su.over&&lowNow(o))&&r<.3+L.block*.5){a.plan='';ask('su')}
  else if(d>150)a.plan=shot&&R()<L.special*1.8?'shot':r<.7?'in':r<.88?'dash':'jump';
  else if(d>66){
   a.plan=R()<L.special?pick(['s1','s2']):r<.45?'in':r<.6?'jump':r<.72&&d<84?'side':r<.8&&d<110?'slide':r<.88?'dash':'out';
   if(shot&&a.plan==='s1'&&!sp.s1.proj&&d>110)a.plan='in';
  }else a.plan=o.st==='block'&&r<.35?'throw':d<sp.s1.grab&&r<.3?'s1':R()<L.special*.5?pick(['s1','s2','s3']):pick(['jab','jab','jab','kick','low','cjab','hook','sweep','round','hammer','throw','upper','out']);
  // someone who only ducks gets swept, grabbed or hammered
  if(lowNow(o)&&f.st!=='block'&&a.plan&&d<84&&(mv(f,a.plan)||{}).over&&R()<.4+L.read*.6)a.plan=d<36&&r<.3?'throw':d>48?pick(['slide','sweep','side']):pick(['hammer','hammer','sweep','upper','kick','low']);
  if(a.plan==='shot'){ask(shot);a.plan=''}
  else if(a.plan==='dash'){set(f,'dash');a.plan=''}
  else if(sp[a.plan]||MOVES[a.plan]){ask(a.plan);a.plan=''}
 }
 if(a.plan==='in'){if(d>44)k[fwd]=1}
 if(a.plan==='out')k[back]=1;
 if(a.plan==='jump'){k.u=1;k[fwd]=1;a.plan='in'}
 return k;
}
