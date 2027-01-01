// Fighters, their body physics, and hit effects. Bodies are springs: poses pull the joints, hits push them.
// A pose is joint positions from the feet, facing right: hip, chest, head, front hand, back hand, front foot, back foot.
const POSES={
 idle:[-1,-43,2,-65,7,-80,21,-66,13,-58,13,0,-14,0], crouch:[-5,-23,0,-42,6,-56,19,-47,11,-39,14,0,-14,0],
 dash:[2,-38,13,-57,21,-70,24,-52,-2,-46,18,-3,-18,-5], back:[-4,-42,-8,-64,-6,-79,10,-62,4,-54,16,-4,-14,0],
 prejump:[-2,-30,1,-52,6,-66,12,-42,-8,-44,12,0,-12,0], air:[0,-46,3,-67,8,-81,18,-64,-6,-58,10,-20,-8,-16],
 block:[-5,-41,-4,-63,-2,-78,11,-79,9,-66,11,0,-17,0], cblock:[-7,-21,-5,-40,-3,-54,10,-56,9,-43,13,0,-16,0],
 high:[3,-41,-6,-61,-13,-73,8,-54,-14,-50,14,0,-12,0], mid:[-9,-38,3,-55,13,-64,18,-42,14,-36,12,0,-14,0], duck:[-5,-34,4,-52,14,-58,12,-34,-4,-36,14,0,-15,0],
 lowhit:[-4,-36,2,-57,8,-71,16,-44,-8,-48,6,-6,-16,0], chit:[-3,-21,-8,-39,-12,-51,8,-34,-16,-32,14,0,-14,0],
 fall:[0,-34,-16,-42,-28,-48,-14,-58,-34,-30,20,-42,24,-28], down:[0,-8,-22,-8,-36,-8,-14,-3,-34,-3,24,-4,20,-3],
 sit:[0,-10,-9,-31,-5,-46,13,-25,-21,-4,25,0,15,0], kneel:[-3,-20,3,-41,11,-54,15,-21,-8,-15,14,0,-17,0], pushup:[-6,-16,14,-27,26,-36,22,-2,15,-2,-30,0,-23,0],
 getup:[-6,-23,2,-39,9,-50,16,-26,-10,-20,12,0,-16,0], held:[0,-40,-4,-61,-8,-75,6,-62,-10,-60,8,-10,-6,-8],
 jab0:[-3,-41,-2,-63,4,-78,4,-64,14,-60,13,0,-16,0], jab1:[4,-41,10,-63,13,-78,43,-66,4,-56,17,0,-16,0],
 hook0:[-6,-40,-8,-61,-3,-76,-12,-66,14,-60,14,0,-18,0], hook1:[7,-39,15,-60,18,-75,45,-62,-2,-60,20,0,-18,0],
 hammer0:[-3,-44,-6,-66,-2,-81,-4,-101,4,-98,14,-6,-12,0], hammer1:[5,-34,16,-52,22,-65,40,-34,34,-32,20,0,-16,0],
 cjab0:[-5,-23,-3,-42,3,-56,5,-43,10,-39,14,0,-14,0], cjab1:[-2,-23,6,-42,10,-55,40,-43,2,-37,15,0,-14,0],
 upper0:[-3,-24,3,-42,8,-56,6,-22,8,-44,14,0,-14,0], upper1:[3,-46,7,-68,5,-83,20,-105,-6,-52,14,0,-12,0],
 kick0:[-2,-43,-3,-65,2,-80,12,-68,2,-60,14,-32,-9,0], kick1:[0,-45,-10,-63,-9,-78,3,-62,-20,-54,46,-54,-6,0],
 side0:[-2,-43,-7,-63,-4,-78,8,-68,-2,-62,12,-46,-8,0], side1:[8,-44,-10,-55,-18,-67,2,-60,-26,-50,55,-58,-4,0],
 round0:[0,-44,4,-65,6,-80,12,-58,-10,-60,-18,-20,8,0], round1:[2,-46,-10,-62,-14,-76,-2,-52,-26,-66,44,-80,-2,0],
 low0:[-4,-26,-4,-46,1,-60,12,-48,4,-42,10,-12,-12,0], low1:[-4,-26,-7,-46,-4,-60,8,-48,-4,-42,38,-5,-12,0],
 sweep0:[-6,-20,-6,-39,-1,-53,8,-40,-8,-30,-10,-6,-2,0], sweep1:[-5,-18,-15,-34,-14,-48,0,-38,-24,-8,43,-4,-10,0],
 slide0:[-4,-24,2,-42,8,-55,14,-36,-6,-34,14,-2,-14,0], slide1:[-6,-9,-22,-20,-30,-32,-10,-28,-32,-5,34,-4,10,-4],
 apunch0:[0,-46,2,-67,8,-80,2,-76,14,-62,8,-22,-8,-18], apunch1:[0,-46,8,-64,14,-76,30,-40,-4,-60,2,-20,-12,-18],
 akick0:[0,-46,0,-67,5,-81,14,-64,-6,-60,12,-28,-8,-22], akick1:[0,-46,-5,-66,0,-80,10,-66,-18,-60,37,-20,-4,-24],
 grab0:[2,-40,8,-61,13,-75,24,-70,20,-50,18,0,-16,0], grab1:[6,-39,15,-59,20,-73,38,-62,36,-50,20,0,-16,0],
 lift:[-2,-41,-2,-63,2,-78,12,-92,2,-94,16,0,-16,0], toss:[6,-36,16,-54,23,-66,40,-50,36,-42,20,0,-14,0],
 rush0:[-8,-36,-8,-56,-2,-70,-18,-56,12,-60,14,0,-20,0], rush1:[8,-37,20,-56,25,-70,50,-60,4,-56,24,-3,-20,-3],
 cast0:[-4,-40,-6,-61,-1,-76,-14,-50,-16,-44,14,0,-16,0], cast1:[5,-38,12,-58,16,-73,42,-58,40,-50,20,0,-16,0],
 stomp0:[-2,-45,-2,-67,3,-82,16,-84,-12,-84,14,-34,-8,0], stomp1:[2,-34,4,-54,10,-67,18,-40,-10,-40,18,0,-14,0],
 axe0:[0,-46,-4,-67,0,-81,12,-72,-14,-66,18,-66,-8,-22], axe1:[0,-46,-2,-66,4,-80,8,-70,-16,-62,32,-26,-12,-30],
 rise0:[-3,-24,3,-42,8,-56,6,-22,8,-44,14,0,-14,0], rise1:[2,-48,7,-70,6,-85,18,-108,-6,-54,8,-28,-4,-14],
 flip0:[-3,-26,-2,-45,4,-59,12,-40,-6,-40,14,0,-14,0], flip1:[0,-46,-12,-58,-20,-70,-6,-48,-26,-44,24,-88,4,-18],
 spin0:[-2,-42,0,-64,4,-79,-14,-62,16,-62,10,-14,-6,0], spin1:[0,-46,-10,-64,-13,-78,6,-68,-24,-62,43,-70,-3,0],
 bull0:[-8,-34,-4,-52,4,-62,-10,-40,10,-44,14,0,-22,0], bull1:[4,-34,22,-48,35,-52,14,-34,24,-34,24,-3,-20,-3],
 burst0:[-3,-30,0,-50,6,-64,8,-40,-4,-40,13,0,-14,0], burst1:[0,-45,0,-67,2,-83,20,-98,-18,-98,12,0,-12,0],
 win:[0,-45,0,-68,2,-83,13,-104,-16,-49,10,0,-10,0]
};
// Which pose pair each special uses, and each fighter's own stance and victory pose
const ACT={flint:{s1:'rush',s2:'axe',s3:'bull',su:'rush'},wren:{s1:'cast',s2:'spin',s3:'flip',su:'cast'},sable:{s1:'rush',s2:'slide',s3:'flip',su:'rush'},oda:{s1:'cast',s2:'stomp',s3:'burst',su:'cast'},vex:{s1:'cast',s2:'spin',s3:'flip',su:'cast'},warden:{s1:'bull',s2:'stomp',s3:'burst',su:'cast'},
 brick:{s1:'rush',s2:'axe',s3:'rise',su:'rush'},mako:{s1:'cast',s2:'spin',s3:'flip',su:'cast'},ember:{s1:'cast',s2:'axe',s3:'burst',su:'cast'},tusk:{s1:'grab',s2:'stomp',s3:'bull',su:'grab'}};
