// Programı üreten saf motor. Tarihler 'YYYY-AA-GG' yazısıdır; ekran ve kayıt burada yok.
const TYT_GUN='2027-06-19', AYT_GUN='2027-06-20';
// AYT matematiğe geçiş: ZINCIR bitince açılır, ARALIK'ın son günü her durumda açılır. ORTAK konular kapıdan sonraki ilk iştir.
const AYT_ZINCIR=['m-mutlak','m-uslu','m-koklu','m-carp','m-oran','m-sayi','m-kesir','m-yas','m-yuzde','m-hiz','m-isci','m-kar','m-grafik','m-kume','m-fonk'], AYT_ORTAK=['m-poli','m-ikinci'], AYT_TEMEL=['m-mutlak','m-uslu','m-koklu','m-carp','m-oran','m-kume','m-fonk',...AYT_ORTAK], AYT_ARALIK=['2027-01-20','2027-02-15'];
const gunEkle=(d,n)=>{const t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
const haftaGunu=d=>new Date(d+'T12:00:00Z').getUTCDay();
const gunFarki=(a,b)=>Math.round((new Date(b+'T12:00:00Z')-new Date(a+'T12:00:00Z'))/864e5);
/* Yeni düzen: gün 5 saatle başlar, 50 dakikalık bloklar. Cihaz yeni sürümü ilk açtığı günü ayar.yeni'ye yazar; ondan önceki günlerin hedefi ve puanı eski kuralla kalır. */
const YENI='2026-12-31', GUN_DK=300, KISA_DK=75, BLOK=50, yeniMi=(d,a={})=>d>=(a.yeni||YENI);
const RAMPA=[['2027-01-25',420],['2027-01-11',360],['',300]];
/* Süre takvimle değil tutturulan haftayla artar: hedefin %80'ini (Zümrüt) bulan her iki hafta ders gününe bir blok ekler, tutmayan hafta yalnız bekletir. Deneme günleri ve son 12 gün 5 saatte kalır.
   ayar['dk:pazartesi'] = [o haftanın dakikası, birikmiş iyi hafta]; yazılmamış gelecek haftalar tutturulacak sayılır. */
const DK_TAVAN=450, IYI_HAFTA=2;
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

/* Konuyu günlere bölünebilen işlere ayırır; her video grubunun arkasına soru girer. ham: videonun gerçek uzunluğu ya da sorunun dakikası, dk: sende süreceği tahmin.
   Matematikte ve geometride videoyu durdurup soruyu kendisi de çözüyor: 20 dakikalık ders 35 dakika sürdü. Öbür derslerde 1.5x izlemeye not ve durdurma payı ekli (varsayım).
   Ölçülen hız (hz) tahmini düzeltir. */
const HIZ=1.5, HIZ_GUN='2026-12-24', KAT={mat:1.75,prob:1.75,geo:1.75}, grup=i=>i.s+(i.t==='video'?'v':'q');
const isDk=(i,hz={})=>Math.max(1,Math.round(i.ham*(i.t==='video'&&KAT[i.s]||1)*(hz[grup(i)]||1)));
function isler(units,hz){
  const q={};
  for(const u of units){
    const l=q[u.s]??=[], top=u.v.reduce((a,v)=>a+v[1],0), n=Math.max(1,Math.round(u.p/30)), pdk=Math.round(u.p/n/5)*5, ekle=i=>l.push({...i,u:u.id,s:u.s,dk:isDk({...i,s:u.s},hz)});
    let cum=0,k=0;
    const soru=()=>{k++;ekle({id:u.id+':s'+k,t:'soru',ham:k<n?pdk:u.p-pdk*(n-1),no:k,kac:n})};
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
// Ders günleri haftanın gününe değil sıraya bağlı; deneme günü artınca hiçbir ders düşmez.
// [ders, blok]. Geometri hep iki blok: videoları 50 dakikaya sığmıyor.
const SABLON=[[['mat',2],['fiz',2],['tur',1]],[['mat',2],['geo',2],['biy',1]],[['mat',2],['kim',2],['fiz',1]],[['mat',2],['geo',2],['tur',1]],[['geo',2],['biy',2],['kim',1]],[['mat',2],['fiz',2],['tur',1]]];
// Süre arttıkça ilk blok üçüncü derse, ikincisi matematiğe, üçüncüsü ikinci derse eklenir; matematiksiz günde öbür derslere.
const sablon=(n,dk)=>{const l=SABLON[n%6].map(x=>[...x]);(l[0][0]==='mat'?[2,0,1]:[2,1,2]).slice(0,(dk-GUN_DK)/BLOK).forEach(i=>l[i][1]++);return l};
/* Matematik günü tek kuyruktan yer: konu ya da problem. Problemler ilk haftadan başlar; ilk hafta ölçümünde işlem ve denklem sağlam çıkarsa ya da oran orantı biterse matematiğin yarısı, o zamana kadar üçte biri. */
const PROB_ONCE=['m-mutlak','m-uslu','m-koklu','m-carp','m-oran'], PROB_OLC=15;
const AYT_PAY={amat:.5,afiz:.2,akim:.15,abiy:.15}, AYT_KAPI={amat:'mat',afiz:'fiz',akim:'kim',abiy:'biy'};

// Saat başına az soru getiren ve AYT'ye temel olmayan konular: öbür bütün TYT konuları bitince gelir. Süre yetmezse düşen bunlar olur. Fizik kampı hocanın sırasıyla gider, oradan konu alınmaz.
const SONA=['t-yapi','t-tur1','t-tur2','t-fiil','t-cumle','t-boz','k-her','k-cevre','b-ortak','g-eskd','g-yamuk'];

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
  const yeni=yeniMi(d,a),g=haftaGunu(d),son=d>=gunEkle(TYT_GUN,-12);
  // Yeni düzende pazar hep boş, pazartesi hep TYT denemesi, iki haftada bir perşembe AYT denemesi.
  if(yeni&&g===0) return 'tatil';
  if(yeni&&g===1) return son?'son':'deneme';
  if(a.acik.some(x=>{const f=gunFarki(d,x);return f>0&&f<=3})) return 'acikhazirlik';
  if(son) return 'son';
  if(yeni) return aytDenemeMi(d,a)?'deneme':'ders';
  if(a.deneme.includes(g)) return 'deneme';
  if(g===a.tatil) return 'tatil';
  return 'ders';
}
// AYT denemesi 18 Mart'tan itibaren iki haftada bir perşembe. Açık öğretim sınavına denk gelen bir hafta öne, ilki ise bir hafta geriye kayar; 30 Nisan kararına yine dört tane yetişir.
const AYT_DENEME='2027-03-18';
function aytDenemeMi(d,a){
  if(!yeniMi(d,a)) return eskiAytDeneme(d,a);
  const f=gunFarki(AYT_DENEME,d),son=gunEkle(TYT_GUN,-12),bos=x=>!a.acik.some(y=>{const n=gunFarki(x,y);return n>=0&&n<=3});
  if(f<0||f%7||d>=son||!bos(d)) return false;
  return f%14===0||gunEkle(d,7)<son&&!bos(gunEkle(d,7))||f===7&&!bos(AYT_DENEME);
}
// 30 Aralık 2026 sürümünün kuralı: geçmiş haftaların hedefi değişmesin diye duruyor.
function eskiAytDeneme(d,a){
  const bas='2027-03-15',eski=Object.keys(a).some(k=>k.startsWith('g:')),den=x=>gunTuru(x,eski?gununAyari(x,a):a)==='deneme';
  if(d<bas||!den(d))return false;let n=0;for(let x=bas;x<d;x=gunEkle(x,1))if(den(x))n++;return n%2===0;
}
// Son 12 gün: yeni konu yok. Haftanın gününe göre deneme, öbür günler yanlışlar; sınavdan iki gün önce hafif gün.
const SON_DENEME={1:'deneme',2:'aytdeneme',4:'deneme',5:'aytdeneme'}, sonDeneme1=d=>gunFarki(d,TYT_GUN)>2?SON_DENEME[haftaGunu(d)]:undefined;
// 25 Ocak'tan sonra paragraf gün aşırı, boşalan süre tekrar ve kasaya. Son TYT denemelerinde Türkçe 33'ün altına inerse paragraf her güne döner.
// Net, yazıldığı günün (yaz) ertesinden sayılır; bugün düzeltilen netin sabahki hali 'eski'dedir. Bugünün listesi böylece değişmez.
function paragrafVar(d,net,bugun){
  if(d<'2027-01-25'||gunFarki(BASLANGIC,d)%2)return true;
  const l=Object.entries(net).filter(([k,n])=>n&&!k.endsWith(':ayt')&&k<bugun&&(n.yaz||k)<bugun).sort((x,y)=>x[0]<y[0]?1:-1).slice(0,4);
  return l.length>0&&l.reduce((t,[,n])=>t+(+(n.eski?.g===bugun?n.eski:n).t||0),0)/l.length<33;
}
// durum: {done:{isId:tarih}, ayar, ek:{tarih:n}, kisa:{tarih:1}, net, analiz, olcum}. Bugünden önce bitenler düşer, kalan iş bugünden dağıtılır.
// Gün: b görevler, kutu bölümler [{id, s, dk}]. Bölüme sığmayan iş bölünür: dk bugünkü payı, tam işin süresi, yarim bugün bitmeyecek demek.
const ARTIK=8, dersNo=(s,n)=>{const g=SABLON.map(l=>l.some(x=>x[0]===s));return Math.floor(n/6)*g.filter(Boolean).length+g.slice(0,n%6).filter(Boolean).length};
function plan(units,durum,bugun,bitis=AYT_GUN){
  const a={...VARSAYILAN,...durum.ayar}, done=durum.done||{}, oc=durum.olcum||{}, q=isler(units,hizOn(bugun,durum.ayar)), harc=harcanan(oc,bugun), gunler=[];
  for(const s of ['mat','prob','geo','fiz','kim','biy','tur'])q[s]??=[];
  const tytMi=i=>(i.s==='mat'||i.s==='prob')&&!AYT_TEMEL.includes(i.u), topla=l=>l.reduce((t,i)=>t+i.dk,0);
  // Kapıdan sonra çalışılan TYT matematik dakikası; AYT matematik bununla dengelenir.
  // Yarım işin çalışılan payı da sayılır; yoksa haritadaki program ile gün gün yaşanan ayrılır.
  const calisilan=(l,f)=>l.reduce((t,i)=>{const g=done[i.id];return t+(g&&g<bugun?(!g.endsWith('t')&&f(g,i)?i.dk:0):f(gunEkle(bugun,-1),i)?Math.min(i.dk,harc[i.id]||0):0)},0);
  let tytMat=calisilan([...q.mat,...q.prob],(g,i)=>tytMi(i)&&(g>=AYT_ARALIK[1]||!AYT_ZINCIR.includes(i.u)));
  // Bu dönemde biten konu ve problem dakikası: matematik günü geride kalanındır. 15 Şubat'ta sayım baştan başlar, yoksa problemler haftalarca kapanır.
  const basla=a.yeni||YENI, evre=bugun>=AYT_ARALIK[1]&&basla<AYT_ARALIK[1]?AYT_ARALIK[1]:basla, yapilan=s=>calisilan(q[s],g=>g>=evre);
  let matDk=yapilan('mat'),probDk=yapilan('prob');
  // Yeni düzenden önce başlanmış konu yerinde kalır; sonradan araya giren "sona" işi konusunu öne çekmez.
  const basladi=new Set(units.filter(u=>q[u.s].some(i=>i.u===u.id&&done[i.id]&&done[i.id].slice(0,10)<basla)).map(u=>u.id)), sonda=i=>SONA.includes(i.u)&&!basladi.has(i.u);
  for(const s in q) q[s]=q[s].filter(i=>!(done[i.id]&&done[i.id]<bugun)).map(i=>({...i,kal:kalanIs(i,harc)}));
  // Yarım kalan iş hep sıranın başındadır ki başladığı haftada bitsin.
  for(const s in q)q[s]=[...q[s].filter(i=>i.kal<i.dk),...q[s].filter(i=>i.kal>=i.dk)];
  q.sona=[];for(const s in q)if(s!=='sona'){q.sona.push(...q[s].filter(sonda));q[s]=q[s].filter(i=>!sonda(i))}
  // Bitirip "oturmadı" dediğin konu 30 dakikalık soruyla öne gelir, yarım iş varsa onun arkasına. Notun ertesi gününden başlar ki bugünün listesi değişmesin.
  // Bugün değiştirilen notun sabahki hali 'e:konu' altında [gün, not] olarak durur.
  const sabah=u=>oc['e:'+u.id]?.[0]===bugun?oc['e:'+u.id][1]:oc['g:'+u.id]===bugun?null:oc['k:'+u.id], ekSoru=units.filter(u=>done[u.id+':z1']===bugun||!done[u.id+':z1']&&(sabah(u)===0||oc['k:'+u.id]===0));
  const ekle=l=>{for(const u of l){const x={id:u.id+':z1',u:u.id,s:u.s,t:'soru',dk:EK_SORU,no:1,kac:1,ek:1},k=q[u.s],n=k.filter(i=>i.kal<i.dk).length;k.splice(n,0,{...x,kal:kalanIs(x,harc)})}}, yarin=u=>done[u.id+':z1']!==bugun&&sabah(u)!==0;
  ekle(ekSoru.filter(u=>!yarin(u)));
  const verilen={amat:0,afiz:0,akim:0,abiy:0}, say={};
  for(const k in done)if(done[k]&&done[k]<bugun&&k.split(':')[0] in verilen)verilen[k.split(':')[0]]+=+k.split(':')[3]||75;
  // Kapı açıkken matematik günü, TYT ile AYT'den hangisi gerideyse onundur; AYT açığını kapatırken de dörtte biri TYT'de kalır ki problemler soğumasın. Dünkü kayda bağlı ki gün içinde değişmesin.
  let kapi=false,aytGunu=false,ekNo='';
  const kaldi=l=>[...q.mat,...q.prob].some(i=>!i.ek&&l.includes(i.u)), aytHazir=k=>k==='amat'?kapi&&!q.mat.length&&!q.prob.length:!q[AYT_KAPI[k]].length;
  const aytVar=()=>Object.keys(AYT_PAY).some(aytHazir);
  const probTam=d=>!q.mat.some(i=>!i.ek&&PROB_ONCE.includes(i.u))||oc['k:prob']>0&&oc['g:prob']<d;
  // AYT yeri, temeli hazır ve payından en geride olan derse gider.
  const yer=(s,hedef,d)=>{
    let y='sos';
    if(s==='amat'){y=s;verilen[y]+=hedef}
    else if(s!=='tur'){y=Object.keys(AYT_PAY).filter(aytHazir).sort((a,b)=>verilen[a]/AYT_PAY[a]-verilen[b]/AYT_PAY[b])[0]||'sos';if(y!=='sos')verilen[y]+=hedef}
    const k=y+d,no=ekNo||(say[k]=(say[k]||0)+1);
    // Süre gün içinde değişse de tiklenmiş görev aynı kalır.
    const on=`${y}:${d}:${no}:`,eski=d===bugun&&Object.keys(done).find(i=>i.startsWith(on)),dk=eski?+eski.slice(on.length):hedef;
    return {id:on+dk,s:y,t:'yer',dk};
  };
  // Bu dersin haftanın kalan günlerindeki dakikası; günün ilk dersinden defter payı düşülür. Hafta içinde bitmeyecek iş başlatılmaz ki yarım işin puanı öbür haftaya kaymasın.
  const haftaKalan=(y,d,n)=>{let t=0;for(let x=gunEkle(d,1);haftaGunu(x);x=gunEkle(x,1))if(gunTuru(x,a)==='ders')sablon(n++,gunlukDk(x,a)).forEach(([s,k],i)=>{if(s===y||s==='mat'&&y==='prob')t+=k*BLOK-(i?0:DEFTER_TAVAN*DEFTER_DK)-(s==='mat'&&(oc['k:prob']==null||oc['g:prob']===bugun)&&x<gunEkle(basla,10)?PROB_OLC:0)});return t};
  const KONU=['fiz','kim','biy','tur','geo'], uzun=l=>l.sort((a,b)=>topla(q[b])-topla(q[a]))[0];
  // Bölümü sırayla doldurur, artan (+) ya da taşan (-) dakikayı döndürür; o dakika sonraki bölüme, günün sonunda tekrara geçer.
  // Bugün yarım kalan işin arkasındaki iş aynı gün başlamaz: aynı iş bir günde iki kez görünmez, sıra bozulmaz.
  // Dersi biten yerler o dersin sıra numarasına göre dönüşümlü dağılır: Türkçeninki bir sosyal bir başka, öbürleri bir kalan TYT bir AYT. Numara güne bağlı ki her sabah yeniden kurulunca kaymasın.
  const doldur=(s,kal,d,gunde,no)=>{
    const o=[],ilk=x=>q[x][0]&&!gunde.has(q[x][0].id)?q[x][0]:null,koy=(y,i)=>{const sigar=i.kal<kal+ARTIK,dk=sigar?i.kal:kal;gunde.add(i.id);o.push({...i,dk,tam:i.dk,...(!sigar&&{yarim:1})});i.kal-=dk;kal-=dk;if(!i.kal)q[y].splice(q[y].indexOf(i),1)};
    // Dünden yarım kalan matematik işleri, sıra kimde olursa olsun önce biter.
    if(['mat','prob','amat'].includes(s))for(const y of ['mat','prob'])while(y!==s&&kal>=ARTIK&&ilk(y)&&ilk(y).kal<ilk(y).dk)koy(y,ilk(y));
    let y=null,sos=s==='tur'&&no%2===0,tytSira=(s==='tur'?no>>1:no)%2===0;
    while(kal>=ARTIK){
      if(!y||!ilk(y)){
        const es={mat:'prob',prob:'mat'}[s],tyt=()=>uzun(['geo','fiz','kim','biy'].filter(ilk))||(ilk('sona')?'sona':null);
        y=s==='amat'?null:ilk(s)?s:es&&ilk(es)?es:sos?null:tytSira||!aytVar()?tyt():null;
        if(!y){if(kal<20)break;const i=yer(sos?'tur':s==='tur'?'':s,kal,d);o.push(i);kal-=i.dk;break}
      }
      const i=ilk(y);
      if(i.kal<kal+ARTIK||y!=='sona'&&i.kal-kal<=haftaKalan(i.s,d,sira)){koy(y,i);continue}
      // Hafta içinde bitmeyecek: boşluğa başka dersin sıradaki işi sığıyorsa o girer, sığmıyorsa hazır olan AYT dersi.
      const z=uzun(KONU.filter(x=>ilk(x)&&ilk(x).kal<kal+ARTIK));if(z){koy(z,ilk(z));continue}
      if(kal>=20&&aytVar()){const i=yer('',kal,d);o.push(i);kal-=i.dk}
      break;
    }
    return [o,kal];
  };
  // O gün tiklenmiş rutin varsa kimliği ve süresi aynen kalır; eski sürümün süresiz kimliği de.
  const tikli=(d,ad)=>d===bugun&&Object.keys(done).find(k=>done[k]&&k.startsWith(`r:${d}:${ad}`)&&/^(45)?(:|$)/.test(k.slice(13+ad.length)));
  const rutin=(d,ad,s,dk)=>{const e=tikli(d,ad),n=(e||'').split(':')[3];return {s,rutin:ad,isler:[{id:e||`r:${d}:${ad}:${dk}`,s,t:'rutin',ad,dk:+n||dk}]}};
  let sira=0;for(let d=basla;d<bugun;d=gunEkle(d,1))if(gunTuru(d,a)==='ders')sira++;
  for(let d=bugun;d<=bitis;d=gunEkle(d,1)){
    if(d===gunEkle(bugun,1))ekle(ekSoru.filter(yarin));
    const tur=gunTuru(d,a), b=[], kutu=[], gunde=new Set(), son=d>=AYT_ARALIK[1], pzt=haftaGunu(d)===1, kisa=durum.kisa?.[d]&&!pzt&&['ders','deneme','acikhazirlik'].includes(tur);let art=0;
    if(d===AYT_ARALIK[1]&&d>bugun)matDk=probDk=0;
    // Aralık bitti, konu eksik: temel ve fonksiyon öne, problemler AYT'nin yanına.
    if(son&&!kapi){const on=i=>i.ek||i.kal<i.dk||AYT_TEMEL.includes(i.u);q.mat=[...q.mat.filter(on),...q.mat.filter(i=>!on(i))]};
    kapi=son||!kaldi(AYT_ZINCIR);aytGunu=kapi&&!kaldi(AYT_TEMEL)&&verilen.amat<=tytMat&&(!q.mat.length&&!q.prob.length||dersNo('mat',sira)%4!==3);
    const bolum=(id,dk,l,o)=>{for(const x of l)x.k=id;b.push(...l);if(l.length)kutu.push({id,s:l.find(x=>!x.rutin)?.s||l[0].s,dk,...o})};
    const ders=(s,n,bas=[],ek)=>{
      const no=ek?gunFarki(basla,d):dersNo(s==='prob'||s==='amat'?'mat':s,sira-1),[l,kal]=s?doldur(s,n*BLOK+(ek?0:art)-bas.reduce((t,x)=>t+x.isler[0].dk,0),d,gunde,no):[[],n*BLOK],g=[];if(!ek)art=kal;
      for(const i of l){const x=g.at(-1);if(x&&x.u&&x.u===i.u)x.isler.push(i);else g.push({s:i.s,u:i.u,isler:[i],...(ek&&{ek:1})})}
      // Ek görev tam 50 dakikadır; işe sığmayan kısmı yanlış defterine gider.
      if(ek&&kal>0){const x=rutin(d,ek,'tek',Math.max(5,kal));x.rutin=x.isler[0].ad='yanlis';g.push({...x,ek:1})}
      bolum(ek||s,n*BLOK,[...bas,...g]);
    };
    // Matematik günü kimin: kapı açıksa AYT'nin sırası; oturmamış konunun ek sorusu; kapı kapalıyken zincirin bitmemiş yarısı; sonra konu ile problemden geride kalan.
    const matSec=olcum=>{
      const v=s=>q[s].length>0,z=s=>q[s].some(i=>!i.ek&&AYT_ZINCIR.includes(i.u)),e=['mat','prob'].find(s=>q[s].some(i=>i.ek)),temel=son&&kaldi(AYT_TEMEL);
      if(aytGunu)return 'amat';if(!v('mat')||!v('prob'))return v('mat')?'mat':'prob';if(e)return e;
      if(!kapi&&z('mat')!==z('prob'))return z('mat')?'mat':'prob';
      return olcum||(probTam(d)&&!temel?probDk>=matDk:probDk*2>=matDk)?'mat':'prob';
    };
    const mat=(n,bas=[],olcum)=>ders(matSec(olcum),n,bas);
    const tekrar=d=>{
      const M=tur==='ders'?gunlukDk(d,a):GUN_DK,kal=M-b.reduce((t,x)=>t+topla(x.isler),0),n=+(tikli(d,'tekrar')||'').split(':')[3];
      if(n&&!tikli(d,'paragraf'))pr=n<=kal-20?rutin(d,'paragraf','tur',25):null;
      bolum('tek',M-topla(kutu),[...(pr?[pr]:[]),rutin(d,'tekrar','tek',Math.max(5,kal-(pr?25:0)))]);
    };
    let pr=null;
    // Yalnız bugünün bilinenleri: dünden kalan sorular ve ilk günlerin problem ölçümü. Deneme günü defter açılmaz.
    const ilkIs=()=>{const n=d!==bugun||kisa?0:tikli(d,'defter')||(cozListe(durum.net,durum.analiz,d).length+gunDefter(durum.net,durum.analiz,d).length)*DEFTER_DK;return n?[rutin(d,'defter','tek',n)]:[]};
    const olc=()=>d===bugun&&(tikli(d,'probolc')||q.prob.length&&d<gunEkle(basla,10)&&(oc['k:prob']==null||oc['g:prob']===d))?[rutin(d,'probolc','prob',PROB_OLC)]:[];
    if(kisa){mat(1);const kal=Math.max(5,KISA_DK-b.reduce((t,x)=>t+topla(x.isler),0));bolum('tek',KISA_DK-BLOK,[tikli(d,'tekrar')?rutin(d,'tekrar','tek',kal):rutin(d,'paragraf','tur',kal)])}
    else if(tur==='acikhazirlik'){bolum('acik',200,[rutin(d,'acik','acik',200)]);mat(1,ilkIs());pr=rutin(d,'paragraf','tur',25);tekrar(d)}
    else if(tur==='deneme'||tur==='son'){
      const ad=tur==='son'?sonDeneme1(d):aytDenemeMi(d,a)?'aytdeneme':'deneme',dk=ad==='deneme'?165:180,l=pzt||tur==='deneme'?[]:ilkIs(),yanlis=n=>{const kal=n-l.reduce((t,x)=>t+x.isler[0].dk,0);bolum('yanlis',n,[...l,...(kal<5?[]:[rutin(d,'yanlis','tek',kal)])])};
      if(ad){bolum('den',dk,[rutin(d,ad,'den',dk)],{sinav:1});bolum('analiz',50,[rutin(d,'analiz','den',50)])}
      if(tur==='deneme')mat(1);else if(gunFarki(d,TYT_GUN)>2)yanlis(ad?50:250);
      else{yanlis(120);bolum('tur',25,[rutin(d,'paragraf','tur',25)])}
      if(b.length&&(tur==='deneme'||gunFarki(d,TYT_GUN)>2)){if(!ad)pr=rutin(d,'paragraf','tur',25);tekrar(d)}
    }
    else if(tur==='ders'){
      const l=sablon(sira++,gunlukDk(d,a));l.forEach(([s,n],i)=>{const bas=i?[]:ilkIs(),p=s==='mat'?olc():[];s==='mat'?mat(n,[...bas,...p],p.length):ders(s,n,bas)});
      if(tikli(d,'paragraf')||paragrafVar(d,durum.net||{},bugun))pr=rutin(d,'paragraf','tur',25);
      tekrar(d);
    }
    const top=topla(b.flatMap(x=>x.isler));
    if(!kisa&&(['ders','deneme','acikhazirlik'].includes(tur)||tur==='son'&&gunFarki(d,TYT_GUN)>2))for(let i=0;i<(durum.ek?.[d]||0);i++){ekNo='e'+i;if(tur==='son')ders('',1,[],'ek'+i);else{const s=['mat','fiz','geo','kim'][i%4];ders(s==='mat'?matSec():s,1,[],'ek'+i)}ekNo=''}
    for(const x of b)x.dk=topla(x.isler);
    for(const i of b.flatMap(x=>x.isler))if(i.u){if(i.s==='mat')matDk+=i.dk;if(i.s==='prob')probDk+=i.dk;if(kapi&&tytMi(i))tytMat+=i.dk}
    gunler.push({d,tur,b,kutu,kapi,dk:topla(b),ana:top});
  }
  return gunler;
}
// Günün blokları: sınav bölünmez, öbür bölümler 50 dakikalık parçalara ayrılır. mola: bloktan sonraki dakika; dördüncü bloktan ve sınavdan sonra uzun; 7 blok ve üstünde yemek molası 30.
function bloklar(g){
  const o=g.kutu.flatMap(x=>x.sinav?[{k:x.id,s:x.s,dk:x.dk,sinav:1}]:Array.from({length:Math.ceil(x.dk/BLOK)},(_,i)=>({k:x.id,s:x.s,dk:Math.min(BLOK,x.dk-i*BLOK)})));
  o.forEach((b,i)=>b.mola=i===o.length-1?0:i===3&&o.length>6?30:b.sinav||i===3||i===6&&o.length>7?20:10);return o;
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
  return {...VARSAYILAN,...(ayar.acik&&{acik:ayar.acik}),...(k&&ayar[k]),...(ayar.yeni&&{yeni:ayar.yeni})};
}
function gunHedefi(d,ayar){
  if(d<BASLANGIC) return 0;
  const a=gununAyari(d,ayar),t=gunTuru(d,a),M=gunlukDk(d,a),n=gunFarki(d,TYT_GUN);
  if(yeniMi(d,a)){const h={ders:gunlukDk(d,ayar),deneme:GUN_DK,acikhazirlik:GUN_DK,son:n>2?GUN_DK:145}[t];return h?h+20:0}
  const h={ders:M,deneme:Math.max(aytDenemeMi(d,{...VARSAYILAN,...ayar})?255:240,M),acikhazirlik:Math.max(145,M),son:n>2&&n%3===0?240:n>2&&n%3===2?255:145}[t];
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
  return t in AYT_PAY||t==='sos'?+dk||75:0;
}
// "Bitirdim" ile topluca geçilen konular (sonu t) puan vermez.
function haftaPuanlari(done,ayar,is){
  const o={};for(const id in done){const g=done[id];if(g&&!g.endsWith('t')){const p=haftaBasi(g);o[p]=(o[p]||0)+isPuani(id,g,ayar,is)}}return o;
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

// Son 7 günün zamanı. video ve soru: [ölçülen, işin uzunluğu] yalnız biten ölçülmüş işlerden; mola: [planlanan, gerçek].
function rapor(units,olcum,done,d){
  const bas=gunEkle(d,-6),h=harcanan(olcum,gunEkle(d,1),false),o={video:[0,0],soru:[0,0],mola:[0,0]};
  for(const i of Object.values(isler(units)).flat()){const t=done[i.id];if(t&&t>=bas&&!t.endsWith('t')&&h[i.id]>=i.dk*.3&&!elleMi(olcum,i.id)){const x=o[i.t];x[0]+=h[i.id];x[1]+=i.ham}}
  for(let g=bas;g<=d;g=gunEkle(g,1))for(const [p,x] of olcum['m:'+g]||[]){o.mola[0]+=p;o.mola[1]+=x}
  return o;
}

/* Yol: biten duraklar bittiği sırayla, kalanlar programdaki günüyle dizilir. AYT kaynakları gelene kadar her 50 AYT saati bir kamp. */
const KAMP=3000;
function duraklar(units,done,gunler,bugun,ayar={},olcum={}){
  const q=isler(units,hizOn(bugun,ayar)),harc=harcanan(olcum,bugun),son={},sigan={},l=[],gun=k=>done[k].slice(0,10);
  for(const g of gunler)for(const b of g.b)for(const i of b.isler)if(i.u){son[i.u]=g.d;sigan[i.u]=(sigan[i.u]||0)+(done[i.id]?0:i.dk)}
  const topla=x=>x.reduce((t,i)=>t+i.dk,0);
  for(const u of units){
    const x=q[u.s].filter(i=>i.u===u.id),b=x.filter(i=>done[i.id]),ok=b.length===x.length,kalan=x.reduce((t,i)=>t+(done[i.id]?0:kalanIs(i,harc)),0);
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
if(typeof module!=='undefined')module.exports={seviye,seviyeYaz,gunlukDk,DK_TAVAN,plan,isler,ozet,tekrarlar,gunTuru,gunEkle,gunFarki,haftaGunu,VARSAYILAN,RANK,haftaBasi,gunHedefi,haftaHedefi,haftaPuanlari,rankNo,rankEsik,tempo,AYT_ZINCIR,AYT_ORTAK,AYT_TEMEL,AYT_ARALIK,HEDEF_SIRA,siraTahmin,CIZGI,cizgi,olasi,SONA,duraklar,kasaGunu,kasaBekleyen,recete,ortalama,sapma,aytHizi,aytDenemeMi,paragrafVar,AYT_DENEME,TEKRAR_SAY,isPuani,HIZ,HIZ_GUN,DEFTER_TAVAN,DEFTER_DK,COZ_TAVAN,cozListe,gunDefter,YENI,GUN_DK,BLOK,KAT,PROB_ONCE,yeniMi,isDk,harcanan,kalanIs,hizOn,hizHesap,bloklar,rapor,tekrarSay,defterHal,defterGun,defterBekleyen,defterListe,defterCevap,ARALAR};
