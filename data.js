// All the numbers that decide how the game plays. Change these to retune it.
const HP=100, ROUND_SECS=60, WINS=2, GRAV=.38, JUMPX=2.4, MAX_JUGGLE=4;

// su/act/rec: startup, active and recovery frames (60 a second).
// box: x0,x1,y0,y1 from the feet, facing right. level: low = block crouching, high = block standing.
// rank: a normal that lands can chain into any normal of a higher rank, or into a special. kb: knockback speed.
// launch: [away, up] knocks the victim off their feet. pose: name in POSES (art.js). tip: the limb that leaves a trail.
// over: passes above anyone ducking. under: passes below anyone in the air. Every special and super leaves one of them open.
const MOVES={
 jab:   {su:4,act:3,rec:9, dmg:5, stun:13,guard:10,kb:2.6,box:[6,45,-74,-57],level:'mid',react:'high',rank:1,tip:'h',over:1},
 hook:  {su:8,act:4,rec:16,dmg:9, stun:20,guard:13,kb:4.6,box:[6,47,-74,-48],level:'mid',react:'high',rank:3,tip:'h',step:2},
 hammer:{su:17,act:4,rec:16,dmg:11,stun:22,guard:14,kb:2.6,box:[4,42,-82,-30],level:'high',react:'duck',rank:0,tip:'h',step:1},
 cjab:  {su:4,act:3,rec:9, dmg:4, stun:13,guard:10,kb:2.6,box:[6,42,-50,-32],level:'mid',react:'mid',rank:1,tip:'h',low:1},
 upper: {su:6,act:5,rec:21,dmg:9, stun:20,guard:13,kb:3,  box:[0,32,-104,-38],level:'mid',react:'high',rank:4,tip:'h',launch:[.9,-6.9]},
 kick:  {su:7,act:4,rec:14,dmg:8, stun:18,guard:13,kb:3.8,box:[8,51,-66,-42],level:'mid',react:'mid',rank:2,tip:'f'},
 side:  {su:12,act:4,rec:18,dmg:12,stun:20,guard:15,kb:5.5,box:[8,58,-70,-42],level:'mid',react:'mid',rank:5,tip:'f',step:2.2,launch:[4.3,-2.9]},
 round: {su:14,act:4,rec:20,dmg:14,stun:22,guard:15,kb:4.5,box:[2,52,-90,-60],level:'mid',react:'high',rank:5,tip:'f',spin:1,launch:[2.5,-4]},
 low:   {su:5,act:3,rec:11,dmg:5, stun:14,guard:10,kb:2.6,box:[6,42,-16,0],level:'low',react:'low',rank:2,tip:'f',low:1},
 sweep: {su:8,act:4,rec:20,dmg:9, stun:18,guard:12,kb:3.4,box:[8,50,-15,0],level:'low',react:'low',rank:4,tip:'f',low:1,launch:[.7,-3.4]},
 slide: {su:8,act:12,rec:19,dmg:8,stun:18,guard:12,kb:3,  box:[0,38,-20,0],level:'low',react:'low',rank:4,tip:'f',low:1,rush:4,launch:[1.4,-3.4]},
 apunch:{su:4,act:9,rec:99,dmg:8, stun:18,guard:12,kb:3,  box:[0,34,-56,-20],level:'high',react:'duck',air:1,tip:'h'},
 akick: {su:6,act:12,rec:99,dmg:10,stun:20,guard:14,kb:3.6,box:[0,44,-46,-4],level:'high',react:'high',air:1,tip:'f'},
 throw: {su:5,act:2,rec:24,dmg:14,grab:36,toss:[3.4,-4.2]}
};
// Every fighter has the same four commands:
// s1: down, forward + punch.  s2: down, back + kick.  s3: down, down + punch.  su: down, down + kick with a full meter.
const FIGHTERS={
 brick:{name:'BRICK',blurb:'Dockside boxer. Hits hard up close.',walk:1.75,back:1.4,jump:7.8,pow:1.3,mass:1.05,size:1,stats:[4,3,3],sp:{
  s1:{label:'Dock Breaker',over:1,su:11,act:10,rec:18,dmg:13,guard:15,kb:5,stun:20,box:[4,50,-74,-40],level:'mid',react:'mid',rush:5.4,launch:[5.2,-3.4],tip:'h',glow:'#ffcf3f'},
  s2:{label:'Anvil Drop',hopAt:7,su:29,act:40,rec:99,dmg:12,guard:15,kb:3,stun:22,box:[0,42,-58,-4],level:'high',react:'duck',hop:[2.9,-5.6],slam:1,launch:[1,-4],tip:'f',lrec:12},
  s3:{label:'Rising Hook',over:1,su:4,act:16,rec:99,dmg:13,guard:14,kb:4,stun:20,box:[0,32,-106,-38],level:'mid',react:'high',hop:[1.5,-7],hopAt:4,inv:9,launch:[1.2,-7.2],tip:'h',lrec:18,glow:'#ffcf3f'},
  su:{label:'Shipwreck',over:1,su:8,act:52,rec:24,dmg:5,guard:14,kb:1.2,stun:26,box:[0,54,-80,-30],level:'mid',react:'high',rush:2.6,multi:[8,6],last:{dmg:13,launch:[6,-6]},tip:'h',inv:12,glow:'#ff7a3c'}}},
 mako:{name:'MAKO',blurb:'Reef diver. Controls the whole pier.',walk:1.85,back:1.55,jump:8,pow:.95,mass:.95,size:.98,stats:[3,4,3],sp:{
  s1:{label:'Riptide',under:1,su:13,act:2,rec:22,dmg:9,guard:15,kb:4,stun:20,level:'mid',react:'mid',proj:{kind:'wave',v:3.3,y:-20,r:15,life:130}},
  s2:{label:'Whirlpool',over:1,su:9,act:30,rec:14,dmg:5,guard:12,kb:1.4,stun:22,box:[-40,44,-70,-34],level:'mid',react:'mid',rush:2.7,multi:[3,9],last:{dmg:7,launch:[3,-5]},spins:1,tip:'f',glow:'#8ff0dd'},
  s3:{label:'Breaker',over:1,su:4,act:15,rec:99,dmg:12,guard:14,kb:4,stun:20,box:[0,38,-100,-30],level:'mid',react:'high',hop:[1.2,-6.8],hopAt:4,inv:9,launch:[1,-7],tip:'f',lrec:18,glow:'#8ff0dd'},
  su:{label:'Tidal Wave',under:1,su:14,act:2,rec:30,dmg:6,guard:16,kb:2.4,stun:26,level:'mid',react:'mid',inv:14,proj:{kind:'tide',v:3.4,y:-26,r:28,life:150,n:7,gap:6,last:{dmg:12,launch:[5,-6]}}}}},
 ember:{name:'EMBER',blurb:'Lamplighter. Fast, hot and fragile.',walk:2.2,back:1.85,jump:8.2,pow:0.94,mass:.85,size:.94,stats:[2,5,2],sp:{
  s1:{label:'Flare',over:1,su:10,act:2,rec:21,dmg:8,guard:13,kb:3.6,stun:18,level:'mid',react:'high',proj:{kind:'fire',v:4.8,y:-71,r:8,life:100}},
  s2:{label:'Comet Heel',hopAt:3,su:17,act:40,rec:99,dmg:11,guard:13,kb:3,stun:20,box:[0,44,-54,-4],level:'high',react:'duck',hop:[4,-4.6],slam:1,launch:[1.6,-4],tip:'f',lrec:10,glow:'#ff8a3c'},
  s3:{label:'Flashpoint',over:1,su:6,act:10,rec:24,dmg:12,guard:14,kb:4,stun:20,box:[-34,38,-112,0],level:'mid',react:'high',inv:8,launch:[1.4,-7.6],burst:1,glow:'#ff8a3c'},
  su:{label:'Lights Out',over:1,su:10,act:36,rec:26,dmg:9,guard:14,kb:2.4,stun:26,level:'mid',react:'high',inv:12,proj:{kind:'fire',v:5.6,y:-73,r:13,life:100,volley:[5,8],last:{dmg:13,launch:[5,-6]}}}}},
 tusk:{name:'TUSK',blurb:'Old whaler. Slow until he grabs you.',walk:1.4,back:1.1,jump:7.3,pow:0.95,mass:1.3,size:1.1,stats:[5,1,5],sp:{
  s1:{label:'Haul',su:7,act:4,rec:28,dmg:22,grab:52,toss:[4.4,-6]},
  s2:{label:'Keel Stomp',under:1,su:15,act:2,rec:22,dmg:9,guard:14,kb:3,stun:20,level:'low',react:'low',proj:{kind:'shock',v:3.6,y:-7,r:9,life:34,last:{launch:[.8,-5]}}},
  s3:{label:'Bull Charge',under:1,su:13,act:14,rec:22,dmg:14,guard:16,kb:5,stun:22,box:[0,46,-78,-34],level:'mid',react:'mid',rush:4.4,armor:1,launch:[5.6,-3.8],tip:'e',glow:'#fff1d6'},
  su:{label:'Deep Six',su:4,act:6,rec:34,dmg:32,grab:64,toss:[4,-9],inv:12}}},
 flint:{name:'FLINT',blurb:'Street scrapper. Never stops swinging.',walk:2,back:1.6,jump:7.9,pow:1.24,mass:.95,size:.97,stats:[3,4,2],sp:{
  s1:{label:'Scrap Rush',over:1,su:9,act:24,rec:18,dmg:4,guard:12,kb:1.2,stun:20,box:[0,48,-76,-36],level:'mid',react:'high',rush:3,multi:[4,6],last:{dmg:6,launch:[3.6,-3.4]},tip:'h',glow:'#9be04e'},
  s2:{label:'Curb Drop',hopAt:5,su:26,act:40,rec:99,dmg:11,guard:14,kb:3,stun:20,box:[0,42,-56,-4],level:'high',react:'duck',hop:[3.2,-5.2],slam:1,launch:[1,-3.6],tip:'f',lrec:11},
  s3:{label:'Headbutt',over:1,su:7,act:8,rec:22,dmg:13,guard:15,kb:5,stun:20,box:[0,42,-80,-36],level:'mid',react:'high',rush:4,inv:6,launch:[3.8,-3.8],tip:'e',glow:'#9be04e'},
  su:{label:'Last Orders',over:1,su:7,act:48,rec:24,dmg:5,guard:14,kb:1.1,stun:26,box:[0,54,-80,-30],level:'mid',react:'high',rush:3,multi:[8,5],last:{dmg:12,launch:[4.6,-5]},tip:'h',inv:12,glow:'#9be04e'}}},
 wren:{name:'WREN',blurb:'Rooftop acrobat. Hard to pin down.',walk:2.15,back:1.95,jump:8.5,pow:.98,mass:.82,size:.91,stats:[2,5,1],sp:{
  s1:{label:'Fan Cut',over:1,su:9,act:2,rec:20,dmg:7,guard:12,kb:3.2,stun:18,level:'mid',react:'high',proj:{kind:'blade',v:5.4,y:-72,r:7,life:80}},
  s2:{label:'Pinwheel',over:1,su:7,act:24,rec:13,dmg:5,guard:12,kb:1.2,stun:20,box:[-38,42,-72,-32],level:'mid',react:'mid',rush:3.4,multi:[3,7],last:{dmg:6,launch:[2.6,-4.4]},spins:1,tip:'f',glow:'#ffb7c9'},
  s3:{label:'Skylark',over:1,su:4,act:15,rec:99,dmg:11,guard:13,kb:4,stun:20,box:[0,38,-102,-30],level:'mid',react:'high',hop:[1.6,-7.2],hopAt:4,inv:10,launch:[1,-6.8],tip:'f',lrec:15,glow:'#ffb7c9'},
  su:{label:'Whole Flock',over:1,su:10,act:38,rec:22,dmg:6,guard:13,kb:1.8,stun:26,level:'mid',react:'high',inv:12,proj:{kind:'blade',v:6,y:-74,r:10,life:90,volley:[8,5],last:{dmg:10,launch:[4,-5]}}}}},
 sable:{name:'SABLE',blurb:'Night thief. Strikes from nowhere.',walk:2.05,back:1.8,jump:8.1,pow:1.13,mass:.9,size:.96,stats:[3,5,2],sp:{
  s1:{label:'Smoke Step',over:1,su:8,act:9,rec:16,dmg:11,guard:13,kb:4,stun:20,box:[0,46,-74,-38],level:'mid',react:'mid',rush:7,inv:12,launch:[3.4,-3.4],tip:'h',glow:'#b9a7e8'},
  s2:{label:'Gutter Snap',under:1,su:10,act:12,rec:20,dmg:10,guard:13,kb:3,stun:20,box:[0,42,-22,0],level:'low',react:'low',rush:4.6,low:1,launch:[1.2,-3.6],tip:'f',glow:'#b9a7e8'},
  s3:{label:'Moonhook',over:1,su:4,act:15,rec:99,dmg:12,guard:13,kb:4,stun:20,box:[0,36,-102,-34],level:'mid',react:'high',hop:[1.8,-6.8],hopAt:4,inv:9,launch:[1.1,-6.8],tip:'f',lrec:17,glow:'#b9a7e8'},
  su:{label:'Lights Gone',over:1,su:6,act:46,rec:24,dmg:5,guard:14,kb:1,stun:26,box:[-10,56,-82,-20],level:'mid',react:'high',rush:3.6,multi:[9,5],last:{dmg:11,launch:[3.6,-6]},tip:'h',inv:20,glow:'#b9a7e8'}}},
 oda:{name:'ODA',blurb:'Wandering monk. Patient and exact.',walk:1.55,back:1.45,jump:7.6,pow:0.9,mass:1.1,size:1,stats:[3,2,4],sp:{
  s1:{label:'Palm Wave',under:1,su:14,act:2,rec:20,dmg:10,guard:16,kb:5,stun:21,level:'mid',react:'mid',proj:{kind:'palm',v:2.5,y:-30,r:13,life:150}},
  s2:{label:'Temple Step',under:1,su:13,act:2,rec:20,dmg:9,guard:14,kb:3,stun:20,level:'low',react:'low',proj:{kind:'shock',v:3.8,y:-7,r:9,life:42,last:{launch:[.8,-4.6]}}},
  s3:{label:'Open Lotus',under:1,su:12,act:12,rec:22,dmg:12,guard:15,kb:5,stun:20,box:[-36,40,-104,0],level:'mid',react:'mid',inv:14,launch:[3,-4.6],burst:1,glow:'#ffe9a0'},
  su:{label:'Still Water',under:1,su:13,act:2,rec:28,dmg:7,guard:16,kb:2.4,stun:26,level:'mid',react:'mid',inv:14,proj:{kind:'palm',v:2.9,y:-28,r:28,life:160,n:6,gap:7,last:{dmg:12,launch:[4.6,-5]}}}}},
 vex:{name:'VEX',blurb:'Queen of the night market.',walk:1.9,back:1.7,jump:8,pow:0.96,mass:.95,size:1.02,stats:[4,4,3],sp:{
  s1:{label:'Bitter Kiss',over:1,su:11,act:2,rec:20,dmg:9,guard:15,kb:3.4,stun:21,level:'mid',react:'high',proj:{kind:'orb',v:3.9,y:-70,r:11,life:130}},
  s2:{label:'Coat Tails',over:1,su:8,act:30,rec:14,dmg:5,guard:13,kb:1.3,stun:22,box:[-42,46,-74,-30],level:'mid',react:'mid',rush:3,multi:[3,9],last:{dmg:8,launch:[3,-4.6]},spins:1,tip:'f',glow:'#e77aa8'},
  s3:{label:'Thorn Heel',over:1,su:4,act:15,rec:99,dmg:13,guard:14,kb:4,stun:20,box:[0,38,-102,-30],level:'mid',react:'high',hop:[1.4,-6.9],hopAt:4,inv:9,launch:[1,-7],tip:'f',lrec:17,glow:'#e77aa8'},
  su:{label:'Curtain Call',su:10,act:100,rec:22,dmg:13,guard:14,kb:2.2,stun:26,level:'mid',react:'high',inv:12,proj:{kind:'orb',v:4.8,y:-70,r:14,life:110,volley:[3,48],mix:-16,last:{dmg:16,launch:[4.4,-5.4]}}}}},
 warden:{name:'WARDEN',blurb:'Keeper of the light. Nobody has beaten him.',walk:1.5,back:1.2,jump:7.4,pow:0.92,mass:1.35,size:1.13,stats:[5,2,5],sp:{
  s1:{label:'Bulwark',under:1,su:14,act:14,rec:22,dmg:13,guard:16,kb:5,stun:22,box:[0,46,-80,-34],level:'mid',react:'mid',rush:4.6,armor:1,launch:[4.4,-3.8],tip:'e',glow:'#ffe9a0'},
  s2:{label:'Undertide',under:1,su:14,act:2,rec:21,dmg:10,guard:14,kb:3,stun:20,level:'low',react:'low',proj:{kind:'shock',v:4,y:-7,r:10,life:52,last:{launch:[.8,-4.8]}}},
  s3:{label:'Signal Fire',over:1,su:7,act:11,rec:24,dmg:14,guard:15,kb:4,stun:20,box:[-38,42,-116,0],level:'mid',react:'high',inv:9,launch:[1.6,-6.8],burst:1,glow:'#ffe9a0'},
  su:{label:'The Long Light',under:1,su:16,act:2,rec:30,dmg:6,guard:16,kb:2.2,stun:26,level:'mid',react:'mid',inv:16,proj:{kind:'orb',v:3.6,y:-25,r:28,life:150,n:8,gap:6,last:{dmg:13,launch:[5,-5.4]}}}}}
};
const ROSTER=Object.keys(FIGHTERS);
// How the computer plays at each level. think: frames between decisions. The rest are chances.
const LEVELS=[
 {name:'EASY',  think:34,block:.22,read:.6, combo:.12,special:.1, air:.15,idle:.45},
 {name:'NORMAL',think:20,block:.52,read:.8, combo:.45,special:.22,air:.45,idle:.18},
 {name:'HARD',  think:10,block:.8, read:.93,combo:.85,special:.32,air:.85,idle:.04}];