const STANCE={flint:[0,-41,5,-62,12,-76,24,-70,15,-66,15,0,-14,0],wren:[-2,-45,-1,-67,4,-82,18,-74,-14,-66,9,0,-9,0],sable:[-3,-36,5,-56,13,-69,24,-50,-4,-40,18,0,-18,0],oda:[-1,-44,0,-66,4,-81,22,-62,8,-46,11,0,-13,0],vex:[-2,-45,-2,-67,2,-82,16,-50,-12,-46,10,0,-12,0],warden:[-1,-43,1,-65,7,-79,22,-56,-10,-46,18,0,-18,0],
 brick:POSES.idle,mako:[-4,-39,-3,-61,3,-75,24,-62,-10,-50,17,0,-18,0],ember:[0,-45,3,-67,8,-82,16,-56,-6,-60,9,0,-11,0],tusk:[-1,-42,2,-64,9,-77,24,-50,14,-44,18,0,-17,0]};
const CHEER={flint:[0,-44,0,-67,2,-82,16,-100,-14,-98,12,0,-12,0],wren:[0,-46,0,-68,3,-83,18,-98,-16,-60,5,0,-7,0],sable:[-3,-44,-4,-66,0,-81,10,-60,7,-66,8,0,-12,0],oda:[0,-45,0,-67,5,-81,13,-60,12,-58,8,0,-9,0],vex:[-3,-45,-6,-67,-4,-82,10,-78,-16,-48,10,0,-12,0],warden:[0,-44,0,-67,3,-82,16,-50,-16,-50,18,0,-18,0],
 brick:POSES.win,mako:[-2,-44,-2,-66,2,-81,14,-60,12,-56,12,0,-12,0],ember:[0,-46,1,-68,5,-83,20,-102,-15,-102,6,0,-8,0],tusk:[-3,-44,-6,-66,-6,-81,16,-46,-20,-46,17,0,-17,0]};
const body=[null,null];
const fresh=()=>({p:null,v:new Array(14).fill(0),x:0,y:0,face:1,rag:false});
let fx=[],trails=[[],[]];
function resetArt(){body[0]=fresh();body[1]=fresh();fx=[];trails=[[],[]]}
const mixPose=(a,b,q)=>a.map((v,j)=>v+(b[j]-v)*q),ease=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)};
// Returns the pose to move toward, how fast (k) and how damped (d). d near 1-2*sqrt(k) settles without wobbling.
function poseFor(f,i){
 let n=f.st,k=.13,d=.34;const m=f.mv&&mv(f),name=f.mv&&(special(f.mv)?ACT[f.c][f.mv]:f.mv==='throw'?'grab':f.mv),s=F(f).size;
 const stance=STANCE[f.c];let t;
 if(n==='walk')n='idle';if(n==='land'){n='prejump';k=.3;d=.2}
 if(n==='hit'){ // snap back on impact, then gather balance again
  const r=f.low?'chit':f.react==='low'?'lowhit':f.react,q=ease((f.t-f.stun*.3)/(f.stun*.7));t=mixPose(POSES[r],f.low?POSES.crouch:stance,q*.85);k=f.t<5?.42:.16;d=f.t<5?.2:.3}
 else if(n==='getup'){const q=f.t/(has(f,'rise')?16:25);n=q<.34?(f.prone?'pushup':'sit'):q<.72?'kneel':'crouch';k=.2;d=.25}
 else if(n==='block'){n=f.low?'cblock':'block';k=.36;d=.2}
 else if(n==='throwing'){const T=f.mv==='su'?34:22;n=f.t<T-3?'lift':'toss';k=.3;d=.25}
 else if(n==='back'||n==='crouch'||n==='prejump'){k=.24;d=.25}
 else if(n==='dash'){k=.3;d=.25}
 let lead=null;
 if(f.st==='atk'||f.st==='airatk'){
  // hips and chest start the strike two frames before the fist or foot, so the blow travels up the body
  const at=q=>{const on=q>m.su-2&&q<=m.su+(m.proj?14:Math.min(m.act,40))+2;if(on||q<=m.su)return name+(on?1:0);return f.y<0?'air':m.low?'crouch':'idle'};
  n=at(f.t);lead=at(f.t+2);k=.46;d=.2;if(f.t>m.su+m.act+2&&!m.proj){k=.15;d=.32}
  if(m.multi&&n==='rush1'){n=f.t%8<4?'jab1':'hook1';lead=n;k=.6}
 }
 const get=q=>q==='idle'?stance:q==='win'?CHEER[f.c]:POSES[q]||POSES.idle;
 if(!t){t=[...get(n)];if(lead&&lead!==n){const u=get(lead);for(let j=0;j<4;j++)t[j]=u[j]}}
 const c=s<.95?8:s>1.05?15:11;
 if(n==='idle'){const b=Math.sin(tick/c+i*2)*(s<.95?1.6:1);t[1]+=b*.6;t[3]+=b;t[5]+=b;t[7]+=b*1.4;t[9]+=b*1.4}
 if(n==='win'){t[7]+=Math.sin(tick/8)*2;t[3]+=Math.sin(tick/8)*.7}
 if(f.st==='walk'){ // a foot on the floor moves back exactly as far as the body moves forward
  const L=15,g=u=>{u-=Math.floor(u);return u<.5?[L-L*4*u,0]:[-L+2*L*ease((u-.5)*2),-Math.sin((u-.5)*2*Math.PI)*6]},w=f.walk/s/(L*4),a=g(w),b=g(w+.5);
  t[10]=a[0]+2;t[11]=a[1];t[12]=b[0]-2;t[13]=b[1];const bob=Math.abs(Math.sin(w*Math.PI*2))*1.6;t[1]-=bob;t[3]-=bob;t[5]-=bob;t[6]-=a[0]*.15;t[8]+=a[0]*.15}
 if(f.st==='dash'){const w=f.t*.45;t[10]=6+Math.cos(w)*20;t[11]=-Math.max(0,-Math.sin(w))*8;t[12]=-6-Math.cos(w)*20;t[13]=-Math.max(0,Math.sin(w))*8}
 if(f.st==='atk'&&m.multi&&name==='rush'&&f.t%8<4){[t[7],t[9]]=[t[9],t[7]];[t[6],t[8]]=[t[8],t[6]]}
 // spinning moves turn the whole body
 if(f.st==='atk'&&((m.spin&&f.t<=m.su+1)||(m.spins&&f.t>m.su&&f.t<=m.su+m.act))){const q=m.spin?Math.cos(ease(f.t/m.su)*Math.PI*2):Math.cos(f.t*.6);for(let j=0;j<14;j+=2)t[j]*=q;k=.75;d=.15}
 return {t:t.map(v=>v*s),k,d};
}
// A blow moves the head and chest. Hips barely shift, because they carry the weight.
function jolt(i,vx,vy,x,y){
 const b=body[i],f=S.f[i];if(!b?.p||b.rag)return;
 if(b.face!==f.face)turn(b,f.face);
 const z=F(f).size;for(const [j,a]of[[0,.12],[2,.45],[4,.7],[6,.3],[8,.25]]){const w=Math.exp(-Math.abs(f.y+b.p[j+1]-y)/(24*z));b.v[j]+=Math.max(-7,Math.min(7,vx*f.face*a*(.25+w)));b.v[j+1]+=Math.max(-4,Math.min(4,vy*a*w))}
}
function turn(b,face){for(let j=0;j<14;j+=2){b.p[j]*=-1;b.v[j]*=-1}if(b.q){for(let j=0;j<12;j+=2){b.q[j]*=-1;b.qv[j]*=-1}b.th*=-1}b.face=face}
// Shapes the body holds while it is off its feet, measured from the hips as if standing: chest, head, hands, feet
const LIMB={
 fold:[5,-21,12,-34,23,-20,20,-13,17,35,9,40], brace:[1,-22,7,-36,-5,-10,-9,-22,16,34,7,40], impact:[0,-22,5,-37,-5,-6,-6,-18,20,33,11,39], lie:[0,-23,2,-38,-5,-3,-6,-30,12,32,-3,43],
 foldF:[4,-22,10,-35,17,-30,13,-24,-5,41,-9,38], braceF:[2,-22,5,-37,13,-36,11,-30,-4,42,-8,39], lieF:[0,-23,2,-38,5,-42,6,-15,3,43,1,42], carried:[2,-22,5,-36,13,-16,10,-8,8,39,-1,42]};
