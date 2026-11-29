// B-105 Cihazlar: özet, filtreler, seri no arama, set güncelleme (.in), öneri onayı (var/yok/23505), doğrulandı, hareket geçmişi, kurum paneli, XSS, eski şema.
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),J=x=>JSON.stringify(x);
const ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},rows=()=>[...cL.querySelectorAll('.cr')].map(r=>r.dataset.id),bx=a=>cOz.querySelector(`[${a}]`);
try{await w(500);
if(MODE==='old'){ok(CA===false&&tCihaz.hidden,'eski sema: cihaz sekmesi gizli');show('cihaz');ok(vCihaz.hidden&&!vPano.hidden,'cihaz ekrani acilmaz');sel('Ankara');kuAc='k1';ilKur();ok(!!kurs,'il paneli calisiyor');ok(cAdB.hidden,'eski sema: ekle dugmesi gizli')}
else{ok(CA===true&&!tCihaz.hidden,'sekme gorunur');ok(__sel.includes('cihazlar'),'cihazlar sorgulandi');
show('cihaz');ok(!vCihaz.hidden&&vMap.hidden&&vPano.hidden&&location.hash==='#cihaz','#cihaz acildi');
const cb=bx('data-u="Casibrain BR-100"');ok(cb&&cb.querySelector('b').textContent==='4'&&/1 tekil/.test(cb.textContent),'Casibrain 4 set +1 tekil: '+(cb&&cb.textContent));
ok(bx('data-d="ofiste"').querySelector('b').textContent==='2','ofiste 2 set');ok(bx('data-d="sahada_kullanimda"').querySelector('b').textContent==='2','sahada 2 set');
ok(bx('data-dg="1"').querySelector('b').textContent==='2','dogrulama bekleyen 2 (yalniz monitor)');const dw=bx('data-dw="1"');ok(dw&&dw.classList.contains('late')&&dw.querySelector('b').textContent==='1','demo uyarisi 1');
ok(rows().length===6,'liste 6 kok: '+rows());ok(cL.querySelectorAll('h3').length===2,'urun gruplari 2');
ok(window.__x===undefined&&!cL.querySelector('img')&&/<img src=x/.test(cL.textContent),'XSS konum_notu metin olarak');
bx('data-dg="1"').click();ok(J(rows())===J(['m3','m4']),'dogrulama filtresi: '+rows());ok(cDg.checked,'checkbox senkron');bx('data-dg="1"').click();
bx('data-dw="1"').click();ok(J(rows())===J(['m2']),'demo uyarisi filtresi');bx('data-dw="1"').click();
bx('data-d="ofiste"').click();ok(J(rows())===J(['m1','v1']),'durum ofiste filtresi');bx('data-d="ofiste"').click();
cU.value='SafeLM';cU.onchange();ok(J(rows())===J(['v1']),'urun filtresi');cU.value='';cU.onchange();
ty(cQ,'md77');await w(250);ok(!rows().length,'parca seri no aramada cikmaz');ty(cQ,'br1002');await w(250);ok(J(rows())===J(['m2'])&&cL.querySelector('.cp.hit')&&/BR-1002/.test(cL.querySelector('.cp.hit').textContent),'monitor seri normalize arama');
ty(cQ,'r-1001');await w(250);ok(J(rows())===J(['m1'])&&cL.querySelectorAll('.cp').length===1&&!/MD-55|KK-1|parça/.test(cL.textContent),'acik satirda parca listesi/sayisi yok: '+cL.textContent.slice(0,200));ty(cQ,'kk-1');await w(250);ok(!rows().length,'kablo seri aramada yok');ty(cQ,'r-1001');await w(250);
cL.querySelector('[data-o="m1"]').click();ok(!cL.querySelector('.cpl'),'acik set kapatilabilir');
ty(cQ,'bilkent');await w(250);ok(J(rows())===J(['m2','m3']),'kurum/konum metni arama: '+rows());ty(cQ,'');await w(250);
// düzenleme: tüm set parçaları tek update.in
cOpen('m1');ok(cDlg.open&&/Monitör BR-1001/.test(cTi.textContent)&&/bağlı parçalara da yazılır/.test(cPs.textContent)&&!/MD-55|KK-1/.test(cDlg.textContent),'detay: parca gosterilmez, not var');cfD.value='demoda';ty(cfK,'ibni');await w(20);cfKL.querySelector('[data-id="k1"]').click();cfB.value='2026-12-01';cfE.value='2026-12-20';cfN.value='not';
cf.requestSubmit();await w(80);ok(__in.t==='cihazlar'&&J(__in.ids)===J(['m1'])&&__in.r.notlar==='not'&&__in.r.durum==='demoda'&&__in.r.kurum_id==='k1'&&!('sorumlu' in __in.r),'set: degisen alanlar + not kok parcada tek update: '+J(__in));
ok(CH.m1a.durum==='demoda'&&CH.m1b.kurum_id==='k1'&&CH.m1.demo_bitis==='2026-12-20'&&CH.m1b.demo_bitis==='2026-12-20'&&CH.m1.notlar==='not'&&!CH.m1a.notlar,'parcalar ayni durum/kurum, not yalnizca monitor');ok(!cDlg.open,'kaydedince kapandi');
cOpen('m1');cfB.value='2026-12-10';cfE.value='2026-12-01';cf.requestSubmit();await w(30);ok(/bitişi/.test(cfErr.textContent)&&cDlg.open,'tarih dogrulamasi');
ty(cfK,'olmayan kurum xyz');cfB.value='';cf.requestSubmit();await w(30);ok(/listeden/.test(cfErr.textContent),'serbest kurum metni engellendi');cDlg.close();
// geçmiş
cOpen('m2');await w(80);ok(/Ofiste → Demoda/.test(cfH.textContent)&&/Bilkent KVC/.test(cfH.textContent)&&(cfH.textContent.match(/ilk kayıt/g)||[]).length===1,'hareket gecmisi: '+cfH.textContent);
ok(!cfH.querySelector('b')&&/<b>x/.test(cfH.textContent),'gecmis XSS');ok(cfOn.hidden&&cfOk.hidden,'yalniz parcada dogrulama: dugme yok');cDlg.close();
// öneri: kurum mevcut
window.confirm=()=>true;const nK=DB.kurumlar.length;cOpen('m3');ok(!cfOn.hidden&&/Bilkent KVC/.test(cfOn.textContent),'oneri dugmesi');cfOn.click();await w(80);
ok(CH.m3.kurum_id==='k3'&&DB.kurumlar.length===nK&&CH.m3.dogrulama_gerekli===true&&cfK.value==='Bilkent KVC Hastanesi','oneri: mevcut kurum baglandi, dogrulama kalir');cDlg.close();
// öneri: kurum yok, onay reddedilirse hiçbir şey olmaz
let cq=0;window.confirm=()=>(cq++,false);cOpen('m4');cfOn.click();await w(50);ok(cq===1&&!CH.m4.kurum_id&&DB.kurumlar.length===nK,'onay reddi: kurum olusmadi');
// 23505: kurum veritabanında var, önbellekte yok → mevcut seçilir
window.confirm=()=>true;DB.kurumlar.push({id:'kZ',il:'İzmir',ad:'Yeni Tıp Merkezi',tur:'hastane'});cfOn.click();await w(100);ok(CH.m4.kurum_id==='kZ'&&KU.kZ,'23505: mevcut kurum secildi '+CH.m4.kurum_id+' '+cfErr.textContent+' '+J(__last)+' dis='+cfOn.disabled+' hid='+cfOn.hidden+' ed='+cEd+' n='+DB.kurumlar.length);cDlg.close();
// öneri: gerçekten yeni kurum
DB.kurumlar=DB.kurumlar.filter(k=>k.id!=='kZ');delete KU.kZ;CH.m4.kurum_id=null;DB.cihazlar.find(c=>c.id==='m4').kurum_id=null;cInv();cOpen('m4');cfOn.click();await w(100);
const yk=Object.values(KU).find(k=>k.ad==='Yeni Tıp Merkezi');ok(yk&&yk.il==='İzmir'&&yk.tur==='hastane'&&CH.m4.kurum_id===yk.id,'yeni kurum olusturuldu ve baglandi');
cfOk.click();await w(80);ok(CH.m4.dogrulama_gerekli===false&&J(__in.ids)===J(['m4'])&&/^kaynakta çift; öneri kurum: Yeni Tıp Merkezi \(izmir\)\n\[doğrulandı: tuna, \d{4}-\d\d-\d\d\]$/.test(CH.m4.dogrulama_notu),'Dogrulandi: isaret kalkti, not korundu + imza: '+J(CH.m4.dogrulama_notu));cDlg.close();
// kurum paneli
show('map');sel('Ankara');kuAc='k3';ilKur();ok(/Bu kurumdaki cihazlar/.test(kurs.textContent)&&/Monitör BR-1002/.test(kurs.textContent)&&/Monitör BR-1003/.test(kurs.textContent)&&!/parça/.test(kurs.textContent),'kurum panelinde cihazlar: '+kurs.textContent.slice(0,200));
const r=[...kurs.querySelectorAll('.krow')].find(x=>/BR-1003/.test(x.textContent));r.click();ok(!vCihaz.hidden&&cL.querySelector('[data-o="m3"]').getAttribute('aria-expanded')==='true','kurumdan sete gidildi');
// hata durumu: tekrar dene
const of=sb.from;sb.from=t=>{if(t!=='cihazlar')return of(t);const o={select:()=>o,is:()=>o,order:()=>o,range:()=>Promise.resolve({error:{message:'ağ hatası'}})};return o};await loadCh();ok(!cYok.hidden&&/ağ hatası/.test(cYok.textContent)&&!tCihaz.hidden,'genel hata: mesaj + sekme acik');
sb.from=of;cYok.querySelector("[data-re]").click();await w(80);ok(CA===true&&cYok.hidden&&rows().length===6,'tekrar dene yukledi');
// karışık durumlu set (bir parça serviste): yalnız değişen alan yazılır, parçalar korunur
DB.cihazlar.push({id:'s1',urun:'Casibrain BR-100',parca_tipi:'monitor',seri_no:'BR-2001',set_no:'9',durum:'ofiste',kurum_id:'k1',demo_bitis:'2026-12-01'},
{id:'s1a',urun:'Casibrain BR-100',parca_tipi:'modul',seri_no:'MD-91',ust_id:'s1',durum:'serviste',kurum_id:'k1',dogrulama_gerekli:true,dogrulama_notu:'öneri kurum: Bilkent Göğüs (Ankara)'},
{id:'s1b',urun:'Casibrain BR-100',parca_tipi:'kanal_kablosu',seri_no:'KK-91',ust_id:'s1',durum:'ofiste',kurum_id:'k1',demo_bitis:'2026-12-05',konum_notu:'Depo Zeta',dogrulama_gerekli:true,dogrulama_notu:'öneri kurum: Gazi Tıp (Ankara)'});
await loadCh();ok(!bx('data-d="serviste"'),'parca durumu ozete girmez');ty(cQ,'zeta');await w(250);ok(!rows().length,'parca konumu aramada yok');ty(cQ,'');await w(250);ok(!/farklı durum/.test(cL.textContent),'farkli durum rozeti yok');
cOpen('s1');ok(cfD.value===''&&/bağlı parçalarda farklı/.test(cfD.options[0].textContent)&&/Demo bitiş/.test(cfMx.textContent)&&/bağlı parçalar da güncellenir/.test(cfMx.textContent)&&!cfMx.hidden&&!/MD-91|KK-91|\d parça/.test(cDlg.textContent),'karisik uyari parca gostermeden: '+cfMx.textContent);
ok(!cfP.querySelector('[data-pv],[data-pe]')&&cpE.hidden&&cfOn.hidden&&cfOk.hidden,'parca basina dugme yok, parca dogrulamasi gorunmez');
cfS.value='Tuna';cf.requestSubmit();await w(80);ok(J(__in.r)===J({sorumlu:'Tuna'})&&__in.ids.length===3&&CH.s1a.durum==='serviste'&&CH.s1.durum==='ofiste'&&CH.s1b.demo_bitis==='2026-12-05'&&CH.s1.demo_bitis==='2026-12-01'&&CH.s1b.sorumlu==='Tuna','yalniz degisen alan parcalara da yazildi, karisik korundu: '+J(__in.r));
let cm='';window.confirm=m=>(cm=m,false);cOpen('s1');ty(cfK,'');const l1=__in;cf.requestSubmit();await w(50);ok(/bağlı parçalar da güncellenir/.test(cm)&&!/\d parça/.test(cm)&&__in===l1&&CH.s1a.kurum_id==='k1','kurum temizleme onayi; red: dokunulmadi');window.confirm=m=>(cm=m,true);cDlg.close();
cOpen('s1');await cLnk(KU.k3);ok(/bağlı parçalar da güncellenir/.test(cm)&&['s1','s1a','s1b'].every(i=>CH[i].kurum_id==='k3'),'kurum baglama tum parcalara: '+cm);
ok(cTur('Stip Merkezi')==='diger'&&cTur('Gazi Tıp Fakültesi')==='hastane','cTur tip tam kelime');
DB.cihazlar=DB.cihazlar.filter(c=>c.id!=='s1b');cfS.value='Hakan';cf.requestSubmit();await w(80);ok(/Kısmi güncelleme: bağlı kayıtlardan 1/.test(cfErr.textContent)&&cDlg.open,'kismi basari uyarisi: '+cfErr.textContent);cDlg.close();
DB.cihazlar=DB.cihazlar.filter(c=>!/^s1/.test(c.id));await loadCh();
// ekle: Casibrain = monitör, kaynak manuel; aynı ürün+seri uyarısı; SafeLM tip seçimi
ok(!cAdB.hidden,'ekle dugmesi');cAdB.click();ok(cnDlg.open&&cnD.value==='ofiste'&&[...cnU.options].some(o=>o.value==='SafeLM')&&![...cnU.options].some(o=>o.value==='SafeLM Videoskop')&&cnU.querySelector('[value="__d"]'),'ekle formu, mevcut urun adi kullanildi');
cnU.value='Casibrain BR-100';cnU.onchange();ok(cnTw.hidden,'Casibrain tip secimi yok');cnS.value='BR-5000';cnL.value='26041';cnF.requestSubmit();await w(80);const nw=Object.values(CH).find(c=>c.seri_no==='BR-5000');
ok(nw&&nw.parca_tipi==='monitor'&&nw.kaynak==='manuel'&&nw.lot==='26041'&&nw.durum==='ofiste'&&!nw.ust_id&&!cnDlg.open&&rows().includes(nw.id)&&/eklendi/.test(tsM.textContent),'cihaz eklendi: '+J(nw));
const nC=DB.cihazlar.length;cAdB.click();cnU.value='Casibrain BR-100';cnU.onchange();cnS.value='br 1001';cnF.requestSubmit();await w(50);ok(DB.cihazlar.length===nC&&!cnW.hidden&&/zaten var/.test(cnW.textContent)&&cnW.querySelector('[data-k="m1"]'),'ayni seri uyarisi, eklenmedi');
cnW.querySelector('[data-k="m1"]').click();ok(!cnDlg.open&&cL.querySelector('[data-o="m1"]').getAttribute('aria-expanded')==='true','mevcut kayit acildi');
cAdB.click();cnU.value='SafeLM';cnU.onchange();ok(!cnTw.hidden,'SafeLM tip secimi');cnT.value='kamera_kolu';cnS.value='';cnF.requestSubmit();await w(30);ok(/Seri no/.test(cnErr.textContent)&&DB.cihazlar.length===nC,'seri no zorunlu');
cnS.value='VS-77';cnF.requestSubmit();await w(80);ok(Object.values(CH).some(c=>c.seri_no==='VS-77'&&c.parca_tipi==='kamera_kolu'&&c.urun==='SafeLM'),'SafeLM tip kaydedildi');
// kaldır: arşive alma (tek update.in, tüm set); geri al aynı id'ler arsiv_tarihi=null
window.confirm=m=>(cm=m,false);cOpen('m1');cfRm.click();await w(50);ok(cm==='Casibrain BR-100 BR-1001 listeden kaldırılsın mı?'&&CH.m1&&cDlg.open,'kaldir onayi red: dokunulmadi: '+cm);
window.confirm=m=>(cm=m,true);const nD=DB.cihazlar.length;cfRm.click();await w(100);ok(!CH.m1&&!CH.m1a&&!CH.m1b&&DB.cihazlar.length===nD&&DB.cihazlar.filter(c=>/^m1/.test(c.id)).every(c=>c.arsiv_tarihi)&&J(__in.ids)===J(['m1','m1a','m1b'])&&!cDlg.open&&!rows().includes('m1')&&!tsG.hidden&&/kaldırıldı/.test(tsM.textContent),'set arsive alindi (silinmedi), Geri al gorunur');
await loadCh();ok(!CH.m1&&__sel.includes('cihazlar'),'arsivdekiler yuklenmez');
tsG.click();await w(100);ok(CH.m1&&CH.m1a&&CH.m1a.ust_id==='m1'&&CH.m1b.lot==='L9'&&__in.r.arsiv_tarihi===null&&DB.cihazlar.filter(c=>/^m1/.test(c.id)&&!c.arsiv_tarihi).length===3&&rows().includes('m1')&&tsG.hidden&&/Geri alındı/.test(tsM.textContent),'geri alindi ayni id (arsiv_tarihi null)');
// kısmi arşiv: bir parça yetkisiz (mock'ta yok) → kısmi mesaj
const sv=DB.cihazlar.find(c=>c.id==='m1b');DB.cihazlar=DB.cihazlar.filter(c=>c!==sv);cOpen('m1');cfRm.click();await w(100);ok(/Kısmen kaldırıldı/.test(tsM.textContent)&&!CH.m1,'kismi arsiv mesaji: '+tsM.textContent);DB.cihazlar.push(sv);tsG.click();await w(100);ok(CH.m1&&CH.m1a,'kismi geri alindi');
// realtime: arşive alınan kayıt çıkar, null'a dönen eklenir
__rt.cihazlar({eventType:'UPDATE',new:Object.assign({},CH.v1,{arsiv_tarihi:'2026-11-29T10:00:00Z'}),old:{id:'v1'}});await w(300);ok(!CH.v1&&!rows().includes('v1'),'realtime arsiv: listeden cikti');
__rt.cihazlar({eventType:'UPDATE',new:Object.assign({},DB.cihazlar.find(c=>c.id==='v1'),{arsiv_tarihi:null}),old:{id:'v1'}});await w(300);ok(CH.v1&&rows().includes('v1'),'realtime geri alma: listeye dondu');
// arşivdeki seri no eklenirken: geri getir (yeni kayıt açılmaz) / iptal: yeni kayıt
DB.cihazlar.filter(c=>/^m3/.test(c.id)).forEach(c=>c.arsiv_tarihi='2026-11-01T00:00:00Z');DB.cihazlar.push({id:'m3a',urun:'Casibrain BR-100',parca_tipi:'modul',seri_no:'MD-3',ust_id:'m3',durum:'ofiste',arsiv_tarihi:'2026-11-01T00:00:00Z'});await loadCh();ok(!CH.m3&&!CH.m3a,'m3 arsivde');
const nA=DB.cihazlar.length;window.confirm=m=>(cm=m,true);cAdB.click();cnU.value='Casibrain BR-100';cnU.onchange();cnS.value='br1003';cnF.requestSubmit();await w(150);
ok(/^Bu seri no arşivde var — geri getirilsin mi\?/.test(cm)&&DB.cihazlar.length===nA&&CH.m3&&CH.m3a&&!DB.cihazlar.find(c=>c.id==='m3').arsiv_tarihi&&J(__in.ids)===J(['m3','m3a'])&&!cnDlg.open&&/arşivden geri getirildi/.test(tsM.textContent),'arsivdeki seri no geri getirildi: '+cm);
DB.cihazlar.find(c=>c.id==='m3a').arsiv_tarihi='2026-11-01';delete CH.m3a;cInv();DB.cihazlar.push({id:'z9',urun:'Casibrain BR-100',parca_tipi:'monitor',seri_no:'BR-7777',durum:'ofiste',arsiv_tarihi:'2026-11-01'});
window.confirm=m=>(cm=m,false);cAdB.click();cnU.value='Casibrain BR-100';cnU.onchange();cnS.value='BR-7777';cnF.requestSubmit();await w(150);ok(DB.cihazlar.length===nA+2&&Object.values(CH).some(c=>c.seri_no==='BR-7777'&&c.id!=='z9')&&!CH.z9,'iptal: yeni kayit acildi');
// eski şema: arsiv_tarihi sütunu yok → filtresiz yükle, kaldır gerçek silme
const of2=sb.from;sb.from=t=>{const b=of2(t);if(t!=='cihazlar')return b;const i=b.is;b.is=()=>({order:()=>({range:()=>Promise.resolve({error:{code:'42703',message:'column cihazlar.arsiv_tarihi does not exist'}})})});return b};
await loadCh();ok(cAr===false&&CA===true&&CH.z9,'sutun yok: filtresiz yuklendi');sb.from=of2;cOpen('z9');window.confirm=m=>(cm=m,true);cfRm.click();await w(100);ok(/Geri al bunları geri getirmez/.test(cm)&&!DB.cihazlar.some(c=>c.id==='z9')&&!CH.z9,'eski sema: gercek silme');cAr=true;await loadCh();
// Hoca adı (cihazlar.kisi_id → kisiler.ad): cihaz satırı, kurum paneli, arama; kişi yoksa gösterilmez
CH.m2.kisi_id='p2';CH.m3.kisi_id='pYok';cInv();show('cihaz');cQ.value='';CF.q='';cRen();const r2=cL.querySelector('.cr[data-id="m2"] .crt'),r3=cL.querySelector('.cr[data-id="m3"] .crt');ok(r2&&/ · Hija Yılmaz/.test(r2.textContent),'cihaz satirinda hoca: '+(r2&&r2.textContent));ok(r3&&!/pYok|undefined/.test(r3.textContent),'kisi yoksa hoca gosterilmez');
CF.q='hija';cRen();ok(rows().join()==='m2','hoca adiyla arama');CF.q='';cRen();const kc=chKur('k3');ok(/BR-1002 · Hija Yılmaz/.test(kc.textContent),'kurum panelinde hoca: '+kc.textContent);
show('pano');ok(!vPano.hidden&&vCihaz.hidden,'pano bozulmadi')}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
