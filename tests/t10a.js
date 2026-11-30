// Tur 10a: soğuk çevrimdışı açılış (liste önbelleği, form açık), 15 sn zaman aşımı sarmalayıcı, sabit istemci id, taslak, kuyruk ×/vbKuyruk olayı, "planı tamamla" varsayılan işaretli
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},J=x=>JSON.stringify(x);
window.confirm=()=>true;window.alert=()=>{};
try{await w(500);localStorage.removeItem('vbKuyruk');sessionStorage.removeItem('vbTaslak');
if(MODE==='old'){ok(typeof kyAg==='function','eski sema: kyAg tanimli')}
else{const Q=()=>JSON.parse(localStorage.getItem('vbKuyruk')||'[]'),YK=()=>document.getElementById('yKuy'),uf=sb.from;let MD='ok',IL=[],EV=0;addEventListener('vbKuyruk',()=>EV++);
const NE=(c,m)=>{const p=Promise.resolve({error:c?{code:c,message:m||'rls'}:{message:'TypeError: Failed to fetch'}});return{select:()=>Object.assign(p.then(x=>x),{single:()=>p})}};
sb.from=t=>{const b=uf.call(sb,t);if(t==='faaliyetler'){const oi=b.insert;b.insert=r=>{IL.push(r);if(MD==='net')return NE();if(MD==='rls')return NE('42501');return oi.call(b,r)};if(MD==='ofl')b.select=()=>{const c={order:()=>c,range:()=>Promise.resolve({error:{message:'TypeError: Failed to fetch'}})};return c}}return b};
show('kayit');await w(60);
// 2) zaman aşımı sarmalayıcı: yalnız /rest/v1 istekleri sinyal alır; dış iptal yayılır
const of=window.fetch,C=[];window.fetch=(u,o)=>{C.push([String(u),o&&o.signal]);return Promise.resolve({ok:true})};
await vbF('https://x.supabase.co/auth/v1/token',{a:1});await vbF('https://x.supabase.co/rest/v1/faaliyetler',{a:1});const ac=new AbortController();await vbF('https://x.supabase.co/rest/v1/iller',{signal:ac.signal});ac.abort();window.fetch=of;
ok(C.length===3&&!C[0][1]&&C[1][1]&&C[1][1] instanceof AbortSignal&&C[2][1]&&C[2][1].aborted,'vbF: yalniz rest sinyal alir, dis iptal yayilir');
ok(kyAg({message:'AbortError: signal is aborted without reason'}),'zaman asimi ag hatasi sayilir');
// 3) sabit istemci id: aynı form tekrar basışı aynı uuid; sıfırlanınca yeni
MD='rls';kySifir();ty(yM,'Ege Klinik ziyaret yaptım');await w(450);yKay.click();await w(200);yKay.click();await w(200);
ok(IL.length>=2&&IL[IL.length-1].id===IL[IL.length-2].id&&!!IL[IL.length-1].id,'tekrar basista ayni id');
// 4) taslak: gönderim başarısızken metin sessionStorage'da; başarıda silinir; açılışta geri yüklenir
ok(/Ege Klinik/.test(sessionStorage.getItem('vbTaslak')||''),'taslak yazildi');
const id0=IL[IL.length-1].id;ty(yM,'Ege Klinik ziyaret yaptım ve eğitim verdim');await w(450);MD='ok';yKay.click();await w(300);
ok(IL[IL.length-1].id!==id0&&sessionStorage.getItem('vbTaslak')===null&&yM.value==='','icerik degisince yeni id, basarida taslak silindi: '+yM.value);
sessionStorage.setItem('vbTaslak',J({u:me.textContent,t:'Kayıp metin Ege'}));KY.tkR=0;kyTkR();ok(yM.value==='Kayıp metin Ege'&&/geri yüklendi/.test(yErr.textContent),'taslak forma geri yuklendi');kySifir();ok(sessionStorage.getItem('vbTaslak')===null,'sifirlayinca taslak silinir');
// 5) kuyruk ×: confirm ile silinir, vbKuyruk olayi
MD='net';kySifir();ty(yM,'Bilkent KVC demo yaptım');await w(450);yKay.click();await w(250);const e0=EV;
const bx=YK()&&YK().querySelector('li button');ok(Q().length===1&&!!bx,'kuyrukta oge ve x dugmesi');
let cf=0;window.confirm=()=>{cf++;return false};bx.click();ok(Q().length===1&&cf===1,'confirm iptal: silinmez');window.confirm=()=>true;bx.click();ok(Q().length===0&&EV>e0&&!YK().querySelector('li'),'x: silindi, vbKuyruk olayi, liste temiz');
// 1) soğuk çevrimdışı: önbellek yaz → listeleri sil → loadF ağ hatası → form açık, listeler önbellekten
MD='ok';const n0=Object.keys(KU).length,m0=Object.keys(KI).length;CRM=true;FA=true;kyOnS();const ck='vbOn_'+me.textContent;const c0=JSON.parse(localStorage.getItem(ck)||'null');
ok(n0>0&&c0&&c0.ku.length===n0&&c0.ki.length===m0&&c0.z>0,'onbellek yazildi (kullaniciya bagli anahtar)');
Object.keys(KU).forEach(k=>delete KU[k]);Object.keys(KI).forEach(k=>delete KI[k]);MD='ofl';await loadF();
ok(KY.of===true&&KY.oc===1&&Object.keys(KU).length===n0&&Object.keys(KI).length===m0,'loadF ag hatasi: listeler onbellekten');
show('kayit');await w(60);kyAc();ok(FA===false&&yForm.hidden===false&&!yYok.hidden&&/Çevrimdışı — son bilinen listeler/.test(yYok.textContent),'form acik, not: '+yYok.textContent);
// çevrimdışı açılışta yazılan kayıt kuyruğa girer
MD='net';ty(yM,'Bilkent KVC demo yaptım');await w(450);yKay.click();await w(250);ok(Q().length===1,'cevrimdisi acilista kayit kuyruga girdi');localStorage.removeItem('vbKuyruk');kyQD();
// süresi dolmuş önbellek kullanılmaz; form yine açık
Object.keys(KU).forEach(k=>delete KU[k]);const ex=JSON.parse(localStorage.getItem(ck));ex.z=Date.now()-8*864e5;localStorage.setItem(ck,J(ex));MD='ofl';await loadF();kyAc();
ok(KY.of===true&&KY.oc===0&&Object.keys(KU).length===0&&yForm.hidden===false&&/listesi yok/.test(yYok.textContent),'7 gunden eski: '+J([KY.of,KY.oc,Object.keys(KU).length,yForm.hidden,yYok.textContent]));
sb.from=uf;MD='ok';await loadF();await loadC();ok(FA===true&&KY.of===0,'cevrimici yukleme: bayrak temiz');kyQD();
// 6) "Planı tamamla" varsayılan işaretli: tek aday, kendi planı, günü gelmiş, aynı kurum
const pT=bugun()+'T09:00:00',mp=(id,x)=>{const p=Object.assign({id,tur:'ziyaret',durum:'planlandi',kurum_id:'k3',kisi_id:null,urunler:[],planlanan_tarih:pT,sorumlu:yS.value||ben(),updated_at:'2026-11-28',notlar:null,ozet:'Bilkent plan '+id},x);DB.faaliyetler.push(p);F[id]=JSON.parse(JSON.stringify(p));return p},rm=id=>{DB.faaliyetler=DB.faaliyetler.filter(f=>f.id!==id);delete F[id]};
mp('v1');kySifir();ty(yM,'Bilkent KVC rutin kontrol yaptım');await w(450);ok(!yErW.hidden&&yErC.checked&&KY.er.g.id==='v1','tek: '+J([yErW.hidden,yErC.checked,KY.er&&KY.er.L.length,KY.ki,KY.ku,KY.durum,yS.value]));rm('v1');
const gy=new Date();gy.setDate(gy.getDate()+3);mp('v2',{planlanan_tarih:ymd(gy)+'T09:00:00'});kySifir();ty(yM,'Bilkent KVC rutin kontrol yaptım');await w(450);ok(!yErW.hidden&&!yErC.checked,'plan gunu gelmemis: isaretsiz');rm('v2');
mp('v3',{sorumlu:yS.value==='Hakan'?'Tuna':'Hakan'});kySifir();ty(yM,'Bilkent KVC rutin kontrol yaptım');await w(450);ok(!yErC.checked,'baska sorumlunun plani: isaretsiz');rm('v3');
mp('v4');mp('v5');kySifir();ty(yM,'Bilkent KVC rutin kontrol yaptım');await w(450);ok(!yErC.checked,'birden cok aday: isaretsiz');rm('v4');rm('v5');kySifir();
// Tur 10 inceleme: 1) toplu satir indeksi anahtarda, kuyrukta tekil id; 2) tamamla isareti tur/urun kurali + kullanici tercihi; 5) KVKK vbOn_ temizligi; 6) zaman asimi GET 30 sn / yazma 15 sn; 7) taslak cikista
{KY.ri={};const a={ham_metin:'Ege aradim',durum:'gerceklesti'},b2={...a},c2={...a};kyRid(a,0);kyRid(b2,1);kyRid(c2,0);ok(a.id&&b2.id&&a.id!==b2.id&&c2.id===a.id,'kyRid: ozdes iki satir farkli id, ayni indeks ayni id');
localStorage.removeItem('vbKuyruk');const s1={id:'dup1',ham_metin:'x'},s2={id:'dup1',ham_metin:'x'};kyQE([[s1,[]],[s2,[]]]);const q2=Q();ok(q2.length===2&&q2[0].id!==q2[1].id&&q2[1].s.id===q2[1].id,'kuyruk: yinelenen id tekillesir');localStorage.removeItem('vbKuyruk');
const sT=window.setTimeout,D=[];window.setTimeout=(f,d)=>{D.push(d);return sT(f,d)};const of2=window.fetch;window.fetch=()=>Promise.resolve({ok:true});await vbF('https://x.supabase.co/rest/v1/a',{method:'GET'});await vbF('https://x.supabase.co/rest/v1/a');await vbF('https://x.supabase.co/rest/v1/a',{method:'POST'});await vbF('https://x.supabase.co/rest/v1/a',{method:'PATCH'});window.fetch=of2;window.setTimeout=sT;ok(J(D.slice(0,4))===J([3e4,3e4,15e3,15e3]),'vbF: GET 30 sn, POST/PATCH 15 sn: '+J(D));
// 2) tamamla isareti
kySifir();mp('t1',{tur:'telefon'});ty(yM,'Bilkent KVC rutin kontrol yaptım');await w(450);ok(!yErW.hidden&&!yErC.checked&&yTur.value!=='telefon','tur uyumsuz: isaretsiz '+yTur.value);rm('t1');
kySifir();mp('t2');ty(yM,'Bilkent KVC rutin kontrol yaptım');await w(450);ok(yErC.checked,'tur uyumlu urunsuz: isaretli');yErC.checked=false;yErC.dispatchEvent(new Event('change',{bubbles:true}));ty(yM,'Bilkent KVC rutin kontrol yaptım bugun');await w(450);ok(!yErC.checked&&KY.er&&KY.er.g.id==='t2','kullanici tercihi korunur (isaretsiz)');rm('t2');
kySifir();mp('t3',{tur:null,urunler:['SafeLM']});ty(yM,'Bilkent KVC rutin kontrol yaptım');await w(450);ok(!yErW.hidden&&!yErC.checked,'plan urunlu kayit urunsuz: kesisim yok, isaretsiz');rm('t3');kySifir();
// 5) KVKK + 7) taslak
localStorage.setItem('vbOn_baska',J({z:Date.now(),ku:[],ki:[]}));localStorage.setItem('vbOn_eski',J({z:Date.now()-9*864e5,ku:[],ki:[]}));localStorage.setItem('vbOn_'+me.textContent,J({z:Date.now(),ku:[],ki:[]}));kyOnA();ok(!localStorage.getItem('vbOn_baska')&&!localStorage.getItem('vbOn_eski')&&!!localStorage.getItem('vbOn_'+me.textContent),'acilis: baska kullanici ve suresi dolan silinir, gecerli kalir');
sessionStorage.setItem('vbTaslak',J({u:me.textContent,t:'x'}));localStorage.setItem('vbOn_baska',J({z:Date.now()}));CRM=true;FA=true;kyOnT();kyOnS();kyTkS('yeni');ok(!Object.keys(localStorage).some(k=>/^vbOn_/.test(k))&&sessionStorage.getItem('vbTaslak')===null,'cikis: tum vbOn_ ve taslak silinir, kyOnS yeniden yazmaz');KY.cik=0}}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
