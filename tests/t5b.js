// Tur 5b: haftalık raporda Ertelenen/Yapılmadı (notlardaki [ertelendi: ...] işareti, iptal + günü geçmiş plan); harita kartında bölümden bağımsız hoca listesi, kişi birimi esas, Genel → hocanın bölümü.
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),J=JSON.stringify;
try{await w(800);
if(MODE==='old'){show('rapor');await w(60);ok(typeof rpVeri==='function'&&FA===false,'eski sema: rapor hata durumunda, istisna yok');show('map');sel('Ankara');await w(800);ok(!hmG.querySelector('.hpin'),'eski sema: pin yok')}
else{const W=rpPzt(new Date()),g=n=>ymd(rpEk(W,n)),bg=bugun(),fm=fmt;
// Rapor verisi: e1 bu haftadan ertelendi (eski gün haftada), e2 geçen haftadan ertelendi (haftada değil), e3 ertelendi sonra iptal, y1 iptal, y2 günü geçmiş plan, y3 gelecek plan
const X={e1:{tur:'demo',durum:'planlandi',planlanan_tarih:g(10)+'T09:00:00Z',kurum_id:'k3',ozet:'Narcotrend demo',sorumlu:'Tuna',notlar:'önceki not\n[ertelendi: '+fm(g(1))+'→'+fm(g(10))+', Tuna] haftaya ertelendi'},
e2:{tur:'ziyaret',durum:'planlandi',planlanan_tarih:g(12)+'T09:00:00Z',kurum_id:'k3',ozet:'Eski erteleme',sorumlu:'Tuna',notlar:'[ertelendi: '+fm(g(-6))+'→'+fm(g(12))+', Tuna] x'},
e3:{tur:'ziyaret',durum:'iptal',planlanan_tarih:g(9)+'T09:00:00Z',kurum_id:'k1',ozet:'Ertelendi sonra iptal',sorumlu:'Tuna',notlar:'[ertelendi: '+fm(g(2))+'→'+fm(g(9))+', Tuna] a'},
y1:{tur:'ziyaret',durum:'iptal',planlanan_tarih:g(0)+'T09:00:00Z',kurum_id:'k1',ozet:'İptal ziyaret',sorumlu:'Tuna',notlar:'[iptal: '+fm(g(0))+', Hakan] gerek kalmadı'},
y3:{tur:'egitim',durum:'planlandi',planlanan_tarih:g(6)+'T23:00:00',kurum_id:'k1',ozet:'Gelecek plan',sorumlu:'Tuna'}};
if(g(0)<bg)X.y2={tur:'demo',durum:'planlandi',planlanan_tarih:g(0)+'T08:00:00',kurum_id:'k4',ozet:'Geçmiş plan',sorumlu:'Tuna'};
Object.entries(X).forEach(([id,f])=>F[id]=Object.assign({id,urunler:[],created_at:g(-1)},f));
const V=rpVeri(W,''),ids=a=>a.map(x=>(x.f||x).id).sort();
ok(J(ids(V.ER))===J(['e1']),'ertelenen: yalniz eski gunu bu haftada olan, iptal edilen haric '+J(ids(V.ER)));
ok(V.ER[0]&&V.ER[0].x.e===g(1)&&V.ER[0].x.y===g(10)&&V.ER[0].x.k==='Tuna','erteleme eski/yeni/kisi ayristirildi');
ok(J(ids(V.YP))===J(['y1'].concat(X.y2?['y2']:[]).sort())&&!V.YP.some(f=>f.id==='y3'),'yapilmadi: iptal + gunu gecmis plan, gelecek plan yok '+J(ids(V.YP)));
ok(rpYn(F.y1)==='İptal (Hakan)'&&(!X.y2||/gerçekleşmedi/.test(rpYn(F.y2))),'yapilmadi nedeni');
ok(rpVeri(W,'Hakan').ER.length===0,'sorumlu filtresi ertelenene de uygulanir');
show('rapor');await w(60);rpSo.value='';RP.w=W;rpCiz();
ok(rpI.querySelectorAll('.rpz .cbx').length===6&&/Ertelenen/.test(rpI.querySelector('.rpe').textContent)&&/Yapılmadı/.test(rpI.querySelector('.rpe').textContent),'ozet kutulari: eski 6 + Ertelenen/Yapilmadi');
const hs=[...rpI.querySelectorAll('h3')].map(h=>h.textContent);ok(hs.some(t=>/^Ertelenen/.test(t))&&hs.some(t=>/^Yapılmadı/.test(t)),'liste basliklari');
ok(/Narcotrend demo/.test(rpI.textContent)&&/İptal ziyaret/.test(rpI.textContent)&&!/Eski erteleme/.test(rpI.textContent),'kayitlar listede, eski hafta ertelemesi yok');
const t=rpMetin();ok(new RegExp('Ertelenen 1 · Yapılmadı '+V.YP.length).test(t.split('\n')[1]),'metin ozet satiri: '+t.split('\n')[1]);
ok(/\*Ertelenen\*\n- .*→.*Narcotrend demo/.test(t)&&/\*Yapılmadı\*/.test(t)&&/İptal ziyaret/.test(t),'paylasilan metinde bolumler');
Object.keys(X).forEach(i=>delete F[i]);RP.w=W;rpCiz();ok(/ertelenen plan yok/.test(rpI.textContent),'bos durum metni');
// Harita: Bilkent (k3) Hija (p2) KVC + Genel'e düşen demo; Mehmet (p6, kişi birimi KVC alt birimi k9); faaliyet_kisileri ile ortak kayıt
const d=n=>ymd(czD(new Date(),-n));Object.assign(KU,{k9:{id:'k9',il:'Ankara',ad:'KVC Yoğun Bakım',tur:'diger',ust_id:'k3'}});KI.p6={id:'p6',kurum_id:'k9',ad:'Mehmet Öz',rol:'hekim'};
Object.assign(F,{b1:{id:'b1',kurum_id:'k3',kisi_id:'p2',tur:'ziyaret',durum:'gerceklesti',gerceklesen_tarih:d(10)+'T10:00:00Z',ozet:'KVC görüşme',created_at:d(10)},
b2:{id:'b2',kurum_id:'k3',kisi_id:'p2',tur:'demo',durum:'gerceklesti',gerceklesen_tarih:d(2)+'T10:00:00Z',ozet:'Narcotrend demo yapıldı',created_at:d(2)},
b3:{id:'b3',kurum_id:'k3',kisi_id:'p6',tur:'teslim',durum:'gerceklesti',gerceklesen_tarih:d(4)+'T10:00:00Z',ozet:'sensör bırakıldı',created_at:d(4)},
b4:{id:'b4',kurum_id:'k3',kisi_id:'p6',tur:'ziyaret',durum:'planlandi',planlanan_tarih:d(-3),ozet:'kontrol planı',created_at:d(1)},
b5:{id:'b5',kurum_id:'k3',tur:'ziyaret',durum:'gerceklesti',gerceklesen_tarih:d(6)+'T10:00:00Z',ozet:'ameliyathane ziyareti',created_at:d(6)}});
show('map');await w(50);sel('Ankara');await w(800);HM.FK={};hmAc('k3');await w(30);
const hl=[...hK.querySelectorAll('#hKh .hhs')].map(x=>x.textContent);
ok(hl.length===2&&/^Hija Yılmaz/.test(hl[0])&&/^Mehmet Öz/.test(hl[1]),'hoca listesi tek, son gorusmeye gore: '+J(hl));
ok(new RegExp('son görüşme '+fmt(d(2)).replace(/\./g,'\\.')).test(hl[0])&&/2 iş/.test(hl[0])&&/KVC/.test(hl[0]),'Hija: son gorusme, 2 is, KVC');
ok(/KVC Yoğun Bakım/.test(hl[1])&&new RegExp(fmt(d(4)).replace(/\./g,'\\.')).test(hl[1])&&/2 iş/.test(hl[1]),'Mehmet: kisi kaydi birimi esas, plan son gorusme sayilmaz');
const bl=[...hK.querySelectorAll('.hbl')],bh=n=>bl.find(x=>x.querySelector('h3').firstChild.textContent.trim()===n);
ok(bh('KVC')&&bh('KVC').querySelectorAll('.hfr').length===2&&!/Hija/.test((bh('Genel')||{textContent:''}).textContent),'Genel e dusen demo hocanin bolumunde (KVC)');
ok(bh('KVC Yoğun Bakım')&&/Mehmet/.test(bh('KVC Yoğun Bakım').textContent)&&bh('Ameliyathane'),'birim ve metin bolumu korunur: '+bl.map(x=>x.querySelector('h3').firstChild.textContent.trim()).join('|'));
hK.querySelector('#hKh [data-s="k:p2"]').click();await w(20);const rr=[...hK.querySelectorAll('.hfr')].map(r=>r.dataset.id);
ok(rr.join()==='b2,b1'&&!!hK.querySelector('#hKha'),'hocaya dokun: yalniz tum isleri '+rr);
hK.querySelector('#hKha').click();await w(20);ok(hK.querySelectorAll('.hfr').length===5&&!hK.querySelector('#hKha'),'tum hocalar geri');
HM.FK={b5:['p6']};hmKart();ok(/3 iş/.test([...hK.querySelectorAll('#hKh .hhs')].find(x=>/Mehmet/.test(x.textContent)).textContent),'faaliyet_kisileri hocaya sayilir');
HM.FK={};delete KU.k9;delete KI.p6;['b1','b2','b3','b4','b5'].forEach(i=>delete F[i]);hmKart();ok(!hK.querySelector('#hKh .hhs'),'hocasiz kurumda liste yok')}
}catch(e){ok(0,'hata '+e.message+' '+e.stack)}
ok(!__err.length,'konsol hatasi yok: '+__err.join(' | '));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
