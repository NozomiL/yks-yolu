// Programı üreten saf motor. Tarihler 'YYYY-AA-GG' yazısıdır; ekran ve kayıt burada yok.
const TYT_GUN='2027-06-19', AYT_GUN='2027-06-20';
// AYT matematiğe geçiş: ZINCIR bitince açılır, ARALIK'ın son günü her durumda açılır. ORTAK konular kapıdan sonraki ilk iştir.
const AYT_ZINCIR=['m-mutlak','m-uslu','m-koklu','m-carp','m-oran','m-sayi','m-kesir','m-yas','m-yuzde','m-hiz','m-isci','m-kar','m-grafik','m-kume','m-fonk'], AYT_ORTAK=['m-poli','m-ikinci'], AYT_TEMEL=['m-mutlak','m-uslu','m-koklu','m-carp','m-fonk',...AYT_ORTAK], AYT_ARALIK=['2027-01-20','2027-02-15'];
const gunEkle=(d,n)=>{const t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
const haftaGunu=d=>new Date(d+'T12:00:00Z').getUTCDay();
const gunFarki=(a,b)=>Math.round((new Date(b+'T12:00:00Z')-new Date(a+'T12:00:00Z'))/864e5);
// dk 0 ise süre kademeli: iki hafta 5, iki hafta 6, sonrası 7 saat.
const RAMPA=[['2027-01-25',420],['2027-01-11',360],['',300]];
const gunlukDk=(d,a)=>a.dk||RAMPA.find(x=>d>=x[0])[1];
const VARSAYILAN={dk:0,deneme:[1],tatil:0,acik:['2026-12-26']};

// Konuyu günlere bölünebilen işlere ayırır; her video grubunun arkasına soru girer.
// Program 24 Aralık 2026'da başlıyor (kullanıcının kararı); videolar o günden beri 1.5x sayılır, önceki günlere iş konmaz.
const HIZ=1.5, HIZ_GUN='2026-12-24', videoDk=(i,g)=>g<HIZ_GUN&&i.t==='video'?i.son-i.bas:i.dk;
function isler(units){
  const q={};
  for(const u of units){
    const l=q[u.s]??=[], top=u.v.reduce((a,v)=>a+v[1],0), n=Math.max(1,Math.round(u.p/30)), pdk=Math.round(u.p/n/5)*5;
    let cum=0,k=0;
    const soru=()=>{k++;l.push({id:u.id+':s'+k,u:u.id,s:u.s,t:'soru',dk:k<n?pdk:u.p-pdk*(n-1),no:k,kac:n})};
    for(const [vid,dk,ad] of u.v){
      const par=dk>60?Math.ceil(dk/50):1;
      for(let i=0;i<par;i++){
        const bas=Math.round(dk*i/par),son=Math.round(dk*(i+1)/par);
        l.push({id:vid+(par>1?'~'+i:''),u:u.id,s:u.s,t:'video',dk:Math.max(1,Math.round((son-bas)/HIZ)),vid,bas,son,par,ad});
        cum+=son-bas; while(k<Math.floor(n*cum/top+1e-6)) soru();
      }
    }
    while(k<n) soru();
  }
  return q;
}
// Ders günleri haftanın gününe değil sıraya bağlı; deneme günü artınca hiçbir ders düşmez.
const SABLON=[[['mat',.4],['fiz',.32],['geo',.28]],[['mat',.4],['kim',.32],['tur',.28]],[['mat',.4],['biy',.3],['geo',.3]],[['mat',.4],['fiz',.32],['tur',.28]],[['geo',.4],['kim',.32],['biy',.28]],[['mat',.4],['geo',.3],['fiz',.3]]];
const AYT_PAY={amat:.5,afiz:.2,akim:.15,abiy:.15}, AYT_KAPI={amat:'mat',afiz:'fiz',akim:'kim',abiy:'biy'};

const EK_SORU=30;
function gunTuru(d,a){
  if(d===TYT_GUN) return 'tyt'; if(d===AYT_GUN) return 'ayt'; if(d===gunEkle(TYT_GUN,-1)) return 'dinlen';
  if(a.acik.includes(d)) return 'acik';
  if(a.acik.some(x=>{const f=gunFarki(d,x);return f>0&&f<=3})) return 'acikhazirlik';
  if(d>=gunEkle(TYT_GUN,-12)) return 'son';
  if(a.deneme.includes(haftaGunu(d))) return 'deneme';
  if(haftaGunu(d)===a.tatil) return 'tatil';
  return 'ders';
}
// AYT denemesi ilk kez 15 Mart'ta (o güne kadar yaklaşık 100 AYT saati), sonra deneme günlerinin biri TYT biri AYT. 30 Nisan kararına dört AYT denemesi yetişir.
const AYT_DENEME='2027-03-15';
// Geçmiş günler o günkü ayarla sayılır; deneme günü değişince sıra bozulmaz.
function aytDenemeMi(d,a){
  const eski=Object.keys(a).some(k=>k.startsWith('g:')),den=x=>gunTuru(x,eski?gununAyari(x,a):a)==='deneme';
  if(d<AYT_DENEME||!den(d))return false;let n=0;for(let x=AYT_DENEME;x<d;x=gunEkle(x,1))if(den(x))n++;return n%2===0;
}
// 25 Ocak'tan sonra paragraf gün aşırı, boşalan süre tekrar ve kasaya. Son TYT denemelerinde Türkçe 33'ün altına inerse paragraf her güne döner.
function paragrafVar(d,net,bugun){
  if(d<'2027-01-25'||gunFarki(BASLANGIC,d)%2)return true;
  const l=Object.entries(net).filter(([k,n])=>n&&!k.endsWith(':ayt')&&k<bugun).sort((x,y)=>x[0]<y[0]?1:-1).slice(0,4);
  return l.length>0&&l.reduce((t,[,n])=>t+(+n.t||0),0)/l.length<33;
}
// durum: {done:{isId:tarih}, ayar, ek:{tarih:n}, kisa:{tarih:1}}. Bugünden önce bitenler düşer, kalan iş bugünden dağıtılır.
function plan(units,durum,bugun,bitis=AYT_GUN){
  const a={...VARSAYILAN,...durum.ayar}, done=durum.done||{}, q=isler(units), gunler=[];
  // Kapıdan sonra çalışılan TYT matematik dakikası; AYT matematik bununla dengelenir.
  let tytMat=q.mat.filter(i=>{const t=done[i.id];return t&&t<bugun&&!t.endsWith('t')&&!AYT_TEMEL.includes(i.u)&&(t>=AYT_ARALIK[1]||!AYT_ZINCIR.includes(i.u))}).reduce((t,i)=>t+i.dk,0);
  for(const s in q) q[s]=q[s].filter(i=>!(done[i.id]&&done[i.id]<bugun));
  if(bugun<HIZ_GUN)for(const s in q)q[s]=q[s].map(i=>({...i,hiz:i.dk,dk:videoDk(i,bugun)}));
  // Bitirip "oturmadı" dediğin konu 30 dakikalık soruyla öne gelir; notun ertesi gününden başlar ki bugünün listesi değişmesin.
  const oc=durum.olcum||{},ekSoru=units.filter(u=>done[u.id+':z1']===bugun||oc['k:'+u.id]===0&&!done[u.id+':z1']);
  const ekle=l=>{for(const u of l)q[u.s].unshift({id:u.id+':z1',u:u.id,s:u.s,t:'soru',dk:EK_SORU,no:1,kac:1,ek:1})}, yarin=u=>done[u.id+':z1']!==bugun&&oc['g:'+u.id]===bugun;
  ekle(ekSoru.filter(u=>!yarin(u)));
  const verilen={amat:0,afiz:0,akim:0,abiy:0}, say={}; let nobet=0;
  for(const k in done)if(done[k]<bugun&&k.split(':')[0] in verilen)verilen[k.split(':')[0]]+=+k.split(':')[3]||75;
  // Kapı açıkken matematik günü, TYT ile AYT'den hangisi gerideyse onundur. Dünkü kayda bağlı ki gün içinde değişmesin.
  let kapi=false,aytGunu=false,ekNo='';
  // Dersi biten yer: iki seferden biri kalan TYT derslerini hızlandırır, öbürü temeli hazır ve payından en geride olan AYT dersine gider.
  const yer=(s,hedef,d)=>{
    let y='sos';
    if(s==='amat'){y=s;verilen[y]+=hedef}
    else if(s!=='tur'){y=Object.keys(AYT_PAY).filter(k=>!q[AYT_KAPI[k]].length).sort((a,b)=>verilen[a]/AYT_PAY[a]-verilen[b]/AYT_PAY[b])[0]||'amat';verilen[y]+=hedef}
    const k=y+d,no=ekNo||(say[k]=(say[k]||0)+1);
    // Süre gün içinde değişse de tiklenmiş görev aynı kalır.
    const on=`${y}:${d}:${no}:`,eski=d===bugun&&Object.keys(done).find(i=>i.startsWith(on)),dk=eski?+eski.slice(on.length):hedef;
    return [{id:on+dk,s:y,t:'yer',dk}];
  };
  const al=(s,hedef,d)=>{
    // AYT gününde önce varsa ek soru, kalan süre AYT'nin.
    if(s==='mat'&&aytGunu&&q.mat.length){const e=q.mat[0].ek?[q.mat.shift()]:[],k=hedef-(e[0]?.dk||0);return e[0]&&k<20?e:[...e,...yer('amat',k,d)]}
    if(!q[s].length&&s!=='tur'&&nobet++%2===0) s=['geo','fiz','kim','biy'].filter(x=>q[x].length).sort((a,b)=>q[b].length-q[a].length)[0]||s;
    if(!q[s].length) return yer(s,hedef,d);
    const o=[];let kal=hedef;
    while(q[s].length&&(!o.length||q[s][0].dk<=kal+12)){const i=q[s].shift();o.push(i);kal-=i.dk}
    return o;
  };
  const sabit=(d,ad,s,dk)=>({s,rutin:ad,isler:[{id:`r:${d}:${ad}`,s,t:'rutin',ad,dk}]});
  const blok=(s,hedef,d)=>{
    const g=[];
    for(const i of al(s,hedef,d)){const b=g.at(-1);if(b&&b.u===i.u)b.isler.push(i);else g.push({s:i.s,u:i.u,isler:[i]})}
    return g;
  };
  const doldur=(b,s,kal,d)=>{while(kal>5){const x=blok(s,kal,d);b.push(...x);kal-=x.reduce((t,y)=>t+y.isler.reduce((u,i)=>u+i.dk,0),0)}};
  let sira=0;for(let d='2026-12-21';d<bugun;d=gunEkle(d,1))if(gunTuru(d,a)==='ders')sira++;
  nobet=sira;
  for(let d=bugun;d<=bitis;d=gunEkle(d,1)){
    if(d===HIZ_GUN)for(const s in q)for(const i of q[s])if(i.hiz)i.dk=i.hiz;
    if(d===gunEkle(bugun,1))ekle(ekSoru.filter(yarin));
    const tur=d<HIZ_GUN?'basla':gunTuru(d,a), b=[], M=gunlukDk(d,a), son=d>=AYT_ARALIK[1], kaldi=l=>q.mat.some(i=>!i.ek&&l.includes(i.u));
    // Aralık bitti, konu eksik: temel ve fonksiyon öne, problemler AYT'nin yanına.
    if(son&&!kapi){const on=i=>i.ek||AYT_TEMEL.includes(i.u);q.mat=[...q.mat.filter(on),...q.mat.filter(i=>!on(i))]};
    kapi=son||!kaldi(AYT_ZINCIR);aytGunu=kapi&&!kaldi(AYT_TEMEL)&&verilen.amat<=tytMat;
    if(durum.kisa?.[d]&&['ders','deneme','acikhazirlik'].includes(tur)){b.push(...blok('mat',45,d),done[`r:${d}:tekrar45`]?sabit(d,'tekrar45','tek',45):sabit(d,'paragraf','tur',25))}
    else if(tur==='acikhazirlik'){b.push(sabit(d,'acik','acik',Math.max(60,M-85)));doldur(b,'mat',60,d);b.push(sabit(d,'paragraf','tur',25))}
    else if(tur==='deneme'){const ayt=aytDenemeMi(d,a),kal=M-(ayt?255:240);b.push(ayt?sabit(d,'aytdeneme','den',180):sabit(d,'deneme','den',165),sabit(d,'analiz','den',75));if(kal>=30)doldur(b,'mat',kal,d)}
    else if(tur==='son'){
      const n=gunFarki(d,TYT_GUN);
      if(n>2&&n%3===0)b.push(sabit(d,'deneme','den',165),sabit(d,'analiz','den',75));
      else if(n>2&&n%3===2)b.push(sabit(d,'aytdeneme','den',180),sabit(d,'analiz','den',75));
      else b.push(sabit(d,'yanlis','tek',120),sabit(d,'paragraf','tur',25));
    }
    else if(tur==='ders'){
      // Kısa kalan süre sıradaki derse geçer ki gün hedefin altında bitmesin.
      let kal=0; const ders=SABLON[sira++%6];
      for(const [s,p] of ders){const h=Math.max(20,Math.round((M-45)*p)+kal),x=blok(s,h,d);b.push(...x);kal=h-x.reduce((t,y)=>t+y.isler.reduce((u,i)=>u+i.dk,0),0)}
doldur(b,ders.find(([s])=>q[s]?.length)?.[0]||'mat',kal,d);
      if(!done[`r:${d}:tekrar45`]&&(done[`r:${d}:paragraf`]||done[`r:${d}:tekrar`]||paragrafVar(d,durum.net||{},bugun)))b.push(sabit(d,'paragraf','tur',25),sabit(d,'tekrar','tek',20));else b.push(sabit(d,'tekrar45','tek',45));
    }
    if(!durum.kisa?.[d]) for(let i=0;i<(tur==='basla'?0:durum.ek?.[d]||0);i++){ekNo='e'+i;b.push(...tur==='son'?[{s:'tek',rutin:'yanlis',ek:1,isler:[{id:`r:${d}:ek${i}`,s:'tek',t:'rutin',ad:'yanlis',dk:40}]}]:blok(['mat','fiz','geo','kim'][i%4],50,d).map(x=>({...x,ek:1})));ekNo=''}
    // Aynı konunun parçaları tek görevde toplanır.
    for(let i=0;i<b.length;i++){const j=b.findIndex((x,k)=>k>i&&b[i].u&&x.u===b[i].u&&x.ek===b[i].ek);if(j>0){b[i].isler.push(...b[j].isler);b.splice(j,1);i--}}
    for(const x of b) x.dk=x.isler.reduce((t,i)=>t+i.dk,0);
    if(kapi)for(const x of b)for(const i of x.isler)if(i.s==='mat'&&!AYT_TEMEL.includes(i.u))tytMat+=i.dk;
    gunler.push({d,tur,b,kapi,dk:b.reduce((t,x)=>t+x.dk,0)});
  }
  return gunler;
}
// Biten konu 3, 10, 30 gün sonra tekrar kuyruğuna girer; oturmadıysa 1, 4, 10, 30, sağlamsa yalnız 10, 30.
// Bir tekrar 20 dakikada 3, 45 dakikada 6 konu alır; sığmayan sonraki güne kalır.
const ARALAR=[[1,4,10,30],[3,10,30],[10,30]], TEKRAR_SAY={tekrar:3,tekrar45:6};
function tekrarlar(units,done,d,olcum={},n=3){
  const q=isler(units),kuyruk=[];
  for(const u of units){const l=q[u.s].filter(i=>i.u===u.id);if(!l.every(i=>done[i.id]))continue;
    const son=l.map(i=>done[i.id].slice(0,10)).sort().at(-1);for(const x of ARALAR[olcum['k:'+u.id]??1])kuyruk.push([gunEkle(son,x),u])}
  kuyruk.sort((a,b)=>a[0].localeCompare(b[0]));
  // Aynı konunun birikmiş tekrarları tek seferde kapanır.
  const cek=(g,k,yapilan)=>{const o=yapilan?units.filter(u=>yapilan.split(' ').includes(u.id)):[];if(!yapilan)for(const [f,u] of kuyruk)if(f<=g&&!o.includes(u)&&o.length<k)o.push(u);for(let i=kuyruk.length;i--;)if(kuyruk[i][0]<=g&&o.includes(kuyruk[i][1]))kuyruk.splice(i,1);return o};
  for(const k of Object.keys(done).filter(k=>/^r:.*:tekrar(45)?$/.test(k)&&done[k]&&k.slice(2,12)<d).sort())cek(k.slice(2,12),TEKRAR_SAY[k.slice(13)],olcum['t:'+k]);
  return cek(d,n);
}
function ozet(gunler){
  let tyt=null,ayt=0,sos=0,yeni=0;
  for(const g of gunler)for(const b of g.b)for(const i of b.isler){if(i.t==='video'||i.t==='soru'){tyt=g.d;yeni+=i.dk}if(i.t==='yer')i.s==='sos'?sos+=i.dk:ayt+=i.dk}
  return {tyt,ayt,sos,yeni};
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
  return {...VARSAYILAN,...(ayar.acik&&{acik:ayar.acik}),...(k&&ayar[k])};
}
function gunHedefi(d,ayar){
  if(d<BASLANGIC) return 0;
  const a=gununAyari(d,ayar),t=gunTuru(d,a),M=gunlukDk(d,a),n=gunFarki(d,TYT_GUN);
  const h={ders:M,deneme:Math.max(aytDenemeMi(d,{...VARSAYILAN,...ayar})?255:240,M),acikhazirlik:Math.max(145,M),son:n>2&&n%3===0?240:n>2&&n%3===2?255:145}[t];
  return h?h+20:0;
}
const haftaHedefi=(pz,ayar)=>[0,1,2,3,4,5,6].reduce((t,i)=>t+gunHedefi(gunEkle(pz,i),ayar),0);
function isPuani(id,ayar,sure){
  if(sure[id]) return sure[id];
  const [t,d,ad,dk]=id.split(':');
  if(t==='y') return 10;
  if(d==='z1') return EK_SORU;
  if(t==='r') return ad==='acik'?Math.max(60,gunlukDk(d,gununAyari(d,ayar))-85):RUTIN_DK[ad]||40;
  return t in AYT_PAY||t==='sos'?+dk||75:0;
}
// "Bitirdim" ile topluca geçilen konular (sonu t) puan vermez.
function haftaPuanlari(done,ayar,sure,ham={}){
  const o={};for(const id in done){const g=done[id];if(g&&!g.endsWith('t')){const p=haftaBasi(g);o[p]=(o[p]||0)+(g<HIZ_GUN&&ham[id]||isPuani(id,ayar,sure))}}return o;
}
// Günlük bloklar tam bölünmediği için dolu bir liste hedefin en çok 10 puan altında kalabiliyor; Elmas'ta 15 puan tolerans var.
const rankEsik=(i,hedef)=>{const [,oran,ek]=RANK[i];return Math.max(0,Math.ceil(hedef*oran-1e-6)+(oran===1&&!ek?-15:ek))};
const rankNo=(puan,hedef)=>hedef?RANK.filter((x,i)=>puan>=rankEsik(i,hedef)).length-1:0;
// Haftanın yüzde kaçı yapılıyorsa plan o hızda ilerler: tahmin böylece puanla birebir orantılı.
// ek: haftalık hedefin üstüne çıkan dakika, haftanın 6 çalışma gününe bölünür.
function tempo(gunler,oran,ek=0,ayar={}){
  const l=[];for(const g of gunler)for(const b of g.b)for(const i of b.isler)if(i.t!=='rutin')l.push([i.t!=='yer'?'tyt':i.s==='sos'?'sos':'ayt',i.dk,AYT_ZINCIR.includes(i.u)]);
  const top=l.filter(x=>x[0]==='tyt').reduce((t,x)=>t+x[1],0),zincir=l.findLastIndex(x=>x[2]),o={tyt:0,ayt:0,sos:0,bitis:null,kapi:null};let j=0;
  for(const g of gunler){
    const ders=g.b.reduce((t,b)=>t+b.isler.reduce((u,i)=>u+(i.t!=='rutin'?i.dk:0),0),0);
    let kal=oran*ders+(ek&&ders?Math.max(0,ek/6-(g.dk+20-gunHedefi(g.d,ayar))):0);
    while(kal>1e-6){if(j>=l.length){o.ayt+=kal;break}const x=Math.min(kal,l[j][1]);o[l[j][0]]+=x;l[j][1]-=x;kal-=x;if(l[j][1]<1e-6)j++}
    if(!o.bitis&&o.tyt>=top-1e-3)o.bitis=g.d;
    if(!o.kapi&&zincir>=0&&j>zincir)o.kapi=g.d;
  }
  return o;
}
/* Hedef: Marmara EE (İngilizce), 2026'da son giren sıra. Eğri 151 EE programının son giren netlerinden; tipik sapma 1,2 kat. */
const HEDEF_SIRA=31740, siraTahmin=(tyt,ayt)=>Math.exp(14.2123-.019886*tyt-.032227*ayt);
// [gün, TYT, AYT]: AYT sütunu, 64 netin programdaki AYT saatine orantılı payı. Aradaki günler doğrusal.
const CIZGI=[['2026-12-23',47,0],['2027-01-31',62,0],['2027-03-15',78,14],['2027-04-30',86,42],['2027-05-31',90,59],['2027-06-19',90,64]];
function cizgi(d,n){
  const i=CIZGI.findIndex(x=>x[0]>=d);if(i<1)return CIZGI.at(i<0?-1:0)[n];
  const [a,b]=[CIZGI[i-1],CIZGI[i]];return a[n]+(b[n]-a[n])*gunFarki(a[0],d)/gunFarki(a[0],b[0]);
}
// AYT_HIZ: 1 net 6-10 saat, benim varsayımım. AYT denemesi ve 60 saat çalışma birikince kişinin kendi hızı kullanılır; ilk netler kolay geldiği için üst sınır yine 6, alt sınır 20 saat.
const AYT_HIZ=[1/10,1/6];
// Kalan çalışma 60 saatin altına indikçe TYT artışı da küçülür (benim varsayımım). z: tempo() sonucu. b: {tyt, ayt: son denemelerin ortalaması (ayt yoksa null), kalan: bitmemiş TYT dakikası, yapilan: AYT saati}
function olasi(z,b){
  const pay=(b.kalan>0?Math.min(1,z.tyt/b.kalan):1)*Math.min(1,(z.tyt+z.ayt)/3600), t=n=>b.tyt+Math.max(0,n-b.tyt)*pay, sa=z.ayt/60;
  const olculen=b.hiz??(b.ayt!=null&&b.yapilan?b.ayt/b.yapilan:null),kendi=olculen!=null&&b.yapilan>=60?Math.min(AYT_HIZ[1]/1.15,Math.max(1/20,olculen)):0, hiz=kendi?[kendi*.85,kendi*1.15]:AYT_HIZ;
  const a=h=>Math.min(Math.max(70,b.ayt||0),(b.ayt??b.yapilan*h)+sa*h);
  const iyi=siraTahmin(t(90),a(hiz[1])),kotu=siraTahmin(t(80),a(hiz[0]));
  return {iyi,kotu,orta:Math.sqrt(iyi*kotu),kendi:!!kendi};
}
// Hızlı rota: çok soru getirmeyen ve AYT'ye temel olmayan konular program dışında kalır.
const HIZLI=['t-yapi','t-tur1','t-tur2','t-fiil','t-cumle','t-boz','k-her','k-cevre','f-basinc','f-kaldirma','b-ortak'];

/* Yol: biten duraklar bittiği sırayla, kalanlar programdaki günüyle dizilir. AYT kaynakları gelene kadar her 50 AYT saati bir kamp. */
const KAMP=3000;
function duraklar(units,done,gunler,bugun){
  const q=isler(units),son={},sigan={},l=[],gun=k=>done[k].slice(0,10);
  for(const g of gunler)for(const b of g.b)for(const i of b.isler)if(i.u){son[i.u]=g.d;sigan[i.u]=(sigan[i.u]||0)+(done[i.id]?0:i.dk)}
  const topla=x=>x.reduce((t,i)=>t+i.dk,0);
  for(const u of units){
    const x=q[u.s].filter(i=>i.u===u.id),b=x.filter(i=>done[i.id]),ok=b.length===x.length,kalan=topla(x)-topla(b);
    l.push({id:u.id,tur:'konu',s:u.s,ad:u.n,ok,d:ok?b.map(i=>gun(i.id)).sort().at(-1):sigan[u.id]>=kalan?son[u.id]:null,yapilan:topla(b),kalan});
  }
  const aytTik=Object.keys(done).filter(k=>done[k]&&k.split(':')[0] in AYT_PAY).map(k=>[gun(k),+k.split(':')[3]||75]),yapilan=aytTik.reduce((t,x)=>t+x[1],0);
  const akis=[...aytTik.filter(x=>x[0]<bugun).sort((a,b)=>a[0]<b[0]?-1:1),...gunler.flatMap(g=>g.b.flatMap(b=>b.isler.filter(i=>i.t==='yer'&&i.s in AYT_PAY).map(i=>[g.d,i.dk])))];
  let top=0,k=1;for(const [d,dk] of akis){top+=dk;while(top>=KAMP*k&&k<=8){const y=Math.max(0,Math.min(KAMP,yapilan-KAMP*(k-1)));l.push({id:'kamp'+k,tur:'kamp',s:'amat',ad:`AYT kampı ${k}: ${k*50} saat`,ok:y>=KAMP,d,yapilan:y,kalan:KAMP-y});k++}}
  // Başlanmış ama programa sığmayan kamp listede kalır, yoksa karakter geri düşer.
  if(k<=8&&yapilan>KAMP*(k-1))l.push({id:'kamp'+k,tur:'kamp',s:'amat',ad:`AYT kampı ${k}: ${k*50} saat`,ok:false,d:null,yapilan:yapilan-KAMP*(k-1),kalan:KAMP*k-yapilan});
  const zincir=units.filter(u=>AYT_ZINCIR.includes(u.id)).map(u=>l.find(x=>x.id===u.id)),hazir=zincir.every(x=>x.ok),acik=hazir||bugun>=AYT_ARALIK[1];
  l.push({id:'kapi',tur:'kapi',s:'amat',ad:'AYT kapısı',ok:acik,d:acik?(hazir?zincir.map(x=>x.d).sort().at(-1):AYT_ARALIK[1]):gunler.find(g=>g.kapi)?.d||AYT_ARALIK[1],yapilan:0,kalan:30});
  const sira={konu:0,kamp:1,kapi:2};
  l.sort((a,b)=>b.ok-a.ok||(a.d||TYT_GUN).localeCompare(b.d||TYT_GUN)||sira[a.tur]-sira[b.tur]);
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
// AYT hızı: denemelerdeki net / o güne kadarki AYT saati.
const aytHizi=(net,saat)=>{const l=sonDeneme(net,true,4),s=l.reduce((t,[k])=>t+saat(k.slice(0,10)),0);return s>0?l.reduce((t,[,n])=>t+Math.max(0,toplamNet(n)),0)/s:null};
const ortalama=(net,ayt,n=4)=>{const l=sonDeneme(net,ayt,n);return l.length?l.reduce((t,[,x])=>t+toplamNet(x),0)/l.length:null};
if(typeof module!=='undefined')module.exports={plan,isler,ozet,tekrarlar,gunTuru,gunEkle,gunFarki,haftaGunu,VARSAYILAN,RANK,haftaBasi,gunHedefi,haftaHedefi,haftaPuanlari,rankNo,rankEsik,tempo,AYT_ZINCIR,AYT_ORTAK,AYT_TEMEL,AYT_ARALIK,HEDEF_SIRA,siraTahmin,CIZGI,cizgi,olasi,HIZLI,duraklar,kasaGunu,kasaBekleyen,recete,ortalama,sapma,aytHizi,aytDenemeMi,paragrafVar,AYT_DENEME,TEKRAR_SAY,isPuani,HIZ,HIZ_GUN};
