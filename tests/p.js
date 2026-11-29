// B-200 Haftalık rapor (mock): hafta sınırları (yerel saat), özet, kurum grupları, takip, gerçekleşmemiş plan, sorumlu filtresi, CSV, yazdır, XSS, KVKK (ham_metin yok), eski şema.
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),J=x=>JSON.stringify(x);
let blob=null;URL.createObjectURL=b=>{blob=b;return'blob:x'};HTMLAnchorElement.prototype.click=function(){};let pr=0;window.print=()=>{pr++};
try{await w(400);
if(MODE==='old'){ok(FA===false&&tRapor.hidden,'eski sema: rapor sekmesi gizli');show('rapor');ok(vRapor.hidden&&!vPano.hidden,'eski sema: rapor acilmaz');sel('Ankara');ok(!!document.getElementById('kurs'),'il paneli calisiyor')}
else{ok(FA===true&&!tRapor.hidden,'rapor sekmesi gorunur');
const m=rpPzt(new Date()),t=(n,h,mi)=>{const d=rpEk(m,n);d.setHours(h,mi||0,0,0);return d.toISOString()},g=n=>ymd(rpEk(m,n));
const X={a1:{tur:'demo',durum:'gerceklesti',gerceklesen_tarih:t(0,10),created_at:t(0,10),kurum_id:'k1',kisi_id:'p1',urunler:['Casibrain BR-100','diger'],ozet:'=HYPERLINK("x")',ham_metin:'GIZLI_HAM',sonuc:'olumlu',sonraki_adim:'Teklif gönder',takip_tarihi:g(9),sorumlu:'Tuna'},
a2:{tur:'ziyaret',durum:'gerceklesti',gerceklesen_tarih:t(6,23,30),created_at:t(6,23,30),kurum_id:'k3',ozet:'<img src=x onerror=window.__x=1>',ham_metin:'GIZLI_HAM',sorumlu:'Hakan'},
a3:{tur:'ziyaret',durum:'gerceklesti',gerceklesen_tarih:t(7,0,30),created_at:t(7,0,30),kurum_id:'k3',ozet:'sonraki hafta',sorumlu:'Hakan'},
a4:{tur:'egitim',durum:'planlandi',planlanan_tarih:t(2,9),created_at:t(-3,9),kurum_id:'k1',ozet:'plan egitim',sorumlu:'Tuna'},
a5:{tur:'demo',durum:'iptal',planlanan_tarih:t(3,9),created_at:t(-3,9),kurum_id:'k2',ozet:'iptal',sorumlu:'Tuna'},
a6:{tur:'demo',durum:'planlandi',planlanan_tarih:t(-5,9),created_at:t(-9,9),kurum_id:'k2',ozet:'gecmis plan',sorumlu:'Yıldırım'},
a7:{tur:'ziyaret',durum:'gerceklesti',gerceklesen_tarih:t(-1,23,59),created_at:t(-1,23,59),kurum_id:'k2',ozet:'onceki hafta',sorumlu:'Yıldırım'},
a8:{tur:'ziyaret',durum:'gerceklesti',gerceklesen_tarih:t(1,14),created_at:t(1,14),kurum_id:null,kisi_id:'p2',ozet:'kurumsuz kisi',sonuc:'notr',sorumlu:'Tuna'},
a9:{tur:'egitim',durum:'gerceklesti',gerceklesen_tarih:t(0,1),created_at:t(0,1),kurum_id:'k2',ozet:'pazartesi gece',sonuc:'olumsuz',sorumlu:'Yıldırım'},
a10:{tur:'ziyaret',durum:'gerceklesti',gerceklesen_tarih:t(-20,10),created_at:t(-20,10),kurum_id:'k5',ozet:'eski acik takip',takip_tarihi:g(-20),sonraki_adim:'Eski takip',sorumlu:'Tuna'},
a11:{tur:'demo',durum:'iptal',planlanan_tarih:t(-15,9),created_at:t(-16,9),kurum_id:'k5',ozet:'iptal takip',takip_tarihi:g(-15),sorumlu:'Tuna'},
a12:{tur:'ziyaret',durum:'gerceklesti',gerceklesen_tarih:t(-10,10),created_at:t(-10,10),kurum_id:'k6',ozet:'pazartesi takibi',takip_tarihi:g(0),sonraki_adim:'Pzt ara',sorumlu:'Hakan'}};
Object.entries(X).forEach(([id,f])=>F[id]=Object.assign({id,urunler:[]},f));
show('rapor');ok(!vRapor.hidden&&vMap.hidden&&location.hash==='#rapor','rapor ekrani acildi');// Tur 3: filtre varsayılanı Ben; bu test Tüm sorumlular üzerinden
ok(rpSo.value==='Tuna','rapor filtresi varsayilani Ben (Tuna)');rpSo.value='';rpSo.onchange();
const V=rpVeri(m,''),ids=a=>a.map(f=>f.id).sort();
ok(J(ids(V.H))===J(['a1','a2','a4','a5','a8','a9']),'hafta Pzt-Paz yerel (Paz 23:30 dahil, Pzt 00:30 haric, Pzt 01:00 dahil): '+J(ids(V.H)));
ok(V.G.length===4&&V.P.length===1&&V.I.length===1&&V.ku===3,'ozet: 4 gerceklesen, 1 plan, 1 iptal, 3 kurum ('+[V.G.length,V.P.length,V.I.length,V.ku]+')');
ok(J(V.tr)===J({egitim:1,demo:1,ziyaret:2})||V.tr.demo===1&&V.tr.ziyaret===2&&V.tr.egitim===1,'tur dagilimi '+J(V.tr));
ok(V.sn.olumlu===1&&V.sn.notr===1&&V.sn.olumsuz===1&&V.sn._===1,'sonuc dagilimi (girilmemis ayri) '+J(V.sn));
ok(V.gr.find(x=>x.k==='k3').L.some(f=>f.id==='a8'),'kurumsuz faaliyet kisinin kurumunda gruplandi');
ok(V.TK.some(f=>f.id==='a1')&&!V.TK.some(f=>f.id==='f1'),'takip gereken: bu hafta acilan takip var, kapanmis 2020 takibi yok');
ok(V.TK.some(f=>f.id==='a10')&&!V.TK.some(f=>f.id==='a11')&&V.gc(g(-20)),'hafta oncesi acik takip gecikmis olarak listede, iptal yok');
const tkR=nm=>[...rpI.querySelectorAll('table')].pop()&&[...rpI.querySelectorAll('tr')].find(r=>r.textContent.includes(nm));
ok(J(ids(V.GP))===J(['a6'])&&!V.GP.some(f=>V.P.includes(f)),'gerceklesmemis plan yalniz onceki haftalar, bekleyenle tekrar yok: '+J(ids(V.GP)));
ok(/seçili haftadan önceki/.test(rpI.textContent),'gerceklesmemis plan basligi onceki hafta diyor');
ok(!rpKv.hidden&&/hasta adı\/kimlik yazmayın/.test(rpKv.textContent)&&!!rpKv.offsetParent,'KVKK uyarisi gorunur');
ok(/Gecikmiş · /.test((tkR('Cerrahpaşa')||{}).textContent||''),'eski takip Gecikmis etiketli');
ok(/Gecikmiş/.test((tkR('Gazi')||{}).textContent||'')===(g(0)<bugun()),'bu hafta: gecikme bugune gore');
const H=rpI.innerHTML;ok(!/GIZLI_HAM/.test(H)&&!/GIZLI_HAM/.test(rpI.textContent),'KVKK: ham_metin raporda yok');
ok(!window.__x&&!rpI.querySelector('img')&&/&lt;img/.test(H),'XSS ozet kacirildi');
ok(rpI.querySelectorAll('.rpz .cbx').length===6&&/İbni Sina/.test(rpI.textContent)&&/Casibrain BR-100, Diğer/.test(rpI.textContent)&&/Teklif gönder/.test(rpI.textContent),'kutucuklar ve kurum tablosu dolu');
ok(rpB.disabled&&/bu hafta/.test(rpBas.textContent),'bu hafta varsayilan');
F.a13={id:'a13',urunler:[],tur:'ziyaret',durum:'gerceklesti',gerceklesen_tarih:t(2,10),created_at:t(2,10),kurum_id:'k2',ozet:'sorumsuz',sorumlu:null};
rpSo.value='Hakan';rpSo.onchange();ok(/sorumlusu boş kayıtlar bu filtrede gösterilmez \(bu hafta 1 kayıt\)/.test(rpI.textContent)&&!/sorumsuz/.test(rpI.textContent),'sorumlu filtresi: bos sorumlu notu');ok(rpI.querySelectorAll('.rpk').length===1&&/Bilkent/.test(rpI.textContent)&&!/İbni Sina/.test(rpI.querySelector('.rpk').textContent),'sorumlu filtresi Hakan');delete F.a13;rpSo.value='';rpSo.onchange();ok(!document.getElementById('rpBos'),'tumu: not yok');
rpO.click();const Vo=rpVeri(RP.w,'');ok(J(ids(Vo.H))===J(['a6','a7'])&&!rpB.disabled,'onceki hafta: '+J(ids(Vo.H)));
ok(Vo.gc(g(-1))&&!Vo.gc(g(0))&&!/Gecikmiş/.test((tkR('Gazi')||{}).textContent||'x')&&!!tkR('Gazi'),'gecmis hafta: gecikme hafta sonuna gore (Pzt takibi gecikmis degil)');rpS.click();rpS.click();ok(J(ids(rpVeri(RP.w,'').H))===J(['a3']),'sonraki hafta');rpB.click();ok(ymd(RP.w)===ymd(m),'bu haftaya donus');
rpX.click();const u=new Uint8Array(await blob.arrayBuffer()),tx=await blob.text(),ln=tx.replace(/^﻿/,'').split('\r\n');
ok(u[0]===0xEF&&u[1]===0xBB&&u[2]===0xBF,'CSV BOM');ok(ln[0].split(';').length===13&&/^"Bölüm";"Kurum"/.test(ln[0]),'CSV 13 kolon');
ok(ln.some(l=>l.includes('"\'=HYPERLINK(""x"")"')),'CSV formul enjeksiyonu kapali');ok(!/GIZLI_HAM/.test(tx),'CSV ham_metin yok');
ok(ln.filter(l=>/^"Hafta"/.test(l)).length===6&&ln.some(l=>/^"Takip gereken"/.test(l))&&ln.some(l=>/^"Gerçekleşmemiş plan \(önceki\)"/.test(l)),'CSV bolumler');
rpP.click();ok(pr===1&&document.body.classList.contains('rpPr'),'yazdir cagrildi, print sinifi');dispatchEvent(new Event('afterprint'));ok(!document.body.classList.contains('rpPr'),'afterprint sinif kaldirildi');
FA=null;rpCiz();ok(/yükleniyor/.test(rpI.textContent)&&rpX.disabled,'yukleniyor durumu');
FA=false;faErr='Faaliyetler alınamadı: ağ hatası';rpCiz();ok(!rpYok.hidden&&/ağ hatası/.test(rpYok.textContent)&&!tRapor.hidden&&!vRapor.hidden,'hata mesaji, sekme acik');
rpYok.querySelector("[data-re]").click();await w(80);ok(FA===true&&rpYok.hidden,'tekrar dene yukledi');
Object.keys(X).forEach(k=>F[k]=Object.assign({id:k,urunler:[]},X[k]));rpCiz();
const ws=rpVeri(rpEk(m,-7*300),'');ok(!ws.H.length,'bos hafta');RP.w=rpEk(m,-7*300);rpCiz();ok(/faaliyet kaydı yok/.test(rpI.textContent)&&rpX.disabled,'bos hafta mesaji, aktarma kapali');RP.w=m;
show('pano');ok(vRapor.hidden&&!vPano.hidden,'pano bozulmadi');show('kayit');ok(!vKayit.hidden&&vRapor.hidden&&!vPano.hidden,'yazip ekle acilir')}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
