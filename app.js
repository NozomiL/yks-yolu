{
const $=s=>document.querySelector(s), ekran=$('#ekran');
const es=v=>String(v).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const bugunKi=()=>{const t=new Date();return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`};
const GUN=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'],AY=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
const KISA=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
const tarih=d=>+d.slice(8,10)+' '+AY[+d.slice(5,7)-1];
const DERS={mat:'Matematik',geo:'Geometri',fiz:'Fizik',kim:'Kimya',biy:'Biyoloji',tur:'Türkçe',sos:'Sosyal',den:'Deneme',tek:'Tekrar',acik:'Açık öğretim',amat:'AYT matematik',afiz:'AYT fizik',akim:'AYT kimya',abiy:'AYT biyoloji'};
const HOCA={mat:'Eyüp B.',geo:'Eyüp B.',fiz:'Altuğ Güneş',kim:'Ferrum',biy:'Biosem',tur:'Emek Taştan'};
const RUTIN={
 paragraf:['Paragraf: 20 soru','Limit ya da Apotemi. Süre tut, yanlışını işaretle.'],
 tekrar:['Tekrar ve yanlışlar',''],
 tekrar45:['Tekrar ve yanlışlar',''],
 yanlis:['Yanlış defteri','Son denemelerde kaçan soruları kapatıp yeniden çöz.'],
 deneme:['TYT denemesi','165 dakika, tek oturuş. Mümkünse 10.15\'te başla, sınav saati.'],
 aytdeneme:['AYT denemesi','180 dakika: matematik ve fen. Çalışmadığın konuyu boş geç. Mümkünse 10.15\'te başla.'],
 analiz:['Deneme analizi','Beş adım: kör tur, anahtar, sebep, yeniden çöz, reçete.'],
 acik:['Açık öğretim sınavına çalış','Önce geçme notuna en uzak olduğun ders.']};
const BIRIM=Object.fromEntries(UNITS.map(u=>[u.id,u])), ISLER=isler(UNITS), HEPSI=Object.values(ISLER).flat();
const KEY='yksyolu1';
const birimler=()=>UNITS.filter(u=>!(D.ayar.hizli&&HIZLI.includes(u.id)&&HEPSI.some(i=>i.u===u.id&&!bittiMi(i.id)))), kalanDk=()=>{const b=new Set(birimler().map(u=>u.id));return HEPSI.filter(i=>b.has(i.u)&&(!bittiMi(i.id)||D.done[i.id]===bugun)).reduce((t,i)=>t+i.dk,0)};
let D={done:{},ayar:{},ek:{},kisa:{},net:{},analiz:{},olcum:{}}, sekme='bugun', acikHafta=null, alt=null, bugun=bugunKi(), sessiz=false, P=[], yurume=0, konum=0;
try{const y=JSON.parse(localStorage.getItem(KEY)||'null');if(y)D={...D,...y};sessiz=localStorage.getItem(KEY+'ses')==='0'}catch{}

/* Kayıt: önce telefon, sonra bulut. Her alan kendi belgesinde, değişen anahtar birleştirilerek yazılır. */
const ALAN=['done','ayar','ek','kisa','net','analiz','olcum']; let bulutBekle=true,db=null,uc={},bekle={},yaziyor=false,hazir={},yerelVar=true;
try{bekle=JSON.parse(localStorage.getItem(KEY+'bekle')||'{}')}catch{}
const yerel=()=>{try{localStorage.setItem(KEY,JSON.stringify(D));localStorage.setItem(KEY+'bekle',JSON.stringify(Object.fromEntries(ALAN.filter(a=>uc[a]||bekle[a]).map(a=>[a,{...uc[a],...bekle[a]}]))));yerelVar=true}catch{yerelVar=false;durumYaz('Kaydedilemedi!')}};
const durumYaz=t=>$('#kayit').textContent=t;
// Telefondaki kayıt ve kuyruk bütün sekmelerin ortak doğrusudur: her yazmadan önce okunur, bellek ona uyar.
const ayni=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
function oku(){
  if(!yerelVar)return;try{const y=JSON.parse(localStorage.getItem(KEY)||'null'),q=JSON.parse(localStorage.getItem(KEY+'bekle')||'{}');if(!y)return;
    for(const a of ALAN){if(y[a])D[a]=y[a];const l=Object.keys(q[a]||{}).filter(k=>!ayni(uc[a]?.[k],D[a][k])).map(k=>[k,D[a][k]]);if(l.length)bekle[a]=Object.fromEntries(l);else delete bekle[a]}}catch{}
}
function koy(alan,k,v){oku();D[alan]={...D[alan],[k]:v};(bekle[alan]??={})[k]=v;yerel();gonder()}
// Yedek: bütün kayıt tek satır metin. Geri yükleme var olanla birleşir, yedekte olmayan anahtara dokunmaz.
const yedekAl=()=>JSON.stringify(Object.fromEntries(ALAN.map(a=>[a,D[a]])));
const yedekOku=t=>{try{const y=JSON.parse(t.trim()),nesne=x=>x&&typeof x==='object'&&!Array.isArray(x);return nesne(y)&&nesne(y.done)&&!ALAN.some(a=>y[a]!==undefined&&!nesne(y[a]))?y:null}catch{return null}};
// Yedekle değeri değişecek, telefonda zaten dolu kayıt sayısı.
const yedekFark=y=>{oku();return ALAN.reduce((t,a)=>t+Object.keys(y[a]||{}).filter(k=>D[a][k]!==undefined&&!ayni(D[a][k],y[a][k])).length,0)};
function yedekYukle(y){
  oku();const eski=D;D=Object.fromEntries(ALAN.map(a=>[a,{...D[a],...y[a]}]));
  // Programı kuramayan yedek kaydedilmez, yoksa uygulama bir daha açılmaz.
  try{ciz()}catch{D=eski;ciz();return false}
  for(const a of ALAN)if(Object.keys(y[a]||{}).length)bekle[a]={...bekle[a],...y[a]};yerel();gonder();return yerelVar;
}
async function gonder(){
  if(!db||yaziyor)return;oku();const a=ALAN.find(x=>bekle[x]&&hazir[x]!==undefined);if(!a)return;
  yaziyor=true;const g=uc[a]=bekle[a];delete bekle[a];
  try{const r=db.doc('koc/'+a);if(hazir[a])await r.update({m:g});else{await r.set({m:g});hazir[a]=true}
    // Yazı yoldayken değer değiştiyse (bu ya da başka sekmede) yenisi yeniden gönderilir.
    delete uc[a];oku();for(const k in g)if(!ayni(g[k],D[a][k]))(bekle[a]??={})[k]=D[a][k];else if(bekle[a])delete bekle[a][k];
    if(bekle[a]&&!Object.keys(bekle[a]).length)delete bekle[a];durumYaz('');yerel()}
  catch(e){delete uc[a];bekle[a]={...g,...bekle[a]};yerel();yaziyor=false;durumYaz('Telefonda kayıtlı');if(e?.code==='unavailable')setTimeout(gonder,8000);return}
  yaziyor=false;gonder();
}
async function bagla(){
  db=await window.claude?.use?.('db').catch(()=>null)??null;
  const bulutTamam=()=>{bulutBekle=false;basarimCiz()};
  if(!db){if(yerelVar)durumYaz('Telefonda kayıtlı');bulutTamam();return}
  const sure=setTimeout(()=>{durumYaz('Telefonda kayıtlı');bulutTamam()},10000);
  for(const a of ALAN)db.doc('koc/'+a).onSnapshot(s=>{
    if(s.metadata.fromCache)return;
    clearTimeout(sure);durumYaz('');hazir[a]=s.exists;oku();
    const uzak=s.data()?.m||{},yeni={...uzak,...uc[a],...bekle[a]};
    // Bulutta hiç kayıt yoksa bu telefondakini gönder.
    if(!s.exists&&Object.keys(D[a]).length){bekle[a]={...D[a],...bekle[a]};yerel()}
    else if(JSON.stringify(yeni)!==JSON.stringify(D[a])){D[a]=yeni;yerel();if(!/INPUT|SELECT/.test(document.activeElement?.tagName))ciz()}
    if(a==='done')bulutTamam();gonder();
  },()=>{clearTimeout(sure);durumYaz('Telefonda kayıtlı');bulutTamam()});
}

/* Rank */
const SURE=Object.fromEntries(HEPSI.map(i=>[i.id,i.dk])), HAM=Object.fromEntries(HEPSI.filter(i=>i.t==='video').map(i=>[i.id,i.son-i.bas]));
const rankAd=n=>RANK[n][0], ENUST=RANK.length-1;
function hafta(){
  const pz=haftaBasi(bugun),hp=haftaPuanlari(D.done,D.ayar,SURE,HAM),puan=hp[pz]||0,hedef=haftaHedefi(pz,D.ayar),n=rankNo(puan,hedef);
  return {pz,hp,puan,hedef,n,esik:i=>rankEsik(i,hedef)};
}
const rankCubuk=h=>`<div class="rc" role="img" aria-label="${h.puan} puan, hedef ${h.hedef}"><i style="width:${Math.min(100,h.hedef?h.puan/h.esik(ENUST)*100:0)}%"></i>${RANK.slice(1,-1).map((x,i)=>`<b style="left:${h.esik(i+1)/h.esik(ENUST)*100}%"></b>`).join('')}</div>`;
const siradaki=h=>h.n<ENUST?`${rankAd(h.n+1)} için ${h.esik(h.n+1)-h.puan} puan`:'En üst rank. Artık dinlenmek de serbest.';
const rankSerit=()=>{const h=hafta();return h.hedef?`<button class="k serit" data-rank="1">${rozet(h.n)}<span><b>${rankAd(h.n)}</b><small>${h.puan} puan · ${siradaki(h)}</small>${rankCubuk(h)}</span></button>`:''};
// Kaba sıra: okul puanı eğrinin ortalamasından (diploma notu 89) uzaklaştıkça 1 not yaklaşık %1 sıra eder.
const okul=()=>+D.ayar.not?Math.exp(.00977*(89-D.ayar.not)):1;
const bin=n=>n>=2e5?'200 binin arkası':`${Math.round(n/1e3)} bin`, aralik=o=>o.iyi>=2e5||o.kotu<o.iyi*1.03?bin(o.iyi):`${Math.round(o.iyi/1e3)}-${o.kotu>=2e5?'200+':Math.round(o.kotu/1e3)} bin`;
const aytSaat=(g=bugun)=>{const u=durum();return Object.keys(u.done).filter(k=>u.done[k]<g&&k.split(':')[0] in AYT_PAY).reduce((t,k)=>t+(+k.split(':')[3]||75),0)/60};
const siraAralik=z=>{const o=olasi(z,{tyt:ortalama(D.net,false,2)??47,ayt:ortalama(D.net,true,2),hiz:aytHizi(D.net,aytSaat),kalan:kalanDk(),yapilan:aytSaat()}),k=okul();return {iyi:o.iyi*k,orta:o.orta*k,kotu:o.kotu*k,kendi:o.kendi}};
// Hedef sıra aralığın en iyi beşte birinde kalıyorsa "sınırda", daha içerideyse "mümkün".
const yargi=o=>o.iyi>HEDEF_SIRA*1.05?[0,'Marmara İngilizce bu tempoyla yetişmez.']:Math.log(HEDEF_SIRA/o.iyi)>=.25*Math.log(o.kotu/o.iyi)?[2,'Marmara İngilizce mümkün, garanti değil.']:[1,'Marmara İngilizce ancak her şey iyi giderse.'];
function tahmin(oran,ek=0){
  const z=tempo(P,oran,ek,D.ayar),kalan=kalanDk(),eksik=kalan-z.tyt>1?Math.ceil((kalan-z.tyt)/60):0,ayt=Math.round(z.ayt/60+aytSaat()),o=siraAralik(z);
  return {o,s:`${eksik>0?`TYT konularının ${eksik} saati sınava yetişmez`:`TYT konuları ${kalan?tarih(z.bitis)+' günü biter':'bitti'}`}, AYT'ye ${ayt} saat. Kaba tahmin: <b>${aralik(o)}</b>.`,y:yargi(o)};
}
const tahminYazi=t=>`<p>${t.s}</p><p class="yorum y${t.y[0]}">${t.y[1]}</p>`;
function rankEkran(){
  const h=hafta(),gecmis=Object.entries(Array.from({length:gunFarki('2026-12-21',h.pz)/7},(_,i)=>gunEkle('2026-12-21',i*7)).reduce((o,p)=>({...o,[p]:(h.hp[p]||0)/(haftaHedefi(p,D.ayar)||1)}),{})),
    tam=gecmis.filter(x=>x[0]>='2026-12-28').slice(-4),ort=tam.length?tam.reduce((t,x)=>t+x[1],0)/tam.length:null,kalanGun=7-gunFarki(h.pz,bugun),rn=p=>rankNo(h.hp[p]||0,haftaHedefi(p,D.ayar));
  return geri('Haftanın rankı',`Pazartesi sıfırlanır, ${kalanGun===1?'bugün son gün':kalanGun+' gün kaldı'}.`)+`<section class="k buyuk">${rozet(h.n)}<div><h2>${rankAd(h.n)}</h2><b class="puan">${h.puan}</b><p>${siradaki(h)}</p></div>${rankCubuk(h)}</section>
  ${ort===null?'':`<section class="k"><h2>Senin gerçek tempon</h2><p>Son ${tam.length} haftanın ortalaması: hedefin %${Math.round(ort*100)}'i. Böyle giderse:</p>${tahminYazi(tahmin(Math.min(1.3,ort)))}</section>`}
  <div class="ust"><h2>Her hafta bu rankı yaparsan</h2><p>Bugünden sınava kadar yeniden hesaplanır.</p></div>
  ${RANK.map((x,i)=>i).reverse().map(i=>`<section class="k basamak ${h.n===i?'burada':''}">${rozet(i)}<div><h3>${RANK[i][0]}<span>${h.esik(i)} puan</span></h3>${i?`<p class="soluk">${RANK[i][2]?`Haftalık hedefinin ${RANK[i][2]/60} saat üstü, yaklaşık ${Math.ceil(RANK[i][2]/50)} ek görev.`:RANK[i][1]===1?'Haftanın bütün listesi.':`Yaklaşık ${String(Math.ceil(RANK[i][1]*12)/2).replace('.',',')} tam gün ister.`}</p>${tahminYazi(tahmin(RANK[i][1],RANK[i][2]))}`:'<p>Her pazartesi buradan başlarsın.</p>'}</div></section>`).join('')}
  ${gecmis.length?`<section class="k"><h2>Geçen haftalar</h2><div class="raf">${gecmis.slice(-12).reverse().map(([p])=>`<span>${rozet(rn(p))}${tarih(p)}<small>${rankAd(rn(p))}</small></span>`).join('')}</div></section>`:''}
  <section class="k"><h2>Puan nasıl gelir</h2><p>1 dakikalık iş 1 puan. Kapıdan çıkmak 10, kütüphaneye varmak 10. "Bu konuyu bitirdim" ile geçtiğin eski konular puan vermez.</p><p>Normal bir haftada bir günü tamamen kaçırsan da Zümrüt Kalkan mümkün. Şimşek ve Süpernova için listeyi bitirip Bugün ekranındaki "Bir görev daha" düğmesini kullan.</p><div class="alt"><button class="b a" data-alt="hedef">Sıra tahmini nasıl çıkıyor?</button></div></section>`;
}

/* AYT kapısı: zincir bitince ya da aralığın son günü açılır; başarım ekranı 'b:ayt' kaydıyla bir kez çıkar. */
const aytDurum=()=>{const kalan=AYT_ZINCIR.filter(u=>ISLER.mat.some(i=>i.u===u&&!bittiMi(i.id)));return {kalan,n:AYT_ZINCIR.length-kalan.length,acik:!kalan.length||bugun>=AYT_ARALIK[1]}};
const kapiGunu=()=>P.find(g=>g.kapi)?.d;
// Programdaki ilk bitmemiş matematik işi ve günü
const matIlk=()=>{for(const g of P)for(const b of g.b)if((b.s==='mat'||b.s==='amat')&&b.isler.some(i=>!bittiMi(i.id))){const f=gunFarki(bugun,g.d);return {gun:f<1?'Bugün':f<2?'Yarın':f<7?GUN[haftaGunu(g.d)]:tarih(g.d),ad:b.s==='amat'?'AYT matematik':ad(b)}}return {gun:'Sırada',ad:'denemeler'}};
function aytEkran(){
  const d=aytDurum(),k=kapiGunu(),mi=matIlk(),temel=d.kalan.some(u=>AYT_TEMEL.includes(u)),satir=(a,b)=>`<div class="satir"><span>${a}</span><b>${b}</b></div>`,bag=(v,a)=>`<a href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener">${a}</a>`;
  const ilk=s=>{const g=P.find(g=>g.b.some(b=>b.s===s));return g?tarih(g.d):'Yer kalmıyor'},tempoSatir=i=>{const z=tempo(P,RANK[i][1],RANK[i][2],D.ayar).kapi,ac=z&&gunEkle(z,1);return satir(rankAd(i),ac&&ac<=AYT_ARALIK[1]?tarih(ac):`${tarih(AYT_ARALIK[1])}, eksik konuyla`)};
  return geri('AYT kapısı',d.acik?'Açık. Önce ortak konular, sonra matematik TYT ile AYT arasında bölünür.':`${d.n}/${AYT_ZINCIR.length} konu bitti. Kapı açılınca ekranda haber veririm.`)+`<canvas id="kapi" class="kapi" width="180" height="120" role="img" aria-label="${d.acik?'Açık':'Kilitli'} AYT kapısı, ${d.n} lamba yanıyor"></canvas>
  ${d.acik?`<section class="k"><h2>Sıradaki matematik işin</h2><p>${mi.gun}: ${es(mi.ad)}. ${temel?'Önce fonksiyonlara kadar temel, sonra AYT. Eksik problemler yanında bitiyor.':d.kalan.length?'Eksik problemler AYT\'nin yanında bitiyor.':'Permütasyon, olasılık, veri ve mantık AYT\'nin yanında bitiyor.'}</p></section>`:`<section class="k"><h2>Geçiş aralığın</h2><p class="aralik">${tarih(AYT_ARALIK[0])} - ${tarih(AYT_ARALIK[1])}</p><p>Konular bitince açılır, ${tarih(AYT_ARALIK[1])} günü eksik olsa da açılır. Listeyi bitirirsen <b>${tarih(k)}</b>.</p><h3 style="margin-top:12px">Her hafta bu rankı yaparsan</h3>${[ENUST,ENUST-2,4,3].map(tempoSatir).join('')}</section>`}
  <section class="k"><h2>Kapıyı açan ${AYT_ZINCIR.length} konu</h2><div class="lamba">${AYT_ZINCIR.map(u=>{const ok=!d.kalan.includes(u);return `<span role="img" aria-label="${es(BIRIM[u].n)}, ${ok?'bitti':'bitmedi'}">${kutucuk(ok)}<i>${es(BIRIM[u].n)}</i></span>`}).join('')}</div></section>
  <section class="k"><h2>Hangi AYT dersi ne zaman</h2>${satir('Matematik',d.acik?'Açık':tarih(k))}${['afiz','akim','abiy'].map(s=>satir(DERS[s].slice(4,5).toUpperCase()+DERS[s].slice(5),ilk(s))).join('')}<p class="soluk">Fen dersleri kendi TYT konuları bitince açılır. Tarihler listeyi bitirdiğin hesap.</p></section>
  <section class="k" style="display:grid;gap:10px"><h2>Neden bu aralık?</h2><p>${bag('4yoWKc_1L9I','Eyüp B.')}: matematikte 30 soruda 20'nin altındaysan problemleri atlama, fonksiyonu da bitir, sonra geç. Permütasyon ve olasılık ocak-şubata kalabilir.</p><p>${bag('V5TThb0sxYw','Tunç Kurt')}: şubata, marta kadar yalnız TYT çalışmak doğru değil.</p><p>${bag('6Poeb7alLNw','Altuğ Güneş')}: önce TYT fizik, sonra 12 ve 11. sınıf.</p><p>${bag('KotX0SUyLVs','Ferrum')}: AYT kimya 4 ay sürer.</p><p>15 Şubat benim kararım. 20 Haziran'dan dört ay geri gidince 20 Şubat çıkıyor, beş gün de pay bıraktım.</p><p>Çoğu kaynak kasım-aralık diyor. Sen geç başladığın için aralığın geç; kapıyı temelsiz açmak bunu kapatmaz.</p></section>`;
}
let bz;
function basarimCiz(){
  const d=aytDurum(),k=$('#basarim'),goster=!O&&!bulutBekle&&d.acik&&!bittiMi('b:ayt')&&bugun<TYT_GUN;
  if(goster===!k.hidden&&(!goster||k.dataset.n===String(d.n)))return;
  k.dataset.n=d.n;
  clearInterval(bz);k.hidden=!goster;$('#nav').inert=ekran.inert=goster||!!O;if(!goster)return;
  const m=(i,t)=>`<div class="madde">${simge(i,'#ffc93c')}<p>${t}</p></div>`,mi=matIlk(),temel=d.kalan.some(u=>AYT_TEMEL.includes(u)),tam=!d.kalan.length;
  k.innerHTML=`<div><p class="etiket">${tam?'Başarım açıldı':'Geçiş günü geldi'}</p><h2 id="basarimad">AYT'ye geçebilirsin</h2></div><canvas width="180" height="120" role="img" aria-label="Açılan AYT kapısı"></canvas>
  ${m('bayrak',tam?`Fonksiyonlara kadar ${AYT_ZINCIR.length} konuyu bitirdin. Temelin hazır.`:`${d.kalan.length} konu eksik. Daha fazla beklemek AYT'nin süresinden yer, eksikleri yanında bitir.`)}${m('amat',tam?`${mi.gun} ilk iş: ${es(mi.ad)}. Ortak konular bitince matematiğin yarısı AYT'nin.`:temel?`Sıra değişti. ${mi.gun}: ${es(mi.ad)}. Temel ve fonksiyon bitince AYT başlıyor.`:`${mi.gun}: ${es(mi.ad)}. Ortak konular bitince matematiğin yarısı AYT'nin.`)}${m('tur','TYT bitmedi. Paragraf, deneme ve kalan konular sürüyor.')}
  <div class="sira"><button class="b" data-ayt="1">AYT'ye geçiyorum</button></div>`;
  let f=0;const c=k.querySelector('canvas').getContext('2d'),kare=()=>{f++;kapiCiz(c,az.matches?0:f,{oran:az.matches?1:Math.max(0,Math.min(1,(f-8)/14)),n:d.n,top:AYT_ZINCIR.length});if(f===8)bip(262,330,392,523,659,784,1047)};
  kare();if(!az.matches)bz=setInterval(kare,110);k.querySelector('button').focus({preventScroll:true});k.scrollTop=0;
}
const kapim=()=>{const p=$('#kapi');if(!p)return;const d=aytDurum();kapiCiz(p.getContext('2d'),az.matches?0:kare,{oran:d.acik?1:0,n:d.n,top:AYT_ZINCIR.length})};

/* Ses */
let ac;const bip=(...n)=>{if(sessiz)return;try{ac??=new(window.AudioContext||webkitAudioContext)();ac.resume();n.forEach((h,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.08;o.type='square';o.frequency.value=h;g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+.12);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.13)})}catch{}};
let bt;const bildir=t=>{$('#bildir').textContent=t;clearTimeout(bt);bt=setTimeout(()=>$('#bildir').textContent='',2600)};
function patlat(el){if(az.matches)return;const r=el.getBoundingClientRect();for(let i=0;i<10;i++){const p=document.createElement('i'),a=i/10*6.28;p.className='patla';p.style.cssText=`left:${r.left+22}px;top:${r.top+22}px;background:${['#ffc93c','#c8352b','#2f7d3b','#fff'][i%4]};--dx:${Math.cos(a)*56|0}px;--dy:${Math.sin(a)*56|0}px`;document.body.append(p);setTimeout(()=>p.remove(),520)}}