function animate(f,i){
 const b=body[i]??=fresh(),z=F(f).size;
 if(!b.p){b.p=poseFor(f,i).t;b.x=f.x;b.y=f.y;b.face=f.face}
 const p=b.p,v=b.v;
 if(AIRBORNE.has(f.st)){
  // Off the feet, the body is one solid mass: the hips follow a thrown arc and the body turns at a steady rate to meet the floor
  if(b.face!==f.face)turn(b,f.face);
  if(!b.rag){b.rag=true;b.th=0;b.h=p[1];b.q=p.slice(2).map((u,j)=>(u-p[j%2])/z);b.qv=new Array(12).fill(0);b.plant=null}
  const flat=f.prone?1.5:-1.5,low=-9*z;let L,k=.14,d=.3;
  if(f.st==='held'){const o=S.f[1-i],T=o.mv==='su'?34:22,q=ease(o.t/T);b.th+=((o.tossBack?1.5:-1.1)*q-b.th)*.35;b.h+=(-38*z-b.h)*.2;L='carried'}
  else if(f.st==='fall'){const g=GRAV*(1+f.jug*.05),T=Math.max(1,(-f.vy+Math.sqrt(Math.max(0,f.vy*f.vy-2*g*f.y)))/g);b.th+=(flat-b.th)/T;b.h+=(low-b.h)/T;L=T>9?'fold':'brace';if(f.prone)L+='F'}
  else{b.th+=(flat-b.th)*.45;b.h+=(low-b.h)*.5;L=f.prone?'lieF':f.t<5?'impact':'lie';if(f.t>=5)k=.1}
  const t=LIMB[L],q=b.q;for(let j=0;j<12;j++){b.qv[j]=b.qv[j]*d+(t[j]-q[j])*k;q[j]+=b.qv[j]}
  const bone=(a,c,l)=>{const ax=a<0?0:q[a],ay=a<0?0:q[a+1],dx=q[c]-ax,dy=q[c+1]-ay,e=l/(Math.hypot(dx,dy)||1);q[c]=ax+dx*e;q[c+1]=ay+dy*e};bone(-1,0,22.5);bone(0,2,15.5);
  const co=Math.cos(b.th),si=Math.sin(b.th);p[0]=0;p[1]=b.h;
  for(let j=0;j<12;j+=2){p[j+2]=(q[j]*co-q[j+1]*si)*z;p[j+3]=b.h+(q[j]*si+q[j+1]*co)*z}
  for(const [j,r]of[[2,8],[4,7],[6,3],[8,3],[10,1],[12,1]]){const fl=-f.y-r*z;if(p[j+1]>fl)p[j+1]=fl}
  v.fill(0);
 }else{
  if(b.rag){b.rag=false;b.q=null}
  if(b.face!==f.face){b.face=f.face}
  b.th=(b.th||0)*.8;
  const {t,k,d}=poseFor(f,i);
  // heavier parts answer more slowly than hands and feet
  for(let j=0;j<14;j++){const w=j<2?.8:j<4?.95:j<6?.85:1,g=k*w;v[j]=v[j]*d+(t[j]-p[j])*g;p[j]+=v[j]}
  const dx=p[2]-p[0],dy=p[3]-p[1],l=Math.hypot(dx,dy)||1,lo=19*z,hi=24*z,e=l<lo?lo/l:l>hi?hi/l:1;p[2]=p[0]+dx*e;p[3]=p[1]+dy*e;
  const hx=p[4]-p[2],hy=p[5]-p[3],m=Math.hypot(hx,hy)||1,u=m<14*z?14*z/m:m>17*z?17*z/m:1;p[4]=p[2]+hx*u;p[5]=p[3]+hy*u;
  // feet grip the floor: each one stays put until the body has moved on, then takes a step
  b.plant??=[null,null];
  const free=f.y<0||f.st==='walk'||f.st==='dash';
  for(const n of[0,1]){
   const j=10+n*2,wx=f.x+t[j]*f.face;if(free||t[j+1]<-3){b.plant[n]=null;continue}
   let s=b.plant[n]??={x:f.x+p[j]*f.face,y:p[j+1],s:p[j+1]<-2?0:-1,fx:f.x+p[j]*f.face,fy:p[j+1]};
   const far=Math.abs(wx-s.x),other=b.plant[1-n];
   if(s.s<0&&(far>20||(far>6&&!(other&&other.s>=0)))){s.s=0;s.fx=s.x;s.fy=0}
   if(s.s>=0){s.s++;const q=s.s/7;s.x=s.fx+(wx-s.fx)*ease(q);s.y=s.fy*(1-q)-Math.sin(Math.min(1,q)*Math.PI)*Math.min(6,Math.abs(wx-s.fx)*.3);if(s.s>=7){s.s=-1;s.y=0}}
   p[j]=(s.x-f.x)*f.face;p[j+1]=s.y;v[j]=v[j+1]=0;
  }
 }
 b.x=f.x;b.y=f.y;
 // swing trails
 const m=(f.st==='atk'||f.st==='airatk')&&mv(f),T=trails[i];
 if(m&&m.tip&&f.t>=m.su-1&&f.t<=m.su+Math.min(m.act,30)+1){const j=m.tip==='h'?6:m.tip==='f'?10:4;T.push({x:f.x+p[j]*f.face,y:f.y+p[j+1],c:m.glow,h:(m.dmg>=9||m.glow)?1:0})}else if(T.length)T.shift();
 if(T.length>7)T.shift();
}