const KEYS={KeyW:[0,'u'],KeyA:[0,'l'],KeyS:[0,'d'],KeyD:[0,'r'],KeyF:[0,'p'],KeyG:[0,'k'],
 ArrowUp:[1,'u'],ArrowLeft:[1,'l'],ArrowDown:[1,'d'],ArrowRight:[1,'r'],KeyK:[1,'p'],KeyL:[1,'k']};
const W=384,H=216,STAGE=600,FLOOR=192;

/* ---------- Tournament: three circuits, each three rivals and a boss ---------- */
// skills: bosses use the same skills the player can learn. alt: wears the second outfit.
const TOUR=[
 {name:'PIER CIRCUIT',stage:0,foes:[
  {c:'flint',say:'FRESH FISH. MY FAVOURITE.'},{c:'ember',say:'TRY TO KEEP UP.'},{c:'brick',say:'I HAVE HIT HARDER THAN YOU. IT WAS A CRANE.'},
  {c:'tusk',boss:1,title:'KING OF THE PIER',say:'THE SEA TAKES EVERYONE. I JUST HELP.',skills:['skin']}]},
 {name:'MARKET CIRCUIT',stage:1,foes:[
  {c:'wren',say:'YOU LOOK UP TOO SLOWLY.'},{c:'sable',say:'CHECK YOUR POCKETS.'},{c:'mako',say:'DEEP WATER FOR YOU.'},
  {c:'vex',boss:1,title:'QUEEN OF THE MARKET',say:'EVERYTHING HERE HAS A PRICE, DARLING.',skills:['train','drain']}]},
 {name:'LIGHTHOUSE CIRCUIT',stage:2,foes:[
  {c:'oda',say:'BREATHE. THEN FALL.'},{c:'flint',alt:1,say:'REMEMBER ME? I TRAINED.',skills:['heavy','combo']},{c:'sable',alt:1,say:'NO ONE SEES THE SECOND CUT.',skills:['crit']},
  {c:'warden',boss:1,title:'KEEPER OF THE LIGHT',say:'I HAVE PUT OUT BRIGHTER THAN YOU.',skills:['iron','focus']}]}];
