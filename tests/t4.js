// Tur 4 (GERI_BILDIRIM hakan/tuna 2026-11-30-3): belirsiz kurum çipleri (son 30 gün), yönetici varsayılanı + mobil özet, tür/tarih kuralları, plan tarihi seçici,
// erteleme (mevcut planı güncelle/iptal), cihaz sorumlu arama/filtre/geçmiş (migration 018 alanları varsa), öneri Ekle temiz özet + gün çipleri.
// ?ml4 / ?yo: yalnız ekran görüntüsü durumu kurar (çoklu önizleme belirsiz kurum çipleri; yönetici mobil, bir satır açık)
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},Q=location.search,ls=()=>{try{localStorage.removeItem('vbMl');localStorage.removeItem('yoF')}catch(_){}};
const now=new Date(2026,10,30,10),c0=()=>({KU,KI,now}),J=JSON.stringify,iso=n=>czD(new Date(),n).toISOString(),
hf=(id,ku,s,x)=>{const f=Object.assign({id,tur:'ziyaret',durum:'gerceklesti',kurum_id:ku,sorumlu:s,ekip:null,ozet:id+' kaydi',gerceklesen_tarih:iso(-3),created_at:iso(-3),updated_at:'U0'},x||{});DB.faaliyetler.push(JSON.parse(JSON.stringify(f)));F[id]=f;return f},
BS='bilkent cihazi hocanin yanina biraktim',kx=()=>{if(KU.x1)return;KU.x1={id:'x1',il:'Ankara',ad:'Bilkent Kalp Merkezi',tur:'hastane'};KU.x2={id:'x2',il:'Ankara',ad:'Bilkent Göz Hastanesi',tur:'hastane'};DB.kurumlar.push(KU.x1,KU.x2)};window.confirm=()=>true;
try{ls();await w(400);const ok2=MODE!=='old';
if(Q==='?ml4'){kx();hf('u1','x1','Hakan');hf('u2','x1','Hakan');show('kayit');await w(60);kySifir();yS.value='Hakan';KY.sM=1;ty(yM,BS+'\nGaziantep nirs demosu yapildi\nlma alimi ne oldu ogrenilecek\nPzt Bilkent KVC rutin kontrol');await w(400);yOnz.click();await w(30);KY.mm=1;kyMl();return}
if(Q==='?yo'){YO.mb=1;show('yonetici');await w(80);yoK.value='';yoCiz();const r=yoI.querySelector('.yoKt tr.yor');if(r)r.click();return}
// ---- 3: tür ve tarih (saf) ----
let r=coz('lma alimi ne oldu ogrenilecek',c0());ok(r.tur==='satinalma_gorusmesi'&&r.plan==='2026-12-07'&&r.pv===7&&r.urunler.includes('LMA'),'alim + ne oldu: satin alma, 7 gun sonra '+r.tur+' '+r.plan);
ok(coz('LMA satın alma takibi yapılacak',c0()).tur==='satinalma_gorusmesi'&&coz('Nutrivent siparişi geldi',c0()).tur==='satinalma_gorusmesi','satin alma/siparis: satinalma_gorusmesi');
ok(coz('LMA alımı ihalesi açıldı',c0()).tur==='ihale'&&coz('şartname hazırlanacak',c0()).tur==='ihale','ihale/sartname ihale kalir');
r=coz('depodan sensör alınacak',c0());ok(r.plan==='2026-12-01'&&r.pv===1&&r.tur==='diger','diger tarihsiz plan: yarin, alinacak alim sayilmaz '+r.tur);
r=coz('Hija hocaya takip sorulacak',c0());ok(r.plan==='2026-12-07'&&r.pv===7,'sorulacak/takip: 7 gun '+r.plan);
r=coz('Pazartesi Bilkent KVC rutin kontrol',c0());ok(r.durum==='planlandi'&&r.plan==='2026-11-30','bugunun gun adi = bugun '+r.plan);
r=coz('gelecek hafta pazartesi Bilkent KVC demo yapılacak',c0());ok(r.plan==='2026-12-07','gelecek hafta + bugunun adi: 7 gun '+r.plan);
r=coz('Pazartesi demo yaptım',c0());ok(r.durum==='gerceklesti'&&!r.plan,'gecmis ekli gun adi gerceklesti');
ok(coz('Pzt Bilkent KVC',c0()).plan==='2026-11-30'&&coz('Sal Etlik',c0()).plan==='2026-12-01'&&coz('Çar Hacettepe',c0()).plan==='2026-12-02'&&coz('Per Ankara Şehir',c0()).plan==='2026-12-03'&&coz('Cum İbni Sina',c0()).plan==='2026-12-04','kisaltmalar Pzt/Sal/Car/Per/Cum');
ok(coz('Cmt kongre',c0()).plan==='2026-12-05'&&coz('Paz ofis',c0()).plan==='2026-12-06','kisaltmalar Cmt/Paz');
{const t='Pzt Bilkent KVC\nSal Etlik\nÇar Hacettepe',Lm=mlS(t);ok(mlV(Lm,Lm.map(x=>mlR(x,'Tuna')))===1,'kisaltmali gun satirlari ayri is')}
r=coz('Bilkent KVC rutin kontrol yapıldı, 3 hocayla konuştum, 2 sensör bıraktım.',c0());ok(r.tur==='ziyaret','ziyaret + birakma: ziyaret '+r.tur);
r=coz('Hija hoca ile görüştüm, Casibrain sensör bıraktım',c0());ok(r.tur==='hekim_gorusmesi'&&r.urunler.includes('Casibrain BR-100'),'gorusme + hoca + birakma: hekim gorusmesi, urun kalir '+r.tur);
ok(coz(BS,c0()).tur==='teslim'&&coz('Ankara Şehir solüsyon teslim edildi',c0()).tur==='teslim','yalniz birakma/teslim: teslim');
r=coz('Bilkent KVC Narcotrend demosu haftaya ertelendi',c0());ok(r.ert==='ertele'&&coz('Bilkent demo iptal oldu',c0()).ert==='iptal'&&!coz('Bilkent demo yaptım',c0()).ert,'ertele/iptal isareti');
// ---- 5: cihaz geçmişi sorumlu (saf) ----
ok(/Sorumlu: Tuna → Hakan/.test(cSr({eski_sorumlu:'Tuna',yeni_sorumlu:'Hakan'}))&&/Sorumlu: Hakan/.test(cSr({eski_sorumlu:null,yeni_sorumlu:'Hakan'}))&&cSr({eski_durum:'ofiste',yeni_durum:'demoda'})===''&&cSr({eski_sorumlu:'Tuna',yeni_sorumlu:'Tuna'})==='','gecmis: sorumlu degisimi; alan yoksa bos');
ok(/&lt;b&gt;/.test(cSr({eski_sorumlu:'<b>',yeni_sorumlu:'Hakan'})),'gecmis sorumlu kacisli');
// ---- 2: yönetici varsayılanı ----
ls();YO.ilk=0;yoD.value='a';yoK.value='';yoAc();ok(yoD.value==='h'&&yoK.value==='Tuna','yonetici ilk acilis: Bu hafta + ben '+yoD.value+' '+yoK.value);
yoK.value='Hakan';yoD.value='a';yoK.onchange();YO.ilk=0;yoAc();ok(yoD.value==='a'&&yoK.value==='Hakan','kayitli secim korunur');ls();vYon.hidden=true;
if(ok2){
// ---- 1: belirsiz kurum, son 30 gün ----
kx();r=coz(BS,c0());ok(r.kurum.length===3&&['k3','x1','x2'].every(x=>r.kurum.includes(x)),'BS uc esit aday '+r.kurum);
hf('u1','k3','Hakan');hf('u2','k3','Hakan');hf('u3','k4','Hakan',{gerceklesen_tarih:iso(-60),created_at:iso(-60)});hf('u4','k4','Tuna');hf('u5','x1','Hakan');hf('u6','x1','Hakan');hf('u7','x1','Hakan');
ok(J(kyFr(['k4','k3'],'Hakan'))===J([['k3',2],['k4',0]])&&kyFr(['k4','k3'],'Tuna')[0][0]==='k4'&&J(kyFr(['k4','k3'],'Erkan'))===J([['k4',0],['k3',0]]),'kyFr: son 30 gun, kisiye gore (eski kayit sayilmaz)');
ok(kyFr(['a','b','c','d'].map(x=>'k'+x),'').length===3,'en cok 3 aday');
show('kayit');await w(60);kySifir();yS.value='Hakan';KY.sM=1;ty(yM,BS);await w(400);yOnz.click();await w(30);
let cs=[...yKuC.querySelectorAll('[data-ku]')];ok(KY.ku==='x1'&&yKu.classList.contains('oner')&&!yKuC.hidden&&cs.length===3&&cs[0].dataset.ku==='x1'&&cs[0].getAttribute('aria-pressed')==='true','tek kart: en sik kurum ilk sirada, onceden secili (oneri)');
cs[1].click();ok(KY.ku===cs[1].dataset.ku&&KY.ku==='k3','tek dokunusla diger aday');
kySifir();yS.value='Erkan';ty(yM,BS);await w(400);yOnz.click();ok(!KY.ku&&/Seç:/.test(yKuC.textContent)&&!yKuC.querySelector('.mlu,.late'),'kullanim yoksa secili yok, notr "Sec:"');
yKay.click();await w(80);ok(window.__last&&window.__last.r.kurum_id===null&&window.__last.r.sorumlu==='Erkan','secmeden kaydet: kurumsuz kaydolur');
// çoklu mod
kySifir();yS.value='Hakan';KY.sM=1;ty(yM,BS+'\nEge Klinik demo yaptım\nGaziantep nirs demosu yapildi');await w(400);yOnz.click();KY.mm=1;kyMl();await w(30);
let rw=yMl.querySelectorAll('.mlr'),c1=[...rw[0].querySelectorAll('[data-mc]')];ok(c1.length===3&&c1[0].dataset.mci==='x1'&&c1[0].getAttribute('aria-pressed')==='true'&&c1[0].classList.contains('oner')&&!yMl.querySelector('.mlu'),'coklu: aday cipleri, en sik secili, kirmizi yok');
ok(mlR(BS,'Hakan').kurum_id==='x1'&&mlR(BS,'Erkan').kurum_id===null&&mlR(BS,'Erkan')._a===1,J(mlR(BS,'Erkan'))+'mlR: belirsizlikte en sik kurum; yoksa belirsiz');
ok(/Seç/.test(rw[2].textContent)||rw[2].querySelector('[data-mc]'),'zayif eslesme (Gaziantep): notr sec');
{const hm=yMl.querySelector('.mlh .mlo'),nb=DB.faaliyetler.length;ok(hm&&/^1 satırda kurum otomatik seçildi/.test(hm.textContent)&&rw[0].querySelector('.pill.mlo')&&!rw[1].querySelector('.mlo'),'coklu: otomatik secilen satir isaretli, baslikta uyari');
yKay.click();await w(60);ok(DB.faaliyetler.length===nb&&/1 satırda kurum otomatik seçildi, kontrol edin/.test(yErr.textContent),'Tumunu ekle: once uyari, eklenmez');rw=yMl.querySelectorAll('.mlr');c1=[...rw[0].querySelectorAll('[data-mc]')]}
c1[1].click();await w(20);rw=yMl.querySelectorAll('.mlr');ok(KY.mk[BS]==='k3'&&/Bilkent KVC/.test(rw[0].textContent)&&!rw[0].querySelector('[data-mc]'),'coklu: aday cipi tek dokunusla secer');
// ---- 3: plan tarihi seçici (çoklu) ----
kySifir();yS.value='Tuna';KY.sM=0;ty(yM,'lma alimi ne oldu ogrenilecek\ndepodan sensör alınacak');await w(400);yOnz.click();KY.mm=1;kyMl();await w(20);
let mp=yMl.querySelector('[data-mp="0"]');ok(mp&&/1 hafta sonra \(varsayılan\)/.test(mp.textContent)&&/yarın \(varsayılan\)/.test(yMl.querySelector('[data-mp="1"]').textContent),'plan cipi: 1 hafta / yarin varsayilan');
mp.click();await w(10);const pi=yMl.querySelector('.mlpi');ok(!!pi,'plan cipine dokununca tarih secici');pi.value='2026-12-24';pi.dispatchEvent(new Event('change',{bubbles:true}));await w(10);
ok(/24\.12\.2026/.test(yMl.querySelector('[data-mp="0"]').textContent)&&pTr0(mlR('lma alimi ne oldu ogrenilecek','Tuna').planlanan_tarih)==='2026-12-24','plan tarihi degisti, kayda gider');
const n0=DB.faaliyetler.length;yKay.click();await w(100);const A=window.__last.r;ok(Array.isArray(A)&&A.length===2&&pTr0(A[0].planlanan_tarih)==='2026-12-24'&&A[0].tur==='satinalma_gorusmesi'&&A.every(o=>!('_s' in o)&&!('_pv' in o)),'toplu ekleme: secilen plan tarihi, gecici alan yok');
// tek kart: gün çipleri
kySifir();ty(yM,'Bilkent KVC yarın gidilecek');await w(400);yOnz.click();await w(20);const gd=[...yGun.querySelectorAll('[data-gd]')];
ok(!yGun.hidden&&gd.length===5&&/^Pzt /.test(gd.find(b=>new Date(b.dataset.gd+'T12:00').getDay()===1).textContent),'tek kart plan: Pzt-Cum gun cipleri');
gd[gd.length-1].click();ok(yPlT.value===gd[gd.length-1].dataset.gd&&KY.man.plan===1,'gun cipi plan tarihini degistirir');kyDur('gerceklesti',1);ok(yGun.hidden,'yaptim: gun cipleri gizli');
// ---- 4: erteleme ----
kySifir();DB.faaliyetler.push({id:'fp1',tur:'demo',durum:'planlandi',kurum_id:'k3',sorumlu:'Tuna',urunler:['Narcotrend'],ozet:'Narcotrend demo',planlanan_tarih:'2026-12-01T09:00:00',notlar:null,updated_at:'U1'});F.fp1=Object.assign({},DB.faaliyetler[DB.faaliyetler.length-1]);
F.fp2={id:'fp2',tur:'demo',durum:'planlandi',kurum_id:'k3',sorumlu:'Tuna',urunler:['SafeLM'],ozet:'SafeLM demo',planlanan_tarih:'2026-11-25T09:00:00'};
yS.value='Tuna';ty(yM,'Bilkent KVC Narcotrend demosu haftaya ertelendi');await w(400);yOnz.click();await w(20);
const y7=ymd(czD(new Date(),7));ok(!yErW.hidden&&yErC.checked&&KY.er.g.id==='fp1'&&/Mevcut planı güncelle: Narcotrend demo, 01\.12\.2026 → /.test(yErT.textContent)&&yErT.textContent.includes(fmt(y7)),'ertele: urun eslesen acik plan, varsayilan secili: '+yErT.textContent);
const n1=DB.faaliyetler.length;window.__last=null;yKay.click();await w(100);const p1=DB.faaliyetler.find(f=>f.id==='fp1');
ok(DB.faaliyetler.length===n1&&pTr0(p1.planlanan_tarih)===y7&&/^\[ertelendi: 01\.12\.2026→/.test(p1.notlar)&&/Tuna\] Bilkent KVC Narcotrend/.test(p1.notlar)&&/ertelendi/.test(yOkM.textContent),'ertele: yeni kart yok, tarih + not guncellendi: '+p1.notlar);
ok(pTr0(F.fp1.planlanan_tarih)===y7,'onbellek guncellendi');
// koşullu yazma: updated_at değişmişse iki denemede de 0 satır → hata
kySifir();ty(yM,'Bilkent KVC Narcotrend demosu iptal oldu');await w(400);yOnz.click();await w(20);ok(!yErW.hidden&&!yErC.checked&&/Mevcut planı iptal et/.test(yErT.textContent),'iptal oldu: oneri gorunur, iptal varsayilan ISARETSIZ, varsayilan secili');yErC.checked=false;
yErC.checked=true;const u0=DB.faaliyetler.find(f=>f.id==='fp1');yKay.click();await w(100);ok(u0.durum==='iptal'&&/\[iptal: /.test(u0.notlar)&&DB.faaliyetler.length===n1,'iptal secilince durum iptal');
kySifir();ty(yM,'Ege Klinik demosu ertelendi');await w(400);ok(yErW.hidden,'acik plan yoksa ertele secenegi yok');
kySifir();ty(yM,'Bilkent KVC Narcotrend demosu ertelendi');await w(400);ok(yErW.hidden,'iptal edilmis plan acik sayilmaz');
// ---- 4b birleşik: aynı kökte eski+yeni kendi planı ve başkasının planı; belirsiz kurum çip değişikliği sonrası kayıt ----
{const pd=n=>ymd(czD(new Date(),n))+'T09:00:00',pp=(id,ku,s,d)=>{const f={id,tur:'demo',durum:'planlandi',kurum_id:ku,sorumlu:s,ekip:null,urunler:['Narcotrend'],ozet:id+' plan',planlanan_tarih:pd(d),notlar:null,updated_at:'U'+id};DB.faaliyetler.push(JSON.parse(J(f)));F[id]=f},Dq=id=>DB.faaliyetler.find(f=>f.id===id);
pp('qa','k3','Hakan',-40);pp('qb','k3','Hakan',3);pp('qc','k3','Tuna',1);pp('qd','x1','Tuna',2);
const n2=DB.faaliyetler.length;kySifir();yS.value='Hakan';KY.sM=1;ty(yM,'bilkent narcotrend demosu ertelendi');await w(400);yOnz.click();await w(20);const D0=document.getElementById('yErD');
ok(KY.ku==='x1'&&KY.kuS&&KY.er&&KY.er.g.id==='qd'&&KY.er.b&&!yErW.hidden&&!yErC.checked&&D0&&!D0.hidden&&/başka kişiye ait \(Tuna\)/.test(D0.textContent)&&yErT.textContent.includes(KU.x1.ad),'birlesik: on-secili kurumda yalniz baskasinin plani: uyari, isaretsiz: '+(KY.er&&KY.er.g.id));
yKuC.querySelector('[data-ku="k3"]').click();await w(20);let rr=[...D0.querySelectorAll('[name=yErR]')];
ok(KY.ku==='k3'&&KY.er.g.id==='qb'&&!KY.er.b&&!yErC.checked&&rr.length===2&&rr[0].value==='qb'&&rr[0].checked&&rr[1].value==='qa'&&!/başka kişiye/.test(D0.textContent)&&yErT.textContent.includes(KU.k3.ad),'cip degisince hedef yeniden: kendi planlari, yakin once, cok aday isaretsiz: '+rr.map(x=>x.value));
rr[1].checked=true;rr[1].dispatchEvent(new Event('change',{bubbles:true}));ok(KY.er.g.id==='qa'&&yErC.checked,'listeden plan secilir');rr=[...D0.querySelectorAll('[name=yErR]')];rr[0].checked=true;rr[0].dispatchEvent(new Event('change',{bubbles:true}));
ok(KY.er.g.id==='qb'&&yErC.checked,'listeden geri secim');yKay.click();await w(120);
ok(DB.faaliyetler.length===n2&&/^\[ertelendi: /.test(Dq('qb').notlar||'')&&/Hakan\] bilkent/.test(Dq('qb').notlar)&&pTr0(Dq('qb').planlanan_tarih)===ymd(czD(new Date(),7))&&!Dq('qa').notlar&&!Dq('qc').notlar&&!Dq('qd').notlar&&Dq('qd').durum==='planlandi','birlesik kayit: dogru plan/kurum guncellendi, digerleri dokunulmadi');
// Ctrl+Enter kapalı önizleme: ön-seçili (doğrulanmamış) kurum yazılmaz
kySifir();yS.value='Hakan';ty(yM,BS);await w(400);yDet.hidden=true;yOnz.hidden=false;let nc=DB.faaliyetler.length;window.__last=null;yKay.click();await w(80);
ok(DB.faaliyetler.length===nc&&!window.__last&&!yDet.hidden&&/Kurum otomatik seçildi/.test(yErr.textContent),'tek kart kapali onizleme: on-secim yazilmaz, onizleme acilir');
kySifir();yS.value='Hakan';ty(yM,BS+'\nEge Klinik demo yaptım');await w(400);KY.mm=1;kyMl();yDet.hidden=true;yOnz.hidden=false;nc=DB.faaliyetler.length;yKay.click();await w(80);
ok(DB.faaliyetler.length===nc&&!yDet.hidden&&/1 satırda kurum otomatik/.test(yErr.textContent),'coklu kapali onizleme: eklenmez, onizleme + uyari');
yKay.click();await w(120);ok(DB.faaliyetler.length===nc+2&&window.__last.r[0].kurum_id==='x1','uyaridan sonra ikinci basis ekler');
// zayıf anlatım / kalıp; tarih uyarısı; 0 satır hatası
kySifir();yS.value='Tuna';ty(yM,'Bilkent KVC Narcotrend demosu ertelenmiş');await w(400);yOnz.click();await w(20);ok(!yErW.hidden&&!yErC.checked&&KY.er.g.id==='qc','ertelenmis (anlatim): oneri var, isaretsiz');
kySifir();ty(yM,'Bilkent KVC Narcotrend demosu ertelenecek');await w(400);yOnz.click();await w(20);ok(!yErW.hidden&&yErC.checked&&KY.er.g.id==='qc','ertelenecek (kalip): isaretli');
kyDur('planlandi',1);yPlT.value=ymd(new Date());yPlT.dispatchEvent(new Event('input'));ok(/eski plan tarihinden .* önce/.test(D0.textContent)&&!D0.hidden,'yeni tarih eskiden once: uyari');
yPlT.value=ymd(czD(new Date(),1));yPlT.dispatchEvent(new Event('input'));ok(/farklı değil/.test(D0.textContent),'ayni tarih: uyari');yPlT.value=ymd(czD(new Date(),10));yPlT.dispatchEvent(new Event('input'));ok(D0.hidden,'ileri tarih: uyari yok');
const dq=Dq('qc');Object.defineProperty(dq,'updated_at',{get:()=>'R'+Math.random(),configurable:true});yErC.checked=true;yKay.click();await w(120);
ok(yErr.textContent==='Güncellenemedi (yetki ya da kayıt değişmiş olabilir).'&&!dq.notlar,'0 satir: hata metni '+yErr.textContent);Object.defineProperty(dq,'updated_at',{value:'Uqc',writable:true,configurable:true})}
// ---- 5: cihazlar sorumlu ----
CH.m2.sorumlu='Hakan';CH.m3.sorumlu='Tuna';cInv();show('cihaz');await w(60);CF.q='hakan';cRen();let fl=cFil().L.map(s=>s.h.id);ok(J(fl)===J(['m2']),'arama sorumlu adinda '+J(fl));
ok(/Hakan/.test(cL.querySelector('.cr[data-id="m2"] .crh').textContent)&&!!cL.querySelector('.csr'),'satir basliginda sorumlu');
CF.q='hija';CH.m2.kisi_id='p2';cInv();ok(cFil().L.some(s=>s.h.id==='m2'),'arama hoca adinda');delete CH.m2.kisi_id;CF.q='';
cSo.value='Hakan';cSo.onchange();ok(J(cFil().L.map(s=>s.h.id))===J(['m2'])&&/1 kayıt/.test(cSt.textContent),'sorumlu filtresi');cSo.value='*';cSo.onchange();ok(J(cFil().L.map(s=>s.h.id))===J(['m3']),'sorumlu filtresi: Ben');cSo.value='';cSo.onchange();ok(cFil().L.length>2,'Herkes');
DB.cihaz_hareketleri.push({id:'h9',cihaz_id:'m2',tarih:'2026-11-25T10:00:00Z',eski_durum:'demoda',yeni_durum:'demoda',eski_kurum_id:'k3',yeni_kurum_id:'k3',eski_sorumlu:'Tuna',yeni_sorumlu:'Hakan',aciklama:'sorumlu değişti'});
cOpen('m2');await w(80);ok(/Sorumlu: Tuna → Hakan/.test(cfH.textContent)&&(cfH.textContent.match(/Sorumlu:/g)||[]).length===1,'gecmiste sorumlu degisimi (eski hareketler etkilenmez)');if(cDlg.open)cDlg.close();
// ---- 6: öneri Ekle ----
show('pano');await w(60);const L0=oHes({F,KU,KI,CH,D,FK:{},b:'',bg:bugun()});ok(L0.every(o=>!/öneri:/.test(o.m)&&typeof o.nd==='string'),'oneri ozeti "(oneri: …)" icermez ('+L0.length+' oneri)');
const oc={k:'k3',ku:'k3',ki:null,tur:'ziyaret',d:ymd(czD(new Date(),1)),s:'Tuna',m:'Bilkent KVC Hastanesi ziyareti',nd:'1 Casibrain · Demo bitişi geçti',N:[],ad:'Bilkent KVC Hastanesi'};
kySifir();oEkle(oc);await w(30);ok(yM.value==='Bilkent KVC Hastanesi ziyareti'&&!yOnB.hidden&&/Demo bitişi geçti/.test(yOnB.textContent),'Ekle: temiz ozet, neden yalniz bilgi');
ok(yTur.value==='ziyaret'&&!yTur.disabled&&getComputedStyle(yTur).display!=='none'&&!yGun.hidden&&yGun.querySelectorAll('[data-gd]').length===5,'Ekle: tur ziyaret (teknik servis degil), secici acik, gun cipleri');
yGun.querySelector('[data-gd]').click();yKay.click();await w(100);ok(window.__last.r.ozet==='Bilkent KVC Hastanesi ziyareti'&&window.__last.r.tur==='ziyaret'&&window.__last.r.planlanan_tarih&&!/öneri/.test(window.__last.r.ham_metin),'Ekle kaydi: ozette oneri metni yok');ok(yOnB.hidden,'kayittan sonra neden gizli');
// ---- 2: yönetici mobil ----
YO.mb=1;show('yonetici');await w(80);yoK.value='';yoCiz();const tr=yoI.querySelector('.yoKt tr.yor[data-s="Tuna"]');ok(!!tr&&/· \d+ gerçekleşen · \d+ açık · \d+ geciken/.test(tr.querySelector('.yoOz').textContent),'kisi satiri tek satir ozet');
{const th=yoI.querySelector('.yoKt thead'),mq=matchMedia('(max-width:640px)').matches;ok(!!th&&(!mq||getComputedStyle(th).display==='none'),'mobil tablo: baslik satiri '+(mq?'gizli':'(media eslesmedi, masaustu)'))}
const h0=location.hash;tr.click();ok(tr.classList.contains('ac')&&tr.getAttribute('aria-expanded')==='true'&&!vYon.hidden,'mobil: dokununca ayrinti (panoya gitmez)');yoCiz();ok(yoI.querySelector('tr.yor[data-s="Tuna"]').classList.contains('ac'),'yeniden cizimde acik kalir');
yoI.querySelector('tr.yor[data-s="Tuna"] [data-pa]').click();ok(!vPano.hidden&&PN.so==='Tuna','Panoda ac dugmesi');YO.mb=0;show('yonetici');await w(60);yoI.querySelector('tr.yor[data-s="Hakan"]').click();ok(!vPano.hidden&&PN.so==='Hakan','masaustu: satir panoya gider');YO.mb=null;YO.ac.clear()}
else{ok(typeof kyFr==='function'&&J(kyFr(['a','b'],'Tuna'))===J([['a',0],['b',0]]),'eski sema: kyFr bos onbellekte calisir');ok(!!document.getElementById('cSo')&&!!document.getElementById('yGun'),'eski sema: yeni ogeler var, hata yok')}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
ls();L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
