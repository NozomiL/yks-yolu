{
const $=s=>document.querySelector(s), ekran=$('#ekran');
const es=v=>String(v).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const bugunKi=()=>{const t=new Date();return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`};
const GUN=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'],AY=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
const KISA=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
const tarih=d=>+d.slice(8,10)+' '+AY[+d.slice(5,7)-1];
const DERS={mat:'Matematik',prob:'Problemler',geo:'Geometri',fiz:'Fizik',kim:'Kimya',biy:'Biyoloji',tur:'Türkçe',sos:'Sosyal',den:'Deneme',tek:'Tekrar',acik:'Açık öğretim',amat:'AYT matematik',afiz:'AYT fizik',akim:'AYT kimya',abiy:'AYT biyoloji'};
const HOCA={mat:'Eyüp B.',prob:'Eyüp B.',geo:'Eyüp B.',fiz:'Altuğ Güneş',kim:'Ferrum',biy:'Biosem',tur:'Emek Taştan',amat:'Eyüp B.',afiz:'Altuğ Güneş',akim:'Görkem Şahin',abiy:'Dr. Biyoloji'};
const RUTIN={
 paragraf:['Paragraf: 20 soru','Limit ya da Apotemi. Süre tut, yanlışını işaretle.'],
 tekrar:['Tekrar ve yanlışlar',''],
 tekrar45:['Tekrar ve yanlışlar',''],
 defter:['Dünün soruları','Yapamadıkların geri geldi. Kitabı aç, çözüme bakmadan dene.'],
 yanlis:['Yanlış defteri','Son denemelerde kaçan soruları kapatıp yeniden çöz.'],
 deneme:['TYT denemesi','165 dakika, tek oturuş. Sosyali de çöz.'],
 aytdeneme:['AYT denemesi','180 dakika: matematik ve fen. Çalışmadığın konuyu boş geç.'],
 brans:['Kısa AYT denemesi','25 dakikada çalıştığın konulardan 15 soru, 25 dakika yanlışlarına bak.'],
 analiz:['Deneme analizi','Dört adım: kör tur, anahtar, sebep, reçete. Yeniden çözme bir sonraki ders gününde.'],
 acik:['Açık öğretim sınavına çalış','Önce geçme notuna en uzak olduğun ders.']};
const BIRIM=Object.fromEntries(UNITS.map(u=>[u.id,u]));
// IS: puan ve ad için bütün işler, eski fizik videoları dahil. ISLER ve HEPSI: bugünün hızıyla süreler.
const IS=Object.fromEntries(Object.values(isler(UNITS)).flat().map(i=>[i.id,i]));for(const u in ESKI_FIZ)for(const id in ESKI_FIZ[u])IS[id]={id,u,s:'fiz',t:'video',ham:ESKI_FIZ[u][id]};
for(const u of UNITS)for(const v of u.x)IS[v[0]]??={id:v[0],u:u.id,s:u.s,t:'video',ham:v[1]};
let ISLER,HEPSI;const hizKur=()=>{ISLER=isler(UNITS,hizOn(bugun,D.ayar));HEPSI=Object.values(ISLER).flat()};
const KEY='yksyolu1';
const kalanDk=()=>{const h=harcanan(D.olcum,bugun);return HEPSI.filter(i=>!bittiMi(i.id)||D.done[i.id]===bugun).reduce((t,i)=>t+kalanIs(i,h),0)};
let D={done:{},ayar:{},ek:{},kisa:{},net:{},analiz:{},olcum:{}}, sekme='bugun', acikHafta=null, alt=null, bugun=bugunKi(), P=[], yurume=0, konum=0;
try{const y=JSON.parse(localStorage.getItem(KEY)||'null');if(y)D={...D,...y}}catch{try{localStorage.setItem(KEY+'bozuk',localStorage.getItem(KEY))}catch{}} // okunamayan kayıt ezilmeden önce kopyalanır
hizKur();

/* Kayıt yalnız bu cihazda. */
const ALAN=['done','ayar','ek','kisa','net','analiz','olcum']; let yerelVar=true;
const yerel=()=>{try{localStorage.setItem(KEY,JSON.stringify(D));yerelVar=true}catch{yerelVar=false;durumYaz('Kaydedilemedi!')}};
const durumYaz=t=>$('#kayit').textContent=t;
// Cihazdaki kayıt bütün sekmelerin ortak doğrusudur: her yazmadan önce okunur, bellek ona uyar.
const ayni=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
function oku(){if(!yerelVar)return;try{const y=JSON.parse(localStorage.getItem(KEY)||'null');if(y)for(const a of ALAN)if(y[a])D[a]=y[a]}catch{}}
function koy(alan,k,v){oku();D[alan]={...D[alan],[k]:v};yerel()}
// Yeni sürüme geçiş ve haftalık kayıtlar: her açılışta ve gün değişince. Kullanıcının kaldırdığı tik ('') geri konmaz.
function gec(){
  oku();if(!D.ayar.yeni)koy('ayar','yeni',bugun);
  for(const v of IZLENEN)if(D.done[v]===undefined)koy('done',v,'2026-12-29t');
  for(const [k,v] of Object.entries(seviyeYaz(D.done,D.ayar,IS,bugun)))koy('ayar',k,v);
  const h=hizHesap(UNITS,D.olcum,D.done,bugun),p='h:'+gunEkle(haftaBasi(bugun),7);if(Object.keys(h).length&&!ayni(h,D.ayar[p]))koy('ayar',p,h);
}
// Yedek: bütün kayıt tek satır metin. Geri yükleme var olanla birleşir, yedekte olmayan anahtara dokunmaz.
const yedekAl=()=>JSON.stringify(Object.fromEntries(ALAN.map(a=>[a,D[a]])));
const yedekOku=t=>{try{const y=JSON.parse(t.trim()),nesne=x=>x&&typeof x==='object'&&!Array.isArray(x);return nesne(y)&&nesne(y.done)&&!ALAN.some(a=>y[a]!==undefined&&!nesne(y[a]))?y:null}catch{return null}};
// Yedekle değeri değişecek, telefonda zaten dolu kayıt sayısı.
const yedekFark=y=>{oku();return ALAN.reduce((t,a)=>t+Object.keys(y[a]||{}).filter(k=>D[a][k]!==undefined&&!ayni(D[a][k],y[a][k])).length,0)};
function yedekYukle(y){
  oku();const eski=D;D=Object.fromEntries(ALAN.map(a=>[a,{...D[a],...y[a]}]));
  // Programı kuramayan yedek kaydedilmez, yoksa uygulama bir daha açılmaz.
  try{ciz()}catch{D=eski;ciz();return false}
  yerel();if(yerelVar){gec();ciz()}return yerelVar;
}
/* Rank */
const rankAd=n=>RANK[n][0], ENUST=RANK.length-1;
function hafta(){
  const pz=haftaBasi(bugun),hp=haftaPuanlari(D.done,D.ayar,IS),puan=hp[pz]||0,hedef=haftaHedefi(pz,D.ayar),n=rankNo(puan,hedef);
  return {pz,hp,puan,hedef,n,esik:i=>rankEsik(i,hedef)};
}
const rankCubuk=h=>`<div class="rc" role="img" aria-label="${h.puan} puan, hedef ${h.hedef}"><i style="width:${Math.min(100,h.hedef?h.puan/h.esik(ENUST)*100:0)}%"></i>${RANK.slice(1,-1).map((x,i)=>`<b style="left:${h.esik(i+1)/h.esik(ENUST)*100}%"></b>`).join('')}</div>`;
const siradaki=h=>h.n<ENUST?`${rankAd(h.n+1)} için ${h.esik(h.n+1)-h.puan} puan`:'En üst rank. Artık dinlenmek de serbest.';
const rankSerit=()=>{const h=hafta();return h.hedef?`<button class="k serit" data-rank="1">${rozet(h.n)}<span><b>${rankAd(h.n)}</b><small>${h.puan} puan · ${siradaki(h)}</small>${rankCubuk(h)}</span></button>`:''};
const notu=()=>+D.ayar.not||89;
const bin=n=>n>=2e5?'200 binin arkası':`${Math.round(n/1e3)} bin`, aralik=o=>o.iyi>=2e5||o.kotu<o.iyi*1.03?bin(o.iyi):`${Math.round(o.iyi/1e3)}-${o.kotu>=2e5?'200+':Math.round(o.kotu/1e3)} bin`;
// AYT'ye gerçekten çalışılan saat: biten AYT işleri ve karma sorular. "Bitirdim" ile geçilenler sayılmaz.
const aytSaat=(g=bugun)=>{const x=durum().done;return Object.keys(x).reduce((t,k)=>{if(!(x[k]<g)||x[k].endsWith('t'))return t;const [s,,,dk]=k.split(':');return t+(IS[k]?aytIs(IS[k])&&IS[k].dk||0:s in AYT_BAS?+dk||75:0)},0)/60};
const siraAralik=z=>olasi(z,{tyt:ortalama(D.net,false,2)??47,ayt:ortalama(D.net,true,2),hiz:aytHizi(D.net,aytSaat),plan:tempo(P,1,0,D.ayar).tyt,yapilan:aytSaat(),not:notu()});
// Hedef sıra aralığın en iyi beşte birinde kalıyorsa "sınırda", daha içerideyse "mümkün".
const yargi=o=>o.iyi>HEDEF_SIRA*1.05?[0,'Marmara İngilizce bu tempoyla uzak.']:Math.log(HEDEF_SIRA/o.iyi)>=.25*Math.log(o.kotu/o.iyi)?[2,'Marmara İngilizce mümkün, garanti değil.']:[1,'Marmara İngilizce ancak her şey iyi giderse.'];
function tahmin(oran,ek=0){
  const z=tempo(P,oran,ek,D.ayar),o=siraAralik(z);
  return {o,s:`Kalan sürede TYT'ye ${Math.round(z.tyt/60)}, AYT'ye ${Math.round(z.ayt/60)} saat. Kaba tahmin: <b>${aralik(o)}</b>.`,y:yargi(o)};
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

/* AYT kapısı: üslü, köklü ve çarpanlar bitince ya da son günü gelince AYT matematik açılır; öbür AYT dersleri kendi gününde. 'b:ayt' ekranı bir kez çıkarır. */
const aytDurum=()=>{const kalan=AYT_TEMEL.filter(u=>HEPSI.some(i=>i.u===u&&!bittiMi(i.id)));return {kalan,n:AYT_TEMEL.length-kalan.length,acik:bugun>=(kalan.length?AYT_SON:AYT_BAS.amat)}};
const ilkGun=s=>P.find(g=>g.b.some(b=>b.s===s))?.d, kapiGunu=()=>aytDurum().acik?null:ilkGun('amat');
function aytEkran(){
  const d=aytDurum(),satir=(a,b)=>`<div class="satir"><span>${a}</span><b>${b}</b></div>`,bag=(v,a)=>`<a href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener">${a}</a>`,kitap={amat:'345 AYT ve 3D video defteri',afiz:'Bilgi Sarmal AYT Fizik',akim:'Orbital AYT Kimya',abiy:'Biyotik AYT Biyoloji'};
  return geri('AYT kapısı',d.acik?'Açık. TYT ile AYT artık yan yana gidiyor.':`${d.n}/${AYT_TEMEL.length} konu bitti. Kapı açılınca ekranda haber veririm.`)+`<canvas id="kapi" class="kapi" width="180" height="120" role="img" aria-label="${d.acik?'Açık':'Kilitli'} AYT kapısı, ${d.n} lamba yanıyor"></canvas>
  <section class="k"><h2>Hangi AYT dersi ne zaman</h2>${['abiy','akim','afiz','amat'].map(s=>satir(`${DERS[s]}<small>${HOCA[s]} · Kitap: ${kitap[s]}</small>`,s==='amat'?d.acik?'Açık':tarih(ilkGun('amat')||AYT_SON):bugun>=AYT_BAS[s]?'Açık':tarih(AYT_BAS[s]))).join('')}<p class="soluk">Kitabı o güne kadar al.</p></section>
  <section class="k"><h2>Matematiği açan ${AYT_TEMEL.length} konu</h2><div class="lamba">${AYT_TEMEL.map(u=>{const ok=!d.kalan.includes(u);return `<span role="img" aria-label="${es(BIRIM[u].n)}, ${ok?'bitti':'bitmedi'}">${kutucuk(ok)}<i>${es(BIRIM[u].n)}</i></span>`}).join('')}</div><p>Bitmese de ${tarih(AYT_SON)} günü açılır. Önce polinom ve ikinci derece denklem gelir. Parabol, TYT fonksiyon bitince başlar.</p></section>
  <section class="k" style="display:grid;gap:10px"><h2>Neden TYT bitmeden?</h2><p>${bag('V5TThb0sxYw','Tunç Kurt')}: şubata, marta kadar yalnız TYT çalışmak doğru değil.</p><p>${bag('KotX0SUyLVs','Ferrum')}: AYT kimya 4 ay sürer.</p><p>${bag('4yoWKc_1L9I','Eyüp B.')} fonksiyonu bitirmeden geçme diyor. Biz polinomu bekletmiyoruz, çünkü TYT ile ortak. Tarihler Codex ile ortak kararımız.</p></section>`;
}
let bz;
function basarimCiz(){
  const d=aytDurum(),k=$('#basarim'),goster=!O&&d.acik&&!bittiMi('b:ayt')&&bugun<TYT_GUN;
  if(goster===!k.hidden&&(!goster||k.dataset.n===String(d.n)))return;
  k.dataset.n=d.n;
  clearInterval(bz);k.hidden=!goster;$('#nav').inert=ekran.inert=goster||!!O;if(!goster)return;
  const m=(i,t)=>`<div class="madde">${simge(i,'#ffc93c')}<p>${t}</p></div>`,tam=!d.kalan.length;
  k.innerHTML=`<div><p class="etiket">${tam?'Başarım açıldı':'Geçiş günü geldi'}</p><h2 id="basarimad">AYT matematik açıldı</h2></div><canvas width="180" height="120" role="img" aria-label="Açılan AYT kapısı"></canvas>
  ${m('bayrak',tam?'Üslü, köklü ve çarpanları bitirdin. Temelin hazır.':`${d.kalan.length} temel konu eksik. Daha fazla beklemek AYT'nin süresinden yer, eksikleri yanında bitir.`)}${m('amat','İlk konu polinomlar, ardından ikinci derece denklemler.')}${m('tur','TYT bitmedi. Denemeler ve kalan konular sürüyor.')}
  <div class="sira"><button class="b" data-ayt="1">AYT'ye geçiyorum</button></div>`;
  let f=0;const c=k.querySelector('canvas').getContext('2d'),kare=()=>{f++;kapiCiz(c,az.matches?0:f,{oran:az.matches?1:Math.max(0,Math.min(1,(f-8)/14)),n:d.n,top:AYT_TEMEL.length});if(f===8)titre([40,60,40,60,120])};
  kare();if(!az.matches)bz=setInterval(kare,110);k.querySelector('button').focus({preventScroll:true});k.scrollTop=0;
}
const kapim=()=>{const p=$('#kapi');if(!p)return;const d=aytDurum();kapiCiz(p.getContext('2d'),az.matches?0:kare,{oran:d.acik?1:0,n:d.n,top:AYT_TEMEL.length})};

/* Kütüphane: hiç ses yok. Android titrer, iPhone web sayfasına titreşim vermez; orada ekran yanıp söner. */
const titre=p=>{try{navigator.vibrate?.(p)}catch{}};
let bt;const bildir=t=>{$('#bildir').textContent=t;clearTimeout(bt);bt=setTimeout(()=>$('#bildir').textContent='',2600)};
function patlat(el){if(az.matches||!el)return;const r=el.getBoundingClientRect();for(let i=0;i<10;i++){const p=document.createElement('i'),a=i/10*6.28;p.className='patla';p.style.cssText=`left:${r.left+22}px;top:${r.top+22}px;background:${['#ffc93c','#c8352b','#2f7d3b','#fff'][i%4]};--dx:${Math.cos(a)*56|0}px;--dy:${Math.sin(a)*56|0}px`;document.body.append(p);setTimeout(()=>p.remove(),520)}}

const durum=()=>({done:Object.fromEntries(Object.entries(D.done).filter(e=>e[1])),ayar:ayar(),ek:D.ek,kisa:D.kisa,net:D.net,olcum:D.olcum,analiz:D.analiz});
const ayar=()=>({...VARSAYILAN,...D.ayar});
const cubuk=(o,n,c)=>`<div class="cubuk" style="--c:${c||'var(--sari)'}" role="img" aria-label="Yüzde ${Math.round(o*100)}">${Array.from({length:n},(_,i)=>`<i class="${i<Math.round(o*n)?'d':''}"></i>`).join('')}</div>`;
const saat=dk=>dk>=60?`${Math.floor(dk/60)} sa${dk%60?` ${dk%60} dk`:''}`:`${dk} dk`;
const bittiMi=id=>!!D.done[id];
const gecen=id=>{const z=D.olcum[`z:${bugun}:${id}`];return z?(z[0]+z[1])/6e4:0};
// Bugüne düşen payı bitti mi: iş tikli, ya da bölünmüş işin bugünkü dakikası çalışıldı.
const tamam=i=>bittiMi(i.id)||!!i.yarim&&(!!D.olcum[`p:${bugun}:${i.id}`]||gecen(i.id)>=i.dk-1);
const ad=b=>b.rutin?RUTIN[b.rutin][0]:b.u?BIRIM[b.u].n:DERS[b.s];

/* Ön test: konunun ilk soru işi. Videosundan biri izlenmiş konuda sorulmaz. olcum['o:konu']=[gün, 0-2]; 1 ve 2'de videolar puansız ('t') geçilir. */
const ON_NOT=[[0,'0-6'],[1,'7'],[2,'8-10']], onSec=u=>D.olcum['o:'+u.id]?.[1];
const onMu=i=>{const u=BIRIM[i.u];return !!u&&i.t==='soru'&&i.no===1&&!i.ek&&onTest(u)&&(onSec(u)!=null||!videolar(u).some(bittiMi))}, videolar=u=>HEPSI.filter(i=>i.u===u.id&&i.t==='video').map(i=>i.id);
function onYaz(u,n){
  const eski=D.olcum['o:'+u.id]?.[0]+'t',vid=videolar(u),tk=Object.keys(D.done).find(k=>D.done[k]&&k.startsWith(`r:${bugun}:tekrar:`));
  if(n)koy('olcum','s:'+bugun,{sira:P[0].sira,is:P[0].b.flatMap(b=>b.isler).filter(i=>i.u&&!i.yarim&&!vid.includes(i.id)).map(i=>i.id)});
  for(const v of vid)if(n&&!bittiMi(v))koy('done',v,bugun+'t');else if(!n&&D.done[v]===eski)koy('done',v,'');
  koy('olcum','o:'+u.id,n==null?null:[bugun,n]);
  if(!n&&!UNITS.some(x=>D.olcum['o:'+x.id]?.[0]===bugun&&D.olcum['o:'+x.id][1]))koy('olcum','s:'+bugun,null);
  // Tekrar önceden tiklendiyse süresi yeni güne uydurulur, günün toplamı değişmez.
  if(tk){koy('done',tk,'');const y=plan(UNITS,durum(),bugun,bugun)[0].b.flatMap(b=>b.isler).find(i=>i.ad==='tekrar')?.id||tk;koy('done',y,bugun);koy('olcum','t:'+y,D.olcum['t:'+tk])}
}
function isSatir(i){
  const u=BIRIM[i.u],ok=bittiMi(i.id);let a,k,l='';
  const pay=i.yarim?`Bugün ${i.dk} dk, tamamı ${i.tam} dk`:i.tam>i.dk?`Kalan ${i.dk} dk`:`${i.dk} dk`;
  if(i.t==='video'){a=es(i.ad||u.n);k=`Video${i.par>1?`, ${i.bas}. dakikadan ${i.son}. dakikaya`:''} · uzunluğu ${i.ham} dk · ${pay}`;l=`<a href="https://www.youtube.com/watch?v=${encodeURIComponent(i.vid)}${i.bas?`&t=${i.bas*60}s`:''}" target="_blank" rel="noopener" aria-label="${a} videosunu aç">İzle</a>`}
  else if(i.t==='soru'){a=es(u.b);k=i.ek?`Oturmamıştı, 20 soru daha çöz · ${pay}`:onMu(i)?`Ön test: 10 soru, kontrolüyle ${pay}`:`Soru çöz ${i.no}/${i.kac} · ${pay}`}
  else if(i.t==='yer'){a='Karma soru';k=`${i.dk} dk · biten konulardan karışık çöz, süre tut`}
  else{a=RUTIN[i.ad][0];k=RUTIN[i.ad][1];
    const tk=i.ad.startsWith('tekrar')&&tekrarSay(i.dk);
    if(tk||i.ad==='yanlis'){const yap=ok&&D.olcum['t:'+i.id],t=yap?yap.split(' ').map(x=>BIRIM[x]).filter(Boolean):tk?tekrarlar(UNITS,durum().done,bugun,D.olcum,tk):[],r=recete(D.net,D.analiz).geri,n=Math.min(kasaPay(),kasaBekleyen(D.net,D.analiz,bugun).length);k=[t.length&&'Bugün geri gelenler: '+t.map(x=>x.n).join(', ')+'. Her birinden 3 soru',r.length&&'Denemede iki kez kaçan: '+r.slice(0,2).map(konuAd).join(', '),n&&`Kasadan ${n} soru`].filter(Boolean).join('. ')||(tk?`Yanlış defterinden ${Math.round(i.dk/2.5)} soru, kapatıp yeniden çöz.`:k)+` · ${i.dk} dk`;if(n)l='<button class="ac" data-kasa="1" aria-label="Soru kasasını aç">Kasa</button>'}
    if(i.ad==='defter'){const t=defterler(),c=cozler(),n=t.filter(([,x])=>x.eski?.g===bugun).length+c.filter(([,x])=>x.coz===bugun).length,m=t.length+c.length;k=`${n?`${n}/${m} cevaplandı`:`${m} soru`} · ${i.dk} dk`;l='<button class="ac" data-defter="1" aria-label="Soru defterini aç">Aç</button>'}
    if(i.ad==='analiz')l='<button class="ac" data-analiz="1" aria-label="Deneme analizini aç">Aç</button>';k=es(k)}
  return `<div class="is ${ok?'ok':''}"><button class="tik" data-tik="${i.id}" role="checkbox" aria-checked="${ok}" aria-label="${u?es(u.n)+', ':''}${a}, ${k}">${kutucuk(ok)}</button><div class="ad">${a}<small>${k}</small></div>${l}</div>${i.yarim&&!ok?`<div class="alt"><button class="b a" data-pay="${i.id}|${i.dk}" ${tamam(i)?'disabled':''}>${tamam(i)?'Bugünkü payı tamam':'Bugünkü payını yaptım'}</button></div>`:''}${onMu(i)?`<div class="ontest"><p>10 soruda kaç doğru?</p><div class="dortlu uclu notlar">${ON_NOT.map(([n,a])=>`<button class="b ${onSec(u)===n?'on':'a'}" aria-pressed="${onSec(u)===n}" data-on="${i.id}|${n}">${a}</button>`).join('')}</div><small>${['Videoların hepsini izle.','Videolar düşer. Yanlış yaptığın kısmı Dersler ekranından aç.','Videolar düşer, doğrudan soruya geç.'][onSec(u)]||'7 ve üstü videoları listeden düşürür.'}</small></div>`:''}`;
}
function gorevKart(b,n){
  const tam=b.isler.every(tamam),u=BIRIM[b.u];
  return `<section class="k gorev ${tam?'bitti':''}" style="--c:var(--${b.s})"><div class="bas">${simge(tam?'bayrak':b.s,'#fff')}<h2><small>${DERS[b.s]}${b.ek?' · ek':''}</small>${es(ad(b))}</h2><i>${saat(b.dk)}</i></div>
  ${u?.h?`<p class="not">${es(u.h)}</p>`:''}${b.isler.map(isSatir).join('')}
  ${(y=>tam&&!y?'':`<div class="alt">${tam?'':`<button class="b a" data-odak="${n}">Buradan başla</button>`}${y?`<button class="b a" data-yaz="${b.u||b.s}">Yapamadığımı yaz</button>`:''}</div>`)(DEFTER_DERS.includes(b.s))}</section>`;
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
const sayacDk=g=>Math.round(Object.keys(D.olcum).filter(k=>k.startsWith(`s:${g}:`)||k.startsWith(`z:${g}:`)).reduce((t,k)=>t+(k[0]==='z'?(D.olcum[k][0]+D.olcum[k][1])/6e4:+D.olcum[k]||0),0));
const molaYazi=g=>{const l=D.olcum['m:'+g]||[],p=l.reduce((t,x)=>t+x[0],0),r=l.reduce((t,x)=>t+x[1],0);return l.length?` · mola ${saat(r)}${r-p>4?`, ${r-p} dk uzadı`:''}`:''};
const saatYaz=dk=>`${String(Math.floor(dk/60)%24).padStart(2,'0')}.${String(dk%60).padStart(2,'0')}`;
// Günün blokları: saatler plan, tikler bölümde çalışılan dakikadan.
function blokKart(g){
  const l=bloklar(g);if(!l.length)return '';const [s,d]=baslama(bugun,g.tur,D.ayar.bas).split(':');let t=+s*60+ +d;const harc={},[dk,n]=seviye(bugun,ayar()),kal=siraIs();
  for(const b of g.b)for(const i of b.isler)harc[b.k]=(harc[b.k]||0)+(tamam(i)?i.dk:Math.min(i.dk,gecen(i.id)));
  const sat=l.map((b,j)=>{const ok=(harc[b.k]||0)>=b.dk-2;harc[b.k]=(harc[b.k]||0)-b.dk;const r=`<li class="${ok?'d':''}" style="--c:var(--${b.s})"><b>${saatYaz(t)}</b>${simge(ok?'ok':b.s,'#fff')}<span>${DERS[b.s]}${b.sinav?', bölünmez':''}</span><i>${b.dk} dk</i></li>${b.mola?`<li class="ml"><b>${saatYaz(t+b.dk)}</b><span>${b.mola>=20?'Yemek ve mola':'Mola'}</span><i>${b.mola} dk</i></li>`:''}`;t+=b.dk+b.mola;return r}).join('');
  return `<section class="k"><h2>Günün blokları</h2><p>${l.length} blok, ${saat(g.dk)}. ${saatYaz(t)} gibi biter.</p>${kal?`<div class="sira" style="margin:10px 0"><button class="b" data-basla="1">${sayacDk(bugun)?'Sıradaki bloğu başlat':'İlk bloğu başlat'}</button></div>`:''}<details id="bloklar"><summary><span>Saat saat gör</span><span class="orn">${l.length}</span></summary><ol class="bloklar">${sat}</ol></details><p class="soluk">${dk>=DK_TAVAN?'En yüksek süredesin, artık artmaz.':`Ders günün ${saat(dk)}. Zümrüt ya da üstü ${2-n} hafta daha, sonra bir blok eklenir.`}</p></section>`;
}
function bugunEkran(){
  if(alt==='defter')return defterEkran();
  const g=P[0],tumu=g.b.flatMap(b=>b.isler),bt=tumu.filter(tamam).length,k=bittiMi(yolId('kapi')),v=bittiMi(yolId('kutup'));
  const dersli=!['basla','tatil','dinlen','acik','tyt','ayt','bitti'].includes(g.tur);
  const bas={basla:'Yarın başlıyoruz',bitti:'Yol bitti',ders:`${GUN[haftaGunu(bugun)]} görevleri`,deneme:'Deneme günü',tatil:'Bugün boşsun',acikhazirlik:'Açık öğretim yaklaşıyor',acik:'Açık öğretim sınavı bugün',son:'Son düzlük',dinlen:'Bugün dinlen',tyt:'TYT günü',ayt:'AYT günü'}[g.tur];
  const soz={basla:'Bugün görev yok. Çantanı kapının önüne koy, erken yat.',bitti:'İki sınav da geride kaldı. Dinlen.',ders:'Yeni konu sırası hazır. Üsttekinden başla.',deneme:'Önce deneme, sonra analiz.',tatil:'Dinlenmek programın parçası. Bugün görev de telafi de yok.',acikhazirlik:`Sınav ${tarih(ayar().acik.find(x=>x>bugun)||bugun)}. O güne kadar ağırlık onda.`,acik:'Kimliğini ve giriş belgeni al. Bugün başka görev yok.',son:'Yeni konu yok. Deneme, analiz, yanlış.',dinlen:'Çantanı hazırla, erken yat.',tyt:'Bildiğinden başla, takılınca geç.',ayt:'Dünü bırak, bugüne bak.'}[g.tur];
  let h=`<div class="ust"><h1>${bas}</h1><p>${soz}</p>${tumu.length?cubuk(bt/tumu.length,14)+`<p>${bt}/${tumu.length} tik · ${saat(g.dk)}${sayacDk(bugun)?` · sayaçta ${saat(sayacDk(bugun))}`:''}${molaYazi(bugun)}</p>`:''}</div>`+rankSerit();
  if(tumu.length&&bt===tumu.length){const y=P[1],i=y?.b[0];h+=`<section class="k"><h2>Gün bitti</h2><p>${i?`Yarın ilk iş: ${es(ad(i))}, ${saat(i.dk)}.`:'Yarın görev yok, dinlen.'}</p></section>`}
  if(haftaGunu(bugun)===0&&(!D.ayar.yedek||gunFarki(D.ayar.yedek,bugun)>=7))h+=`<section class="k"><h2>Yedek al</h2><p>Kaydın yalnız bu cihazda. Haftada bir kopyala.</p><div class="alt"><button class="b a" data-alt="ayar">Yedeğe git</button></div></section>`;
  if(['ders','acikhazirlik'].includes(g.tur)&&bosGun()>1&&!k&&!D.kisa[bugun])h+=`<section class="k"><h2>Tekrar hoş geldin</h2><p>${bosGun()} gün boş geçti. Borç yok, liste kendini yeniden kurdu. Bugün kısa günle dön: bir matematik bloğu, biraz tekrar.</p><div class="alt"><button class="b" data-kisa="1">Kısa günle dön</button></div></section>`;
  if(dersli)h+=`<section class="k gorev" style="--c:var(--yesil)"><div class="bas">${simge('ev','#fff')}<h2><small>İlk görev</small>Yola çık</h2></div>
   <div class="is ${k?'ok':''}"><button class="tik" data-tik="${yolId('kapi')}" role="checkbox" aria-checked="${k}" aria-label="Kapıdan çıktım">${kutucuk(k)}</button><div class="ad">Kapıdan çıktım<small ${D.ayar.cikis&&!k?'id="cikis"':''}>Ders düşünme. Sadece ayakkabı ve çanta.</small></div></div>
   <div class="is ${v?'ok':''}"><button class="tik" data-tik="${yolId('kutup')}" role="checkbox" aria-checked="${v}" aria-label="Kütüphanedeyim">${kutucuk(v)}</button><div class="ad">Kütüphanedeyim<small>Oturunca telefon ters ve sessizde.</small></div></div>
   ${D.ayar.cikis?'':'<label class="cks" for="cikissaat">Her gün kaçta çıkıyorsun?<input id="cikissaat" type="time"></label>'}
   <div class="kapilar" role="img" aria-label="Bu hafta ${haftaKapi().filter(x=>x[1]).length} gün çıktın">${haftaKapi().map(([g,ok])=>`<span class="${ok?'d':''} ${g===bugun?'bu':''}"><i></i>${KISA[haftaGunu(g)]}</span>`).join('')}</div></section>`;
  if(g.tur==='basla'){const c=D.ayar.cikis;h+=`<section class="k gorev" style="--c:var(--yesil)"><div class="bas">${simge('ev','#fff')}<h2><small>Bu akşamın tek işi</small>Çıkış saatini seç</h2></div><label class="cks" for="cikissaat">${c?'Yarın bu saatte kapıdan çıkıyorsun. Aynı saate alarm kur.':'Yarın kaçta çıkıyorsun?'}<input id="cikissaat" type="time" value="${c||''}"></label></section><div class="ust"><h2>Yarının listesi</h2></div>${P[1]?gunKart(P[1]):''}`}
  h+=kritikKart();
  const nk=notKonu();if(nk)h+=`<section class="k"><h2>${es(nk.n)} bitti</h2><p>Bu konudan çözdüğün son 20 soruda kaç doğrun var? Dürüst ol, tekrarını buna göre kuruyorum.</p>${notDugme(nk.id)}</section>`;
  h+=blokKart(g)+g.b.map(gorevKart).join('');
  if(!['basla','tyt','ayt','bitti','tatil'].includes(g.tur)&&haftaGunu(bugun)!==1)h+=defterSerit();
  if(['ders','deneme','acikhazirlik','son'].includes(g.tur)&&gunFarki(bugun,TYT_GUN)>2){
    h+=`<div class="sira">${D.kisa[bugun]?'':'<button class="b" data-ek="1">Bir görev daha</button>'}${!['son','deneme'].includes(g.tur)&&haftaGunu(bugun)!==1?`<button class="b a" data-kisa="1">${D.kisa[bugun]?'Tam güne dön':'Bugün zor geçiyor'}</button>`:''}${D.ek[bugun]&&!D.kisa[bugun]?'<button class="b a" data-ek="-1">Ek görevi çıkar</button>':''}</div>`;
    if(D.kisa[bugun])h+='<p class="ust">Kısa gün: bir matematik bloğu, biraz tekrar. Bu da sayılır, kalanı program kendisi dağıtır.</p>';
  }
  return h;
}
function haftalar(){
  const o=[];for(const g of P){const pz=gunEkle(g.d,-((haftaGunu(g.d)+6)%7));let h=o.at(-1);if(!h||h.pz!==pz)o.push(h={pz,g:[]});h.g.push(g)}return o;
}
function haftaEkran(){
  const H=haftalar(),z=ozet(P),kalan=kalanDk(),sigar=z.yeni>=kalan-1;
  acikHafta??=H[0].pz;const kg=kapiGunu();
  return `<div class="ust"><p>${kalan<1?'Konuların hepsi bitti. Artık denemeler ve karma sorular var.':sigar?'Bu tempoyla bütün konular sığıyor.':`Hiç video atlamazsan ${Math.round((kalan-z.yeni)/60)} saatlik konu sınava sığmıyor. Ön testte 7 ve üstü yaptıkça kapanır; dışarıda kalanlar her dersin sırasının sonundakiler.`}</p></div>
  <div class="yol">${H.map((h,i)=>{const konu=[...new Set(h.g.flatMap(g=>g.b.filter(b=>b.u).map(b=>BIRIM[b.u].n)))],son=i===H.length-1,ay=h.g.some(g=>g.tur==='acik'),kp=h.g.some(g=>g.d===kg),ayt=h.g.some(g=>g.b.some(b=>b.s[0]==='a'&&b.s!=='acik'));
    const oz=son?'TYT ve AYT':ay?'Açık öğretim sınavı'+(konu.length?', '+konu.slice(0,2).join(', '):''):konu.slice(0,3).join(', ')+(konu.length>3?` ve ${konu.length-3} konu daha`:'')||(ayt?'AYT ve denemeler':'Denemeler');
    const a=h.pz===acikHafta;
    return `<button class="durak ${i?'':'simdi'}" data-hafta="${h.pz}" aria-expanded="${a}"><span class="iz" style="--x:${[22,34,22,8][i%4]}px">${dugum(son?'son':i?'':'simdi',son?'bayrak':ay?'acik':kp?'kilit':i?(l=>l[i%l.length]||'den')([...new Set(h.g.flatMap(g=>g.b).filter(b=>b.u).map(b=>b.s))]):'ev')}</span><span class="yazi"><b>${tarih(h.g[0].d)} - ${tarih(h.g.at(-1).d)}</b>${kp?`AYT matematik ${tarih(kg)} günü açılır. `:''}${es(oz)}</span></button>${a?`<div class="gunler">${h.g.map(gunKart).join('')}</div>`:''}`}).join('')}</div>`;
}
const yolDurum=()=>duraklar(UNITS,durum().done,P,bugun,D.ayar,D.olcum);
let gorunum='yol',yolKonum=null;try{yolKonum=JSON.parse(localStorage.getItem(KEY+'yol'))}catch{}
function haritaEkran(){
  const y=yolDurum(),yol=gorunum==='yol';
  return `<div class="ust"><h1>Harita</h1><p>${y.n}/${y.l.length} durak geçildi. Her tik karakteri ilerletir, konu bitince durağa varır.</p></div>
  <div class="seg"><button class="b ${yol?'on':'a'}" aria-pressed="${yol}" data-gor="yol">Yolum</button><button class="b ${yol?'a':'on'}" aria-pressed="${!yol}" data-gor="hafta">Haftalar</button></div>${yol?yolEkran(y):haftaEkran()}`;
}
function yolEkran(y){
  const n=y.l.length,H=yolBoy(n);
  return `<div class="patika" style="aspect-ratio:180/${H}"><canvas id="patika" width="180" height="${H}" aria-hidden="true"></canvas><b class="zirve">Marmara EE</b>
  ${y.l.map((x,i)=>{const p=yolYer(i,n),sr=i===y.n;return `<button class="dur ${x.ok?'gecti':sr?'sirada':''} ${p.x<90?'':'ters'}" data-durak="${x.id}" style="top:${(p.y/H*100).toFixed(3)}%">${dugum(x.ok?'gecti':sr?'simdi':x.tur==='konu'?'':'son',x.tur==='sinav'?'bayrak':x.s)}<span><b>${es(x.ad)}</b><small>${x.ok?'Geçtin':(sr?'Sıradaki, ':'')+(x.d?tarih(x.d):'sığmıyor')}</small></span></button>`}).join('')}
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
const basa=()=>scrollTo(0,sekme==='deneme'&&(A.adim||alt==='kasa')||alt==='defter'?ekran.offsetTop:0);
const banaGit=()=>$('#yolcu')?.scrollIntoView({block:'center'});
const gunKart=g=>`<article class="k gun"><h3><span>${GUN[haftaGunu(g.d)]}, ${tarih(g.d)}</span><span>${g.dk?`${bloklar(g).length} blok, ${saat(g.dk)}`:''}</span></h3><ul>${g.b.length?g.b.map(b=>`<li style="--c:var(--${b.s})">${simge(b.s,'#fff')}<span>${b.u?DERS[b.s]+': ':''}${es(ad(b))}</span><span>${b.dk} dk</span></li>`).join(''):`<li>${simge(g.tur==='tatil'||g.tur==='dinlen'?'ay':'bayrak','#fff','style="--c:var(--yesil)"')}<span>${{basla:'Yarın başlıyoruz',tatil:'Dinlen',dinlen:'Dinlen, çantanı hazırla',acik:'Açık öğretim sınavı',tyt:'TYT',ayt:'AYT'}[g.tur]||''}</span></li>`}</ul></article>`;
const DERSEK=['mat','prob','geo','fiz','kim','biy','tur','amat','afiz','akim','abiy'], yilda=(n,s)=>`<p>Son yıllarda ${s}'de ortalama ${String(n).replace('.',',')} soru.</p>`;
function dersEkran(){
  return `<div class="ust"><h1>Dersler</h1><p>Zaten bildiğin konuyu "Bitirdim" ile geç, program kısalır.</p></div>`+DERSEK.map(s=>{
    const l=ISLER[s],b=l.filter(i=>bittiMi(i.id)).reduce((t,i)=>t+i.dk,0),t=l.reduce((a,i)=>a+i.dk,0);
    return `<section class="k gorev" style="--c:var(--${s})"><div class="bas">${simge(s,'#fff')}<h2>${DERS[s]}<small>${HOCA[s]}</small></h2><i>%${Math.round(b/t*100)}</i></div><div style="padding:10px 12px">${cubuk(b/t,16,`var(--${s})`)}${s==='prob'?'<p>Matematik konularının yanında, videolardaki sırayla ilerliyor.</p>':''}
    ${UNITS.filter(u=>u.s===s).map(u=>{const x=l.filter(i=>i.u===u.id),n=x.filter(i=>bittiMi(i.id)).length,tam=n===x.length;return `<details id="k-${u.id}"><summary><span>${tam?'✓ ':''}${es(u.n)}</span><span class="orn">${n}/${x.length}</span></summary>${u.f!=null?yilda(u.f,'TYT'):''}${u.fa!=null?yilda(u.fa,'AYT'):''}${u.h?`<p>${es(u.h)}</p>`:''}${SONA.includes(u.id)?'<p>Az soru getirdiği için en sona alındı.</p>':''}<p>Kitap: ${es(u.b)}</p>${x.map(isSatir).join('')}${u.x.length?`<p style="margin-top:8px">Takılırsan soru çözüm videoları:</p>${u.x.map(v=>`<div class="is" style="grid-template-columns:minmax(0,1fr) auto"><div class="ad">${es(v[2])}<small>${v[1]} dk</small></div><a href="https://www.youtube.com/watch?v=${encodeURIComponent(v[0])}" target="_blank" rel="noopener" aria-label="${es(v[2])} videosunu aç">İzle</a></div>`).join('')}`:''}${tam?`<p style="margin-top:8px">Son 20 soruda kaç doğru?</p>${notDugme(u.id)}`:''}<div class="alt"><button class="b a" data-konu="${u.id}">${tam?'Tiklerini kaldır':'Bu konuyu bitirdim'}</button></div></details>`}).join('')}</div></section>`}).join('');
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
const ADIM=[['Kör tur','20 dk'],['Cevap anahtarı','5 dk'],['Sebep','20 dk'],['Reçete','5 dk']];
function analizEkran(){
  const k=A.k,n=k&&D.net[k],bas=(p)=>`<div class="ust"><div><button class="b a" data-adim="0">Denemelere dön</button></div><h1>${A.tek?'Net gir':ADIM[A.adim-1][0]}</h1>${A.tek?'':`<div class="adimlar" role="img" aria-label="Adım ${A.adim}, toplam 4">${ADIM.map((x,i)=>`<i class="${i<A.adim?'d':''}"></i>`).join('')}</div>`}<p>${A.tek?'':ADIM[A.adim-1][1]+'. '}${p}</p></div>`;
  const git=(i,t,o='')=>`<button class="b" data-adim="${i}" ${o}>${t}</button>`;
  if(A.adim===1)return bas('Cevap anahtarını açma. Süre de yok.')+`<section class="k">${[['soru','Boş bıraktıklarına ve emin olmadıklarına dön','Çalışmadığın konuların sorularını geç.'],['kural','Kâğıda sonucu yaz','Çözdüysen tik, yine olmadıysa çarpı.'],['kilit','Neden önce bu?','Süresiz çözdüğün soru süre sorunudur, çözemediğin konu sorunu. Anahtarı görünce bu ayrım kaybolur.']].map(([i,b,t])=>`<div class="kural">${simge(i,'#c8352b')}<div><h3>${b}</h3><p>${t}</p></div></div>`).join('')}<div class="sira" style="margin-top:12px">${git(2,'Kör tur bitti')}</div></section>`;
  if(A.adim===2){const t=TESTLER[F.tur||'tyt'];return bas('Doğru ve yanlış sayını yaz, neti ben hesaplarım.')+`<form class="k" id="netform"><div class="sira">${[['tyt','TYT'],['ayt','AYT']].map(([x,a])=>`<button type="button" class="b ${(F.tur||'tyt')===x?'on':'a'}" aria-pressed="${(F.tur||'tyt')===x}" data-tur="${x}">${a}</button>`).join('')}</div>
    <div class="dy">${t.map(([x,a,m])=>`<b>${a}<small>${m} soru</small></b>${alan('Doğru',x+'d','inputmode="numeric"')}${alan('Yanlış',x+'y','inputmode="numeric"')}<output id="o-${x}">0</output>`).join('')}</div>
    <div class="ikili">${alan('Deneme adı','ad','placeholder="3D TYT 4" maxlength="24"')}<label for="f-d">Tarih<input id="f-d" data-f="d" type="date" value="${F.d||bugun}" max="${bugun}"></label></div><p id="nethata" role="alert"></p><div class="sira" style="margin-top:12px"><button class="b" type="submit">Kaydet</button>${k&&n?'<button type="button" class="b a" data-netsil="1">Bu denemeyi sil</button>':''}</div></form>`}
  if(!n)return bas('Önce netini kaydet.')+`<div class="sira">${git(2,'Net gir')}</div>`;
  const l=sorular(k),tt=testler(k),q=tt.find(x=>x[0]===F.qt)||tt[0];
  if(A.adim===3){
    const ek=(EK_KONU[aytMi(k)?'ayt':'tyt'][q[0]]||[]),ders=(aytMi(k)?{m:['amat','geo','mat'],f:['afiz','fiz'],k:['akim','kim'],b:['abiy','biy']}:{m:['mat','prob','geo'],t:['tur'],f:['fiz','kim','biy']})[q[0]]||[],b=ders.flatMap(s=>UNITS.filter(u=>u.s===s)).concat(!aytMi(k)&&q[0]==='m'?UNITS.filter(u=>u.s==='amat'&&u.f!=null):[]),bas_=u=>ISLER[u.s].some(i=>i.u===u.id&&bittiMi(i.id)),op=u=>`<option value="${u.id}" ${F.qu===u.id?'selected':''}>${es(u.n)}</option>`,g=(a,x)=>x.length?`<optgroup label="${a}">${x.map(op).join('')}</optgroup>`:'';
    return bas(`${kacan(k)} soru kaçmış, ${l.length} tanesini yazdın. Çalıştığın konulardan en fazla 8 soru yaz.`)+`<section class="k" style="display:grid;gap:12px"><div class="dortlu">${tt.map(([x,a])=>`<button class="b ${x===q[0]?'on':'a'}" aria-pressed="${x===q[0]}" data-qt="${x}">${a}</button>`).join('')}</div>
    <div class="ikili dar">${alan('Soru no','qno','inputmode="numeric" maxlength="2"')}<label for="f-qu">Konu<select id="f-qu" data-f="qu"><option value="">Seç</option>${ek.map(x=>`<option ${F.qu===x?'selected':''}>${es(x)}</option>`).join('')}${g('Çalıştığın konular',b.filter(bas_))}${g('Henüz çalışmadığın',b.filter(u=>!bas_(u)))}</select></label></div>
    <div class="ikili">${[[1,'Yanlış'],[0,'Boş']].map(([x,a])=>`<button class="b ${(F.qy??1)===x?'on':'a'}" aria-pressed="${(F.qy??1)===x}" data-qy="${x}">${a}</button>`).join('')}</div><p id="nethata" role="alert"></p>
    <h3>Neden kaçtı? Dokununca kaydedilir.</h3>${Object.entries(SEBEP).map(([x,[a,b]])=>`<button class="b sebep" data-sebep="${x}">${a}<small>${b}</small></button>`).join('')}</section>
    ${l.length>=8?'<p class="ust"><span>8 soru yeter. Bunları bir sonraki ders gününün son bloğunda yeniden çözeceksin.</span></p>':''}${l.length?`<section class="k"><h2>Yazdıkların</h2>${l.reverse().map(([id,x])=>`<div class="is iki"><div class="ad">${tt.find(t=>t[0]===x.t)?.[1]} ${x.no}: ${es(konuAd(x.u))}<small>${x.y?'Yanlış':'Boş'}, ${SEBEP[x.r][0].toLocaleLowerCase('tr')}</small></div><button class="ac" data-qsil="${id}" aria-label="${x.no}. soruyu sil">Sil</button></div>`).join('')}</section>`:''}<div class="sira">${git(4,'Reçeteyi göster')}</div>`}
  const gorev=k===gunDeneme()&&P[0].b.flatMap(b=>b.isler).find(i=>i.ad==='analiz'&&!bittiMi(i.id));
  return bas(`${es(denemeAd(k))}: ${of(topNet(k,n))} net.`)+(receteKart(recete({[k]:n},D.analiz),'Bu denemede','Uzun çubuk, en çok net kaptırdığın yer.')||'<section class="k"><p>Soru yazmadın, reçete çıkmadı. Üç yanlış bile yazsan işe yarar.</p></section>')+`<div class="sira"><button class="b" data-bitir="${gorev?.id||''}">${gorev?'Analizi bitir ve tikle':'Bitir'}</button><button class="b a" data-adim="3">Soru ekle</button><button class="b a" data-adim="2">Neti düzelt</button></div>`;
}
// Günün tekrar süresine sığan kasa sorusu.
const kasaPay=()=>{const i=P[0].b.flatMap(b=>b.isler).find(i=>i.ad?.startsWith('tekrar')||i.ad==='yanlis');return !i?3:i.ad==='yanlis'?20:tekrarSay(i.dk)};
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
    return x.length?`<section class="k"><h2>${ayt?'AYT, 80':'TYT, 120'} net üzerinden</h2>${x.slice(0,12).map(sat).join('')}${x.length>12?`<details><summary><span>Daha eskiler</span><span class="orn">${x.length-12}</span></summary>${x.slice(12).map(sat).join('')}</details>`:''}<div class="lej">${TESTLER[ayt?'ayt':'tyt'].map(([,a,,c])=>`<span style="--c:var(${c})">${a}</span>`).join('')}<span class="cz_">Örnek yol, sonu 95 TYT 67 AYT</span></div></section>`:''};
  return `<div class="ust"><h1>Denemeler</h1><p>${ot==null&&oa==null?'Denemenin işi eksiğini bulmak. İlkini analiz et, gerisi burada birikir.':`Son denemelerin ortalaması, en fazla dördü: ${ot==null?'':`TYT <b>${of(ot)}</b>`}${ot!=null&&oa!=null?', ':''}${oa==null?'':`AYT <b>${of(oa)}</b>`}. Tek denemeye değil buna bak.${[['İkisi birlikte',denge(D.net),' AYT neti'],['TYT',sapma(D.net,false),' net'],['AYT',sapma(D.net,true),' net']].filter(x=>x[1]!=null).slice(0,1).map(([a,f,n])=>` ${a} ${Math.abs(f)<1?'tam örnek yolda':`örnek yolun ${Math.abs(Math.round(f))}${n} ${f>0?'önünde':'gerisinde'}`}.`).join('')}${ot!=null&&oa!=null?' Birinin fazlası ötekinin açığını kapatır.':''}`}</p></div>
  <div class="sira"><button class="b" data-adim="1">Yeni deneme analizi</button><button class="b a" data-adim="2" data-tek="1">Sadece net gir</button></div>
  ${kasaHepsi()?`<button class="k serit kasa" data-kasa="1">${simge('kilit','#c8352b')}<span><b>Soru kasası</b><small>${bk?`${bk} soru bugün bekliyor`:'Bugün bekleyen yok'}, toplam ${kasaHepsi()}</small></span></button>`:''}
  ${r.n?receteKart(r,'Reçeten',r.dn.length>1?`Son ${r.dn.length} deneme birlikte.`:'Tek deneme var, dört olunca güvenilir olur.'):''}${tablo(false)}${tablo(true)}
  <section class="k"><h2>Neden bu adımlar?</h2><p><a href="https://www.youtube.com/watch?v=lTeyTHFddbs" target="_blank" rel="noopener">Eyüp B.</a>: çözüme bakmadan kendin dene, sebebini yaz, sonra yeniden çöz.</p><p><a href="https://www.youtube.com/watch?v=6S2AeDZbl9k" target="_blank" rel="noopener">Oğuz Usta</a>: çalışılmamış konuyu ayıkla, 4 denemeye birlikte bak, çözülmeyeni haftalık geri getir.</p><p><a href="https://7sage.com/blog/the-blind-review-how-to-correctly-prep-for-lsat-part-3" target="_blank" rel="noopener">Kör tur</a>: ABD'deki LSAT sınavına hazırlananların yöntemi.</p><p><a href="https://arxiv.org/abs/1602.07611" target="_blank" rel="noopener">Bir fizik dersi araştırması</a>: çözüm dağıtmak yetmemiş, yanlışını kendi düzeltenler finalde aynı sorularda daha iyi yapmış.</p><p class="soluk">Süreler, 8 soru sınırı ve 3-10-30 gün benim seçimim.</p></section>`;
}
/* Soru defteri: kitapta yapılamayan matematik ve geometri sorusu ertesi gün sorulur. */
const DEFTER_DERS=['mat','prob','geo','amat'], defterYer=x=>`${x.kit}, sayfa ${x.sf}`;
const defterHepsi=()=>Object.entries(D.analiz).filter(([,x])=>x&&x.d), defterAcik=()=>defterHepsi().filter(([,x])=>defterGun(x));
const bugunYazilan=()=>defterHepsi().filter(([,x])=>x.yaz===bugun).length;
const defterBlok=()=>P[0].b.flatMap(b=>b.isler).find(i=>i.ad==='defter');
// Ekran ve motor aynı sınırlı listeyi kullanır; bugün defter işi yoksa soru da yok.
const defterler=()=>defterBlok()?gunDefter(D.net,D.analiz,bugun):[], cozler=()=>defterBlok()?cozListe(D.net,D.analiz,bugun):[];
const kitaplar=()=>[...new Set([...UNITS.filter(u=>DEFTER_DERS.includes(u.s)).flatMap(u=>u.b.split(' + ')),'345 TYT',...defterHepsi().map(([,x])=>x.kit)])];
const konuSec=u=>{const op=x=>`<option value="${x.id}" ${u===x.id?'selected':''}>${es(x.n)}</option>`;return DEFTER_DERS.map(s=>`<optgroup label="${DERS[s]}">${UNITS.filter(x=>x.s===s).map(op).join('')}</optgroup>`).join('')+(u==='AYT matematik'?'<option selected>AYT matematik</option>':'')};
function defterAc(u){u=BIRIM[u]?u:UNITS.find(x=>x.s===u)?.id;const son=defterHepsi().sort((a,b)=>a[1].yaz<b[1].yaz?1:-1)[0]?.[1];sekme='bugun';alt='defter';A.adim=0;F={dkit:u&&BIRIM[u]&&son?.u!==u?BIRIM[u].b.split(' + ')[0]:son?.kit||kitaplar()[0],dkon:u||son?.u||P[0].b.find(b=>['mat','prob'].includes(b.s)&&b.u)?.u||'m-uslu',dsay:'',dsor:''};titre(10);ciz();basa();if(u)$('#f-dsay').focus({preventScroll:true})}
// Boş güne denk gelen soru bir sonraki ders günü sorulur.
const sorGun=()=>{const g=P.slice(1).find(g=>['ders','acikhazirlik','son'].includes(g.tur)&&haftaGunu(g.d)!==1);return !g||gunFarki(bugun,g.d)===1?'Yarın':GUN[haftaGunu(g.d)]+' günü'}, sorgun=()=>sorGun().toLocaleLowerCase('tr');
const defterSerit=()=>{const y=bugunYazilan(),n=defterler().filter(([,x])=>x.eski?.g!==bugun).length+cozler().filter(([,x])=>x.coz!==bugun).length;return `<button class="k serit kasa" data-defter="1">${simge('soru','#c8352b')}<span><b>Soru defteri</b><small>${n?`${n} soru bugün bekliyor. `:''}${y?`Bugün ${y} soru yazdın, ${sorgun()} soracağım.`:`Bugün yapamadığın soruyu yaz, ${sorgun()} sorayım.`}</small></span></button>`};
function defterSonuc(x){return x.f>2?`Üç kez olmadı. Soru değil konu eksik.`:x.k>=DEFTER_ARA.length?'Garanti. Bir daha gelmez.':x.k?`${tarih(defterGun(x))} gibi son kez sorarım.`:`${sorGun()} yine gelir.`}
function defterEkran(){
  const l=defterler(),c=cozler(),kal=l.filter(([,x])=>x.eski?.g!==bugun).length+c.filter(([,x])=>x.coz!==bugun).length,bek=defterBlok()?defterBekleyen(D.analiz,bugun).length:0,y=bugunYazilan(),h=defterHepsi(),acik=defterAcik().sort((a,b)=>defterGun(a[1]).localeCompare(defterGun(b[1]))),eksik=h.filter(([,x])=>x.f>2),b=defterBlok(),kitap=F.dkit;
  return `<div class="ust"><div><button class="b a" data-git="bugun">Bugüne dön</button></div><h1>Soru defteri</h1><p>${l.length+c.length?kal?`Bugün ${kal} soru var. Çözüme bakmadan dene, soru başına ${DEFTER_DK} dakika.${bek>l.length?` ${bek-l.length} soru daha sırada, sonraki güne kaldı.`:''}`:'Bugünün soruları bitti.':'Bugün bekleyen soru yok.'}</p></div>
  ${c.map(([id,x])=>{const v=x.coz===bugun,o=v&&x.kutu>0;return `<section class="k soru ${v?'burada':''}"><h3>${testler(x.dn).find(t=>t[0]===x.t)?.[1]} ${x.no}</h3><p><b class="yer">${es(denemeAd(x.dn))}</b>${es(konuAd(x.u))}</p><div class="ikili"><button class="b ${o?'on':''}" aria-pressed="${o}" data-dcoz="${es(id)}|1">Yaptım</button><button class="b ${v&&!o?'on':'a'}" aria-pressed="${v&&!o}" data-dcoz="${es(id)}|0">Yapamadım</button></div></section>`}).join('')}
  ${l.map(([id,x])=>{const c=x.eski?.g===bugun,o=c&&x.k>0;return `<section class="k soru ${c?'burada':''}"><h3>Soru ${es(x.no)}</h3><p><b class="yer">${es(defterYer(x))}</b>${es(konuAd(x.u))}</p>${!c&&defterHal(x,bugun).k?'<p class="soluk">Son kontrol. Yaparsan garanti sayılır.</p>':''}<div class="ikili"><button class="b ${o?'on':''}" aria-pressed="${o}" data-yapti="${es(id)}">Yaptım</button><button class="b ${c&&!o?'on':'a'}" aria-pressed="${c&&!o}" data-yapamadi="${es(id)}">Yapamadım</button></div>${c?`<p class="soluk">${defterSonuc(x)}${o?'':' Şimdi çözüme bak, kapat, baştan kendin yaz.'}</p>`:''}</section>`}).join('')}
  ${l.length+c.length&&!kal&&b&&!bittiMi(b.id)?`<div class="sira"><button class="b" data-bitir="${b.id}">Bloğu bitir ve tikle</button></div>`:''}
  <form class="k defterform" id="defterform"><h2>Yapamadığın soruyu yaz</h2>
    <label for="f-dkit">Kitap<select id="f-dkit" data-f="dkit">${kitaplar().map(k=>`<option ${k===kitap?'selected':''}>${es(k)}</option>`).join('')}<option value="+" ${kitap==='+'?'selected':''}>Başka kitap</option></select></label>${kitap==='+'?alan('Kitabın adı','dyeni','maxlength="32"'):''}
    <label for="f-dkon">Konu<select id="f-dkon" data-f="dkon">${konuSec(F.dkon)}</select></label>
    <div class="ikili">${alan('Sayfa','dsay','inputmode="numeric" maxlength="6"')}${alan('Soru no','dsor','placeholder="4, 7" maxlength="24"')}</div><p id="nethata" role="alert"></p>
    <button class="b" type="submit">Deftere yaz</button>${y>=5?`<p class="yorum y1">Bugün ${y} soru yazdın. Günde 5'i geçersen defter birikir; kolay yanlışları yazma.</p>`:'<p class="soluk">Günde en fazla 5: konuyu bildiğin halde kuramadıkların. Kitapta sorunun yanına yıldız koy, çözümü üstüne yazma.</p>'}</form>
  ${eksik.length?`<section class="k"><h2>Konuya dön</h2><p>Üç kez denedin, olmadı. Önce konunun videosu, sonra 10 soru.</p>${eksik.map(([id,x])=>`<div class="is iki"><div class="ad">${es(konuAd(x.u))}<small>${es(defterYer(x))}, soru ${es(x.no)}</small></div>${BIRIM[x.u]?`<button class="ac" data-durak="${x.u}">Konu</button>`:''}<button class="ac" data-qsil="${es(id)}" aria-label="${es(defterYer(x))}, soru ${es(x.no)} kaydını sil">Sil</button></div>`).join('')}</section>`:''}
  ${acik.length?`<section class="k"><details id="defterhepsi"><summary><span>Defterdeki bütün sorular</span><span class="orn">${acik.length}</span></summary>${acik.map(([id,x])=>`<div class="is iki"><div class="ad">${es(defterYer(x))}, soru ${es(x.no)}<small>${es(konuAd(x.u))}, ${defterGun(x)<=bugun?'bekliyor':tarih(defterGun(x))}</small></div><button class="ac" data-qsil="${es(id)}" aria-label="${es(defterYer(x))}, soru ${es(x.no)} kaydını sil">Sil</button></div>`).join('')}</details></section>`:''}
  <section class="k"><h2>Ne zaman geri gelir?</h2>${[['1','Yapamadığın soru <b>ertesi gün</b> gelir. Arada bir gece uyku var. Boş güne denk gelirse sonraki ders günü.'],['2','Yaparsan <b>10 gün sonra</b> bir kez daha sorarım. Onu da yaparsan garanti, bir daha gelmez.'],['3','Yapamazsan yine yarın gelir. Üç kez olmazsa konuya dönersin.']].map(([a,t])=>`<div class="kural"><b class="no">${a}</b><p>${t}</p></div>`).join('')}</section>`;
}
function defterYaz(){
  const h=(t,i)=>{$('#nethata').textContent=t;$(i).focus()},kit=String(F.dkit==='+'?F.dyeni||'':F.dkit||'').trim(),sf=String(F.dsay||'').trim(),no=[...new Set(String(F.dsor||'').split(/[^\d]+/).filter(Boolean).map(Number))];
  if(!kit)return h('Kitabın adını yaz.','#f-dyeni');if(!sf)return h('Sayfayı yaz, soruyu onunla bulacaksın.','#f-dsay');if(!no.length||no.length>10||no.some(n=>n<1||n>999))return h('Soru numarasını yaz. Birden fazlaysa virgülle ayır.','#f-dsor');
  // Aynı soru yeniden yazılırsa çoğalmaz, baştan başlar.
  {const l=defterler().map(x=>x[0]);for(const n of no){const id=`d:${kit}:${sf}:${n}`,h=l.includes(id)&&defterHal(D.analiz[id],bugun);koy('analiz',id,{d:1,kit,sf,no:n,u:F.dkon,k:0,f:0,son:bugun,yaz:bugun,...(h&&{eski:{g:bugun,k:h.k,f:h.f,son:h.son}})})}}
  F.dkit=kit;F.dsor='';titre(30);const y=scrollY;ciz();scrollTo(0,y);$('#f-dsor').focus({preventScroll:true});bildir(`${no.length} soru deftere girdi. ${sorGun()} soracağım.`);
  if(O?.kucuk){oOku();if(O){delete O.kucuk;if(O.tur==='calis'){O.sq=0;O.faz='coz'}oKay();odakCiz()}}
}

/* Gelişim: aşamalar tiklerden ve tekrarlardan hesaplanır, beyin ölçülmez. */
const ASAMA=['Başlamadı','İlk iz','İşlendi','Geri çağrılıyor','Yerleşti'];
function konuAsama(u){
  const l=ISLER[u.s].filter(i=>i.u===u.id),b=l.filter(i=>bittiMi(i.id)).length;if(!b)return 0;if(b<l.length)return 1;
  const t=Object.entries(D.olcum).filter(([k,x])=>k.startsWith('t:r:')&&bittiMi(k.slice(2))&&String(x).split(' ').includes(u.id)).length,n=D.olcum['k:'+u.id]??1;
  return !t?2:n&&t>=ARALAR[n].length?4:3;
}
// [ilk gün, ad, ne hissedilir]. Sınırlar kaba: alışkanlık çalışmalarında ortanca 59-66 gün, kişiden kişiye 4-335.
const DONEM=[[0,'Başlangıç','Her gün karar vermek zorundasın, en çok irade şimdi gidiyor. İçinin bayılması bu dönemde normal.'],[10,'Isınma','Gitmek kolaylaşır, oturunca ısınma süren kısalır. Matematik hâlâ yorar.'],[30,'Alışma','Gitmemek garip gelmeye başlar. Eski konular hızlanır, yeni konular yine yavaştır.'],[60,'Otomatik','Kütüphane artık karar değil. İraden soruya kalır.']];
function gelisimEkran(){
  const kg=Object.keys(D.done).filter(k=>/^y:.*:kutup$/.test(k)&&D.done[k]).length,dn=DONEM.findLastIndex(x=>kg>=x[0]),sonra=DONEM[dn+1],
    ks=UNITS.map(u=>[u,konuAsama(u)]),ilk=defterHepsi().map(x=>x[1]).filter(x=>x.ilk!=null).sort((a,b)=>a.ig<b.ig?-1:1),or=l=>Math.round(l.reduce((t,x)=>t+x.ilk,0)/l.length*100),s=ilk.slice(-20),e=ilk.slice(-40,-20),gar=defterHepsi().filter(([,x])=>x.k>=DEFTER_ARA.length).length,
    m=(i,b,t)=>`<div class="kural">${simge(i,'#c8352b')}<div><h3>${b}</h3><p>${t}</p></div></div>`,bag=(u,a)=>`<a href="${u}" target="_blank" rel="noopener">${a}</a>`;
  return geri('Gelişimin','Hangi aşamadasın ve kafanda ne değişiyor.')+`
  <section class="k"><h2>${DONEM[dn][1]} dönemindesin</h2><p>${kg?`Kütüphanede ${kg}. günün. "Kütüphanedeyim" tiklerinden sayıyorum.`:'"Kütüphanedeyim" tikini attıkça günlerini sayarım.'}</p>${cubuk(Math.min(1,kg/60),12)}<p>${DONEM[dn][2]}</p>${sonra?`<p class="soluk">Sıradaki dönem ${sonra[1]}, ${sonra[0]-kg} kütüphane günü sonra. Kaçan gün sayacı sıfırlamaz.</p>`:''}</section>
  <section class="k"><h2>Konuların nerede?</h2>${[4,3,2,1,0].map(n=>{const x=ks.filter(k=>k[1]===n);return x.length?`<details id="as-${n}"><summary><span>${ASAMA[n]}</span><span class="orn">${x.length} konu</span></summary><p>${{4:'Zamanı gelen bütün tekrarları yaptın.',3:'Bitti, en az bir kez günler sonra geri çağırdın.',2:'Video ve soru bitti. Tekrar gelmeden unutulmaya en açık yer burası.',1:'Başladın, bitmedi. Çabuk unutulur.',0:'Sırası gelmedi.'}[n]}</p><p>${x.map(k=>es(k[0].n)).join(', ')}</p></details>`:''}).join('')}</section>
  <section class="k"><h2>Yapamadıklarını yapıyor musun?</h2>${s.length<10?`<p>Defterde 10 soru cevaplayınca burada oranın çıkar. Şu an ${s.length}.</p>`:`<p><b class="puan">%${or(s)}</b></p><p>Yapamadığın soruyu ertesi gün yapma oranın, son ${s.length} soruda.${e.length>=10?` Önceki ${e.length} soruda %${or(e)} idi.`:''}</p>`}${gar?`<p>${gar} soru garanti oldu.</p>`:''}</section>
  ${(r=>r.video[1]+r.soru[1]+r.mola[0]<60?'':`<section class="k"><h2>Son 7 günün süresi</h2>${r.video[1]?`<p>Video: 20 dakikalık ders sende ${Math.round(r.video[0]/r.video[1]*20)} dakika sürüyor.</p>`:''}${r.soru[1]?`<p>Soru: 30 dakikalık iş sende ${Math.round(r.soru[0]/r.soru[1]*30)} dakika sürüyor.</p>`:''}${r.mola[0]?`<p>Mola: ${saat(r.mola[0])} planlandı, ${saat(r.mola[1])} sürdü.</p>`:''}<p><b>${r.mola[1]>r.mola[0]*1.4?'Önce molayı düzelt: süre dolunca ayağa kalkmadan otur.':r.soru[1]&&r.soru[0]/r.soru[1]>1.3?'Önce soruyu düzelt: 5 dakika dolunca deftere yaz, geç.':'Bu hafta aynı düzende kal.'}</b></p></section>`)(rapor(UNITS,D.olcum,D.done,bugun))}
  <section class="k"><h2>Kafanda ne oluyor?</h2>
  ${m('soru','Çözerken: zor ve yavaş','Yeni konuda adımları aklında tek tek tutarsın. Alnının arkasındaki bölge çok çalışır, yorulman bundan.')}
  ${m('ay','Uyurken: kayıt','Gün içinde kurulan izler derin uykuda yeniden oynatılır ve beynin kalıcı ağlarına işlenir. Uykudan kesersen bu iş yarım kalır.')}
  ${m('tek','Ertesi gün: güçlenme','Biraz unutmuşken kendin bulup çıkarmak, çözümü yeniden okumaktan daha çok öğretir. Defter bu yüzden bir gün bekliyor.')}
  ${m('grafik','Haftalar sonra: hız','Sık kullandığın adımlar hesap olmaktan çıkar, hazır gelir. Aklında yer açılır, zor soruyu kurmaya kalır.')}</section>
  <section class="k" style="display:grid;gap:10px"><h2>Ne kadarı kesin?</h2>
  <p>Uygulama beynini ölçmüyor. Aşamalar tiklerinden çıkıyor, dönem sınırlarını ben çizdim.</p>
  <p>${bag('https://pmc.ncbi.nlm.nih.gov/articles/PMC4286364/','Hesaptan hatırlamaya geçiş')}: beyin görüntülemede görüldü, ama 7-9 yaş çocuklarda ve toplamada.</p>
  <p>${bag('https://pmc.ncbi.nlm.nih.gov/articles/PMC7618826/','Uykuda kayıt')}: güçlü kanıt var, ayrıntısı hâlâ tartışılıyor.</p>
  <p>${bag('https://pmc.ncbi.nlm.nih.gov/articles/PMC11641623/','Alışkanlık süresi')}: ortanca 59-66 gün, kişiye göre 4-335. Sağlık alışkanlıklarında ölçüldü.</p>
  <p>${bag('https://pubmed.ncbi.nlm.nih.gov/19076480/','Tekrar aralığı')}: sınav uzaksa aralık da uzamalı. 1 ve 10 gün benim seçimim, biyoloji tek bir gün vermiyor.</p>
  <p>${bag('https://ies.ed.gov/use-work/awards/efficacy-study-interleaved-mathematics-practice','Karışık çözmek')}: 54 sınıfta konuları karıştıranlar sürpriz sınavda %61, blok çalışanlar %38 yaptı. Defter bu yüzden konuları karıştırıyor.</p>
  <p>${bag('https://ifp.nyu.edu/2020/journal-article-abstracts/s10648-020-09528-y/','Aynı matematik sorusunu tekrar çözmek')}: faydası küçük bulundu. O yüzden garanti soru defterden çıkıyor, asıl iş yeni soru.</p></section>`;
}
/* Hedef */
const progSatir=p=>`<div class="satir"><span>${es(p[1])}<small>${p[2]}</small></span><b>${p[0].toLocaleString('tr')}</b></div>`;
function hesapla(){
  const o=$('#sonuc');if(!o)return;const t=Number(String(F.ht??'').replace(',','.')),a=Number(String(F.ha??'').replace(',','.'));
  if(!(F.ht>''&&F.ha>'')||!(t>=0&&t<=120&&a>=0&&a<=80)){o.innerHTML='<p class="soluk">TYT en fazla 120, AYT en fazla 80 net.</p>';return}
  const n=notu(),s=siraTahmin(t,a,n),yil=y=>bin(puanSira(puan(t,a,y,n),y)),p=PROGRAM.filter(x=>x[0]>=s).slice(0,3);
  o.innerHTML=s>2e5?'<p><b class="aralik">200 binin arkası</b></p><p>Eğri bu bölgede güvenilir değil.</p>':`<p><b class="aralik">${bin(s)}</b></p><p>Sınav 2025 gibi olursa ${yil(2025)}, 2026 gibi olursa ${yil(2026)}.</p>${p.map(progSatir).join('')}`;
}
// Codex ile ortak yolun kontrol aralıkları. Ocakta tam AYT yok, çalışılmış konulardan 20 soru.
const KONTROL=[['2027-01-31','56-65','20 soruda 9-14','haftada üç bloğu matematik temeline ver.'],['2027-03-15','68-78','22-32','haftada üç bloğu en zayıf AYT dersine ver.'],['2027-04-30','80-90','43-55','haftada dört bloğu en çok yanlış çıkan iki AYT konusuna ver.'],['2027-05-31','89-98','57-67','ek denemeyi azalt, yapabileceğin yanlışlara dön.']];
function hedefEkran(){
  const oa=ortalama(D.net,true,2),ot=ortalama(D.net,false,2),k=notu(),ulasti=ot!=null&&oa!=null&&siraTahmin(ot,oa,k)<=HEDEF_SIRA,lazim=ot==null?null:Math.max(0,Math.ceil(gerekAyt(ot,k)));
  const tr=[8,7,6,5,4,3,2].map(i=>[i,tahmin(RANK[i][1],RANK[i][2])]),alt_=n=>tr.filter(x=>x[1].y[0]>=n).at(-1)?.[0],sans=alt_(2),sinir=alt_(1);
  const yaz=f=>f==null?'deneme yok':Math.abs(f)<1?'tam çizgide':`${of(Math.abs(Math.round(f)))} net ${f>0?'önde':'geride'}`;
  return geri('Hedefe yetişir miyim?','Marmara Elektrik-Elektronik, İngilizce. 2026\'da son giren 31.740. sıradaydı: 88,25 TYT ve 68 AYT neti.')+`
  ${bugun>=TYT_GUN?'<section class="k"><h2>Sınav geldi</h2><p>Bitince netini aşağıya yaz: yaklaşık sıranı ve o sıraya yakın bölümleri görürsün.</p></section>':`<section class="k"><h2>Kısa cevap</h2><p>${sinir==null?'Bugünkü hesapla Marmara İngilizce uzak. Aşağıdaki B planına da bak.':`${sans==null?'':`Her hafta <b>${rankAd(sans)}${sans<8?' ve üstü':''}</b> yaparsan mümkün. `}${sinir!==sans?`<b>${tr.map(x=>x[0]).filter(i=>i>=sinir&&i<(sans??9)).map(rankAd).join(', ').replace(/, ([^,]*)$/,' ve $1')}</b> için her şeyin iyi gitmesi lazım. `:''}${sinir>2?`${rankAd(sinir-1)} ve altı uzak.`:''}`}</p><p>${sinir==null?'':'Garanti değil. '}${ulasti?'Son netlerin hedef sıraya yetiyor, koru.':'AYT denemelerin ve 60 saat çalışman birikince senin hızınla yeniden hesaplanır.'}</p></section>`}
  <section class="k"><h2>İlk 30 bine çıkaran netler</h2><p>Tek doğru net yok, hepsi aynı sıraya çıkar. AYT neti sınavın zorluğuna göre:</p><table><thead><tr><th scope="col">TYT</th><th scope="col">2025 gibi</th><th scope="col">2026 gibi</th></tr></thead><tbody>${[80,85,90,95,100,105].map(t=>`<tr><th scope="row">${t}</th><td>${Math.round(gerekAyt(t,k,2025))}</td><td>${Math.round(gerekAyt(t,k,2026))}</td></tr>`).join('')}</tbody></table><p>1 AYT neti yaklaşık 2,2 TYT neti eder.${lazim==null?'':` Son TYT ortalaman ${of(ot)}: ${lazim>80?'önce TYT yükselmeli, bununla AYT tek başına yetmez.':`TYT burada kalsa AYT'de ortalama ${lazim} net gerekir.`}`}</p></section>
  <section class="k"><h2>Kontrol günlerin</h2>${KONTROL.map(([d,t,a,ne])=>`<div class="satir"><span>${tarih(d)}<small>TYT ${t}, AYT ${a}</small><small>Altındaysan: ${ne}</small></span></div>`).join('')}<p class="soluk">Bunlar emir değil: biri düşük kalıp öbürü yüksekse de olur. Altındaysan saat ekleme, tek şeyi değiştir.</p></section>
  <section class="k"><h2>B planı</h2><p>Hedef mühendislikse bölüm aynı kalır, okul değişir. 2026'da son girenler:</p><h3>İstanbul</h3>${PROGRAM.filter(p=>/Marmara|İstanbul/.test(p[1])).map(progSatir).join('')}<details><summary><span>Diğer şehirler</span><span class="orn">130 bine kadar</span></summary>${PROGRAM.filter(p=>!/Marmara|İstanbul/.test(p[1])&&p[0]<13e4).map(progSatir).join('')}</details>
  <div class="kural">${simge('kilit','#c8352b')}<div><h3>Tercih tuzağı</h3><p>Gitmeyeceğin yeri yazma. Yerleşirsen kayıt olmasan bile sonraki sene okul puanının katsayısı yarıya iniyor. Diploma notu 80 ise 24 puan gider; kaba hesapla 40 bin yerine 59 bin civarına düşersin.</p></div></div>
  <div class="kural">${simge('tek','#c8352b')}<div><h3>Bir sene daha</h3><p>Mümkün ama garanti sigorta değil: 2028'de sorular yeni müfredata göre hazırlanacak. Yeni eklenen konuların mezunlara nasıl uygulanacağı açıklanmadı.</p></div></div>
  <div class="kural">${simge('den','#c8352b')}<div><h3>Alt sınır</h3><p>Mühendislik yazmak için sayısalda ilk 300 bine girmek şart.</p></div></div></section>
  <section class="k"><h2>Bu netle kaçıncı olurum?</h2><div class="dort uclu">${alan('TYT net','ht','inputmode="decimal"')}${alan('AYT net','ha','inputmode="decimal"')}<label for="notum">Diploma notu<input id="notum" inputmode="decimal" autocomplete="off" value="${es(D.ayar.not||'')}"></label></div><div id="sonuc"></div><p class="soluk">Diploma notunu yazarsan bütün tahminler ona göre kayar. Yazmazsan 89 sayıyorum, son girenlerin ortalaması bu.</p></section>
  <section class="k" style="display:grid;gap:10px"><h2>Kaynaklar</h2><p><a href="https://netpuanlar.com/taban-puanlari/u/marmara-universitesi/elektrik-elektronik-muhendisligi" target="_blank" rel="noopener">Marmara EE sıra ve netleri</a><br><a href="https://dokuman.osym.gov.tr/pdfdokuman/2026/YKS/basvuru_kilavuz06022026.pdf" target="_blank" rel="noopener">ÖSYM 2026 kılavuzu: okul puanı ve 300 bin şartı</a><br><a href="https://www.posta.com.tr/yazarlar/sadik-gultekinle-dogru-tercih/2028-yks-nasil-olacak-1-3072595" target="_blank" rel="noopener">2028 YKS değişikliği, köşe yazısı</a></p><p>Puan hesabını <a href="https://yokatlas.yok.gov.tr/net-sihirbazi" target="_blank" rel="noopener">YÖK Atlas</a>'ta son girenlerin netlerinden Codex ile çıkardık. 2027'nin zorluğunu kimse bilmiyor, o yüzden iki yıl yan yana.</p></section>`;
}
const KURAL=[
 ['ev','Karar evde verilmez','Kahvaltı biter, ayakkabı giyilir. Gidip gitmemeyi kapının dışında düşün.','Yer seçmek, iradeye güvenmekten daha etkili bulundu (Duckworth, 2016).'],
 ['tur','Video bitince soru başlar','Aynı konudan soru çözmeden sonraki videoya geçme. Sadece izlenen konu bitmiş sayılmaz.','Benim kuralım; programdaki sıra da böyle.'],
 ['soru','Beş dakika takıldıysan geç','Deftere yaz, sıradakine geç. Çözüme bakacaksan o da en fazla 5 dakika, sonra kapat ve baştan kendin yaz.','Eyüp B. kolay soruya 2-3, zora 5-6 dakika diyor. 5 benim seçimim.'],
 ['tek','Yanlış üç kez geri gelir','Biten konu 3, 10 ve 30 gün sonra döner. Oturmadı dediğin 1. ve 4. günde de gelir.','Yapmadığın tekrar bekler; gün sayıları benim seçimim.'],
 ['den','Analizsiz deneme bitmez','Kör tur, anahtar, sebep, reçete. Kaçanları bir sonraki ders günü yeniden çözersin. Deneme ekranı seni adım adım götürür.','Eyüp B. ve Oğuz Usta\'nın analiz yönteminden.'],
 ['ay','Kaçan gün borç olmaz','Ertesi gün çift yük yok. Program kalanı yeniden dağıtır, sıra bozulmaz.','Alışkanlık bir gün kaçınca değil, dönülmeyince kopar.'],
 ['bayrak','Zor günde kısa gün','İki gün üst üste boş geçmesin diye "Bugün zor geçiyor" düğmesi var. 75 dakika yeter.','Benim kuralım.'],
 ['menu','Molada telefon masada kalır','Sayacı başlat, telefonu ters koy. Molada kalk, yürü, su iç.','Dikkat dağıtanı kaldıran öğrenciler hedefini daha çok tuttu (aynı çalışma).'],
 ['harita','Plan yapmak ders değildir','Plan değişikliği sadece pazar, en fazla 15 dakika. Hafta içi listeye uy.','Bunu özellikle sana koydum.'],
 ['kim','Yeni kaynak yasak','TYT matematikte 3D, AYT matematikte 345. Aynı derste ikinci hoca, ikinci banka açma.','İki bankayı da bitirmek süreye sığmıyor.'],
 ['fiz','50 dakika ders, 10 dakika mola','Dördüncü bloktan sonra uzun mola. Mola dolunca bitmemiş soruya dönersin.','Benim kuralım, sana uymazsa söyle.'],
 ['acik','Kalkış saati sabit','Uykudan kesip çalışma. Aynı saatte kalk, sınav sabahına vücudun alışsın.','Benim kuralım.']];
function menuEkran(){
  if(alt==='rank')return rankEkran();
  if(alt==='ayt')return aytEkran();
  if(alt==='hedef')return hedefEkran();
  if(alt==='gelisim')return gelisimEkran();
  if(alt==='kural')return geri('Kurallar','On iki kural. Altlarında kaynağı ya da benim kararım olduğu yazıyor.')+`<section class="k">${KURAL.map(([i,b,p,k])=>`<div class="kural">${simge(i,'#c8352b')}<div><h3>${b}</h3><p>${p}</p><small>${k}</small></div></div>`).join('')}</section>`;
  if(alt==='hesap'){const top=HEPSI.reduce((t,i)=>t+i.dk,0),v=HEPSI.filter(i=>i.t==='video').reduce((t,i)=>t+i.dk,0),hz=Object.keys(hizOn(bugun,D.ayar)).length;return geri('Hesap nasıl yapıldı','Güven, ama neye güvendiğini bil.')+`<section class="k sayi"><div><b>${Math.round(top/60)}</b>saat iş</div><div><b>${Math.round(v/60)}</b>saat video</div><div><b>${UNITS.length}</b>konu</div></section>
  <section class="k" style="display:grid;gap:10px"><h2>Kesin olanlar</h2><p>Videolar hocaların YouTube listeleriyle karşılaştırıldı. 23 Aralık'ta fizik için yanlış kanalı koymuşum, şimdi Altuğ Güneş'in 2027 TYT kampı var.</p><p>Konuların soru sayısı, 2018-2025 kitapçıklarını sınıflandıran bağımsız bir siteden. ÖSYM konu sözü vermez.</p>
  <h2>Tahmin olanlar</h2><p>Matematik, problem ve geometride 20 dakikalık video 35 dakika sayılıyor: bunu sen ölçtün, geometriye de aynısını uyguladım. Öbür derslerde video kendi uzunluğu kadar.</p><p>Soru süreleri tahminim. Kitaplarının içini göremedim, bu yüzden test numarası yazmıyor.</p><p>Matematik, Eyüp B.'nin gönderdiğin iki listesinin sırasıyla ilerler; yalnız konu anlatımları görev, soru çözüm videoları takılınca açılır. Geometride çok soru getiren analitik, çember ve katı cisim öne alındı.</p>
  <h2>Süren nasıl artıyor?</h2><p>5 saatle başlar. Zümrüt ya da üstü biten her iki hafta ders gününe 50 dakika ekler, en çok 6 saat 40 dakika. Tutmayan hafta süreyi düşürmez.</p><p>İki hafta ve 50 dakika benim kararım; adımı kendi sonucuna göre ayarlamak sabit hedeften iyi çalışmış, ama yürüyüş hedeflerinde ölçülmüş.</p>
  <h2>Senin hızın</h2><p>${hz?'Süreler artık senin ölçülen hızınla hesaplanıyor.':'Sayaçla bir dersten en az 5 iş ve 2 saat birikince, gelecek haftanın süreleri senin hızına göre değişir.'}</p>
  <h2>Eksik olanlar</h2><p>Hiç video atlamazsan toplam iş süreni ${Math.max(0,Math.round((kalanDk()-ozet(P).yeni)/60))} saat aşıyor. Ön test bu yüzden var.</p><p>AYT fizik, kimya ve biyoloji hocaları benim önerim, sen onaylamadın. Sosyale çalışma ayrılmadı, onu yalnız denemede çözüyorsun.</p>
  <h2>Kaynaklar</h2><p><a href="https://egitimkocu.org/soru-dagilimlari/yks/tyt" target="_blank" rel="noopener">TYT soru dağılımı</a><br><a href="https://www.youtube.com/playlist?list=PLto0Y-Oz3y1rPpT7erasTemD-SzX3e4AC" target="_blank" rel="noopener">Eyüp B. TYT matematik</a><br><a href="https://www.youtube.com/playlist?list=PLyiXTl2rW_wrZGIFdO99RnVKVUjhrtPyK" target="_blank" rel="noopener">Eyüp B. AYT matematik</a><br><a href="https://www.youtube.com/playlist?list=PLto0Y-Oz3y1of5PHEoL9WTJaGaoi4CyCW" target="_blank" rel="noopener">Eyüp B. geometri</a><br><a href="https://www.youtube.com/watch?v=XpL2sYzSwRs" target="_blank" rel="noopener">Altuğ Güneş fizik</a>, AYT <a href="https://www.youtube.com/playlist?list=PLjMK0Mww73CfgK0QbkoraX2iJEMNamOP5" target="_blank" rel="noopener">1</a> ve <a href="https://www.youtube.com/playlist?list=PLjMK0Mww73CfxObplCo_1Urjv7ouZV_oq" target="_blank" rel="noopener">2. kitap</a><br><a href="https://www.youtube.com/playlist?list=PL5kIOunpmSBOaWNDVqqwfRoEyfl9Vp7RC" target="_blank" rel="noopener">Görkem Şahin AYT kimya</a><br><a href="https://www.youtube.com/playlist?list=PL87vBAl7Szvwq_wAtJgLdw7sVMFo9KIca" target="_blank" rel="noopener">Dr. Biyoloji AYT</a><br><a href="https://www.youtube.com/playlist?list=PLB0hn7Hw33ssbcLtCDjnzgIWIALTQH-Mn" target="_blank" rel="noopener">Ferrum kimya</a><br><a href="https://www.youtube.com/playlist?list=PLqLwBmByktJWEP58XKgI5LE1BeMTOkhjJ" target="_blank" rel="noopener">Biosem biyoloji</a><br><a href="https://www.youtube.com/playlist?list=PLVsjxq1KrcgzyfIp2GPiyxQgbg7Xi_nHz" target="_blank" rel="noopener">Emek Taştan Türkçe</a><br><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5372290" target="_blank" rel="noopener">Uyarlanan hedef denemesi</a><br><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4856169/" target="_blank" rel="noopener">Duckworth, 2016</a></p></section>`}
  if(alt==='ayar'){const a=ayar(),nis=a.acik.find(x=>x>'2027-01-31')||'';return geri('Ayarlar','Değişiklik programı hemen yeniden kurar.')+`<section class="k" style="display:grid;gap:12px"><h2>Gün</h2><label for="basla">Kütüphanede başlama saatin<input id="basla" type="time" value="${es(a.bas||'12:00')}"></label><p class="soluk">Pazartesi TYT denemesi, pazar boş.</p>
  <label for="cikissaat">Kapıdan çıkış saatin<input id="cikissaat" type="time" value="${es(a.cikis||'')}"></label><p class="soluk">Sayfa bildirim gönderemiyor. Aynı saate iPhone'da alarm kur, adı "Ayakkabı" olsun.</p>
  <label for="nisan">Nisandaki açık öğretim sınavı<input id="nisan" type="date" min="2027-02-01" max="2027-06-10" value="${nis}"></label></section>
  <section class="k" style="display:grid;gap:8px"><h2>iPhone'da sessiz uyarı</h2><p>iPhone web sayfasına titreşim izni vermiyor. Saat uygulamasında blok sonlarına alarm kur, Ses > Yok seç: yalnız titrer.</p><p class="soluk">Molan uzarsa sabit alarmlar kayar. O gün sayaca bak.</p></section>
  <section class="k" style="display:grid;gap:12px"><h2>Yedek</h2><p>Kaydın bu cihazda duruyor. Haftada bir kopyalayıp bana yapıştır: hem yedeğin olur hem ilerlemeni görürüm.</p><button class="b" data-yedek="al">Yedeği kopyala</button>
  <label for="yedek" style="display:grid;gap:6px">Yedekten geri yükle<textarea id="yedek" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Kopyaladığın yedeği buraya yapıştır"></textarea></label><button class="b a" data-yedek="yukle">Geri yükle</button></section>`}
  const rh=hafta(),ak=aytDurum(),z=[['hedef','bayrak','Yetişir mi?','Ranklar, karar günleri, B planı'],['rank','kupa','Rank',`${rankAd(rh.n)}, ${rh.puan} puan`],['ayt','kilit','AYT kapısı',ak.acik?'Açık':`${ak.n}/${AYT_TEMEL.length} konu, matematik ${tarih(kapiGunu()||AYT_SON)}`],['gelisim','biy','Gelişimin','Hangi aşamadasın, kafanda ne oluyor'],['hesap','grafik','Hesap nasıl yapıldı','Neye güveniyorsun, ne tahmin'],['kural','kural','Kurallar','On iki kural'],['ayar','ayar','Ayarlar','Saatler, sessiz alarm, yedek']];
  const yuzde=s=>{const l=ISLER[s];return l.filter(i=>bittiMi(i.id)).reduce((t,i)=>t+i.dk,0)/l.reduce((t,i)=>t+i.dk,0)};
  return `<div class="ust"><h1 class="baslik">YKS yolu</h1><p>TYT'ye ${gunFarki(bugun,TYT_GUN)}, AYT'ye ${gunFarki(bugun,AYT_GUN)} gün.</p></div><section class="k kart"><canvas id="portre" width="28" height="32" role="img" aria-label="Karakterin"></canvas><div>${DERSEK.map(s=>`<div class="stat">${simge(s,`var(--${s})`)}${cubuk(yuzde(s),10,`var(--${s})`)}<b>%${Math.round(yuzde(s)*100)}</b></div>`).join('')}</div></section><section class="k menu"><button data-git="bugun">${simge('ok','#ffc93c','class="ok"')}${simge('ev')}<span>Devam et<small>${(b=>b?ad(b):P[0].tur==='basla'?'Yarın başlıyoruz':'Bugün görev kalmadı')(P[0].b.find(b=>!b.isler.every(tamam)))}</small></span></button>${z.map(([k,i,b,s])=>`<button data-alt="${k}">${simge('ok','#ffc93c','class="ok"')}${simge(i)}<span>${b}<small>${s}</small></span></button>`).join('')}</section>`;
}
const geri=(b,p)=>`<div class="ust"><div><button class="b a" data-alt="">Menüye dön</button></div><h1>${b}</h1><p>${p}</p></div>`;
const SEK=[['bugun','ev','Bugün',bugunEkran],['harita','harita','Harita',haritaEkran],['dersler','tur','Dersler',dersEkran],['deneme','grafik','Deneme',denemeEkran],['menu','menu','Menü',menuEkran]];
function ciz(){
  hizKur();P=plan(UNITS,durum(),bugun);if(!P.length)P=[{d:bugun,tur:'bitti',b:[],dk:0}];
  const acik=[...ekran.querySelectorAll('details[open]')].map(d=>d.id),od=document.activeElement,sec=od?.dataset&&Object.entries(od.dataset)[0];
  ekran.innerHTML=SEK.find(s=>s[0]===sekme)[3]();
  acik.forEach(i=>{const e=document.getElementById(i);if(e)e.open=true});
  if(sec&&ekran!==od)[...document.querySelectorAll(`[data-${sec[0]}]`)].find(e=>e.dataset[sec[0]]===sec[1])?.focus({preventScroll:true});
  $('#nav').innerHTML=SEK.map(([k,i,a])=>`<button data-git="${k}" ${k===sekme?'aria-current="page"':''}>${simge(i)}${a}</button>`).join('');
  portre();kapim();patika();cikisYaz();hesapla();netYaz();basarimCiz();
  const k=gunFarki(bugun,TYT_GUN);$('#gunsay').textContent=k>0?`TYT'ye ${k} gün`:k===0?'TYT bugün':k===-1?'AYT bugün':'Yol bitti';
}
function tikle(id,el){
  if(gunKontrol())return;
  const on=IS[id]&&BIRIM[IS[id].u],onSoru=on&&onMu(IS[id]);
  if(!bittiMi(id)&&onSoru&&onSec(on)==null){bildir('Önce kaç doğru yaptığını seç, tik kendiliğinden atılır.');return}
  if(bittiMi(id)&&onSoru&&onSec(on)!=null)onYaz(on,null);
  const v=!bittiMi(id),eski=hafta().n,durakE=yolDurum().l.filter(x=>x.ok).map(x=>x.id);if(v){titre(30);patlat(el)}else titre(10);
  // Gösterilen tekrar konuları saklanır; not sonradan değişse de yapılan yapılmış, bekleyen bekliyor kalır.
  const tk=id.match(/^r:.{10}:tekrar(45)?(?::(\d+))?$/);if(v&&tk)koy('olcum','t:'+id,tekrarlar(UNITS,durum().done,bugun,D.olcum,tk[2]?tekrarSay(+tk[2]):TEKRAR_SAY['tekrar'+(tk[1]||'')]).map(u=>u.id).join(' ')||'-');
  const iz=scrollY;koy('done',id,v?bugun:'');ciz();scrollTo(0,iz);
  const yeni=hafta().n;if(v&&yeni>eski){titre([40,60,40,60,120]);bildir(RANK[yeni][2]?`Hedefini aştın: ${rankAd(yeni)}`:`Yeni rank: ${rankAd(yeni)}`);return}
  if(v){const t=P[0].b.flatMap(b=>b.isler);if(t.length&&t.every(tamam)){titre([40,60,40,60,120]);bildir('Gün bitti. Kitabı kapatabilirsin.')}else{const gec=yolDurum().l.find(x=>x.ok&&!durakE.includes(x.id));if(gec)bildir(`Durağa vardın: ${gec.ad}`)}if(id===yolId('kapi')){scrollTo({top:0});bildir('En zor görev bitti.')}else if(id===yolId('kutup')){scrollTo({top:0});bildir('Geldin. Şimdi ilk görev.')}}
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const s=b.dataset;
  if(s.tik)return tikle(s.tik,b);
  if(s.gor){gorunum=s.gor;titre(10);ciz();gorunum==='yol'?banaGit():scrollTo(0,0);return}
  if(s.durak){const u=BIRIM[s.durak];titre(10);if(!u){sekme='menu';alt='hedef';ciz();scrollTo(0,0);return}sekme='dersler';alt=null;A.adim=0;ciz();const e=document.getElementById('k-'+u.id);e.open=true;e.scrollIntoView({block:'center'});e.querySelector('summary').focus({preventScroll:true});return}
  if(s.defter)return defterAc();
  if(s.yaz)return defterAc(s.yaz);
  if(s.yapti||s.yapamadi){const id=s.yapti||s.yapamadi,x=D.analiz[id];if(gunKontrol()||!x)return;const z=defterCevap(x,!!s.yapti,bugun);koy('analiz',id,z);titre(30);const y=scrollY;ciz();scrollTo(0,y);bildir(defterSonuc(z));return}
  if(s.dcoz){const i=s.dcoz.lastIndexOf('|'),id=s.dcoz.slice(0,i),x=D.analiz[id];if(gunKontrol()||!x)return;koy('analiz',id,{...x,son:bugun,coz:bugun,kutu:+s.dcoz.slice(i+1)});titre(15);const y=scrollY;ciz();scrollTo(0,y);return}
  if(s.pay){const [id,dk]=s.pay.split('|');if(gunKontrol())return;koy('olcum',`p:${bugun}:${id}`,+dk);titre(30);const y=scrollY;ciz();scrollTo(0,y);bildir('Kalanı bir sonraki güne yazıldı.');return}
  if(s.on){const [id,n]=s.on.split('|');if(gunKontrol())return;onYaz(BIRIM[IS[id].u],+n);if(!bittiMi(id))tikle(id,b);else{const y=scrollY;ciz();scrollTo(0,y)}bildir(+n?'Videolar düştü, yerine sıradaki iş geldi.':'Şimdi videolar, sonra soru.');return}
  if(s.basla){const x=siraIs();if(!gunKontrol()&&x)calis(x);return}
  if(s.kasa){sekme='deneme';alt='kasa';A.adim=0;titre(10);ciz();basa();return}
  if(s.analiz){const k=D.net[gunDeneme()]?gunDeneme():null;sekme='deneme';alt=null;analizAc(k);return}
  if(s.dn)return analizAc(s.dn);
  if(s.adim){const n=+s.adim;alt=null;if(n===1||s.tek){A={k:null,adim:n,tek:!!s.tek};F={d:bugun,tur:gunDeneme().endsWith(':ayt')?'ayt':'tyt'}}else{if(!n)A={k:null,adim:0,tek:false};else A.adim=n;if(n===2&&A.k)formDoldur(A.k)}titre(10);ciz();basa();return}
  if(s.tur){const q=F.tur||'tyt';if(q!==s.tur){const l=Object.entries(F),say=([k])=>/^[b-z][dy]$/.test(k);F={...Object.fromEntries(l.filter(e=>!say(e))),...F['_'+s.tur],['_'+q]:Object.fromEntries(l.filter(say)),tur:s.tur}}ciz();netYaz();return}
  if(s.qt){F.qt=s.qt;F.qu='';ciz();return}
  if(s.qy){F.qy=+s.qy;ciz();return}
  if(s.sebep)return soruEkle(s.sebep);
  if(s.qsil){koy('analiz',s.qsil,0);titre(10);ciz();return}
  if(s.coz||s.bak){const id=s.coz||s.bak,x=D.analiz[id],kutu=s.coz?x.kutu+1:0;koy('analiz',id,{...x,kutu,son:bugun});titre(30);const y=scrollY;ciz();scrollTo(0,y);bildir(kutu>2?'Kasadan çıktı.':`${KASA_GUN[kutu]} gün sonra geri gelir.`);return}
  if(s.bitir!==undefined){A={k:null,adim:0,tek:false};if(s.bitir){sekme='bugun';alt=null;ciz();const t=document.querySelector(`[data-tik="${s.bitir}"]`);t.scrollIntoView({block:'center'});tikle(s.bitir,t)}else{ciz();scrollTo(0,0)}return}
  if(s.knot){const [u,n]=s.knot.split('|');if(D.olcum['k:'+u]!==+n){if(D.olcum['e:'+u]?.[0]!==bugun)koy('olcum','e:'+u,[bugun,D.olcum['k:'+u]??null]);koy('olcum','k:'+u,+n);koy('olcum','g:'+u,bugun)}titre(30);const y=scrollY;ciz();scrollTo(0,y);bildir(['30 dakikalık ek soru programa girdi.','3, 10 ve 30 gün sonra döner.','Sağlam. 10 ve 30 gün sonra döner.'][n]);return}
  if(s.rank){sekme='menu';alt='rank';titre(30);ciz();scrollTo(0,0);return}
  if(s.git){sekme=s.git;alt=null;A.adim=0;titre(10);ciz();s.git==='harita'&&gorunum==='yol'?banaGit():scrollTo(0,0);return}
  if(s.yedek){const k=$('#yedek');
    if(s.yedek==='al'){koy('ayar','yedek',bugun);const t=yedekAl();(navigator.clipboard?.writeText(t)??Promise.reject()).then(()=>bildir('Kopyalandı.'),()=>{k.value=t;k.focus();k.select();bildir('Aşağıdaki metni elle kopyala.')})}
    else{const y=yedekOku(k.value),n=y&&yedekFark(y);
      if(n&&k.dataset.onay!==k.value){k.dataset.onay=k.value;bildir(`Bu telefondaki ${n} kayıt yedektekiyle değişecek. Eminsen bir daha bas.`);return}
      if(y&&yedekYukle(y)){titre(30);bildir('Yedek geri yüklendi.')}else bildir(yerelVar?'Bu metin yedek değil. Tamamını yapıştırdığından emin ol.':'Kaydedilemedi. Telefonda yer aç, yeniden dene.')}return}
  if(s.hafta){acikHafta=acikHafta===s.hafta?'':s.hafta;titre(10);const y=scrollY;ciz();scrollTo(0,y);return}
  if(s.alt!==undefined){sekme='menu';alt=s.alt||null;titre(10);ciz();scrollTo(0,0);return}
  if(s.ek){koy('ek',bugun,Math.max(0,(D.ek[bugun]||0)+ +s.ek));titre(10);ciz();return}
  if(s.kisa){koy('kisa',bugun,D.kisa[bugun]?0:1);titre(10);ciz();scrollTo(0,0);return}
  if(s.konu){if(gunKontrol())return;const bg=new Set(P[0].b.flatMap(b=>b.isler).map(i=>i.id)),x=HEPSI.filter(i=>i.u===s.konu),tam=x.every(i=>bittiMi(i.id)),toplu=x.some(i=>String(D.done[i.id]).endsWith('t'));for(const i of x)if(tam?!toplu||D.done[i.id].endsWith('t'):!bittiMi(i.id))koy('done',i.id,tam?'':(bg.has(i.id)?bugun:gunEkle(bugun,-1))+'t');titre(30);ciz();return}
  if(s.netsil){if(!s.emin){b.dataset.emin='1';b.textContent='Emin misin? Soruları da silinir';return}const k=A.k;for(const [id] of sorular(k))koy('analiz',id,0);koy('net',k,0);A={k:null,adim:0,tek:false};ciz();scrollTo(0,0);bildir('Deneme silindi.');return}
  if(s.ayt){koy('done','b:ayt',bugun);sekme='menu';alt='ayt';titre(30);ciz();scrollTo(0,0);return}
  if(s.odak){const b=P[0].b[+s.odak],i=b.isler.find(i=>!tamam(i));if(!gunKontrol()&&i)calis({i,b});return}
  if(s.o)odakTus(s.o);
});
// iPhone saat tekerleği dönerken de change yollar: orada yalnız kaydet, ekranı tekerlek kapanınca çiz.
document.addEventListener('focusout',e=>{const t=e.target;if(t.id==='basla'&&t.value&&t.value!==(D.ayar.bas||'12:00')){koy('ayar','bas',t.value);bildir('Blok saatleri değişti.')}if(t.id==='cikissaat'&&t.value!==t.defaultValue){setTimeout(ciz);bildir(t.value?'Kaydettim. Aynı saate alarm da kur.':'Çıkış saati kaldırıldı.')}});
document.addEventListener('change',e=>{if(e.target.id==='f-dkit'){ciz();if(F.dkit==='+')$('#f-dyeni').focus();return}if(e.target.id==='cikissaat'){koy('ayar','cikis',e.target.value)}else if(e.target.id==='nisan'){const v=e.target.value;koy('ayar','acik',[...ayar().acik.filter(x=>x<'2027-02-01'),...(v>='2027-02-01'&&v<='2027-06-10'?[v]:[])]);ciz();bildir(v?'Sınav haritaya eklendi.':'Tarih kaldırıldı.')}});
document.addEventListener('input',e=>{const k=e.target.dataset?.f;if(k){F[k]=e.target.value;if(/^[b-z][dy]$/.test(k))netYaz();if(k==='ht'||k==='ha')hesapla()}else if(e.target.id==='notum'){const v=Number(e.target.value.replace(',','.'));if(e.target.value===''||v>=50&&v<=100){koy('ayar','not',v||0);hesapla()}}});
// Neti kaydedilmiş deneme: sorusu yoksa sebep adımından, varsa reçeteden açılır.
function analizAc(k){A={k,adim:k?(sorular(k).length?4:3):1,tek:false};F={d:bugun,tur:gunDeneme().endsWith(':ayt')?'ayt':'tyt'};if(k)formDoldur(k);titre(10);ciz();basa()}
// Eski kayıtta yalnız net var: 8,75 net 9 doğru 1 yanlış olarak açılır.
const dy=(n,a)=>{if(n[a+'d']!=null)return [n[a+'d'],n[a+'y']||0];const x=+n[a]||0,d=Math.max(0,Math.ceil(x));return [d,Math.round((d-x)*4)]};
function formDoldur(k){const n=D.net[k];if(!n)return;F={tur:aytMi(k)?'ayt':'tyt',d:k.slice(0,10),ad:n.ad||''};for(const [a] of testler(k))[F[a+'d'],F[a+'y']]=dy(n,a)}
const netOku=()=>{const o={};for(const [a,ad_,m] of TESTLER[F.tur||'tyt']){const [x,y]=['d','y'].map(q=>{const h=String(F[a+q]??'').trim();return h===''?0:/^\d+$/.test(h)?+h:NaN});if(!(x+y<=m))return {hata:`${ad_}: doğru ve yanlış toplamı en fazla ${m} olabilir.`,odak:a+'d'};Object.assign(o,{[a]:x-y/4,[a+'d']:x,[a+'y']:y})}return {o}};
function netYaz(){for(const [a,,m] of TESTLER[F.tur||'tyt']){const e=$('#o-'+a),x=+F[a+'d']||0,y=+F[a+'y']||0;if(e)e.textContent=x+y<=m?of(x-y/4):'?'}}
function soruEkle(r){
  if(!D.net[A.k]){A={k:null,adim:0,tek:false};ciz();basa();bildir('Bu deneme başka yerde silinmiş.');return}
  const no=+F.qno,q=testler(A.k).find(x=>x[0]===F.qt)||testler(A.k)[0],hata=(t,i)=>{$('#nethata').textContent=t;$(i).focus()};
  if(!Number.isInteger(no)||no<1||no>q[2])return hata(`Soru numarası 1 ile ${q[2]} arasında olmalı.`,'#f-qno');if(!F.qu)return hata('Konuyu seç.','#f-qu');
  const id=`${A.k}:${q[0]}${no}`,v=D.analiz[id]||{};koy('analiz',id,{dn:A.k,t:q[0],u:F.qu,r,y:F.qy??1,no,kutu:v.kutu||0,son:v.son||'',yaz:v.yaz||bugun,...(v.coz&&{coz:v.coz})});F.qno='';F.qu='';titre(30);const y=scrollY;ciz();scrollTo(0,y);$('#f-qno').focus({preventScroll:true});bildir(`${q[1]} ${no} ${v.dn?'düzeltildi':'yazıldı'}.`);
}
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='defterform')return defterYaz();if(e.target.id!=='netform')return;
  const {o,hata,odak}=netOku(),h=t=>{$('#nethata').textContent=t};if(hata){h(hata);$('#f-'+odak).focus();return}
  const gun=F.d||bugun;if(gun>bugun){h('Geçerli bir tarih seç.');return}if(!Object.values(o).some(Boolean)){h('En az bir testin sayısını yaz.');return}
  const k=gun+(F.tur==='ayt'?':ayt':''),eski=A.k;if(eski&&!D.net[eski]){A.k=null;h('Bu deneme başka yerde silinmiş. Yeniden kaydetmek için bir daha bas.');return}
  if(eski&&aytMi(k)!==aytMi(eski)&&sorular(eski).length){h('Bu denemede yazılmış sorular var, türü değişmez. Yanlış türse denemeyi silip yeniden gir.');return}
  if(k!==eski&&D.net[k]){h('Bu günün denemesi zaten var. Listeden açıp düzelt.');return}
  const onceki=eski&&D.net[eski];
  // Tarih ya da tür düzeltilince yazılmış sorular yeni anahtara taşınır.
  if(eski&&k!==eski){for(const [id,x] of sorular(eski)){koy('analiz',id,0);koy('analiz',`${k}:${x.t}${x.no}`,{...x,dn:k})}koy('net',eski,0)}
  koy('net',k,{...o,ad:String(F.ad||'').trim(),yaz:onceki?.yaz||bugun,...(onceki&&{eski:onceki.eski?.g===bugun?onceki.eski:{g:bugun,t:onceki.t}})});titre(30);const tek=A.tek;A=tek?{k:null,adim:0,tek:false}:{k,adim:3,tek:false};document.activeElement.blur();ciz();basa();bildir('Deneme kaydedildi.')});

