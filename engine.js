// Programı üreten saf motor. Tarihler 'YYYY-AA-GG' yazısıdır; ekran ve kayıt burada yok.
const TYT_GUN='2027-06-19', AYT_GUN='2027-06-20';
/* AYT dersleri bu günlerde açılır. Matematik ayrıca üslü, köklü ve çarpanların bitmesini bekler, en geç AYT_SON günü yine açılır; öbür dersler onu beklemez. */
const AYT_BAS={abiy:'2027-01-06',akim:'2027-01-12',amat:'2027-01-18',afiz:'2027-01-18'}, AYT_TEMEL=['m-uslu','m-koklu','m-carp'], AYT_SON='2027-02-01';
// Matematik iki listenin sırasıyla gider: AYT listesi parabolle başlar, TYT listesinin fonksiyonu ondan önce biter.
const FONK_ONCE=['a-parabol','m-fonk'];
// Geometri tek kuyruk; bu konuların süresi AYT'den sayılır.
const AYT_GEO=['g-analit','g-cember','g-cemana','g-donus','g-merkez'], aytIs=i=>i.s in AYT_BAS||AYT_GEO.includes(i.u);
const MAT=['mat','prob','geo','amat'], FEN=['fiz','kim','biy','tur','afiz','akim','abiy'], DERSLER=[...MAT,...FEN];
/* Dönemlerin blok payı (50 dk). Bir dersin sırası, bu dönemde yapılan / ayrılan oranı en düşükse gelir. Dönem pazartesi başlar ve sayım sıfırlanır: kaçan hafta sonraki döneme borç yazılmaz. */
const PAY=[['2026-12-31',{mat:22,prob:9,geo:6,fiz:5,kim:7,biy:4,akim:3,abiy:4}],
 ['2027-01-18',{mat:13,prob:7,geo:6,fiz:4,kim:5,biy:4,amat:11,afiz:4,akim:4,abiy:4}],
 ['2027-02-01',{mat:25,prob:9,geo:15,fiz:6,kim:6,biy:5,tur:4,amat:33,afiz:16,akim:12,abiy:11}],
 ['2027-03-01',{mat:14,prob:2,geo:16,fiz:5,kim:4,biy:4,tur:4,amat:41,afiz:19,akim:18,abiy:12}],
 ['2027-03-29',{mat:3,prob:2,geo:46,fiz:6,kim:3,biy:5,tur:4,amat:90,afiz:41,akim:28,abiy:15}],
 ['2027-05-24',{mat:1,prob:1,geo:14,fiz:2,kim:1,biy:2,tur:1,amat:27,afiz:13,akim:13,abiy:10}]], payi=d=>PAY.findLast(x=>d>=x[0])||PAY[0];
// Plan bir kuruluşta on binlerce tarih hesabı yapar; gün numaraları bir kez hesaplanıp saklanır.
const GUN_NO=new Map(), GUN_AD=new Map(), gunNo=d=>{let n=GUN_NO.get(d);if(n===undefined)GUN_NO.set(d,n=Math.floor(Date.parse(d+'T12:00:00Z')/864e5));return n};
const gunEkle=(d,n)=>{const k=gunNo(d)+n;let s=GUN_AD.get(k);if(!s)GUN_AD.set(k,s=new Date(k*864e5).toISOString().slice(0,10));return s};
const haftaGunu=d=>(gunNo(d)+4)%7;
const gunFarki=(a,b)=>gunNo(b)-gunNo(a);
/* Yeni düzen: gün 5 saatle başlar, 50 dakikalık bloklar. Cihaz yeni sürümü ilk açtığı günü ayar.yeni'ye yazar; ondan önceki günlerin hedefi ve puanı eski kuralla kalır. */
const YENI='2026-12-31', GUN_DK=300, KISA_DK=75, BLOK=50, yeniMi=(d,a={})=>d>=(a.yeni||YENI);
const RAMPA=[['2027-01-25',420],['2027-01-11',360],['',300]];
/* Süre takvimle değil tutturulan haftayla artar: hedefin %80'ini (Zümrüt) bulan her iki hafta ders gününe bir blok ekler, tutmayan hafta yalnız bekletir. En çok 6 saat 40 dakika (Codex ile ortak karar); üstü yalnız ek görev.
   ayar['dk:pazartesi'] = [o haftanın dakikası, birikmiş iyi hafta]; yazılmamış gelecek haftalar tutturulacak sayılır. */
const DK_TAVAN=400, IYI_HAFTA=2;
const ilkPzt=a=>gunEkle(a.yeni||YENI,(8-haftaGunu(a.yeni||YENI))%7);
function seviye(d,a={}){
  const ilk=ilkPzt(a);if(d<ilk)return [GUN_DK,0];
  const k=Object.keys(a).filter(x=>x.startsWith('dk:')&&x.slice(3)<=d).sort().at(-1),[dk,n]=k?a[k]:[GUN_DK,0],top=n+Math.floor(gunFarki(k?k.slice(3):ilk,d)/7);
  return [Math.min(DK_TAVAN,dk+BLOK*Math.floor(top/IYI_HAFTA)),top%IYI_HAFTA];
}
const gunlukDk=(d,a)=>yeniMi(d,a)?seviye(d,a)[0]:a.dk||RAMPA.find(x=>d>=x[0])[1];
// Geçen haftaların sonucuna göre eksik 'dk:' kayıtları; uygulama her açılışta yazar.
function seviyeYaz(done,ayar,is,bugun){
  const hp=haftaPuanlari(done,ayar,is),o={};
  for(let w=ilkPzt(ayar);w<=haftaBasi(bugun);w=gunEkle(w,7))if(!ayar['dk:'+w]){
    const a={...ayar,...o},g=gunEkle(w,-7);if(w===ilkPzt(ayar)){o['dk:'+w]=[GUN_DK,0];continue}
    const [dk,n]=seviye(g,a),t=n+(rankNo(hp[g]||0,haftaHedefi(g,a))>=4?1:0);
    o['dk:'+w]=t<IYI_HAFTA?[dk,t]:[Math.min(DK_TAVAN,dk+BLOK),0];
  }
  return o;
}
const VARSAYILAN={dk:0,deneme:[1],tatil:0,acik:['2026-12-26']};

