// B-202 Yönetici paneli (mock): dönem filtreleri, kişi filtresi, sayılar (kök kurum, FK hoca, arşiv/parça hariç demo), oUz (oneri kural a), tıklama yönlendirmeleri (pano yalnız kişi, haritada kurum),
// ☰ menü, realtime 300 ms debounce, CSV güçlü kaçış, yazdır, boş/yükleniyor/hata durumları, XSS, dar ekran tek sütun, eski şema.
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),J=x=>JSON.stringify(x);window.confirm=()=>true;window.print=()=>{window.__pr=(window.__pr||0)+1};
try{localStorage.removeItem('yoF')}catch(_){}
try{await w(700);
if(MODE==='old'){mnB.click();ok(mYon.hidden,'eski sema: menude Yonetici gizli');mnB.click();show('yonetici');ok(vYon.hidden&&!vPano.hidden,'eski sema: #yonetici panoya duser');
ok(J(yoHes({F:{},bg:'2026-11-29'}).P.map(p=>p.g))==='[0,0,0,0]','eski sema: bos veriyle hesap hatasiz');ok(J(oUz({F:{},KU:{},bg:'2026-11-29'}))==='[]','eski sema: oUz bos');
ok(yoDm({F:{x:{id:'x',tur:'demo',durum:'gerceklesti',created_at:'2026-11-02'}},bg:'2026-11-29'}).n===0,'eski sema: demo dönüşümü kurumsuz/fırsatsız hatasiz');
ok(yoHes({F:{x:{id:'x',durum:'gerceklesti',created_at:'2026-11-02',sorumlu:'Tuna'}},bg:'2026-11-29'}).g===1,'eski sema: kurumsuz/urunsuz faaliyet sayilir')}
else{const bg='2026-11-29';
// ---- Saf hesap ----
const KUt={A:{id:'A',il:'Ankara',ad:'Bilkent'},A1:{id:'A1',il:'Ankara',ad:'Bilkent YB',ust_id:'A'},B:{id:'B',il:'Ankara',ad:'Etlik'},C:{id:'C',il:'İstanbul',ad:'Cerrahpaşa'}},
KIt={h1:{id:'h1',kurum_id:'A1',ad:'Hoca 1'},h2:{id:'h2',kurum_id:'B',ad:'Hoca 2'}},Dt={Ankara:{s:'Tuna'},'İstanbul':{s:'Hakan'}},g=(id,o)=>Object.assign({id,tur:'ziyaret',durum:'gerceklesti'},o),Ft={};
[g('f1',{sorumlu:'Tuna',kurum_id:'A1',kisi_id:'h1',urunler:['Narcotrend'],gerceklesen_tarih:'2026-11-25T10:00:00'}),g('f2',{sorumlu:'Hakan',kurum_id:'B',kisi_id:'h2',tur:'demo',urunler:['Narcotrend','SafeLM'],gerceklesen_tarih:'2026-11-10'}),
g('f3',{sorumlu:'Tuna',kisi_id:'h2',gerceklesen_tarih:'2026-09-15'}),g('f4',{sorumlu:'Yıldırım',kurum_id:'C',gerceklesen_tarih:'2026-03-01'}),g('f5',{sorumlu:'Erkan',kurum_id:'A',gerceklesen_tarih:'2025-06-01'}),
g('f6',{sorumlu:'Tuna',durum:'planlandi',planlanan_tarih:'2026-11-20T09:00:00'}),g('f7',{sorumlu:'Tuna',durum:'planlandi',takip_tarihi:'2026-12-05'}),g('f8',{sorumlu:'Hakan',durum:'planlandi'}),g('f9',{sorumlu:'Tuna',durum:'iptal',planlanan_tarih:'2026-11-26'})].forEach(f=>Ft[f.id]=f);
const CHt={c1:{id:'c1',urun:'Narcotrend',parca_tipi:'monitor',durum:'demoda',kurum_id:'A',sorumlu:'Tuna'},c1p:{id:'c1p',parca_tipi:'modul',ust_id:'c1',durum:'demoda',kurum_id:'A'},c2:{id:'c2',parca_tipi:'monitor',durum:'demoda',arsiv_tarihi:'2026-11-01'},
c3:{id:'c3',urun:'Casibrain BR-100',parca_tipi:'monitor',durum:'sahada_kullanimda',kurum_id:'C',sorumlu:'Yıldırım'}},FKt={f1:['h2']},
H=(k,d)=>yoHes({F:Ft,KU:KUt,KI:KIt,CH:CHt,FK:FKt,k,d,bg}),S=V=>[V.g,V.ku,V.ho,V.ac,V.gc,V.dm].join(',');
ok(J(yoAr('h',bg))===J({A:'2026-11-23',Z:'2026-11-29'})&&J(yoAr('a',bg))===J({A:'2026-11-01',Z:'2026-11-30'})&&J(yoAr('3',bg))===J({A:'2026-08-30',Z:bg})&&J(yoAr('y',bg))===J({A:'2026-01-01',Z:'2026-12-31'}),'donem araliklari h/a/3/y');
ok(J(yoAr('h','2026-11-23'))===J({A:'2026-11-23',Z:'2026-11-29'})&&yoAr('a','2026-02-10').Z==='2026-02-28','pazartesi ve subat sonu');
ok(S(H('','a'))==='2,2,2,3,1,1','bu ay: gercek 2, kurum 2 (birim koke), hoca 2, acik 3, geciken 1, demo 1 (parca/arsiv haric): '+S(H('','a')));
ok(S(H('','h'))==='1,1,2,3,1,1','bu hafta: FK ile 2 hoca: '+S(H('','h')));ok(S(H('','3'))==='3,2,2,3,1,1','son 3 ay (kurumsuz faaliyet kisi kurumundan): '+S(H('','3')));ok(S(H('','y'))==='4,3,2,3,1,1','bu yil: '+S(H('','y')));
ok(S(H('Tuna','y'))==='2,2,2,2,1,1','kisi Tuna: '+S(H('Tuna','y')));ok(S(H('Hakan','a'))==='1,1,1,1,0,0','kisi Hakan: '+S(H('Hakan','a')));ok(H('Tuna','y').P.length===1&&H('Tuna','y').P[0].s==='Tuna','kisi filtresi tabloyu daraltir');
const P=H('','a').P,pt=P.find(p=>p.s==='Tuna'),pe=P.find(p=>p.s==='Erkan');ok(J(P.map(p=>p.s))===J(SOR),'tablo: 4 kisi');
ok(pt.g===1&&pt.a===2&&pt.gc===1&&pt.ku===1&&pt.son==='2026-11-25','Tuna satiri: '+J(pt));ok(pe.g===0&&pe.son==='2025-06-01','son faaliyet donemden bagimsiz: '+J(pe));
ok(J(H('','a').T)===J([['demo',1],['ziyaret',1]])&&J(H('','a').U)===J([['Narcotrend',2],['SafeLM',1]]),'tur ve urun dagilimi');ok(H('','3').U.some(([u,n])=>u==='_'&&n===1),'urunsuz faaliyet ayri kalem');
ok(J(H('','y').K.map(x=>x.k+':'+x.n))===J(['B:2','A:1','C:1']),'en cok faaliyet kurum sirasi: '+J(H('','y').K.map(x=>x.k+':'+x.n)));
const M=H('','a').M;ok(M.length===12&&M[0].a==='2025-12'&&M[11].a==='2026-11'&&M[11].n===2&&M.find(m=>m.a==='2026-09').n===1&&M.find(m=>m.a==='2026-03').n===1&&M.reduce((a,m)=>a+m.n,0)===4,'aylik egilim 12 ay, 12 ay disi sayilmaz');
ok(H('Tuna','h').M.reduce((a,m)=>a+m.n,0)===2,'aylik egilim kisi filtresine uyar, doneme uymaz');
const U=b=>oUz({F:Ft,KU:KUt,KI:KIt,CH:CHt,D:Dt,b,bg});ok(J(U('').map(x=>x.k))==='["C"]'&&U('')[0].gs===273&&/Casibrain/.test(U('')[0].u),'uzun suredir gidilmeyen cihazli: C 273 gun: '+J(U('')));
ok(J(U('Tuna'))==='[]'&&U('Yıldırım').length===1,'oUz kisisellestirme oHes ile ayni (il sorumlusu / cihaz sorumlusu)');
Ft.p1=g('p1',{sorumlu:'Hakan',kurum_id:'C',durum:'planlandi',planlanan_tarih:'2026-12-10'});ok(!U('').length,'ileri plan varsa listelenmez (kural a)');delete Ft.p1;
const oh=oHes({F:Ft,KU:KUt,KI:KIt,CH:CHt,D:Dt,b:'',bg}).find(o=>o.k==='C');ok(oh&&/son ziyaret 273 gün önce/.test(oh.N.join()),'oneri ile tutarli: '+(oh&&J(oh.N)));
ok(yoQ('=1+1')==='"\'=1+1"'&&yoQ(' +1')==='"\' +1"'&&yoQ('＝SUM(A1)')==='"\'＝SUM(A1)"'&&yoQ('\t@x')==='"\'\t@x"'&&yoQ('|cmd')==='"\'|cmd"'&&yoQ('-3')==='"\'-3"'&&yoQ(5)==='"5"'&&yoQ('a"b')==='"a""b"','CSV kacisi (=,+,tam genislik,sekme,|,")');
// Atanmamış satırı: sorumlusu boş/listede olmayan faaliyetler toplamı tutturur; kişi filtresinde yok
{const Fa=Object.assign({},Ft,{u1:g('u1',{sorumlu:null,gerceklesen_tarih:'2026-11-12'}),u2:g('u2',{sorumlu:'Eski Kişi',durum:'planlandi',planlanan_tarih:'2026-11-01'})}),V=yoHes({F:Fa,KU:KUt,KI:KIt,CH:CHt,FK:FKt,d:'a',bg}),pa=V.P.find(p=>p.s==='');
ok(pa&&pa.g===1&&pa.a===1&&pa.gc===1&&V.P.reduce((a,p)=>a+p.g,0)===V.g&&V.P.reduce((a,p)=>a+p.a,0)===V.ac,'Atanmamis satiri toplami tutturur: '+J(pa));ok(!yoHes({F:Fa,bg,d:'a',k:'Tuna'}).P.some(p=>!p.s)&&!H('','a').P.some(p=>!p.s),'Atanmamis yalniz gerektiginde')}
// ---- B-303 demo → satış dönüşümü (saf yoDm) ----
{const K2={A:{id:'A',il:'Ankara',ad:'Bilkent'},A1:{id:'A1',il:'Ankara',ad:'Bilkent YB',ust_id:'A'},B:{id:'B',il:'Ankara',ad:'Etlik'},C:{id:'C',il:'İstanbul',ad:'Cerrahpaşa'}},F2={},
a=(id,o)=>{F2[id]=Object.assign({id,durum:'gerceklesti'},o)},dm=(id,o)=>a(id,Object.assign({tur:'demo'},o)),op=(id,o)=>a(id,Object.assign({tur:'ziyaret'},o));
dm('d1',{sorumlu:'Tuna',kurum_id:'A1',urunler:['Narcotrend'],gerceklesen_tarih:'2026-03-10T10:00:00'});dm('d2',{sorumlu:'Hakan',kurum_id:'B',urunler:['Narcotrend','SafeLM'],gerceklesen_tarih:'2026-05-01'});
dm('d3',{sorumlu:'Tuna',kurum_id:'C',gerceklesen_tarih:'2026-06-01'});dm('d4',{sorumlu:'Tuna',kurum_id:'A',urunler:['Narcotrend'],gerceklesen_tarih:'2026-07-01'});dm('d5',{sorumlu:'Tuna',kurum_id:'A',urunler:['Narcotrend'],gerceklesen_tarih:'2025-12-01'});
dm('d6',{sorumlu:'Tuna',kurum_id:'B',urunler:['X'],durum:'planlandi',planlanan_tarih:'2026-08-01'});
const Y=(k,d,F)=>yoDm({F:F||F2,KU:K2,KI:{},CH:{},k,d:d||'y',bg});
ok(Y('').v===false&&Y('').n===4&&Y('').tk===0,'fırsat kartı yok: v=false, 4 vaka (ayni kok kurum+urun tek vaka, planli demo/donem disi sayilmaz): '+J([Y('').v,Y('').n]));
op('o1',{kurum_id:'A1',urunler:['Narcotrend'],firsat_asama:'kazanildi',gerceklesen_tarih:'2026-09-01'});op('o2',{kurum_id:'B',urunler:['Narcotrend'],firsat_asama:'ihale',teklif_tarihi:'2026-06-15',ihale_tarihi:'2026-10-01',gerceklesen_tarih:'2026-05-02'});
op('o3',{kurum_id:'B',urunler:['SafeLM'],firsat_asama:'kaybedildi',kayip_nedeni:' Fiyat ',gerceklesen_tarih:'2026-07-01'});op('o4',{kurum_id:'C',firsat_asama:'ihale',ihale_tarihi:'2027-06-02'});op('o5',{kurum_id:'C',firsat_asama:'kazanildi',gerceklesen_tarih:'2026-05-20'});
op('o6',{kurum_id:'C',firsat_asama:'teklif',teklif_tarihi:'2026-07-01',durum:'iptal'});op('o7',{kurum_id:'B',urunler:['SafeLM'],firsat_asama:'ilgi',gerceklesen_tarih:'2026-08-01'});op('o8',{kurum_id:'A',urunler:['SafeLM'],firsat_asama:'kazanildi',gerceklesen_tarih:'2026-09-01'});
const Vt=Y('');ok(Vt.v&&Vt.n===4&&Vt.tk===2&&Vt.kz===1&&Vt.kb===1,'toplam: 4 vaka, teklif 2 (kazanildi dahil), kazanildi 1, kaybedildi 1: '+J([Vt.n,Vt.tk,Vt.kz,Vt.kb]));
ok(J(Vt.U.map(x=>[x.u,x.n,x.tk,x.kz,x.kb]))===J([['Narcotrend',2,2,1,0],['SafeLM',1,0,0,1],['_',1,0,0,0]]),'urun bazinda: '+J(Vt.U.map(x=>[x.u,x.n,x.tk,x.kz,x.kb])));
ok(J(Vt.KN)===J([['Fiyat',1]]),'kayip nedeni dagilimi (kirpilir)');ok(yoPc(1,2)===50&&yoPc(1,3)===33&&yoPc(0,0)===0,'yuzde yardimcisi, sifira bolme yok');
ok(Y('').U.find(x=>x.u==='SafeLM').tk===0,'urun eslesmesi: baska urunun karti (o8 SafeLM kurum A, vaka yok) sayilmaz; ilgi asamasi teklif degil');
// 12 ay penceresi: d1 demosu 2026-03-10 → pencere 2027-03-10 dahil, 03-11 hariç; demodan once/ayni gun sayilmaz
F2.o1.gerceklesen_tarih='2027-03-10';ok(Y('').kz===1,'pencere sonu dahil');F2.o1.gerceklesen_tarih='2027-03-11';ok(Y('').kz===0&&Y('').tk===1,'pencere disi (12 ay + 1 gun) sayilmaz');
F2.o1.gerceklesen_tarih='2026-03-10';ok(Y('').kz===0,'ayni gun sayilmaz');F2.o1.gerceklesen_tarih='2026-03-09';ok(Y('').kz===0,'demodan once sayilmaz');F2.o1.gerceklesen_tarih='2026-09-01';ok(Y('').kz===1,'geri alindi');
ok(Y('','y').n===4&&Y('','a').n===0&&Y('','a').v===false,'donem filtresi: Kasim 2026 demo yok');
const Yt=Y('Tuna'),Yh=Y('Hakan');ok(J([Yt.n,Yt.tk,Yt.kz,Yt.kb])==='[2,1,1,0]','kisi Tuna (A|Narcotrend, C|_): '+J([Yt.n,Yt.tk,Yt.kz,Yt.kb]));
ok(J([Yh.n,Yh.tk,Yh.kz,Yh.kb])==='[2,1,0,1]'&&J(Yh.KN)===J([['Fiyat',1]]),'kisi Hakan: '+J([Yh.n,Yh.tk,Yh.kz,Yh.kb]));ok(Y('Erkan').n===0,'demosu olmayan kisi: 0');
F2.o3.kayip_nedeni='';ok(J(Y('').KN)===J([['Belirtilmemiş',1]]),'bos kayip nedeni "Belirtilmemiş"');
ok(yoDm({F:{},bg}).n===0&&yoDm({F:{},bg}).v===false&&yoDm({bg}).D.length===0,'bos veri hatasiz');
const C2={c1:{id:'c1',urun:'Narcotrend',parca_tipi:'monitor',durum:'demoda',kurum_id:'A1',sorumlu:'Tuna',demo_bitis:'2026-11-20'},c2:{id:'c2',urun:'SafeLM',durum:'demoda',kurum_id:'B',sorumlu:'Hakan',demo_bitis:'2026-12-05T00:00:00'},
c3:{id:'c3',durum:'demoda',kurum_id:'B',arsiv_tarihi:'2026-11-01'},c4:{id:'c4',urun:'Z',durum:'demoda',kurum_id:'C',sorumlu:'Hakan'},c5:{id:'c5',durum:'satildi',kurum_id:'A',demo_bitis:'2026-11-01'},c6:{id:'c6',parca_tipi:'modul',ust_id:'c1',durum:'demoda',kurum_id:'A'}},
Dm=k=>yoDm({F:F2,KU:K2,KI:{},CH:C2,k,bg}).D;
ok(J(Dm('').map(x=>[x.k,x.u,x.b,x.g]))===J([['A','Narcotrend','2026-11-20',true],['B','SafeLM','2026-12-05',false],['C','Z','',false]]),'demodaki cihazlar: kok kurum, bitise gore, gecmis isaretli, arsiv/parca/satildi haric, bitissiz sonda: '+J(Dm('')));
ok(Dm('Tuna').length===1&&Dm('Tuna')[0].ad==='Bilkent','cihaz kisi filtresi, kok kurum adi')}
// ---- Ekran ----
const t=bugun(),tg=ymd(czD(new Date(),-1));KU.yz={id:'yz',il:'Ankara',ad:'=HYPERLINK("x")',tur:'hastane'};KU.yx={id:'yx',il:'Ankara',ad:'<img src=x onerror=window.__x=1>',tur:'hastane'};
F.y1={id:'y1',tur:'ziyaret',durum:'gerceklesti',sorumlu:'Hakan',kurum_id:'k3',gerceklesen_tarih:t+'T09:00:00',created_at:t,urunler:['SafeLM']};F.y2={id:'y2',tur:'demo',durum:'gerceklesti',sorumlu:'Tuna',kurum_id:'yz',gerceklesen_tarih:t+'T10:00:00',created_at:t};
F.y3={id:'y3',tur:'ziyaret',durum:'gerceklesti',sorumlu:'Tuna',kurum_id:'yx',gerceklesen_tarih:t+'T11:00:00',created_at:t};F.y4={id:'y4',tur:'ziyaret',durum:'planlandi',sorumlu:'Hakan',kurum_id:'k3',planlanan_tarih:tg+'T09:00:00',created_at:tg};
if(typeof cInv==='function')cInv();
mnB.click();ok(!mYon.hidden,'menude Yonetici gorunur');mYon.click();await w(30);ok(!vYon.hidden&&vPano.hidden&&!pGeri.hidden&&location.hash==='#yonetici','Yonetici acilir, ← Pano gorunur, #yonetici');
// Tur 4: ilk açılış varsayılanı ben + Bu hafta; bu testler Herkes üzerinden
yoK.value='';yoD.value='y';yoD.dispatchEvent(new Event('change'));const bx=()=>[...yoI.querySelectorAll('.yoz .cbx b')].map(b=>b.textContent);
ok(bx().length===6&&+bx()[0]>=3,'6 ozet kutucugu: '+bx().join(','));ok(JSON.parse(localStorage.getItem('yoF'))[0]==='y','secim saklanir');
ok(yoI.querySelectorAll('tr.yor[data-s]').length===4&&yoI.querySelector('.yob .ybr b')&&/\d/.test(yoI.querySelector('.ybr b').textContent),'kisi tablosu 4 satir, cubuklarda sayi etiketi');
ok(yoI.querySelector('svg.yosv')&&yoI.querySelectorAll('svg.yosv rect').length===12&&yoI.querySelectorAll('svg.yosv text.yst').length===12,'aylik SVG 12 sutun + etiket');
ok(/Demo → satış dönüşümü/.test(yoI.textContent)&&/Şu an demoda olan cihazlar/.test(yoI.textContent)&&/Kayıp nedeni/.test(yoI.textContent),'Demo → satış bölümü gorunur');
{const c0=CRM;CRM=false;yoCiz();ok(/Kurum kayıtları alınamadığı için hesaplanamadı/.test(yoI.textContent),'CRM false: demo bolumu mesaj verir');CRM=c0;yoCiz()}
ok(!yoI.querySelector('img')&&!window.__x&&/<img src=x/.test(yoI.textContent),'XSS kacisi');ok(!/undefined|NaN/.test(yoI.textContent),'metinde undefined/NaN yok');
yoK.value='Erkan';yoD.value='h';yoK.dispatchEvent(new Event('change'));ok(/Bu dönemde kayıt yok/.test(yoI.textContent)&&yoI.querySelectorAll('tr.yor[data-s]').length===1,'bos donem: "Bu dönemde kayıt yok", tek kisi satiri');
yoK.value='';yoD.value='a';yoK.dispatchEvent(new Event('change'));
// Realtime 300 ms debounce
const g0=+bx()[0];__rt.faaliyetler({eventType:'INSERT',new:{id:'rt9',tur:'ziyaret',durum:'gerceklesti',sorumlu:'Tuna',kurum_id:'k4',gerceklesen_tarih:new Date().toISOString(),created_at:new Date().toISOString()}});
await w(120);ok(+bx()[0]===g0,'realtime: 300 ms dolmadan yeniden cizmez');await w(350);ok(+bx()[0]===g0+1,'realtime: debounce sonrasi guncel: '+g0+'→'+bx()[0]);
// CSV
let blob=null;const cu=URL.createObjectURL;URL.createObjectURL=b=>{blob=b;return'blob:x'};const ac=HTMLAnchorElement.prototype.click;let dn='';HTMLAnchorElement.prototype.click=function(){dn=this.download};
yoX.click();URL.createObjectURL=cu;HTMLAnchorElement.prototype.click=ac;const tx=blob?await blob.text():'',bom=blob?[...new Uint8Array(await blob.slice(0,3).arrayBuffer())].join():'';ok(bom==="239,187,191","CSV UTF-8 BOM");
ok(/^"Bölüm";"Kalem"/.test(tx)&&/"Özet";"Gerçekleşen faaliyet";"\d+"/.test(tx)&&/"Kişi";"Tuna"/.test(tx)&&/"Aylık";"\d{4}-\d{2}";/.test(tx),'CSV bolumleri: ozet, kisi, aylik: '+tx.slice(0,80));
ok(/"Demo dönüşümü";"Toplam";"\d+";/.test(tx),'CSV: Demo dönüşümü toplam satiri');
ok(tx.includes('"\'=HYPERLINK(""x"")"')&&!/;"=HYPERLINK/.test(tx),'CSV formul kacisi (kurum adi)');ok(/^yonetici-\d{4}-\d{2}-01_\d{4}-\d{2}-\d{2}\.csv$/.test(dn),'CSV dosya adi: '+dn);
// Kurumlar yüklenemedi (CRM false): sonsuz "yükleniyor" yok, hata + Tekrar dene; CSV'de bilinmeyen boş
{const c0=CRM,e0=kuErr,l0=loadC;CRM=false;kuErr='Kurumlar alınamadı: ağ';F.u9={id:'u9',tur:'ziyaret',durum:'gerceklesti',sorumlu:'',gerceklesen_tarih:t+'T08:00:00',created_at:t};yoCiz();
ok(!/Cihazlar yükleniyor/.test(yoI.textContent)&&yoI.querySelectorAll('[data-re="ku"]').length===2&&/Atanmamış/.test(yoI.textContent),'CRM false: hata + Tekrar dene, Atanmamis satiri');
let b2=null;const cu2=URL.createObjectURL,ac2=HTMLAnchorElement.prototype.click;URL.createObjectURL=b=>{b2=b;return'blob:x'};HTMLAnchorElement.prototype.click=function(){};yoX.click();URL.createObjectURL=cu2;HTMLAnchorElement.prototype.click=ac2;const t2=b2?await b2.text():'';
ok(/"Özet";"Ziyaret edilen kurum";""/.test(t2)&&/"Özet";"Görüşülen hoca";""/.test(t2)&&/"Kişi";"Tuna";"\d+";"\d+";"\d+";"";/.test(t2)&&/"Kişi";"Atanmamış"/.test(t2),'CSV: bilinmeyen bos, Atanmamis satiri');
let lc=0;loadC=async()=>{lc++;CRM=c0};yoI.querySelector('[data-re="ku"]').click();await w(30);ok(lc===1&&CRM===c0&&!yoI.querySelector('[data-re="ku"]'),'Tekrar dene loadC cagirir, panel duzelir');
loadC=l0;kuErr=e0;delete F.u9;yoCiz()}
// Yazdır
yoP.click();ok(document.body.classList.contains('yoPr')&&window.__pr===1,'Yazdir: print + yoPr');dispatchEvent(new Event('afterprint'));ok(!document.body.classList.contains('yoPr'),'afterprint temizler');
// Dar ekran tek sütun
ok(innerWidth>640||getComputedStyle(yoI.querySelector('.yog')).gridTemplateColumns.split(' ').length===1&&getComputedStyle(yoI.querySelector('.yoz')).gridTemplateColumns.split(' ').length===2,'dar ekran: tek sutun, kutucuk 2li');
// Kişi satırı → pano yalnız o kişi
// Tur 4: dar ekranda dokunuş ayrıntıyı açar (t4.js); burada masaüstü davranışı
YO.mb=0;yoI.querySelector('tr.yor[data-s="Hakan"]').click();YO.mb=null;await w(50);const cols=()=>[...pnC.querySelectorAll('.pcol')].map(c=>c.dataset.s);
ok(!vPano.hidden&&vYon.hidden&&PN.so==='Hakan'&&J(cols())==='["Hakan"]'&&!pnSo.hidden&&pnSo.textContent==='Yalnız Hakan ✕'&&/\(1\)/.test(pnFB.textContent),'kisi satiri → panoda yalniz Hakan: '+J(cols()));
pnSo.click();await w(20);ok(!PN.so&&cols().length>=4&&pnSo.hidden,'cip ile kisi filtresi kalkar');
show('yonetici');await w(20);PN.so='Tuna';pnFx.click();ok(!PN.so,'filtre temizle kisi filtresini de kaldirir');show('yonetici');await w(20);
// Klavye: Enter
const kr=yoI.querySelector('tr.yor[data-k="k3"]');ok(!!kr,'en cok faaliyet listesinde k3');kr.focus();kr.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));await w(80);
ok(!vMap.hidden&&HM.k==='k3'&&!hK.hidden&&/Bilkent/.test(hK.querySelector('h2').textContent),'kurum satiri (Enter) → haritada hastane karti');
show('yonetici');await w(20);const ur=yoI.querySelectorAll('tr.yor[data-k]');ok(ur.length>=2,'kurum satirlari tiklanabilir: '+ur.length);
// Yükleniyor / hata
const fa=FA,fe=faErr;FA=null;yoCiz();ok(/yükleniyor/.test(yoI.textContent)&&yoX.disabled,'yukleniyor durumu, Excel kapali');
FA=false;faErr='Faaliyetler alınamadı: ağ';yoCiz();ok(yoI.querySelector('[role=alert]')&&yoI.querySelector('[data-re="fa"]'),'hata durumu + Tekrar dene');FA=fa;faErr=fe;yoCiz();ok(!yoX.disabled,'geri doner');
show('pano');await w(30);ok(vYon.hidden&&location.hash!=='#yonetici','← Pano')}
}catch(e){ok(0,'hata '+e.message+' '+e.stack)}
ok(!__err.length,'konsol hatasi yok: '+__err.join(' | '));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
