// Every sound and all the music is made here, with no audio files.
let ac=null,mix=null,tunes=null,mute=false,quiet=false;
function wake(){try{
 if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();const l=ac.createDynamicsCompressor();l.connect(ac.destination);mix=ac.createGain();mix.gain.value=.9;mix.connect(l);tunes=ac.createGain();tunes.gain.value=.34;tunes.connect(l)}
 if(ac.state==='suspended')ac.resume().catch(()=>{});
}catch{}}
let noiseBuf=null;
function hiss(at,d,v,f,type='lowpass',to=mix,f1=f){
 if(!noiseBuf){noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=noiseBuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 const s=ac.createBufferSource(),g=ac.createGain(),q=ac.createBiquadFilter();q.type=type;q.frequency.setValueAtTime(f,at);q.frequency.exponentialRampToValueAtTime(f1,at+d);g.gain.setValueAtTime(v,at);g.gain.exponentialRampToValueAtTime(.001,at+d);
 s.buffer=noiseBuf;s.connect(q).connect(g).connect(to);s.start(at,Math.random()*.4,d+.02);
}
function tone(at,f0,f1,d,v,type='square',to=mix){
 const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,at);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,at+d);
 g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(v,at+.004);g.gain.exponentialRampToValueAtTime(.001,at+d);o.connect(g).connect(to);o.start(at);o.stop(at+d+.02);
}
const FX={
 swing:n=>hiss(n,.09,.14,2400,'bandpass',mix,900), whoosh:n=>hiss(n,.17,.24,1900,'bandpass',mix,420), jump:n=>hiss(n,.1,.1,700),
 hit:n=>{hiss(n,.1,.6,3400);tone(n,230,70,.12,.3,'triangle')},
 heavy:n=>{hiss(n,.05,.9,6000);hiss(n+.01,.24,.7,1500);tone(n,170,34,.28,.55,'triangle');tone(n,90,40,.2,.2,'square')},
 slam:n=>{hiss(n,.34,.7,700,'lowpass',mix,120);tone(n,95,28,.34,.6,'sine')}, thud:n=>{hiss(n,.14,.4,500);tone(n,80,36,.16,.4,'sine')},
 block:n=>{hiss(n,.05,.3,5200,'highpass');tone(n,520,330,.07,.12)}, grab:n=>{hiss(n,.08,.4,1200);tone(n,140,190,.08,.2)},
 special:n=>{tone(n,220,660,.16,.14,'sawtooth');hiss(n,.2,.2,1600,'bandpass',mix,3200)},
 super:n=>{tone(n,110,880,.5,.2,'sawtooth');tone(n+.05,165,1320,.5,.12,'square');hiss(n,.6,.3,400,'bandpass',mix,5000)},
 wave:n=>hiss(n,.5,.45,500,'bandpass',mix,1600), fire:n=>{hiss(n,.32,.45,900,'lowpass',mix,2800);tone(n,300,90,.2,.12,'sawtooth')},
 ko:n=>{hiss(n,.7,.8,1200,'lowpass',mix,90);tone(n,300,30,1,.4,'sawtooth')}, bell:n=>{tone(n,880,870,.7,.2,'triangle');tone(n,1318,1310,.5,.12,'sine')},
 start:n=>[330,440,660].forEach((f,i)=>tone(n+i*.08,f,f,.12,.12)), move:n=>tone(n,440,440,.05,.08), pick:n=>{tone(n,520,520,.06,.1);tone(n+.06,780,780,.1,.1)}, no:n=>tone(n,180,140,.12,.1)
};
function beep(k){if(!mute&&ac&&ac.state==='running')FX[k]?.(ac.currentTime)}

