// Tur 5a: fırsat tutar/aşama önerisi, "teklif verildi" teslim değil, kayıt formunda cihaz seçici, "N LMA kullanıldı" onaylı stok önerisi, stok formu kişi=ben + son lot, stok birimi. Eski şema bozulmaz.
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},J=x=>JSON.stringify(x);
window.confirm=()=>true;window.alert=()=>{};
try{try{localStorage.removeItem('vbSkL')}catch(_){}await w(500);
if(MODE==='old'){ok(FA===false,'eski sema FA=false');ok(typeof czTu==='function'&&czTu('250.000 TL')===250000,'czTu eski semada da calisir');
ok(typeof yFt!=='undefined'&&typeof yCi!=='undefined'&&yCiW.hidden,'eski sema: cihaz secici gizli');ok(typeof skOner==='function','skOner var');
const d=document.createElement('div');skOner(d,{n:3,b:''},{sorumlu:'Tuna',kurum_id:null,ozet:'x'});ok(d.hidden,'eski sema (SA=false): stok onerisi gosterilmez');
show('stok');ok(vStok.hidden,'eski sema: stok acilmaz');ok(!!document.getElementById('skBr'),'birim secici DOMda (gizli sekmede)')}
else{const c={KU,KI,now:new Date(2026,10,30)},cz=s=>coz(s,c);
// 1) tutar + aşama önerisi
ok(czTu('Etlik KVC LMA teklifi verildi 250.000 TL')===250000,'tutar 250.000 TL');ok(czTu('250 bin')===250000,'tutar 250 bin');ok(czTu('1,2 milyon TL')===1200000,'tutar 1,2 milyon');ok(czTu('₺250000')===250000,'tutar ₺250000');ok(czTu('250.000,50 TL')===250000.5,'tutar kurus');
ok(czTu('3 LMA kullanildi')===null&&czTu('15.03.2026 ziyaret')===null&&czTu('Bilkent 2 sensör')===null,'tutar yanlis pozitif yok');ok(czTu('5 mn')===null&&czTu('5 mn TL')===5e6,'mn yalniz TL ile');
let r=cz('Bilkent KVC icin LMA teklifi verildi 250.000 TL');ok(r.firsat==='teklif'&&r.tutar===250000,'teklif + tutar: '+r.firsat+' '+r.tutar);
// 2) "teklif(i) verildi" asla teslim değil
['Bilkent KVC icin LMA teklifi verildi 250.000 TL','Bilkent teklif verildi','Etlik KVC LMA teklifi verildi','monitör teklifi verildi'].forEach(s=>ok(cz(s).tur!=='teslim','teslim degil: '+s+' → '+cz(s).tur));
ok(cz('Bilkent 2 sensör bıraktım').tur==='teslim'&&cz('Ege Klinik monitör verildi').tur==='teslim','gercek teslim korunur');
ok(cz('ihale kazanildi Etlik lma').firsat==='kazanildi','kazanildi asama');ok(cz('teklif kaybedildi fiyat yuzunden').firsat==='kaybedildi','kaybedildi asama');ok(cz('ihaleyi kaybettik').firsat==='kaybedildi','kaybettik');ok(cz('Bilkent şartname geldi').firsat==='ihale','ihale korunur');
// 4) stok önerisi coz
ok(J(cz('etlik kvc hastada 3 lma kullanildi').stk)===J({n:3,b:''}),'3 lma kullanildi: '+J(cz('etlik kvc hastada 3 lma kullanildi').stk));ok(cz('2 kutu LMA bıraktım').stk&&cz('2 kutu LMA bıraktım').stk.n===2&&cz('2 kutu LMA bıraktım').stk.b==='kutu','2 kutu lma birakildi');ok(!cz('LMA teklifi verildi 250.000 TL').stk&&!cz('3 hocayla konustum').stk,'stok onerisi yanlis pozitif yok');
// Kayıt formu (fırsat sütunları ve cihaz_id var: F satırına anahtar stub)
F.f1.firsat_asama=null;F.f1.tahmini_tutar=null;F.f1.cihaz_id=null;show('kayit');await w(60);kySifir();
ty(yM,'Bilkent KVC LMA teklifi verildi 250.000 TL');await w(450);yOnz.click();await w(40);
ok(!yFaW.hidden&&yFa.value==='teklif'&&!yFtW.hidden&&yFt.value==='250.000','onizleme: asama teklif, tutar 250.000 ('+yFa.value+' / '+yFt.value+')');ok(yTur.value!=='teslim','formda tur teslim degil: '+yTur.value);
ok(CA===true&&!yCiW.hidden,'cihaz secici gorunur');const bk=yCi.querySelector('optgroup[label="Bu kurumda"]');ok(bk&&[...bk.querySelectorAll('option')].some(o=>o.value==='m2'),'kuruma gore: m2 Bu kurumda');ok(![...yCi.options].some(o=>o.value==='m1a'),'alt parca listelenmez');
yCi.value='m2';yCi.dispatchEvent(new Event('change'));ty(yFt,'300.000');yKay.click();await w(120);let x=window.__last;
ok(x.t==='faaliyetler'&&x.r.firsat_asama==='teklif'&&x.r.tahmini_tutar===300000&&x.r.cihaz_id==='m2'&&x.r.tur!=='teslim','insert: asama/tutar/cihaz '+J({a:x.r.firsat_asama,t:x.r.tahmini_tutar,c:x.r.cihaz_id,tur:x.r.tur}));
// geçersiz tutar kaydedilmez; aşama yoksa tutar alanı gizli ve yazılmaz
kySifir();ty(yM,'Bilkent KVC teklif verildi');await w(450);yOnz.click();await w(30);ty(yFt,'abc');const l0=window.__last;yKay.click();await w(80);ok(window.__last===l0&&/Tutar geçersiz/.test(yErr.textContent),'gecersiz tutar engellendi');
yFa.value='';yFa.dispatchEvent(new Event('change'));ok(yFtW.hidden,'asama yoksa tutar gizli');yKay.click();await w(100);ok(window.__last!==l0&&!('tahmini_tutar' in window.__last.r)&&!('firsat_asama' in window.__last.r),'asamasiz kayitta tutar yok');
// 4) kayıt sonrası stok önerisi: varsayılan işaretsiz, onaysız yazmaz; onayla stok_hareketleri insert
kySifir();await loadSk();ty(yM,'Bilkent KVC hastada 3 LMA kullanildi');await w(450);yOnz.click();await w(30);yKay.click();await w(150);
ok(!yStk.hidden&&/Stoktan düş/.test(yStk.textContent),'stok onerisi gorunur');const C=yStk.querySelector('.yskC'),B=yStk.querySelector('.yskB');ok(C&&!C.checked&&B.disabled,'varsayilan isaretsiz, dugme pasif');
ok(yStk.querySelector('.yskP').value==='Tuna','kisi = sorumlu (Tuna)');const n0=DB.stok_hareketleri.length;B.click();await w(80);ok(DB.stok_hareketleri.length===n0,'onaysiz yazilmadi');
yStk.querySelector('.yskK').value='s1';C.checked=true;C.dispatchEvent(new Event('change'));ok(!B.disabled,'onayla dugme etkin');B.click();await w(200);
const h=DB.stok_hareketleri[DB.stok_hareketleri.length-1];ok(DB.stok_hareketleri.length===n0+1&&h.kalem_id==='s1'&&h.miktar===-3&&h.kisi==='Tuna'&&h.tur==='kullanim'&&h.kurum_id==='k3','stok_hareketleri insert '+J(h));
ok(/Stoktan düşüldü/.test(yStk.textContent)&&B.disabled,'basari mesaji, tekrar yazilamaz');let o=null;try{o=JSON.parse(localStorage.getItem('vbSkL'))}catch(_){}ok(o&&o.l==='L100','son lot hatirlandi');
// 3) stok formu: kişi = ben (tuna), son lot dolu
show('stok');await w(80);ok(skKi.value==='Tuna'&&skHd.value!=='Tuna','stok kisi varsayilani ben: '+skKi.value+' → '+skHd.value);ok(skLt.value==='L100'&&skN.value==='4','son lot formda: '+skN.value+'/'+skLt.value);
skKi.value='Hakan';skKi.dispatchEvent(new Event('change'));show('pano');show('stok');await w(60);ok(skKi.value==='Hakan','elle secilen kisi korunur');
// 6) birim: giriş formunda seçici, yeni kalem insert birim; listede birimle gösterim
skT.value='giris';skT.dispatchEvent(new Event('change'));ok(skBrW.hidden,'birim sutunu yoksa (eski kalem satirlari) secici gizli');DB.stok_kalemleri.forEach(k=>k.birim=k.birim||'adet');await loadSk();skTg();ok(!skBrW.hidden&&[...skBr.options].map(o=>o.value).join()==='adet,kutu,paket,set,şişe','birim secici giriste gorunur');
skN.value='9';skLt.value='LB1';skN.dispatchEvent(new Event('input'));skBr.value='kutu';skKi.value='depo';skM.value='5';skF.requestSubmit();await w(150);
const nk=DB.stok_kalemleri.find(k=>k.lot==='LB1');ok(nk&&nk.birim==='kutu','kalem insert birim=kutu '+J(nk));await loadSk();skQ.value='LB1';skList();ok(/5<\/b> kutu/.test(skL.innerHTML),'listede birimle: '+skL.textContent.slice(0,80));skQ.value='';skList();
ok(/5 kutu/.test(skH.textContent),'gecmiste birimle');skT.value='kullanim';skT.dispatchEvent(new Event('change'));ok(skBrW.hidden,'kullanimda birim gizli');
skT.value='giris';skT.dispatchEvent(new Event('change'));skN.value='9';skLt.value='LB1';skLt.dispatchEvent(new Event('input'));ok(skBr.disabled&&skBr.value==='kutu','kayitli lotta birim kilitli');}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
