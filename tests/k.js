(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m);
const ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))};
try{await w(400);
if(MODE==='old'){ok(FA===false,'eski sema FA=false');ok(tKayit.hidden,'hizli kayit dugmesi gizli');sel('Ankara');ok(!!kurs,'il paneli calisiyor');show('kayit');await w(60);ok(!vPano.hidden&&vKayit.hidden,'yazip ekle gizli')}
else{const c={KU,KI,now:new Date(2026,10,25)},J=x=>JSON.stringify(x);
const T=(s,e)=>{const r=coz(s,c),bad=Object.keys(e).filter(k=>J(r[k])!==J(e[k]));ok(!bad.length,'coz: '+s+(bad.length?' | '+bad.map(k=>k+'='+J(r[k])+' beklenen '+J(e[k])).join(', '):''))};
T("Bilkent KVC'de Hija hocayla görüştüm, Casibrain demo istiyor, haftaya ara",{kurum:['k3'],kisi:['p2'],urunler:['Casibrain BR-100'],tur:'demo',durum:'gerceklesti',takip:'2026-12-02',sonraki:'haftaya ara'});
T("Ankara Şehir, Ahmet hoca, Narcotrend demo yaptık, iki hafta sonra takip",{kurum:['k4'],kisi:['p3'],urunler:['Narcotrend'],tur:'demo',durum:'gerceklesti',takip:'2026-12-09',sonraki:'iki hafta sonra takip'});
{const cA={KU:{ka:{id:'ka',ad:'Ağrı Devlet Hastanesi',il:'Ağrı'},kb:{id:'kb',ad:'Bilkent Şehir Hastanesi',il:'Ankara'}},KI:{},now:new Date(2026,10,25)},r1=coz('Bilkent ağrı monitörü demo yaptık',cA),r2=coz('Ağrı Devlet ziyaret ettim',cA),r3=coz('Bilkentte ağrı cihazı anlattım',cA);
ok(J(r1.urunler)==='["Ağrı monitörü"]'&&J(r1.kurum)==='["kb"]','agri monitor: urun, il/kurum degil '+J(r1));ok(!r2.urunler.length&&J(r2.kurum)==='["ka"]','agri il: kurum eslesir, urun yok '+J(r2));ok(J(r3.urunler)==='["Ağrı monitörü"]'&&!r3.kurum.includes('ka'),'agri cihaz: urun');
ok(URN.includes('Ağrı monitörü')&&yS.innerHTML.includes('Erkan')&&cfS.innerHTML.includes('Erkan')&&rpSo.innerHTML.includes('Erkan')&&fSor.innerHTML.includes('Erkan'),'Erkan listelerde, urun listede');kSo();ok(kS.innerHTML.includes('Erkan'),'kart atanan Erkan');
const mt=me.textContent;me.textContent='erkan';ok(ben()==='Erkan','ben erkan');me.textContent=mt;ok(!/Erkan:0/.test(paint.toString())&&R.Erkan==='--e','il sayaci degismedi, Erkan kart rengi var');
F.dg1={id:'dg1',kurum_id:'kb',tur:'ziyaret',durum:'gerceklesti',created_at:new Date().toISOString(),ozet:'aktarildi',dogrulama_gerekli:true};F.dg2={id:'dg2',kurum_id:'kb',tur:'ziyaret',durum:'gerceklesti',created_at:new Date().toISOString(),ozet:'alan yok'};
const tl=faTl('kb');ok(tl.querySelectorAll('.dgr').length===1&&/doğrulanmadı/.test(tl.textContent),'zaman cizelgesi dogrulanmadi etiketi (alansiz kayit hatasiz)');ok(rpDr(F.dg1)==='Gerçekleşti · doğrulanmadı'&&!/doğrulanmadı/.test(rpDr(F.dg2)),'rapor durum etiketi '+rpDr(F.dg1));delete F.dg1;delete F.dg2}
T("Yarın Gazi'ye eğitim için gideceğim",{kurum:['k6'],kz:true,tur:'egitim',durum:'planlandi',plan:'2026-11-26',takip:''});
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
// İnceleme düzeltmeleri (ek kurumlar yalnızca bu yerel bağlamda)
const c2={KU:Object.assign({},KU,{k7:{id:'k7',il:'İstanbul',ad:'Dr. Lütfi Kırdar Şehir Hastanesi',tur:'hastane'},k8:{id:'k8',il:'Aydın',ad:'Aydın Devlet Hastanesi',tur:'hastane'},k9:{id:'k9',il:'Ankara',ad:'Hacettepe Üniversitesi Hastanesi',tur:'hastane'},k10:{id:'k10',il:'Mardin',ad:'Mardin Devlet Hastanesi',tur:'hastane'}}),KI,now:c.now};
const T2=(s,e)=>{let r;try{r=coz(s,c2)}catch(x){ok(0,'coz istisna: '+s+' '+x.message);return}const bad=Object.keys(e).filter(k=>J(r[k])!==J(e[k]));ok(!bad.length,'coz2: '+s+(bad.length?' | '+bad.map(k=>k+'='+J(r[k])+' beklenen '+J(e[k])).join(', '):''))};
T2("15.03.2026 Bilkent demo yaptım",{kurum:['k3'],tur:'demo',durum:'gerceklesti',takip:''});
T2("15/3 Bilkent'e gittim",{kurum:['k3'],durum:'gerceklesti',takip:''});T2("10 12 Bilkent ziyaret",{kurum:['k3'],takip:'2026-12-10'});
T2("Mardin'de demo yapacağız",{tur:'demo',durum:'planlandi',plan:'2026-11-26'}); // Tur 3: tarihsiz plan varsayılan yarın
T2("Haftaya satın alma ile görüşeceğim",{tur:'satinalma_gorusmesi',durum:'planlandi',plan:'2026-12-02'});
T2("Yarın Aydın Devlet'e gidilecek",{kurum:['k8'],kz:true,durum:'planlandi',plan:'2026-11-26'});
T2("Salı günü Hacettepe'de demo yaptım",{kurum:['k9'],kz:false,tur:'demo',durum:'gerceklesti',takip:''});
T2("15 Kasım'da Bilkent'e gittim",{durum:'gerceklesti',takip:''});
T2("Dr. Lütfi Kırdar'da ziyaret yaptım",{kurum:['k7'],tur:'ziyaret',durum:'gerceklesti'});
T2("Ortopedi ve kadın doğum servisine Bartın'da gideceğiz",{durum:'planlandi'});
T2("Bilkent'te Ahmet Demir hocayla görüştüm",{kurum:['k3'],kisi:[],durum:'gerceklesti'});
T2("Gazi'de Ahmet hocayla görüştüm",{kurum:['k6'],kz:true,kisi:[]});
// UI
ok(!tKayit.hidden,'hizli kayit dugmesi gorunur');show('kayit');ok(!vKayit.hidden&&!vPano.hidden&&vMap.hidden,'yazip ekle panoda');
ok(yS.value==='Tuna','sorumlu varsayilan Tuna');ok(/Gecikti/.test(yTkL.textContent)&&yTkL.querySelector('.late'),'takiplerim geciken: '+yTkL.textContent);
yKay.click();await w(50);ok(/Ne yapıldığını/.test(yErr.textContent),'bos kayit engellendi');
ty(yM,"Bilkent KVC'de Hija hocayla görüştüm, Casibrain demo istiyor, haftaya ara");await w(450);
ok(yKu.value==='Bilkent KVC Hastanesi'&&yKu.classList.contains('oner'),'kurum oneri doldu');ok(yKi.value==='Hija Yılmaz','kisi oneri');ok(ySon.value==='haftaya ara'&&yTur.value==='demo','sonraki/tur');
ok(yUr.querySelector('[aria-pressed="true"]').dataset.u==='Casibrain BR-100','urun secili');
yUr.querySelector('[data-u="LMA"]').click();ok(yUr.querySelectorAll('[aria-pressed="true"]').length===2,'urun elle eklendi');
yKay.click();await w(80);const r=__last.r;ok(__last.t==='faaliyetler'&&r.kurum_id==='k3'&&r.kisi_id==='p2'&&r.kaynak==='manuel'&&r.durum==='gerceklesti'&&r.gerceklesen_tarih&&r.sorumlu==='Tuna'&&J(r.urunler)===J(['Casibrain BR-100','LMA'])&&r.ham_metin,'insert: '+J(r));
ok(!yGeri.hidden&&yM.value==='','geri al gorunur, form sifir');const id=Object.keys(F).find(k=>F[k].kurum_id==='k3');yGeri.click();await w(50);ok(__del&&__del.v===id&&!F[id],'geri al sildi');
kySifir();ty(yM,'Ahmet hocayla görüştüm');await w(450);ok(!yKi.value&&yKiC.querySelectorAll('[data-ki]').length===2,'iki aday cip');yKiC.querySelector('[data-ki="p4"]').click();ok(yKi.value==='Ahmet Demir'&&yKu.value.startsWith('Cerrah'),'cip secildi kurum doldu');
ty(yM,'yarın Gazi hastanesine gideceğim');await w(450);ok(yKi.value==='Ahmet Demir','elle secim korunuyor');ok(!yPlT.hidden&&yPla.getAttribute('aria-pressed')==='true','planla on secili');
yKay.click();await w(80);ok(__last.r.durum==='planlandi'&&__last.r.planlanan_tarih&&!('gerceklesen_tarih' in __last.r),'planli insert');
kySifir();ty(yM,'Gazi hastanesine yarın gideceğim');await w(450);ok(!yKu.value&&yKuC.querySelector('[data-ku="k6"]'),'zayif kurum cip, atanmadi');
kySifir();kyKi('p4',1);ty(yM,"Bilkent'te görüştüm");await w(450);ok(yKi.value==='Ahmet Demir'&&KY.ku==='k5','elle kisi otomatik kurumla silinmedi');
kySifir();ty(yM,'Bilkent ile demo planla');await w(450);ok(!yPlT.hidden&&yPlT.value===ymd(czD(new Date(),1))&&yPlT.classList.contains('oner'),'Tur 3: planla tarihsiz → varsayilan yarin (oneri)');ty(yPlT,'');yKay.click();await w(50);ok(/Planlanan tarihi/.test(yErr.textContent),'tarihsiz plan engellendi');
kySifir();yS.value='Hakan';yS.dispatchEvent(new Event('change'));ty(yM,'Bilkent ziyaret yaptım');await w(450);yKay.click();await w(80);ok(yS.value==='Hakan','sorumlu elle secim korundu');
ty(yM,'yeni taslak');yGeri.click();await w(50);ok(yM.value==='yeni taslak'&&/metni geri yüklenmedi/.test(yOkM.textContent),'dolu formda silinen metin bildirildi');ok(yM.maxLength===5000,'maxlength 5000');
show('map');sel('Ankara');kuAc='k1';ilKur();ok(/Eski demo/.test(kurs.textContent)&&/Sonraki: Teklif/.test(kurs.textContent),'kurum zaman cizelgesi');
show('pano');await w(60);ok(pnC.querySelectorAll('.pk').length>0&&!vPano.hidden,'pano bozulmadi')}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
