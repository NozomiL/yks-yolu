// Bütün çizimler: simgeler 10x10 bit haritası, sahne tek tuvale kare kare.
const IK={
mat:'..........|.##....#..|.##...##..|.....##...|....##....|...##.....|..##..##..|..#...##..|..........|..........',
geo:'..........|....##....|....##....|...#..#...|...#..#...|..#....#..|..#....#..|.#......#.|.########.|..........',
prob:'..........|.#...####.|###.....#.|.#.....#..|......####|..........|####......|......####|####......|..........',
fiz:'.....##...|....##....|...##.....|..##......|.#######..|....###...|...##.....|..##......|.##.......|.#........',
kim:'...####...|....##....|....##....|....##....|...#..#...|..#....#..|..######..|.########.|.########.|..######..',
biy:'.......##.|....#####.|...######.|..###.###.|..##.####.|..#.####..|..#####...|.#........|.#........|..........',
tur:'..........|.###..###.|#...##...#|#.#.##.#.#|#...##...#|#.#.##.#.#|#...##...#|#...##...#|.########.|..........',
sos:'...####...|..#.##.#..|.#..##..#.|.########.|.#..##..#.|.#..##..#.|.########.|..#.##.#..|...####...|..........',
den:'....##....|....##....|...####...|##########|.########.|..######..|..######..|.###..###.|.##....##.|..........',
tek:'..####....|.#....#.#.|#......##.|#.....###.|#.........|.........#|.###.....#|.##......#|.#.#....#.|....####..',
acik:'..........|....##....|..######..|##########|..######..|..#....##.|..#....##.|..######..|........#.|..........',
ev:'....##....|...####...|..######..|.########.|##########|.##.##.##.|.##....##.|.##.##.##.|.##.##.##.|..........',
harita:'##......##|####..####|##.####..#|#..#..#..#|#..#..#..#|#..#..#..#|#..#..#..#|#..####.##|####..####|##......##',
menu:'..........|.##.#####.|.##.#####.|..........|.##.#####.|.##.#####.|..........|.##.#####.|.##.#####.|..........',
grafik:'..........|.......##.|.......##.|....##.##.|....##.##.|.##.##.##.|.##.##.##.|.##.##.##.|##########|..........',
kural:'.########.|.#......#.|.#.####.#.|.#......#.|.#.####.#.|.#......#.|.#.##...#.|.#......#.|.########.|..........',
ayar:'....##....|.#.####.#.|..######..|.###..###.|####..####|####..####|.###..###.|..######..|.#.####.#.|....##....',
soru:'..#####...|.##...##..|......##..|.....##...|....##....|....##....|..........|....##....|....##....|..........',
ses:'....#.....|...##..#..|####...#.#|####.#..#.|####.#..#.|####.#..#.|####...#.#|...##..#..|....#.....|..........',
ok:'.#........|.###......|.#####....|.#######..|.########.|.#######..|.#####....|.###......|.#........|..........',
bayrak:'.##.......|.#######..|.########.|.#######..|.########.|.#######..|.##.......|.##.......|.##.......|####......',
kupa:'.########.|#.######.#|#.######.#|#.######.#|.#.####.#.|..######..|....##....|....##....|...####...|..######..',
kilit:'...####...|..##..##..|..##..##..|.########.|.########.|.###..###.|.###..###.|.########.|.########.|..........',
ay:'...###....|..##......|.##.......|.##.......|.##.......|.##.......|.###....#.|..#######.|...####...|..........'};
for(const [a,b] of [['amat','mat'],['afiz','fiz'],['akim','kim'],['abiy','biy']])IK[a]=IK[b];
const simge=(ad,renk='currentColor',ek='')=>{let y='';(IK[ad]||IK.soru).split('|').forEach((s,j)=>{for(const m of s.matchAll(/#+/g))y+=`M${m.index} ${j}h${m[0].length}v1h-${m[0].length}z`});return `<svg viewBox="0 0 10 10" aria-hidden="true" ${ek}><path fill="${renk}" d="${y}"/></svg>`};
const kutucuk=ok=>`<svg viewBox="0 0 12 12" aria-hidden="true"><path fill="#33202a" d="M1 0h10v1h1v10h-1v1h-10v-1h-1v-10h1z"/><path fill="${ok?'#2f7d3b':'#fff'}" d="M2 2h8v8h-8z"/>${ok?'<path fill="#fff" d="M8 3h2v2h-1v1h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-2h2v1h2v-1h1v-1h1z"/>':''}</svg>`;
const dugum=(tip,ik)=>{const c={gecti:'#2f7d3b',simdi:'#ffc93c',son:'#c8352b'}[tip]||'#fff3d6';return `<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="#33202a" d="M3 0h10v1h2v2h1v10h-1v2h-2v1h-10v-1h-2v-2h-1v-10h1v-2h2z"/><path fill="${c}" d="M3 2h10v1h1v10h-1v1h-10v-1h-1v-10h1z"/><path fill="#0002" d="M2 11h12v2h-1v1h-10v-1h-1z"/><g transform="translate(3 3)">${simge(ik,tip==='gecti'||tip==='son'?'#fff':'#33202a','width="10" height="10"')}</g></svg>`};

const ORS='..............|..............|KKKKKKKKKKKKK.|KBBBBBBBBBBAK.|.KAAAAAAAACK..|..KKAAAACKK...|....KAAACK....|....KAAACK....|...KKAAACKK...|..KBAAAAAACK..|..KAAAAACCCK..|..KKKKKKKKKK..';
const BOBIN='......KK......|.....KWWK.....|..KKKKKKKKKK..|..KBBBAAACCK..|...KKKKKKKK...|..KBBBAAACCK..|...KKKKKKKK...|..KBBBAAACCK..|...KKKKKKKK...|..KBBBAAACCK..|..KKKKKKKKKK..|.....KWWK.....';
const KILIC='..........KKKK|.........KWBBK|........KWBAK.|.......KWBAK..|......KWBAK...|.KK..KWBAK....|.KRKKWBAK.....|..KRRBAK......|...KRRK.......|..KRKKRK......|.KRK..KRK.....|.KK....KK.....';
const TAC='..............|K.....KK.....K|KK...KBBK...KK|KBK..KBAK..KAK|KBBK.KBAK.KACK|KBABKBAAAKAACK|KBAAAAAAAAAACK|KBAARAAAARAACK|KBAAAAAAAAAACK|KBBAAAAAAACCCK|KKKKKKKKKKKKKK|..............';
const SIMSEK='.......KKKKKK.|......KBBAAK..|.....KBBAAK...|....KBBAAK....|...KBBAAKKKK..|..KBBAAAAAAK..|..KKKKBAACK...|.....KBACK....|....KBACK.....|....KACK......|...KACK.......|...KKK........';
const YUREK='..............|..KKKK..KKKK..|.KBBAAKKAAAAK.|KBWWAAAAAAAACK|KBWAAAAAAAAACK|KBAAAAAAAAAACK|.KAAAAAAAAACK.|..KAAAAAAACK..|...KAAAAACK...|....KAAACK....|.....KACK.....|......KK......';
const NOVA='......KK......|.KK..KBBK..KK.|.KRK.KBBK.KRK.|..KRKBWWBKRK..|...KBAWWABK...|KKKBAWWWWABKKK|KBBWWWWWWWWBBK|KKKBAWWWWABKKK|...KBAWWABK...|..KRKBWWBKRK..|.KRK.KBBK.KRK.|.KK..KBBK..KK.';
const KALKAN='.KKKKKKKKKKKK.|.KBBAAAAAACCK.|.KBAAAWWAAACK.|.KBAAAWWAAACK.|.KBAWWWWWWACK.|.KBAAWWWWAACK.|.KBAAWWWWAACK.|.KBAWWAAWWACK.|..KAAAAAAACK..|...KAAAAACK...|....KAAACK....|.....KKKK.....';
const ELMAS='..............|...KKKKKKKK...|..KWBBAABBCK..|.KWBBAAAABBCK.|KKKKKKKKKKKKKK|KWBBAAAAAACCCK|.KBBAAAAAACCK.|..KBBAAAACCK..|...KBAAAACK...|....KBAACK....|.....KBCK.....|......KK......';
// [çizim, ana, açık, koyu, süs]
const ROZET=[[ORS,'#7d8794','#b3bcc7','#525b68',''],[BOBIN,'#c8703a','#f0a873','#8f4420',''],[KILIC,'#b9c4cf','#e6eef4','#8391a0','#8a4a26'],[TAC,'#ffc93c','#ffe78f','#d08e12','#c8352b'],[KALKAN,'#2fa866','#86e0a8','#1b7043',''],[YUREK,'#d1304a','#ff8a9a','#8c1734',''],[ELMAS,'#58b9f2','#b5e4ff','#2459b3',''],[SIMSEK,'#ffe14a','#fffbd0','#f29b1d',''],[NOVA,'#ff6b4a','#ffb347','','#d6407f']];
const rozet=n=>{const [g,A,B,C,R]=ROZET[n],k={A,B,C,R,K:'#33202a',W:'#fff'};return `<svg viewBox="0 0 14 12" aria-hidden="true" class="rozet">${g.split('|').map((s,y)=>[...s.matchAll(/([A-Z])\1*/g)].map(m=>`<path fill="${k[m[1]]}" d="M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z"/>`).join('')).join('')}</svg>`};

const az=matchMedia('(prefers-reduced-motion:reduce)');
function saatRengi(h){return h<6||h>=20?{g:['#141b45','#232d66','#3a4488'],yer:'#2b5f45',uz:'#1f3f55',gece:1}:h<8?{g:['#f29b7f','#f7bd8b','#ffe0a3'],yer:'#5aa556',uz:'#7d8f8a'}:h<17?{g:['#4fb1e3','#7ccbee','#b5e4f2'],yer:'#62b34f',uz:'#7fb79b'}:{g:['#d9614f','#f0925c','#ffc97a'],yer:'#4b8f4a',uz:'#7b5e78'}}
function kisi(c,x,y,f,yuru){
  const r=(a,b,w,h,k)=>{c.fillStyle=k;c.fillRect(x+a,y+b,w,h)};
  r(2,0,6,2,'#3a2218');r(1,1,2,4,'#3a2218');r(3,2,5,4,'#f1bb8e');r(6,3,1,1,'#33202a');r(2,6,6,5,'#c8352b');r(0,6,2,5,'#ffc93c');r(0,7,1,3,'#d89a1c');r(6,7,2,3,'#f1bb8e');
  const a=yuru?f%2:0;r(2+a,11,2,3,'#24406e');r(6-a,11,2,3,'#24406e');r(2+a,14,3,1,'#33202a');r(6-a,14,3,1,'#33202a');
}
function kedi(c,x,y,f){const r=(a,b,w,h,k)=>{c.fillStyle=k;c.fillRect(x+a,y+b,w,h)};r(0,3,7,4,'#33202a');r(5,1,4,4,'#33202a');r(5,0,1,1,'#33202a');r(8,0,1,1,'#33202a');r(8,2,1,1,'#ffc93c');r(-1,f%4<2?0:1,1,4,'#33202a')}
function agac(c,x,y,g){c.fillStyle='#6b4226';c.fillRect(x+5,y+14,4,9);c.fillStyle=g?'#1f5a44':'#2f7d3b';c.fillRect(x,y+5,14,8);c.fillRect(x+2,y+1,10,14);c.fillStyle=g?'#2b7356':'#57a845';c.fillRect(x+3,y+2,5,4);c.fillRect(x+1,y+7,4,3)}
// o: {x:0..1 yol konumu, icerde, kitap, hepsi, saat}
function sahneCiz(c,f,o){
  const W=180,H=104,r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)},s=saatRengi(o.saat);
  if(o.icerde)return icerisi(c,f,o,r,W,H,s);
  s.g.forEach((k,i)=>r(0,i*26,W,30,k));
  if(s.gece){for(let i=0;i<34;i++)if((i+(f>>2))%9)r((i*47)%W,(i*29)%62,1,1,'#fff');r(132,18,12,12,'#fff3d6');r(136,16,10,10,s.g[0])}
  else{r(130,o.saat<8||o.saat>=17?46:20,14,14,'#fff0a8');r(132,o.saat<8||o.saat>=17?44:18,10,18,'#fff0a8')}
  if(!s.gece)for(const [bx,by] of [[20,24],[90,32],[150,14]]){const x=((bx+f*.25)%(W+40)-30)|0;r(x,by,24,5,'#fff');r(x+5,by-4,12,5,'#fff')}
  c.fillStyle=s.uz;for(let x=0;x<W;x+=4){const h=14+Math.round(8*Math.sin(x/19)+5*Math.sin(x/8));c.fillRect(x,78-h,4,h+4)}
  r(0,76,W,28,s.yer);for(let i=0;i<30;i++)r((i*37)%W,79+(i*13)%8,2,1,'#0002');
  r(0,88,W,12,'#c99a62');r(0,88,W,2,'#a87a47');for(let i=0;i<22;i++)r((i*31)%W,91+(i*7)%7,3,1,'#a87a47');r(0,100,W,4,s.yer);
  agac(c,58,58,s.gece);agac(c,96,56,s.gece);agac(c,76,60,s.gece);
  // ev
  r(8,54,38,34,'#f0d9a8');r(8,84,38,4,'#b98a5a');for(let i=0;i<9;i++)r(4+i*2,54-i*2,46-i*4,2,i%2?'#a92c24':'#c8352b');r(36,36,5,12,'#8a5a3c');
  r(27,67,11,21,'#6b4226');r(28,68,9,20,'#8a5a3c');r(35,78,1,2,'#ffc93c');r(13,63,10,10,'#33202a');r(14,64,8,8,s.gece?'#ffd977':'#a9dcef');r(17,64,1,8,'#33202a');
  if(!az.matches)for(let i=0;i<3;i++){const q=(f/3+i*6)%18;r(37+(q/4|0),(32-q)|0,3,3,'#ffffffaa')}
  // kütüphane
  r(128,50,48,38,'#e7dcc6');r(124,46,56,5,'#b9a582');for(let i=0;i<7;i++)r(126+i*4,45-i*2,52-i*8,2,'#d3c2a0');r(124,86,56,3,'#b9a582');
  for(const x of [131,141,161,171]){r(x,52,4,34,'#fff8e8');r(x+3,52,1,34,'#c9b893')}r(148,62,10,26,'#33202a');r(149,63,8,25,s.gece?'#ffd977':'#7a4a2c');r(144,54,18,5,'#16706c');for(let i=0;i<5;i++)r(146+i*3,56,2,1,'#fff');
  if(o.x<.3)kedi(c,50,81,f);
  if(o.hepsi)for(let i=0;i<14;i++){const a=(f*2+i*13)%60;r((20+i*11+Math.sin(i+f/9)*3)|0,a,2,2,['#c8352b','#ffc93c','#fff','#2459b3'][i%4])}
  const px=26+Math.round(o.x*118);kisi(c,px,74+(o.yuru&&f%2?-1:0),f,o.yuru);
}
function icerisi(c,f,o,r,W,H,s){
  r(0,0,W,H,'#7d4c30');for(let y=0;y<78;y+=13)r(0,y,W,1,'#693d26');r(0,78,W,26,'#4d2c20');for(let x=0;x<W;x+=22)r(x,78,1,26,'#3b2018');
  r(72,14,38,34,'#33202a');s.g.forEach((k,i)=>r(74,16+i*10,34,10,k));r(90,16,2,30,'#33202a');r(74,30,34,2,'#33202a');
  const kr=['#c8352b','#2459b3','#ffc93c','#2f7d3b','#fff3d6','#a3306b','#16706c'];
  for(const bx of [6,122]){r(bx,8,52,70,'#33202a');for(let j=0;j<4;j++){r(bx+3,11+j*17,46,14,'#4d2c20');let x=bx+4;for(let i=0;x<bx+46;i++){const w=2+(i*7+j*3)%3,h=8+(i*5+j)%5;r(x,25+j*17-h,w,h,kr[(i*3+j*2+bx)%7]);x+=w+((i+j)%6?0:2)}}}
  r(48,74,84,5,'#d89a5b');r(48,79,84,3,'#a86d3a');r(52,82,5,18,'#a86d3a');r(123,82,5,18,'#a86d3a');
  r(112,56,2,18,'#33202a');r(105,52,14,6,'#2f7d3b');c.fillStyle='#ffe9a044';c.beginPath();c.moveTo(106,58);c.lineTo(118,58);c.lineTo(128,74);c.lineTo(94,74);c.fill();
  kisi(c,84,60,0,0);r(82,74,16,5,'#d89a5b');r(80,70,18,4,'#fff');r(89,70,1,4,'#c9b893');r(82,71+(f>>2)%2,5,1,'#6d4f4b');
  const n=Math.min(12,o.kitap);for(let i=0;i<n;i++)r(54+(i%2),71-i*3,18,3,kr[i%7]);
  if(o.hepsi)for(let i=0;i<16;i++)r((i*23+f)%W,(f*2+i*17)%80,2,2,kr[i%7]);
}

// AYT kapısı. o: {oran:0 kapalı..1 açık, n yanan lamba, top}
const HARF={A:'.###.|#...#|#...#|#####|#...#|#...#|#...#',Y:'#...#|#...#|.#.#.|..#..|..#..|..#..|..#..',T:'#####|..#..|..#..|..#..|..#..|..#..|..#..'};
function kapiCiz(c,f,o){
  const W=180,H=120,r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
  ['#170d2e','#21133f','#2e1a52','#43246a'].forEach((k,i)=>r(0,i*26,W,28,k));
  for(let i=0;i<40;i++)if((i+(f>>2))%8)r((i*53)%W,(i*31)%78,1,1,i%5?'#fff':'#ffc93c');
  if(o.oran){const a=.1+.16*o.oran;for(let i=0;i<8;i++){const t=(i-3.5)*24+Math.sin(f/9+i)*4;c.fillStyle=`rgba(255,217,119,${a})`;c.beginPath();c.moveTo(84,70);c.lineTo(96,70);c.lineTo(90+t*2.4+9,0);c.lineTo(90+t*2.4-9,0);c.fill()}}
  r(0,100,W,20,'#2b2148');for(let i=0;i<26;i++)r((i*41)%W,102+(i*7)%16,3,1,'#3b2f61');
  // taş gövde
  r(44,30,92,72,'#33202a');r(46,32,88,70,'#8a7fa6');r(50,24,80,8,'#33202a');r(52,26,76,6,'#a89cc4');
  for(let y=36;y<100;y+=8)for(const x of [46,122]){r(x,y,12,1,'#5d5280');r(x+((y>>3)%2?3:8),y-7,1,7,'#5d5280')}
  r(58,40,64,62,'#33202a');
  // içerisi
  ['#fff6d0','#ffe78f','#ffc93c','#f29b1d'].forEach((k,i)=>r(60+i*2,42+i*2,60-i*4,60-i*2,k));r(72,54,36,48,'#ffe78f');r(80,62,20,40,'#fff6d0');
  // iki kanat yana kayar
  const w=Math.round(30*(1-o.oran));
  if(w)for(const x of [60,120-w]){r(x,42,w,60,'#6b4226');for(let i=5;i<w;i+=8)r(x+i,42,1,60,'#4d2c20');for(const y of [50,88])r(x,y,w,4,'#7d8794');r(x===60?x+w-1:x,42,1,60,'#33202a')}
  if(!o.oran){r(84,62,12,3,'#33202a');r(84,62,3,9,'#33202a');r(93,62,3,9,'#33202a');r(80,70,20,16,'#33202a');r(82,72,16,12,'#ffc93c');r(82,81,16,3,'#d08e12');r(89,75,2,5,'#33202a')}
  // tabela
  r(66,8,48,18,'#33202a');r(68,10,44,14,o.oran?'#c8352b':'#5d5280');
  [...'AYT'].forEach((h,i)=>HARF[h].split('|').forEach((s,y)=>[...s].forEach((p,x)=>p==='#'&&r(75+i*11+x*1.6|0,13+y,2,1,o.oran?'#fff':'#c9bfe0'))));
  // her konu bir lamba: sol sütun, üst kiriş, sağ sütun
  for(let i=0;i<o.top;i++){const b=Math.ceil(o.top/3),k=i/b|0,j=i%b,x=k===0?49:k===1?62+j*12:125,y=k===0?88-j*11:k===1?33:44+j*11,yan=i<o.n;
    r(x,y,6,6,'#33202a');r(x+1,y+1,4,4,yan?((f+i*3)%16<2?'#fff':'#ffc93c'):'#4a4066');if(yan)r(x+1,y+1,2,2,'#fff6d0')}
  for(let i=0;i<3;i++)r(54-i*4,102+i*5,72+i*8,5,['#a89cc4','#8a7fa6','#6f648f'][i]);
  c.save();c.translate(o.oran?79:18,o.oran?77-(f%8<4?0:1):79);c.scale(2,2);kisi(c,0,0,f,0);c.restore();
  if(o.oran===1)for(let i=0;i<22;i++)r((i*37+Math.sin(i+f/8)*4)%W|0,(f*2+i*19)%H,2,2,['#c8352b','#ffc93c','#fff','#2459b3','#2fa866'][i%5]);
}

// Yol: aşağıdan yukarı kıvrılan tek yol. t durak sırasıdır; -1 ev, n-1 son durak, üstü kampüs.
const YOL_A=36,YOL_UST=124,YOL_ALT=64,yolBoy=n=>YOL_UST+YOL_ALT+YOL_A*n;
const yolYer=(t,n)=>({x:90-64*Math.cos(Math.PI/4+t*Math.PI/2)*(t>n-1?Math.max(0,1-(t-n+1)/1.6):1),y:yolBoy(n)-YOL_ALT-YOL_A*(t+1)});
const BOLGE=[['#62b34f','#57a845'],['#3c8a48','#2f7d3b'],['#ecd79a','#d8bd78'],['#2a2f66','#3a4488'],['#e6eff5','#c4d6e2'],['#5a3570','#75488c']];
function yolCiz(c,n,yer){
  const W=180,H=yolBoy(n),r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x|0,y|0,w,h)},z=(i,m)=>{const s=Math.sin(i*127.1+m*311.7)*43758.5453;return s-Math.floor(s)};
  const bol=y=>Math.max(0,Math.min(5,Math.floor((H-y)/H*6)));
  for(let y=0;y<H;y+=2){const b=bol(y);r(0,y,W,2,BOLGE[b][0]);const u=bol(y-14);if(u!==b){const p=(H-y)/H*6%1;for(let x=0;x<W;x+=4)if(z(x,y)<(p-.7)*3)r(x,y,4,2,BOLGE[u][0])}}
  for(let i=0;i<H/3;i++){const y=z(i,1)*H,b=bol(y);r(z(i,2)*W,y,b===3?1:3,b===3?1:2,b===3&&i%3?'#ffd977':BOLGE[b][1])}
  // deniz iki kenarda
  for(let y=0;y<H;y+=2)if(bol(y)===2&&bol(y-20)===2&&bol(y+20)===2){const a=13+Math.round(5*Math.sin(y/17)),e=11+Math.round(5*Math.cos(y/23));for(const [x,w,k] of [[0,a+3,'#fff'],[0,a,'#4fb1e3'],[W-e-3,e+3,'#fff'],[W-e,e,'#4fb1e3']])r(x,y,w,2,k)}
  // süsler: yoldan uzak durur
  const cam=(x,y,k)=>{r(x+5,y+15,3,5,'#4d2c20');[[4,0,5],[3,3,7],[2,6,9],[1,9,11],[0,12,13]].forEach(([a,b,w],i)=>{r(x+a,y+b,w,4,i%2?'#1f5a44':'#2b7356');if(k)r(x+a,y+b,w,1,'#fff')})};
  const palmiye=(x,y)=>{r(x+6,y+6,2,15,'#8a5a3c');r(x+1,y+3,12,3,'#2f7d3b');r(x+3,y,4,4,'#57a845');r(x+8,y,4,4,'#57a845');r(x,y+5,3,3,'#2f7d3b');r(x+11,y+5,3,3,'#2f7d3b')};
  const evcik=(x,y,k)=>{r(x+1,y+7,14,11,'#33202a');r(x+2,y+8,12,9,'#f0d9a8');for(let i=0;i<4;i++)r(x+i*2-1,y+6-i*2,18-i*4,2,k);r(x+6,y+11,4,6,'#6b4226');r(x+11,y+10,2,3,'#a9dcef')};
  const bina=(x,y,h,i)=>{r(x,y+26-h,15,h,'#141b45');r(x+1,y+27-h,13,h-1,'#4a5599');for(let a=0;a<3;a++)for(let b=0;b<(h-6)/5;b++)r(x+3+a*4,y+30-h+b*5,2,3,z(i+a,b)<.62?'#ffd977':'#2a2f66')};
  const direk=(x,y)=>{r(x+6,y,2,24,'#b3bcc7');r(x+1,y+4,12,2,'#b3bcc7');r(x+3,y+9,8,1,'#b3bcc7');r(x+4,y+18,6,1,'#b3bcc7');r(x+3,y+23,8,1,'#b3bcc7');r(x+1,y+6,1,2,'#ffc93c');r(x+12,y+6,1,2,'#ffc93c')};
  const kaya=(x,y,k)=>{r(x+1,y+4,11,6,'#33202a');r(x+3,y+2,7,8,'#33202a');r(x+2,y+5,9,4,'#8391a0');r(x+4,y+3,5,3,k?'#fff':'#b3bcc7')};
  for(let i=0,y=H-34;y>YOL_UST-10;y-=23,i++)for(let s=0;s<2;s++){
    const b=bol(y),t=(H-YOL_ALT-(y+12))/YOL_A-1,x=(s?92:0)+z(i,s+5)*74,q=z(i,s+9);
    if([-.35,0,.35].some(f=>Math.abs(yolYer(t+f,n).x-(x+7))<21)||(b===2&&(x<20||x>146)))continue;
    if(b===0)q<.3?evcik(x,y,['#c8352b','#2459b3','#d08e12'][i%3]):q<.75?agac(c,x|0,y|0,0):(r(x,y+16,2,4,'#2f7d3b'),r(x-1,y+13,4,4,'#fff'),r(x,y+14,2,2,'#ffc93c'));
    else if(b===1)q<.45?cam(x|0,y|0,0):q<.88?agac(c,x|0,y|0,1):(r(x+2,y+15,3,4,'#fff3d6'),r(x,y+11,7,4,'#c8352b'),r(x+2,y+12,1,1,'#fff'),r(x+5,y+13,1,1,'#fff'));
    else if(b===2)q<.6?palmiye(x|0,y|0):q<.8?kaya(x|0,y+8|0,0):(r(x+6,y+8,1,12,'#33202a'),r(x,y+6,13,3,'#c8352b'),r(x+2,y+4,9,2,'#fff'),r(x+4,y+2,5,2,'#c8352b'));
    else if(b===3)q<.68?bina(x|0,y|0,16+(z(i,3)*11|0),i):direk(x|0,y|0);
    else if(b===4)q<.6?cam(x|0,y|0,1):q<.85?kaya(x|0,y+8|0,1):(r(x+2,y+10,9,9,'#33202a'),r(x+3,y+11,7,7,'#fff'),r(x+3,y+4,7,7,'#33202a'),r(x+4,y+5,5,5,'#fff'),r(x+5,y+7,1,1,'#33202a'),r(x+7,y+7,1,1,'#33202a'),r(x+6,y+8,3,1,'#f29b1d'));
    else q<.5?kaya(x|0,y+8|0,0):direk(x|0,y|0);
  }
  // yol: önce kenar, sonra gövde; geçilen kısım altın
  const son=n-1+(YOL_UST-62)/YOL_A,bas=(d,t,k)=>{const p=yolYer(t,n),x=p.x|0,y=p.y|0;c.fillStyle=k;c.fillRect(x-d,y-d+3,2*d,2*d-6);c.fillRect(x-d+3,y-d,2*d-6,2*d);c.fillRect(x-d+1,y-d+1,2*d-2,2*d-2)};
  for(let t=-1;t<=son;t+=.03)bas(9,t,'#33202a');
  for(let t=-1;t<=son;t+=.03)bas(7,t,t<=yer?'#ffc93c':'#c99a62');
  for(let t=-1;t<=son;t+=.14){const p=yolYer(t,n);r(p.x-1,p.y-1,3,2,t<=yer?'#fff0a8':'#a87a47')}
  // ev
  const e=yolYer(-1,n);evcik(e.x-26|0,e.y-12|0,'#c8352b');r(e.x-9,e.y+4,6,3,'#ffc93c');
  // zirve: kampüs
  for(let i=0;i<46;i++)r(z(i,7)*W,z(i,8)*44,1,1,i%4?'#fff':'#ffc93c');
  r(28,62,124,4,'#33202a');r(34,26,112,38,'#33202a');r(36,28,108,34,'#e7dcc6');for(let i=0;i<8;i++)r(32+i*7,27-i*2,116-i*14,2,i%2?'#a89cc4':'#c9bfe0');
  for(const x of [42,56,70,106,120,134]){r(x,32,5,29,'#fff8e8');r(x+4,32,1,29,'#c9b893')}
  r(80,34,20,28,'#33202a');r(82,36,16,26,'#ffd977');r(89,36,2,26,'#33202a');r(89,0,2,14,'#33202a');r(91,1,14,8,'#c8352b');r(95,3,5,4,'#fff');r(24,60,132,3,'#b9a582');
  SIMSEK.split('|').forEach((s,j)=>[...s].forEach((h,i)=>{if(h!=='.')r(83+i,14+j,1,1,h==='K'?'#33202a':'#ffe14a')}));
}
const yolcuCiz=(c,f,yuru)=>{c.clearRect(0,0,26,24);c.fillStyle='#0004';c.fillRect(3,20,12,3);kisi(c,3,5+(yuru&&f%2?-1:0),f,yuru);kedi(c,16,15,f)};