/* ---------- Effects ---------- */
function effects(){for(const p of fx){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g||0;p.l--;if(p.g&&p.y>FLOOR+6){p.y=FLOOR+6;p.vy*=-.45;p.vx*=.6}}fx=fx.filter(p=>p.l>0)}
function spark(x,y,blocked,d=6,away=0){
 const n=blocked?8:7+d,R=Math.random;
 for(let i=0;i<n;i++){const q=Math.PI*2*i/n+R()*.5,v=1.2+R()*(blocked?1.6:1.8+d*.13);fx.push({x,y:y+FLOOR,vx:Math.cos(q)*v+away*(blocked?0:1.4),vy:Math.sin(q)*v-.5,g:.12,l:10+R()*12,c:blocked?['#e6fbff','#7fd8ea','#3f9db5']:['#fff','#ffe27a','#ff8a3c','#c23a2a'],s:blocked?2:d>9?4:3})}
 if(!blocked)for(let i=0;i<d*.6;i++)fx.push({x,y:y+FLOOR,vx:away*(1+R()*3)+(R()-.5),vy:-1-R()*2.4,g:.17,l:26+R()*16,c:['#dff6ff','#a9dcec'],s:2});
 fx.push({x,y:y+FLOOR,vx:0,vy:0,l:7,ring:1,c:[blocked?'#c9f4ff':'#fff'],s:blocked?8:8+d*.7});
}
function dust(x,n=8,y=0){for(let i=0;i<n;i++)fx.push({x:x+(Math.random()-.5)*(n>3?34:8),y:FLOOR+y,vx:(Math.random()-.5)*(1+n*.13),vy:-Math.random()*(.5+n*.07),l:14+Math.random()*12,c:DUST[S.stage]||DUST[0],s:3+(n>9?1:0)})}
const DUST=[['#f1d3a4','#c99d6c'],['#b9d6c6','#6f9a8d'],['#f4f1e2','#b9c4b0']];
function burst(f){const up=mv(f)?.over?48:0;for(let i=0;i<46;i++){const q=(Math.random()-.5)*60;fx.push({x:f.x+q,y:FLOOR-up-Math.random()*20,vx:q*.02,vy:-2-Math.random()*5,l:14+Math.random()*16,c:['#fff6c9','#ffd34d','#ff8a3c','#d6402c'],s:5})}S.shake=6;beep('fire')}

