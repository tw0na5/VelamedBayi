// Tur 6a: KVKK "hastada N LMA kullanıldı" yanlış alarmı yok, stok önerisi (sayı önde/arkada, sensör/solüsyon, numara eşleşmesi, toplu eklemede satır başına), toplu/plan yollarında cihaz-fırsat kaybolmaz, "Bu planı tamamla", kazanıldık/Gaziantep, stok transfer varsayılanı + ürün datalist + lotsuz giriş. Eski şema bozulmaz.
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},J=x=>JSON.stringify(x);
window.confirm=()=>true;window.alert=()=>{};
try{try{localStorage.removeItem('vbSkL');localStorage.removeItem('vbMl')}catch(_){}await w(500);
// 1) KVKK (saf, iki şemada)
['etlik kvc hastada 3 lma kullanildi','iki hastada LMA kullanıldı','hastalarda 2 sensör kullanıldı','Hastaya NIRS takıldı','hastaya 2 adet LMA verildi','3 adet LMA hastada kullanıldı','Etlik KVC hastada 2 LMA kullanıldı'].forEach(s=>ok(!kvH(s),'kvkk yanlis alarm yok: '+s));
['hastaya bağlandı','hasta Ali Yılmaz kontrol','hasta adı Ayşe, LMA kullanıldı','hastası Mehmet için sensör kullanıldı','TC 12345678901 hastada LMA','hastada lma kullanildi yatak no 5','x hoca 0532 111 22 33 aradi hasta Y icin sensor','hasta Y icin sensor','Bilkent hasta yatak no 12','Hasta Taner Yılmaz kontrol','hasta Taner LMA','Hasta yakını Mehmet Bey','Ahmet Yılmaz hasta, sensör kullanıldı','hastada 3 LMA kullanıldı, hasta yakını aradı','hasta Taner için 2 LMA kullanıldı','hastalar memnun'].forEach(s=>ok(kvH(s),'kvkk yakalanir: '+s));
ok(!kvH('Bilkent Hastanesi Kardiyoloji ziyaret'),'hastane uyarmaz');
if(MODE==='old'){ok(FA===false,'eski sema FA=false');ok(J(coz('LMA 3 adet kullanildi',{now:new Date(2026,10,30)}).stk)===J({n:3,b:'adet'}),'eski semada coz stok');
const d=document.createElement('div');skOner(d,{n:3,b:'',u:'sensor',no:''},{sorumlu:'Tuna'});ok(d.hidden,'eski sema: stok onerisi yok');show('stok');ok(vStok.hidden,'eski sema: stok acilmaz')}
else{const c={KU,KI,now:new Date(2026,10,30)},cz=s=>coz(s,c);
// 2) stok önerisi coz
let r=cz('LMA 3 adet kullanildi etlik');ok(J(r.stk)===J({n:3,b:'adet'})&&r.stu==='lma','sayi arkada: '+J(r.stk));
r=cz('3 nirs sensoru kullanildi');ok(r.stk&&r.stk.n===3&&r.stu==='sensor','nirs sensoru: '+J(r.stk)+r.stu);
r=cz('etlik 5 kutu lma verildi');ok(r.stk&&r.stk.n===5&&r.stk.b==='kutu','5 kutu lma verildi');
r=cz('Bilkent 2 solüsyon kullanıldı');ok(r.stk&&r.stk.n===2&&r.stu==='solusyon','solusyon');r=cz('1 prob takildi');ok(r.stk&&r.stu==='prob','prob');
r=cz('Bilkent 3 numara LMA 2 adet kullanıldı');ok(r.stk&&r.stk.n===2&&r.stn==='3','numara sayi sanilmaz: '+J(r.stk)+' no '+r.stn);
r=cz('LMA no 4 3 tane kullanildi');ok(r.stk&&r.stk.n===3&&r.stn==='4','no 4: '+J(r.stk)+' no '+r.stn);
ok(J(cz('etlik kvc hastada 3 lma kullanildi').stk)===J({n:3,b:''}),'tur5 kalibi korunur');ok(!cz('3 hocayla konustum').stk&&!cz('LMA teklifi verildi 250.000 TL').stk,'yanlis pozitif yok');
// 5) aşama + Gaziantep
ok(cz('Etlik KVC icin ihale kazanildik 1,2 milyon').firsat==='kazanildi','kazanildik');ok(cz('aldık ihaleyi bilkent').firsat==='kazanildi','aldik ihaleyi');ok(cz('ihaleyi aldık').firsat==='kazanildi','ihaleyi aldik');
r=cz('Gaziantep nirs demosu haftaya persembe');ok(!r.kurum.includes('k6'),'Gaziantep → Gazi adayi yok: '+J(r.kurum));ok(cz('Gazi hastanesi demo').kurum.includes('k6'),'Gazi korunur');
// skOner: numara eşleşmesi, eşleşmezse boş seçim, sensör kalemi yoksa bilgi
await loadSk();let d=document.createElement('div');skOner(d,{n:2,b:'',u:'lma',no:'3'},{sorumlu:'Tuna',kurum_id:'k3',ozet:'x'});ok(d.querySelector('.yskK').value==='s2','numara 3 → s2 lotu');
d=document.createElement('div');skOner(d,{n:2,b:'',u:'lma',no:'7'},{sorumlu:'Tuna'});const K=d.querySelector('.yskK');ok(K.value===''&&/Numara 7 kayıtlı değil/.test(K.textContent),'eslesmeyen numara: bos secim');
const C=d.querySelector('.yskC'),B=d.querySelector('.yskB'),n0=DB.stok_hareketleri.length;C.checked=true;C.dispatchEvent(new Event('change'));B.click();await w(60);ok(DB.stok_hareketleri.length===n0&&/Lot seçin/.test(d.textContent),'lot secilmeden yazilmaz');
d=document.createElement('div');skOner(d,{n:2,b:'',u:'sensor',no:''},{sorumlu:'Tuna'});ok(/kayıtlı sensör lotu yok/.test(d.textContent),'sensor kalemi yok bilgisi');
DB.stok_kalemleri.push({id:'s9',urun:'NIRS sensörü',numara:null,lot:'N1'});await loadSk();d=document.createElement('div');skOner(d,{n:2,b:'',u:'sensor',no:''},{sorumlu:'Tuna'});ok(d.querySelector('.yskK').value==='s9'&&/sensör/.test(d.textContent),'sensor kalemi secilir');
// Kayıt formu: sütun anahtarları (fırsat, cihaz)
F.f1.firsat_asama=null;F.f1.tahmini_tutar=null;F.f1.cihaz_id=null;show('kayit');await w(60);kySifir();
// 3) toplu ekleme: cihaz seçiliyse açık uyarı, ikinci basışta ekler; stok önerisi satır başına
KY.mm=1;ty(yM,'Bilkent KVC 2 LMA kullanildi\nEge Klinik ziyaret');await w(450);yOnz.click();await w(30);ok(!!KY.ml,'toplu mod');yCi.value='m2';yCi.dispatchEvent(new Event('change'));kyMl();ok(/Toplu eklemede cihaz/.test(yMl.textContent),'onizlemede cihaz uyarisi');
const l0=window.__last;yKay.click();await w(120);ok(window.__last===l0&&/Toplu eklemede cihaz kayda yazılmaz/.test(yErr.textContent),'ilk basis: uyari, eklenmedi');
yKay.click();await w(200);ok(window.__last!==l0&&Array.isArray(window.__last.r)&&window.__last.r.length===2&&window.__last.r.every(o=>!('_k' in o)),'ikinci basis: 2 is eklendi, _k gonderilmedi');
ok(!yStk.hidden&&yStk.querySelectorAll('.yskS').length===1&&/Bilkent KVC 2 LMA/.test(yStk.textContent),'toplu: satir basina stok onerisi ('+yStk.querySelectorAll('.yskS').length+')');ok(!yStk.querySelector('.yskC').checked,'toplu oneri isaretsiz'); kySifir();KY.mm=1;ty(yM,'Ege Klinik 2 LMA kullanildi\nEge Klinik 2 LMA kullanildi');await w(450);yOnz.click();await w(30);yKay.click();await w(200);const S2=[...yStk.querySelectorAll('.yskS')];ok(S2.length===2,'ayni metinli 2 satir: 2 ayri stok onerisi ('+S2.length+')');
// 4) "Yaptım" → açık plan (±7 gün) "Bu planı tamamla", varsayılan işaretsiz; seçilirse plan gerçekleşti, yeni kart yok, cihaz plana yazılır
const t2=ymd(czD(new Date(),2))+'T09:00:00Z',t10=ymd(czD(new Date(),10))+'T09:00:00Z',pl={id:'tp1',tur:'ziyaret',durum:'planlandi',kurum_id:'k3',planlanan_tarih:t2,sorumlu:'Tuna',ozet:'Bilkent rutin kontrol',urunler:[],notlar:null,sonraki_adim:null,takip_tarihi:null,cihaz_id:null,firsat_asama:null,tahmini_tutar:null,updated_at:'2026-11-28',created_at:'2026-11-27'};
DB.faaliyetler.push(Object.assign({},pl));F.tp1=Object.assign({},pl);F.tp2=Object.assign({},pl,{id:'tp2',planlanan_tarih:t10,ozet:'Uzak plan'});
kySifir();KY.mm=null;yS.value='Tuna';ty(yM,'Bilkent KVC rutin kontrol yapıldı. Numune gönder');await w(450);yOnz.click();await w(30);
ok(!yErW.hidden&&!yErC.checked&&KY.er&&KY.er.t==='tamam'&&KY.er.g.id==='tp1'&&/Bu planı tamamla: Bilkent rutin kontrol/.test(yErT.textContent),'tamamla onerisi, isaretsiz: '+yErT.textContent);ok(KY.er.L.length===1,'10 gun sonraki plan aday degil');
kyDur('planlandi',1);ok(yErW.hidden,'Planla secilince tamamla onerisi yok');kyDur('gerceklesti',1);ok(!yErW.hidden,'Yaptim ile geri gelir');
yCi.value='m2';yCi.dispatchEvent(new Event('change'));yErC.checked=true;const l1=window.__last,nF=DB.faaliyetler.length;yKay.click();await w(200);const pv=DB.faaliyetler.find(f=>f.id==='tp1');
ok(DB.faaliyetler.length===nF&&pv.durum==='gerceklesti'&&!!pv.gerceklesen_tarih&&/\[tamamlandı: .*Tuna\] Bilkent KVC rutin kontrol yapıldı/.test(pv.notlar||''),'plan tamamlandi, yeni kart yok: '+J({d:pv.durum,n:pv.notlar}));
ok(pv.cihaz_id==='m2'&&/tamamlandı olarak işaretlendi/.test(yOkM.textContent)&&/cihaz plana yazıldı/.test(yOkM.textContent),'cihaz plana yazildi: '+yOkM.textContent); ok(pv.sonraki_adim==='Numune gönder','tamamlada sonraki adim plana yazildi: '+pv.sonraki_adim);
kySifir();ty(yM,'Ege Klinik ziyaret yapıldı');await w(450);ok(yErW.hidden,'acik plan yoksa tamamla yok');
// erteleme yolunda tutar/aşama plana yazılır
F.tp2.durum='planlandi';DB.faaliyetler.push(Object.assign({},F.tp2));delete F.tp1;kySifir();ty(yM,'Bilkent KVC rutin kontrol ertelendi teklif 250.000 TL');await w(450);yOnz.click();await w(30);
ok(!yErW.hidden&&yErC.checked&&KY.er.t==='ertele','ertele onerisi');yKay.click();await w(200);const p2=DB.faaliyetler.find(f=>f.id==='tp2');ok(p2.firsat_asama==='teklif'&&p2.tahmini_tutar===250000&&/fırsat aşaması, tutar plana yazıldı/.test(yOkM.textContent),'ertelemede asama/tutar plana yazildi: '+J({a:p2.firsat_asama,t:p2.tahmini_tutar})+' '+yOkM.textContent); F.tp2.firsat_asama=F.tp2.tahmini_tutar=null;Object.assign(p2,{firsat_asama:null,tahmini_tutar:null});kySifir();ty(yM,'Bilkent KVC rutin kontrol iptal ihale 300.000 TL');await w(450);yOnz.click();await w(30);ok(!yErW.hidden&&!yErC.checked&&KY.er.t==='iptal','iptal onerisi isaretsiz');yErC.checked=true;yKay.click();await w(200);const p3=DB.faaliyetler.find(f=>f.id==='tp2');ok(p3.durum==='iptal'&&p3.firsat_asama==null&&p3.tahmini_tutar==null&&!/plana yazılamadı|plana yazıldı/.test(yOkM.textContent),'iptalde asama/tutar yazilmaz: '+J({d:p3.durum,a:p3.firsat_asama})+' '+yOkM.textContent);
// 6) stok: transfer varsayılanı depo → ben; ürün datalist; lotsuz giriş "bilinmiyor"
show('stok');await w(80);ok(skKi.value==='Tuna','kisi = ben');skT.value='transfer';skT.dispatchEvent(new Event('change'));ok(skKi.value==='depo'&&skHd.value==='Tuna','transfer: depo → ben ('+skKi.value+' → '+skHd.value+')');
skT.value='kullanim';skT.dispatchEvent(new Event('change'));ok(skKi.value==='Tuna','kullanimda kisi ben');
ok(skU.getAttribute('list')==='skUd'&&[...skUd.options].map(o=>o.value).includes('LMA')&&[...skUd.options].map(o=>o.value).includes('NIRS sensörü'),'urun datalist');
skT.value='giris';skT.dispatchEvent(new Event('change'));ok(!skLt.required,'lot zorunlu degil');skU.value='Solüsyon';skN.value='';skLt.value='';skU.dispatchEvent(new Event('input'));ok(/bilinmiyor/.test(skMs.textContent),'lot bos ipucu: '+skMs.textContent);
skKi.value='depo';skM.value='30';skF.requestSubmit();await w(200);const sk=DB.stok_kalemleri.filter(k=>k.urun==='Solüsyon');ok(sk.length===1&&sk[0].lot==='bilinmiyor'&&!skEr.textContent,'lotsuz giris: '+J(sk)+skEr.textContent);
await loadSk();skU.value='solüsyon';skLt.value='';skU.dispatchEvent(new Event('input'));skM.value='5';const h0=DB.stok_hareketleri.length;skF.requestSubmit();await w(200);
ok(DB.stok_kalemleri.filter(k=>/^solüsyon$/i.test(k.urun)).length===1&&DB.stok_hareketleri.length===h0+1&&DB.stok_hareketleri[h0].kalem_id===sk[0].id,'yazim farki ayni kaleme: '+skEr.textContent);skT.value='kullanim';skT.dispatchEvent(new Event('change'));skLt.value='';skLt.dispatchEvent(new Event('input'));ok(/Lot girin/.test(skMs.textContent),'kullanimda bos lot ipucu: '+skMs.textContent);skM.value='1';const h1=DB.stok_hareketleri.length;skF.requestSubmit();await w(200);ok(/Lot zorunlu/.test(skEr.textContent)&&DB.stok_hareketleri.length===h1,'kullanimda lot zorunlu: '+skEr.textContent)}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