const durum=()=>({done:Object.fromEntries(Object.entries(D.done).filter(e=>e[1])),ayar:ayar(),ek:D.ek,kisa:D.kisa,net:D.net,olcum:D.olcum});
const ayar=()=>({...VARSAYILAN,...D.ayar});
const cubuk=(o,n,c)=>`<div class="cubuk" style="--c:${c||'var(--sari)'}" role="img" aria-label="Yüzde ${Math.round(o*100)}">${Array.from({length:n},(_,i)=>`<i class="${i<Math.round(o*n)?'d':''}"></i>`).join('')}</div>`;
const saat=dk=>dk>=60?`${Math.floor(dk/60)} sa${dk%60?` ${dk%60} dk`:''}`:`${dk} dk`;
const bittiMi=id=>!!D.done[id];
const ad=b=>b.rutin?RUTIN[b.rutin][0]:b.u?BIRIM[b.u].n:DERS[b.s];

function isSatir(i){
  const u=BIRIM[i.u],ok=bittiMi(i.id);let a,k,l='';
  if(i.t==='video'){a=es(i.ad);k=`Video${i.par>1?`, ${i.bas}. dakikadan ${i.son}. dakikaya`:''} · ${i.dk<HAM[i.id]?`${HAM[i.id]} dk, ${HIZ}x'te `:''}${i.dk} dk`;l=`<a href="https://www.youtube.com/watch?v=${encodeURIComponent(i.vid)}${i.bas?`&t=${i.bas*60}s`:''}" target="_blank" rel="noopener" aria-label="${a} videosunu aç">İzle</a>`}
  else if(i.t==='soru'){a=es(u.b);k=i.ek?`Oturmamıştı, 20 soru daha çöz · ${i.dk} dk`:`Soru çöz ${i.no}/${i.kac} · ${i.dk} dk`}
  else if(i.t==='yer'){a=i.s==='sos'?'Sosyal çalış':'AYT konusuna ayrıldı';k=`${i.dk} dk · kaynağını yazınca içi dolacak`}
  else{a=RUTIN[i.ad][0];k=RUTIN[i.ad][1];
    const tk=TEKRAR_SAY[i.ad];
    if(tk||i.ad==='yanlis'){const yap=ok&&D.olcum['t:'+i.id],t=yap?yap.split(' ').map(x=>BIRIM[x]).filter(Boolean):tk?tekrarlar(UNITS,durum().done,bugun,D.olcum,tk):[],r=recete(D.net,D.analiz).geri,n=Math.min(kasaPay(),kasaBekleyen(D.net,D.analiz,bugun).length);k=[t.length&&'Bugün geri gelenler: '+t.map(x=>x.n).join(', ')+'. Her birinden 3 soru',r.length&&'Denemede iki kez kaçan: '+r.slice(0,2).map(konuAd).join(', '),n&&`Kasadan ${n} soru`].filter(Boolean).join('. ')||(tk?`Yanlış defterinden ${tk>3?20:10} soru, kapatıp yeniden çöz.`:k);if(n)l='<button class="ac" data-kasa="1" aria-label="Soru kasasını aç">Kasa</button>'}
    if(i.ad==='analiz')l='<button class="ac" data-analiz="1" aria-label="Deneme analizini aç">Aç</button>';k=es(k)}
  return `<div class="is ${ok?'ok':''}"><button class="tik" data-tik="${i.id}" role="checkbox" aria-checked="${ok}" aria-label="${u?es(u.n)+', ':''}${a}, ${k}">${kutucuk(ok)}</button><div class="ad">${a}<small>${k}</small></div>${l}</div>`;
}
function gorevKart(b,n){
  const tam=b.isler.every(i=>bittiMi(i.id)),u=BIRIM[b.u];
  return `<section class="k gorev ${tam?'bitti':''}" style="--c:var(--${b.s})"><div class="bas">${simge(tam?'bayrak':b.s,'#fff')}<h2><small>${DERS[b.s]}${b.ek?' · ek':''}</small>${es(ad(b))}</h2><i>${saat(b.dk)}</i></div>
  ${u?.h?`<p class="not">${es(u.h)}</p>`:''}${b.isler.map(isSatir).join('')}
  ${tam?'':`<div class="alt"><button class="b" data-odak="${n}">Başla</button></div>`}</section>`;
}
const haftaKapi=()=>[0,1,2,3,4,5,6].map(i=>gunEkle(haftaBasi(bugun),i)).map(g=>[g,bittiMi(`y:${g}:kapi`)]);
const YOL=['kapi','kutup'], yolId=k=>`y:${bugun}:${k}`;
// Kaçarsa sene gidecek tek seferlik işler: tiklenene kadar Bugün ekranında kalır. [kimlik, ilk gün, son gün, başlık, açıklama, bağlantı]
const KRITIK=[
 ['b:basvuru','2027-02-04','2027-03-18','YKS başvurusunu yap','4 Şubat - 2 Mart. TYT ve AYT\'yi birlikte seç, ücreti yatırmadan başvuru tamamlanmaz. Kaçırırsan geç başvuru 16-18 Mart, daha pahalı.','https://ais.osym.gov.tr']];
const kritikKart=()=>KRITIK.filter(([id,a,b])=>bugun>=a&&bugun<=b&&(!bittiMi(id)||D.done[id]===bugun)).map(([id,,,b,p,l])=>{const ok=bittiMi(id);return `<section class="k gorev" style="--c:#c8352b"><div class="bas">${simge('bayrak','#fff')}<h2><small>Kaçarsa sene gider</small>${b}</h2></div><div class="is ${ok?'ok':''}"><button class="tik" data-tik="${id}" role="checkbox" aria-checked="${ok}" aria-label="${es(b)}">${kutucuk(ok)}</button><div class="ad">Hallettim<small>${p}</small></div><a href="${l}" target="_blank" rel="noopener" aria-label="Kaynağı aç">Aç</a></div></section>`}).join('');
// Dünden geriye, hiç tik atılmamış ders günleri.
const bosGun=()=>{const g=new Set(Object.values(D.done).filter(Boolean).map(x=>x.slice(0,10)));let n=0;for(let d=gunEkle(bugun,-1);d>'2026-12-23'&&!g.has(d);d=gunEkle(d,-1))if(['ders','deneme','acikhazirlik'].includes(gunTuru(d,gununAyari(d,D.ayar))))n++;return n};
const cikisYaz=()=>{const e=$('#cikis');if(!e)return;const c=D.ayar.cikis,t=new Date(),k=c?+c.slice(0,2)*60+ +c.slice(3)-t.getHours()*60-t.getMinutes():0;e.textContent=k>0?`Çıkış ${c}. ${saat(k)} var, çantan hazır mı?`:`Çıkış saatin ${c}. Geç kalmak yok, şimdi çıksan da sayılır.`};
// Son bir haftada biten ve notu verilmemiş ilk konu
const SORU_NOT=[['0','0-9'],['1','10-14'],['2','15-20']];
const notKonu=()=>UNITS.find(u=>D.olcum['k:'+u.id]==null&&(l=>l.every(i=>bittiMi(i.id))&&(t=>!t.endsWith('t')&&t>gunEkle(bugun,-8))(l.map(i=>D.done[i.id]).sort().at(-1)))(ISLER[u.s].filter(i=>i.u===u.id)));
const notDugme=u=>`<div class="dortlu uclu notlar">${SORU_NOT.map(([n,a])=>`<button class="b ${String(D.olcum['k:'+u])===n?'on':'a'}" aria-pressed="${String(D.olcum['k:'+u])===n}" data-knot="${u}|${n}">${a}</button>`).join('')}</div>`;
const sayacDk=g=>Object.keys(D.olcum).filter(k=>k.startsWith(`s:${g}:`)).reduce((t,k)=>t+(+D.olcum[k]||0),0);
function bugunEkran(){
  const g=P[0],tumu=g.b.flatMap(b=>b.isler),bt=tumu.filter(i=>bittiMi(i.id)).length,k=bittiMi(yolId('kapi')),v=bittiMi(yolId('kutup'));
  const dersli=!['basla','tatil','dinlen','acik','tyt','ayt','bitti'].includes(g.tur);
  const bas={basla:'Yarın başlıyoruz',bitti:'Yol bitti',ders:`${GUN[haftaGunu(bugun)]} görevleri`,deneme:'Deneme günü',tatil:'Bugün boşsun',acikhazirlik:'Açık öğretim yaklaşıyor',acik:'Açık öğretim sınavı bugün',son:'Son düzlük',dinlen:'Bugün dinlen',tyt:'TYT günü',ayt:'AYT günü'}[g.tur];
  const soz={basla:'Bugün görev yok. Çantanı kapının önüne koy, erken yat.',bitti:'İki sınav da geride kaldı. Dinlen.',ders:'Yeni konu sırası hazır. Üsttekinden başla.',deneme:'Önce deneme, sonra analiz.',tatil:'Dinlenmek programın parçası. İstersen bir ek görev al.',acikhazirlik:`Sınav ${tarih(ayar().acik.find(x=>x>bugun)||bugun)}. O güne kadar ağırlık onda.`,acik:'Kimliğini ve giriş belgeni al. Bugün başka görev yok.',son:'Yeni konu yok. Deneme, analiz, yanlış.',dinlen:'Çantanı hazırla, erken yat.',tyt:'Bildiğinden başla, takılınca geç.',ayt:'Dünü bırak, bugüne bak.'}[g.tur];
  let h=`<div class="ust"><h1>${bas}</h1><p>${soz}</p>${tumu.length?cubuk(bt/tumu.length,14)+`<p>${bt}/${tumu.length} tik · ${saat(g.dk)}${sayacDk(bugun)?` · sayaçta ${saat(sayacDk(bugun))}`:''}</p>`:''}</div>`+rankSerit();
  const [olc,tah]=hizim();if(olc>=300&&tah&&olc/tah>=1.2)h+=`<section class="k"><h2>Süreler tutmuyor</h2><p>İşler tahminimden %${Math.round((olc/tah-1)*100)} uzun sürüyor. Bana yaz, programı gerçek hızına göre düzelteyim.</p></section>`;
  if(['ders','deneme','acikhazirlik'].includes(g.tur)&&bosGun()>1&&!k&&!D.kisa[bugun])h+=`<section class="k"><h2>Tekrar hoş geldin</h2><p>${bosGun()} gün boş geçti. Borç yok, liste kendini yeniden kurdu. Bugün kısa günle dön: bir matematik, bir paragraf.</p><div class="alt"><button class="b" data-kisa="1">Kısa günle dön</button></div></section>`;
  if(dersli)h+=`<section class="k gorev" style="--c:var(--yesil)"><div class="bas">${simge('ev','#fff')}<h2><small>İlk görev</small>Yola çık</h2></div>
   <div class="is ${k?'ok':''}"><button class="tik" data-tik="${yolId('kapi')}" role="checkbox" aria-checked="${k}" aria-label="Kapıdan çıktım">${kutucuk(k)}</button><div class="ad">Kapıdan çıktım<small ${D.ayar.cikis&&!k?'id="cikis"':''}>Ders düşünme. Sadece ayakkabı ve çanta.</small></div></div>
   <div class="is ${v?'ok':''}"><button class="tik" data-tik="${yolId('kutup')}" role="checkbox" aria-checked="${v}" aria-label="Kütüphanedeyim">${kutucuk(v)}</button><div class="ad">Kütüphanedeyim<small>Oturunca telefon ters ve sessizde.</small></div></div>
   ${D.ayar.cikis?'':'<label class="cks" for="cikissaat">Her gün kaçta çıkıyorsun?<input id="cikissaat" type="time"></label>'}
   <div class="kapilar" role="img" aria-label="Bu hafta ${haftaKapi().filter(x=>x[1]).length} gün çıktın">${haftaKapi().map(([g,ok])=>`<span class="${ok?'d':''} ${g===bugun?'bu':''}"><i></i>${KISA[haftaGunu(g)]}</span>`).join('')}</div></section>`;
  if(g.tur==='basla'){const c=D.ayar.cikis;h+=`<section class="k gorev" style="--c:var(--yesil)"><div class="bas">${simge('ev','#fff')}<h2><small>Bu akşamın tek işi</small>Çıkış saatini seç</h2></div><label class="cks" for="cikissaat">${c?'Yarın bu saatte kapıdan çıkıyorsun. Aynı saate alarm kur.':'Yarın kaçta çıkıyorsun?'}<input id="cikissaat" type="time" value="${c||''}"></label></section><div class="ust"><h2>Yarının listesi</h2></div>${P[1]?gunKart(P[1]):''}`}
  h+=kritikKart();
  const nk=notKonu();if(nk)h+=`<section class="k"><h2>${es(nk.n)} bitti</h2><p>Bu konudan çözdüğün son 20 soruda kaç doğrun var? Dürüst ol, tekrarını buna göre kuruyorum.</p>${notDugme(nk.id)}</section>`;
  h+=g.b.map(gorevKart).join('');
  if(!['basla','tyt','ayt','acik','dinlen','bitti'].includes(g.tur)){
    h+=`<div class="sira">${D.kisa[bugun]?'':'<button class="b" data-ek="1">Bir görev daha</button>'}${['ders','deneme','acikhazirlik'].includes(g.tur)?`<button class="b a" data-kisa="1">${D.kisa[bugun]?'Tam güne dön':'Bugün zor geçiyor'}</button>`:''}${D.ek[bugun]&&!D.kisa[bugun]?'<button class="b a" data-ek="-1">Ek görevi çıkar</button>':''}</div>`;
    if(D.kisa[bugun])h+='<p class="ust">Kısa gün: bir matematik, bir paragraf. Bu da sayılır, kalanı program kendisi dağıtır.</p>';
  }
  return h;
}
function haftalar(){
  const o=[];for(const g of P){const pz=gunEkle(g.d,-((haftaGunu(g.d)+6)%7));let h=o.at(-1);if(!h||h.pz!==pz)o.push(h={pz,g:[]});h.g.push(g)}return o;
}
function haftaEkran(){
  const H=haftalar(),z=ozet(P),kalan=kalanDk(),sigar=z.yeni>=kalan-1;
  acikHafta??=H[0].pz;const kg=P[0].kapi?null:kapiGunu();
  return `<div class="ust"><p>${kalan<1?'TYT konularının hepsi bitti. Artık AYT ve denemeler var.':sigar&&z.tyt?`Bu tempoyla konular <b>${tarih(z.tyt)}</b> günü biter. AYT'ye ${Math.round(z.ayt/60)} saat ayrılıyor.`:`Bu tempoyla ${Math.round((kalan-z.yeni)/60)} saatlik konu sınava yetişmiyor. Ayarlardan günlük süreyi artır.`}</p></div>
  <div class="yol">${H.map((h,i)=>{const konu=[...new Set(h.g.flatMap(g=>g.b.filter(b=>b.u).map(b=>BIRIM[b.u].n)))],son=i===H.length-1,ay=h.g.some(g=>g.tur==='acik'),kp=h.g.some(g=>g.d===kg),ayt=h.g.some(g=>g.b.some(b=>b.s[0]==='a'&&b.s!=='acik'));
    const oz=son?'TYT ve AYT':ay?'Açık öğretim sınavı'+(konu.length?', '+konu.slice(0,2).join(', '):''):konu.slice(0,3).join(', ')+(konu.length>3?` ve ${konu.length-3} konu daha`:'')||(ayt?'AYT ve denemeler':'Denemeler');
    const a=h.pz===acikHafta;
    return `<button class="durak ${i?'':'simdi'}" data-hafta="${h.pz}" aria-expanded="${a}"><span class="iz" style="--x:${[22,34,22,8][i%4]}px">${dugum(son?'son':i?'':'simdi',son?'bayrak':ay?'acik':kp?'kilit':i?(l=>l[i%l.length]||'den')([...new Set(h.g.flatMap(g=>g.b).filter(b=>b.u).map(b=>b.s))]):'ev')}</span><span class="yazi"><b>${tarih(h.g[0].d)} - ${tarih(h.g.at(-1).d)}</b>${kp?`AYT kapısı ${tarih(kg)} günü açılır. `:''}${es(oz)}</span></button>${a?`<div class="gunler">${h.g.map(gunKart).join('')}</div>`:''}`}).join('')}</div>`;
}
const yolDurum=()=>duraklar(birimler(),durum().done,P,bugun);
let gorunum='yol',yolKonum=null;try{yolKonum=JSON.parse(localStorage.getItem(KEY+'yol'))}catch{}
function haritaEkran(){
  const y=yolDurum(),yol=gorunum==='yol';
  return `<div class="ust"><h1>Harita</h1><p>${y.n}/${y.l.length} durak geçildi. Her tik karakteri ilerletir, konu bitince durağa varır.</p></div>
  <div class="seg"><button class="b ${yol?'on':'a'}" aria-pressed="${yol}" data-gor="yol">Yolum</button><button class="b ${yol?'a':'on'}" aria-pressed="${!yol}" data-gor="hafta">Haftalar</button></div>${yol?yolEkran(y):haftaEkran()}`;
}
function yolEkran(y){
  const n=y.l.length,H=yolBoy(n);
  return `<div class="patika" style="aspect-ratio:180/${H}"><canvas id="patika" width="180" height="${H}" aria-hidden="true"></canvas><b class="zirve">Marmara EE</b>
  ${y.l.map((x,i)=>{const p=yolYer(i,n),sr=i===y.n;return `<button class="dur ${x.ok?'gecti':sr?'sirada':''} ${p.x<90?'':'ters'}" data-durak="${x.id}" style="top:${(p.y/H*100).toFixed(3)}%">${dugum(x.ok?'gecti':sr?'simdi':x.tur==='konu'?'':'son',x.tur==='kapi'?'kilit':x.tur==='sinav'?'bayrak':x.s)}<span><b>${es(x.ad)}</b><small>${x.ok?'Geçtin':(sr?'Sıradaki, ':'')+(x.d?tarih(x.d):'sığmıyor')}</small></span></button>`}).join('')}
  <canvas id="yolcu" width="26" height="24" aria-hidden="true"></canvas></div>`;
}
// Karakter en son görüldüğü yerden bugünkü yerine yürür; çok uzaksa son birkaç durağı.
function yolla(adim){
  const k=$('#yolcu');if(!k)return;const y=yolDurum(),n=y.l.length,f=y.yer-(yolKonum??y.yer);
  if(yolKonum===null||az.matches||f<0)yolKonum=y.yer;else if(f>4)yolKonum=y.yer-4;
  const g=y.yer-yolKonum;if(adim&&g>0){yolKonum=g<.02?y.yer:yolKonum+Math.max(.02,Math.min(.12,g*.12))}
  const p=yolYer(yolKonum,n);k.style.left=p.x/1.8+'%';k.style.top=p.y/yolBoy(n)*100+'%';yolcuCiz(k.getContext('2d'),az.matches?0:kare,g>.02);
  if(!adim||g<=.02)try{localStorage.setItem(KEY+'yol',yolKonum)}catch{}
}
const patika=()=>{const k=$('#patika');if(!k)return;const y=yolDurum();yolCiz(k.getContext('2d'),y.l.length,y.yer);yolla()};
// Adımlarda ve kasada sahne atlanır, içerik en üstten başlar.
const basa=()=>scrollTo(0,sekme==='deneme'&&(A.adim||alt==='kasa')?ekran.offsetTop:0);
const banaGit=()=>$('#yolcu')?.scrollIntoView({block:'center'});
const gunKart=g=>`<article class="k gun"><h3><span>${GUN[haftaGunu(g.d)]}, ${tarih(g.d)}</span><span>${g.dk?saat(g.dk):''}</span></h3><ul>${g.b.length?g.b.map(b=>`<li style="--c:var(--${b.s})">${simge(b.s,'#fff')}<span>${b.u?DERS[b.s]+': ':''}${es(ad(b))}</span><span>${b.dk} dk</span></li>`).join(''):`<li>${simge(g.tur==='tatil'||g.tur==='dinlen'?'ay':'bayrak','#fff','style="--c:var(--yesil)"')}<span>${{basla:'Yarın başlıyoruz',tatil:'Dinlen',dinlen:'Dinlen, çantanı hazırla',acik:'Açık öğretim sınavı',tyt:'TYT',ayt:'AYT'}[g.tur]||''}</span></li>`}</ul></article>`;
function dersEkran(){
  return `<div class="ust"><h1>Dersler</h1><p>Zaten bildiğin konuyu "Bitirdim" ile geç, program kısalır.</p></div>`+['mat','geo','fiz','kim','biy','tur'].map(s=>{
    const l=ISLER[s],b=l.filter(i=>bittiMi(i.id)).reduce((t,i)=>t+i.dk,0),t=l.reduce((a,i)=>a+i.dk,0);
    return `<section class="k gorev" style="--c:var(--${s})"><div class="bas">${simge(s,'#fff')}<h2>${DERS[s]}<small>${HOCA[s]}</small></h2><i>%${Math.round(b/t*100)}</i></div><div style="padding:10px 12px">${cubuk(b/t,16,`var(--${s})`)}
    ${UNITS.filter(u=>u.s===s).map(u=>{const x=l.filter(i=>i.u===u.id),n=x.filter(i=>bittiMi(i.id)).length,tam=n===x.length;return `<details id="k-${u.id}"><summary><span>${tam?'✓ ':''}${es(u.n)}</span><span class="orn">${n}/${x.length}</span></summary>${u.f!=null?`<p>Son 5 TYT'de yılda ortalama ${String(u.f).replace('.',',')} soru.</p>`:''}${u.h?`<p>${es(u.h)}</p>`:''}<p>Kitap: ${es(u.b)}</p>${x.map(isSatir).join('')}${u.x.length?`<p style="margin-top:8px">Takılırsan soru çözüm videoları:</p>${u.x.map(v=>`<div class="is" style="grid-template-columns:minmax(0,1fr) auto"><div class="ad">${es(v[2])}<small>${v[1]} dk</small></div><a href="https://www.youtube.com/watch?v=${encodeURIComponent(v[0])}" target="_blank" rel="noopener" aria-label="${es(v[2])} videosunu aç">İzle</a></div>`).join('')}`:''}${tam?`<p style="margin-top:8px">Son 20 soruda kaç doğru?</p>${notDugme(u.id)}`:''}<div class="alt"><button class="b a" data-konu="${u.id}">${tam?'Tiklerini kaldır':'Bu konuyu bitirdim'}</button></div></details>`}).join('')}</div></section>`}).join('');
}
/* Deneme: net + beş adımlı analiz + soru kasası. Test: [anahtar, ad, soru sayısı, renk] */
const TESTLER={tyt:[['t','Türkçe',40,'--tur'],['m','Matematik',40,'--mat'],['s','Sosyal',20,'--sos'],['f','Fen',20,'--fiz']],ayt:[['m','Matematik',40,'--amat'],['f','Fizik',14,'--afiz'],['k','Kimya',13,'--akim'],['b','Biyoloji',13,'--abiy']]};
const aytMi=k=>k.endsWith(':ayt'), testler=k=>TESTLER[aytMi(k)?'ayt':'tyt'], topNet=(k,n)=>testler(k).reduce((t,[a])=>t+(+n[a]||0),0), of=x=>x.toFixed(2).replace(/\.?0+$/,'').replace('.',',');
const konuAd=u=>BIRIM[u]?.n||u, denemeAd=k=>D.net[k]?.ad||`${aytMi(k)?'AYT':'TYT'} ${tarih(k)}`;
// Sebep: [düğme, ne zaman, reçete]
const SEBEP={
 bilgi:['Bilmiyordum','Kuralı ya da bilgiyi hatırlamadım','Konunun yalnız o parçasını yeniden izle, ardından aynı tipten 10 soru çöz.'],
 kurma:['Kuramadım','Konuyu biliyorum, soruyu çeviremedim','Aynı konudan her gün 5 soru. Çözüme bakarsan yalnız takıldığın adıma kadar bak.'],
 islem:['İşlem hatası','Yol doğru, hesap yanlış','Bu hafta işlemi alt alta yaz, eksiyi ve paydayı yuvarlak içine al.'],
 dikkat:['Yanlış okudum','Soruyu, şıkkı ya da "değildir"i kaçırdım','Şıklara geçmeden soru kökünün altını çiz: ne istiyor, hangi koşulla?'],
 sure:['Süre yetmedi','Kör turda süresiz çözdüm','90 saniyede yol görünmüyorsa işaretle, geç. Matematik ikinci tura sona kalmasın.']};
const UCUZ=['islem','dikkat','sure'];
let A={k:null,adim:0,tek:false}, F={};
const sorular=k=>Object.entries(D.analiz).filter(([,x])=>x&&x.dn===k);
// Bugün programda olan denemenin anahtarı.
const gunDeneme=()=>bugun+(P[0].b.some(b=>b.isler.some(i=>i.ad==='aytdeneme'))?':ayt':'');
const kacan=k=>testler(k).reduce((t,[a,,n])=>t+n-dy(D.net[k]||{},a)[0],0);
const alan=(ad,k,o='')=>`<label for="f-${k}">${ad}<input id="f-${k}" data-f="${k}" value="${es(F[k]??'')}" autocomplete="off" ${o}></label>`;
function receteKart(r,baslik,alt){
  if(!r.n)return '';const mx=r.sebep[0][1].net,uc=r.sebep.filter(x=>UCUZ.includes(x[0])).reduce((t,x)=>t+x[1].net,0)/r.dn.length;
  return `<section class="k recete"><h2>${baslik}</h2><p>${alt}</p>${r.sebep.map(([k,x])=>`<div class="sb"><span>${SEBEP[k][0]}</span><span class="sbc" aria-hidden="true"><i style="width:${x.net/mx*100}%"></i></span><b>${x.n} soru, ${of(x.net)} net</b></div>`).join('')}
  ${uc>=1?`<p class="yorum y2">En ucuz netin: deneme başına ${of(uc)}. İşlem, okuma ve süre hatası yeni konu istemez.</p>`:''}
  <h3>Bu haftanın reçetesi</h3>${r.sebep.slice(0,2).map(([k])=>`<div class="kural">${simge('ok','#c8352b')}<div><h3>${SEBEP[k][0]}</h3><p>${SEBEP[k][2]}</p></div></div>`).join('')}
  ${r.geri.length?`<h3>İki ayrı denemede kaçan konular</h3><p>Bunlara geri dön, tekrar görevine de düşer.</p><div class="sira">${r.geri.slice(0,4).map(u=>BIRIM[u]?`<button class="b a" data-durak="${u}">${es(konuAd(u))}</button>`:`<span class="etk">${es(u)}</span>`).join('')}</div>`:r.dn.length>1?'<p class="soluk">İki denemede birden kaçan konu yok. Tek yanlış için konuya geri dönme.</p>':''}</section>`;
}
const ADIM=[['Kör tur','20 dk'],['Cevap anahtarı','5 dk'],['Sebep','15 dk'],['Yeniden çöz','30 dk'],['Reçete','5 dk']];
function analizEkran(){
  const k=A.k,n=k&&D.net[k],bas=(p)=>`<div class="ust"><div><button class="b a" data-adim="0">Denemelere dön</button></div><h1>${A.tek?'Net gir':ADIM[A.adim-1][0]}</h1>${A.tek?'':`<div class="adimlar" role="img" aria-label="Adım ${A.adim}, toplam 5">${ADIM.map((x,i)=>`<i class="${i<A.adim?'d':''}"></i>`).join('')}</div>`}<p>${A.tek?'':ADIM[A.adim-1][1]+'. '}${p}</p></div>`;
  const git=(i,t,o='')=>`<button class="b" data-adim="${i}" ${o}>${t}</button>`;
  if(A.adim===1)return bas('Cevap anahtarını açma. Süre de yok.')+`<section class="k">${[['soru','Boş bıraktıklarına ve emin olmadıklarına dön','Çalışmadığın konuların sorularını geç.'],['kural','Kâğıda sonucu yaz','Çözdüysen tik, yine olmadıysa çarpı.'],['kilit','Neden önce bu?','Süresiz çözdüğün soru süre sorunudur, çözemediğin konu sorunu. Anahtarı görünce bu ayrım kaybolur.']].map(([i,b,t])=>`<div class="kural">${simge(i,'#c8352b')}<div><h3>${b}</h3><p>${t}</p></div></div>`).join('')}<div class="sira" style="margin-top:12px">${git(2,'Kör tur bitti')}</div></section>`;
  if(A.adim===2){const t=TESTLER[F.tur||'tyt'];return bas('Doğru ve yanlış sayını yaz, neti ben hesaplarım.')+`<form class="k" id="netform"><div class="sira">${[['tyt','TYT'],['ayt','AYT']].map(([x,a])=>`<button type="button" class="b ${(F.tur||'tyt')===x?'on':'a'}" aria-pressed="${(F.tur||'tyt')===x}" data-tur="${x}">${a}</button>`).join('')}</div>
    <div class="dy">${t.map(([x,a,m])=>`<b>${a}<small>${m} soru</small></b>${alan('Doğru',x+'d','inputmode="numeric"')}${alan('Yanlış',x+'y','inputmode="numeric"')}<output id="o-${x}">0</output>`).join('')}</div>
    <div class="ikili">${alan('Deneme adı','ad','placeholder="3D TYT 4" maxlength="24"')}<label for="f-d">Tarih<input id="f-d" data-f="d" type="date" value="${F.d||bugun}" max="${bugun}"></label></div><p id="nethata" role="alert"></p><div class="sira" style="margin-top:12px"><button class="b" type="submit">Kaydet</button>${k&&n?'<button type="button" class="b a" data-netsil="1">Bu denemeyi sil</button>':''}</div></form>`}
  if(!n)return bas('Önce netini kaydet.')+`<div class="sira">${git(2,'Net gir')}</div>`;
  const l=sorular(k),tt=testler(k),q=tt.find(x=>x[0]===F.qt)||tt[0];
  if(A.adim===3){
    const ek=(EK_KONU[aytMi(k)?'ayt':'tyt'][q[0]]||[]),ders=aytMi(k)?[]:{m:['mat','geo'],t:['tur'],f:['fiz','kim','biy']}[q[0]]||[],b=UNITS.filter(u=>ders.includes(u.s)),bas_=u=>ISLER[u.s].some(i=>i.u===u.id&&bittiMi(i.id)),op=u=>`<option value="${u.id}" ${F.qu===u.id?'selected':''}>${es(u.n)}</option>`,g=(a,x)=>x.length?`<optgroup label="${a}">${x.map(op).join('')}</optgroup>`:'';
    return bas(`${kacan(k)} soru kaçmış, ${l.length} tanesini yazdın. Çalıştığın konulardan en fazla 8 soru yaz.`)+`<section class="k" style="display:grid;gap:12px"><div class="dortlu">${tt.map(([x,a])=>`<button class="b ${x===q[0]?'on':'a'}" aria-pressed="${x===q[0]}" data-qt="${x}">${a}</button>`).join('')}</div>
    <div class="ikili dar">${alan('Soru no','qno','inputmode="numeric" maxlength="2"')}<label for="f-qu">Konu<select id="f-qu" data-f="qu"><option value="">Seç</option>${ek.map(x=>`<option ${F.qu===x?'selected':''}>${es(x)}</option>`).join('')}${g('Çalıştığın konular',b.filter(bas_))}${g('Henüz çalışmadığın',b.filter(u=>!bas_(u)))}</select></label></div>
    <div class="ikili">${[[1,'Yanlış'],[0,'Boş']].map(([x,a])=>`<button class="b ${(F.qy??1)===x?'on':'a'}" aria-pressed="${(F.qy??1)===x}" data-qy="${x}">${a}</button>`).join('')}</div><p id="nethata" role="alert"></p>
    <h3>Neden kaçtı? Dokununca kaydedilir.</h3>${Object.entries(SEBEP).map(([x,[a,b]])=>`<button class="b sebep" data-sebep="${x}">${a}<small>${b}</small></button>`).join('')}</section>
    ${l.length>=8?'<p class="ust"><span>8 soru yeter. Fazlası kasada birikir, geri gelmesi haftaları bulur.</span></p>':''}${l.length?`<section class="k"><h2>Yazdıkların</h2>${l.reverse().map(([id,x])=>`<div class="is iki"><div class="ad">${tt.find(t=>t[0]===x.t)?.[1]} ${x.no}: ${es(konuAd(x.u))}<small>${x.y?'Yanlış':'Boş'}, ${SEBEP[x.r][0].toLocaleLowerCase('tr')}</small></div><button class="ac" data-qsil="${id}" aria-label="${x.no}. soruyu sil">Sil</button></div>`).join('')}</section>`:''}<div class="sira">${git(4,'Yeniden çözmeye geç')}</div>`}
  if(A.adim===4){const kal=l.filter(([,x])=>!x.son);return bas(l.length?`${l.length-kal.length}/${l.length} soru yeniden çözüldü.`:'Yazılmış soru yok.')+`<section class="k">${[['1','Çözüme bakmadan bir daha dene, en fazla 5 dakika.'],['2','Olmazsa çözümü yalnız takıldığın adıma kadar aç, kapat, devam et.'],['3','Sonunda boş kâğıda baştan çöz. Video en son çare.']].map(([a,t])=>`<div class="kural"><b class="no">${a}</b><p>${t}</p></div>`).join('')}</section>
    ${l.map(([id,x])=>`<section class="k soru ${x.son?'burada':''}"><h3>${tt.find(t=>t[0]===x.t)?.[1]} ${x.no}</h3><p>${es(konuAd(x.u))}</p>${x.son?`<p class="soluk">${x.kutu>2?'Kasadan çıktı.':`Kasada, ${tarih(kasaGunu(x))} günü geri gelir.`}</p>`:`<div class="ikili"><button class="b" data-coz="${id}">Kendim çözdüm</button><button class="b a" data-bak="${id}">Çözüme baktım</button></div>`}</section>`).join('')}<div class="sira">${git(5,'Reçeteyi göster')}</div>`}
  const gorev=k===gunDeneme()&&P[0].b.flatMap(b=>b.isler).find(i=>i.ad==='analiz'&&!bittiMi(i.id));
  return bas(`${es(denemeAd(k))}: ${of(topNet(k,n))} net.`)+(receteKart(recete({[k]:n},D.analiz),'Bu denemede','Uzun çubuk, en çok net kaptırdığın yer.')||'<section class="k"><p>Soru yazmadın, reçete çıkmadı. Üç yanlış bile yazsan işe yarar.</p></section>')+`<div class="sira"><button class="b" data-bitir="${gorev?.id||''}">${gorev?'Analizi bitir ve tikle':'Bitir'}</button><button class="b a" data-adim="3">Soru ekle</button><button class="b a" data-adim="2">Neti düzelt</button></div>`;
}
// Günün tekrar süresine sığan kasa sorusu.
const kasaPay=()=>{const i=P[0].b.flatMap(b=>b.isler).find(i=>TEKRAR_SAY[i.ad]||i.ad==='yanlis');return i?TEKRAR_SAY[i.ad]||20:3};
const kasaHepsi=()=>Object.values(D.analiz).filter(x=>x&&D.net[x.dn]&&x.son&&x.kutu<3).length;
function kasaEkran(){
  const l=kasaBekleyen(D.net,D.analiz,bugun),g=l.slice(0,kasaPay());
  return `<div class="ust"><div><button class="b a" data-adim="0">Denemelere dön</button></div><h1>Soru kasası</h1><p>${l.length?`${l.length} soru bekliyor${l.length>g.length?`, bugün ilk ${g.length} yeter`:''}.`:`Bugün bekleyen yok. Kasada ${kasaHepsi()} soru var.`} Kendin çözersen 3, 10, 30 gün sonra gelir; üçüncüden sonra kasadan çıkar.</p></div>
  ${g.map(([id,x])=>`<section class="k soru"><h3>${es(denemeAd(x.dn))}, ${testler(x.dn).find(t=>t[0]===x.t)?.[1]} ${x.no}</h3><p>${es(konuAd(x.u))} <span class="soluk">${x.kutu}/3</span></p><div class="ikili"><button class="b" data-coz="${id}">Çözdüm</button><button class="b a" data-bak="${id}">Çözemedim</button></div></section>`).join('')}
  <section class="k"><h2>Soruyu nasıl bulacaksın?</h2><p>Denemeyi atma ya da analiz ederken sorunun fotoğrafını telefonda "Kasa" albümüne koy. Burada deneme adı ve soru numarası yazar.</p></section>`;
}
function denemeEkran(){
  if(alt==='kasa')return kasaEkran();if(A.adim)return analizEkran();
  const l=Object.entries(D.net).filter(e=>e[1]).sort((a,b)=>a[0]<b[0]?1:-1),r=recete(D.net,D.analiz),bk=kasaBekleyen(D.net,D.analiz,bugun).length,ot=ortalama(D.net,false),oa=ortalama(D.net,true);
  const tablo=(ayt)=>{const x=l.filter(([k])=>aytMi(k)===ayt),m=ayt?80:120,sat=([k,n])=>{const h=cizgi(k.slice(0,10),ayt?2:1),s=sorular(k),y=s.filter(([,q])=>!q.son).length;return `<button class="net" data-dn="${k}" aria-label="${es(denemeAd(k))}, ${of(topNet(k,n))} net, analizi aç"><span>${tarih(k)}</span><span class="cz">${testler(k).map(([a,,,c])=>`<i style="width:${Math.max(0,+n[a]||0)/m*100}%;background:var(${c})"></i>`).join('')}<em style="left:${h/m*100}%"></em></span><b>${of(topNet(k,n))}</b><small>${es(n.ad||'')}${n.ad?', ':''}${s.length?`${s.length} soru yazıldı${y?`, ${y} soru yeniden çözülmedi`:''}`:'analiz edilmedi'}</small></button>`};
    return x.length?`<section class="k"><h2>${ayt?'AYT, 80':'TYT, 120'} net üzerinden</h2>${x.slice(0,12).map(sat).join('')}${x.length>12?`<details><summary><span>Daha eskiler</span><span class="orn">${x.length-12}</span></summary>${x.slice(12).map(sat).join('')}</details>`:''}<div class="lej">${TESTLER[ayt?'ayt':'tyt'].map(([,a,,c])=>`<span style="--c:var(${c})">${a}</span>`).join('')}<span class="cz_">Hedef çizgisi</span></div></section>`:''};
  return `<div class="ust"><h1>Denemeler</h1><p>${ot==null&&oa==null?'Denemenin işi eksiğini bulmak. İlkini analiz et, gerisi burada birikir.':`Son denemelerin ortalaması, en fazla dördü: ${ot==null?'':`TYT <b>${of(ot)}</b>`}${ot!=null&&oa!=null?', ':''}${oa==null?'':`AYT <b>${of(oa)}</b>`}. Tek denemeye değil buna bak.${[['TYT',false],['AYT',true]].map(([a,x])=>[a,sapma(D.net,x)]).filter(x=>x[1]!=null).map(([a,f])=>` ${a} ${Math.abs(f)<1?'tam çizgide':`hedef çizgisinin ${Math.abs(Math.round(f))} net ${f>0?'üstünde':'altında'}`}.`).join('')}`}</p></div>
  <div class="sira"><button class="b" data-adim="1">Yeni deneme analizi</button><button class="b a" data-adim="2" data-tek="1">Sadece net gir</button></div>
  ${kasaHepsi()?`<button class="k serit kasa" data-kasa="1">${simge('kilit','#c8352b')}<span><b>Soru kasası</b><small>${bk?`${bk} soru bugün bekliyor`:'Bugün bekleyen yok'}, toplam ${kasaHepsi()}</small></span></button>`:''}
  ${r.n?receteKart(r,'Reçeten',r.dn.length>1?`Son ${r.dn.length} deneme birlikte.`:'Tek deneme var, dört olunca güvenilir olur.'):''}${tablo(false)}${tablo(true)}
  <section class="k"><h2>Neden bu beş adım?</h2><p><a href="https://www.youtube.com/watch?v=lTeyTHFddbs" target="_blank" rel="noopener">Eyüp B.</a>: çözüme bakmadan kendin dene, sebebini yaz, sonra yeniden çöz.</p><p><a href="https://www.youtube.com/watch?v=6S2AeDZbl9k" target="_blank" rel="noopener">Oğuz Usta</a>: çalışılmamış konuyu ayıkla, 4 denemeye birlikte bak, çözülmeyeni haftalık geri getir.</p><p><a href="https://7sage.com/blog/the-blind-review-how-to-correctly-prep-for-lsat-part-3" target="_blank" rel="noopener">Kör tur</a>: ABD'deki LSAT sınavına hazırlananların yöntemi.</p><p><a href="https://arxiv.org/abs/1602.07611" target="_blank" rel="noopener">Bir fizik dersi araştırması</a>: çözüm dağıtmak yetmemiş, yanlışını kendi düzeltenler finalde aynı sorularda daha iyi yapmış.</p><p class="soluk">Süreler, 8 soru sınırı ve 3-10-30 gün benim seçimim.</p></section>`;
}
/* Hedef */
const SENARYO=[['Türkçe',35,'t'],['TYT matematik',31,'m'],['Sosyal',10,'s'],['TYT fen',14,'f'],['AYT matematik',32,'am'],['AYT fizik',11,'af'],['AYT kimya',10,'ak'],['AYT biyoloji',11,'ab']];
const testOrt=a=>{const ayt=a.length>1,l=Object.entries(D.net).filter(([k,n])=>n&&aytMi(k)===ayt).sort((x,y)=>x[0]<y[0]?1:-1).slice(0,4);return l.length?of(l.reduce((t,[,n])=>t+(+n[a.at(-1)]||0),0)/l.length):a==='t'?'35':'-'};
const progSatir=p=>`<div class="satir"><span>${es(p[1])}<small>${p[2]}, ${of(p[3])} TYT / ${of(p[4])} AYT</small></span><b>${p[0].toLocaleString('tr')}</b></div>`;
function hesapla(){
  const o=$('#sonuc');if(!o)return;const t=Number(String(F.ht??'').replace(',','.')),a=Number(String(F.ha??'').replace(',','.'));
  if(!(F.ht>''&&F.ha>'')||!(t>=0&&t<=120&&a>=0&&a<=80)){o.innerHTML='<p class="soluk">TYT en fazla 120, AYT en fazla 80 net.</p>';return}
  const s=siraTahmin(t,a)*okul(),p=PROGRAM.filter(x=>x[0]>=s).slice(0,3);
  o.innerHTML=s>2e5?'<p><b class="aralik">200 binin arkası</b></p><p>Eğri bu bölgede güvenilir değil.</p>':`<p><b class="aralik">${bin(s)}</b></p><p>Gerçek sonuç çoğunlukla ${Math.round(s/1200)}-${Math.round(s*1.2/1e3)} bin arasına düşer.</p>${p.map(progSatir).join('')}`;
}
function hedefEkran(){
  const hu=UNITS.filter(u=>!HIZLI.includes(u.id)||!HEPSI.some(i=>i.u===u.id&&!bittiMi(i.id))),hk=HEPSI.filter(i=>hu.some(u=>u.id===i.u)&&!bittiMi(i.id)).reduce((t,i)=>t+i.dk,0),hz=P.length>1?plan(hu,durum(),bugun):P,z=tempo(hz,1,150,D.ayar),oa=ortalama(D.net,true,2),sa=z.ayt/60,kazanc=Math.round(HEPSI.filter(i=>HIZLI.includes(i.u)&&!bittiMi(i.id)).reduce((t,i)=>t+i.dk,0)/60),gerek=64-(oa||0);
  const tr=[8,7,6,5,4,3,2].map(i=>[i,tahmin(RANK[i][1],RANK[i][2])]),alt_=n=>tr.filter(x=>x[1].y[0]>=n).at(-1)?.[0],sans=alt_(2),sinir=alt_(1);
  const yaz=f=>f==null?'deneme yok':Math.abs(f)<1?'tam çizgide':`${of(Math.abs(Math.round(f)))} net ${f>0?'önde':'geride'}`;
  return geri('Hedefe yetişir miyim?','Marmara Elektrik-Elektronik, İngilizce. 2026\'da son giren 31.740. sıradaydı: 81,75 TYT ve 68 AYT neti.')+`
  ${bugun>=TYT_GUN?'<section class="k"><h2>Sınav geldi</h2><p>Bitince netini aşağıya yaz: yaklaşık sıranı ve o sıraya yakın bölümleri görürsün.</p></section>':`<section class="k"><h2>Kısa cevap</h2><p>${sinir==null?'Bugünkü hesapla bu sene Marmara İngilizce yetişmiyor. Aşağıdaki B planına bak.':`${sans==null?'':`Her hafta <b>${rankAd(sans)}${sans<8?' ve üstü':''}</b> yaparsan mümkün. `}${sinir!==sans?`<b>${tr.map(x=>x[0]).filter(i=>i>=sinir&&i<(sans??9)).map(rankAd).join(', ').replace(/, ([^,]*)$/,' ve $1')}</b> için her şeyin iyi gitmesi lazım. `:''}${sinir>2?`${rankAd(sinir-1)} ve altı yetişmez.`:''}`}</p><p>${sinir==null?'':'Garanti değil. '}${gerek<=0?'Hedef AYT netine ulaştın, koru':sa<gerek?`AYT'ye ${Math.round(sa)} saat kalıyor, eksik ${of(Math.round(gerek))} net bu sürede kapanmaz`:`${Math.round(sa)} AYT saatinde ${of(Math.round(gerek))} net lazım: <b>${of(Math.round(sa/gerek*10)/10)} saatte 1 net</b>`}. ${oa==null?'Hızını ilk AYT denemelerin gösterecek.':''}${hk<1?'':` Videoları ${HIZ}x izlediğini sayıyorum; sık durdurursan ihtimal düşer.`}</p></section>
  <section class="k"><h2>${sinir==null?'Hedefin netleri':'Yetişen senaryo'}</h2><p>Her hafta Elmas, iki haftada bir Şimşek, hızlı rota açık. TYT konuları ${hk<1?'bitti':z.bitis&&hk-z.tyt<2?tarih(z.bitis)+' günü biter':'sınava yetişmez'}. TYT 90 ve AYT 64 net yaklaşık ${bin(siraTahmin(90,64)*okul())} eder.</p>
  <table><thead><tr><th scope="col">Test</th><th scope="col">Şimdi</th><th scope="col">Hedef</th></tr></thead><tbody>${SENARYO.map(([a,h,x])=>`<tr><th scope="row">${a}</th><td>${testOrt(x)}</td><td>${h}</td></tr>`).join('')}</tbody></table><p class="soluk">Dağılım benim seçimim.${parseFloat(testOrt('t'))>=33?' Türkçen çok iyi; Marmara Türkçe EE\'ye son girenler 30 yapmış.':''}</p></section>
  <div class="ust"><h2>Her hafta bu rankı yaparsan</h2><p>Sıra tahmini kaba: AYT'de 1 net için ${siraAralik(z).kendi?'senin ölçülen hızını':'6-10 saat'} sayıyorum.</p></div>
  ${tr.map(([i,t])=>{const p=PROGRAM.filter(x=>x[0]>=t.o.orta).slice(0,2);return `<section class="k basamak">${rozet(i)}<div><h3>${rankAd(i)}<span>${aralik(t.o)}</span></h3><p class="yorum y${t.y[0]}">${t.y[1]}</p>${p.length&&t.o.orta<19e4?`<p class="soluk">Ortası tutarsa: ${p.map(x=>`${es(x[1])}${x[1]==='Marmara'?' '+x[2]:''} (${bin(x[0])})`).join(', ')}.</p>`:''}</div></section>`}).join('')}
  ${kazanc<1?'':`<section class="k"><h2>Hızlı rota</h2><p>Az soru getiren 11 konuyu programdan çıkarır. Bu konulardan yılda ortalama 3 soru geliyor, karşılığında ${kazanc} saat kazanırsın.</p><p>AYT'de bir net, sırayı TYT netinin 1,6 katı oynatıyor. Bu yüzden önerim açman.</p><details><summary><span>Hangi konular?</span><span class="orn">11</span></summary>${HIZLI.map(u=>`<p>${DERS[BIRIM[u].s]}: ${es(BIRIM[u].n)}</p>`).join('')}</details><div class="alt"><button class="b ${D.ayar.hizli?'on':''}" aria-pressed="${!!D.ayar.hizli}" data-hizli="1">${D.ayar.hizli?'Hızlı rota açık, kapat':'Hızlı rotayı aç'}</button></div></section>`}
  <section class="k"><h2>Karar günleri</h2><table><thead><tr><th scope="col">Gün</th><th scope="col">TYT</th><th scope="col">AYT</th></tr></thead><tbody>${CIZGI.slice(1,5).map(x=>`<tr class="${x[0]<bugun?'soluk':''}"><th scope="row">${tarih(x[0])}</th><td>${x[1]}</td><td>${x[0]<AYT_DENEME?'-':x[2]}</td></tr>`).join('')}</tbody></table><p class="soluk">${(g=>g?`Sıradaki AYT denemen ${tarih(g.d)}. `:'')(P.find(g=>g.b.some(b=>b.isler.some(i=>i.ad==='aytdeneme'&&!bittiMi(i.id)))))}İlkinden sonra deneme günlerinin biri TYT, biri AYT.</p>
  <p>Son denemelerin kendi günlerinin çizgisine göre: TYT ${yaz(sapma(D.net,false))}, AYT ${yaz(sapma(D.net,true))}.</p><div class="kural">${simge('bayrak','#c8352b')}<div><h3>31 Ocak</h3><p>TYT 62'nin altındaysa hızlı rotayı kesin aç.</p></div></div><div class="kural">${simge('bayrak','#c8352b')}<div><h3>15 Mart</h3><p>Bitmeyen TYT konularını bırak, ağırlığı AYT'ye ver.</p></div></div><div class="kural">${simge('bayrak','#c8352b')}<div><h3>30 Nisan</h3><p>AYT'de çizginin en fazla 5 net altındaysan Marmara İngilizce'ye devam. 5-14 net altındaysan B planı. Daha gerideysen bu sene provadır.</p></div></div><p class="soluk">Bu netler benim tahminim, AYT saatine orantılı.</p></section>`}
  <section class="k"><h2>B planı</h2><p>Hedef mühendislikse bölüm aynı kalır, okul değişir. 2026'da son girenler:</p><h3>İstanbul</h3>${PROGRAM.filter(p=>/Marmara|İstanbul/.test(p[1])).map(progSatir).join('')}<details><summary><span>Diğer şehirler</span><span class="orn">130 bine kadar</span></summary>${PROGRAM.filter(p=>!/Marmara|İstanbul/.test(p[1])&&p[0]<13e4).map(progSatir).join('')}</details>
  <div class="kural">${simge('kilit','#c8352b')}<div><h3>Tercih tuzağı</h3><p>Gitmeyeceğin yeri yazma. Yerleşirsen kayıt olmasan bile sonraki sene okul puanının katsayısı yarıya iniyor. Diploma notu 80 ise 24 puan gider: 40 bin olacak sıra 59 bin olur.</p></div></div>
  <div class="kural">${simge('tek','#c8352b')}<div><h3>Bir sene daha</h3><p>Mümkün ama garanti sigorta değil: 2028'de sorular yeni müfredata göre hazırlanacak. Yeni eklenen konuların mezunlara nasıl uygulanacağı açıklanmadı.</p></div></div>
  <div class="kural">${simge('den','#c8352b')}<div><h3>Alt sınır</h3><p>Mühendislik yazmak için sayısalda ilk 300 bine girmek şart.</p></div></div></section>
  <section class="k"><h2>Bu netle kaçıncı olurum?</h2><div class="dort uclu">${alan('TYT net','ht','inputmode="decimal"')}${alan('AYT net','ha','inputmode="decimal"')}<label for="notum">Diploma notu<input id="notum" inputmode="decimal" autocomplete="off" value="${es(D.ayar.not||'')}"></label></div><div id="sonuc"></div><p class="soluk">Diploma notunu yazarsan bütün tahminler ona göre kayar. Yazmazsan 89 sayıyorum, son girenlerin ortalaması bu.</p></section>
  <section class="k" style="display:grid;gap:10px"><h2>Kaynaklar</h2><p><a href="https://netpuanlar.com/taban-puanlari/u/marmara-universitesi/elektrik-elektronik-muhendisligi" target="_blank" rel="noopener">Marmara EE sıra ve netleri</a><br><a href="https://dokuman.osym.gov.tr/pdfdokuman/2026/YKS/basvuru_kilavuz06022026.pdf" target="_blank" rel="noopener">ÖSYM 2026 kılavuzu: okul puanı ve 300 bin şartı</a><br><a href="https://www.posta.com.tr/yazarlar/sadik-gultekinle-dogru-tercih/2028-yks-nasil-olacak-1-3072595" target="_blank" rel="noopener">2028 YKS değişikliği, köşe yazısı</a></p><p>Net-sıra eğrisini 151 EE programından ben çıkardım. Sınav zorluğu değişirse kayar.</p></section>`;
}
const KURAL=[
 ['ev','Karar evde verilmez','Kahvaltı biter, ayakkabı giyilir. Gidip gitmemeyi kapının dışında düşün.','Yer seçmek, iradeye güvenmekten daha etkili bulundu (Duckworth, 2016).'],
 ['tur','Video bitince soru başlar','Aynı konudan soru çözmeden sonraki videoya geçme. Sadece izlenen konu bitmiş sayılmaz.','Benim kuralım; programdaki sıra da böyle.'],
 ['soru','Beş dakika takıldıysan geç','İşaretle, devam et, test bitince çözüme bak. Sonra kapatıp kendin çöz.','Benim kuralım.'],
 ['tek','Yanlış üç kez geri gelir','Biten konu 3, 10 ve 30 gün sonra döner. Oturmadı dediğin 1. ve 4. günde de gelir.','Yapmadığın tekrar bekler; gün sayıları benim seçimim.'],
 ['den','Analizsiz deneme bitmez','Kör tur, anahtar, sebep, yeniden çöz, reçete. Deneme ekranı seni adım adım götürür.','Eyüp B. ve Oğuz Usta\'nın analiz yönteminden.'],
 ['ay','Kaçan gün borç olmaz','Ertesi gün çift yük yok. Program kalanı yeniden dağıtır, sıra bozulmaz.','Alışkanlık bir gün kaçınca değil, dönülmeyince kopar.'],
 ['bayrak','Zor günde kısa gün','İki gün üst üste boş geçmesin diye "Bugün zor geçiyor" düğmesi var. 70 dakika yeter.','Benim kuralım.'],
 ['menu','Telefon görevi açar, kapanır','Tikle, sayacı başlat, telefonu ters koy. Molada bak.','Dikkat dağıtanı kaldıran öğrenciler hedefini daha çok tuttu (aynı çalışma).'],
 ['harita','Plan yapmak ders değildir','Plan değişikliği sadece pazar, en fazla 15 dakika. Hafta içi listeye uy.','Bunu özellikle sana koydum.'],
 ['kim','Yeni kaynak yasak','Matematikte ana kitap 3D. 345, 3D bittikten sonra zayıf konu içindir.','İki bankayı da bitirmek süreye sığmıyor.'],
 ['fiz','50 dakika ders, 10 dakika mola','Molada ayağa kalk. Dört turdan sonra uzun mola ver.','Benim kuralım, sana uymazsa söyle.'],
 ['acik','Kalkış saati sabit','Uykudan kesip çalışma. Aynı saatte kalk, sınav sabahına vücudun alışsın.','Benim kuralım.']];
function menuEkran(){
  if(alt==='rank')return rankEkran();
  if(alt==='ayt')return aytEkran();
  if(alt==='hedef')return hedefEkran();
  if(alt==='kural')return geri('Kurallar','On iki kural. Altlarında kaynağı ya da benim kararım olduğu yazıyor.')+`<section class="k">${KURAL.map(([i,b,p,k])=>`<div class="kural">${simge(i,'#c8352b')}<div><h3>${b}</h3><p>${p}</p><small>${k}</small></div></div>`).join('')}</section>`;
  if(alt==='hesap'){const top=HEPSI.reduce((t,i)=>t+i.dk,0),v=HEPSI.filter(i=>i.t==='video').reduce((t,i)=>t+i.dk,0);return geri('Hesap nasıl yapıldı','Güven, ama neye güvendiğini bil.')+`<section class="k sayi"><div><b>${Math.round(top/60)}</b>saat iş</div><div><b>${Math.round(v/60)}</b>saat video, ${HIZ}x</div><div><b>${UNITS.length}</b>konu</div></section>
  <section class="k" style="display:grid;gap:10px"><h2>Kesin olanlar</h2><p>Bütün videolar 23 Aralık 2026'da hocaların YouTube listeleriyle tek tek karşılaştırıldı: süresi ve konusu tutuyor.</p><p>Videolar ${HIZ}x hızla sayılıyor. Normal hızda ${Math.round(Object.values(HAM).reduce((t,x)=>t+x,0)/60)} saat, sende ${Math.round(v/60)} saat. Soru süreleri değişmedi.</p><p>Konuların soru sayısı, 2018-2025 kitapçıklarını tek tek sınıflandıran bağımsız bir siteden. ÖSYM konu sözü vermez.</p>
  <h2>Tahmin olanlar</h2><p>Soru çözme süreleri benim tahminim. Kitaplarının içini göremedim, bu yüzden test numarası yazmıyor. Gerçeği sayaç ölçüyor.</p><p>Matematik listesi Eyüp B.'nin 2025 3D TYT dersleri, çünkü 2027 listesinde henüz ders yok. Kitabın yeni baskıysa ders sırası kayabilir.</p>
  <p>AYT için bir tur 180, tekrarla 290 saat diyorum. Hocalarının AYT anlatımları yaklaşık 127 saat, ${HIZ}x ile 85; üstüne yaklaşık 95 saat soru çözümü ekledim. Sıra tahminlerinde 1 AYT neti 6-10 saat sayılıyor. Bu benim varsayımım, hızlı izliyorsun diye düşürmedim.</p>
  ${(([g,p])=>`<h2>Senin hızın</h2><p>${g<300||!p?`Kartlardaki "Başla" sayacı gerçek süreni yazıyor. 5 saatlik iş birikince tahminimle karşılaştırırım, şu an ${saat(g)}. Videoyu durdurup not alıyorsan fark burada çıkar.`:`Benim tahminim ${saat(p)}, sayaçta ${saat(g)}. ${Math.abs(g/p-1)<.1?'Tahmin tutuyor.':`İşler tahminimden %${Math.round(Math.abs(g/p-1)*100)} ${g>p?'uzun':'kısa'} sürüyor, bana söyle, süreleri düzelteyim.`} Sayaçsız çalıştığın süre burada görünmez.`}</p>`)(hizim())}
  <h2>Eksik olanlar</h2><p>Sosyal için kaynağın yok, AYT kaynaklarını da henüz yazmadın. İkisinin süresi ayrıldı, içi boş. Binom, karmaşık sayılar, dönüşümler, çember analitiği ve üçgende merkezler AYT bölümünde eklenecek.</p>
  <h2>Kaynaklar</h2><p><a href="https://egitimkocu.org/soru-dagilimlari/yks/tyt" target="_blank" rel="noopener">TYT soru dağılımı</a><br><a href="https://www.youtube.com/playlist?list=PLto0Y-Oz3y1rPpT7erasTemD-SzX3e4AC" target="_blank" rel="noopener">Eyüp B. matematik</a><br><a href="https://www.youtube.com/playlist?list=PLto0Y-Oz3y1of5PHEoL9WTJaGaoi4CyCW" target="_blank" rel="noopener">Eyüp B. geometri</a><br><a href="https://www.youtube.com/playlist?list=PLwyfvkhKMmwqWbRHpDnhpBCRxiyNkZgq0" target="_blank" rel="noopener">Altuğ Güneş fizik</a><br><a href="https://www.youtube.com/playlist?list=PLB0hn7Hw33ssbcLtCDjnzgIWIALTQH-Mn" target="_blank" rel="noopener">Ferrum kimya</a><br><a href="https://www.youtube.com/playlist?list=PLqLwBmByktJWEP58XKgI5LE1BeMTOkhjJ" target="_blank" rel="noopener">Biosem biyoloji</a><br><a href="https://www.youtube.com/playlist?list=PLVsjxq1KrcgzyfIp2GPiyxQgbg7Xi_nHz" target="_blank" rel="noopener">Emek Taştan Türkçe</a><br><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4856169/" target="_blank" rel="noopener">Duckworth, 2016</a></p></section>`}
  if(alt==='ayar'){const a=ayar(),nis=a.acik.find(x=>x>'2027-01-31')||'';return geri('Ayarlar','Değişiklik programı hemen yeniden kurar.')+`<section class="k" style="display:grid;gap:12px"><h2>Günlük süre</h2><div class="sira"><button class="b ${a.dk?'a':'on'}" aria-pressed="${!a.dk}" data-dk="0">Kademeli</button>${[240,300,360,420,480].map(d=>`<button class="b ${a.dk===d?'on':'a'}" aria-pressed="${a.dk===d}" data-dk="${d}">${d/60} sa</button>`).join('')}</div>${a.dk?`<p><b>Sabit ${of(a.dk/60)} saat seçili, sınava kadar hiç artmaz.</b></p>`:''}
  <p>Kademeli: 10 Ocak'a kadar 5 saat, 24 Ocak'a kadar 6 saat, sonra 7 saat.</p>
  <h2>Deneme günleri</h2><div class="sira">${[1,2,3,4,5,6,0].map(g=>`<button class="b ${a.deneme.includes(g)?'on':'a'}" aria-pressed="${a.deneme.includes(g)}" data-den="${g}">${KISA[g]}</button>`).join('')}</div>
  <h2>Boş gün</h2><div class="sira">${[1,2,3,4,5,6,0].map(g=>`<button class="b ${a.tatil===g?'on':'a'}" aria-pressed="${a.tatil===g}" data-tat="${g}">${KISA[g]}</button>`).join('')}</div>
  <label for="cikissaat">Kapıdan çıkış saatin<input id="cikissaat" type="time" value="${es(a.cikis||'')}"></label><p class="soluk">Sayfa bildirim gönderemiyor. Aynı saate iPhone'da alarm kur, adı "Ayakkabı" olsun.</p>
  <label for="nisan">Nisandaki açık öğretim sınavı<input id="nisan" type="date" min="2027-02-01" max="2027-06-10" value="${nis}"></label></section>
  <section class="k" style="display:grid;gap:12px"><h2>Yedek</h2><p>Kaydın bu cihazda duruyor. Haftada bir kopyalayıp bana yapıştır: hem yedeğin olur hem ilerlemeni görürüm.</p><button class="b" data-yedek="al">Yedeği kopyala</button>
  <label for="yedek" style="display:grid;gap:6px">Yedekten geri yükle<textarea id="yedek" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Kopyaladığın yedeği buraya yapıştır"></textarea></label><button class="b a" data-yedek="yukle">Geri yükle</button></section>`}
  const rh=hafta(),ak=aytDurum(),z=[['hedef','bayrak','Yetişir mi?','Ranklar, karar günleri, B planı'],['rank','kupa','Rank',`${rankAd(rh.n)}, ${rh.puan} puan`],['ayt','kilit','AYT kapısı',ak.acik?'Açık':`${ak.n}/${AYT_ZINCIR.length} konu, tahmini ${tarih(kapiGunu())}`],['hesap','grafik','Hesap nasıl yapıldı','Neye güveniyorsun, ne tahmin'],['kural','kural','Kurallar','On iki kural'],['ayar','ayar','Ayarlar','Süre, çıkış saati, deneme günü'],['ses','ses',sessiz?'Sesi aç':'Sesi kapat','Tik ve sayaç sesleri']];
  const yuzde=s=>{const l=ISLER[s];return l.filter(i=>bittiMi(i.id)).reduce((t,i)=>t+i.dk,0)/l.reduce((t,i)=>t+i.dk,0)};
  return `<div class="ust"><h1 class="baslik">YKS yolu</h1><p>TYT'ye ${gunFarki(bugun,TYT_GUN)}, AYT'ye ${gunFarki(bugun,AYT_GUN)} gün.</p></div><section class="k kart"><canvas id="portre" width="28" height="32" role="img" aria-label="Karakterin"></canvas><div>${['mat','geo','fiz','kim','biy','tur'].map(s=>`<div class="stat">${simge(s,`var(--${s})`)}${cubuk(yuzde(s),10,`var(--${s})`)}<b>%${Math.round(yuzde(s)*100)}</b></div>`).join('')}</div></section><section class="k menu"><button data-git="bugun">${simge('ok','#ffc93c','class="ok"')}${simge('ev')}<span>Devam et<small>${(b=>b?ad(b):P[0].tur==='basla'?'Yarın başlıyoruz':'Bugün görev kalmadı')(P[0].b.find(b=>!b.isler.every(i=>bittiMi(i.id))))}</small></span></button>${z.map(([k,i,b,s])=>`<button data-alt="${k}">${simge('ok','#ffc93c','class="ok"')}${simge(i)}<span>${b}<small>${s}</small></span></button>`).join('')}</section>`;
}
// Sayaçla ölçülen konu süresi / benim tahminim. Yalnız sayacı da tiki de olan gün ve konu sayılır.
const hizim=()=>Object.keys(D.olcum).filter(k=>k.startsWith('s:')&&BIRIM[k.slice(13)]).reduce((o,k)=>{const p=HEPSI.filter(i=>i.u===k.slice(13)&&D.done[i.id]===k.slice(2,12)).reduce((t,i)=>t+(k.slice(2,12)<HIZ_GUN&&HAM[i.id]||i.dk),0);return p?[o[0]+ +D.olcum[k],o[1]+p]:o},[0,0]);
const geri=(b,p)=>`<div class="ust"><div><button class="b a" data-alt="">Menüye dön</button></div><h1>${b}</h1><p>${p}</p></div>`;
const SEK=[['bugun','ev','Bugün',bugunEkran],['harita','harita','Harita',haritaEkran],['dersler','tur','Dersler',dersEkran],['deneme','grafik','Deneme',denemeEkran],['menu','menu','Menü',menuEkran]];
function ciz(){
  P=plan(birimler(),durum(),bugun);if(!P.length)P=[{d:bugun,tur:'bitti',b:[],dk:0}];
  const acik=[...ekran.querySelectorAll('details[open]')].map(d=>d.id),od=document.activeElement,sec=od?.dataset&&Object.entries(od.dataset)[0];
  ekran.innerHTML=SEK.find(s=>s[0]===sekme)[3]();
  acik.forEach(i=>{const e=document.getElementById(i);if(e)e.open=true});
  if(sec&&ekran!==od)[...document.querySelectorAll(`[data-${sec[0]}]`)].find(e=>e.dataset[sec[0]]===sec[1])?.focus({preventScroll:true});
  $('#nav').innerHTML=SEK.map(([k,i,a])=>`<button data-git="${k}" ${k===sekme?'aria-current="page"':''}>${simge(i)}${a}</button>`).join('');
  portre();kapim();patika();cikisYaz();hesapla();netYaz();basarimCiz();
  const k=gunFarki(bugun,TYT_GUN);$('#gunsay').textContent=k>0?`TYT'ye ${k} gün`:k===0?'TYT bugün':k===-1?'AYT bugün':'Yol bitti';
}
const ayarKoy=(k,v)=>{koy('ayar',k,v);const {dk,deneme,tatil}=ayar();koy('ayar','g:'+bugun,{dk,deneme,tatil})};
function tikle(id,el){
  if(gunKontrol())return;
  const v=!bittiMi(id),eski=hafta().n,durakE=yolDurum().l.filter(x=>x.ok).map(x=>x.id);if(v){bip(523,784);patlat(el)}else bip(220);
  // Gösterilen tekrar konuları saklanır; not sonradan değişse de yapılan yapılmış, bekleyen bekliyor kalır.
  if(v&&TEKRAR_SAY[id.slice(13)])koy('olcum','t:'+id,tekrarlar(UNITS,durum().done,bugun,D.olcum,TEKRAR_SAY[id.slice(13)]).map(u=>u.id).join(' ')||'-');
  const iz=scrollY;koy('done',id,v?bugun:'');ciz();scrollTo(0,iz);
  const yeni=hafta().n;if(v&&yeni>eski){bip(523,659,784,1047,1319);bildir(RANK[yeni][2]?`Hedefini aştın: ${rankAd(yeni)}`:`Yeni rank: ${rankAd(yeni)}`);return}
  if(v){const t=P[0].b.flatMap(b=>b.isler);if(t.length&&t.every(i=>bittiMi(i.id))){bip(523,659,784,1047);bildir('Gün bitti. Kitabı kapatabilirsin.')}else{const gec=yolDurum().l.find(x=>x.ok&&!durakE.includes(x.id));if(gec)bildir(`Durağa vardın: ${gec.ad}`)}if(id===yolId('kapi')){scrollTo({top:0});bildir('En zor görev bitti.')}else if(id===yolId('kutup')){scrollTo({top:0});bildir('Geldin. Şimdi ilk görev.')}}
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const s=b.dataset;
  if(s.tik)return tikle(s.tik,b);
  if(s.gor){gorunum=s.gor;bip(392);ciz();gorunum==='yol'?banaGit():scrollTo(0,0);return}
  if(s.durak){const u=BIRIM[s.durak];bip(392);if(!u){sekme='menu';alt=/^(tyt|ayt)$/.test(s.durak)?'hedef':'ayt';ciz();scrollTo(0,0);return}sekme='dersler';alt=null;A.adim=0;ciz();const e=document.getElementById('k-'+u.id);e.open=true;e.scrollIntoView({block:'center'});e.querySelector('summary').focus({preventScroll:true});return}
  if(s.kasa){sekme='deneme';alt='kasa';A.adim=0;bip(392);ciz();basa();return}
  if(s.analiz){const k=D.net[gunDeneme()]?gunDeneme():null;sekme='deneme';alt=null;analizAc(k);return}
  if(s.dn)return analizAc(s.dn);
  if(s.adim){const n=+s.adim;alt=null;if(n===1||s.tek){A={k:null,adim:n,tek:!!s.tek};F={d:bugun,tur:gunDeneme().endsWith(':ayt')?'ayt':'tyt'}}else{if(!n)A={k:null,adim:0,tek:false};else A.adim=n;if(n===2&&A.k)formDoldur(A.k)}bip(392);ciz();basa();return}
  if(s.tur){const q=F.tur||'tyt';if(q!==s.tur){const l=Object.entries(F),say=([k])=>/^[b-z][dy]$/.test(k);F={...Object.fromEntries(l.filter(e=>!say(e))),...F['_'+s.tur],['_'+q]:Object.fromEntries(l.filter(say)),tur:s.tur}}ciz();netYaz();return}
  if(s.qt){F.qt=s.qt;F.qu='';ciz();return}
  if(s.qy){F.qy=+s.qy;ciz();return}
  if(s.sebep)return soruEkle(s.sebep);
  if(s.qsil){koy('analiz',s.qsil,0);bip(220);ciz();return}
  if(s.coz||s.bak){const id=s.coz||s.bak,x=D.analiz[id],kutu=s.coz?x.kutu+1:0;koy('analiz',id,{...x,kutu,son:bugun});bip(...(s.coz?[523,784]:[330]));const y=scrollY;ciz();scrollTo(0,y);bildir(kutu>2?'Kasadan çıktı.':`${KASA_GUN[kutu]} gün sonra geri gelir.`);return}
  if(s.bitir!==undefined){A={k:null,adim:0,tek:false};if(s.bitir){sekme='bugun';ciz();const t=document.querySelector(`[data-tik="${s.bitir}"]`);t.scrollIntoView({block:'center'});tikle(s.bitir,t)}else{ciz();scrollTo(0,0)}return}
  if(s.knot){const [u,n]=s.knot.split('|');if(D.olcum['k:'+u]!==+n){koy('olcum','k:'+u,+n);koy('olcum','g:'+u,bugun)}bip(523,784);const y=scrollY;ciz();scrollTo(0,y);bildir(['30 dakikalık ek soru programa girdi.','3, 10 ve 30 gün sonra döner.','Sağlam. 10 ve 30 gün sonra döner.'][n]);return}
  if(s.hizli){koy('ayar','hizli',D.ayar.hizli?0:1);bip(440);const y=scrollY;ciz();scrollTo(0,y);bildir(D.ayar.hizli?'11 konu programdan çıktı.':'11 konu geri geldi.');return}
  if(s.rank){sekme='menu';alt='rank';bip(392,523);ciz();scrollTo(0,0);return}
  if(s.git){sekme=s.git;alt=null;A.adim=0;bip(392);ciz();s.git==='harita'&&gorunum==='yol'?banaGit():scrollTo(0,0);return}
  if(s.yedek){const k=$('#yedek');
    if(s.yedek==='al'){const t=yedekAl();(navigator.clipboard?.writeText(t)??Promise.reject()).then(()=>bildir('Kopyalandı.'),()=>{k.value=t;k.focus();k.select();bildir('Aşağıdaki metni elle kopyala.')})}
    else{const y=yedekOku(k.value),n=y&&yedekFark(y);
      if(n&&k.dataset.onay!==k.value){k.dataset.onay=k.value;bildir(`Bu telefondaki ${n} kayıt yedektekiyle değişecek. Eminsen bir daha bas.`);return}
      if(y&&yedekYukle(y)){bip(523,784);bildir('Yedek geri yüklendi.')}else bildir(yerelVar?'Bu metin yedek değil. Tamamını yapıştırdığından emin ol.':'Kaydedilemedi. Telefonda yer aç, yeniden dene.')}return}
  if(s.hafta){acikHafta=acikHafta===s.hafta?'':s.hafta;bip(330);const y=scrollY;ciz();scrollTo(0,y);return}
  if(s.alt!==undefined){if(s.alt==='ses'){sessiz=!sessiz;try{localStorage.setItem(KEY+'ses',sessiz?'0':'1')}catch{}bip(523)}else alt=s.alt||null;bip(392);ciz();if(s.alt!=='ses')scrollTo(0,0);return}
  if(s.ek){koy('ek',bugun,Math.max(0,(D.ek[bugun]||0)+ +s.ek));bip(440);ciz();return}
  if(s.kisa){koy('kisa',bugun,D.kisa[bugun]?0:1);bip(330);ciz();scrollTo(0,0);return}
  if(s.konu){const x=HEPSI.filter(i=>i.u===s.konu),tam=x.every(i=>bittiMi(i.id)),toplu=x.some(i=>String(D.done[i.id]).endsWith('t'));for(const i of x)if(tam?!toplu||D.done[i.id].endsWith('t'):!bittiMi(i.id))koy('done',i.id,tam?'':gunEkle(bugun,-1)+'t');bip(...(tam?[220]:[523,784]));ciz();return}
  if(s.dk){ayarKoy('dk',+s.dk);bip(440);ciz();return}
  if(s.den){const g=+s.den,l=ayar().deneme;ayarKoy('deneme',l.includes(g)?l.filter(x=>x!==g):[...l,g]);bip(440);ciz();return}
  if(s.tat){ayarKoy('tatil',ayar().tatil===+s.tat?-1:+s.tat);bip(440);ciz();return}
  if(s.netsil){if(!s.emin){b.dataset.emin='1';b.textContent='Emin misin? Soruları da silinir';return}const k=A.k;for(const [id] of sorular(k))koy('analiz',id,0);koy('net',k,0);A={k:null,adim:0,tek:false};ciz();scrollTo(0,0);bildir('Deneme silindi.');return}
  if(s.ayt){koy('done','b:ayt',bugun);sekme='menu';alt='ayt';bip(523,784);ciz();scrollTo(0,0);return}
  if(s.odak){odakAc(P[0].b[+s.odak]);return}
  if(s.o)odakTus(s.o);
});
// iPhone saat tekerleği dönerken de change yollar: orada yalnız kaydet, ekranı tekerlek kapanınca çiz.
document.addEventListener('focusout',e=>{const t=e.target;if(t.id==='cikissaat'&&t.value!==t.defaultValue){setTimeout(ciz);bildir(t.value?'Kaydettim. Aynı saate alarm da kur.':'Çıkış saati kaldırıldı.')}});
document.addEventListener('change',e=>{if(e.target.id==='cikissaat'){koy('ayar','cikis',e.target.value)}else if(e.target.id==='nisan'){const v=e.target.value;koy('ayar','acik',[...ayar().acik.filter(x=>x<'2027-02-01'),...(v>='2027-02-01'&&v<='2027-06-10'?[v]:[])]);ciz();bildir(v?'Sınav haritaya eklendi.':'Tarih kaldırıldı.')}});
document.addEventListener('input',e=>{const k=e.target.dataset?.f;if(k){F[k]=e.target.value;if(/^[b-z][dy]$/.test(k))netYaz();if(k==='ht'||k==='ha')hesapla()}else if(e.target.id==='notum'){const v=Number(e.target.value.replace(',','.'));if(e.target.value===''||v>=50&&v<=100){koy('ayar','not',v||0);hesapla()}}});
// Neti kaydedilmiş deneme: sorusu yoksa sebep adımından, varsa reçeteden açılır.
function analizAc(k){A={k,adim:k?(sorular(k).length?5:3):1,tek:false};F={d:bugun,tur:gunDeneme().endsWith(':ayt')?'ayt':'tyt'};if(k)formDoldur(k);bip(392);ciz();basa()}
// Eski kayıtta yalnız net var: 8,75 net 9 doğru 1 yanlış olarak açılır.
const dy=(n,a)=>{if(n[a+'d']!=null)return [n[a+'d'],n[a+'y']||0];const x=+n[a]||0,d=Math.max(0,Math.ceil(x));return [d,Math.round((d-x)*4)]};
function formDoldur(k){const n=D.net[k];if(!n)return;F={tur:aytMi(k)?'ayt':'tyt',d:k.slice(0,10),ad:n.ad||''};for(const [a] of testler(k))[F[a+'d'],F[a+'y']]=dy(n,a)}
const netOku=()=>{const o={};for(const [a,ad_,m] of TESTLER[F.tur||'tyt']){const [x,y]=['d','y'].map(q=>{const h=String(F[a+q]??'').trim();return h===''?0:/^\d+$/.test(h)?+h:NaN});if(!(x+y<=m))return {hata:`${ad_}: doğru ve yanlış toplamı en fazla ${m} olabilir.`,odak:a+'d'};Object.assign(o,{[a]:x-y/4,[a+'d']:x,[a+'y']:y})}return {o}};
function netYaz(){for(const [a,,m] of TESTLER[F.tur||'tyt']){const e=$('#o-'+a),x=+F[a+'d']||0,y=+F[a+'y']||0;if(e)e.textContent=x+y<=m?of(x-y/4):'?'}}
function soruEkle(r){
  if(!D.net[A.k]){A={k:null,adim:0,tek:false};ciz();basa();bildir('Bu deneme başka yerde silinmiş.');return}
  const no=+F.qno,q=testler(A.k).find(x=>x[0]===F.qt)||testler(A.k)[0],hata=(t,i)=>{$('#nethata').textContent=t;$(i).focus()};
  if(!Number.isInteger(no)||no<1||no>q[2])return hata(`Soru numarası 1 ile ${q[2]} arasında olmalı.`,'#f-qno');if(!F.qu)return hata('Konuyu seç.','#f-qu');
  const id=`${A.k}:${q[0]}${no}`,v=D.analiz[id]||{};koy('analiz',id,{dn:A.k,t:q[0],u:F.qu,r,y:F.qy??1,no,kutu:v.kutu||0,son:v.son||''});F.qno='';F.qu='';bip(523,784);const y=scrollY;ciz();scrollTo(0,y);$('#f-qno').focus({preventScroll:true});bildir(`${q[1]} ${no} ${v.dn?'düzeltildi':'yazıldı'}.`);
}
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id!=='netform')return;
  const {o,hata,odak}=netOku(),h=t=>{$('#nethata').textContent=t};if(hata){h(hata);$('#f-'+odak).focus();return}
  const gun=F.d||bugun;if(gun>bugun){h('Geçerli bir tarih seç.');return}if(!Object.values(o).some(Boolean)){h('En az bir testin sayısını yaz.');return}
  const k=gun+(F.tur==='ayt'?':ayt':''),eski=A.k;if(eski&&!D.net[eski]){A.k=null;h('Bu deneme başka yerde silinmiş. Yeniden kaydetmek için bir daha bas.');return}
  if(eski&&aytMi(k)!==aytMi(eski)&&sorular(eski).length){h('Bu denemede yazılmış sorular var, türü değişmez. Yanlış türse denemeyi silip yeniden gir.');return}
  if(k!==eski&&D.net[k]){h('Bu günün denemesi zaten var. Listeden açıp düzelt.');return}
  // Tarih ya da tür düzeltilince yazılmış sorular yeni anahtara taşınır.
  if(eski&&k!==eski){for(const [id,x] of sorular(eski)){koy('analiz',id,0);koy('analiz',`${k}:${x.t}${x.no}`,{...x,dn:k})}koy('net',eski,0)}
  koy('net',k,{...o,ad:String(F.ad||'').trim()});bip(523,659,784);const tek=A.tek;A=tek?{k:null,adim:0,tek:false}:{k,adim:3,tek:false};document.activeElement.blur();ciz();basa();bildir('Deneme kaydedildi.')});