/* Music: four-bar chord loops. Numbers are semitones above A. "note:length" in sixteenths, "-" is a rest. */
const song=s=>{const o=[];for(const w of s.split(/[\s|]+/)){const [n,l]=w.split(':');o.push(n==='-'?null:[+n,+l]);for(let i=1;i<+l;i++)o.push(null)}return o};
const TRACKS={
 menu:{bpm:104,key:0,roots:[0,8,3,10],minor:[1,0,0,0],bass:'0...0...7...0.7.',kick:'x.......x.......',snare:'....x.......x...',hat:'..x...x...x...x.',
  lead:song('12:4 15:2 19:6 17:4 | 15:4 12:2 15:6 12:4 | 15:4 19:2 22:6 19:4 | 17:6 14:2 17:8 | 24:4 22:2 19:6 17:4 | 20:4 19:2 15:6 12:4 | 15:2 17:2 19:4 22:4 19:4 | 17:8 -:8')},
 pier:{bpm:148,key:0,roots:[0,8,10,7],minor:[1,0,0,0],bass:'0.0c0.0c0.0c0.7.',kick:'x...x...x...x.x.',snare:'....x.......x...',hat:'x.xxx.xxx.xxx.xx',
  lead:song('12:3 15:3 17:2 19:4 17:2 15:2 | 20:3 15:3 12:2 15:4 17:4 | 17:3 14:3 10:2 14:4 17:4 | 19:4 23:4 19:2 17:2 14:4 | 24:3 19:3 15:2 19:4 22:2 24:2 | 27:3 24:3 20:2 24:4 20:4 | 22:3 26:3 22:2 17:4 22:4 | 23:6 19:2 23:8')},
 market:{bpm:136,key:-2,roots:[0,5,8,7],minor:[1,1,0,0],bass:'0..0..0.7..7..c.',kick:'x..x..x.x..x....',snare:'....x..x....x..x',hat:'x.x.x.x.x.x.x.x.',
  lead:song('19:2 -:1 19:3 17:2 15:2 12:4 -:2 | 17:2 -:1 17:3 20:2 17:2 12:4 -:2 | 15:2 -:1 15:3 20:2 19:2 15:4 -:2 | 14:3 17:3 19:4 11:4 -:2 | 24:2 -:1 24:3 22:2 19:2 15:4 -:2 | 24:2 -:1 20:3 17:2 20:2 24:4 -:2 | 27:3 24:3 20:4 24:4 -:2 | 23:6 26:4 19:6')},
 cliff:{bpm:156,key:3,roots:[0,10,8,10],minor:[1,0,0,0],bass:'0.c.0.c.0.c.0.c.',kick:'x...x...x...x...',snare:'....x.......x.xx',hat:'..x...x...x...x.',
  lead:song('12:6 19:6 17:4 | 14:6 17:6 10:4 | 12:6 15:6 20:4 | 17:4 14:4 17:4 22:4 | 24:6 19:6 22:4 | 26:6 22:6 17:4 | 24:4 20:4 15:4 20:4 | 22:8 14:4 17:4')}
};
let track_=null,pos=0,due=0;
function music(name){if(track_===name)return;track_=name;pos=0;due=0}
setInterval(()=>{
 if(!ac||ac.state!=='running'||!track_||quiet||mute||document.hidden||window.paused_){due=0;return}
 const T=TRACKS[track_],s=60/T.bpm/4,hz=n=>110*2**((n+T.key)/12);if(!due||due<ac.currentTime)due=ac.currentTime+.05;
 while(due<ac.currentTime+.18){
  const i=pos%16,bar=Math.floor(pos/16)%4,r=T.roots[bar],b=T.bass[i],n=T.lead[pos%T.lead.length],full=pos>=64||track_==='menu',to=tunes;
  if(b!=='.')tone(due,hz(r+(b==='c'?12:+b)-(r>5?24:12)),hz(r+(b==='c'?12:+b)-(r>5?24:12)),s*1.7,.5,'triangle',to);
  if(T.kick[i]==='x')tone(due,150,42,.12,.8,'sine',to);
  if(T.snare[i]==='x')hiss(due,.13,.45,3200,'bandpass',to);
  if(T.hat[i]==='x')hiss(due,.035,.14,8000,'highpass',to);
  if(i%2===0){const c=[0,T.minor[bar]?3:4,7,12][(i/2+bar)%4];tone(due,hz(r+c+12),hz(r+c+12),s*1.4,.09,'square',to)}
  if(n&&full){tone(due,hz(n[0]+12),hz(n[0]+12),s*n[1]*.95,.2,'square',to);tone(due,hz(n[0]+12)*1.005,hz(n[0]+12)*1.005,s*n[1]*.95,.1,'sawtooth',to)}
  due+=s;pos++;
 }
},50);
