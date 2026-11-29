// B-211 Bu hafta önerileri (mock): kurallar a-e, puan sırası, tek kurum tek öneri (birim → kök), kişiselleştirme/Herkes, Ekle önizlemeyi doldurur ama kaydetmez, Gizle 14 gün + geri al,
// katla (localStorage), Tümü, kart → haritada hastane kartı, XSS, eski şema (şerit gizli).
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),J=x=>JSON.stringify(x);window.confirm=()=>true;
['oGz','oKat','oKim'].forEach(k=>{try{localStorage.removeItem(k)}catch(_){}});
try{await w(600);
if(MODE==='old'){show('pano');await w(150);ok(oS.hidden,'eski sema: oneri seridi gizli');ok(J(oHes({F:{},KU:{},KI:{},CH:{},D:{},b:'Tuna',bg:'2026-11-29'}))==='[]','eski sema: bos veriyle hesap hatasiz');
ok(oHes({F:{x:{id:'x',durum:'gerceklesti',created_at:'2026-01-01'}},KU:{},bg:'2026-11-29'}).length===0,'eski sema: kurumsuz faaliyet hatasiz')}
else{const bg='2026-11-29',d=n=>ymd(czD(oDt(bg),-n));
// ---- Saf hesap ----
const KUt={A:{id:'A',il:'Ankara',ad:'Bilkent KVC'},A1:{id:'A1',il:'Ankara',ad:'KVC Yoğun Bakım',ust_id:'A'},B:{id:'B',il:'Ankara',ad:'Etlik Şehir'},C:{id:'C',il:'İstanbul',ad:'Cerrahpaşa'},
E:{id:'E',il:'Ankara',ad:'Sık Hastane'},G:{id:'G',il:'Ankara',ad:'Gazi'},H:{id:'H',il:'Ankara',ad:'Planlı Hastane'}},KIt={h1:{id:'h1',kurum_id:'A1',ad:'Hija hoca'},h2:{id:'h2',kurum_id:'E',ad:'Az hoca'}},
Dt={Ankara:{s:'Tuna'},'İstanbul':{s:'Hakan'}},g=(id,o)=>Object.assign({id,tur:'ziyaret',durum:'gerceklesti',sorumlu:'Tuna'},o),
Ft={};[g('a1',{kurum_id:'A',gerceklesen_tarih:d(52)+'T10:00:00Z'}),g('a2',{kurum_id:'A1',kisi_id:'h1',gerceklesen_tarih:d(75)+'T10:00:00Z'}),g('a3',{kurum_id:'A1',kisi_id:'h1',gerceklesen_tarih:d(100)}),g('a4',{kurum_id:'A1',kisi_id:'h1',gerceklesen_tarih:d(120)}),
g('b1',{kurum_id:'B',durum:'planlandi',planlanan_tarih:d(5)+'T09:00:00Z'}),g('b2',{kurum_id:'B',durum:'planlandi',takip_tarihi:d(20)}),g('b3',{kurum_id:'B',durum:'planlandi',planlanan_tarih:d(200)}),g('b4',{kurum_id:'B',durum:'planlandi',planlanan_tarih:d(3),sorumlu:'Hakan'}),g('b5',{kurum_id:'B',gerceklesen_tarih:d(10)}),
g('e1',{kurum_id:'E',kisi_id:'h2',gerceklesen_tarih:d(35)}),g('e2',{kurum_id:'E',gerceklesen_tarih:d(40)}),g('e3',{kurum_id:'E',gerceklesen_tarih:d(50)}),g('e4',{kurum_id:'E',gerceklesen_tarih:d(60)}),
g('g1',{kurum_id:'G',gerceklesen_tarih:d(10)}),g('h1',{kurum_id:'H',gerceklesen_tarih:d(100)}),g('h2',{kurum_id:'H',durum:'planlandi',planlanan_tarih:d(-3)}),g('c1',{kurum_id:'C',gerceklesen_tarih:d(5),sorumlu:'Hakan'})].forEach(f=>Ft[f.id]=f);
const m=(id,k,o)=>Object.assign({id,urun:'Casibrain BR-100',parca_tipi:'monitor',seri_no:'S-'+id,durum:'sahada_kullanimda',kurum_id:k},o),CHt={};
[m('c1','A1'),m('c2','A1'),m('c3','A'),m('c1p','A1',{parca_tipi:'modul',ust_id:'c1'}),m('c4','C',{durum:'demoda',demo_bitis:ymd(czD(oDt(bg),3)),sorumlu:'Hakan',seri_no:'BR-9'}),m('c5','G',{durum:'satildi'}),m('c6','H'),m('c7','E',{durum:'ofiste'})].forEach(c=>CHt[c.id]=c);
const run=(b,o)=>oHes(Object.assign({F:Ft,KU:KUt,KI:KIt,CH:CHt,D:Dt,b,bg},o||{})),R=run('Tuna'),by=k=>R.find(o=>o.k===k);
ok(R.map(o=>o.k).join(',')==='A,B,E','Tuna: oneriler ve puan sirasi A>B>E: '+R.map(o=>o.k+':'+o.p).join(','));
const a=by('A');ok(a&&a.N.includes('3 Casibrain · son ziyaret 52 gün önce'),'a) cihazli kurum, son ziyaret: '+(a&&J(a.N)));
ok(a&&a.N.includes('Hija hoca · son görüşme 75 gün önce')&&a.ki==='h1'&&a.ku==='A1','d) hoca uzun suredir gorusulmedi, birimi ile: '+(a&&J(a.N)));
ok(R.filter(o=>o.k==='A'||o.k==='A1').length===1,'tek kurum tek oneri (birim koke birlesir)');
const b=by('B');ok(b&&J(b.N)===J(['2 geciken iş (en eskisi 20 gün)'])&&b.y,'b) geciken is: yalniz benim, 90 gun icinde: '+(b&&J(b.N)));
const e=by('E');ok(e&&J(e.N)===J(['son 6 ayda 4 ziyaret, bu ay yok']),'e) sik gidilen ama bu ay yok (ofisteki cihaz sayilmaz, <3 gorusmeli hoca yok): '+(e&&J(e.N)));
ok(!by('G')&&!by('H')&&!by('C'),'yakin ziyaret / ileri plan / baskasinin ili oneri yok');
const Hk=run('');const c=Hk.find(o=>o.k==='C'),hb=Hk.find(o=>o.k==='B');ok(c&&c.N.some(n=>n==='Demo bitişi 3 gün sonra · BR-9')&&c.y,'c) Herkes: demo bitisi 7 gun icinde: '+(c&&J(c.N)));
ok(hb&&/^3 geciken/.test(hb.N[0]),'Herkes: baskasinin geciken isi de sayilir');
CHt.c4.demo_bitis=d(2);const c2=run('').find(o=>o.k==='C');ok(c2&&/Demo bitişi geçti \(2 gün\)/.test(c2.N[0])&&c2.p>c.p,'c) gecmis demo, puan artar');CHt.c4.demo_bitis=d(-30);ok(!run('').find(o=>o.k==='C'),'demo bitisi uzak: oneri yok');
ok(a.tur==='ziyaret'&&a.d>bg&&[1,2,3,4,5].includes(oDt(a.d).getDay())&&/Bilkent KVC|KVC Yoğun Bakım/.test(a.m),'oneri: tur, bu hafta uygun is gunu, metin: '+a.d+' '+a.m);
ok(oGun('2026-11-27')==='2026-11-30','cuma → pazartesi');
const P=run('Tuna',{CH:{},F:{a2:Ft.a2,a3:Ft.a3,a4:Ft.a4}}).find(o=>o.k==='A');ok(P&&P.N.length===1&&P.tur==='hekim_gorusmesi','cihaz yokken yalniz hoca nedeni → hekim gorusmesi');
// ---- Ekran ----
const kk=(id,ad,n)=>{KU[id]={id,il:'Ankara',ad,tur:'hastane'};for(let i=0;i<n;i++)CH[id+'m'+i]={id:id+'m'+i,urun:'Narcotrend',parca_tipi:'monitor',seri_no:id+i,durum:'sahada_kullanimda',kurum_id:id}};
['x1','x2','x3','x4','x5','x6','x7'].forEach((id,i)=>kk(id,'Test Hastane '+i,i+1));kk('xs','<img src=x onerror=window.__x=1>',1);if(typeof cInv==='function')cInv();
show('pano');await w(50);oCiz();await w(30);
ok(!oS.hidden&&oS.compareDocumentPosition(vKayit)&Node.DOCUMENT_POSITION_PRECEDING&&oS.compareDocumentPosition(pnC)&Node.DOCUMENT_POSITION_FOLLOWING,'serit: yazip ekle altinda, pano ustunde');
const cs=()=>[...oL.querySelectorAll('.oc')];ok(cs().length===6&&!oTum.hidden&&/Tümü \(\d+\)/.test(oTum.textContent),'varsayilan 6 oneri + Tumu: '+cs().length+' '+oTum.textContent);
ok(!oL.querySelector('img')&&!window.__x&&/<img/.test(oL.textContent+J(OE.L.map(o=>o.ad))),'XSS kacisi');ok(cs().every(x=>x.querySelector('ul li')),'her oneride neden yazili');
const n0=OE.L.length;oTum.click();await w(10);ok(cs().length===n0&&oL.classList.contains('tum')&&oTum.textContent==='Daha az','Tumu genisler');oTum.click();
oKat.click();ok(oL.hidden&&oKat.getAttribute('aria-expanded')==='false'&&localStorage.getItem('oKat')==='true','katla, localStorage');oKat.click();ok(!oL.hidden,'ac');
ok(getComputedStyle(oL).overflowX==='auto'&&getComputedStyle(oL).gridAutoFlow.startsWith('column'),'yatay kaydirilabilir serit');
// Ekle: önizleme dolu, kayıt yok
const nF=Object.keys(F).length,ins=DB.faaliyetler.length;window.__last=undefined;const o0=OE.L[0],c0=cs()[0];c0.querySelector('[data-e]').click();await w(30);
ok(!yDet.hidden&&KY.ku===o0.ku&&yKu.value===KU[o0.ku].ad&&KY.durum==='planlandi'&&yPlT.value===o0.d&&!yPlT.hidden&&yTur.value===o0.tur&&yM.value===o0.m&&yS.value==='Tuna','Ekle → onizleme dolu: '+[KY.ku,yPlT.value,yTur.value,yS.value].join('|'));
ok(Object.keys(F).length===nF&&DB.faaliyetler.length===ins&&!window.__last,'Ekle kaydetmez');ok(!vPano.hidden,'pano acik kalir');
yKay.click();await w(60);ok(DB.faaliyetler.length===ins+1&&__last.r.durum==='planlandi'&&__last.r.kurum_id===o0.ku&&__last.r.planlanan_tarih.slice(0,10)<=o0.d,'kullanici Kaydet deyince planli kayit');
DB.faaliyetler.pop();delete F[KY.son];yGeri.hidden=true;KY.son=null;oCiz();
// Gizle
const k1=OE.L[0].k;cs().find(x=>x.dataset.k===k1).querySelector('[data-g]').click();await w(20);const gz=JSON.parse(localStorage.getItem('oGz')||'{}'),dd=(gz[k1]-Date.now())/864e5;
ok(!oL.querySelector(`[data-k="${k1}"]`)&&dd>13.9&&dd<=14,'Gizle → 14 gun: '+dd.toFixed(2));ok(!tsG.hidden&&/gizlendi/.test(tsM.textContent),'geri al gorunur');tsG.click();ok(!!oL.querySelector(`[data-k="${k1}"]`),'geri al → doner');
localStorage.setItem('oGz',JSON.stringify({[k1]:Date.now()-1}));oCiz();ok(!!oL.querySelector(`[data-k="${k1}"]`)&&!JSON.parse(localStorage.getItem('oGz'))[k1],'suresi dolan gizleme temizlenir');
// Benim/Herkes
CH.zh={id:'zh',urun:'SafeLM',parca_tipi:'monitor',seri_no:'Z',durum:'demoda',kurum_id:'k5',demo_bitis:bugun()};cInv();oCiz();ok(!OE.L.some(o=>o.k==='k5'),'Benim: Istanbul (sorumlu yok, kaydim yok) gorunmez');
oKs.value='*';oKs.dispatchEvent(new Event('change'));ok(OE.L.some(o=>o.k==='k5'&&/Demo bugün/.test(o.N.join())),'Herkes: gorunur');ok(localStorage.getItem('oKim')==='"*"','secim saklanir');oKs.value='';oKs.dispatchEvent(new Event('change'));
// Realtime: yeni faaliyet → öneri düşer
const kx=OE.L.find(o=>o.k==='x3');ok(!!kx,'x3 onerisi var');__rt.faaliyetler({eventType:'INSERT',new:{id:'rt1',tur:'ziyaret',durum:'gerceklesti',kurum_id:'x3',sorumlu:'Tuna',gerceklesen_tarih:new Date().toISOString(),created_at:new Date().toISOString()}});await w(200);
ok(!OE.L.some(o=>o.k==='x3'),'realtime ziyaret sonrasi oneri kalkar');
// Kart → harita
cs().find(x=>x.dataset.k==='k3').click();await w(80);ok(!vMap.hidden&&HM.k==='k3'&&!hK.hidden&&/Bilkent/.test(hK.querySelector('h2').textContent),'kart → haritada hastane karti');
show('pano');await w(50);ok(!oS.hidden&&cs().length>0,'panoya donus');
const Kd=document.createElement('div');Kd.innerHTML=oL.innerHTML;ok(!/[?]{2}|undefined|NaN/.test(oL.textContent),'metinde undefined/NaN yok')}
}catch(e){ok(0,'hata '+e.message+' '+e.stack)}
ok(!__err.length,'konsol hatasi yok: '+__err.join(' | '));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
