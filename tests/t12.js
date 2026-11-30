// Tur 12: çevrimdışı plan tamamla/ertele/iptal kuyruğu (t:'plan', koşullu yazma, çakışmada kalıcı hata) ve çevrimdışı cihaz listesi önbelleği (vbOn_ içinde ch)
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},J=x=>JSON.stringify(x);
window.confirm=()=>true;window.alert=()=>{};
try{await w(500);localStorage.removeItem('vbKuyruk');
if(MODE==='old'){ok(typeof kyQP==='function'&&typeof kyCH==='function'&&typeof kyPE==='function','eski sema: tur 12 fonksiyonlari tanimli')}
else{const Q=()=>JSON.parse(localStorage.getItem('vbKuyruk')||'[]'),OL=v=>Object.defineProperty(navigator,'onLine',{value:v,configurable:true}),bg=bugun();
show('kayit');await w(60);
const mk=id=>{const P={id,tur:'ziyaret',durum:'planlandi',kurum_id:'k3',kisi_id:null,urunler:[],planlanan_tarih:bg+'T09:00:00',sorumlu:yS.value||ben(),updated_at:'2026-11-28',notlar:null,ozet:'Bilkent plan '+id};DB.faaliyetler.push(P);F[id]=JSON.parse(JSON.stringify(P));return P},
q=async(m,ch)=>{kySifir();ty(yM,m);await w(450);yErC.checked=true;OL(false);yKay.click();await w(200);OL(true)};
// 1) çevrimdışı tamamla: kuyruğa, sunucuya yazılmaz
const P1=mk('t12a'),nf=DB.faaliyetler.length;await q('Bilkent KVC rutin kontrol yaptım');
let a=Q();const n1=a[0]&&a[0].p.n,s1=a[0]&&a[0].p.s;ok(a.length===1&&a[0].t==='plan'&&a[0].p.pid==='t12a'&&a[0].p.islem==='tamam'&&a[0].p.ua==='2026-11-28'&&P1.durum==='planlandi'&&DB.faaliyetler.length===nf,'cevrimdisi tamamla kuyruga: '+J(a[0]&&a[0].p)+' '+yErr.textContent);
ok(a[0]&&a[0].s&&a[0].s.kurum_id==='k3'&&/KVC/.test(a[0].s.ham_metin)&&a[0].u===me.textContent,'plan ogesinde ozet satir (pano/rapor icin) ve kullanici');
kyQD();const li=document.querySelector('#yKuy li');ok(!!li&&/Plan: tamamlanacak/.test(li.textContent),'kuyruk listesinde etiket: '+(li&&li.textContent));
const pk=pKqK(Q()[0]);ok(/Plan: tamamlanacak/.test(pk.textContent)&&/Gönderilmedi/.test(pk.textContent),'panoda kuyruk kartinda etiket');
ok(/tamamlanacak/.test(yOkM.textContent)&&/sırada/.test(yOkM.textContent),'kullaniciya gorunur durum: '+yOkM.textContent);
// 2) online: koşullu yazma ile tamamlanır
await kyKuyG();await w(250);ok(Q().length===0&&P1.durum==='gerceklesti'&&/\[tamamlandı/.test(P1.notlar||'')&&DB.faaliyetler.length===nf,'online gonderim: plan tamamlandi, yeni kart yok, kuyruk bos: '+J([P1.durum,P1.notlar,Q().length]));
// 3) çakışma: plan bu arada değişti → kalıcı hata, sessiz ezme yok
const P2=mk('t12b');await q('Bilkent KVC ikinci kontrol yaptım');a=Q();ok(a.length===1&&a[0].p.pid==='t12b','cakisma: kuyruga alindi');
P2.updated_at='2026-11-29';P2.notlar='[ertelendi: baska kullanici]';await kyKuyG();await w(250);a=Q();
ok(a.length===1&&a[0].h==='Plan bu arada değişmiş — panodan kontrol edin'&&P2.durum==='planlandi'&&P2.notlar==='[ertelendi: baska kullanici]','cakisma: kalici hata, ogeler kalir, plan ezilmedi: '+J([a[0]&&a[0].h,P2.durum,P2.notlar]));
kyQD();ok(/gönderilemedi/.test(document.getElementById('yKuy').textContent)&&/Plan bu arada değişmiş/.test(document.getElementById('yKuy').textContent),'cakisma: kullaniciya gorunur');
await kyKuyG();await w(100);ok(Q().length===1&&Q()[0].h,'gonderilemeyen tekrar denenmez');
localStorage.removeItem('vbKuyruk');
// 4) plan artık açık değil → kalıcı hata (başka kullanıcı kapatmış)
P2.durum='iptal';const P3=mk('t12c2');await q('Bilkent KVC üçüncü kontrol yaptım');P3.durum='iptal';await kyKuyG();await w(250);a=Q();ok(a.length===1&&a[0].h==='Plan zaten kapatılmış — panodan kontrol edin'&&P3.durum==='iptal','kapanmis plan: kalici hata: '+J([a[0]&&a[0].h,a[0]&&a[0].p,P3]));localStorage.removeItem('vbKuyruk');
// 4b) tur 12 inceleme: biçim farkı (Date.parse), ua yok, yeniden deneme idempotent, çift kuyruk öğesi
{const sm=n=>({tur:'ziyaret',durum:'planlandi',kurum_id:'k3',kisi_id:null,sorumlu:yS.value,ham_metin:n,ozet:n}),pl=(pid,n,ua)=>kyQP({pid,islem:'tamam',s:yS.value,n,y:new Date().toISOString(),ua,x:{},m:null,ki:null},[],null,sm(n));
const P5=mk('t12e');P5.updated_at='2026-11-28T10:00:00+00:00';pl('t12e','Bilkent biçim farkı',"2026-11-28T10:00:00Z");await kyKuyG();await w(250);ok(Q().length===0&&P5.durum==='gerceklesti','Date.parse: +00:00 / Z biçim farkı çakışma sayılmaz: '+J([P5.durum,Q().map(x=>x.h)]));
ok(!!F.t12e&&F.t12e.durum==='gerceklesti','F onbelleği güncellendi');localStorage.removeItem('vbKuyruk');
const P6=mk('t12f');pl('t12f','Bilkent sürümsüz',null);await kyKuyG();await w(250);a=Q();ok(a.length===1&&a[0].h==='Plan sürümü bilinmiyor — panodan kontrol edin'&&P6.durum==='planlandi'&&!P6.notlar,'ua yok: kalıcı hata, yazma yok: '+J([a[0]&&a[0].h,P6.durum]));localStorage.removeItem('vbKuyruk');
const nN=(P1.notlar.match(/\[tamamlandı/g)||[]).length;kyQP({pid:'t12a',islem:'tamam',s:s1,n:n1,y:null,ua:'2026-11-28',x:{},m:null,ki:null},[],null,sm(n1));await kyKuyG();await w(250);ok(Q().length===0&&(P1.notlar.match(/\[tamamlandı/g)||[]).length===nN&&nN===1,'zaten uygulanmış plan: başarı sayılır, öğe kalkar, not tekrarlanmaz');
const P7=mk('t12g');await q('Bilkent KVC yedinci kontrol yaptım');const n7=Q().length;await q('Bilkent KVC yedinci kontrol yaptım');ok(n7===1&&Q().length===1&&/sırada bekleyen/.test(yErr.textContent),'aynı plana ikinci kuyruk öğesi eklenmez, uyarı: '+yErr.textContent+' '+Q().length);localStorage.removeItem('vbKuyruk');delete F.t12e;delete F.t12f;delete F.t12g}
// 5) çevrimdışı iptal/erteleme niyeti
{P2.durum='iptal';delete F.t12b;delete F.t12c2;const P4=mk('t12d');kySifir();ty(yM,'Bilkent KVC planı iptal oldu');await w(450);const e4=KY.er;const ttl=e4&&e4.t;yErC.checked=true;OL(false);yKay.click();await w(200);OL(true);a=Q();ok(a.length===1&&a[0].t==='plan'&&a[0].p.islem===ttl&&P4.durum==='planlandi','iptal/erteleme niyeti kuyruga: '+J([ttl,a[0]&&a[0].p&&a[0].p.islem]));
if(a.length){await kyKuyG();await w(250);ok(Q().length===0&&(ttl==='iptal'?P4.durum==='iptal':P4.planlanan_tarih!==bg+'T09:00:00'||P4.durum==='planlandi'),'iptal/erteleme online gonderim: '+J([ttl,P4.durum,P4.planlanan_tarih,Q()]))}localStorage.removeItem('vbKuyruk')}
// 6) cihaz önbelleği
{const sv={CA,CRM,FA,of:KY.of},k='vbOn_'+me.textContent;CRM=true;FA=true;CA=true;F.t12x={id:'t12x',cihaz_id:null};
CH.t12d1={id:'t12d1',urun:'ZzCihaz X1',seri_no:'S-1',kurum_id:'k3',sorumlu:'Hakan',ust_id:null,fazla_alan:'x',not:'gizli'};CH.t12d2={id:'t12d2',urun:'Arsiv',seri_no:'S-2',kurum_id:'k3',sorumlu:'Hakan',ust_id:null,arsiv_tarihi:'2026-01-01'};
kyOnS();let d=JSON.parse(localStorage.getItem(k)||'null');ok(!!d&&Array.isArray(d.ch)&&d.ch.some(c=>c.id==='t12d1')&&!d.ch.some(c=>c.id==='t12d2')&&d.ci===1&&d.cz>0,'cihaz onbellegi yazildi, arsivli yok: '+J(d&&d.ch&&d.ch.map(c=>c.id)));
ok(!('fazla_alan' in d.ch.find(c=>c.id==='t12d1'))&&!('not' in d.ch.find(c=>c.id==='t12d1')),'yalniz gereken alanlar');
// CA hazır değilken (yükleniyor) eski ch korunur
CA=null;kyOnS();d=JSON.parse(localStorage.getItem(k));ok(d.ch.some(c=>c.id==='t12d1'),'CA hazir degilken eski ch korunur');
// çevrimdışı açılış: CH karışmaz, seçici dolar
const ch0=Object.keys(CH).length;delete CH.t12d1;delete CH.t12d2;CA=false;FA=false;KY.of=1;KY.oc=0;kyOnR();ok(!!KY.chC&&!!KY.chC.t12d1&&!KY.chC.t12d2&&!CH.t12d1,'kyOnR: KY.chC dolar, CH karismaz');
kyCiz();ok(!yCiW.hidden&&/ZzCihaz X1/.test(yCi.innerHTML)&&/S-1/.test(yCi.innerHTML),'cevrimdisi cihaz secici dolu: '+yCiW.hidden);
KY.of=0;CA=true;FA=true;kyCiz();ok(!/ZzCihaz X1/.test(yCi.innerHTML),'cevrimiciyken onbellek kullanilmaz');
// 7 günden eski önbellek kullanılmaz
d=JSON.parse(localStorage.getItem(k));d.cz=Date.now()-8*864e5;localStorage.setItem(k,JSON.stringify(d));CA=false;KY.of=1;kyOnR();ok(!KY.chC,'eski cihaz onbellegi (8 gun) kullanilmaz');
// başka kullanıcı / çıkış: vbOn_ silinir
localStorage.setItem('vbOn_baska',JSON.stringify({z:Date.now(),ku:[],ki:[],ch:[{id:'z'}],cz:Date.now()}));kyOnA();ok(localStorage.getItem('vbOn_baska')===null,'baska kullanicinin onbellegi (ch dahil) silinir');
kyOnT();ok(localStorage.getItem(k)===null,'cikista vbOn_ (ch dahil) silinir');KY.cik=0;
delete F.t12x;KY.of=sv.of||0;KY.chC=null;CA=sv.CA;CRM=sv.CRM;FA=sv.FA;kyCiz()}
}
}catch(e){L.push('FAIL hata: '+e.message+' '+(e.stack||'').slice(0,200))}
const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
