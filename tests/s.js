// B-106 Stok (mock): menü/geri, giriş (mevcut + yeni lot), kullanım, transfer (çift satır aynı transfer_id), negatif stok onayı, SKT uyarısı, doğrulama, arama, XSS, eski şema.
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),J=x=>JSON.stringify(x);
const H=()=>DB.stok_hareketleri,sd=(k,p)=>skDur().filter(d=>d.kalem_id===k&&d.kisi===p).reduce((a,d)=>a+d.adet,0);
let cf=0,cfR=true;window.confirm=()=>{cf++;return cfR};
const sub=async(t,o)=>{skT.value=t;skT.dispatchEvent(new Event('change'));skU.value=o.u||'LMA';skN.value=o.n||'';skLt.value=o.l||'';skS.value=o.s||'';skKi.value=o.k||'depo';skHd.value=o.h||'Tuna';skM.value=o.m;skNt.value=o.nt||'';skU.dispatchEvent(new Event('input'));skS.value=o.s||'';skEr.textContent='';skOk.textContent='';const n0=H().length;skF.requestSubmit();await w(80);return H().length-n0};
try{await w(500);const sa0=SA,rq0=skRq;if(MODE==='ok'){ok(sa0===true,'otomatik yukleme: start() stok.js yuklenmeden calisirsa loadSk cagriliyor mu (SA='+sa0+', skRq='+rq0+')');if(sa0!==true)await loadSk()}else{ok(sa0===false,'eski sema otomatik yukleme (SA='+sa0+')');if(sa0!==false)await loadSk()}
if(MODE==='old'){ok(SA===false&&tStok.hidden,'eski sema: stok sekmesi gizli');mnB.click();ok(mStok.hidden&&!mnL.hidden,'eski sema: menude Stok gizli');mnB.click();show('stok');ok(vStok.hidden&&!vPano.hidden,'eski sema: stok acilmaz, pano');sel('Ankara');ok(!!document.getElementById('kurs'),'il paneli calisiyor')}
else{ok(SA===true&&!tStok.hidden,'stok yuklendi');ok(__sel.includes('stok_durum')&&__sel.includes('stok_kalemleri')&&__sel.includes('stok_hareketleri'),'3 kaynak sorgulandi');
mnB.click();ok(!mStok.hidden,'menude Stok gorunur');mStok.click();await w(50);ok(!vStok.hidden&&vPano.hidden&&location.hash==='#stok'&&mnL.hidden,'menuden Stok acildi');
ok(!pGeri.hidden,'geri dugmesi gorunur');pGeri.click();ok(!vPano.hidden&&vStok.hidden&&location.hash!=='#stok','geri: pano');show('stok');await w(50);
const tr=[...skOz.querySelectorAll('tbody tr')],row=n=>tr.find(r=>r.cells[0].textContent===n);
ok(tr.length===3,'ozet 3 satir: '+tr.length);const r3=row('LMA 3');ok(r3&&r3.cells[2].classList.contains('neg')&&r3.cells[2].textContent==='-2'&&/Negatif stok/.test(r3.textContent),'ozet: Tuna -2 negatif');
const r4=row('LMA 4');ok(r4&&/SKT uyar/.test(r4.textContent),'ozet: LMA 4 SKT uyarisi');ok(row('LMA 5')&&!/SKT uyar/.test(row('LMA 5').textContent),'ozet: uzak SKT uyarisiz');
ok(/SKT 30 gün kaldı/.test(skL.textContent),'liste: SKT 30 gun kaldi');
let d=await sub('giris',{n:'4',l:'l100',k:'Tuna',m:5});ok(d===1&&DB.stok_kalemleri.length===3&&sd('s1','Tuna')===5&&/Kaydedildi/.test(skOk.textContent),'giris mevcut lot (buyuk/kucuk harf) +5: '+skEr.textContent);
d=await sub('giris',{n:'6',l:'YENI1',s:'2030-01-01',k:'depo',m:7});const nk=DB.stok_kalemleri.find(k=>k.lot==='YENI1');ok(d===1&&nk&&nk.skt==='2030-01-01'&&nk.numara==='6'&&sd(nk.id,'depo')===7,'giris yeni lot kalem+hareket: '+J(nk));
d=await sub('kullanim',{n:'4',l:'L100',k:'Tuna',m:2,nt:'Ameliyathane'});const ku=H()[H().length-1];ok(d===1&&ku.miktar===-2&&ku.tur==='kullanim'&&ku.kisi==='Tuna'&&sd('s1','Tuna')===3&&cf===0,'kullanim -2 onaysiz');
d=await sub('transfer',{n:'4',l:'L100',k:'depo',h:'Hakan',m:3});const T=H().slice(-2);ok(d===2&&T[0].transfer_id&&T[0].transfer_id===T[1].transfer_id&&T[0].miktar===-3&&T[0].kisi==='depo'&&T[1].miktar===3&&T[1].kisi==='Hakan'&&T.every(x=>x.tur==='transfer'&&x.kalem_id==='s1'),'transfer cift satir ayni transfer_id: '+J(T));
ok(__last.t==='stok_hareketleri'&&Array.isArray(__last.r)&&__last.r.length===2,'transfer tek insert cagrisi');ok(sd('s1','depo')===7&&sd('s1','Hakan')===3,'transfer sonrasi depo 7 Hakan 3');
ok(/Depo → Hakan: 3 adet/.test(skH.textContent),'gecmis: transfer tek satir');
cfR=false;cf=0;d=await sub('kullanim',{n:'5',l:'L300',k:'Erkan',m:1});ok(cf===1&&d===0,'negatif kullanim: onay soruldu, iptal -> yazilmadi');
cfR=true;cf=0;d=await sub('transfer',{n:'5',l:'L300',k:'Erkan',h:'Tuna',m:2});ok(cf===1&&d===2&&sd('s3','Erkan')===-2,'negatif transfer onayla yazildi');
d=await sub('kullanim',{n:'5',l:'L300',k:'depo',m:0});ok(d===0&&/1 ile 1.000.000/.test(skEr.textContent),'miktar 0 reddedildi');
d=await sub('kullanim',{n:'5',l:'L300',k:'depo',m:'2.5e7'});ok(d===0,'miktar >1e6 reddedildi (tarayici max dogrulamasi ya da kod): '+skEr.textContent);
d=await sub('transfer',{n:'5',l:'L300',k:'Tuna',h:'Tuna',m:1});ok(d===0&&/aynı olamaz/.test(skEr.textContent),'ayni kaynak/hedef reddedildi');
d=await sub('kullanim',{n:'9',l:'YOK',k:'depo',m:1});ok(d===0&&/kayıtlı değil/.test(skEr.textContent)&&DB.stok_kalemleri.length===4,'kayitsiz lotta kullanim reddedildi, kalem acilmadi');
d=await sub('sayim',{n:'5',l:'L300',k:'depo',m:20});ok(d===0&&/aynı/.test(skEr.textContent),'sayim ayni -> yazilmadi');
d=await sub('sayim',{n:'5',l:'L300',k:'depo',m:15});ok(d===1&&H()[H().length-1].miktar===-5&&sd('s3','depo')===15,'sayim farki -5');
d=await sub('giris',{n:'7',l:'<img src=x onerror=window.__x=1>',k:'depo',m:1,nt:'<b>x</b>'});await w(100);ok(d===1&&!window.__x&&!skL.querySelector('img')&&!skH.querySelector('img,b b'),'XSS: lot/not kacisli');
skQ.value='L300';skQ.dispatchEvent(new Event('input'));await w(250);let rs=[...skL.querySelectorAll('.skr')];ok(rs.length===1&&/L300/.test(rs[0].textContent),'arama lot: '+rs.length);
skQ.value='lma 6';skQ.dispatchEvent(new Event('input'));await w(250);rs=[...skL.querySelectorAll('.skr')];ok(rs.length===1&&/YENI1/.test(rs[0].textContent),'arama numara: '+rs.length);
skQ.value='zzz';skQ.dispatchEvent(new Event('input'));await w(250);ok(!skL.querySelector('.skr')&&/eşleşen/.test(skL.textContent),'arama sonucsuz mesaj');skQ.value='';skQ.dispatchEvent(new Event('input'));await w(250);
skT.value='giris';skT.dispatchEvent(new Event('change'));skU.value='LMA';skN.value='8';skLt.value='';skU.dispatchEvent(new Event('input'));skS.value='2031-02-02';skLt.value='YL1';skLt.dispatchEvent(new Event('input'));ok(skS.value==='2031-02-02'&&!skS.disabled,'SKT once girildi, yeni lot yazilinca korundu: '+skS.value);
skN.value='4';skLt.value='L100';skLt.dispatchEvent(new Event('input'));ok(skS.value===DB.stok_kalemleri[0].skt&&skS.disabled,'mevcut kalem: SKT kalemden dolduruldu');skLt.value='YL2';skLt.dispatchEvent(new Event('input'));ok(skS.value===''&&!skS.disabled,'mevcut kalemden cikinca otomatik SKT temizlendi');
d=await sub('kullanim',{n:'5',l:'L300',k:'depo',m:'2.5'});ok(d===0&&/tam sayı/.test(skEr.textContent),'ondalik miktar hata mesajiyla reddedildi: '+skEr.textContent);
cfR=false;cf=0;d=await sub('giris',{n:'8',l:'ESKI1',s:'2020-01-01',k:'depo',m:1});ok(cf===1&&d===0&&!DB.stok_kalemleri.some(k=>k.lot==='ESKI1'),'gecmis SKT: onay soruldu, iptal -> yazilmadi');
cfR=true;cf=0;d=await sub('giris',{n:'8',l:'ESKI1',s:'2020-01-01',k:'depo',m:1});ok(cf===1&&d===1,'gecmis SKT onayla yazildi');cf=0;d=await sub('giris',{n:'5',l:'L300',k:'depo',m:1});ok(cf===0&&d===1,'gelecek SKT onay sorulmadi');
d=await sub('sayim',{n:'5',l:'L300',k:'depo',m:0});await w(100);const t2=[...skOz.querySelectorAll('tbody tr')],r5=t2.find(r=>r.cells[0].textContent==='LMA 5'),r7=t2.find(r=>r.cells[0].textContent==='LMA 7');ok(d===1&&r5&&/Bitti/.test(r5.textContent)&&!/Kritik/.test(r5.textContent),'stok 0: Bitti, kritik yok: '+(r5&&r5.textContent));ok(r7&&/Kritik stok/.test(r7.textContent)&&!/Bitti/.test(r7.textContent),'0<stok<=esik: kritik');
ok(!Object.keys(DB.stok_hareketleri[0]).some(k=>/hasta|tc|kimlik/i.test(k)),'KVKK: hasta alani yok');
show('pano');ok(!vPano.hidden&&vStok.hidden,'pano bozulmadi')}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