const FIGHTS=TOUR.flatMap((t,a)=>t.foes.map((f,n)=>({...f,a,n})));
// Skill tree. Each branch: 0 opens 1 and 2, either of those opens 3, and 3 opens 4.
const SKILLS=[
 {name:'STRIKING',col:'#ff6b4a',nodes:[
  ['heavy','HEAVY HANDS','PUNCHES AND KICKS DO 10 PERCENT MORE',1],['reach','LONG REACH','PUNCHES AND KICKS REACH FURTHER',1],['counter','PUNISHER','HIT THEM MID-SWING FOR MUCH MORE',1],
  ['combo','COMBO ARTIST','LONG COMBOS KEEP MORE OF THEIR POWER',1],['crit','CRITICAL EYE','1 HIT IN 8 DOES HALF AGAIN AND FLOORS THEM',2]]},
 {name:'DEFENCE',col:'#5cc0e8',nodes:[
  ['skin','THICK SKIN','TAKE 10 PERCENT LESS DAMAGE',1],['guard','SOLID GUARD','BLOCKED SPECIALS DO NOT HURT YOU',1],['rise','QUICK RISE','GET UP FROM THE FLOOR FASTER',1],
  ['wind','SECOND WIND','ONCE A ROUND, HEAL WHEN NEARLY BEATEN',1],['iron','IRON BODY','SHRUG OFF ONE HIT EVERY 8 SECONDS',2]]},
 {name:'SPIRIT',col:'#8fe0a0',nodes:[
  ['focus','FOCUS','THE SUPER METER FILLS 30 PERCENT FASTER',1],['train','DRILLED','SPECIAL MOVES DO 12 PERCENT MORE',1],['ready','HEAD START','START EACH ROUND WITH HALF A METER',1],
  ['drain','LIFE DRAIN','SPECIAL MOVES HEAL YOU A LITTLE',1],['over','OVERDRIVE','SUPERS DO 30 PERCENT MORE',2]]}];
const NEEDS=[[],[0],[0],[1,2],[3]];
