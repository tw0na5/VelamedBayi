// Tur 10b: kuyruktaki kayıtlar panoda ("Gönderilmedi" salt-okunur kart, "N sırada"), raporda uyarı + paylaşım satırı; pano detayında ek kişi × (faaliyet_kisileri delete, hata, HM.FK)
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m);window.alert=()=>{};let CF=true;window.confirm=()=>CF;
try{await w(500);localStorage.removeItem('vbKuyruk');const u=me.textContent,mk=(id,s,us)=>({id,t:'faaliyetler',s:Object.assign({id,tur:'ziyaret',durum:'gerceklesti',kurum_id:'k3'},s),e:[],z:Date.now(),u:us||u});
show('pano');await w(80);
if(FA!==true){ok(!pnC.querySelector('.pkq'),'eski sema: kuyruk karti yok');show('rapor');await w(60);ok(true,'eski sema: rapor acildi')}else{
// 1) Pano: kuyruk kartları sorumlu sütununda, başka kullanıcının öğesi görünmez, F'ye eklenmez
const n0=Object.keys(F).length;localStorage.setItem('vbKuyruk',JSON.stringify([mk('q1',{ozet:'Kuyruk <img src=x onerror=window.__x=1> özet',sorumlu:'Hakan'}),mk('q2',{ham_metin:'İkinci kuyruk satırı\nikinci',sorumlu:'Hakan'}),mk('q3',{ozet:'Başkasının',sorumlu:'Hakan'},'baskasi')]));
dispatchEvent(new CustomEvent('vbKuyruk'));await w(120);const H=pnC.querySelector('section[data-s="Hakan"]'),K=H?H.querySelectorAll('.pkq'):[];
ok(K.length===2&&!pnC.querySelector('[data-q="q3"]'),'pano: yalniz bu kullanicinin 2 kuyruk karti Hakan sutununda: '+K.length);
ok(H&&/2 sırada/.test(H.querySelector('h3').textContent),'pano: baslikta N sirada: '+(H&&H.querySelector('h3').textContent));
ok(K.length&&/Gönderilmedi/.test(K[0].textContent)&&!K[0].draggable&&!K[0].querySelector('.pkok')&&!window.__x&&!K[0].querySelector('img'),'pano: rozet, salt-okunur, esc');
ok(Object.keys(F).length===n0&&!F.q1,'pano: F degismedi');
K[0]&&K[0].click();await w(60);ok(!vKayit.hidden,'pano: kuyruk karti tiklaninca kayit ekrani');
show('pano');await w(60);localStorage.removeItem('vbKuyruk');dispatchEvent(new CustomEvent('vbKuyruk'));await w(120);ok(!pnC.querySelector('.pkq')&&!/sırada/.test(pnC.textContent),'pano: kuyruk bosalinca kartlar kalkar');
// 2) Rapor: uyarı ve paylaşılan metin
localStorage.setItem('vbKuyruk',JSON.stringify([mk('q4',{ozet:'a',sorumlu:'Tuna'}),mk('q5',{ozet:'b'}),mk('q6',{ozet:'c'},'baskasi')]));show('rapor');await w(100);const W=document.getElementById('rpKuy');
ok(W&&/2 kayıt cihazda bekliyor/.test(W.textContent)&&/dahil değil/.test(W.textContent),'rapor: uyari: '+(W&&W.textContent));ok(/2 kayıt cihazda bekliyor/.test(rpMetin().split('\n')[1]),'rapor: paylasilan metinde satir');
localStorage.removeItem('vbKuyruk');dispatchEvent(new CustomEvent('vbKuyruk'));await w(100);ok(!document.getElementById('rpKuy')&&!/cihazda bekliyor/.test(rpMetin()),'rapor: kuyruk bosken uyari yok');
// 3) Ek kişi ×
const p={id:'p9',kurum_id:'k3',ad:'Zeki <b>Ek</b>',rol:'hekim'},p8={id:'p8x',kurum_id:'k3',ad:'Selin Ak',rol:'hekim'};[p,p8].forEach(x=>{DB.kisiler.push(x);KI[x.id]=x});
const f={id:'ek1',tur:'ziyaret',durum:'planlandi',kurum_id:'k3',kisi_id:'p2',ozet:'Ek kisi testi',sorumlu:'Tuna',urunler:[],created_at:'2026-11-28',updated_at:'2026-11-28'};DB.faaliyetler.push(f);F.ek1=JSON.parse(JSON.stringify(f));
DB.faaliyet_kisileri=[{id:'fx1',faaliyet_id:'ek1',kisi_id:'p9'},{id:'fx2',faaliyet_id:'ek1',kisi_id:'p8x'}];HM.fk=true;HM.FK.ek1=['p9','p8x'];show('pano');await w(60);pnAc('ek1');await w(60);
const P=document.getElementById('pdKiE'),X=()=>P.querySelectorAll('.pkiX');ok(X().length===2&&!P.querySelector('b'),'detay: her ek kisiye x, esc: '+P.innerHTML.length);
CF=false;X()[0].click();await w(60);ok(DB.faaliyet_kisileri.length===2&&HM.FK.ek1.length===2,'detay: confirm iptal -> silinmez');CF=true;
const uf=sb.from;sb.from=t=>{const b=uf.call(sb,t);if(t==='faaliyet_kisileri')b.delete=()=>{const r={eq:()=>r,select:()=>r,then:(a,c)=>Promise.resolve({error:{code:'42501',message:'izin yok'}}).then(a,c)};return r};return b};
X()[0].click();await w(80);ok(/Ek kişi çıkarılamadı/.test(pdEr.textContent)&&HM.FK.ek1.length===2&&X().length===2&&!X()[0].disabled,'detay: hata gosterilir, yerel degismez: '+pdEr.textContent);sb.from=uf;
const uf2=sb.from;sb.from=t=>{const b=uf2.call(sb,t);if(t==='faaliyet_kisileri')b.delete=()=>{const r={eq:()=>r,select:()=>r,then:(a,c)=>Promise.resolve({data:[],error:null}).then(a,c)};return r};return b};
X()[0].click();await w(80);ok(/çıkarılamadı \(yetki\)/.test(pdEr.textContent)&&HM.FK.ek1.length===2&&X().length===2&&DB.faaliyet_kisileri.length===2&&!X()[0].disabled,'detay: 0 satir silindi -> yetki hatasi, yerel degismez: '+pdEr.textContent);sb.from=uf2;pdEr.textContent='';
X()[0].click();await w(80);ok(!DB.faaliyet_kisileri.some(r=>r.kisi_id==='p9')&&J(HM.FK.ek1)===J(['p8x'])&&X().length===1&&!/Zeki/.test(P.textContent)&&/Selin/.test(P.textContent),'detay: silindi, HM.FK guncel: '+J(HM.FK.ek1)+' '+P.textContent);
pdX.click();await w(40)}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
function J(x){return JSON.stringify(x)}
