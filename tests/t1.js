// Tur 1 (GERI_BILDIRIM): kurumsuz kayıt, KVKK onayı, rapor kopyala/paylaş, teslim çözümlemesi, karakter sayacı
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))};
try{await w(400);const sy=t=>{const s=t._say;return s&&!s.hidden?s.textContent:''};
if(MODE==='old'){ok(FA===false,'eski sema FA=false');ok(typeof kvH==='function'&&kvH('12345678901'),'kvH eski semada da var');
ty(kA,'x'.repeat(8500));ok(/Kalan karakter: 1\.500/.test(sy(kA)),'kart aciklama sayaci '+sy(kA));ty(kA,'');ok(!sy(kA),'kisa metinde sayac gizli')}
else{const c={KU,KI,now:new Date(2026,10,25)},tr=s=>coz(s,c).tur;
ok(tr("Ege Klinik'e cihazı bıraktım")==='teslim','biraktim teslim');ok(tr('Monitör depoya bırakıldı')==='teslim','birakildi teslim');ok(tr('Cihaz teslim ettim')==='teslim','teslim ettim');ok(tr('Ege Klinik monitör verildi')==='teslim','verildi teslim');ok(tr('Bilkent 2 sensör bıraktım')==='teslim','sensor biraktim teslim');['Dr. X hocaya broşür bıraktım','kartvizit bıraktım','mesaj bıraktım','bilgisi verildi','haber verildi','söz verildi'].forEach(s=>ok(tr(s)!=='teslim','teslim degil: '+s+' → '+tr(s)));
ok(tr('Bilkent teklif verildi')!=='teslim'&&tr('Bilkent eğitim verildi')==='egitim','teklif/egitim verildi teslim degil '+tr('Bilkent teklif verildi'));
ok(kvH('TC 12345678901')&&kvH('tel 0532 123 45 67')&&kvH('5321234567')&&kvH('hastaya bağlandı')&&kvH('Yatak no 12')&&kvH('protokol numarası 55'),'kvkk desenleri yakalanir');
ok(!kvH("Bilkent Şehir Hastanesi'nde demo")&&!kvH('15.03.2026 12.30 ziyaret')&&!kvH('250.000 TL teklif')&&!kvH('',null),'kvkk yanlis pozitif yok');
show('kayit');await w(60);kySifir();yKay.click();await w(40);ok(/Ne yapıldığını/.test(yErr.textContent),'bos metin engellendi');
const l0=window.__last;ty(yM,'Ofiste evrak imzaladım');await w(450);ok(!KY.ku&&!KY.ki,'kurum/kisi bos');yKay.click();await w(80);
const r=window.__last.r;ok(window.__last!==l0&&window.__last.t==='faaliyetler'&&r.kurum_id==null&&r.kisi_id==null&&r.ozet==='Ofiste evrak imzaladım','kurumsuz kayit insert '+JSON.stringify(r));
const kid=Object.keys(F).find(k=>F[k].ozet==='Ofiste evrak imzaladım');show('pano');await w(80);ok(!!kid&&!!pnC.querySelector(`[data-id="${kid}"]`)&&/Ofiste evrak/.test(pnC.textContent),'kurumsuz kart panoda');
const cf=window.confirm;let cm='';window.confirm=m=>{cm=m;return false};show('kayit');kySifir();const l1=window.__last;ty(yM,'Bilkent hasta yatak no 12 kontrol');await w(450);yKay.click();await w(80);
ok(window.__last===l1&&/hasta bilgisini/.test(yErr.textContent)&&yM.value&&/Yine de kaydedilsin mi\?/.test(cm),'kvkk iptal: kaydedilmedi, metin korundu');
window.confirm=()=>true;yKay.click();await w(80);ok(window.__last!==l1&&/hasta/.test(window.__last.r.ham_metin),'kvkk onay: kaydedildi');
show('pano');await w(60);pnAc(kid);await w(40);window.confirm=m=>{cm=m;return false};ty(pdNo,'TC 12345678901');const l2=window.__last;pdKy.click();await w(60);
ok(window.__last===l2&&/hasta bilgisini/.test(pdEr.textContent)&&pnDlg.open,'kart detay kvkk iptal');window.confirm=()=>true;pdKy.click();await w(80);ok(window.__last!==l2&&window.__last.r.notlar==='TC 12345678901','kart detay kvkk onay kaydetti');
window.confirm=cf;if(pnDlg.open){PN.dt=false;pnDlg.close()}
show('kayit');ty(yM,'x'.repeat(3900));ok(!sy(yM),'sayac %80 altinda gizli');ty(yM,'x'.repeat(4100));ok(sy(yM)==='Kalan karakter: 900','yM sayac '+sy(yM));ty(yM,'x'.repeat(5000));ok(/sınırına ulaşıldı/.test(sy(yM)),'sinir mesaji');ty(yM,'');ok(!sy(yM),'temizlenince gizli');
pnAc('f1');await w(40);ty(pdNo,'y'.repeat(4500));ok(sy(pdNo)==='Kalan karakter: 500','kart not sayaci '+sy(pdNo));PN.dt=false;pnDlg.close();kySifir();
show('rapor');await w(80);ok(!rpKp.hidden&&!rpKp.disabled,'metni kopyala gorunur, etkin');const t=rpMetin();ok(/^Haftalık faaliyet raporu/.test(t)&&/Kurum belirtilmemiş/.test(t)&&/Ofiste evrak/.test(t),'rapor metni: '+t.split('\n').slice(0,4).join(' | '));
let cp='';try{Object.defineProperty(navigator,'clipboard',{value:{writeText:async x=>{cp=x}},configurable:true})}catch(_){}
rpKp.click();await w(60);ok(cp===t,'kopyala panoya yazdi');ok(rpSh.hidden===(typeof navigator.share!=='function'),'paylas yalniz share varsa');
let sh=null;Object.defineProperty(navigator,'share',{value:async d=>{sh=d},configurable:true});rpSh.click();await w(40);ok(sh&&sh.text===t,'paylas metni gonderdi');
Object.defineProperty(navigator,'share',{value:async()=>{throw Object.assign(new Error('x'),{name:'AbortError'})},configurable:true});rpSh.click();await w(40);ok(!/Paylaşılamadı/.test(tsM.textContent),'iptal edilen paylasim hata vermez')}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