/* Konuyu günlere bölünebilen işlere ayırır; her video grubunun arkasına soru girer. Ön testli konuda ilk soru işi videolardan önce gelir: 7 ve üstü doğru videoları düşürür. Hiç görülmemiş AYT konusunda (ayt:1) ön test yok. ham: videonun gerçek uzunluğu ya da sorunun dakikası, dk: sende süreceği tahmin.
   Matematikte ve geometride videoyu durdurup soruyu kendisi de çözüyor: 20 dakikalık ders 35 dakika sürdü. Öbür derslerde 1.5x izlemeye not ve durdurma payı ekli (varsayım).
   Ölçülen hız (hz) tahmini düzeltir. */
const HIZ=1.5, HIZ_GUN='2026-12-24', KAT={mat:1.75,prob:1.75,geo:1.75,amat:1.75}, grup=i=>i.s+(i.t==='video'?'v':'q');
const isDk=(i,hz={})=>Math.max(1,Math.round(i.ham*(i.t==='video'&&KAT[i.s]||1)*(hz[grup(i)]||1)));
const onTest=u=>u.v.length>0&&!u.ayt;
function isler(units,hz){
  const q={};
  for(const u of units){
    const l=q[u.s]??=[], top=u.v.reduce((a,v)=>a+v[1],0), n=Math.max(1,Math.round(u.p/30)), pdk=Math.round(u.p/n/5)*5, ekle=i=>l.push({...i,u:u.id,s:u.s,dk:isDk({...i,s:u.s},hz)});
    let cum=0,k=0;
    const soru=()=>{k++;ekle({id:u.id+':s'+k,t:'soru',ham:k<n?pdk:u.p-pdk*(n-1),no:k,kac:n})};
    if(onTest(u))soru();
    for(const [vid,dk,ad] of u.v){
      const par=dk>60?Math.ceil(dk/50):1;
      for(let i=0;i<par;i++){
        const bas=Math.round(dk*i/par),son=Math.round(dk*(i+1)/par);
        ekle({id:vid+(par>1?'~'+i:''),t:'video',ham:son-bas,vid,bas,son,par,ad});
        cum+=son-bas; while(k<Math.floor(n*cum/top+1e-6)) soru();
      }
    }
    while(k<n) soru();
  }
  return q;
}
/* Ölçüm: olcum['z:gün:iş'] = [video, soru] milisaniye, sayaçtan. olcum['p:gün:iş'] = sayaçsız çalışılan günlük payın dakikası; aynı gün ikisi varsa büyüğü sayılır.
   Kalan süre dünden önceki toplamla bulunur ki bugünün listesi gün içinde değişmesin. */
function harcanan(olcum,d,elle=true){
  const g={},o={};
  for(const k in olcum){const z=k.startsWith('z:');if(olcum[k]&&(z||elle&&k.startsWith('p:'))&&k.slice(2,12)<d){const a=k.slice(2);g[a]=Math.max(g[a]||0,z?((+olcum[k][0]||0)+(+olcum[k][1]||0))/6e4:+olcum[k])}}
  for(const a in g)o[a.slice(11)]=(o[a.slice(11)]||0)+g[a];
  return o;
}
const elleMi=(olcum,id)=>Object.keys(olcum).some(k=>k.startsWith('p:')&&olcum[k]&&k.slice(13)===id);
const kalanIs=(i,h={})=>Math.max(Math.min(5,i.dk),Math.round(i.dk-(h[i.id]||0)));
// Hız katsayıları 'h:tarih' altında, o günden geçerli saklanır; geçmiş puanlar bu yüzden değişmez.
const hizOn=(g,ayar={})=>{const k=Object.keys(ayar).filter(x=>x.startsWith('h:')&&x.slice(2)<=g).sort().at(-1);return k?ayar[k]:{}};
// Ders ve tür başına son 20 bitmiş, ölçülmüş işin ortancası. En az 5 iş ve 120 dakika ister; sayacı yarım kalmış iş (%30 altı) sayılmaz, açık unutulan sayaç ortancayı ve sınırı aşamaz.
function hizHesap(units,olcum,done,d){
  const h=harcanan(olcum,d,false),g={},o={};
  for(const i of Object.values(isler(units)).flat()){const t=done[i.id];if(t&&t<d&&!t.endsWith('t')&&h[i.id]>=i.dk*.3&&!elleMi(olcum,i.id))(g[grup(i)]??=[]).push([t,h[i.id]/i.dk,i.dk])}
  for(const k in g){
    const l=g[k].sort((a,b)=>a[0]<b[0]?1:-1).slice(0,20),top=l.reduce((t,x)=>t+x[2],0);if(l.length<5||top<120)continue;
    let t=0;o[k]=Math.min(1.7,Math.max(.7,Math.round(l.sort((a,b)=>a[1]-b[1]).find(x=>(t+=x[2])>=top/2)[1]*20)/20));
  }
  return o;
}
// Saat başına az soru getiren konular, kendi dersinin en sonunda. Süre yetmezse düşen bunlar olur.
const SONA=['g-daire','g-dort','g-yamuk','g-eskd','g-merkez','k-cevre','k-her','b-ortak','t-tur1','t-tur2','t-yapi','t-cumle','t-boz','af-tekno','ak-kcc','ab-cevre'];

const EK_SORU=30;
/* Soru defteri: kitapta yapılamayan soru. Kayıt analiz alanında, 'd:' ile başlar: {d:1, kit, sf, no, u, k: üst üste yapılan, f: yapılamayan, son}.
   Ertesi gün, sonra 10 gün sonra gelir; ikisinde de yapılan garantidir, çıkar. Üç kez yapılamayan soru değil konu eksiktir, o da çıkar. */