/* Odak sayacı: bitiş saati saklanır, sayfa kapansa da doğru kalır. */
let O=null,oz;const oKay=()=>{try{O?localStorage.setItem(KEY+'odak',JSON.stringify(O)):localStorage.removeItem(KEY+'odak')}catch{}};
// Sayaçta geçen gerçek süre güne ve konuya yazılır; süre tahminlerimin doğruluğu bununla ölçülür.
function odakYaz(){if(!O||O.mola||!O.top)return;
  // Aynı sayaç öbür sekmede bitirildiyse süre zaten yazıldı.
  if(yerelVar){let y=null;try{y=JSON.parse(localStorage.getItem(KEY+'odak')||'null')}catch{}if(!y||y.mola)return}
  const dk=Math.round((O.top-Math.max(0,O.dur??O.bitis-Date.now()))/6e4),k=`s:${O.gun}:${O.kim}`;if(dk>0)koy('olcum',k,(+D.olcum[k]||0)+dk)}
function odakAc(b){const den=b.rutin?.includes('deneme'),dk=Math.min(den?180:50,b.isler.filter(i=>!bittiMi(i.id)).reduce((t,i)=>t+i.dk,0)||50);O={ad:ad(b),bitis:Date.now()+dk*6e4,mola:false,top:dk*6e4,gun:bugun,kim:b.u||b.rutin||b.s};bip(392,523);oKay();odakCiz()}
function odakCiz(){
  const k=$('#odak');clearInterval(oz);k.hidden=!O;$('#nav').inert=ekran.inert=!!O||!$('#basarim').hidden;if(!O)return;
  k.innerHTML=`<div><h2>${O.mola?'Mola':es(O.ad)}</h2><p>${O.mola?'Ayağa kalk, su iç.':'Telefonu ters koy.'}</p></div><canvas id="ates" width="180" height="104" aria-hidden="true"></canvas><div class="saat" role="timer"></div><div class="sira"><button class="b a" data-o="dur">${O.dur?'Devam et':'Duraklat'}</button><button class="b" data-o="${O.mola?'don':'mola'}">${O.mola?'Derse dön':'10 dk mola'}</button><button class="b r" data-o="cik">Bitir</button></div>`;
  const yaz=()=>{const s=Math.max(0,Math.ceil(((O.dur??O.bitis-Date.now()))/1000));k.querySelector('.saat').textContent=`${String(s/60|0).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
    sahneCiz(k.querySelector('canvas').getContext('2d'),az.matches?0:Date.now()/250|0,{icerde:1,kitap:kitap(),saat:new Date().getHours()});
    if(!s&&!O.bitti){O.bitti=true;oKay();bip(784,659,784,1047);k.querySelector('p').textContent=O.mola?'Mola bitti.':'Süre doldu. Biteni tikle, mola ver.'}};
  yaz();oz=setInterval(yaz,500);k.querySelector('button').focus();
}
function odakTus(t){if(t==='don'){O=O.kalan>1000?{ad:O.ad,mola:false,bitis:Date.now()+O.kalan,top:O.kalan,gun:bugun,kim:O.kim}:null;bip(392,523)}else if(t==='cik'){odakYaz();O=null;bip(330)}else if(t==='dur'){if(O.dur!=null){O.bitis=Date.now()+O.dur;delete O.dur}else O.dur=Math.max(0,O.bitis-Date.now());bip(330)}else{odakYaz();O={ad:O.ad,kim:O.kim,mola:true,kalan:Math.max(0,O.dur??O.bitis-Date.now()),bitis:Date.now()+6e5};bip(523,392)}oKay();odakCiz();if(!O)ciz()}
try{O=JSON.parse(localStorage.getItem(KEY+'odak')||'null');if(O&&O.dur==null&&Date.now()-O.bitis>36e5){odakYaz();O=null;oKay()}}catch{}

/* Sahne */
const kitap=()=>P[0]?.b.filter(b=>b.isler.every(i=>bittiMi(i.id))).length||0;
const c=$('#sahne').getContext('2d');let kare=0;
function sahne(){
  if(document.hidden)return;kare++;portre();kapim();yolla(1);
  const g=P[0],t=g.b.flatMap(b=>b.isler),v=bittiMi(yolId('kutup')),hedef=v?1:bittiMi(yolId('kapi'))?.5:0;
  if(az.matches)konum=hedef;else konum+=Math.sign(hedef-konum)*Math.min(.05,Math.abs(hedef-konum));
  sahneCiz(c,az.matches?0:kare,{x:konum,yuru:Math.abs(hedef-konum)>.001,icerde:v&&konum>.99,kitap:kitap(),hepsi:t.length&&t.every(i=>bittiMi(i.id)),saat:new Date().getHours()});
}
const portre=()=>{const p=$('#portre');if(!p)return;const x=p.getContext('2d'),f=az.matches?0:kare;x.fillStyle='#7ccbee';x.fillRect(0,0,28,32);x.fillStyle='#62b34f';x.fillRect(0,24,28,8);x.fillStyle='#4b8f4a';x.fillRect(0,24,28,1);kisi(x,6,11-(f%8<4?0:1),0,0);kedi(x,18,19,f)};
const gunKontrol=()=>{const y=bugunKi();if(y!==bugun){bugun=y;acikHafta=null;ciz();bildir('Yeni gün başladı.');return true}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){gunKontrol();gonder()}});addEventListener('online',gonder);addEventListener('storage',e=>{if(e.key===KEY+'odak'){try{O=JSON.parse(e.newValue||'null')}catch{O=null}odakCiz();return}if(e.key===KEY||e.key===KEY+'bekle'){oku();gonder();if(!/INPUT|SELECT/.test(document.activeElement?.tagName))ciz()}});setInterval(()=>{gunKontrol();cikisYaz()},30000);
ciz();konum=bittiMi(yolId('kutup'))?1:bittiMi(yolId('kapi'))?.5:0;sahne();setInterval(sahne,150);odakCiz();bagla();
}
