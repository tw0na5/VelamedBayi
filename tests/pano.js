// Pano (ana ekran, mock): açılış, sütun=kişi, zaman grupları, tamamlananlar katlı, ⚠ yalnız açık kartta, arama tamamlananı bulur, yazıp ekle → doğru sütun,
// detay düzenleme (yalnız değişen alan), ✓ tamamla + takip kartı + geri al, sürükle → sorumlu, öneri onayı (kurum bağla, benzer kişi seçimi, yeni kişi), menü, klavye, XSS, eski şema.
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),J=x=>JSON.stringify(x);
const ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},key=(el,k)=>el.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));
const col=s=>pnC.querySelector(`.pcol[data-s="${s}"]`),card=id=>pnC.querySelector(`[data-id="${id}"]`),gun=n=>ymd(czD(new Date(),n)),iso=n=>isoGun(gun(n));
window.confirm=()=>true;
try{await w(400);
if(MODE==='old'){ok(FA===false&&!vMap.hidden&&vPano.hidden,'eski sema: haritaya duser');show('pano');await w(60);ok(!vPano.hidden&&/yok/.test(pnC.textContent)&&!pnC.querySelector('.pcol'),'eski sema: pano mesaj '+pnC.textContent);
mnB.click();ok(!mnL.hidden&&mCihaz.hidden&&mRapor.hidden,'eski sema: menude cihaz/rapor gizli');mnK(0);sel('Ankara');ok(!!document.getElementById('kurs'),'il paneli calisiyor')}
else{ok(!vPano.hidden&&vMap.hidden&&vCihaz.hidden&&vRapor.hidden&&pGeri.hidden&&!location.hash,'acilis = pano');ok(!document.querySelector('.tabs')&&!document.getElementById('vDogrula'),'sekmeler/dogrula ekrani yok');
const D=(id,o)=>DB.faaliyetler.push(Object.assign({id,tur:'ziyaret',durum:'planlandi',sorumlu:'Tuna',created_at:'2026-11-01T10:00:00Z',updated_at:'2026-11-01T10:00:00Z'},o));
D('a1',{planlanan_tarih:iso(-2),kurum_id:'k1',urunler:['Casibrain BR-100'],ozet:'Gecikmis demo',dogrulama_gerekli:true,dogrulama_notu:'tamam işareti yok'});
D('a2',{planlanan_tarih:iso(0),ozet:'Bugunku ziyaret',kurum_id:'k4'});D('a5',{planlanan_tarih:iso(30),ozet:'Sonraki ay',sorumlu:'Yıldırım'});D('a4',{ozet:'Tarihsiz is',sorumlu:'Erkan',kurum_id:'k2'});
D('c1',{durum:'gerceklesti',gerceklesen_tarih:iso(-5),ozet:'Yeni tamamlanan',dogrulama_gerekli:true,dogrulama_notu:'x'});D('c2',{durum:'gerceklesti',gerceklesen_tarih:'2020-03-01T09:00:00Z',ozet:'Eski Zeta kurulum',sorumlu:'Hakan'});
D('d1',{ozet:'Gazi gorusme',dogrulama_gerekli:true,dogrulama_notu:'planlanan tarih: yaklaşık; kurum adayı: Gazi; il adayı: Ankara'});
D('d2',{ozet:'Ibni sina',kurum_id:'k1',dogrulama_gerekli:true,dogrulama_notu:'kişi adayı: Işık hoca'});D('d3',{ozet:'Bilkent',kurum_id:'k3',dogrulama_gerekli:true,dogrulama_notu:'kişi adayı: Veli hoca; KVKK: içerik kontrol edilmeli'});
D('x1',{ozet:'<img src=x onerror="window.__x=1">',sorumlu:'Hakan',kaynak_url:'javascript:alert(1)'});D('t1',{ozet:'Trello kart',sorumlu:'Hakan',kaynak:'trello',kaynak_url:'https://trello.com/c/abc'});
for(let i=0;i<1436;i++)D('b'+i,{durum:'iptal',sorumlu:'Hakan',ozet:'Toplu '+i,created_at:'2019-01-01T00:00:00Z',gerceklesen_tarih:'2019-01-01T00:00:00Z'});
D('s1',{ozet:'Silinecek',kurum_id:'k2',sorumlu:'Erkan'});
await loadF();await w(80);ok(DB.faaliyetler.length>1436&&Object.keys(F).length===DB.faaliyetler.length&&!!F.b1435,'K1: 1000 satir sinirinda sayfali yukleme, hepsi geldi: '+Object.keys(F).length+'/'+DB.faaliyetler.length);
const S=[...pnC.querySelectorAll('.pcol')].map(e=>e.dataset.s);ok(J(S)===J(['Tuna','Yıldırım','Hakan','Erkan']),'sutunlar kisi, ben ilk: '+J(S));
ok(/\(ben\)/.test(col('Tuna').querySelector('h3').textContent)&&/5 açık/.test(col('Tuna').querySelector('h3').textContent),'sutun basligi acik sayisi: '+col('Tuna').querySelector('h3').textContent);
const gh=s=>[...col(s).querySelectorAll('.pgh')].map(h=>h.firstChild.textContent.trim());ok(gh('Tuna')[0]==='Gecikmiş'&&gh('Tuna').includes('Bugün')&&gh('Tuna').includes('Tarihsiz'),'Tuna gruplari '+J(gh('Tuna')));
ok(J(gh('Yıldırım'))==='["Sonra"]'&&J(gh('Erkan'))==='["Tarihsiz"]','Sonra / Tarihsiz gruplari');ok(card('a1').classList.contains('gec')&&!!card('a1').querySelector('.late'),'gecikmis kart kirmizi rozet');
ok(!!card('a1').querySelector('.uc.u0')&&/İbni Sina/.test(card('a1').textContent),'kart: urun cipi + kurum');
ok(!card('c1')&&!card('c2')&&!card('f1'),'tamamlananlar varsayilan cizilmez');const tb=col('Tuna').querySelector('.ptam');ok(tb&&/son 30 gün\) · 1$/.test(tb.textContent)&&tb.getAttribute('aria-expanded')==='false','katli tamamlanan (30 gun, eski yok): '+(tb&&tb.textContent));
tb.click();await w(10);ok(!!card('c1')&&!card('f1'),'tamamlanan acildi');ok(!!card('a1').querySelector('.pkw')&&!card('c1').querySelector('.pkw')&&!card('d1').querySelector('.pkw')===false,'⚠ acik kartta var, tamamlananda yok');
ok(pnC.querySelectorAll('.pkw').length===4,'⚠ sayisi (a1,d1,d2,d3): '+pnC.querySelectorAll('.pkw').length);ok(!window.__x&&!pnC.querySelector('img'),'XSS ozet kacirildi');
ty(pnQ,'zeta');await w(220);ok(!!card('c2')&&!card('a1')&&/aramada 1 kart/.test(pnSt.textContent),'arama eski tamamlanani bulur');ty(pnQ,'işik');await w(220);ok(!!card('f1')&&!card('a2'),'arama kisi adi aksansiz + eski kayit');ty(pnQ,'');await w(220);ok(!card('c2')&&!!card('a2'),'arama temizlendi');
// Filtre
pnFB.click();ok(!pnF.hidden,'filtre acildi');pnFu.value='Casibrain BR-100';pnFu.onchange();ok(!!card('a1')&&!card('a2')&&/\(1\)/.test(pnFB.textContent),'urun filtresi');pnFx.click();
pnFb.checked=true;pnFb.onchange();ok(pnC.querySelectorAll('.pcol').length===1&&col('Tuna'),'sadece benim');pnFx.click();ty(pnFk,'ege');ok(!!card('a4')&&!card('a1'),'kurum filtresi');pnFx.click();pnFB.click();
// B-202 düzeltme: yalnız X açıkken sayaçlar o kişiye göre; "Sadece benim" ile çakışırsa kapanır, çipte bilgi
{const na=s=>+((col(s).querySelector('h3 small')||{}).textContent||'0').replace(/\D/g,'');PN.so='Hakan';pnCiz();const nh=na('Hakan');ok(new RegExp('^'+nh+' açık iş').test(pnSt.textContent),'yalniz Hakan: sayac '+nh+': '+pnSt.textContent);
PN.bn=true;pnFb.checked=true;pnCiz();ok(!PN.bn&&!pnFb.checked&&J([...pnC.querySelectorAll('.pcol')].map(c=>c.dataset.s))==='["Hakan"]'&&/Sadece benim kapatıldı/.test(pnSo.textContent),'so+bn cakisma: bn kapandi, pano bos degil: '+pnSo.textContent);
pnFb.checked=true;pnFb.onchange();ok(PN.bn&&!PN.so&&pnSo.hidden&&col('Tuna')&&pnC.querySelectorAll('.pcol').length===1,'sonradan Sadece benim secilirse yalniz X kalkar');pnFx.click();ok(!/kapatıldı/.test(pnSo.textContent)&&!PN.so,'temizle')}
// Yazıp ekle
ok(yDet.hidden&&!yOnz.hidden,'onizleme kapali');ty(yM,"Bilkent KVC'de Hija hocayla görüştüm, Casibrain demo, haftaya ara");key(yM,'Enter');
ok(!yDet.hidden&&KY.ku==='k3'&&KY.ki==='p2'&&KY.ur.has('Casibrain BR-100')&&yTur.value==='demo'&&yS.value==='Tuna','Enter -> onizleme alanlari dolu');key(yM,'Enter');await w(80);
const y1=__last.r;ok(__last.t==='faaliyetler'&&y1.sorumlu==='Tuna'&&y1.kurum_id==='k3'&&y1.durum==='gerceklesti','eklendi (sorumlu ben)');const n1=KY.son;
ok(yDet.hidden&&!yM.value&&!!card(n1)&&col('Tuna').contains(card(n1)),'kart Tuna sutununda (tamamlanan acik)');
ty(yM,"Yarın Ankara Şehir'de Ahmet hoca ile Narcotrend demo yapacağım");key(yM,'Enter');yS.value='Hakan';yS.dispatchEvent(new Event('change'));ok(KY.durum==='planlandi'&&!!yPlT.value,'planla + tarih onerildi');yKay.click();await w(80);
ok(__last.r.sorumlu==='Hakan'&&col('Hakan').contains(card(KY.son))&&!!card(KY.son).querySelector('.today,.pill'),'planli kart Hakan sutununa');KY.sM=0;
// Detay paneli: düzenleme
card('a2').click();ok(pnDlg.open&&pdOz.value==='Bugunku ziyaret'&&pdKu.value==='Ankara Şehir Hastanesi'&&!pdTm.hidden,'detay acildi');pdOz.value='Bugun ziyaret (guncel)';pdOz.dispatchEvent(new Event('input',{bubbles:true}));
pdF.requestSubmit();await w(80);ok(J(Object.keys(__last.r))==='["ozet"]'&&F.a2.ozet==='Bugun ziyaret (guncel)'&&!pnDlg.open,'yalniz degisen alan kaydedildi');
ok(document.activeElement===card('a2'),'kapaninca odak karta doner');
// Tamamla + takip kartı + geri al
card('a2').click();pdSn.value='Teklif gönder';pdTk.value=gun(7);pdSn.dispatchEvent(new Event('input',{bubbles:true}));pdTkC.checked=true;pdTm.click();await w(120);
const tk=Object.values(F).find(f=>f.ozet==='Teklif gönder'&&f.durum==='planlandi');ok(F.a2.durum==='gerceklesti'&&!!F.a2.gerceklesen_tarih&&F.a2.sonraki_adim==='Teklif gönder','tamamlandi (+ form alanlari)');
ok(tk&&tk.sorumlu==='Tuna'&&tk.kurum_id==='k4'&&pTr(tk.planlanan_tarih)===gun(7),'takip karti acildi '+J(tk));ok(/Takip kartı açıldı/.test(tsM.textContent)&&!tsG.hidden,'mesaj + geri al');
tsG.click();await w(100);ok(F.a2.durum==='planlandi'&&!F[tk.id]&&!DB.faaliyetler.some(f=>f.id===tk.id),'geri al: durum + takip karti silindi');pdX.click();
// Hızlı ✓ kart üzerinde
card('a5').querySelector('.pkok').click();await w(60);ok(F.a5.durum==='gerceklesti'&&J(Object.keys(__last.r).sort())==='["durum","gerceklesen_tarih"]','kart uzerinde hizli ✓');
// Sürükle-bırak
{const dt=new DataTransfer();card('a4').dispatchEvent(new DragEvent('dragstart',{dataTransfer:dt,bubbles:true}));col('Tuna').dispatchEvent(new DragEvent('dragover',{dataTransfer:dt,bubbles:true,cancelable:true}));
col('Tuna').dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true}));await w(60);ok(F.a4.sorumlu==='Tuna'&&J(__last.r)==='{"sorumlu":"Tuna"}'&&col('Tuna').contains(card('a4')),'surukle -> sorumlu Tuna')}
card('a4').click();ok(pdSo.value==='Tuna','mobil: detayda sorumlu');pdSo.value='Erkan';pdSo.dispatchEvent(new Event('change',{bubbles:true}));pdF.requestSubmit();await w(80);ok(F.a4.sorumlu==='Erkan'&&col('Erkan').contains(card('a4')),'detaydan sorumlu degisti');
// Öneri: kurum bağla
card('d1').click();ok(!pdDg.hidden&&/Kurum: Gazi\?/.test(pdDg.textContent),'kurum onerisi gorunur');const bk=pdDg.querySelector('[data-o="ku"][data-id="k6"]');ok(!!bk,'Bagla: Gazi Universitesi');
bk.click();await w(80);ok(F.d1.kurum_id==='k6'&&/\[kurum onaylandı: Gazi Üniversitesi Hastanesi, tuna, \d{4}-\d\d-\d\d\]$/.test(F.d1.dogrulama_notu)&&F.d1.dogrulama_gerekli===false,'kurum baglandi + iz + dogrulama kapandi');
ok(pdKu.value==='Gazi Üniversitesi Hastanesi'&&!/Kurum: Gazi\?/.test(pdDg.textContent),'panel guncellendi');pdX.click();await w(20);ok(!card('d1').querySelector('.pkw'),'⚠ kalkti');
// Öneri: kişi — benzer kişi seçimi (otomatik birleştirme yok)
const nk=DB.kisiler.length;card('d2').click();pdDg.querySelector('[data-o="ki"]').click();await w(10);const ks=pdDg.querySelectorAll('[data-o="kis"]');
ok(ks.length===1&&ks[0].dataset.id==='p1'&&DB.kisiler.length===nk&&!F.d2.kisi_id,'benzer kisi secime sunuldu, otomatik baglanmadi');ks[0].click();await w(80);
ok(F.d2.kisi_id==='p1'&&/\[kişi onaylandı: Dr\. Işık/.test(F.d2.dogrulama_notu)&&DB.kisiler.length===nk&&F.d2.dogrulama_gerekli===false,'mevcut kisi secildi, yeni kisi eklenmedi '+J([F.d2.kisi_id,F.d2.dogrulama_notu,F.d2.dogrulama_gerekli,DB.kisiler.length,nk,pdEr.textContent]));pdX.click();
// Öneri: yeni kişi + KVKK
card('d3').click();pdDg.querySelector('[data-o="ki"]').click();await w(10);ok(!pdDg.querySelector('[data-o="kis"]')&&document.getElementById('pdKsA').value==='Veli','benzer yok, ad onerildi (hoca atildi)');
pdDg.querySelector('[data-o="kin"]').click();await w(100);const yk=DB.kisiler.find(p=>p.ad==='Veli');ok(yk&&yk.kurum_id==='k3'&&F.d3.kisi_id===yk.id&&F.d3.dogrulama_gerekli===true,'yeni kisi kaydedildi, KVKK bekliyor '+J([yk,F.d3.kisi_id,pdEr.textContent,pdDg.textContent]));
pdDg.querySelector('[data-o="kv"]').click();await w(80);ok(F.d3.dogrulama_gerekli===false&&/KVKK kontrol edildi/.test(F.d3.dogrulama_notu),'KVKK onayi -> dogrulama kapandi');pdX.click();
// Diğer: Trello bağlantısı, güvensiz URL, kurum geçmişi
card('t1').click();ok(!pdLk.hidden&&pdLk.href==='https://trello.com/c/abc','trello baglantisi');pdX.click();card('x1').click();ok(pdLk.hidden&&!pdLk.getAttribute('href'),'javascript: url gosterilmez');pdX.click();
card('d2').click();ok(/Eski demo/.test(pdGc.textContent)&&/Gecikmis demo/.test(pdGc.textContent)&&pdGc.querySelectorAll('.fti').length<=10,'kurum gecmisi');pdGc.querySelector('.fti').click();ok(pnDlg.open&&PN.id!=='d2','gecmisten karta gecis');pdX.click();
// Klavye
card('a1').focus();key(card('a1'),'Enter');ok(pnDlg.open&&PN.id==='a1'&&document.activeElement===pdOz,'Enter ile kart acilir, odak formda');pnDlg.dispatchEvent(new Event('cancel',{cancelable:true}));await w(10);ok(!pnDlg.open&&document.activeElement===card('a1'),'Esc kapatir, odak karta '+J([pnDlg.open,document.activeElement.className,document.activeElement.id]));
// Menü: Harita, Cihazlar, Rapor ve dönüş
mnB.click();ok(!mnL.hidden&&!mCihaz.hidden&&!mRapor.hidden&&mnB.getAttribute('aria-expanded')==='true','menu acildi');mnL.querySelector('[data-v="map"]').click();
ok(!vMap.hidden&&vPano.hidden&&!pGeri.hidden&&!leg.hidden&&location.hash==='#harita'&&mnL.hidden,'harita acildi');sel('Ankara');kuAc='k1';ilKur();ok(/açık/.test(kurs.textContent),'il paneli acik isler');
pGeri.click();ok(!vPano.hidden&&vMap.hidden&&leg.hidden&&!location.hash,'← Pano');mnB.click();mCihaz.click();ok(!vCihaz.hidden&&vPano.hidden&&location.hash==='#cihaz','cihazlar acildi');pGeri.click();
mnB.click();mRapor.click();ok(!vRapor.hidden&&vPano.hidden&&location.hash==='#rapor','rapor acildi');ty(pnQ,'zeta');await w(220);ok(!vPano.hidden&&!!card('c2'),'aramaya yazinca panoya doner');ty(pnQ,'');await w(200);
show('board');ok(!vPano.hidden&&vBoard.hidden,'eski board adi panoya gider');show('kayit');ok(!vPano.hidden,'eski kayit adi panoya gider');
// Ö1 Sil: 700 ms içinde ikinci tıklama yok sayılır, 4 sn zamanlayıcı, geri al aynı id ile geri ekler
{const c0=DB.faaliyetler.find(f=>f.id==='s1').created_at;card('s1').click();pdSil.click();pdSil.click();await w(20);ok(!!F.s1&&/tekrar/.test(pdSil.textContent),'sil: hizli cift tiklama yok sayildi');
PN.sl-=800;pdSil.click();await w(30);ok(!F.s1&&!DB.faaliyetler.some(f=>f.id==='s1')&&!tsG.hidden&&!pnDlg.open,'sil: ikinci tiklama sildi, geri al gorunur');
tsG.click();await w(80);const g=DB.faaliyetler.find(f=>f.id==='s1');ok(g&&F.s1&&g.ozet==='Silinecek'&&g.kurum_id==='k2'&&g.created_at===c0&&!!card('s1'),'sil geri al: ayni id + alanlar '+J(g));
const st0=window.setTimeout;let sd=0;window.setTimeout=(fn,ms)=>{if(ms===4e3)sd=1;return st0(fn,ms)};card('s1').click();pdSil.click();window.setTimeout=st0;ok(sd&&!!PN.sl,'sil: onay 4 sn sonra sifirlanir (zamanlayici)');pdX.click();card('s1').click();ok(!PN.sl&&pdSil.textContent==='Sil','sil: panel yeniden acilinca onay sifir');pdX.click()}
// Ö2 Çakışma: aynı alan uzakta da değiştiyse sorulur; farklı alan sorulmadan, yalnız yereldeki gönderilir
{let cm='';card('s1').click();ty(pdOz,'Yerel ozet');F.s1={...F.s1,ozet:'Uzak ozet',updated_at:'2026-11-29T01:00:00Z'};ilKart();await w(60);const l0=__last;window.confirm=m=>{cm=m;return false};pdF.requestSubmit();await w(30);
ok(/başka biri tarafından değiştirildi: Özet\. Üzerine yazılsın mı\?/.test(cm)&&__last===l0&&pnDlg.open&&/Kaydedilmedi/.test(pdEr.textContent),'cakisma: soruldu, reddedilince yazilmadi: '+cm);
window.confirm=()=>true;pdF.requestSubmit();await w(30);ok(F.s1.ozet==='Yerel ozet'&&!pnDlg.open,'cakisma: onayla uzerine yazildi');
card('s1').click();ty(pdOz,'Yerel 2');F.s1={...F.s1,notlar:'uzak not',updated_at:'2026-11-29T02:00:00Z'};DB.faaliyetler.find(f=>f.id==='s1').notlar='uzak not';cm='';window.confirm=m=>{cm=m;return true};pdF.requestSubmit();await w(30);
ok(!cm&&J(Object.keys(__last.r))==='["ozet"]'&&F.s1.notlar==='uzak not','cakisma yok: farkli alan korunur '+J(__last.r));
card('s1').click();ty(pdOz,'Yerel 3');F.s1={...F.s1,ozet:'Uzak 3',updated_at:'2026-11-29T03:00:00Z'};cm='';window.confirm=m=>{cm=m;return false};pdTm.click();await w(30);ok(/Özet/.test(cm)&&pAc(F.s1),'✓ tamamla da cakismayi sorar');window.confirm=()=>true;PN.dt=false;pdX.click()}
// Ö3 İl: il adayı ≠ kurum ili → bağlarken uyarı, il maddesi bekler; "İl varsayımı doğru" ile kapanır
const A=(id,o)=>{D(id,o);F[id]=JSON.parse(JSON.stringify(DB.faaliyetler.find(f=>f.id===id)))};
{A('i1',{ozet:'Il kart',dogrulama_gerekli:true,dogrulama_notu:'kurum adayı: Ege; il adayı: Ankara'});A('i2',{ozet:'Il varsayim',kurum_id:'k1',dogrulama_gerekli:true,dogrulama_notu:'il varsayımı: Ankara (kurumdan)'});ilKart();await w(60);
ok(J(pOn(F.i2))==='["il"]'&&!!card('i2').querySelector('.pkw'),'il varsayimi bekleyen madde');card('i2').click();const ib=pdDg.querySelector('[data-o="il"]');ok(!!ib&&/İl varsayımı doğru/.test(ib.textContent)&&!pdDg.querySelector('[data-o="ok"]'),'il onay dugmesi, Dogrulandi yok');
ib.click();await w(30);ok(F.i2.dogrulama_gerekli===false&&/\[il varsayımı onaylandı: Ankara/.test(F.i2.dogrulama_notu),'il onaylandi -> dogrulama kapandi');pdX.click();
let cm='';window.confirm=m=>{cm=m;return false};card('i1').click();const kb=pdDg.querySelector('[data-o="ku"][data-id="k2"]');ok(!!kb,'i1 Bagla: Ege Klinik');if(kb)kb.click();await w(30);ok(/uyuşmuyor/.test(cm)&&!F.i1.kurum_id,'il uyusmazligi uyarisi, reddedince baglanmadi');
window.confirm=()=>true;const kb2=pdDg.querySelector('[data-o="ku"][data-id="k2"]');if(kb2)kb2.click();await w(30);ok(F.i1.kurum_id==='k2'&&F.i1.dogrulama_gerekli===true&&J(pOn(F.i1))==='["il"]'&&!!pdDg.querySelector('[data-o="il"]')&&/kurumun ili/.test(pdDg.textContent),'baglandi ama il maddesi bekliyor');pdX.click()}
// Küçükler: drop id doğrulama, kurum temizlenince kişi, kişi tekrar denemesi, öneri paneline yazarken realtime, TOAST birleştirme, takip kartı
{const dt=new DataTransfer(),so=F.a1.sorumlu;card('a1').dispatchEvent(new DragEvent('dragstart',{dataTransfer:dt,bubbles:true}));dt.setData('text/plain','baska');col('Hakan').dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true}));await w(40);ok(F.a1.sorumlu===so,'drop: dataTransfer id uyusmazsa tasinmaz')}
card('d2').click();ok(pdKi.value&&PN.ki_==='p1','d2 kisi bagli');ty(pdKu,'');ok(!PN.ki_&&!pdKi.value&&/kişi bağlantısı/.test(pdEr.textContent),'kurum temizlenince kisi de temizlendi + mesaj');pdF.requestSubmit();await w(30);ok(F.d2.kurum_id===null&&F.d2.kisi_id===null,'kayitta kurum+kisi null '+J(__last.r));
{A('k9',{ozet:'Kisi tekrar',kurum_id:'k3',dogrulama_gerekli:true,dogrulama_notu:'kişi adayı: Zeki hoca'});ilKart();await w(60);
card('k9').click();pdDg.querySelector('[data-o="ki"]').click();await w(10);const f0=sb.from;let fl=1;sb.from=t=>{const b=f0(t);if(t==='faaliyetler'&&fl){b.update=()=>{fl=0;return{eq:()=>({select:()=>({single:()=>Promise.resolve({error:{message:'ağ hatası'}})})})}}}return b};
pdDg.querySelector('[data-o="kin"]').click();await w(30);sb.from=f0;const z=()=>DB.kisiler.filter(p=>p.ad==='Zeki');ok(z().length===1&&!F.k9.kisi_id&&/ağ hatası/.test(pdEr.textContent),'kisi eklendi, baglama hatasi');
pdDg.querySelector('[data-o="kin"]').click();await w(30);ok(z().length===1&&F.k9.kisi_id===z()[0].id,'tekrar denemede ayni kisi kullanildi '+z().length);pdX.click()}
{A('k8',{ozet:'Taze',kurum_id:'k3',dogrulama_gerekli:true,dogrulama_notu:'kişi adayı: Nuri hoca'});ilKart();await w(60);card('k8').click();pdDg.querySelector('[data-o="ki"]').click();await w(10);
const x=document.getElementById('pdKsA');x.focus();ty(x,'Nuri Yazilan');F.k8={...F.k8,notlar:'uzak',updated_at:'2026-11-29T05:00:00Z'};ilKart();await w(60);ok(document.getElementById('pdKsA')&&document.getElementById('pdKsA').value==='Nuri Yazilan','realtime: oneri paneline yazilan korunur');pdX.click()}
F.a1.ham_metin='uzun ham metin';__rt.faaliyetler({eventType:'UPDATE',new:{id:'a1',ozet:'RT ozet',updated_at:'2026-11-29T06:00:00Z'}});await w(30);ok(F.a1.ozet==='RT ozet'&&F.a1.ham_metin==='uzun ham metin'&&!!F.a1.planlanan_tarih,'realtime UPDATE eksik alanla birlesir (TOAST)');
pnAc('f1');ok(!pdYT.hidden,'f1 takip karti ac gorunur');pdYT.click();await w(30);ok(pdYT.hidden,'takip acilinca dugme gizlendi');pdX.click();pnAc('f1');ok(pdYT.hidden,'yeniden acinca da gizli (cift takip yok)');pdX.click();
{A('g1',{ozet:'Geri al takip',kurum_id:'k2',sonraki_adim:'Numune götür'});ilKart();await w(40);card('g1').click();pdTkC.checked=true;pdTm.click();await w(30);
const t=Object.values(F).find(f=>f.ozet==='Numune götür');ok(t&&!tsG.hidden,'g1 takip karti acildi');if(t){F[t.id]={...F[t.id],notlar:'duzenlendi',updated_at:'2026-11-29T07:00:00Z'};tsG.click();await w(60);ok(pAc(F.g1)&&!!F[t.id]&&/düzenlendiği için silinmedi/.test(tsM.textContent),'geri al: duzenlenmis takip karti silinmedi')}if(pnDlg.open)pdX.click()}
// Realtime: başka ekrandan gelen kart
F.rt1={id:'rt1',tur:'ziyaret',durum:'planlandi',sorumlu:'Yıldırım',ozet:'Uzaktan',created_at:'2026-11-02',updated_at:'2026-11-02'};ilKart();await w(80);ok(col('Yıldırım').contains(card('rt1')),'ilKart/realtime -> pano yenilenir')}
}catch(e){L.push('EXC '+e.message+' '+(e.stack||'').split('\n')[1])}
L.push('ERR: '+JSON.stringify(__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
