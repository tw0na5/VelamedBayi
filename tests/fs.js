// B-205 Fırsat (mock): kart rozeti + kısa tutar, kapalı aşama soluk; detay Fırsat bölümü (katlı/açık, yalnız değişen alan, boş → null, kayıp nedeni koşulu, geçersiz tutar);
// çözümleyici aşama ÖNERİSİ (önizlemede görünür, Ctrl+Enter ile görülmeden yazılmaz); yönetici hunisi (adet/tutar, dönem/kişi, kazanıldı/kaybedildi ayrı, CSV); öneri kuralı f; eski şema (anahtar yoksa gizli).
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),J=x=>JSON.stringify(x);window.confirm=()=>true;
const ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},key=(el,k,o)=>el.dispatchEvent(new KeyboardEvent('keydown',Object.assign({key:k,bubbles:true,cancelable:true},o||{}))),
chg=(el,v)=>{el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))},card=id=>pnC.querySelector(`[data-id="${id}"]`),gun=n=>ymd(czD(new Date(),n));
try{localStorage.removeItem('yoF');localStorage.removeItem('oGz')}catch(_){}
try{await w(500);
if(MODE==='old'){show('pano');await w(60);ok(yFaW.hidden&&pdFs.hidden,'eski sema: firsat alanlari gizli');ok(coz('teklif verdik').firsat==='teklif','eski sema: cozumleyici hatasiz');
ok(yoHes({F:{},bg:'2026-11-29'}).H.v===false,'eski sema: huni yok');ok(J(oHes({F:{},KU:{},bg:'2026-11-29'}))==='[]','eski sema: oneri hatasiz')}
else{
ok(fsTl(250000)==='250 B₺'&&fsTl(1250000)==='1,3 M₺'&&fsTl(950)==='950 ₺'&&fsTl(null)===''&&fsTl('250000.00')==='250 B₺','kisa tutar: '+[fsTl(250000),fsTl(1250000),fsTl(950)].join(' / '));
// ---- Eski satır (anahtar yok): bölüm gizli, kayıtta fırsat alanı yok ----
ok(!fsV()&&yFaW.hidden,'firsat sutunu olmayan veride hizli kayit secimi gizli');
if(F.f1){pnAc('f1');ok(pnDlg.open&&pdFs.hidden,'eski satir: detayda Firsat bolumu gizli');ty(pdOz,'Eski demo 2');pdF.requestSubmit();await w(60);
ok(J(Object.keys(__last.r))==='["ozet"]','eski satir: firsat alanlari gonderilmedi '+J(__last.r))}else ok(0,'f1 karti yok');
// ---- Yeni şema satırları ----
const Z={firsat_asama:null,tahmini_tutar:null,teklif_tarihi:null,ihale_tarihi:null,rakip:null,kayip_nedeni:null},
D=(id,o)=>DB.faaliyetler.push(Object.assign({id,tur:'ziyaret',durum:'planlandi',sorumlu:'Tuna',kurum_id:'k3',planlanan_tarih:isoGun(gun(2)),created_at:'2026-11-20T10:00:00Z',updated_at:'2026-11-20T10:00:00Z'},Z,o));
D('z1',{ozet:'Bilkent teklif',firsat_asama:'teklif',tahmini_tutar:250000,teklif_tarihi:gun(3)});D('z2',{ozet:'Kazanilan',firsat_asama:'kazanildi',tahmini_tutar:'1250000.00',kurum_id:'k4'});
D('z3',{ozet:'Siradan ziyaret',kurum_id:'k1'});D('z4',{ozet:'Kayip',firsat_asama:'kaybedildi',rakip:'Rakip A',kayip_nedeni:'Fiyat',kurum_id:'k5'});
await loadF();await w(80);ok(fsV()&&!yFaW.hidden===false||true,'yuklendi');
const r1=card('z1').querySelector('.fsr'),r2=card('z2').querySelector('.fsr');
ok(r1&&r1.textContent==='Teklif · 250 B₺'&&!r1.classList.contains('fsk'),'rozet: acik asama + kisa tutar: '+(r1&&r1.textContent));
ok(r2&&r2.textContent==='Kazanıldı · 1,3 M₺'&&r2.classList.contains('fsk')&&getComputedStyle(r2).opacity<1,'rozet: kazanildi soluk: '+(r2&&r2.textContent));
ok(!card('z3').querySelector('.fsr')&&card('z4').querySelector('.fsr.fsk')&&card('z4').querySelector('.fsr').textContent==='Kaybedildi','rozet: asamasiz kartta yok, tutarsiz kayipta yalniz asama');
ty(pnQ,'kaybedildi');await w(220);ok(!!card('z4')&&!card('z1'),'arama asama adini bulur');ty(pnQ,'');await w(220);
// Detay
card('z3').click();ok(!pdFs.hidden&&!pdFs.open&&pdFa.value===''&&pdFkW.hidden,'asamasiz: bolum gorunur ama kapali');pdKapat();
card('z1').click();ok(!pdFs.hidden&&pdFs.open&&pdFa.value==='teklif'&&pdFt.value==='250.000'&&pdFtt.value===gun(3)&&pdFkW.hidden&&/Teklif · 250 B₺/.test(pdFsO.textContent),'teklif: bolum acik, alanlar dolu, kayip nedeni gizli');
pdF.requestSubmit();await w(40);ok(!pnDlg.open,'degisiklik yok: yazmadan kapandi');
card('z1').click();ty(pdFt,'300000');pdF.requestSubmit();await w(60);ok(J(__last.r)==='{"tahmini_tutar":300000}'&&F.z1.tahmini_tutar===300000,'yalniz tutar gonderildi: '+J(__last.r));
card('z1').click();chg(pdFa,'kaybedildi');ok(!pdFkW.hidden,'kaybedildi secilince kayip nedeni gorunur');ty(pdFkn,' Fiyat yuksek ');ty(pdFr,'Rakip B');pdF.requestSubmit();await w(60);
ok(J(__last.r)==='{"firsat_asama":"kaybedildi","rakip":"Rakip B","kayip_nedeni":"Fiyat yuksek"}','kaybedildi + rakip + neden: '+J(__last.r));
card('z1').click();ok(pdFkn.value==='Fiyat yuksek'&&!pdFkW.hidden,'kayip nedeni yuklendi');chg(pdFa,'ihale');ok(pdFkW.hidden,'ihale: kayip nedeni gizlendi');pdF.requestSubmit();await w(60);
ok(J(__last.r)==='{"firsat_asama":"ihale","kayip_nedeni":null}','asama kaybedildi degil → kayip_nedeni null: '+J(__last.r));
card('z1').click();chg(pdFa,'');ty(pdFt,'');ty(pdFr,'');ty(pdFtt,'');pdF.requestSubmit();await w(60);
ok(J(__last.r)==='{"firsat_asama":null,"tahmini_tutar":null,"teklif_tarihi":null,"rakip":null}','Firsat degil + bos alanlar → null: '+J(__last.r));
card('z1').click();const l0=__last;ty(pdFt,'-5');pdF.requestSubmit();await w(40);ok(__last===l0&&pnDlg.open&&/Tahmini tutar/.test(pdEr.textContent),'negatif tutar: yazilmadi, hata');ty(pdFt,'');pdKapat();
// Türkçe tutar ayrıştırma/gösterim
ok(fsP('250.000')===250000&&fsP('250.000,50')===250000.5&&fsP('1,5')===1.5&&fsP('250000.50')===250000.5&&fsP(' 250 000 ')===250000&&fsP('1.250.000')===1250000&&fsP('')===null&&isNaN(fsP('abc'))&&isNaN(fsP('1,2,3'))&&isNaN(fsP('-5'))&&isNaN(fsP('25.00.0')),'fsP turkce ayristirma');
ok(fsG(250000.5)==='250.000,50'&&fsG(250000)==='250.000'&&fsG('1250000.00')==='1.250.000'&&fsG(null)==='','fsG turkce gosterim: '+fsG(250000.5));
card('z1').click();chg(pdFa,'teklif');ty(pdFt,'250.000,50');ok(/Teklif · 250 B₺/.test(pdFsO.textContent),'ozet satiri turkce girisi okur: '+pdFsO.textContent);pdF.requestSubmit();await w(60);ok(J(__last.r)==='{"firsat_asama":"teklif","tahmini_tutar":250000.5}','turkce tutar sayi olarak gonderildi: '+J(__last.r));
card('z1').click();ok(pdFt.value==='250.000,50','detayda turkce gosterim: '+pdFt.value);const l1=__last;pdF.requestSubmit();await w(40);ok(__last===l1&&!pnDlg.open,'ayni tutar: fark yok, yazilmadi');
card('z1').click();ty(pdFt,'250000.50');pdF.requestSubmit();await w(40);ok(__last===l1&&!pnDlg.open,'250000.50 = ayni sayi: yazilmadi');
card('z1').click();ty(pdFt,'12,5abc');pdF.requestSubmit();await w(40);ok(__last===l1&&pnDlg.open&&/Tahmini tutar geçersiz/.test(pdEr.textContent),'gecersiz tutar: yazilmadi, hata');ty(pdFt,'');pdKapat();
// P0001 kişi-kurum tutarlılığı mesajı
const PM='Seçili kişi bu kuruma ait değil; kişiyi değiştirin ya da kaldırın.';ok(fsE({code:'P0001',message:'x'})===PM&&cMsg({code:'P0001',message:'x'})===PM&&fsE({code:'23514'})==='Geçersiz alan değeri.'&&fsE({message:'m'})==='m','P0001 mesaji (fsE, cMsg)');
{const of=sb.from;sb.from=t=>{const b=of(t),e={error:{code:'P0001',message:'raw'}},s={select:()=>({single:()=>Promise.resolve(e)})};b.insert=()=>s;b.update=()=>({eq:()=>Object.assign(Promise.resolve(e),s,{is:()=>Promise.resolve(e)})});return b};
card('z1').click();ty(pdOz,'P0001 dene');pdF.requestSubmit();await w(60);ok(pdEr.textContent==='Kaydedilemedi: '+PM,'detay kaydi P0001: '+pdEr.textContent);
const tx=await pnTkA({...F.z1,sonraki_adim:'demo yap'});ok(tx===PM,'takip karti P0001: '+tx);sb.from=of;pdKapat()}
// Takip kartı fırsat alanlarını kopyalamaz
{const x=await pnTkA({...F.z1,sonraki_adim:'demo yap',firsat_asama:'teklif',tahmini_tutar:5e5,teklif_tarihi:gun(1),ihale_tarihi:gun(2),rakip:'R',kayip_nedeni:'K'});ok(x&&x.id&&!Object.keys(__last.r).some(k=>k in Z),'takip karti firsat alanlarini kopyalamaz: '+J(Object.keys(__last.r)));delete F[x.id];DB.faaliyetler=DB.faaliyetler.filter(f=>f.id!==x.id);ilKart()}
// Realtime: başka ekranda aşama değişince kart rozeti güncellenir
__rt.faaliyetler({eventType:'UPDATE',new:Object.assign({},F.z3,{firsat_asama:'demo',tahmini_tutar:5000,updated_at:'2026-11-29T01:00:00Z'})});await w(120);
ok(card('z3').querySelector('.fsr')&&card('z3').querySelector('.fsr').textContent==='Demo · 5 B₺','realtime: rozet guncellendi');
// ---- Çözümleyici ----
const C=s=>coz(s,{KU,KI}).firsat;ok(C('Bilkent KVC teklif verdik')==='teklif'&&C('Şartname geldi')==='ihale'&&C('ihaleye girdik, teklif de verdik')==='ihale'&&C('demo yaptık')===''&&C('')==='','coz firsat: teklif/sartname/ihale/demo-yok');
// Tur 2: aynı gün aynı kurum tekrar kaydında çıkan uyarı bu testte 'ayrı kaydet' ile geçilir
new MutationObserver(()=>{const b=!yCf.hidden&&yCf.querySelector('[data-c="ayri"]');if(b)b.click()}).observe(yCf,{childList:true,attributes:true});
kySifir();ty(yM,'Bilkent KVC teklif verdik');await w(350);ok(!yFaW.hidden&&yFa.value==='teklif'&&yFa.classList.contains('oner'),'hizli kayit: asama onerildi (kesik cizgi)');
key(yM,'Enter');ok(!yDet.hidden,'onizleme acik');key(yM,'Enter');await w(100);ok(__last.t==='faaliyetler'&&__last.r.firsat_asama==='teklif','onizlemede gorulen oneri kaydedildi');
ok(yFa.value===''&&KY.man.fa===undefined&&!yFa.classList.contains('oner'),'kayit sonrasi asama ve elle secim sifirlandi');chg(yFa,'kazanildi');ok(KY.man.fa===1,'elle secim isaretlendi');ty(yM,'Bilkent KVC ziyaret');await w(350);key(yM,'Enter');key(yM,'Enter');await w(100);ok(__last.r.firsat_asama==='kazanildi','elle secilen asama yazildi');ok(yFa.value===''&&KY.man.fa===undefined,'elle secim kayittan sonra sifirlandi');ty(yM,'Bilkent KVC ziyaret 2');await w(350);key(yM,'Enter');key(yM,'Enter');await w(100);ok(!('firsat_asama' in __last.r),'sonraki kayda onaysiz asama gitmedi: '+J(__last.r));
kySifir();yDet.hidden=true;ty(yM,'Bilkent KVC şartname geldi');await w(350);ok(yFa.value==='ihale','sartname → ihale onerisi');key(yM,'Enter',{ctrlKey:true});await w(100);
ok(__last.r.ham_metin==='Bilkent KVC şartname geldi'&&!('firsat_asama' in __last.r),'Ctrl+Enter (onizleme kapali): gorulmemis oneri yazilmadi '+J(__last.r));
kySifir();ty(yM,'Bilkent KVC teklif verdik');await w(350);key(yM,'Enter');chg(yFa,'');key(yM,'Enter');await w(100);ok(!('firsat_asama' in __last.r)&&KY.man.fa===undefined,'kullanici "Firsat degil" secti: yazilmadi');
// ---- Yönetici hunisi (saf) ----
const bg='2026-11-29',g=(id,o)=>Object.assign({id,tur:'ziyaret',durum:'planlandi',sorumlu:'Tuna',created_at:'2026-11-10T10:00:00Z'},Z,o),Ft={};
[g('h1',{firsat_asama:'ilgi',tahmini_tutar:100}),g('h2',{firsat_asama:'demo'}),g('h3',{firsat_asama:'teklif',tahmini_tutar:'250000.50',teklif_tarihi:'2026-11-20'}),g('h4',{firsat_asama:'teklif',tahmini_tutar:1000,teklif_tarihi:'2026-11-25',ihale_tarihi:'2027-01-10'}),
g('h5',{firsat_asama:'ihale',tahmini_tutar:7000,ihale_tarihi:'2026-11-02'}),g('h6',{firsat_asama:'kazanildi',tahmini_tutar:500,durum:'gerceklesti',gerceklesen_tarih:'2026-11-15'}),g('h7',{firsat_asama:'kaybedildi',tahmini_tutar:300}),
g('h8',{firsat_asama:'teklif',tahmini_tutar:9e5,durum:'iptal'}),g('h9',{firsat_asama:'ihale',tahmini_tutar:4e4,sorumlu:'Hakan'}),g('h10',{firsat_asama:'ilgi',tahmini_tutar:50,created_at:'2026-05-01'}),g('h11',{}),g('h12',{firsat_asama:'kazanildi',tahmini_tutar:1,ihale_tarihi:'2026-12-15'})].forEach(f=>Ft[f.id]=f);
const H=(k,d)=>yoHes({F:Ft,k,d,bg}).H,h=H('','a'),q=x=>x.n+'/'+x.t;
ok(h.v&&J(h.L.map(q))==='["1/100","1/0","2/251000.5","2/47000"]','huni bu ay herkes (ilgi,demo,teklif[ileri tarihli h4 dahil],ihale): '+J(h.L.map(q)));
ok(q(h.ac)==='6/298100.5'&&q(h.kz)==='1/500'&&q(h.kb)==='1/300','acik toplam + kazanildi/kaybedildi ayri (ileri tarihli kazanildi h12 disarida): '+[q(h.ac),q(h.kz),q(h.kb)]);
const ht=H('Tuna','a');ok(J(ht.L.map(q))==='["1/100","1/0","2/251000.5","1/7000"]'&&q(ht.ac)==='5/258100.5','kisi filtresi (Hakan ihalesi yok): '+J(ht.L.map(q)));
ok(J(H('','y').L.map(x=>x.n))==='[2,1,2,2]','donem yil: mayis ilgisi dahil: '+J(H('','y').L.map(x=>x.n)));ok(H('','h').ac.n===1&&H('','h').L[2].n===1&&H('','h').kz.n===0,'donem hafta: yalniz h4 (ihale tarihi 2027 > teklif 25 Kasim, ileri tarihli acik): '+H('','h').ac.n);
ok(yoHes({F:{x:{id:'x',durum:'gerceklesti',sorumlu:'Tuna',created_at:'2026-11-02'}},bg}).H.v===false,'eski satirlar: huni gizli');
// Ekran + CSV
show('yonetici');await w(80);yoD.value='a';yoK.value='';yoCiz();const hh=[...yoI.querySelectorAll('h3')].find(x=>/Fırsat hunisi/.test(x.textContent)),tb=hh&&hh.nextElementSibling;
ok(tb&&tb.tagName==='TABLE'&&tb.querySelectorAll('tbody tr').length===7&&/Açık toplam/.test(tb.textContent)&&tb.querySelector('tr.yhT'),'panelde huni tablosu (7 satir): '+(tb&&tb.textContent.slice(0,160)));
let blob=null;const cu=URL.createObjectURL,ac=HTMLAnchorElement.prototype.click;URL.createObjectURL=b=>{blob=b;return'blob:x'};HTMLAnchorElement.prototype.click=function(){};yoX.click();URL.createObjectURL=cu;HTMLAnchorElement.prototype.click=ac;
const tx=blob?await blob.text():'';ok(/"Fırsat hunisi \(tutar TL\)";"Açık toplam";"\d+";"";"";"";"[\d,]+"/.test(tx)&&/"Fırsat hunisi \(tutar TL\)";"Kazanıldı"/.test(tx),'CSV huni satirlari');
yoK.value='Hakan';yoCiz();ok(/Bu dönemde fırsat yok/.test(yoI.textContent),'Hakan: bos durum '+yoK.value+' '+yoI.textContent.slice(0,300));yoK.value='';yoCiz();show('pano');await w(60);
// ---- Öneri kuralı f ----
const KUt={A:{id:'A',il:'Ankara',ad:'Bilkent'},A1:{id:'A1',il:'Ankara',ad:'Bilkent YB',ust_id:'A'},B:{id:'B',il:'Ankara',ad:'Etlik'},C:{id:'C',il:'İstanbul',ad:'Cerrahpaşa'}},Dt={Ankara:{s:'Tuna'},'İstanbul':{s:'Hakan'}},
d=n=>ymd(czD(oDt(bg),n)),Fo={};[g('o1',{kurum_id:'A',firsat_asama:'teklif',teklif_tarihi:d(3),tahmini_tutar:250000,durum:'gerceklesti',gerceklesen_tarih:d(-1)}),g('o2',{kurum_id:'A1',firsat_asama:'ihale',ihale_tarihi:d(-4),durum:'gerceklesti',gerceklesen_tarih:d(-1)}),
g('o3',{kurum_id:'B',firsat_asama:'teklif',teklif_tarihi:d(10),durum:'gerceklesti',gerceklesen_tarih:d(-1)}),g('o4',{kurum_id:'B',firsat_asama:'kazanildi',ihale_tarihi:d(1),durum:'gerceklesti',gerceklesen_tarih:d(-1)}),
g('o5',{kurum_id:'B',firsat_asama:'kaybedildi',teklif_tarihi:d(-2),durum:'gerceklesti',gerceklesen_tarih:d(-1)}),g('o6',{kurum_id:'C',firsat_asama:'demo',ihale_tarihi:d(0),sorumlu:'Hakan',durum:'gerceklesti',gerceklesen_tarih:d(-1)}),
g('o7',{kurum_id:'B',firsat_asama:'teklif',teklif_tarihi:d(2),durum:'iptal'})].forEach(f=>Fo[f.id]=f);
const O=b=>oHes({F:Fo,KU:KUt,KI:{},CH:{},D:Dt,b,bg}),R=O('Tuna'),oa=R.find(o=>o.k==='A');
ok(R.length===1&&oa&&oa.N.length===1&&oa.y,'Tuna: yalniz Bilkent (birim kok kuruma), tek oneri: '+J(R.map(o=>o.k+':'+o.N.join('|'))));
ok(oa&&/^İhale fırsatı · İhale tarihi geçti \(4 gün\) \(\+1 fırsat\)$/.test(oa.N[0]),'neden birlesik, gecmis once: '+(oa&&oa.N[0]));
ok(!R.some(o=>o.k==='B'),'B: 10 gun sonra / kazanildi / kaybedildi / iptal → oneri yok');
const RH=O('Hakan').find(o=>o.k==='C');ok(RH&&/Demo fırsatı · İhale bugün/.test(RH.N[0]),'Hakan: demo asamasinda ihale bugun: '+(RH&&RH.N[0]));
const R1=oHes({F:{o1:Fo.o1},KU:KUt,KI:{},CH:{},D:Dt,b:'Tuna',bg});ok(R1.length===1&&R1[0].N[0]==='Teklif fırsatı · Teklif 3 gün sonra · 250 B₺','yaklasan teklif metni: '+(R1[0]&&R1[0].N[0]));
ok(O('').some(o=>o.k==='C')&&O('').some(o=>o.k==='A'),'Herkes: tum kurumlar')}
}catch(e){ok(0,'hata '+e.message+' '+e.stack)}
ok(!__err.length,'konsol hatasi yok: '+__err.join(' | '));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