/* ---------- Drawing the fighters, pixel by pixel ---------- */
const rgb=h=>{const n=parseInt(h.slice(1),16);return (255<<24|(n&255)<<16|(n>>8&255)<<8|n>>16)>>>0};
const pal=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.map(rgb)]));
// Two outfits each: the second is worn when both players pick the same fighter
const LOOK={
 flint:[{skin:['#e3a57e','#a9684f'],top:['#6fae3f','#41702f'],leg:['#4b4f63','#2d3043'],glove:['#e9e3d2','#aca28d'],shoe:['#2a2630','#18161d'],hair:['#9be04e','#4f9a35'],trim:['#f0c64a','#b3852a']},
        {skin:['#c98a62','#8c5a42'],top:['#c2462f','#7e2a27'],leg:['#26262f','#15151c'],glove:['#2b2b34','#17171e'],shoe:['#e4ded0','#a1988a'],hair:['#ff8a3c','#b84d22'],trim:['#fff1d6','#c9b48a']}],
 wren: [{skin:['#c98d66','#8f5a44'],top:['#e7668f','#a23c66'],leg:['#f6e7ea','#bfa3b0'],glove:['#fff1e0','#cbb2a0'],shoe:['#7a2f52','#4c1c35'],hair:['#3a2030','#21121c'],trim:['#ffe08a','#c99a3c']},
        {skin:['#f0c8a2','#bb8968'],top:['#4fb0a2','#2b7370'],leg:['#2c3a4c','#1a2431'],glove:['#ffd35c','#c98a2c'],shoe:['#e9eef2','#9aa8b5'],hair:['#d9863a','#9a5224'],trim:['#fff6e0','#d8b98a']}],
 sable:[{skin:['#a8705a','#70443b'],top:['#3b3a55','#232238'],leg:['#2d2b40','#1a1928'],glove:['#b9a7e8','#7a68ad'],shoe:['#1d1b29','#110f19'],hair:['#4a4870','#2c2a47'],trim:['#b9a7e8','#7a68ad']},
        {skin:['#e6bd98','#a87c62'],top:['#7c2433','#4c1522'],leg:['#33181f','#1e0e13'],glove:['#f0c64a','#b3852a'],shoe:['#1c1216','#100a0d'],hair:['#982f40','#5f1b2a'],trim:['#f0c64a','#b3852a']}],
 oda:  [{skin:['#c98f68','#8d5c45'],top:['#e08a35','#a4581f'],leg:['#f2dfb6','#bfa276'],glove:['#c98f68','#8d5c45'],shoe:['#6d4a35','#432c20'],hair:['#e3c684','#a88848'],trim:['#8c3324','#5b1f19']},
        {skin:['#8a5a42','#5c3a2e'],top:['#4f7a6a','#2e4f47'],leg:['#d9dcc8','#9ea38e'],glove:['#8a5a42','#5c3a2e'],shoe:['#3b322c','#241e1a'],hair:['#b9a47a','#7d6b49'],trim:['#f0c64a','#b3852a']}],
 vex:  [{skin:['#f0cbb0','#b98a78'],top:['#a62550','#6a1538'],leg:['#2b1a28','#180e17'],glove:['#1f1420','#120b13'],shoe:['#1f1420','#120b13'],hair:['#1f1a2a','#110e18'],trim:['#f0c64a','#b3852a']},
        {skin:['#9a664c','#674234'],top:['#2d6a5c','#1a423b'],leg:['#1c2426','#101516'],glove:['#e8dfc8','#ab9f86'],shoe:['#101516','#080b0c'],hair:['#e9e3dc','#a79f9a'],trim:['#e77aa8','#a8456e']}],
 warden:[{skin:['#c9a080','#8b6853'],top:['#5d7480','#384a56'],leg:['#3a3f4c','#22262f'],glove:['#8f9fa6','#5a6971'],shoe:['#2b2a31','#19181d'],hair:['#8fa2aa','#566670'],trim:['#ffd95e','#c98a2c']},
        {skin:['#c9a080','#8b6853'],top:['#8a4a33','#57291f'],leg:['#2f2a2c','#1c181a'],glove:['#c79a5c','#86633a'],shoe:['#231d1f','#141011'],hair:['#c79a5c','#86633a'],trim:['#ff6b4a','#b83c2c']}],
 brick:[{skin:['#e8a878','#b06a4a'],top:['#e2452f','#9c2430'],leg:['#f4ead2','#bfa98f'],glove:['#ffd35c','#c98a2c'],shoe:['#5a2b2b','#371a20'],hair:['#4a2320','#2c1418'],trim:['#fff6e0','#d8b98a']},
        {skin:['#8a5638','#5c3428'],top:['#2f9a72','#1c6250'],leg:['#33323f','#1f1e2a'],glove:['#f4f1e6','#b7b0a0'],shoe:['#d9d2bd','#978d78'],hair:['#1c1720','#0f0c14'],trim:['#ffcf3f','#c98a2c']}],
 mako: [{skin:['#b9764e','#7d4636'],top:['#2f7fd0','#1d4a8f'],leg:['#27345c','#171f3d'],glove:['#8ff0dd','#3da596'],shoe:['#e9eef2','#93a3b5'],hair:['#1f2a44','#11182c'],trim:['#8ff0dd','#3da596']},
        {skin:['#f0c39a','#bb8265'],top:['#e86a8a','#a63a62'],leg:['#5a2440','#38162a'],glove:['#ffe08a','#c99a3c'],shoe:['#fff1e0','#c0a898'],hair:['#7a2b2b','#4d1a20'],trim:['#ffe08a','#c99a3c']}],
 ember:[{skin:['#f2bd94','#c07a5c'],top:['#ffc23a','#cf7f22'],leg:['#3b2f3a','#241c26'],glove:['#ff7a3c','#b83c24'],shoe:['#7a3b2c','#4b221d'],hair:['#e2512c','#9c2c24'],trim:['#fff1d6','#d9b98c']},
        {skin:['#a5684a','#6f3f34'],top:['#e9efe6','#a4b3ae'],leg:['#255a5e','#163b40'],glove:['#59d0c4','#27857f'],shoe:['#2a2a36','#181820'],hair:['#f3e3b8','#bfa36c'],trim:['#ff6b4a','#b83c2c']}],
 tusk: [{skin:['#dba07c','#9c6350'],top:['#eef0e4','#aab0ac'],leg:['#3a4f66','#243347'],glove:['#dba07c','#9c6350'],shoe:['#33262a','#1e1519'],hair:['#f6f3ea','#b5b6b8'],trim:['#c8382f','#86222a']},
        {skin:['#7e4e38','#523026'],top:['#f0c65a','#b5822c'],leg:['#6a3a2c','#43231d'],glove:['#7e4e38','#523026'],shoe:['#241c22','#141014'],hair:['#8f9aa3','#59636d'],trim:['#22222c','#121218']}]
};
for(const k in LOOK)LOOK[k]=LOOK[k].map(pal);
const BW=200,BH=176,OX=100,OY=148,img=new ImageData(BW,BH),px=new Uint32Array(img.data.buffer),spr=document.createElement('canvas');
spr.width=BW;spr.height=BH;const sc=spr.getContext('2d'),OUT=rgb('#1a1424'),WHITE=rgb('#ffffff');
// What each fighter wears. big: extra thickness. fist: glove size.
const STYLE={
 brick:{big:1,arm:'bare',fist:5.5,body:'vest',head:'band',cuff:1}, mako:{big:0,arm:'wrap',fist:4.4,body:'sash',head:'pony'}, ember:{big:-.5,arm:'long',fist:4.2,leg:'shorts',boot:1,body:'coat',skirt:12,head:'curls'},
 tusk:{big:2,arm:'half',fist:5.4,boot:1,body:'stripes',head:'beard'}, flint:{big:.3,arm:'bare',fist:4.5,boot:1,body:'tank',head:'mohawk'}, wren:{big:-.8,arm:'bare',fist:3.9,body:'sash',skirt:8,head:'buns'},
 sable:{big:-.2,arm:'long',fist:4.2,body:'straps',head:'hood'}, oda:{big:.4,arm:'wide',fist:4.2,body:'robe',skirt:22,head:'straw'}, vex:{big:-.3,arm:'long',fist:4.1,boot:1,body:'coat',skirt:24,head:'updo'}, warden:{big:2.6,arm:'plate',fist:6,boot:1,body:'armor',head:'helm'}};