/* Sayaç: her şey zaman damgasından hesaplanır, telefon kilitlenince ya da sayfa kapanınca süre kaybolmaz.
   O: {v, tur:'calis', gun, id, mod:'v'|'q', kal: bloktan kalan ms, t: akan parçanın başı (duraklatınca 0), sq: bu sorudaki ms, faz:'coz'|'bak'} ya da {v, tur:'mola', gun, t, plan, id: son iş}.
   Kayıt: olcum['z:gün:iş'] = [video ms, soru ms], olcum['m:gün'] = [[planlanan, gerçek dk], ...]. */
let O=null,oz,kilit=null;const SORU_MS=3e5, MOLA_UST=90;
const oOku=()=>{try{O=JSON.parse(localStorage.getItem(KEY+'odak')||'null')}catch{O=null}if(O&&!O.v)O=null};
const oKay=()=>{try{O?localStorage.setItem(KEY+'odak',JSON.stringify(O)):localStorage.removeItem(KEY+'odak')}catch{}};
const siraIs=()=>{for(const b of P[0].b)for(const i of b.isler)if(!tamam(i))return {i,b}};
const isAd=id=>IS[id]?BIRIM[IS[id].u].n:id.startsWith('r:')?RUTIN[id.split(':')[2]]?.[0]||'Çalışma':BIRIM[id.split(':')[0]]?.n||DERS[id.split(':')[0]]||'Çalışma';
const isDers=id=>IS[id]?.s||BIRIM[id.split(':')[0]]?.s||id.split(':')[0], sinavMi=id=>/:(ayt)?deneme/.test(id);
const uyanik=async v=>{try{if(v&&!kilit){kilit=await navigator.wakeLock.request('screen');kilit.onrelease=()=>kilit=null}else if(!v)await kilit?.release()}catch{}};
const molaYaz=(gun,plan,ms)=>{oku();koy('olcum','m:'+gun,[...(D.olcum['m:'+gun]||[]),[plan,Math.min(MOLA_UST,Math.round(ms/6e4))]])};
// Mola uzunluğu günün planındaki sıradan gelir.
const molaya=t=>{const n=(D.olcum['m:'+O.gun]||[]).filter(x=>x[0]).length;O={v:2,tur:'mola',gun:O.gun,t,plan:bloklar(P[0])[n]?.mola||10,id:O.id,mod:O.mod}};
// Akan süreyi yazar. Önce ortak kaydı okur: ikinci sekme aynı süreyi bir daha yazamaz. Blok dolduysa mola tam dolduğu anda başlar.
function akit(){
  oOku();if(!O||O.tur!=='calis'||!O.t)return;
  const ms=Math.max(0,Math.min(Date.now()-O.t,O.kal)),k=`z:${O.gun}:${O.id}`;
  if(ms){oku();const z=D.olcum[k]||[0,0];koy('olcum',k,O.mod==='v'?[z[0]+ms,z[1]]:[z[0],z[1]+ms]);if(O.mod==='q')O.sq+=ms;O.kal-=ms;O.t+=ms}
  if(O.kal<=0)molaya(O.t);oKay();
}
const sureVer=i=>sinavMi(i.id)?i.dk*6e4:Math.max(5,Math.min(50,P[0].b.flatMap(b=>b.isler).filter(x=>!tamam(x)&&!sinavMi(x.id)).reduce((t,x)=>t+Math.max(1,x.dk-gecen(x.id)),0)))*6e4;
function calis({i},kal){akit();const ayniIs=O?.tur==='mola'&&O.id===i.id&&O.mod;if(O?.tur==='mola')molaYaz(O.gun,O.plan,Date.now()-O.t);O={v:2,tur:'calis',gun:bugun,id:i.id,kal:kal||sureVer(i),t:Date.now(),mod:ayniIs||(i.t==='video'?'v':'q'),sq:0,faz:'coz'};oKay();titre(30);ciz();odakCiz()}
// Sayfa yeniden açılınca: dolan blok yazılır, unutulan mola en çok 90 dakika sayılıp kapanır.
function odakBak(){
  akit();if(O?.tur==='mola'&&(O.gun!==bugun||Date.now()-O.t>MOLA_UST*6e4)){if(O.gun===bugun&&siraIs())molaYaz(O.gun,O.plan,Date.now()-O.t);O=null;oKay()}
  ciz();odakCiz();
}
const kron=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return `${String(s/60|0).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`};
const flas=()=>{titre([300,150,300]);const e=O?.kucuk?$('#akan'):$('#odak');e.classList.remove('yan');void e.offsetWidth;e.classList.add('yan')};
function odakCiz(){
  clearInterval(oz);const k=$('#odak'),a=$('#akan'),acik=!!O&&!O.kucuk;k.hidden=!acik;a.hidden=!O||acik;$('#nav').inert=ekran.inert=acik||!$('#basarim').hidden;
  if(!O){uyanik(false);return}
  const mola=O.tur==='mola',i=P[0].b.flatMap(b=>b.isler).find(x=>x.id===O.id),ds=isDers(O.id),soru=!mola&&O.mod==='q'&&DEFTER_DERS.includes(ds),akan=()=>O.t?Math.min(Date.now()-O.t,mola?1/0:O.kal):0,sq=()=>O.sq+(O.mod==='q'?akan():0),kalan=()=>mola?O.plan*6e4-(Date.now()-O.t):O.kal-akan();
  uyanik(soru&&!!O.t);const dol=soru&&sq()>=SORU_MS,sonra=mola&&siraIs(),bitti=i&&tamam(i),d=(o,y,c='a')=>`<button class="b ${c}" data-o="${o}">${y}</button>`;let gecti=mola&&kalan()<=0;
  if(mola)k.innerHTML=`<div><h2>${gecti?'Mola bitti':'Mola'}</h2><p>Telefon masada kalsın. Kalk, yürü, su iç.</p>${sonra?`<p>Sıradaki: <b>${es(isAd(sonra.i.id))}</b></p>`:'<p>Bugünün listesi bitti.</p>'}</div><canvas id="ates" width="180" height="104" aria-hidden="true"></canvas><div class="saat" role="timer"></div><div class="sira">${sonra?d('don','Derse dön',''):''}${i&&!bitti?d('bitti',`Son iş bitti, tikle`):''}${d('gunson','Bugünlük bitti')}</div>`;
  else k.innerHTML=`<div><h2>${es(isAd(O.id))}</h2><p>${DERS[ds]||''}${i?.t==='video'&&i.ad?`, ${es(i.ad)}`:''}</p>${i?.ad==='defter'?`<ol class="odakliste">${[...cozler().filter(([,x])=>x.coz!==bugun).map(([,x])=>`${es(denemeAd(x.dn))}, ${testler(x.dn).find(t=>t[0]===x.t)?.[1]} ${x.no}`),...defterler().filter(([,x])=>x.eski?.g!==bugun).map(([,x])=>`${es(defterYer(x))}, soru ${es(x.no)}`)].map(x=>`<li>${x}</li>`).join('')}</ol>`:''}</div>
  <div class="saat" role="timer"></div>${IS[O.id]?`<div class="seg">${[['v','Video'],['q','Soru']].map(([m,y])=>`<button class="b ${O.mod===m?'on':'a'}" aria-pressed="${O.mod===m}" data-o="mod${m}">${y}</button>`).join('')}</div>`:''}
  ${soru?`<div class="soruk ${dol?'dol':''}"><p>${O.faz==='bak'?dol?'Çözüme yeterince baktın':'Çözüme bakıyorsun':dol?'5 dakika oldu':'Bu soruda'} <b id="sq"></b></p>${O.faz==='bak'?d('yeniden','Çözümü kapat, yeniden dene',dol?'':'a')+(dol?d('yaz','Deftere bırak'):''):dol?d('yaz','Deftere yaz ve geç','')+d('bak','Çözüme bak, 5 dk')+d('devam','İlerliyorum, devam'):d('devam','Sonraki soru')}</div>`:'<canvas id="ates" width="180" height="104" aria-hidden="true"></canvas>'}
  ${O.mod==='v'&&i?.vid?`<a class="link" href="https://www.youtube.com/watch?v=${encodeURIComponent(i.vid)}${i.bas?`&t=${i.bas*60}s`:''}" target="_blank" rel="noopener">Videoyu aç</a>`:''}
  <div class="sira">${d('bitti',i?.yarim?'Bugünkü pay bitti':'Bitti, tikle',dol?'a':'')}${d('dur',O.t?'Duraklat':'Devam et')}${d('kucult','Küçült')}${d('kapat','Sayacı kapat')}</div>`;
  const yaz=()=>{
    if(!O)return;const ms=kalan();if(!mola&&ms<=0){akit();ciz();odakCiz();flas();return}
    if(mola&&!gecti&&ms<=0||soru&&!dol&&sq()>=SORU_MS){odakCiz();flas();return}
    const s=mola&&ms<0?'+'+kron(-ms):kron(ms);a.textContent=`${mola?ms<0?'Mola uzadı':'Mola':isAd(O.id)} ${s} · Aç`;if(O.kucuk)return;
    const e=k.querySelector('.saat');e.textContent=s;e.classList.toggle('gec',ms<0);const q=$('#sq');if(q)q.textContent=kron(sq());
    const c=k.querySelector('canvas');if(c)sahneCiz(c.getContext('2d'),az.matches?0:Date.now()/250|0,{icerde:1,kitap:kitap(),saat:new Date().getHours()})};
  clearInterval(oz);oz=setInterval(yaz,500);yaz();
}
function odakTus(t){
  akit();if(!O){odakCiz();ciz();return}const mola=O.tur==='mola';
  if(t==='ac')delete O.kucuk;
  else if(t==='kucult')O.kucuk=1;
  else if(t==='don'){const x=siraIs();if(x)return calis(x);O=null}
  else if(t==='gunson')O=null;
  else if(t==='bitti'){
    const i=P[0].b.flatMap(b=>b.isler).find(x=>x.id===O.id),once=O;if(i&&!tamam(i)){if(i.yarim){koy('olcum',`p:${bugun}:${i.id}`,i.dk);titre(30);ciz()}else tikle(i.id)}
    O=once;if(i&&!tamam(i)){O.kucuk=1;oKay();ciz();odakCiz();return}const x=siraIs();if(!x){O=null;bildir('Bugünün listesi bitti.')}else if(!mola){if(sinavMi(O.id))molaya(Date.now());else O={...O,gun:bugun,id:x.i.id,mod:x.i.t==='video'?'v':'q',sq:0,faz:'coz',...(sinavMi(x.i.id)&&{kal:sureVer(x.i)})}}
  }
  else if(t==='kapat'&&!mola)O=null;
  // Blok bu dokunuştan hemen önce dolduysa geri kalan tuşların işi kalmadı, mola ekranı açılır.
  else if(!mola){
    if(t==='dur'){if(O.t){O.t=0;O.dur=Date.now()}else{const ms=Date.now()-O.dur;if(ms>=6e4)molaYaz(O.gun,0,ms);delete O.dur;O.t=Date.now()}}
    else if(t==='modv'||t==='modq'){O.mod=t.slice(3);O.sq=0;O.faz='coz'}
    else if(t==='devam'||t==='yeniden'){O.sq=0;O.faz='coz'}
    else if(t==='bak'){O.sq=0;O.faz='bak'}
    else if(t==='yaz'){const u=IS[O.id]?.u||BIRIM[O.id.split(':')[0]]?.id||isDers(O.id);O.kucuk=1;oKay();odakCiz();defterAc(u);return}
  }
  titre(15);oKay();ciz();odakCiz();
}

