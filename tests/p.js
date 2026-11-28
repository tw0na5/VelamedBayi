// B-200 Haftalık rapor (mock): hafta sınırları (yerel saat), özet, kurum grupları, takip, gerçekleşmemiş plan, sorumlu filtresi, CSV, yazdır, XSS, KVKK (ham_metin yok), eski şema.
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),J=x=>JSON.stringify(x);
let blob=null;URL.createObjectURL=b=>{blob=b;return'blob:x'};HTMLAnchorElement.prototype.click=function(){};let pr=0;window.print=()=>{pr++};
try{await w(400);
if(MODE==='old'){ok(FA===false&&tRapor.hidden,'eski sema: rapor sekmesi gizli');show('rapor');ok(vRapor.hidden&&!vMap.hidden,'eski sema: rapor acilmaz');sel('Ankara');ok(!!document.getElementById('kurs'),'il paneli calisiyor')}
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
a9:{tur:'egitim',durum:'gerceklesti',gerceklesen_tarih:t(0,1),created_at:t(0,1),kurum_id:'k2',ozet:'pazartesi gece',sonuc:'olumsuz',sorumlu:'Yıldırım'}};
Object.entries(X).forEach(([id,f])=>F[id]=Object.assign({id,urunler:[]},f));
show('rapor');ok(!vRapor.hidden&&vMap.hidden&&location.hash==='#rapor'&&tRapor.getAttribute('aria-selected')==='true','rapor ekrani acildi');
const V=rpVeri(m,''),ids=a=>a.map(f=>f.id).sort();
ok(J(ids(V.H))===J(['a1','a2','a4','a5','a8','a9']),'hafta Pzt-Paz yerel (Paz 23:30 dahil, Pzt 00:30 haric, Pzt 01:00 dahil): '+J(ids(V.H)));
ok(V.G.length===4&&V.P.length===1&&V.I.length===1&&V.ku===3,'ozet: 4 gerceklesen, 1 plan, 1 iptal, 3 kurum ('+[V.G.length,V.P.length,V.I.length,V.ku]+')');
ok(J(V.tr)===J({egitim:1,demo:1,ziyaret:2})||V.tr.demo===1&&V.tr.ziyaret===2&&V.tr.egitim===1,'tur dagilimi '+J(V.tr));
ok(V.sn.olumlu===1&&V.sn.notr===1&&V.sn.olumsuz===1&&V.sn._===1,'sonuc dagilimi (girilmemis ayri) '+J(V.sn));
ok(V.gr.find(x=>x.k==='k3').L.some(f=>f.id==='a8'),'kurumsuz faaliyet kisinin kurumunda gruplandi');
ok(V.TK.some(f=>f.id==='a1')&&!V.TK.some(f=>f.id==='f1'),'takip gereken: bu hafta acilan takip var, 2020 takibi yok');
const gp=ids(V.GP),beklenen=['a6'].concat(g(2)<bugun()?['a4']:[]).sort();ok(J(gp)===J(beklenen),'gerceklesmemis plan '+J(gp)+' beklenen '+J(beklenen));
const H=rpI.innerHTML;ok(!/GIZLI_HAM/.test(H)&&!/GIZLI_HAM/.test(rpI.textContent),'KVKK: ham_metin raporda yok');
ok(!window.__x&&!rpI.querySelector('img')&&/&lt;img/.test(H),'XSS ozet kacirildi');
ok(rpI.querySelectorAll('.rpz .cbx').length===6&&/İbni Sina/.test(rpI.textContent)&&/Casibrain BR-100, Diğer/.test(rpI.textContent)&&/Teklif gönder/.test(rpI.textContent),'kutucuklar ve kurum tablosu dolu');
ok(rpB.disabled&&/bu hafta/.test(rpBas.textContent),'bu hafta varsayilan');
rpSo.value='Hakan';rpSo.onchange();ok(rpI.querySelectorAll('.rpk').length===1&&/Bilkent/.test(rpI.textContent)&&!/İbni Sina/.test(rpI.querySelector('.rpk').textContent),'sorumlu filtresi Hakan');rpSo.value='';rpSo.onchange();
rpO.click();const Vo=rpVeri(RP.w,'');ok(J(ids(Vo.H))===J(['a6','a7'])&&!rpB.disabled,'onceki hafta: '+J(ids(Vo.H)));rpS.click();rpS.click();ok(J(ids(rpVeri(RP.w,'').H))===J(['a3']),'sonraki hafta');rpB.click();ok(ymd(RP.w)===ymd(m),'bu haftaya donus');
rpX.click();const u=new Uint8Array(await blob.arrayBuffer()),tx=await blob.text(),ln=tx.replace(/^﻿/,'').split('\r\n');
ok(u[0]===0xEF&&u[1]===0xBB&&u[2]===0xBF,'CSV BOM');ok(ln[0].split(';').length===13&&/^"Bölüm";"Kurum"/.test(ln[0]),'CSV 13 kolon');
ok(ln.some(l=>l.includes('"\'=HYPERLINK(""x"")"')),'CSV formul enjeksiyonu kapali');ok(!/GIZLI_HAM/.test(tx),'CSV ham_metin yok');
ok(ln.filter(l=>/^"Hafta"/.test(l)).length===6&&ln.some(l=>/^"Takip gereken"/.test(l))&&ln.some(l=>/^"Gerçekleşmemiş plan"/.test(l)),'CSV bolumler');
rpP.click();ok(pr===1&&document.body.classList.contains('rpPr'),'yazdir cagrildi, print sinifi');dispatchEvent(new Event('afterprint'));ok(!document.body.classList.contains('rpPr'),'afterprint sinif kaldirildi');
FA=null;rpCiz();ok(/yükleniyor/.test(rpI.textContent)&&rpX.disabled,'yukleniyor durumu');
FA=false;faErr='Faaliyetler alınamadı: ağ hatası';rpCiz();ok(!rpYok.hidden&&/ağ hatası/.test(rpYok.textContent)&&!tRapor.hidden&&!vRapor.hidden,'hata mesaji, sekme acik');
document.getElementById('rpRe').click();await w(80);ok(FA===true&&rpYok.hidden,'tekrar dene yukledi');
Object.keys(X).forEach(k=>F[k]=Object.assign({id:k,urunler:[]},X[k]));rpCiz();
const ws=rpVeri(rpEk(m,-7*300),'');ok(!ws.H.length,'bos hafta');RP.w=rpEk(m,-7*300);rpCiz();ok(/faaliyet kaydı yok/.test(rpI.textContent)&&rpX.disabled,'bos hafta mesaji, aktarma kapali');RP.w=m;
show('board');ok(vRapor.hidden&&cols.querySelectorAll('.card').length>0,'pano bozulmadi');show('kayit');ok(!vKayit.hidden&&vRapor.hidden,'hizli kayit acilir')}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
