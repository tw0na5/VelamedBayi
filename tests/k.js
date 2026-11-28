(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m);
const ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))};
try{await w(400);
if(MODE==='old'){ok(FA===false,'eski sema FA=false');ok(tKayit.hidden,'hizli kayit dugmesi gizli');sel('Ankara');ok(!!kurs,'il paneli calisiyor');show('kayit');ok(vKayit.hidden&&!vMap.hidden,'kayit acilmaz')}
else{const c={KU,KI,now:new Date(2026,10,25)},J=x=>JSON.stringify(x);
const T=(s,e)=>{const r=coz(s,c),bad=Object.keys(e).filter(k=>J(r[k])!==J(e[k]));ok(!bad.length,'coz: '+s+(bad.length?' | '+bad.map(k=>k+'='+J(r[k])+' beklenen '+J(e[k])).join(', '):''))};
T("Bilkent KVC'de Hija hocayla görüştüm, Casibrain demo istiyor, haftaya ara",{kurum:['k3'],kisi:['p2'],urunler:['Casibrain BR-100'],tur:'demo',durum:'gerceklesti',takip:'2026-12-02',sonraki:'haftaya ara'});
T("Ankara Şehir, Ahmet hoca, Narcotrend demo yaptık, iki hafta sonra takip",{kurum:['k4'],kisi:['p3'],urunler:['Narcotrend'],tur:'demo',durum:'gerceklesti',takip:'2026-12-09',sonraki:'iki hafta sonra takip'});
T("Yarın Gazi'ye eğitim için gideceğim",{kurum:['k6'],tur:'egitim',durum:'planlandi',plan:'2026-11-26',takip:''});
T("Cerrahpaşa'da Ahmet Demir hocaya SafeLM videoskop kurulumu yaptık",{kurum:['k5'],kisi:['p4'],urunler:['SafeLM'],tur:'kurulum',durum:'gerceklesti'});
T("Ahmet hocayla görüştüm",{kurum:[],kisi:['p3','p4'],tur:'hekim_gorusmesi'});
T("İBNİ SİNA HASTANESİ'NDE DR. IŞIK İLE NIRS GÖRÜŞTÜK, PAZARTESİ TEKLİF GÖNDERİLECEK",{kurum:['k1'],kisi:['p1'],urunler:['Casibrain BR-100'],durum:'gerceklesti',takip:'2026-11-30',sonraki:'PAZARTESİ TEKLİF GÖNDERİLECEK'});
T("Ege Klinik narkotrend arıza, servis yapıldı",{kurum:['k2'],urunler:['Narcotrend'],tur:'teknik_servis',durum:'gerceklesti'});
T("haftaya salı Bilkent'te LMA ve Nutrivent sunumu planla",{kurum:['k3'],urunler:['LMA','Nutrivent'],durum:'planlandi',plan:'2026-12-01'});
T("Ankara'da bayi toplantısı yaptık",{kurum:[],tur:'bayi_gorusmesi',sonraki:''});
T("5 Aralık'ta Bilkent ihale toplantısı var, dosya gönderilecek",{kurum:['k3'],tur:'ihale',takip:'2026-12-05',sonraki:'dosya gönderilecek'});
T("3 gün sonra Ege Klinik'e teslimat yapılacak",{kurum:['k2'],tur:'teslim',durum:'planlandi',plan:'2026-11-28'});
T("Eğitim ve Araştırma hastanesinde ziyaret yaptım",{tur:'ziyaret',durum:'gerceklesti'});
T("",{kurum:[],tur:'ziyaret',durum:'gerceklesti'});
// UI
ok(!tKayit.hidden,'hizli kayit dugmesi gorunur');tKayit.click();ok(!vKayit.hidden&&vMap.hidden&&location.hash==='#kayit','#kayit acildi');
ok(yS.value==='Tuna','sorumlu varsayilan Tuna');ok(/Gecikti/.test(yTkL.textContent)&&yTkL.querySelector('.late'),'takiplerim geciken: '+yTkL.textContent);
yKay.click();await w(50);ok(/Kurum veya kişi/.test(yErr.textContent),'bos kayit engellendi');
ty(yM,"Bilkent KVC'de Hija hocayla görüştüm, Casibrain demo istiyor, haftaya ara");await w(450);
ok(yKu.value==='Bilkent KVC Hastanesi'&&yKu.classList.contains('oner'),'kurum oneri doldu');ok(yKi.value==='Hija Yılmaz','kisi oneri');ok(ySon.value==='haftaya ara'&&yTur.value==='demo','sonraki/tur');
ok(yUr.querySelector('[aria-pressed="true"]').dataset.u==='Casibrain BR-100','urun secili');
yUr.querySelector('[data-u="LMA"]').click();ok(yUr.querySelectorAll('[aria-pressed="true"]').length===2,'urun elle eklendi');
yKay.click();await w(80);const r=__last.r;ok(__last.t==='faaliyetler'&&r.kurum_id==='k3'&&r.kisi_id==='p2'&&r.kaynak==='manuel'&&r.durum==='gerceklesti'&&r.gerceklesen_tarih&&r.sorumlu==='Tuna'&&J(r.urunler)===J(['Casibrain BR-100','LMA'])&&r.ham_metin,'insert: '+J(r));
ok(!yGeri.hidden&&yM.value==='','geri al gorunur, form sifir');const id=Object.keys(F).find(k=>F[k].kurum_id==='k3');yGeri.click();await w(50);ok(__del&&__del.v===id&&!F[id],'geri al sildi');
kySifir();ty(yM,'Ahmet hocayla görüştüm');await w(450);ok(!yKi.value&&yKiC.querySelectorAll('[data-ki]').length===2,'iki aday cip');yKiC.querySelector('[data-ki="p4"]').click();ok(yKi.value==='Ahmet Demir'&&yKu.value.startsWith('Cerrah'),'cip secildi kurum doldu');
ty(yM,'yarın Gazi hastanesine gideceğim');await w(450);ok(yKi.value==='Ahmet Demir','elle secim korunuyor');ok(!yPlT.hidden&&yPla.getAttribute('aria-pressed')==='true','planla on secili');
yKay.click();await w(80);ok(__last.r.durum==='planlandi'&&__last.r.planlanan_tarih&&!('gerceklesen_tarih' in __last.r),'planli insert');
show('map');sel('Ankara');kuAc='k1';ilKur();ok(/Eski demo/.test(kurs.textContent)&&/Sonraki: Teklif/.test(kurs.textContent),'kurum zaman cizelgesi');
show('board');ok(cols.querySelectorAll('.card').length>0&&vKayit.hidden,'pano bozulmadi')}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
