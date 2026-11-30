// Tur 3 (GERI_BILDIRIM hakan/tuna 2026-11-30-2): çok satır varsayılanı, gün adı/gelecek kip/dün, kurum eşitliği, dokunmatik Enter, çift kayıt + ekip, ekip sayımı, KVKK, tür, rapor metni.
// ?ml3 / ?ek: yalnız ekran görüntüsü durumu kurar (çoklu önizleme + satır kurum düzeltme; kart detayında ekip çipleri)
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},Q=location.search,ls=()=>{try{localStorage.removeItem('vbMl')}catch(_){}};
const now=new Date(2026,10,30,10),c0=()=>({KU,KI,now}),kur=()=>{if(KU.e1)return;KU.e1={id:'e1',il:'Ankara',ad:'Etlik Şehir Hastanesi',tur:'hastane'};KU.e2={id:'e2',il:'Ankara',ad:'Etlik KVC',tur:'hastane',ust_id:'e1'};DB.kurumlar.push(KU.e1,KU.e2)},
HK="etlik kvc X hocaya ek cihaz istiyor mu sorulacak\nEtlik solusyon teslimati\nEtlik agri monitoru sensor degisimi\ndepodan sensor alinacak\nofis kase imza",
TN="2026-09-16: Bilkent KVC rutin kontrol yapıldı.\nHija hoca ile görüşüldü, birkaç sorusu vardı, yardımcı oldum.\n2 sensör bırakıldı, tutanak alındı.",
hk=(id,ku,s,x)=>{const f=Object.assign({id,tur:'demo',durum:'gerceklesti',kurum_id:ku,sorumlu:s,ekip:null,ozet:id+' kaydi',gerceklesen_tarih:new Date().toISOString(),created_at:new Date().toISOString(),updated_at:'U0'},x||{});DB.faaliyetler.push(JSON.parse(JSON.stringify(f)));F[id]=f;return f};
try{ls();await w(400);
if(Q==='?ml3'){kur();show('kayit');await w(60);kySifir();yS.value='Hakan';ty(yM,HK);await w(400);yOnz.click();await w(30);yMl.querySelector('[data-mk="4"]').click();await w(30);return}
if(Q==='?ek'){hk('fh','k3','Hakan',{ekip:['Tuna']});show('pano');await w(60);pnCiz();await w(60);pnAc('fh');return}
// ---- 2/3/4: gün adı, gelecek kip (varsayılan yarın), dün ----
let r=coz('Salı Bilkent KVC rutin kontrol',c0());ok(r.durum==='planlandi'&&r.plan==='2026-12-01'&&!r.pv,'gun adi basli satir planli, bu haftaki sali '+r.durum+' '+r.plan);
r=coz('Pazartesi Ankara Şehir teslim',c0());ok(r.durum==='planlandi'&&r.plan==='2026-11-30','bugunun gun adi: bugun (tur 4) '+r.plan);
r=coz('1. Çarşamba Bilkent KVC Narcotrend demo',c0());ok(r.durum==='planlandi'&&r.plan==='2026-12-02','madde numarali gun adi '+r.plan);
r=coz('Salı günü demo yaptım',c0());ok(r.durum==='gerceklesti','gun adi + gecmis ek: gerceklesti');
r=coz('ek cihaz istiyor mu sorulacak',c0());ok(r.durum==='planlandi'&&r.plan==='2026-12-07'&&r.pv===7,'sorulacak: plan, varsayilan 7 gun (tur 4) '+r.plan);
r=coz('lma alimi ne oldu ogrenilecek',c0());ok(r.durum==='planlandi'&&r.plan==='2026-12-07','ogrenilecek: plan, 7 gun (tur 4)');
r=coz('depodan sensör alınacak',c0());ok(r.durum==='planlandi'&&r.pv===1,'alinacak: plan');
r=coz('Bilkent KVC yarın gidilecek',c0());ok(r.plan==='2026-12-01'&&!r.pv,'acik tarih varsa varsayilan isareti yok');
r=coz('dün Bilkent KVC demo yaptım',c0());ok(r.durum==='gerceklesti'&&r.gt==='2026-11-29','dun: gerceklesti, tarih dun '+r.gt);
r=coz('önceki gün Ankara Şehir ziyaret',c0());ok(r.durum==='gerceklesti'&&r.gt==='2026-11-28','onceki gun '+r.gt);
r=coz('Bilkent KVC demo yaptım',c0());ok(!r.gt,'dun yoksa gt yok');
// ---- 9: KVKK ----
ok(!kvH('2026-09-16 08:30 Bilkent KVC rutin kontrol')&&!kvH('Bilkent 12 15 20 30 50 sensör sayıldı')&&!kvH('16.09.2026 08:30 ziyaret')&&!kvH('Seri BR-1001, lot 123 456 789'),'kvkk: tarih/saat/kisa sayi dizisi alarm vermez');
ok(kvH('0532 123 45 67 aradı')&&kvH('(0532) 123-45-67')&&kvH('5321234567')&&kvH('+90 532 123 45 67')&&kvH('TC 12345678901')&&kvH('hasta Ali bey'),'kvkk: telefon/TC/hasta yakalanir');
ok(!kvH('01234567890')&&!kvH('0312 123 45 67'),'kvkk: 0 ile baslayan 11 hane TC degil, sabit hat (5xx degil) sayilmaz');
// ---- 10: tür ----
ok(coz('ofis kase imza',c0()).tur==='diger'&&coz('depodan sensör alınacak',c0()).tur==='diger','kurumsuz ofis/depo: diger');
ok(coz('Ofiste toplantı, ziyaret planı görüşüldü',c0()).tur!=='diger','kurumsuz ama ziyaret/gorusme sozu: diger degil');
if(MODE!=='old')ok(coz('Ankara Şehir rutin',c0()).tur==='ziyaret','kurumlu varsayilan ziyaret');
ok(coz('Bilkent hocaya 2 sensor degistirdim',c0()).tur==='teknik_servis'&&coz('Etlik agri monitoru sensor degisimi',c0()).tur==='teknik_servis','degistirdim/degisimi: teknik servis');
ok(coz('bilkent sehir hastanesi cihazi hocanin yanina biraktim',c0()).tur==='teslim','araya 2 kelime: teslim');
// ---- 5: kurum eşitliği (ust_id ağacı) ----
kur();r=coz('Etlik solusyon teslimati',c0());ok(r.kurum.length===1&&r.kurum[0]==='e1','Etlik → ana hastane '+r.kurum);
r=coz('Etlik KVC sensör değişimi',c0());ok(r.kurum.length===1&&r.kurum[0]==='e2','Etlik KVC → birim '+r.kurum);
r=coz('Bilkent ziyaret',c0());if(MODE!=='old')ok(r.kurum.length===1&&r.kurum[0]==='k3','tek aday bozulmadi');
// ---- 1: çok satır varsayılanı ----
const V=t=>{const L=mlS(t);return mlV(L,L.map(x=>mlR(x,'Tuna')))};
ok(V(TN)===0,'Tuna gunluk notu (tarihle baslayan) tek kart');ok(V(HK)===1,'Hakan 5 is (farkli kurum) ayri');
ok(V('- teklif hazırla\n- numune gönder\n- fatura')===1&&V('09:00 Bilkent\n14:00 Ankara Şehir')===1,'madde/saat basli: ayri');
ok(V('Salı Bilkent KVC rutin kontrol\nÇarşamba Bilkent KVC Narcotrend demo\nPerşembe Ankara Şehir teslim')===1,'gun adi basli: ayri');
ok(V('Bilkent KVC demo yaptım\nHija hoca memnun kaldı\nhaftaya tekrar')===0,'ayni kurum ardisik satirlar: tek');
try{localStorage.setItem('vbMl','1')}catch(_){}ok(V('Bilkent KVC demo yaptım\nHija hoca memnun kaldı')===1&&V(TN)===0,'son secim (cok) zayif durumu ezer, tarihli not tek kalir');
try{localStorage.setItem('vbMl','0')}catch(_){}ok(V(HK)===0&&V('- a işi\n- b işi')===1,'son secim (tek) zayif durumu ezer, madde isareti ayri kalir');ls();
const P3=mlS('Salı Bilkent KVC rutin kontrol\nofis kase imza').map(x=>mlR(x,'Tuna'));ok(P3[0].durum==='planlandi'&&P3[0]._p&&P3[1].durum==='planlandi'===false&&P3[1].tur==='diger','satir: gun adi plan, ofis diger');
if(MODE==='old'){ok(FA===false,'eski sema FA=false; saf fonksiyonlar calisir')}
else{show('kayit');await w(60);
// UI: geçiş düğmeleri + hatırlama
kySifir();yS.value='Hakan';ty(yM,HK);await w(400);yOnz.click();await w(30);const R=()=>[...yMl.querySelectorAll('.mlr')],tb=v=>yMl.querySelector(`[data-mt="${v}"]`);
ok(KY.ml&&KY.ml.length===5&&R().length===5&&tb('cok').getAttribute('aria-pressed')==='true'&&tb('tek').getAttribute('aria-pressed')==='false','Hakan 5 satir: varsayilan ayri, gecis dugmesi');
ok(/Etlik Şehir Hastanesi/.test(R()[1].textContent)&&/Etlik KVC/.test(R()[0].textContent)&&/Plan: 1 hafta sonra \(varsayılan\)/.test(R()[0].textContent)&&/Plan: yarın \(varsayılan\)/.test(R()[3].textContent)&&/Teknik servis/.test(R()[2].textContent)&&/Diğer/.test(R()[4].textContent),'satir cipleri: Etlik ana, plan yarin, servis, diger '+R().map(x=>x.textContent).join(' | '));
tb('tek').click();let lv='';try{lv=localStorage.getItem('vbMl')}catch(_){}ok(!KY.ml&&lv==='0'&&yKay.textContent==='Kaydet','tek secimi hatirlandi (localStorage 0)');tb('cok').click();ls();
// satır başı kurum düzeltme
yMl.querySelector('[data-mk="4"]').click();await w(30);const mi=yMl.querySelector('.mlki');ok(mi&&document.activeElement===mi,'kurum cipine tiklayinca combo acildi');
ty(mi,'ibni');await w(20);const op=yMl.querySelector('.mlke .cbo');ok(op&&/İbni Sina/.test(op.textContent),'combo arama sonucu');op.click();await w(30);ok(/İbni Sina/.test(R()[4].textContent)&&!yMl.querySelector('.mlki')&&KY.mk['ofis kase imza']==='k1','satir kurumu degisti');
yMl.querySelector('[data-mk="4"]').click();await w(20);yMl.querySelector('[data-mk0="4"]').click();await w(20);ok(/Kurumsuz/.test(R()[4].textContent)&&KY.mk['ofis kase imza']===null,'Kurumsuz secimi');
yMl.querySelector('[data-mk="4"]').click();await w(20);ty(yMl.querySelector('.mlki'),'ibni');await w(20);yMl.querySelector('.mlke .cbo').click();await w(20);
const n0=DB.faaliyetler.length;yKay.click();await w(100);const A=window.__last.r;
ok(Array.isArray(A)&&A.length===5&&DB.faaliyetler.length===n0+5&&A[4].kurum_id==='k1'&&A[1].kurum_id==='e1'&&A[0].durum==='planlandi'&&A[0].planlanan_tarih&&A.every(o=>!Object.keys(o).some(k=>k[0]==='_')),'5 satir eklendi, elle kurum yazildi, gecici alanlar yok '+JSON.stringify(A[4]));
yGeri.click();await w(60);ok(DB.faaliyetler.length===n0,'geri al');kySifir();
// Tuna günlük notu: varsayılan tek kart → tek kayıt
ty(yM,TN);await w(400);yOnz.click();await w(30);ok(!KY.ml&&/Tek kart olarak eklenecek/.test(yMl.textContent)&&yKay.textContent==='Kaydet','Tuna notu onizlemede tek kart');kySifir();
// ---- 6: dokunmatik Enter ----
yDet.hidden=true;yOnz.hidden=false;ty(yM,'Bilkent KVC demo yaptım');KY.dok=true;let ev=new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true});yM.dispatchEvent(ev);
ok(!ev.defaultPrevented&&yDet.hidden,'dokunmatik: Enter varsayilan (yeni satir), onizleme/kayit yok');
KY.dok=false;ev=new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true});yM.dispatchEvent(ev);ok(ev.defaultPrevented&&!yDet.hidden,'masaustu: Enter onizleme');KY.dok=null;kySifir();yDet.hidden=true;yOnz.hidden=false;
// ---- 4 (UI): dün → gerceklesen_tarih dün ----
kySifir();yS.value='Tuna';ty(yM,'dün Ege Klinik demo yaptım');await w(400);yOnz.click();ok(/Yaptım · /.test(yYap.textContent),'Yaptim dugmesinde dunun tarihi');yKay.click();await w(80);ok(ymd(new Date(window.__last.r.gerceklesen_tarih))===ymd(czD(new Date(),-1)),'dun kaydi: gerceklesen_tarih dun');
// ---- 7: çift kayıt ----
hk('fm','k1','Tuna');ok(!kyCi({durum:'gerceklesti',kurum_id:'k1',sorumlu:'Tuna'}),'kendi kaydi: uyari yok');
const fh=hk('fh','k3','Hakan');ok(kyCi({durum:'gerceklesti',kurum_id:'k3',sorumlu:'Tuna'}).g.id==='fh','baskasinin kaydi: uyari');
ok(!kyCi({durum:'gerceklesti',kurum_id:'k3',sorumlu:'Tuna',gerceklesen_tarih:czD(new Date(),-1).toISOString()}),'dunku satir bugunku kayitla eslesmez');
kySifir();yS.value='Tuna';const T='Bilkent KVC Hija hoca ile görüştüm';ty(yM,T);await w(400);yOnz.click();yKay.click();await w(40);ok(!yCf.hidden&&/Hakan da/.test(yCf.textContent),'tek kart: panel');
yCf.querySelector('[data-c="ekle"]').click();await w(80);const dh=()=>DB.faaliyetler.find(f=>f.id==='fh');
ok(JSON.stringify(dh().ekip)==='["Tuna"]'&&dh().notlar===`[+Tuna: ${T}]`&&Object.keys(window.__last.r).sort().join()==='ekip,notlar'&&JSON.stringify(F.fh.ekip)==='["Tuna"]','ekle: ekip ∪ {Tuna} + not, Birlikte satiri yok '+JSON.stringify(dh()));
ok(!kyCi({durum:'gerceklesti',kurum_id:'k3',sorumlu:'Tuna'}),'ekibinde oldugu kayit tekrar sormaz');
// çoklu: iki farklı başka-sorumlu kaydı
hk('fy','k1','Hakan');kySifir();yS.value='Yıldırım';ty(yM,'İbni Sina ziyaret yaptım\nBilkent KVC demo yaptım\nEge Klinik ziyaret yaptım');await w(400);yOnz.click();await w(20);
const n1=DB.faaliyetler.length;yKay.click();await w(60);ok(!yCf.hidden&&yCf.querySelectorAll('.cfL li').length===2&&/2 satırı onların kaydına ekle/.test(yCf.textContent),'coklu: panel 2 satir '+yCf.textContent);
yCf.querySelector('[data-c="vaz"]').click();await w(30);ok(DB.faaliyetler.length===n1&&/Eklenmedi/.test(yErr.textContent),'coklu vazgec');
yKay.click();await w(60);yCf.querySelector('[data-c="ekle"]').click();await w(150);
ok(JSON.stringify(dh().ekip)==='["Tuna","Yıldırım"]'&&JSON.stringify(DB.faaliyetler.find(f=>f.id==='fy').ekip)==='["Yıldırım"]'&&DB.faaliyetler.length===n1+1&&window.__last.r.length===1&&window.__last.r[0].kurum_id==='k2'&&/1 iş eklendi\. 2 satır/.test(yOkM.textContent),'coklu ekle: 2 kayda ekip, kalan 1 yeni kart '+yOkM.textContent);
// ---- 8: ekip sayımı ----
const W=rpPzt(new Date());ok(rpVeri(W,'Tuna').H.some(f=>f.id==='fh')&&!rpVeri(W,'Erkan').H.some(f=>f.id==='fh'),'rapor kisi filtresi ekibi sayar');
const yo=x=>yoHes({F:x,KU,KI}).P.find(p=>p.s==='Tuna').g,F2=Object.assign({},F,{fh:Object.assign({},F.fh,{ekip:null})});ok(yo(F)===yo(F2)+1&&yoHes({F,KU,KI,k:'Yıldırım'}).g>=2,'yonetici kisi tablosu/filtresi ekibi sayar');
F.fh.takip_tarihi=bugun();F.fh.sonraki_adim='Ekip takibi X';kyTk();ok(/Ekip takibi X/.test(yTkL.textContent),'Takiplerim ekip kaydini gosterir');
show('pano');await w(60);PN.so='Tuna';pnCiz();const kc=pnC.querySelector('section[data-s="Tuna"] [data-id="fh"]');ok(kc&&/\+Tuna/.test(kc.textContent),'pano yalniz Tuna: ekip karti Tuna sutununda, +Tuna etiketi');PN.so='';pnCiz();
ok(/\+Tuna/.test((pnC.querySelector('[data-id="fh"] .pek')||{}).textContent||''),'kart uzerinde +Tuna');
pnAc('fh');const ch=()=>[...document.querySelectorAll('#pdEk [data-e]')];ok(!pdEkW.hidden&&ch().length===3&&ch().find(b=>b.dataset.e==='Tuna').getAttribute('aria-pressed')==='true'&&!ch().some(b=>b.dataset.e==='Hakan'),'detay: Birlikte cipleri (sorumlu haric), secili Tuna');
ch().find(b=>b.dataset.e==='Erkan').click();pdKy.click();await w(80);ok(JSON.stringify(window.__last.r.ekip)==='["Tuna","Yıldırım","Erkan"]'&&JSON.stringify(dh().ekip)==='["Tuna","Yıldırım","Erkan"]','ekip duzenlendi ve kaydedildi '+JSON.stringify(window.__last.r));
F.fz={id:'fz',tur:'ziyaret',durum:'planlandi',sorumlu:'Tuna',ozet:'eski sema satiri'};DB.faaliyetler.push(Object.assign({},F.fz));pnAc('fz');ok(pdEkW.hidden,'eski sema (ekip anahtari yok): cipler gizli');pdOz.value='eski sema satiri 2';pdKy.click();await w(60);ok(window.__last.r&&!('ekip' in window.__last.r),'eski sema: ekip gonderilmez');if(pnDlg.open)pnDlg.close();delete F.fz;DB.faaliyetler=DB.faaliyetler.filter(f=>f.id!=='fz');
// ---- 11: rapor metni ----
RP.sm=0;rpSo.value='';show('rapor');await w(60);ok(rpSo.value==='Tuna','rapor kisi filtresi varsayilani Ben');
rpSo.value='';RP.w=W;hk('fk','','Tuna',{kurum_id:null,tur:'diger'});const t=rpMetin(),Vr=rpVeri(W,'');ok(/\nTür: /.test(t)&&/Demo \d/.test(t),'metinde tur sayilari '+t.split('\n')[2]);
const H=t.split('\n').filter(x=>/^\*/.test(x)&&!/Takip|Gerçekleşmemiş/.test(x));ok(/Kurum belirtilmemiş/.test(H[H.length-1]),'Kurum belirtilmemis en sonda');
const nm=Vr.gr.filter(g=>g.ad).map(g=>g.L.length);ok(nm.every((n,i)=>!i||nm[i-1]>=n),'kurumlar faaliyet sayisina gore '+nm);
ok(/Hakan \+ Tuna, Yıldırım, Erkan/.test(t),'metinde ekip');
const mt=me.textContent;me.textContent='baskasi';RP.sm=0;rpSo.value='';rpAc();ok(rpSo.value==='','ben() bossa Tumu');me.textContent=mt;}
// ---- 12: iterasyon 6 ekip: pano sürükle (aynı sütun yazmaz, ekip görünümünden onay), yönetici demo, öneri, Excel (eski şemada atlanır) ----
if(MODE!=='old'){show('pano');await w(60);hk('fe','k1','Hakan',{ekip:['Tuna'],durum:'planlandi',tur:'ziyaret',planlanan_tarih:bugun()});PN.so='Tuna';pnCiz();await w(30);const cd=()=>pnC.querySelector('[data-id="fe"]'),dt=new DataTransfer(),c0e=cd();window.__last=null;
const oc=window.confirm;let cm=null,cr=false;window.confirm=m=>{cm=m;return cr};
if(c0e){c0e.dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer:dt}));c0e.closest('section').dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt}));await w(60)}
ok(c0e&&F.fe.sorumlu==='Hakan'&&!window.__last&&cm===null,'ekip gorunumunde ayni sutuna birakma: sorumlu degismez, yazim yok');
await pnSor('fe','Yıldırım','Tuna');ok(cm==='Bu kartın sorumlusu Hakan; sorumluyu Yıldırım yapmak istiyor musunuz?'&&F.fe.sorumlu==='Hakan'&&!window.__last,'ekip gorunumunden baska sutun: onay, vazgecince degismez '+cm);
cr=true;cm=null;await pnSor('fe','Yıldırım','Tuna');ok(cm&&F.fe.sorumlu==='Yıldırım'&&window.__last&&window.__last.r.sorumlu==='Yıldırım','onaylayinca sorumlu degisir');
cm=null;await pnSor('fe','Hakan','Yıldırım');ok(cm===null&&F.fe.sorumlu==='Hakan','gercek sorumlunun karti: onaysiz tasinir');cm=null;await pnSor('fe','Tuna','Hakan');ok(cm===null&&F.fe.sorumlu==='Hakan','ekipteki kisiye birakma: yazim yok');
window.confirm=oc;PN.so='';pnCiz();
const dF={d1:{id:'d1',tur:'demo',durum:'gerceklesti',kurum_id:'k1',sorumlu:'Hakan',ekip:['Tuna'],urunler:[],gerceklesen_tarih:'2026-11-20T10:00:00Z'}};
ok(yoDm({F:dF,KU,KI,k:'Tuna',bg:'2026-11-30'}).n===1&&yoDm({F:dF,KU,KI,k:'Yıldırım',bg:'2026-11-30'}).n===0,'yonetici demo donusumu kisi filtresi ekibi sayar');
const oF={o1:{id:'o1',tur:'ziyaret',durum:'planlandi',kurum_id:'k1',sorumlu:'Hakan',ekip:['Tuna'],planlanan_tarih:'2026-11-20'}},oA=oTop({F:oF,KU,KI,b:'Tuna',bg:'2026-11-30'}).A[oKk(KU,'k1')];
ok(oA&&oA.ben&&oA.gec.length===1,'oneri: ekip uyesi icin ben bayragi ve gecikmis');ok(!oTop({F:oF,KU,KI,b:'Yıldırım',bg:'2026-11-30'}).A[oKk(KU,'k1')].gec.length,'oneri: ekipte olmayan icin gecikmis yok');
show('rapor');await w(60);rpSo.value='';RP.w=rpPzt(new Date());rpCiz();const ou=URL.createObjectURL;let xb=null;URL.createObjectURL=b=>{xb=b;return'blob:x'};rpX.click();URL.createObjectURL=ou;const xt=xb?await xb.text():'';ok(/"Hakan \+ Tuna, Yıldırım, Erkan"/.test(xt),'Excel sorumlu sutunu ekibi yazar');}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
ls();L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
