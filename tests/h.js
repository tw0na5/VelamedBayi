// Harita yakınlaştırma (mock): il → zoom, pinler il içinde (ızgara, konum yok), birim ayrı pin değil, hastane kartı bölüm/hoca grupları, aday soluk, satır → kart detayı, ← Türkiye / Esc, pano 'Eski açık', eski şema.
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m);
try{await w(800);
if(MODE==='old'){show('map');await w(50);sel('Ankara');await w(800);ok(svg.getAttribute('viewBox')!=='0 0 1000 428','eski sema: zoom calisir');ok(!!document.getElementById('kurs'),'eski sema: il paneli');ok(/Kurum/.test(tip.textContent),'eski sema: kurum hata metni: '+tip.textContent);
ok(!hmG.querySelector('.hpin'),'eski sema: pin yok');hmGeri();await w(800);ok(svg.getAttribute('viewBox')==='0 0 1000 428','eski sema: geri')}
else{const d=n=>ymd(czD(new Date(),-n));
Object.assign(KU,{k7:{id:'k7',il:'Ankara',ad:'Anestezi Yoğun Bakım',tur:'diger',ust_id:'k4'},k8:{id:'k8',il:'Ankara',ad:'Hacettepe Hastanesi',tur:'hastane',lat:39.93,lon:32.86}});
Object.assign(F,{h1:{id:'h1',kurum_id:'k4',kisi_id:'p3',tur:'demo',durum:'gerceklesti',gerceklesen_tarih:d(3)+'T10:00:00Z',ozet:'KVC servisinde demo',urunler:['Casibrain BR-100'],sorumlu:'Tuna',created_at:d(3)},
h2:{id:'h2',kurum_id:'k7',tur:'ziyaret',durum:'gerceklesti',gerceklesen_tarih:d(5)+'T10:00:00Z',ozet:'Birim ziyareti',sorumlu:'Hakan',created_at:d(5)},
h3:{id:'h3',kurum_id:'k4',tur:'egitim',durum:'gerceklesti',gerceklesen_tarih:d(9)+'T10:00:00Z',ozet:'Onkoloji eğitimi',dogrulama_gerekli:true,dogrulama_notu:'kişi adayı: Veli hoca',sorumlu:'Erkan',created_at:d(9)},
h4:{id:'h4',kurum_id:'k4',tur:'ziyaret',durum:'gerceklesti',gerceklesen_tarih:d(12)+'T10:00:00Z',ozet:'<b>x</b> genel ziyaret',sorumlu:'Tuna',created_at:d(12)},
o1:{id:'o1',tur:'ziyaret',durum:'planlandi',planlanan_tarih:d(200),ozet:'Eski Trello planı',sorumlu:'Erkan',created_at:d(200)},o2:{id:'o2',tur:'ziyaret',durum:'planlandi',planlanan_tarih:d(10),ozet:'Yakın gecikmiş',sorumlu:'Erkan',created_at:d(10)}});
CH.zz={id:'zz',urun:'Narcotrend',parca_tipi:'monitor',seri_no:'N-1',durum:'demoda',kurum_id:'k4'};if(typeof cInv==='function')cInv();
show('map');await w(50);const pa=hmP('Ankara');sel('Ankara');await w(800);HM.FK={h4:['p2']};const vb=svg.getAttribute('viewBox').split(' ').map(Number),b=pa.getBBox();
ok(vb[2]<300&&vb[0]<=b.x&&vb[0]+vb[2]>=b.x+b.width,'zoom: viewBox ile oldu '+vb.join(' '));ok(!hmB.hidden&&pa.parentNode.querySelectorAll('path.uz').length===80&&!pa.classList.contains('uz'),'diger iller soluk, Turkiye dugmesi');
ok(!!document.getElementById('kurs')&&/Sorumlu/.test(side.textContent),'il paneli yanda duruyor');
const P=[...hmG.querySelectorAll('.hpin')],ids=P.map(g=>g.dataset.id);ok(ids.length===5&&!ids.includes('k7')&&ids.includes('k8'),'pinler: 5 ana kurum, birim yok: '+ids.join(','));
const pt=svg.createSVGPoint();ok(P.every(g=>{const c=g.querySelector('circle');pt.x=+c.getAttribute('cx');pt.y=+c.getAttribute('cy');return pa.isPointInFill(pt)}),'tum pinler il icinde');
ok(!/konum/i.test(hmG.textContent+hmL.textContent),'konum yok isareti yok: '+(hmG.textContent+hmL.textContent).slice(0,300));const g4=P.find(g=>g.dataset.id==='k4');ok(g4.classList.contains('hp3')&&P.find(g=>g.dataset.id==='k3').classList.contains('hp0'),'renk: yakin faaliyet canli, faaliyetsiz soluk');
ok(+g4.querySelector('circle').getAttribute('r')>+P.find(g=>g.dataset.id==='k3').querySelector('circle').getAttribute('r'),'boyut faaliyet sayisina gore');
g4.dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(30);ok(!hK.hidden&&side.contains(hK)&&hK.querySelector('h2').textContent==='Ankara Şehir Hastanesi','pin → hastane karti yanda');
ok(/4 faaliyet/.test(hKs.textContent),'kart ozeti: '+hKs.textContent);ok(/Narcotrend/.test(hKc.textContent)&&/Demoda/.test(hKc.textContent),'cihaz urun · durum');ok(!/parça/.test(hKc.textContent),'cihaz satirinda parca sayisi yok: '+hKc.textContent);
const B=[...hK.querySelectorAll('.hbl')].map(x=>x.querySelector('h3').firstChild.textContent.trim());ok(B.includes('KVC')&&B.includes('Anestezi Yoğun Bakım')&&B.includes('Onkoloji')&&B.includes('Genel'),'bolum gruplari: '+B.join('|'));
const ho=[...hK.querySelectorAll('.hho')];ok(ho.some(h=>/Ahmet Kaya/.test(h.textContent)&&!h.classList.contains('aday')),'hoca kisiler.ad');ok(ho.some(h=>/Hija/.test(h.textContent)),'hoca faaliyet_kisileri');
const av=ho.find(h=>/Veli hoca/.test(h.textContent));ok(av&&av.classList.contains('aday')&&/doğrulanmadı/.test(av.textContent),'aday soluk, dogrulanmadi');ok(!hK.querySelector('b')&&/<b>x<\/b>/.test(hK.textContent),'XSS kacisi');
// Birim → hoca (kisiler.kurum_id birimse hoca o birimde), sıralama, hoca başlığı → tüm işler (son → eski)
KI.p5={id:'p5',kurum_id:'k7',ad:'Birim Hocası'};F.h5={id:'h5',kurum_id:'k4',kisi_id:'p5',tur:'ziyaret',durum:'gerceklesti',gerceklesen_tarih:d(1)+'T10:00:00Z',ozet:'birim hocasi',created_at:d(1)};['h6','h7','h8'].forEach((id,i)=>F[id]={id,kurum_id:'k4',kisi_id:'p3',tur:'ziyaret',durum:'gerceklesti',gerceklesen_tarih:d(20+i)+'T10:00:00Z',ozet:'KVC kontrol '+id,created_at:d(20+i)});hmKart();
{const bl=[...hK.querySelectorAll('.hbl')],hb=bl.find(x=>/Anestezi Yoğun Bakım/.test(x.querySelector('h3').textContent));ok(hb&&/Birim Hocası/.test(hb.textContent),'hoca kendi biriminde (kisiler.kurum_id)');
ok(bl[0]===hb&&bl[bl.length-1].querySelector('h3').textContent.startsWith('Genel'),'gercek birim once, Genel sonda: '+bl.map(x=>x.querySelector('h3').firstChild.textContent.trim()).join('|'));
const ak=()=>[...hK.querySelectorAll('.hho')].find(h=>/Ahmet Kaya/.test(h.querySelector('h4').textContent));let ah=ak();ok(ah&&ah.querySelectorAll('.hfr').length===3&&/4 iş/.test(ah.textContent)&&!!ah.querySelector('.hhm'),'hoca: son 3 is, +1 daha');
ah.querySelector('.hhb').click();ah=ak();const ds=[...ah.querySelectorAll('.hfr')].map(r=>r.dataset.id);ok(ds.join()==='h1,h6,h7,h8'&&ah.querySelector('.hhb').getAttribute('aria-expanded')==='true','hocaya tikla → tum isler son→eski: '+ds);
ah.querySelector('.hhb').click();ok(ak().querySelectorAll('.hfr').length===3,'tekrar tikla kapanir');delete KI.p5;['h5','h6','h7','h8'].forEach(i=>delete F[i]);hmKart()}
ok(!/Konumu/.test(hK.textContent),'konum isaretleme dugmesi yok');
const sl=getComputedStyle(hK).position;ok(innerWidth<=860?sl==='fixed':sl!=='fixed','mobil alttan panel / masaustu yan: '+sl);
await w(1800);if(!location.search.includes('shot')){hK.querySelector('.hfr[data-id="h1"]').click();await w(80);ok(pnDlg.open&&!vPano.hidden,'satir → pano kart detayi');pnDlg.close();await w(30);
show('map');await w(50);ok(!hK.hidden&&HM.z==='Ankara','haritaya donus: yakin gorunum korunur');document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await w(800);
ok(svg.getAttribute('viewBox')==='0 0 1000 428'&&hmB.hidden&&hK.hidden&&!hmG.firstChild&&!svg.querySelector('path.uz'),'Esc → Turkiye');
sel('İzmir');await w(800);ok(HM.z==='İzmir'&&svg.getAttribute('viewBox')!=='0 0 1000 428','ikinci il zoom');hmB.click();await w(800);ok(svg.getAttribute('viewBox')==='0 0 1000 428','← Turkiye dugmesi');
show('pano');await w(80);const ec=pnC.querySelector('[data-s="Erkan"]'),eb=ec.querySelector('.pesk');ok(eb&&/Eski açık/.test(eb.textContent)&&/· 1$/.test(eb.textContent)&&!ec.querySelector('[data-id="o1"]')&&!!ec.querySelector('[data-id="o2"]'),'pano: eski acik katlanmis, yakin gecikmis gorunur');
eb.click();await w(30);ok(!!pnC.querySelector('[data-s="Erkan"] [data-id="o1"]'),'eski acik acilir');ok(F.o1.durum==='planlandi'&&F.o1.planlanan_tarih===d(200),'veri degismedi')}}
}catch(e){ok(0,'hata '+e.message+' '+e.stack)}
ok(!__err.length,'konsol hatasi yok: '+__err.join(' | '));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