const DEFTER_ARA=[1,10],DEFTER_TAVAN=12,DEFTER_DK=4;
// Bugün cevaplanan sorunun sabahki hali 'eski'de durur: liste gün içinde değişmez, yanlış basılan düğme düzeltilir.
const defterHal=(x,d)=>x.eski?.g===d?x.eski:x;
const defterGun=h=>h.f>2||h.k>=DEFTER_ARA.length?null:gunEkle(h.son,DEFTER_ARA[h.k]);
function defterBekleyen(analiz,d){
  const l=Object.entries(analiz||{}).filter(([,x])=>x&&x.d).map(([id,x])=>{const h=defterHal(x,d);return [id,x,h.k,defterGun(h)]}).filter(x=>x[3]&&x[3]<=d);
  return l.sort((a,b)=>a[2]-b[2]||a[3].localeCompare(b[3])||a[0].localeCompare(b[0],'tr',{numeric:true})).map(x=>[x[0],x[1]]);
}
// Günün listesi: aynı konunun soruları arka arkaya gelmez.
function defterListe(analiz,d,tavan=DEFTER_TAVAN){
  const n={};return defterBekleyen(analiz,d).slice(0,tavan).map(x=>[n[x[1].u]=(n[x[1].u]||0)+1,x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
}
// Denemede kaçan soru, yazıldığı günün (yaz) ertesindeki çalışma gününün ilk işi olarak defterle birlikte yeniden çözülür. Bugün cevaplanan (coz) gün içinde listede kalır. İkisi birlikte 12 soruyu geçmez.
const COZ_TAVAN=8;
const cozListe=(net,analiz,d)=>Object.entries(analiz||{}).filter(([,x])=>x&&!x.d&&net?.[x.dn]&&(x.yaz||x.dn.slice(0,10))<d&&(!x.son||x.coz===d)).sort((a,b)=>a[1].dn.localeCompare(b[1].dn)||a[0].localeCompare(b[0],'tr',{numeric:true})).slice(0,COZ_TAVAN);
const gunDefter=(net,analiz,d)=>defterListe(analiz,d,DEFTER_TAVAN-cozListe(net,analiz,d).length);
function defterCevap(x,yapti,d){
  const {k,f,son}=defterHal(x,d),ilk=!k&&!f?{ilk:yapti?1:0,ig:d}:{};
  return {...x,...ilk,k:yapti?k+1:0,f:yapti?f:f+1,son:d,eski:{g:d,k,f,son}};
}
function gunTuru(d,a){
  if(d===TYT_GUN) return 'tyt'; if(d===AYT_GUN) return 'ayt'; if(d===gunEkle(TYT_GUN,-1)) return 'dinlen';
  if(a.acik.includes(d)) return 'acik';
  const yeni=yeniMi(d,a),g=haftaGunu(d),son=d>=gunEkle(TYT_GUN,-5);
  // Pazar hep boş, pazartesi TYT denemesi. AYT denemeleri aşağıdaki günlerde, son 5 gün hafif.
  if(yeni&&g===0) return 'tatil';
  if(yeni&&g===1) return son?'son':'deneme';
  if(a.acik.some(x=>{const f=gunFarki(d,x);return f>0&&f<=3})) return 'acikhazirlik';
  if(son) return 'son';
  if(yeni) return aytDenemeMi(d,a)?'deneme':'ders';
  if(a.deneme.includes(g)) return 'deneme';
  if(g===a.tatil) return 'tatil';
  return 'ders';
}
const AYT_DENEME=['2027-02-25','2027-03-11','2027-03-25','2027-04-01','2027-04-08','2027-04-15','2027-04-22','2027-04-29','2027-05-06','2027-05-13','2027-05-15','2027-05-20','2027-05-27','2027-05-29','2027-06-03','2027-06-10'];
const aytDenemeMi=(d,a)=>yeniMi(d,a)&&AYT_DENEME.includes(d);
// Çarşamba AYT branş denemesi: bir hafta matematik, bir hafta fen.
const BRANS='2027-02-24', bransDers=d=>d>=BRANS&&haftaGunu(d)===3?(gunFarki(BRANS,d)/7%2?'afiz':'amat'):null;
// Deneme günü başlangıcı sınav saatine yaklaşır; 24 Mayıs'tan sonra her gün 10.15.
const SINAV_SAAT=[['2027-05-01','10:15'],['2027-04-01','11:00'],['2027-03-01','11:30']];
const baslama=(d,tur,bas='12:00')=>{const s=d>='2027-05-24'?'10:15':tur==='deneme'&&SINAV_SAAT.find(x=>d>=x[0])?.[1]||bas;return s<bas?s:bas};
/* Paragraf yalnız Türkçe düşerse: son üç TYT'nin ortancası 32'nin altına inince haftada üç gün gelir, 33'e çıkınca kalkar.
   Net, yazıldığı günün (yaz) ertesinden sayılır; bugün düzeltilen netin sabahki hali 'eski'dedir. Bugünün listesi böylece değişmez. */
function paragrafVar(d,net,bugun){
  if(![2,3,5].includes(haftaGunu(d)))return false;
  const l=Object.entries(net).filter(([k,n])=>n&&!k.endsWith(':ayt')&&k<bugun&&(n.yaz||k)<bugun).sort((x,y)=>x[0]<y[0]?-1:1).map(([,n])=>+(n.eski?.g===bugun?n.eski:n).t||0);
  let v=false;for(let i=3;i<=l.length;i++){const m=l.slice(i-3,i).sort((x,y)=>x-y)[1];v=m<32||v&&m<33}return v;
}
// durum: {done:{isId:tarih}, ayar, ek:{tarih:n}, kisa:{tarih:1}, net, analiz, olcum}. Bugünden önce bitenler düşer, kalan iş bugünden dağıtılır.
// Gün: b görevler, kutu bölümler [{id, s, dk}]. Bölüme sığmayan iş bölünür: dk bugünkü payı, tam işin süresi, yarim bugün bitmeyecek demek.
const ARTIK=8;
function plan(units,durum,bugun,bitis=AYT_GUN){
  const a={...VARSAYILAN,...durum.ayar}, done=durum.done||{}, oc=durum.olcum||{}, q=isler(units,hizOn(bugun,durum.ayar)), harc=harcanan(oc,bugun), gunler=[], basla=a.yeni||YENI, topla=l=>l.reduce((t,i)=>t+i.dk,0);
  for(const s of DERSLER)q[s]??=[];
  // Bu dönemde derse giden dakika: biten işler, yarım işin çalışılan payı, karma sorular.
  let donem=payi(bugun);const yap=Object.fromEntries(DERSLER.map(s=>[s,0])), donemde=g=>g&&g<bugun&&g>=donem[0]&&!g.endsWith('t'), dersi=Object.fromEntries(units.map(u=>[u.id,u.s]));
  for(const s of DERSLER)for(const i of q[s]){const g=done[i.id];yap[s]+=g&&g<bugun?donemde(g)?i.dk:0:Math.min(i.dk,harc[i.id]||0)}
  for(const k in done)if(donemde(done[k])){const [s,n,,dk]=k.split(':');if(s in yap)yap[s]+=+dk||0;else if(n==='z1'&&dersi[s])yap[dersi[s]]+=EK_SORU}
  // Bugün ön testte geçilen videolar hemen düşer, yerine sıradaki iş gelir; başka hiçbir tik bugünün listesini değiştirmez.
  for(const s of DERSLER)q[s]=q[s].filter(i=>!(done[i.id]&&(done[i.id]<bugun||i.t==='video'&&done[i.id]===bugun+'t'&&oc['o:'+i.u]?.[0]===bugun&&oc['o:'+i.u][1]))).map(i=>({...i,kal:kalanIs(i,harc)}));
  // Yarım kalan iş hep sıranın başındadır ki başladığı haftada bitsin.
  const yarimMi=i=>!!i&&i.kal<i.dk;for(const s of DERSLER)q[s]=[...q[s].filter(yarimMi),...q[s].filter(i=>!yarimMi(i))];
  // Bitirip "oturmadı" dediğin konu 30 dakikalık soruyla öne gelir, yarım iş varsa onun arkasına. Notun ertesi gününden başlar ki bugünün listesi değişmesin.
  // Bugün değiştirilen notun sabahki hali 'e:konu' altında [gün, not] olarak durur.
  const sabah=u=>oc['e:'+u.id]?.[0]===bugun?oc['e:'+u.id][1]:oc['g:'+u.id]===bugun?null:oc['k:'+u.id], ekSoru=units.filter(u=>done[u.id+':z1']===bugun||!done[u.id+':z1']&&(sabah(u)===0||oc['k:'+u.id]===0));
  const ekle=l=>{for(const u of l){const x={id:u.id+':z1',u:u.id,s:u.s,t:'soru',dk:EK_SORU,no:1,kac:1,ek:1},k=q[u.s];k.splice(k.filter(yarimMi).length,0,{...x,kal:kalanIs(x,harc)})}}, yarin=u=>done[u.id+':z1']!==bugun&&sabah(u)!==0;
  ekle(ekSoru.filter(u=>!yarin(u)));
  const say={}, IS_SIRA=Object.fromEntries(DERSLER.map(s=>[s,new Map(q[s].map((i,n)=>[i.id,n]))]));let ekNo='';
  // Konusu biten dersin süresi karma soruya gider.
  const yer=(s,hedef,d)=>{
    const k=s+d,no=ekNo||(say[k]=(say[k]||0)+1);
    // Süre gün içinde değişse de tiklenmiş görev aynı kalır.
    const on=`${s}:${d}:${no}:`,eski=d===bugun&&Object.keys(done).find(i=>done[i]&&i.startsWith(on)),dk=eski?+eski.slice(on.length):hedef;
    return {id:on+dk,s,t:'yer',dk};
  };
  // Haftanın kalan ders günleri: yarım iş öbür haftaya kaymasın ki puanı da kaymasın.
  const kalanGun=d=>{let n=0;for(let x=gunEkle(d,1);haftaGunu(x)&&haftaGunu(d);x=gunEkle(x,1))if(gunTuru(x,a)==='ders')n++;return n};
  // Bölümü sırayla doldurur, artan (+) ya da taşan (-) dakikayı döndürür; o dakika sonraki bölüme, günün sonunda tekrara geçer.
  // dene: kuyruğa dokunmadan kaç dakikanın boş kalacağını döndürür.
  const fonkBekle=i=>i?.u===FONK_ONCE[0]&&q.mat.some(x=>!x.ek&&x.u===FONK_ONCE[1]);
  const doldur=(s,kal,d,gunde,dene)=>{
    if(dene)gunde=new Set(gunde);const o=[],l=dene?q[s].slice(0,40).map(i=>({...i})):q[s],koy=(i,zor)=>{const sigar=zor||i.kal<kal+ARTIK,dk=sigar?i.kal:kal;gunde.add(i.id);o.push({...i,dk,tam:i.dk,...(!sigar&&{yarim:1})});i.kal-=dk;kal-=dk;if(!dene)yap[s]+=dk;if(!i.kal)l.splice(l.indexOf(i),1)};
    const sabitIs=!dene&&d===bugun&&oc['s:'+d]?.is||[];for(const id of sabitIs){const i=kal>0&&!gunde.has(id)&&l.find(i=>i.id===id);if(i&&(!ekNo||i.kal<kal+ARTIK))koy(i,1)}
    while(kal>=ARTIK){
      const diger=(MAT.includes(s)?MAT:FEN).filter(x=>x!==s&&yarimMi(q[x][0])).length,n=kalanGun(d),bolunur=i=>{const r=i.kal-kal;return r<=2*BLOK?diger<n:n>1&&!diger};
      // Bölünemiyorsa sıradaki konunun sığan başı (çoğu zaman ön testi) öne alınır; daha uzağa atlanmaz, karma soru gelir.
      const j=l.findIndex(x=>x.u!==l[0].u),i=[l[0],j>0&&l[j].t==='soru'&&l[j]].find((i,k)=>i&&!fonkBekle(i)&&!gunde.has(i.id)&&(i.kal<kal+ARTIK||!k&&bolunur(i)));
      if(i){koy(i);continue}
      if(kal>=20&&!dene){const y=yer(s,kal,d);o.push(y);kal-=y.dk;yap[s]+=y.dk}
      break;
    }
    if(sabitIs.length){const y=IS_SIRA[s];o.sort((a,b)=>(y.get(a.id)??1e4)-(y.get(b.id)??1e4))}
    return dene?kal:[o,kal];
  };
  // O gün tiklenmiş rutin varsa kimliği ve süresi aynen kalır; eski sürümün süresiz kimliği de.
  const tikli=(d,ad)=>d===bugun&&Object.keys(done).find(k=>done[k]&&k.startsWith(`r:${d}:${ad}`)&&/^(45)?(:|$)/.test(k.slice(13+ad.length)));
  const rutin=(d,ad,s,dk)=>{const e=tikli(d,ad),n=(e||'').split(':')[3];return {s,rutin:ad,isler:[{id:e||`r:${d}:${ad}:${dk}`,s,t:'rutin',ad,dk:+n||dk}]}};
  for(let d=bugun;d<=bitis;d=gunEkle(d,1)){
    if(d===gunEkle(bugun,1))ekle(ekSoru.filter(yarin));
    if(d>bugun&&payi(d)!==donem){donem=payi(d);for(const s of DERSLER)yap[s]=0}
    const tur=gunTuru(d,a), b=[], kutu=[], gunde=new Set(), w=donem[1], kisa=durum.kisa?.[d]&&['ders','acikhazirlik'].includes(tur);let art=0;
    // Ön testte video düşünce gün yeniden dolar; derslerin sırası ve listedeki işler 's:gün' kaydıyla sabit kalır ki o gün tiklenen iş listeden çıkmasın.
    const sabit=d===bugun&&oc['s:'+d]?.sira||[], sira=[], sabitle=v=>{v=sabit[sira.length]??v;sira.push(v);return v};
    const acik=s=>yarimMi(q[s][0])||w[s]&&(!(s in AYT_BAS)||d>=AYT_BAS[s]&&(s!=='amat'||(d>=AYT_SON||!q.mat.some(i=>!i.ek&&AYT_TEMEL.includes(i.u)))&&!fonkBekle(q.amat[0])));
    // En geride kalan ders. Dünden yarım işi olan önce, bugünkü yere işi sığmayan sona gelir (yarın yine en geridedir).
    const oran=s=>w[s]?yap[s]/w[s]:1e3, bos=(s,n)=>q[s].length&&doldur(s,n*BLOK,d,gunde,1)>=35, sec=(l,haric=[],n=1)=>sabitle(l.filter(s=>acik(s)&&!haric.includes(s)&&!gunde.has(q[s][0]?.id)).map(s=>[s,yarimMi(q[s][0]),bos(s,n)]).sort((x,y)=>y[1]-x[1]||x[2]-y[2]||oran(x[0])-oran(y[0]))[0]?.[0]), geri=l=>l.reduce((t,s)=>t+yap[s],0)/l.reduce((t,s)=>t+(w[s]||0),0);
    const bolum=(id,dk,l,o)=>{for(const x of l)x.k=id;b.push(...l);if(l.length)kutu.push({id,s:l.find(x=>!x.rutin)?.s||l[0].s,dk,...o})};
    const ders=(s,n,ek)=>{
      const [l,kal]=doldur(s,n*BLOK+(ek?0:art),d,gunde),g=[];if(!ek)art=kal;
      for(const i of l){const x=g.at(-1);if(x&&x.u&&x.u===i.u)x.isler.push(i);else g.push({s:i.s,u:i.u,isler:[i],...(ek&&{ek:1})})}
      // Ek görev tam 50 dakikadır; işe sığmayan kısmı yanlış defterine gider.
      if(ek&&kal>0){const x=rutin(d,ek,'tek',Math.max(5,kal));x.rutin=x.isler[0].ad='yanlis';g.push({...x,ek:1})}
      bolum(ek||s,n*BLOK,g);
    };
    const M=tur==='acikhazirlik'?GUN_DK:gunlukDk(d,a), dolu=()=>b.reduce((t,x)=>t+topla(x.isler),0);
    // Yalnız bugünün bilinenleri: dünden kalan sorular. Deneme günü defter açılmaz.
    const defter=()=>{const n=d!==bugun||kisa?0:tikli(d,'defter')||(cozListe(durum.net,durum.analiz,d).length+gunDefter(durum.net,durum.analiz,d).length)*DEFTER_DK;return n?[rutin(d,'defter','tek',n)]:[]};
    // Günün son bloğu: soru defteri, gerekiyorsa paragraf, kalan dakika tekrar.
    const tekrar=()=>{
      const l=tur==='deneme'?[]:defter(),kal=()=>M-dolu()-l.reduce((t,x)=>t+topla(x.isler),0);
      if(kal()>=35&&(tikli(d,'paragraf')||paragrafVar(d,durum.net||{},bugun)))l.push(rutin(d,'paragraf','tur',25));
      if(kal()<5&&l[0]?.rutin==='defter')l[0]=rutin(d,'defter','tek',l[0].isler[0].dk+kal());
      if(kal()>=5||tikli(d,'tekrar'))l.push(rutin(d,'tekrar','tek',kal()));
      bolum('tek',BLOK,l);
    };
    if(kisa){ders(sec(MAT),1);bolum('tek',KISA_DK-BLOK,[rutin(d,'tekrar','tek',Math.max(5,KISA_DK-dolu()))])}
    else if(tur==='acikhazirlik'){bolum('acik',200,[rutin(d,'acik','acik',200)]);ders(sec(MAT),1);tekrar()}
    else if(tur==='deneme'){
      const ayt=aytDenemeMi(d,a),[x,y]=ayt?[180,70]:[165,85],n=(M-GUN_DK)/BLOK;
      bolum('den',x,[rutin(d,ayt?'aytdeneme':'deneme','den',x)],{sinav:1});bolum('analiz',y,[rutin(d,'analiz','den',y)]);
      // Pazartesinin fazla blokları AYT matematiğin, AYT günününki en geride kalan AYT dersinin.
      if(n>0)ders(ayt?sec(Object.keys(AYT_BAS)):acik('amat')?'amat':sec(MAT),n);
      tekrar();
    }
    else if(tur==='son'){const l=defter(),kal=120-l.reduce((t,x)=>t+topla(x.isler),0);bolum('yanlis',120,[...l,rutin(d,'yanlis','tek',kal)]);bolum('tur',25,[rutin(d,'paragraf','tur',25)])}
    else if(tur==='ders'){
      // En çok dört ders; matematik, problem, geometri art arda en çok iki blok.
      const br=bransDers(d),r=M/BLOK-1-!!br-4,m=sec(MAT,[],2);ders(m,2);const f=sec(FEN,[],2);ders(f,2);
      const k=br?br==='amat'?0:r:sabitle(geri(MAT)<=geri(FEN)?Math.min(2,r):Math.floor(r/2));
      if(k)ders(sec(MAT,[m],k),k);if(r-k)ders(sec(FEN,[f],r-k),r-k);
      if(br)bolum('brans',BLOK,[rutin(d,'brans',br,BLOK)]);
      tekrar();
    }
    const top=dolu();
    if(!kisa&&['ders','deneme','acikhazirlik'].includes(tur))for(let i=0;i<(durum.ek?.[d]||0);i++){ekNo='e'+i;ders(sec(DERSLER),1,'ek'+i);ekNo=''}
    for(const x of b)x.dk=topla(x.isler);
    gunler.push({d,tur,b,kutu,sira,dk:topla(b),ana:top});
  }
  return gunler;
}
// Günün blokları: sınav bölünmez, öbür bölümler 50 dakikalık parçalara ayrılır. mola: bloktan sonraki dakika; ilk 200 dakikadan sonra yemek molası, 7 blok ve üstünde 40, altında 20.
function bloklar(g){
  const o=g.kutu.flatMap(x=>x.sinav?[{k:x.id,s:x.s,dk:x.dk,sinav:1}]:Array.from({length:Math.ceil(x.dk/BLOK)},(_,i)=>({k:x.id,s:x.s,dk:Math.min(BLOK,x.dk-i*BLOK)}))),top=o.reduce((t,b)=>t+b.dk,0);
  let c=0;o.forEach((b,i)=>{const once=c;c+=b.dk;b.mola=i===o.length-1?0:once<200&&c>=200?top>GUN_DK?40:20:10});return o;
}
// Biten konu 3, 10, 30 gün sonra tekrar kuyruğuna girer; oturmadıysa 1, 4, 10, 30, sağlamsa yalnız 10, 30.
// Bir tekrar 20 dakikada 3, 45 dakikada 6 konu alır (yaklaşık 7,5 dakikada bir); sığmayan sonraki güne kalır.
const ARALAR=[[1,4,10,30],[3,10,30],[10,30]], TEKRAR_SAY={tekrar:3,tekrar45:6}, tekrarSay=dk=>Math.max(2,Math.round(dk/7.5));
function tekrarlar(units,done,d,olcum={},n=3){
  const q=isler(units),kuyruk=[];
  for(const u of units){const l=q[u.s].filter(i=>i.u===u.id);if(!l.every(i=>done[i.id]))continue;
    const son=l.map(i=>done[i.id].slice(0,10)).sort().at(-1);for(const x of ARALAR[olcum['k:'+u.id]??1])kuyruk.push([gunEkle(son,x),u])}
  kuyruk.sort((a,b)=>a[0].localeCompare(b[0]));
  // Aynı konunun birikmiş tekrarları tek seferde kapanır.
  const cek=(g,k,yapilan)=>{const o=yapilan?units.filter(u=>yapilan.split(' ').includes(u.id)):[];if(!yapilan)for(const [f,u] of kuyruk)if(f<=g&&!o.includes(u)&&o.length<k)o.push(u);for(let i=kuyruk.length;i--;)if(kuyruk[i][0]<=g&&o.includes(kuyruk[i][1]))kuyruk.splice(i,1);return o};
  for(const k of Object.keys(done).filter(k=>/^r:[^:]+:tekrar(45)?(:\d+)?$/.test(k)&&done[k]&&k.slice(2,12)<d).sort()){const [,g,ad,dk]=k.split(':');cek(g,dk?tekrarSay(+dk):TEKRAR_SAY[ad],olcum['t:'+k])}
  return cek(d,n);
}
// Programdaki dakikalar: TYT, AYT, ikisinin içindeki yeni konu işi.
function ozet(gunler){
  const o={tyt:0,ayt:0,yeni:0};for(const g of gunler)for(const b of g.b)for(const i of b.isler)if(i.t!=='rutin'){o[aytIs(i)?'ayt':'tyt']+=i.dk;if(i.t!=='yer')o.yeni+=i.dk}return o;
}
/* Puan: 1 dakika iş 1 puan, kapı ve kütüphane tikleri 10'ar. Hafta pazartesi başlar.
   Hepsi tiklerden hesaplanır, ayrıca saklanmaz; rank haftanın hedefine göre yüzdedir ki süre artınca adil kalsın. */
// [ad, haftalık hedefin oranı, hedefin üstüne gereken dakika]. Elmas haftanın tamamı; son ikisi hedefin 5 ve 8 saat üstü.
const RANK=[['Demir Örs',0,0],['Bakır Bobin',.25,0],['Gümüş Kılıç',.45,0],['Altın Taç',.65,0],['Zümrüt Kalkan',.8,0],['Yakut Yürek',.9,0],['Elmas Çekirdek',1,0],['Şimşek',1,300],['Süpernova',1,480]];
const BASLANGIC='2026-12-21', RUTIN_DK={paragraf:25,tekrar:20,tekrar45:45,deneme:165,aytdeneme:180,analiz:75,yanlis:120};
const haftaBasi=d=>gunEkle(d,-((haftaGunu(d)+6)%7));
// Ayar değişince geçmiş haftalar bozulmasın diye her değişiklik 'g:tarih' altında o günden geçerli saklanır.
function gununAyari(d,ayar={}){
  const k=Object.keys(ayar).filter(x=>x.startsWith('g:')&&x.slice(2)<=d).sort().at(-1);
  return {...VARSAYILAN,...(ayar.acik&&{acik:ayar.acik}),...(k&&ayar[k]),...(ayar.yeni&&{yeni:ayar.yeni})};
}
function gunHedefi(d,ayar){
  if(d<BASLANGIC) return 0;
  const a=gununAyari(d,ayar),t=gunTuru(d,a),M=gunlukDk(d,a);
  if(yeniMi(d,a)){const h={ders:gunlukDk(d,ayar),deneme:gunlukDk(d,ayar),acikhazirlik:GUN_DK,son:145}[t];return h?h+20:0}
  const h={ders:M,deneme:Math.max(240,M),acikhazirlik:Math.max(145,M)}[t];
  return h?h+20:0;
}
const haftaHedefi=(pz,ayar)=>[0,1,2,3,4,5,6].reduce((t,i)=>t+gunHedefi(gunEkle(pz,i),ayar),0);
// is: {iş kimliği: iş}. İş, tikin atıldığı günün süresiyle puan verir; hız ölçümü sonradan değişince geçmiş hafta oynamaz.
function isPuani(id,g,ayar,is){
  const i=is[id];if(i)return yeniMi(g,ayar)?isDk(i,hizOn(g,ayar)):i.t==='video'&&g>=HIZ_GUN?Math.max(1,Math.round(i.ham/HIZ)):i.ham;
  const [t,d,ad,dk]=id.split(':');
  if(t==='y') return 10;
  if(d==='z1') return EK_SORU;
  if(t==='r') return +dk||(ad==='acik'?Math.max(60,gunlukDk(d,gununAyari(d,ayar))-85):RUTIN_DK[ad]||40);
  return DERSLER.includes(t)||t==='sos'?+dk||75:0;
}
// "Bitirdim" ile topluca geçilen konular (sonu t) puan vermez.
function haftaPuanlari(done,ayar,is){
  const o={};for(const id in done){const g=done[id];if(g&&!g.endsWith('t')){const p=haftaBasi(g);o[p]=(o[p]||0)+isPuani(id,g,ayar,is)}}return o;
}
// Günlük bloklar tam bölünmediği için dolu bir liste hedefin en çok 10 puan altında kalabiliyor; Elmas'ta 15 puan tolerans var.
const rankEsik=(i,hedef)=>{const [,oran,ek]=RANK[i];return Math.max(0,Math.ceil(hedef*oran-1e-6)+(oran===1&&!ek?-15:ek))};
const rankNo=(puan,hedef)=>hedef?RANK.filter((x,i)=>puan>=rankEsik(i,hedef)).length-1:0;
// Haftanın yüzde kaçı yapılırsa TYT'ye ve AYT'ye kaç dakika düşer. %80'in altında süre artmaz, bugünkü blok sayısında kalır.
// ek: haftalık hedefin üstüne çıkan dakika, haftanın 6 çalışma gününe bölünür.
function tempo(gunler,oran,ek=0,ayar={}){
  const o={tyt:0,ayt:0},simdi=gunler.length?gunlukDk(gunler[0].d,ayar):GUN_DK;
  for(const g of gunler){const z=ozet([g]),t=z.tyt+z.ayt;if(!t)continue;const k=oran*(oran<.8?Math.min(1,simdi/gunlukDk(g.d,ayar)):1)+ek/6/t;o.tyt+=z.tyt*k;o.ayt+=z.ayt*k}
  return o;
}
/* Hedef: ilk 30 bin; Marmara EE'nin (İngilizce) son gireni 2025'te 30.158., 2026'da 31.740. sıradaydı.
   Puan: YÖK Atlas'taki son girenlerin test netlerinden çıkarılan katsayılar. Net toplamı tipik dağılımla testlere bölünür. Sıra: [puan, sıra] noktaları arasında üstel ara değer. */
const HEDEF_SIRA=30000, PUAN={
 2025:{c:132.35405,t:[1.26542,1.27811,1.27792,.98755],a:[2.98649,2.47921,2.53286,2.57718],s:[[450,46142],[470,29410],[490,16140]]},
 2026:{c:129.31393,t:[1.26382,1.40228,1.32701,1.03187],a:[3.02918,2.48338,2.48338,2.55237],s:[[470,44919],[490,27402],[510,12887]]}};
const TYT_PAY=[[34,14,25,17],[35,16,33,18]], AYT_NET=[33,12,12,12], carp=(x,y)=>x.reduce((t,v,i)=>t+v*y[i],0);
const aytDeger=y=>carp(PUAN[y].a,AYT_NET)/69, tytPuan=(t,y)=>carp(PUAN[y].t,TYT_PAY[0].map((v,i)=>v+(TYT_PAY[1][i]-v)*(t-90)/12));
const puan=(tyt,ayt,y,not=89)=>PUAN[y].c+tytPuan(tyt,y)+ayt*aytDeger(y)+.6*not;
const puanSira=(p,y)=>{const s=PUAN[y].s,i=p<s[1][0]?0:1,[[a,x],[b,z]]=[s[i],s[i+1]];return Math.exp(Math.log(x)+(p-a)/(b-a)*Math.log(z/x))};
const hedefPuan=y=>{let a=400,b=540;for(let i=0;i<40;i++){const m=(a+b)/2;puanSira(m,y)>HEDEF_SIRA?a=m:b=m}return a};
// İki yılın ortası: 2027'nin zorluğu bilinmiyor.
const siraTahmin=(tyt,ayt,not)=>Math.sqrt(puanSira(puan(tyt,ayt,2025,not),2025)*puanSira(puan(tyt,ayt,2026,not),2026));
// Bu TYT netiyle hedefe çıkaran AYT neti; yıl verilmezse iki yılın ortası.
const gerekAyt=(tyt,not=89,y)=>y?(hedefPuan(y)-puan(tyt,0,y,not))/aytDeger(y):(gerekAyt(tyt,not,2025)+gerekAyt(tyt,not,2026))/2;
// Tek yol değil, örnek yol: aynı sıraya başka netlerle de çıkılır (gerekAyt). [gün, TYT, AYT]: kontrol günlerindeki aralıkların ortası (Codex ile ortak yol). Aradaki günler doğrusal.
const CIZGI=[['2026-12-23',47,0],['2027-01-31',60,6],['2027-03-15',73,27],['2027-04-30',85,49],['2027-05-31',93,62],['2027-06-19',95,67]];
function cizgi(d,n){
  const i=CIZGI.findIndex(x=>x[0]>=d);if(i<1)return CIZGI.at(i<0?-1:0)[n];
  const [a,b]=[CIZGI[i-1],CIZGI[i]];return a[n]+(b[n]-a[n])*gunFarki(a[0],d)/gunFarki(a[0],b[0]);
}
// AYT_HIZ: 1 net 6-10 saat, benim varsayımım. AYT denemesi ve 60 saat çalışma birikince kişinin kendi hızı kullanılır; ilk netler kolay geldiği için üst sınır yine 6, alt sınır 20 saat.
const AYT_HIZ=[1/10,1/6];
// Kalan çalışma 60 saatin altına indikçe TYT artışı da küçülür (benim varsayımım). z: tempo() sonucu. b: {tyt, ayt: son denemelerin ortalaması (ayt yoksa null), plan: programın tamamındaki TYT dakikası, yapilan: AYT saati, not}
function olasi(z,b){
  const pay=(b.plan>0?Math.min(1,z.tyt/b.plan):1)*Math.min(1,(z.tyt+z.ayt)/3600), t=n=>b.tyt+Math.max(0,n-b.tyt)*pay, sa=z.ayt/60;
  const olculen=b.hiz??(b.ayt!=null&&b.yapilan?b.ayt/b.yapilan:null),kendi=olculen!=null&&b.yapilan>=60?Math.min(AYT_HIZ[1]/1.15,Math.max(1/20,olculen)):0, hiz=kendi?[kendi*.85,kendi*1.15]:AYT_HIZ;
  const a=h=>Math.min(Math.max(70,b.ayt||0),(b.ayt??b.yapilan*h)+sa*h);
  const iyi=siraTahmin(t(97),a(hiz[1]),b.not),kotu=siraTahmin(t(86),a(hiz[0]),b.not);
  return {iyi,kotu,orta:Math.sqrt(iyi*kotu),kendi:!!kendi};
}

// Son 7 günün zamanı. video ve soru: [ölçülen, işin uzunluğu] yalnız biten ölçülmüş işlerden; mola: [planlanan, gerçek].
function rapor(units,olcum,done,d){
  const bas=gunEkle(d,-6),h=harcanan(olcum,gunEkle(d,1),false),o={video:[0,0],soru:[0,0],mola:[0,0]};
  for(const i of Object.values(isler(units)).flat()){const t=done[i.id];if(t&&t>=bas&&!t.endsWith('t')&&h[i.id]>=i.dk*.3&&!elleMi(olcum,i.id)){const x=o[i.t];x[0]+=h[i.id];x[1]+=i.ham}}
  for(let g=bas;g<=d;g=gunEkle(g,1))for(const [p,x] of olcum['m:'+g]||[]){o.mola[0]+=p;o.mola[1]+=x}
  return o;
}

/* Yol: biten duraklar bittiği sırayla, kalanlar programdaki günüyle dizilir. */
function duraklar(units,done,gunler,bugun,ayar={},olcum={}){
  const q=isler(units,hizOn(bugun,ayar)),harc=harcanan(olcum,bugun),son={},sigan={},l=[],gun=k=>done[k].slice(0,10);
  for(const g of gunler)for(const b of g.b)for(const i of b.isler)if(i.u){son[i.u]=g.d;sigan[i.u]=(sigan[i.u]||0)+(done[i.id]?0:i.dk)}
  const topla=x=>x.reduce((t,i)=>t+i.dk,0);
  for(const u of units){
    const x=q[u.s].filter(i=>i.u===u.id),b=x.filter(i=>done[i.id]),ok=b.length===x.length,kalan=x.reduce((t,i)=>t+(done[i.id]?0:kalanIs(i,harc)),0);
    l.push({id:u.id,tur:'konu',s:u.s,ad:u.n,ok,d:ok?b.map(i=>gun(i.id)).sort().at(-1):sigan[u.id]>=kalan?son[u.id]:null,yapilan:topla(b),kalan});
  }
  l.sort((a,b)=>b.ok-a.ok||(a.d||TYT_GUN).localeCompare(b.d||TYT_GUN));
  for(const [id,ad,d] of [['tyt','TYT',TYT_GUN],['ayt','AYT',AYT_GUN]])l.push({id,tur:'sinav',s:'den',ad,ok:bugun>d,d,yapilan:0,kalan:1e5});
  // Karakter, biten son durak ile sıradaki durak arasındadır; her tik ileri götürür, konu bitince durağa varır.
  // Pay sıradaki durağa bağlı değil: program gece değişince karakter geri gitmesin.
  const n=l.findIndex(x=>!x.ok),yarim=l.filter(x=>!x.ok).reduce((t,x)=>t+x.yapilan,0);
  return {l,n:n<0?l.length:n,yer:n<0?l.length-1:n-1+Math.min(.9,yarim/(yarim+90))};
}

/* Deneme analizi. Soru kaydı: {dn: deneme anahtarı, t: test, u: konu, r: sebep, y: 1 yanlış 0 boş, no, kutu, son}. */
// Kasa: kendin çözünce kutu artar, çözemezsen başa döner; üçüncü başarıda kasadan çıkar.
const KASA_GUN=[3,10,30];
const kasaGunu=x=>gunEkle(x.son,KASA_GUN[x.kutu]);
const kasaBekleyen=(net,analiz,d)=>Object.entries(analiz).filter(([,x])=>x&&net[x.dn]&&x.son&&x.kutu<3&&kasaGunu(x)<=d).sort((a,b)=>kasaGunu(a[1]).localeCompare(kasaGunu(b[1])));
// Son 4 denemeye birlikte bakar: tek yanlış konuya döndürmez, iki ayrı denemede kaçan konu geri gelir.
function recete(net,analiz){
  const dn=[...new Set(Object.values(analiz).filter(x=>x&&net[x.dn]).map(x=>x.dn))].sort().slice(-4),l=Object.values(analiz).filter(x=>x&&dn.includes(x.dn)),sebep={},konu={};
  for(const x of l){const s=sebep[x.r]??={n:0,net:0};s.n++;s.net+=x.y?1.25:1;if(x.u&&x.r!=='sure')(konu[x.u]??=new Set).add(x.dn)}
  return {dn,n:l.length,sebep:Object.entries(sebep).sort((a,b)=>b[1].net-a[1].net),geri:Object.keys(konu).filter(u=>konu[u].size>1).sort((a,b)=>konu[b].size-konu[a].size)};
}
const toplamNet=n=>['t','m','s','f','k','b'].reduce((u,k)=>u+(+n[k]||0),0), sonDeneme=(net,ayt,n)=>Object.entries(net).filter(([k,x])=>x&&k.endsWith(':ayt')===ayt).sort((a,b)=>a[0]<b[0]?1:-1).slice(0,n);
// Hedef çizgisinden sapma: her deneme kendi gününün çizgisiyle ölçülür. Ortalamayı bugünkü çizgiyle ölçmek, yükselen birini geride gösterir.
const sapma=(net,ayt)=>{const l=sonDeneme(net,ayt,4);return l.length?l.reduce((t,[k,n])=>t+toplamNet(n)-cizgi(k.slice(0,10),ayt?2:1),0)/l.length:null};
// İki sınavın birlikte sapması, AYT neti cinsinden: birinin fazlası ötekinin açığını kapatır. İkisi de yoksa null.
const denge=net=>{const t=sapma(net,false),a=sapma(net,true);return t==null||a==null?null:a+gerekAyt(0)-gerekAyt(t)};
// AYT hızı: denemelerdeki net / o güne kadarki AYT saati.
const aytHizi=(net,saat)=>{const l=sonDeneme(net,true,4),s=l.reduce((t,[k])=>t+saat(k.slice(0,10)),0);return s>0?l.reduce((t,[,n])=>t+Math.max(0,toplamNet(n)),0)/s:null};
const ortalama=(net,ayt,n=4)=>{const l=sonDeneme(net,ayt,n);return l.length?l.reduce((t,[,x])=>t+toplamNet(x),0)/l.length:null};
if(typeof module!=='undefined')module.exports={seviye,seviyeYaz,gunlukDk,DK_TAVAN,plan,isler,onTest,ozet,tekrarlar,gunTuru,gunEkle,gunFarki,haftaGunu,VARSAYILAN,RANK,haftaBasi,gunHedefi,haftaHedefi,haftaPuanlari,rankNo,rankEsik,tempo,AYT_BAS,AYT_TEMEL,AYT_SON,AYT_GEO,aytIs,MAT,FEN,DERSLER,PAY,payi,HEDEF_SIRA,puan,puanSira,siraTahmin,gerekAyt,denge,CIZGI,cizgi,olasi,SONA,duraklar,kasaGunu,kasaBekleyen,recete,ortalama,sapma,aytHizi,aytDenemeMi,AYT_DENEME,bransDers,baslama,paragrafVar,TEKRAR_SAY,isPuani,HIZ,HIZ_GUN,DEFTER_TAVAN,DEFTER_DK,COZ_TAVAN,cozListe,gunDefter,YENI,GUN_DK,BLOK,KAT,yeniMi,isDk,harcanan,kalanIs,hizOn,hizHesap,bloklar,rapor,tekrarSay,defterHal,defterGun,defterBekleyen,defterListe,defterCevap,ARALAR};
