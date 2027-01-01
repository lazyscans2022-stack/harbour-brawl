// Three stages, painted by code at load. Each has layers that scroll at different speeds.
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const layer=(w,h,fn)=>{const k=document.createElement('canvas');k.width=w;k.height=h;fn(k.getContext('2d'),w,h);return k};
const bay=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const bands=(g,w,y0,y1,cols)=>{const n=cols.length-1;for(let y=y0;y<y1;y++){const q=(y-y0)/(y1-y0)*n,i=Math.floor(q);for(let x=0;x<w;x++){g.fillStyle=cols[Math.min(n,i+(q-i>(bay[(y&3)*4+(x&3)]+.5)/16?1:0))];g.fillRect(x,y,1,1)}}};
const R=(g,col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cloud=(g,x,y,l,k)=>{for(let j=0;j<4;j++)R(g,k,x+j*7-(j%2)*9,y+j*2,l-j*9,2)};
const boat=(g,x,y,s,a='#5b2f3f',b='#fff0d0',d='#e8674a')=>{for(let v=0;v<6*s;v++)R(g,a,x-14*s+v*1.4,y+v,28*s-v*2.6,1);R(g,a,x,y-20*s,1,20*s);for(let v=0;v<17*s;v++)R(g,b,x+2,y-19*s+v,v*.65,1);for(let v=0;v<13*s;v++)R(g,d,x-1-v*.5,y-15*s+v,v*.5,1)};
const crate=(g,x,y,s)=>{R(g,'#3e2229',x,y,s,s);R(g,'#b9763f',x+1,y+1,s-2,s-2);R(g,'#d9995a',x+1,y+1,s-2,3);for(let k=6;k<s-2;k+=6)R(g,'#7d4a30',x+1,y+k,s-2,1);R(g,'#7d4a30',x+3,y+1,2,s-2);R(g,'#7d4a30',x+s-5,y+1,2,s-2)};
const barrel=(g,x,y,a='#24777f',b='#4eb0ac')=>{R(g,'#2c2730',x,y,20,28);R(g,a,x+1,y+1,18,26);R(g,b,x+3,y+1,5,26);R(g,'#ffcf8a',x+1,y+6,18,2);R(g,'#ffcf8a',x+1,y+20,18,2)};

/* People watching: twelve drawn once, each with a calm and a cheering picture */
const PEOPLE=Array.from({length:12},(_,i)=>{
 const co=['#b5483f','#2a6c78','#d39a4d','#6a3c50','#e2c79a','#3b4d68'][i%6],sk=['#d99a70','#8a5440','#b87650','#efc09a'][i%4],ha=['#38202a','#6b3428','#1f2433','#c9b48a','#54303a'][(i*2)%5],O='#2a1a28',wide=i%3===1?1:0;
 return [0,1].map(up=>layer(28,58,g=>{
  if(up)for(const s of[-1,1]){R(g,O,14+s*9-2,2,5,18);R(g,co,14+s*9-1,7,3,13);R(g,sk,14+s*9-1,3,3,4)}
  ball(g,14.5,24,8+wide,O);R(g,O,6-wide,24,17+wide*2,34);ball(g,14.5,24,7+wide,co);R(g,co,7-wide,24,15+wide*2,34);R(g,'rgba(20,10,30,.22)',17,20,5+wide,38);
  if(!up){R(g,O,9,28,1,16);R(g,O,19,28,1,16)}
  if(i%5===0)R(g,'#fff1d6',11,20,7,2);
  ball(g,14.5,11,6.2,O);ball(g,14.5,11,5.2,sk);
  if(i%4===2){R(g,O,6,6,17,3);R(g,ha,7,6,15,2);R(g,O,9,1,11,5);R(g,ha,10,2,9,4)}               // flat cap
  else if(i%4===3){ball(g,14.5,7.5,5.6,ha);R(g,ha,8,8,3,10);R(g,ha,18,8,3,10);R(g,sk,11,9,7,6)}  // long hair
  else{ball(g,14.5,7.5,5,ha);R(g,sk,10,9,9,4)}
  R(g,O,12,11,1,2);R(g,O,16,11,1,2);if(up)R(g,O,13,14,3,2);else R(g,O,13,15,3,1);
 }))});
const seats=(n,x0,dx)=>Array.from({length:n},(_,i)=>({x:x0+i*dx+rnd()*9,h:rnd()*8,s:rnd()*6,p:(i*5+Math.floor(rnd()*3))%12}));
function crowd(c,Q,y0,cheer){for(const q of Q){const x=Math.round(q.x-cam);if(x<-20||x>W+20)continue;const b=calm?0:Math.round(Math.abs(Math.sin(tick/(cheer?7:18)+q.s))*(cheer?5:1));c.drawImage(PEOPLE[q.p][cheer?1:0],x-14,Math.round(y0-q.h-b))}}

const SEA=128;
const pierSky=layer(450,SEA,(g,w)=>{bands(g,w,0,SEA,['#1c5f78','#2f8089','#7fae97','#f0c27a','#fba45f','#f97b55']);ball(g,262,104,30,'#ffd98a');ball(g,262,104,26,'#fff0bd');for(let i=0;i<9;i++){const y=18+rnd()*66;cloud(g,rnd()*w,y,30+rnd()*50,y<48?'#5f9f97':'#ffd2a0')}});
const pierSea=layer(490,64,(g,w)=>{
 bands(g,w,24,64,['#f08a5c','#b9765f','#3f7f86','#1f5f70']);
 for(let i=0;i<170;i++){const y=25+Math.floor(rnd()*38);R(g,rnd()<.4?'#ffc98c':'#2b6d7b',rnd()*w,y,3+Math.floor((y-22)/3),1)}
 for(let y=25;y<62;y+=2){const l=26-(y-25)*.35+rnd()*12;R(g,'#ffe3a3',282-l/2+rnd()*4,y,l,1)}
 for(let x=0;x<150;x++){const h=15*Math.sin(x/150*3.1)**.6+2*Math.sin(x/9);R(g,'#8a5a6b',x,24-h,1,h+1)}
 R(g,'#fff0d0',76,-6,7,17);R(g,'#d9523f',76,0,7,4);boat(g,190,30,1);boat(g,370,34,1.4);boat(g,440,28,.8)});
const planks=(g,w,cols,dark,lite)=>{bands(g,w,164,H,cols);for(const y of[164,169,176,185,197,212]){R(g,dark,0,y,w,1);R(g,lite,0,y+1,w,1)}[165,170,177,186,198].forEach((y,r)=>{const h=[4,6,8,11,14][r];for(let x=rnd()*60;x<w;x+=50+rnd()*50){R(g,dark,x,y,1,h);R(g,dark,x-4,y+h/2,1,1);R(g,dark,x+4,y+h/2,1,1)}})};
const lanterns=(g,posts,span,a,b)=>{for(const x of posts){R(g,'#33202c',x,48,4,117);R(g,'#7a4a45',x,48,1,117);R(g,'#33202c',x-3,46,10,3)}
 for(const x0 of[posts[0]-span,...posts])for(let k=0;k<=span;k++){const y=50+22*(1-((k-span/2)/(span/2))**2);R(g,'#33202c',x0+k,y,1,1);if(k%32===16){const lx=x0+k,ly=Math.round(y)+1,q=(k/32|0)%2;R(g,'#33202c',lx-2,ly,5,1);ball(g,lx+.5,ly+6,5,q?a[0]:b[0]);ball(g,lx-.5,ly+5,2,q?a[1]:b[1]);R(g,'#33202c',lx-2,ly+11,5,1)}}};
const pierNear=layer(STAGE,H,(g,w)=>{
 planks(g,w,['#c98a55','#b87545','#8f5638'],'#6d3d30','#dfa468');
 for(let x=14;x<w;x+=62){R(g,'#4a2a30',x,136,7,29);R(g,'#8a4f3c',x,136,3,29);R(g,'#e0a066',x-1,134,9,3)}
 for(const y of[141,152]){R(g,'#4a2a30',0,y,w,4);R(g,'#a8623f',0,y,w,2)}
 crate(g,4,138,30);crate(g,36,144,24);crate(g,12,116,22);barrel(g,62,140);barrel(g,526,140);crate(g,550,136,32);crate(g,556,112,24);
 lanterns(g,[108,300,492],192,['#ff6b4a','#ffc09a'],['#ffc04d','#fff0bd'])});
const pierSeats=seats(17,96,25);

const nightSky=layer(430,150,(g,w)=>{
 bands(g,w,0,150,['#082226','#0d3335','#17504c','#2c6f5f']);for(let i=0;i<70;i++)R(g,rnd()<.3?'#fff1d6':'#6fb3a0',rnd()*w,rnd()*70,1,1);
 ball(g,330,34,15,'#fbeec6');ball(g,336,30,12,'#0c2d30');
 for(let x=-10;x<w;){const l=26+rnd()*34,h=42+rnd()*54,y=150-h;R(g,'#0b2a2d',x,y,l,h);R(g,'#0b2a2d',x-3,y,l+6,4);for(let v=y+10;v<140;v+=11)for(let u=x+5;u<x+l-5;u+=9)if(rnd()<.5)R(g,rnd()<.7?'#f2b354':'#ffe3a0',u,v,4,5);x+=l+3}});
const stalls=layer(STAGE,H,(g,w)=>{
 bands(g,w,164,H,['#3f6a63','#2f5550','#203f3f']);
 [166,173,183,197].forEach((y,r)=>{const h=[6,9,13,18][r];for(let x=-(r%2)*12-r*3;x<w;x+=20+r*7){R(g,'#1b3737',x,y,1,h);R(g,'#1b3737',x,y,20+r*7,1);if(rnd()<.35)R(g,'#5a8a7d',x+3,y+2,9+r*3,1);if(rnd()<.2)R(g,'#d9914a',x+4,y+4,12,1)}});
 const awn=[['#e2553f','#fff1d6'],['#f0b23c','#fff1d6'],['#2f9a8a','#fff1d6']];
 for(let n=0;n<5;n++){const x=-6+n*126,A=awn[n%3];
  R(g,'#231a22',x,70,4,96);R(g,'#231a22',x+104,70,4,96);
  for(let v=0;v<20;v++)for(let u=0;u<12;u++)R(g,A[u%2],x-4-v*.25+u*(116+v*.5)/12,62+v,(116+v*.5)/12+1,1);
  for(let u=0;u<12;u++)ball(g,x-4+u*10+1,82,5,A[u%2]);R(g,'#231a22',x-5,61,118,1);
  R(g,'#231a22',x-2,142,112,24);R(g,'#8a5638',x-1,143,110,22);R(g,'#c58a52',x-1,143,110,3);R(g,'#6d402d',x-1,154,110,1);
  for(let k=0;k<9;k++){const u=x+6+k*11,t=n%3;if(t===0){ball(g,u,140,4.5,'#e0642f');ball(g,u-1,139,2,'#ffb36a')}else if(t===1){R(g,'#9ec9c9',u-5,138,10,3);R(g,'#dff2ee',u-4,137,7,1);R(g,'#5f8f96',u+4,136,3,6)}else{ball(g,u,140,4,k%2?'#8fbf4a':'#c23a4a');R(g,'#2f5a30',u,134,1,3)}}
  for(const u of[30,76]){R(g,'#231a22',x+u,84,1,8);ball(g,x+u+.5,97,6,'#ffd98a');ball(g,x+u,96,3,'#fffbe6');R(g,'rgba(255,214,130,.16)',x+u-20,103,42,38)}}
 for(const x of[20,250,480]){R(g,'rgba(255,190,96,.18)',x,170,70,3);R(g,'rgba(255,190,96,.14)',x+12,180,60,4);R(g,'rgba(255,190,96,.1)',x-10,194,90,6)}
 barrel(g,2,140,'#8a3b34','#c9604a');barrel(g,576,140,'#8a3b34','#c9604a')});
const stallSeats=seats(20,14,29);

const cliffSky=layer(450,150,(g,w)=>{
 bands(g,w,0,150,['#5f9aa6','#86b8b6','#bcd8c6','#eef0cf','#fbe6b4']);
 for(let i=0;i<12;i++){const y=10+rnd()*70;cloud(g,rnd()*w,y,40+rnd()*70,y<40?'#a5ccc6':'#fdf8e4')}
 for(let x=0;x<w;x++){const h=20+13*Math.sin(x/38)+7*Math.sin(x/13+2);R(g,'#8fb7b3',x,132-h,1,h+20)}});
const cliffSea=layer(490,70,(g,w)=>{
 bands(g,w,0,70,['#7fb9b4','#4b98a0','#2c7787','#1f5f73']);for(let i=0;i<190;i++){const y=Math.floor(rnd()*68);R(g,rnd()<.45?'#e6f6ea':'#2f8292',rnd()*w,y,3+y/5,1)}boat(g,120,16,.9,'#3b3340','#fffdf0','#d9523f');boat(g,400,22,1.2,'#3b3340','#fffdf0','#f0b23c')});
const cliffNear=layer(STAGE,H,(g,w)=>{
 // the lighthouse
 const lx=430;for(let v=0;v<126;v++){const hw=17+v*.075,col=Math.floor((v+8)/25)%2?'#d9523f':'#fbf6e6';R(g,'#3a2f38',lx-hw-1,40+v,hw*2+2,1);R(g,col,lx-hw,40+v,hw*2,1);R(g,Math.floor((v+8)/25)%2?'#a93a34':'#d3cfc0',lx+hw*.35,40+v,hw*.65,1)}
 R(g,'#3a2f38',lx-23,36,46,5);R(g,'#5b5560',lx-22,36,44,2);R(g,'#3a2f38',lx-13,14,26,22);R(g,'#ffe9a0',lx-11,16,22,19);R(g,'#fffbe6',lx-5,18,10,15);R(g,'#3a2f38',lx-1,16,1,19);for(let v=0;v<11;v++)R(g,'#b13a34',lx-3-v*1.2,3+v,6+v*2.4,1);R(g,'#3a2f38',lx-1,-4,2,8);
 R(g,'#3a2f38',lx-7,140,14,26);R(g,'#7a4a35',lx-6,141,12,25);R(g,'#3a2f38',lx-4,84,8,11);R(g,'#8fc4c9',lx-3,85,6,9);
 // cliff top
 for(let x=0;x<w;x++){const e=154+3*Math.sin(x/21)+2*Math.sin(x/7);R(g,'#4f7a49',x,e,1,20);R(g,'#8fb85c',x,e,1,2)}
 bands(g,w,166,H,['#b5a27e','#9c8767','#7d6a55']);
 for(let i=0;i<150;i++){const y=168+Math.floor(rnd()*46),l=6+rnd()*(y-150)*.5;R(g,rnd()<.5?'#6b594a':'#cdbc94',rnd()*w,y,l,1)}
 for(let i=0;i<60;i++){const x=rnd()*w,y=163+rnd()*4;R(g,'#6d9a4d',x,y-5,1,6);R(g,'#8fb85c',x+2,y-3,1,4);if(rnd()<.3)R(g,'#fff6d6',x,y-6,2,2)}
 for(let x=10;x<w-190;x+=48){R(g,'#4a3a38',x,138,5,28);R(g,'#8f7259',x,138,2,28)}R(g,'#4a3a38',10,144,390,1);for(let x=10;x<390;x++)R(g,'#d8c9a2',x,146+3*Math.sin((x-10)/48*Math.PI)**2,1,2);
 for(const [x,s]of[[540,1.2],[24,1],[572,.9]]){ball(g,x,162,15*s,'#4d4650');ball(g,x-2,160,13*s,'#8d8580');ball(g,x-5,156,7*s,'#b5ada0')}});
const STAGES=[
 {name:'SUNSET PIER',music:'pier',draw(c,cheer){c.drawImage(pierSky,-Math.round(cam*.15),0);c.drawImage(pierSea,-Math.round(cam*.4),SEA-24);crowd(c,pierSeats,113,cheer);c.drawImage(pierNear,-Math.round(cam),0)}},
 {name:'NIGHT MARKET',music:'market',draw(c,cheer){c.drawImage(nightSky,-Math.round(cam*.2),0);R(c,'#12302f',0,140,W,30);crowd(c,stallSeats,104,cheer);c.drawImage(stalls,-Math.round(cam),0)}},
 {name:'LIGHTHOUSE POINT',music:'cliff',draw(c){
  c.drawImage(cliffSky,-Math.round(cam*.15),0);c.drawImage(cliffSea,-Math.round(cam*.35),106);
  const t=calm?0:tick;for(let i=0;i<5;i++){const x=((i*97+t*(.25+i*.05))%(W+40))-20-cam*.1,y=28+i*13+Math.sin(t/30+i)*5,w=Math.round(Math.sin(t/9+i*2)*2);R(c,'#fffdf2',x-5,y-w,4,1);R(c,'#fffdf2',x-1,y,3,2);R(c,'#fffdf2',x+2,y-w,4,1)}
  for(let i=0;i<4;i++){const q=(t+i*40)%160,x=60+i*130-cam;if(q<40){const h=26*Math.sin(q/40*Math.PI);for(let k=-6;k<=6;k++)R(c,k%2?'#e9f8f2':'#fff',x+k*3,158-h*(1-Math.abs(k)/8),3,h)}}
  c.drawImage(cliffNear,-Math.round(cam),0)}}
];