// f needs c, face, st, hp, vx, flash. p is a pose. gx, gy: where the feet go. o.a: how far the body is turned over.
function drawBody(c,f,p,gx,gy,alt=0,o={}){
 px.fill(0);const L=LOOK[f.c][alt],D=f.face,z=FIGHTERS[f.c].size,Y=STYLE[f.c],big=Y.big;let u0=BW,u1=0,v0=BH,v1=0;
 const disc=(x,y,r,col)=>{x=OX+D*x;y=OY+y;u0=Math.min(u0,x-r);u1=Math.max(u1,x+r);v0=Math.min(v0,y-r);v1=Math.max(v1,y+r);for(let v=Math.ceil(y-r);v<=y+r;v++){if(v<2||v>=BH-2)continue;const w=Math.sqrt(r*r-(v-y)**2);for(let u=Math.ceil(x-w);u<=x+w;u++)if(u>1&&u<BW-2)px[v*BW+u]=col}};
 const cap=(x0,y0,x1,y1,r0,r1,col)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/1.4)+1;for(let k=0;k<=n;k++){const q=k/n;disc(x0+(x1-x0)*q,y0+(y1-y0)*q,r0+(r1-r0)*q,col)}};
 const limb=(x0,y0,x1,y1,r0,r1,col)=>{cap(x0,y0,x1,y1,r0,r1,col[1]);cap(x0-D,y0-1,x1-D,y1-1,r0-1.1,r1-1.1,col[0])};
 const joint=(ax,ay,bx,by,l,bend)=>{let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||1;const m=l*2-.5;if(d>m){bx=ax+dx*m/d;by=ay+dy*m/d;dx=bx-ax;dy=by-ay;d=m}const h=Math.sqrt(Math.max(0,l*l-d*d/4))*bend;return [ax+dx/2-dy/d*h,ay+dy/2+dx/d*h,bx,by]};
 const lie=f.st==='down'||f.st==='fall'||f.st==='held',a=o.a||0,[hx,hy]=[p[4],p[5]],sway=Math.sin(tick/10)*1.2-(f.vx||0)*D*1.6+(f.y<0&&!lie?(f.vy||0)*.3:0);
 const ca=Math.cos(a),sa=Math.sin(a),foot=(x,y)=>[x*ca-y*sa,x*sa+y*ca];
 const leg=(fx,fy,s)=>{const x=p[0]+s*4*ca,y=p[1]+s*4*sa,lift=foot(0,-4),[kx,ky,ex,ey]=joint(x,y,fx+lift[0],fy+(lie?lift[1]:-4),23*z,-1);
  limb(kx,ky,ex,ey-(lie?0:2),5+big*.5,3.8+big*.3,Y.leg?L.skin:L.leg);limb(x,y,kx,ky,6.5+big,5.2+big*.5,L.leg);
  if(Y.boot)limb(kx+(ex-kx)*.5,ky+(ey-ky)*.5,ex,ey-(lie?0:1),4.8+big*.4,4.4+big*.3,L.shoe);
  if(Y.body==='armor')disc(kx+1,ky,5,L.hair[0]);
  if(Y.cuff)cap(kx+(ex-kx)*.8-2,ky+(ey-ky)*.8,kx+(ex-kx)*.8+2,ky+(ey-ky)*.8,2.2,2.2,L.top[s>0?0:1]);
  const h=foot(-1,0),q=foot(5+big*.5,1);limb(ex+h[0],ey+h[1],ex+q[0],ey+q[1],3.6+big*.3,3+big*.3,L.shoe)};
 const arm=(ax,ay,s)=>{const sh=foot(s*(6+big*.6),1),x=p[2]+sh[0],y=p[3]+sh[1],[ex,ey,qx,qy]=joint(x,y,ax,ay,17*z,1),A=Y.arm,bare=A==='bare',skinny=bare||A==='half'||A==='wrap';
  limb(x,y,ex,ey,4.8+big,4+big*.6,bare?L.skin:L.top);limb(ex,ey,qx,qy,4+big*.6,3.4+big*.5,skinny?L.skin:L.top);
  if(A==='half')cap(ex-1,ey-1,ex+1,ey+1,4,4,L.top[0]);if(A==='wrap')cap(ex+(qx-ex)*.6,ey+(qy-ey)*.6,qx,qy,3.8,3.8,L.glove[1]);
  if(A==='wide')limb(ex,ey+1,ex+(qx-ex)*.75,ey+(qy-ey)*.75+2,4.6,6,L.top);if(A==='plate'){limb(x-1,y-2,x+2,y,8,6.5,L.hair);limb(ex+(qx-ex)*.3,ey+(qy-ey)*.3,qx,qy,5.4,5.6,L.hair)}
  limb(qx,qy,qx+1,qy,Y.fist,Y.fist,L.glove);
  if(Y.cuff)cap(qx-(qx-ex)*.3,qy-(qy-ey)*.3,qx-(qx-ex)*.24,qy-(qy-ey)*.24,3.6,3.6,L.trim[0])};
 // The head turns with the body, plus part of the neck's own tilt
 const tilt=lie?0:Math.max(-.6,Math.min(.6,(Math.atan2(hx-p[2],p[3]-hy)-.32)*.6)),ha=a+tilt,hc=Math.cos(ha),hs=Math.sin(ha),hang=lie?-a:-tilt;
 const at=(x,y)=>[hx+x*hc-y*hs,hy+x*hs+y*hc],hcap=(x0,y0,x1,y1,r0,r1,col)=>{const [A,B]=at(x0,y0),[C,E]=at(x1,y1);cap(A,B,C,E,r0,r1,col)},hlimb=(x0,y0,x1,y1,r0,r1,col)=>{const [A,B]=at(x0,y0),[C,E]=at(x1,y1);limb(A,B,C,E,r0,r1,col)},hdisc=(x,y,r,col)=>disc(...at(x,y),r,col);
 // loose hair and cloth hang down, whichever way up the head is
 const tail=(x,y,l,r,col)=>{const [A,B]=at(x,y),G=Math.min(l,Math.max(0,-4-(f.y||0)-B));limb(A,B,A-7+sway,B+Math.min(5,G*.3),r,r*.85,col);limb(A-7+sway,B+Math.min(5,G*.3),A-8+sway*1.7,B+G,r*.85,r*.4,col)};
 if(Y.head==='band'){tail(-6,-3,9,1.9,L.trim)}if(Y.head==='pony')tail(-5,-4,21,3.6,L.hair);if(Y.head==='hood')tail(-3,9,16,2.6,L.trim);if(Y.head==='buns'){tail(-6,-2,18,2,L.hair)}
 arm(p[8],p[9],-1);leg(p[12],p[13],-1);
 if(Y.skirt){const g=foot(0,1);for(const q of[-7,-2,4]){const b=foot(q*.5,-2),e=foot(q*(1.1+Y.skirt*.02)-sway*.9,Y.skirt);limb(p[0]+b[0],p[1]+b[1],p[0]+e[0],Math.min(p[1]+e[1],-(f.y||0)-3),4.4,3.6+Y.skirt*.05,L.top)}}
 leg(p[10],p[11],1);
 if(Y.skirt>15){const e=foot(-5-sway*.7,Y.skirt);limb(p[0]-2,p[1],p[0]+e[0],Math.min(p[1]+e[1],-(f.y||0)-3),6,5,L.top)}
 const W0=(9.5+(Y.body==='armor'?1:0))*z+big*1.5,W1=(Y.head==='beard'||Y.body==='armor'?9.6:7.2)*z+big*.6;
 limb(p[2],p[3]+1,p[0],p[1]-3,W0,W1,L.top);
 const bl=Math.hypot(p[0]-p[2],p[1]-p[3])||1,nx=-(p[1]-p[3])/bl,ny=(p[0]-p[2])/bl,on=(q,w)=>[p[2]+(p[0]-p[2])*q-nx*w,p[3]+(p[1]-p[3])*q-ny*w]; // q: down the chest, w: toward the front
 const line=(q0,w0,q1,w1,r,col)=>{const [A,B]=on(q0,w0),[C,E]=on(q1,w1);cap(A,B,C,E,r,r,col)};
 const sg=on(0,1)[0]-p[2]>0||Math.abs(a)>.7?1:1;
 switch(Y.body){
 case 'vest':line(-.1,6*sg,.8,4,2,L.skin[0]);break;
 case 'sash':line(.45,-7,.45,7,1.2,L.trim[0]);line(.65,-6,.65,6,.9,L.trim[1]);break;
 case 'coat':line(-.1,5,1,4,1,L.top[1]);for(const q of[.15,.5,.85])line(q,6,q,6,1.3,L.trim[0]);break;
 case 'stripes':for(const q of[-.12,.2,.52,.84])line(q,-9,q,9,1.4,L.trim[0]);line(-.2,4,1,5,1.7,L.leg[1]);break;
 case 'tank':line(-.4,-3,-.1,-5,2.6,L.skin[0]);line(-.45,5,-.05,8,2.2,L.skin[0]);line(.4,-3,.4,4,1.3,L.trim[0]);line(.4,0,.75,0,1.3,L.trim[0]);break;
 case 'straps':line(-.3,-6,.9,6,1.2,L.trim[0]);line(-.2,7,.9,-5,1.2,L.trim[1]);break;
 case 'robe':line(-.4,7,.9,-4,1.5,L.trim[0]);for(const q of[-.3,-.05,.2,.45])line(q,2+q*8,q,2+q*8,1.9,L.trim[1]);break;
 case 'armor':line(-.1,-5,-.1,8,4,L.hair[1]);line(-.15,-5,-.15,7,2.8,L.hair[0]);line(.45,-6,.45,7,2,L.hair[0]);line(.1,6,.1,6,2.6,L.trim[0]);break}
 {const b=foot(-5*z,-5),e=foot(6*z,-5);cap(p[0]+b[0],p[1]+b[1],p[0]+e[0],p[1]+e[1],1.9,1.9,Y.head==='beard'?L.shoe[0]:L.trim[0])}
 {const n=at(-1,4),b=on(-.28,0);limb(b[0],b[1],n[0],n[1],3.6+big*.4,3.6+big*.4,L.skin)}
 if(Y.body==='coat'){line(-.32,-5,-.32,6,2.6,L.top[1])}
 hlimb(0,0,1,2,7.4,6.2,L.skin);
 const X=(x,y,col)=>{const [A,B]=at(x,y),u=Math.round(OX+D*A),v=Math.round(OY+B);if(u>1&&u<BW-2&&v>1&&v<BH-2)px[v*BW+u]=col};
 let eyes=true;
 switch(Y.head){
 case 'beard':hlimb(1,6,3,13,6.4,3.6,L.hair);hcap(1,3,9,6,2,1.4,L.hair[0]);hcap(-6,0,-5,5,2,2.4,L.hair[1]);hcap(-4,-7,4,-7,2.4,2.4,L.trim[1]);hcap(-5,-5,7,-5,1.8,1.8,L.trim[0]);break;
 case 'curls':for(const [x,y,r]of[[-6,-3,4],[-3,-7,4.4],[2,-8,4],[-8,2,3],[5,-6,2.6]])hdisc(x,y,r,L.hair[1]);for(const [x,y,r]of[[-6,-4,3],[-3,-8,3.4],[2,-8,3],[5,-6,1.6]])hdisc(x-1,y,r,L.hair[0]);hcap(-6,-4,5,-5,1.6,1.6,L.shoe[0]);hdisc(4,-5,2.6,L.trim[0]);hdisc(4,-5,1.6,L.glove[0]);break;
 case 'mohawk':hcap(-6,-2,-4,-4,2.4,2.4,L.skin[1]);for(const [x,y]of[[-7,-6],[-4,-10],[0,-12],[4,-11]])hlimb(x*.7,y*.6,x,y,3,1.8,L.hair);hcap(3,3,7,3,1,1,L.trim[0]);break;
 case 'buns':hcap(-3,-4,2,-6,5,3.4,L.hair[0]);hcap(-5,-2,-5,1,3,2.4,L.hair[1]);hdisc(-5,-9,4,L.hair[1]);hdisc(-5.6,-9.6,3,L.hair[0]);hdisc(2,-10,3.4,L.hair[1]);hdisc(1.4,-10.6,2.4,L.hair[0]);hcap(-6,-5,-4,-6,1.2,1.2,L.trim[0]);break;
 case 'hood':hcap(-3,-4,2,-5,7.2,5.4,L.hair[1]);hcap(-4,-4,1,-6,6,4.2,L.hair[0]);hcap(-6,2,-4,6,4,4.4,L.hair[1]);hcap(2,0,6,0,2,1.8,L.skin[0]);hcap(0,4,6,4,3,2.6,L.top[0]);break;
 case 'straw':hcap(-11,-3,12,-3,1.9,1.5,L.hair[1]);hcap(-9,-4,10,-4,1.8,1.4,L.hair[0]);hcap(-6,-6,6,-6,2.4,2.2,L.hair[0]);hcap(-3,-9,3,-9,2.2,2,L.hair[0]);hdisc(0,-11,1.6,L.hair[1]);hlimb(4,7,4,10,2,1.2,L.skin);break;
 case 'updo':hcap(-3,-4,2,-6,5.4,3.6,L.hair[0]);hcap(-5,-2,-5,3,3.2,2.2,L.hair[1]);hlimb(-4,-9,-6,-13,5,3.6,L.hair);hcap(-11,-12,1,-9,1,1,L.trim[0]);hdisc(-3,6,1.4,L.trim[0]);break;
 case 'helm':hcap(-2,-3,2,-3,8.2,7.4,L.hair[1]);hcap(-3,-4,1,-4,7,6.2,L.hair[0]);hcap(-5,3,0,6,4.4,3.6,L.hair[1]);hcap(0,0,8,0,2,1.6,OUT);hlimb(-7,-9,1,-12,2.6,1.8,L.trim);for(const q of[[4,0],[5,0],[6,0]])X(q[0],q[1],L.trim[0]);eyes=false;break;
 default:hcap(-3,-4,2,-6,5,3.4,L.hair[0]);hcap(-5,-2,-5,1,3,2.4,L.hair[1]);hcap(-6,-2,6,-3,1.2,1.2,L.trim[0])}
 if(eyes){
  if(f.hp<=0&&lie)for(const q of[[3,0],[5,0],[4,1],[3,2],[5,2]])X(q[0],q[1],OUT);
  else if(f.st==='hit'||lie)for(const q of[[3,1],[4,0],[5,1],[5,5],[6,5],[5,6]])X(q[0],q[1],OUT);
  else{X(3,0,WHITE);X(4,0,OUT);X(4,1,OUT);X(5,0,OUT);X(3,-1,L.hair[1]);X(4,-1,L.hair[1]);X(5,-2,L.hair[1]);if(Y.head!=='beard'&&Y.head!=='hood'){X(5,5,L.skin[1]);X(4,5,L.skin[1])}}
  if(Y.head!=='hood'){X(8,2,L.skin[0]);X(8,3,L.skin[1])}
 }
 arm(p[6],p[7],1);
 u0=Math.max(1,Math.floor(u0)-2);u1=Math.min(BW-2,Math.ceil(u1)+2);v0=Math.max(1,Math.floor(v0)-2);v1=Math.min(BH-2,Math.ceil(v1)+2);
 for(let v=v0;v<=v1;v++)for(let u=u0;u<=u1;u++){const k=v*BW+u;if(!px[k]&&(px[k-1]>1||px[k+1]>1||px[k-BW]>1||px[k+BW]>1))px[k]=1}
 const fl=f.flash>3?WHITE:0,dark=o.dark?DARK:0;
 for(let v=v0;v<=v1;v++)for(let u=u0;u<=u1;u++){const k=v*BW+u;if(px[k]===1)px[k]=OUT;else if(px[k]&&fl)px[k]=fl;else if(px[k]&&dark)px[k]=dark}
 sc.putImageData(img,0,0);
 c.drawImage(spr,Math.round(gx)-OX,Math.round(gy)-OY+1);
}
const DARK=rgb('#16323a');
// Still portraits, drawn once and kept
const shots={};
function bust(k,alt,w,h,dark){const id=[k,alt,w,h,dark].join();if(!shots[id]){const q=document.createElement('canvas');q.width=w;q.height=h;const f=mk(0,k);drawBody(q.getContext('2d'),f,poseFor(f,0).t,w/2-4,h+38*FIGHTERS[k].size,alt,{dark});shots[id]=q}return shots[id]}
function shadow(c,x,y,w){c.fillStyle='rgba(20,16,30,.42)';x=Math.round(x);for(const [d,q]of[[0,1],[1,.92],[-1,.92],[2,.6],[-2,.6]])c.fillRect(Math.round(x-w*q),y+d,Math.round(w*2*q),1)}
function sprite(c,f,i){
 const b=body[i];if(!b?.p)return;
 const lie=AIRBORNE.has(f.st),jx=f.shake&&S.stop?(f.shake%2?2:-2):0,x=f.x-cam+jx;
 shadow(c,x,FLOOR,Math.max(10,(lie?34:22)*F(f).size+f.y/8));
 if(f.st==='airatk'||(f.st==='atk'&&mv(f).rush)||f.st==='dash'){ // after-images
  c.globalAlpha=.28;const p=b.p;for(const q of[2,1])drawBody(c,{...f,flash:0},p,x-(f.vx||f.face*2)*q*3,FLOOR+f.y-(f.vy||0)*q*2,alt(i),{dark:1,a:b.th});c.globalAlpha=1}
 drawBody(c,f,b.p,x,FLOOR+f.y,alt(i),{a:b.th||0});
}
const alt=i=>S.f[i].alt??(i&&S.f[0].c===S.f[1].c?1:0);
function trail(c,i){
 const T=trails[i];if(T.length<2)return;
 for(let k=1;k<T.length;k++){const a=T[k-1],b=T[k],q=k/T.length,n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/1.5)+1,r=(b.h?5.5:2.6)*q;
  for(let u=0;u<n;u++){const x=Math.round(a.x+(b.x-a.x)*u/n-cam),y=Math.round(FLOOR+a.y+(b.y-a.y)*u/n);if((x+y)%2&&q<.55)continue;c.fillStyle=q>.7?'#fff':b.c||'#d9f0ee';c.fillRect(x-Math.round(r/2),y-Math.round(r/2),Math.max(1,Math.round(r)),Math.max(1,Math.round(r)))}}
}
function drawFx(c){
 for(const p of fx){const x=Math.round(p.x-cam),y=Math.round(p.y);
  if(p.ring){const r=Math.round(p.s*(1.5-p.l/12));c.fillStyle=p.c[0];c.fillRect(x-r*1.7,y-1,r*3.4,2);c.fillRect(x-1,y-r*1.7,2,r*3.4);for(let k=0;k<r*1.1;k++){c.fillRect(x-k,y-k,2,2);c.fillRect(x+k,y-k,2,2);c.fillRect(x-k,y+k,2,2);c.fillRect(x+k,y+k,2,2)}c.fillRect(x-r/2,y-r/2,r,r)}
  else{const s=p.l<5?1:p.l<10?p.s-1:p.s;c.fillStyle=p.c[Math.max(0,Math.min(p.c.length-1,Math.floor((1-p.l/22)*p.c.length)))];c.fillRect(x,y,s,s)}}
}
const ball=(c,x,y,r,col)=>{c.fillStyle=col;for(let v=-Math.floor(r);v<=r;v++){const w=Math.sqrt(r*r-v*v);c.fillRect(Math.round(x-w),Math.round(y+v),Math.round(w*2),1)}};
function drawShots(c){
 for(const p of S.pr){const x=p.x-cam,y=FLOOR+p.y,s=Math.sign(p.vx),t=tick;
  if(p.kind==='fire'){for(let k=5;k>=0;k--)ball(c,x-s*k*p.r*.55,y+Math.sin(t*.7+k)*2,p.r*(1-k*.14),k>3?'#b8321f':k>1?'#ff6b2c':'#ff9d3a');ball(c,x+s,y,p.r*.62,'#ffd95e');ball(c,x+s*2,y,p.r*.32,'#fff8d8')}
  else if(p.kind==='blade'){const r=p.r,q=t*.6;for(let k=-r;k<=r;k++){const X=x+Math.cos(q)*k,Yy=y+Math.sin(q)*k*.6;c.fillStyle='#4a2a3c';c.fillRect(Math.round(X)-1,Math.round(Yy)-2,3,5);c.fillStyle=k%3?'#ffd9e4':'#fff';c.fillRect(Math.round(X),Math.round(Yy)-1,2,3)}for(let k=1;k<5;k++){c.fillStyle='#ffb7c9';c.fillRect(x-s*(r+k*5),y+(k%2)*2,4,1)}}
  else if(p.kind==='orb'||p.kind==='palm'){const P=p.kind==='palm'?['#b3852a','#ffd95e','#fff3c4']:S.f[p.o].c==='warden'?['#c98a2c','#ffe27a','#fffbe6']:['#7a1f4c','#e0558f','#ffd0e0'],w=p.r+Math.sin(t*.5)*1.5;for(let k=3;k>0;k--)ball(c,x-s*k*p.r*.5,y+Math.sin(t*.4+k)*2,p.r*(.7-k*.14),P[0]);ball(c,x,y,w,P[0]);ball(c,x,y,w*.78,P[1]);ball(c,x+s*w*.2,y-w*.2,w*.4,P[2]);if(p.kind==='palm'){c.fillStyle=P[2];for(let k=0;k<4;k++)c.fillRect(Math.round(x+s*w*.5),Math.round(y-w*.6+k*w*.34),Math.round(w*.7),2)}}
  else if(p.kind==='shock'){for(let k=0;k<5;k++){const h=(10+((t*3+k*7)%14))*(1-k*.14),q=x-s*k*8;c.fillStyle='#4b3b3a';c.fillRect(q-4,FLOOR-h,8,h);c.fillStyle='#e9d6ae';c.fillRect(q-2,FLOOR-h+2,3,h-2)}}
  else{const big=p.kind==='tide',h=big?60:40,w=big?50:26; // a curling wave, drawn column by column
   for(let k=0;k<w;k++){const q=k/w,hh=h*Math.sin(Math.min(1,q*1.15)*Math.PI*.5)**.8*(q>.86?(1-q)*7:1)+Math.sin(t*.5+k*.6)*2,X=Math.round(x+s*(k-w*.62)),Y=Math.round(FLOOR+3-hh);
    c.fillStyle='#12405e';c.fillRect(X,Y-1,1,hh+1);c.fillStyle='#2b86b8';c.fillRect(X,Y,1,hh*.9);c.fillStyle='#63cfe0';c.fillRect(X,Y,1,hh*.45);c.fillStyle='#eafcff';c.fillRect(X,Y,1,2+hh*(.08+((k*7+t)%5)*.02));if((k*5+t)%11<2)c.fillRect(X,Y+hh*.6,1,3)}
   ball(c,x+s*w*.26,FLOOR-h*.86,big?9:5,'#eafcff');ball(c,x+s*w*.34,FLOOR-h*.72,big?7:4,'#bdeff5')}
 }
}