/* Sahne */
const kitap=()=>P[0]?.b.filter(b=>b.isler.every(tamam)).length||0;
const c=$('#sahne').getContext('2d');let kare=0;
function sahne(){
  if(document.hidden)return;kare++;portre();kapim();yolla(1);
  const g=P[0],t=g.b.flatMap(b=>b.isler),v=bittiMi(yolId('kutup')),hedef=v?1:bittiMi(yolId('kapi'))?.5:0;
  if(az.matches)konum=hedef;else konum+=Math.sign(hedef-konum)*Math.min(.05,Math.abs(hedef-konum));
  sahneCiz(c,az.matches?0:kare,{x:konum,yuru:Math.abs(hedef-konum)>.001,icerde:v&&konum>.99,kitap:kitap(),hepsi:t.length&&t.every(tamam),saat:new Date().getHours()});
}
const portre=()=>{const p=$('#portre');if(!p)return;const x=p.getContext('2d'),f=az.matches?0:kare;x.fillStyle='#7ccbee';x.fillRect(0,0,28,32);x.fillStyle='#62b34f';x.fillRect(0,24,28,8);x.fillStyle='#4b8f4a';x.fillRect(0,24,28,1);kisi(x,6,11-(f%8<4?0:1),0,0);kedi(x,18,19,f)};
const gunKontrol=()=>{const y=bugunKi();if(y!==bugun){bugun=y;acikHafta=null;gec();ciz();bildir('Yeni gün başladı.');return true}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){gunKontrol();odakBak()}});addEventListener('storage',e=>{if(e.key===KEY+'odak'){oOku();odakCiz();return}if(e.key===KEY){oku();if(!/INPUT|SELECT/.test(document.activeElement?.tagName))ciz()}});setInterval(()=>{gunKontrol();cikisYaz()},30000);
gec();ciz();durumYaz('Bu cihazda kayıtlı');konum=bittiMi(yolId('kutup'))?1:bittiMi(yolId('kapi'))?.5:0;sahne();setInterval(sahne,150);odakBak();
}
