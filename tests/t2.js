// Tur 2 (GERI_BILDIRIM): çok satırlı yapıştırma → ayrı işler; aynı kök kurum aynı gün çift kayıt uyarısı. ?ml / ?cf: yalnız ekran görüntüsü durumu kurar
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},Q=location.search;
const M3="Bilkent KVC Hija hoca ile Casibrain demo yaptım\nİbni Sina Dr. Işık ziyaret, haftaya ara\nOfiste evrak imzaladım",kur=()=>{const t=new Date().toISOString();KU.k3a={id:'k3a',il:'Ankara',ad:'Bilkent KVC Anestezi',tur:'hastane',ust_id:'k3'};DB.kurumlar.push(KU.k3a);const h={id:'fh',tur:'demo',durum:'gerceklesti',kurum_id:'k3a',sorumlu:'Hakan',ozet:'Narcotrend demo, anestezi ekibi',gerceklesen_tarih:t,created_at:t};F.fh=Object.assign({},h);DB.faaliyetler.push(h)};
try{try{localStorage.removeItem('vbMl')}catch(_){}await w(400);
if(Q==='?ml'){show('kayit');await w(60);kySifir();ty(yM,M3+"\nGazi Üniversitesi yarın gidilecek");await w(400);yOnz.click();return}
if(Q==='?cf'){kur();show('kayit');await w(60);kySifir();yS.value='Tuna';ty(yM,'Bilkent KVC Hija hoca ile görüştüm');await w(400);yOnz.click();yKay.click();return}
ok(mlO(mlS(M3))&&mlS("a\n\n  b \n").length===2,'3 kisa satir coklu mod, bos satir atlanir');ok(!mlO(mlS('tek satir'))&&!mlO(mlS('x'.repeat(130)+'\nikinci')),'tek satir / uzun paragraf tek kart');
ok(!mlO(mlS(Array.from({length:16},(_,i)=>'is '+i).join('\n')))&&mlO(mlS(Array.from({length:15},(_,i)=>'is '+i).join('\n'))),'15 satir sinir');
if(MODE==='old'){ok(FA===false,'eski sema FA=false; mlS/mlO yine calisir')}
else{show('kayit');await w(60);kySifir();ty(yM,M3);await w(400);yOnz.click();await w(30);const R=()=>[...yMl.querySelectorAll('.mlr')];
ok(yDet.classList.contains('ml')&&R().length===3&&/Tümünü ekle \(3\)/.test(yKay.textContent),'coklu onizleme 3 satir '+yKay.textContent);
ok(/Bilkent KVC Hastanesi/.test(R()[0].textContent)&&/Hija/.test(R()[0].textContent)&&/Demo/.test(R()[0].textContent)&&/İbni Sina/.test(R()[1].textContent)&&/Takip:/.test(R()[1].textContent)&&/Kurumsuz/.test(R()[2].textContent),'satir cipleri kurum/kisi/tur/takip '+R().map(r=>r.textContent).join(' | '));
ok(getComputedStyle(yKu.closest('.two')).display==='none'&&getComputedStyle(yS).display!=='none','coklu modda tek kart alanlari gizli, sorumlu gorunur');
yMl.querySelector('[data-mt="tek"]').click();ok(!yDet.classList.contains('ml')&&yKay.textContent==='Kaydet'&&!KY.ml&&/3 ayrı iş/.test(yMl.textContent)&&yMl.querySelector('[data-mt="tek"]').getAttribute('aria-pressed')==='true','tek kart secenegi (gecis dugmesi)');yMl.querySelector('[data-mt="cok"]').click();ok(KY.ml&&KY.ml.length===3,'coklu moda donus');
yMl.querySelector('[data-mx="2"]').click();await w(20);ok(R().length===2&&yM.value.split('\n').length===2&&!/Ofiste/.test(yM.value),'satir cikarma');
ty(yM,yM.value+'\nAnkara Şehir hasta yatak no 12 kontrol');await w(400);let cn=0,cm='';const cf=window.confirm;window.confirm=m=>{cn++;cm=m;return false};const l0=window.__last;yKay.click();await w(60);
ok(window.__last===l0&&cn===1&&/hasta bilgisi/.test(cm)&&/hasta/.test(yErr.textContent)&&yM.value.split('\n').length===3,'kvkk coklu: tek onay, iptal edince eklenmedi');
window.confirm=m=>{cn++;return true};cn=0;const n0=DB.faaliyetler.length;yKay.click();await w(80);const A=window.__last.r;
ok(cn===1&&Array.isArray(A)&&A.length===3&&DB.faaliyetler.length===n0+3,'toplu insert tek istek (dizi) '+(A&&A.length));
ok(A[0].kurum_id==='k3'&&A[0].kisi_id==='p2'&&A[0].tur==='demo'&&A[1].kurum_id==='k1'&&A[1].takip_tarihi&&A.every(r=>r.sorumlu==='Tuna'&&r.durum==='gerceklesti'&&r.gerceklesen_tarih&&r.ham_metin&&!('_p' in r)&&!('_e' in r)),'satir alanlari '+JSON.stringify(A[1]));
const ids=(KY.sonL||[]).slice();ok(ids.length===3&&ids.every(i=>F[i])&&/3 iş eklendi/.test(yOkM.textContent)&&!yGeri.hidden,'eklendi mesaji, geri al gorunur');
yGeri.click();await w(60);ok(window.__del&&JSON.stringify(window.__del.ids)===JSON.stringify(ids)&&ids.every(i=>!F[i])&&DB.faaliyetler.length===n0&&DB.faaliyetler.some(f=>f.id==='f1'),'geri al: yalniz eklenen 3 id silindi');
ok(yM.value.split('\n').length===3&&/3 kayıt geri alındı/.test(yOkM.textContent),'geri al metni geri yukledi');
kySifir();ty(yM,'İbni Sina ziyaret\nGazi Üniversitesi planla');await w(400);yMl.querySelector('[data-mt="cok"]').click();yKay.click();await w(60);const P2=window.__last.r;
// Tur 3: tarihsiz plan engellenmez, varsayılan yarın (eklenenler geri alınır ki sonraki sayımlar bozulmasın)
ok(Array.isArray(P2)&&P2.length===2&&P2[1].durum==='planlandi'&&ymd(new Date(P2[1].planlanan_tarih))===ymd(czD(new Date(),1))&&!yErr.textContent,'planli tarihsiz satir: varsayilan yarin, engel yok '+yErr.textContent);yGeri.click();await w(60);try{localStorage.removeItem('vbMl')}catch(_){}
// ---- çift kayıt ----
kur();ok(oKk(KU,'k3a')==='k3','kok kurum zinciri');const ci=kyCi({durum:'gerceklesti',kurum_id:'k3',sorumlu:'Tuna'});ok(ci&&ci.g.id==='fh'&&!ci.ayni,'kok kurum eslesmesi (alt birimdeki Hakan kaydi)');
ok(!kyCi({durum:'planlandi',kurum_id:'k3',sorumlu:'Tuna'})&&!kyCi({durum:'gerceklesti',kurum_id:'k2',sorumlu:'Tuna'})&&!kyCi({durum:'gerceklesti',kurum_id:null}),'plan/baska kurum/kurumsuz uyari yok');
const fsv=F.fh;delete F.fh;F.fo={id:'fo',durum:'gerceklesti',kurum_id:'k3',sorumlu:'Hakan',ozet:'dun',gerceklesen_tarih:'2020-01-01T10:00:00Z'};ok(!kyCi({durum:'gerceklesti',kurum_id:'k3',sorumlu:'Tuna'}),'eski gun sayilmaz');delete F.fo;F.fh=fsv;
const T='Bilkent KVC Hija hoca ile görüştüm',bas=async()=>{kySifir();yS.value='Tuna';ty(yM,T);await w(400);yOnz.click();yKay.click();await w(40)},C=c=>{yCf.querySelector('[data-c="'+c+'"]').click()};
const l3=window.__last;await bas();ok(!yCf.hidden&&/Bugün Hakan da Bilkent KVC Hastanesi için kayıt girmiş/.test(yCf.textContent)&&/Narcotrend demo/.test(yCf.textContent)&&/Birlikte mi gittiniz/.test(yCf.textContent)&&yCf.querySelectorAll('[data-c]').length===3,'uyari metni ve 3 secenek: '+yCf.textContent);
C('vaz');await w(40);ok(window.__last===l3&&yCf.hidden&&yM.value===T&&/Kaydedilmedi/.test(yErr.textContent),'vazgec: kayit yok, metin korundu');
const n1=DB.faaliyetler.length;yKay.click();await w(40);C('ayri');await w(80);ok(DB.faaliyetler.length===n1+1&&window.__last.r.kurum_id==='k3'&&window.__last.r.sorumlu==='Tuna'&&!DB.faaliyetler.find(f=>f.id==='fh').notlar,'ayri kaydet: yeni kayit, Hakan kaydi degismedi');
const n2=DB.faaliyetler.length;await bas();ok(/Hakan da/.test(yCf.textContent),'baskasinin kaydi oncelikli (kendi kaydi da olsa)');C('ekle');await w(80);const fh=DB.faaliyetler.find(f=>f.id==='fh');
ok(DB.faaliyetler.length===n2&&window.__last.t==='faaliyetler'&&Object.keys(window.__last.r).join()==='notlar'&&/^Birlikte: Tuna\n/.test(fh.notlar)&&fh.notlar.includes('[+Tuna: '+T+']')&&F.fh.notlar===fh.notlar,'ekle: yalniz fh notlar update '+JSON.stringify(fh.notlar));
ok(DB.faaliyetler.filter(f=>f.notlar).length===1&&yDet.hidden&&/Hakan kaydına eklendi/.test(yOkM.textContent)&&!yM.value,'yalniz o id degisti, form temizlendi');
await bas();C('ekle');await w(80);ok((fh.notlar.match(/Birlikte:/g)||[]).length===1&&(fh.notlar.match(/\[\+Tuna:/g)||[]).length===2,'ikinci ekleme Birlikte satirini cogaltmaz');
kySifir();yS.value='Tuna';ty(yM,'Ege Klinik ziyaret');await w(400);yOnz.click();yKay.click();await w(60);ok(yCf.hidden,'ilk Ege kaydi uyarisiz');
kySifir();yS.value='Tuna';ty(yM,'Ege Klinik tekrar ziyaret');await w(400);yOnz.click();const n3=DB.faaliyetler.length;yKay.click();await w(40);await w(80);ok(yCf.hidden&&DB.faaliyetler.length===n3+1,'Tur 3: ayni sorumlunun kendi kaydi uyari vermez, dogrudan kaydedildi');
kySifir();ty(yM,'Ege Klinik demo yaptım\nOfiste evrak');await w(400);yMl.querySelector('[data-mt="cok"]').click();const n4=DB.faaliyetler.length;yKay.click();await w(80);ok(yCf.hidden&&DB.faaliyetler.length===n4+2,'Tur 3 coklu: kendi Ege kaydi uyari vermez, 2 kayit');try{localStorage.removeItem('vbMl')}catch(_){}
window.confirm=cf;
// ---- debounce içinde Enter: bayat KY.ml/L kaydedilmez ----
kySifir();ty(yM,M3);await w(400);ok(KY.ml&&KY.ml.length===3,'onkosul coklu');ty(yM,'Ofiste evrak imzaladım');const n5=DB.faaliyetler.length;yKay.click();await w(80);
ok(DB.faaliyetler.length===n5+1&&!Array.isArray(window.__last.r)&&window.__last.r.ham_metin==='Ofiste evrak imzaladım','3 satir→hemen 1 satir→Enter: yalniz 1 kayit '+JSON.stringify(window.__last.r&&window.__last.r.ham_metin));
kySifir();ty(yM,'Ofiste evrk imzaladm');await w(400);ty(yM,'Ofiste evrak imzaladım (düzeltildi)');yKay.click();await w(80);ok(window.__last.r.ham_metin==='Ofiste evrak imzaladım (düzeltildi)','duzeltip hemen Enter: duzeltilmis metin');
// ---- kyEkle koşullu yazma (sahte istemci) ----
const sf=sb.from,fk=(sel,upd)=>{const c=[];let n=0,m=0;sb.from=()=>{const s={op:'s',c:[]},b={select(){return b},single(){return b},eq(k,v){s.c.push(['eq',k,v]);return b},is(k,v){s.c.push(['is',k,v]);return b},update(r){s.op='u';s.r=r;return b},then(r,j){c.push(s);return Promise.resolve(s.op==='u'?{data:upd(n++)}:{data:sel(m++)}).then(r,j)}};return b};return c};
try{F.fz={id:'fz',notlar:null};let c=fk(()=>({notlar:null,updated_at:'T0'}),()=>[]);let e=await kyEkle({id:'fz'},'x','Tuna');const U=c.filter(s=>s.op==='u');
ok(/bulunamadı ya da değişmiş/.test(e)&&F.fz.notlar===null&&U.length===2&&U[0].c.some(x=>x[0]==='eq'&&x[1]==='updated_at'&&x[2]==='T0')&&!U[0].c.some(x=>x[1]==='notlar'),'0 satir: hata, F degismedi, 2 deneme, updated_at kosulu (not URL\'de yok)');
c=fk(i=>({notlar:i?'B':'A',updated_at:i?'T2':'T1'}),i=>i?[{id:'fz'}]:[]);e=await kyEkle({id:'fz'},'x','Tuna');const U2=c.filter(s=>s.op==='u');
ok(e===null&&U2.length===2&&U2[0].c.some(x=>x[0]==='eq'&&x[1]==='updated_at'&&x[2]==='T1')&&U2[1].c.some(x=>x[0]==='eq'&&x[1]==='updated_at'&&x[2]==='T2')&&/^Birlikte: Tuna\nB\n\[\+Tuna: x\]$/.test(F.fz.notlar),'yaris: ilk 0, taze okuma ile ikinci basarili '+JSON.stringify(F.fz.notlar))}finally{sb.from=sf;delete F.fz}}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
