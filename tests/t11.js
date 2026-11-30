// Tur 11: çevrimdışıyken pano formu gizlemez + kuyruk kartları, rapor bekleyen notu, önbellekten hemen KU/KI, kuyrukta stok önerisi, çıkışta "sakla", cihaz ürün sırası/sorumlu uyarısı, kuyruk satırı kurum+saat
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),J=x=>JSON.stringify(x);
window.confirm=()=>true;window.alert=()=>{};
try{await w(500);localStorage.removeItem('vbKuyruk');localStorage.removeItem('vbStok');
if(MODE==='old'){ok(typeof kyStY==='function'&&typeof kyCP==='function','eski sema: tur 11 fonksiyonlari tanimli')}
else{const Q=()=>JSON.parse(localStorage.getItem('vbKuyruk')||'[]'),uf=sb.from;let MD='ok';
sb.from=t=>{const b=uf.call(sb,t);if(t==='faaliyetler'){if(MD==='ofl')b.select=()=>{const c={order:()=>c,range:()=>Promise.resolve({error:{message:'TypeError: Failed to fetch'}})};return c};if(MD==='slow')b.select=()=>{const c={order:()=>c,range:()=>w(400).then(()=>({error:{message:'TypeError: Failed to fetch'}}))};return c}}return b};
const k0=Object.values(KU)[0];CRM=true;FA=true;kyOnS();const ck='vbOn_'+me.textContent;
// 2) önbellekten hemen: yavaş ağda KU/KI açılışta dolu
const n0=Object.keys(KU).length;Object.keys(KU).forEach(k=>delete KU[k]);Object.keys(KI).forEach(k=>delete KI[k]);CRM=null;FA=null;MD='slow';const pl=loadF();await w(60);
ok(n0>0&&Object.keys(KU).length===n0&&FA===null,'agdan once onbellekten KU doldu: '+J([n0,Object.keys(KU).length,FA]));await pl;
// 1) çevrimdışı: pano çizimi formu gizlemez, kuyruk kartı görünür; rapor notu
MD='ofl';FA=null;await loadF();ok(FA===false&&KY.of===true,'cevrimdisi acilis');
const row={tur:'ziyaret',durum:'gerceklesti',kurum_id:k0&&k0.id,kisi_id:null,urunler:[],ozet:'Bilkent demo yaptim',ham_metin:'Bilkent demo yaptim',sorumlu:ben(),kaynak:'manuel',id:'q-t11-1'};
kyQE([[row,[],{n:2,b:'',u:'sensor',no:''}]]);ok(Q().length===1&&Q()[0].sk&&Q()[0].sk.n===2&&Q()[0].sk.u==='sensor','kuyruk ogesine stok onerisi yazildi');
show('kayit');await w(60);kyAc();pnCiz();show('pano');await w(80);pnCiz();ok(vKayit.hidden===false&&yForm.hidden===false,'pnCiz sonrasi form gorunur: '+J([vKayit.hidden,yForm.hidden]));
ok(!!pnC.querySelector('.pkq')&&/Gönderilmedi/.test(pnC.textContent),'cevrimdisi panoda kuyruk karti');
show('rapor');await w(120);rpCiz();ok(!!document.getElementById('rpKuy')&&/1 kayıt cihazda bekliyor/.test(rpI.textContent),'cevrimdisi raporda bekleyen notu');
show('kayit');await w(60);kyAc();
// 6) kuyruk satırı kurum + saat
kyQD();const li=document.querySelector('#yKuy li'),tx=li?li.textContent:'';ok(!!li&&(!k0||tx.indexOf(k0.ad)>=0)&&/\d\d:\d\d/.test(tx),'kuyruk satirinda kurum ve saat: '+tx);
// 3) stok önerisi: bekleyen kayıt, SA hazırsa kayıt ekranında işaretsiz öneri; değilse bekler
const sa=SA;localStorage.removeItem('vbStok');kyStE({id:'q-t11-1',u:me.textContent,s:row,sk:{n:2,b:'',u:'sensor',no:''}},null);kyStE({id:'q-t11-1',u:me.textContent,s:row,sk:{n:2,b:'',u:'sensor',no:''}},null);ok(kyStQ().length===1,'bekleyen stok onerisi saklandi, ayni id iki kez eklenmez');
const SV=()=>JSON.parse(localStorage.getItem('vbStok')||'[]');localStorage.setItem('vbStok',JSON.stringify(SV().concat([{id:'x-baska',u:'baska_kisi',z:Date.now(),sk:{n:1},h:'b',so:''},{id:'x-eski',u:me.textContent,z:1,sk:{n:1},h:'e',so:''}])));kyStE({id:'q-t11-2',u:me.textContent,s:row,sk:{n:1,b:'',u:'sensor',no:''}},null);
ok(SV().some(x=>x.id==='x-baska')&&!SV().some(x=>x.id==='x-eski')&&SV().length===3,'yazim: baskasinin ogesi korunur, kendi suresi dolmus silinir: '+SV().map(x=>x.id));kyStD('q-t11-2');ok(SV().length===2,'kyStD yalniz kendi ogesini siler');
SA=false;ok(kyStY()===0&&kyStQ().length===1,'stok hazir degil: bekler');SA=true;yStk.innerHTML='';yStkQ.innerHTML='';const g=kyStY();ok(g===1&&kyStQ().length===1&&!!yStkQ.querySelector('.yskS')&&!yStk.querySelector('.yskS')&&!(yStkQ.querySelector('.yskC')||{}).checked,'kuyruk onerisi ayri kapta, onay kutusu isaretsiz, gosterimle silinmez');
kyStY();ok(yStkQ.querySelectorAll('.yskS').length===1,'tekrar cagri ayni oneriyi ikilemez');const gb=[...yStkQ.querySelectorAll('button')].find(b=>b.textContent==='Gerek yok');ok(!!gb,'Gerek yok dugmesi var');gb.click();ok(kyStQ().length===0&&!yStkQ.querySelector('.yskS')&&SV().some(x=>x.id==='x-baska'),'Gerek yok: silindi, baskasininki duruyor');
kyStE({id:'q-t11-3',u:me.textContent,s:row,sk:{n:2,b:'',u:'sensor',no:''}},null);kyStY();let dm=yStkQ.querySelector('.yskM');if(!dm){dm=document.createElement('span');dm.className='yskM';yStkQ.querySelector('.yskS').appendChild(dm)}dm.textContent='Stoktan düşüldü: x';await w(60);ok(kyStQ().length===0,'dusum sonrasi vbStok silindi');yStkQ.innerHTML='';localStorage.removeItem('vbStok');SA=sa;
// 4) çıkış: ikinci soru "SİLİNSİN mi" (Tamam=sil, İptal=sakla)
let M=[],A2=false;const so0=sb.auth.signOut;sb.auth.signOut=()=>{};window.confirm=m=>{M.push(m);return M.length===1?true:A2};document.getElementById('out').click();await w(100);
ok(M.length===2&&/SİLİNSİN/.test(M[1])&&Q().length===1,'cikis: Iptal saklar: '+J(M));
M=[];A2=true;KY.cik=0;document.getElementById('out').click();await w(100);ok(Q().length===0,'cikis: Tamam siler');KY.cik=0;
kyStE({id:'q-t11-4',u:me.textContent,s:row,sk:{n:1}},null);localStorage.setItem('vbStok',JSON.stringify(SV().concat([{id:'x-baska',u:'baska_kisi',z:Date.now(),sk:{n:1},h:'b',so:''}])));kyOnT();ok(SV().length===1&&SV()[0].u==='baska_kisi','kyOnT yalniz kendi vbStok ogelerini siler');KY.cik=0;localStorage.removeItem('vbStok');
// 23503 mesajı
localStorage.removeItem('vbKuyruk');{const r2=Object.assign({},row,{id:'q-t11-fk'});kyQE([[r2,[],null]]);const ui=sb.from;sb.from=t=>t==='faaliyetler'?{insert:()=>({select:()=>({single:()=>Promise.resolve({error:{code:'23503',message:'fk'}})})})}:ui.call(sb,t);kyQK=0;await kyKuyG();sb.from=ui;ok(Q().length===1&&/artık yok/.test(Q()[0].h||''),'23503: kalici hata mesaji: '+J(Q()[0]&&Q()[0].h));localStorage.removeItem('vbKuyruk')}
// 5) cihaz ürün sırası ve sorumlu uyarısı
KY.c={urunler:['Casibrain BR-100']};ok(kyCP({urun:'NIRS monitor'})===1&&kyCP({urun:'Casibrain BR-100'})===1&&kyCP({urun:'Narcotrend'})===0,'kyCP: metindeki urune uyan cihaz 1');
KY.c={urunler:['A','']};ok(kyCP({urun:'Ana monitor'})===0,'kyCP: kisa/bos ilk kelime eslesmez');KY.c={urunler:['Ağrı monitörü']};ok(kyCP({urun:'Ana monitor'})===1&&kyCP({urun:'LMA'})===0,'kyCP: monitor eslesir');
CH.t11={id:'t11',urun:'Casibrain',sorumlu:'Hakan'};yCi.innerHTML='<option value="t11">x</option>';yCi.value='t11';yS.value=yS.value==='Hakan'?'Tuna':yS.value;if(yS.value==='Hakan')yS.value='Yıldırım';yCiN.textContent='';kyCiU();ok(/Hakan üzerinde görünüyor/.test(yCiN.textContent),'baska sorumlu uyarisi: '+yCiN.textContent);delete CH.t11;
sb.from=uf;sb.auth.signOut=so0}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
