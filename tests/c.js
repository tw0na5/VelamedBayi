// B-105 Cihazlar: özet, filtreler, seri no arama, set güncelleme (.in), öneri onayı (var/yok/23505), doğrulandı, hareket geçmişi, kurum paneli, XSS, eski şema.
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),J=x=>JSON.stringify(x);
const ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},rows=()=>[...cL.querySelectorAll('.cr')].map(r=>r.dataset.id),bx=a=>cOz.querySelector(`[${a}]`);
try{await w(500);
if(MODE==='old'){ok(CA===false&&tCihaz.hidden,'eski sema: cihaz sekmesi gizli');show('cihaz');ok(vCihaz.hidden&&!vMap.hidden,'cihaz ekrani acilmaz');sel('Ankara');kuAc='k1';ilKur();ok(!!kurs,'il paneli calisiyor')}
else{ok(CA===true&&!tCihaz.hidden,'sekme gorunur');ok(__sel.includes('cihazlar'),'cihazlar sorgulandi');
tCihaz.click();ok(!vCihaz.hidden&&vMap.hidden&&vBoard.hidden&&location.hash==='#cihaz','#cihaz acildi');
const cb=bx('data-u="Casibrain BR-100"');ok(cb&&cb.querySelector('b').textContent==='4'&&/1 tekil/.test(cb.textContent),'Casibrain 4 set +1 tekil: '+(cb&&cb.textContent));
ok(bx('data-d="ofiste"').querySelector('b').textContent==='2','ofiste 2 set');ok(bx('data-d="sahada_kullanimda"').querySelector('b').textContent==='2','sahada 2 set');
ok(bx('data-dg="1"').querySelector('b').textContent==='3','dogrulama bekleyen 3 parca');const dw=bx('data-dw="1"');ok(dw&&dw.classList.contains('late')&&dw.querySelector('b').textContent==='1','demo uyarisi 1');
ok(rows().length===6,'liste 6 kok: '+rows());ok(cL.querySelectorAll('h3').length===2,'urun gruplari 2');
ok(window.__x===undefined&&!cL.querySelector('img')&&/<img src=x/.test(cL.textContent),'XSS konum_notu metin olarak');
bx('data-dg="1"').click();ok(J(rows())===J(['m2','m3','m4']),'dogrulama filtresi: '+rows());ok(cDg.checked,'checkbox senkron');bx('data-dg="1"').click();
bx('data-dw="1"').click();ok(J(rows())===J(['m2']),'demo uyarisi filtresi');bx('data-dw="1"').click();
bx('data-d="ofiste"').click();ok(J(rows())===J(['m1','v1']),'durum ofiste filtresi');bx('data-d="ofiste"').click();
cU.value='SafeLM';cU.onchange();ok(J(rows())===J(['v1']),'urun filtresi');cU.value='';cU.onchange();
ty(cQ,'md77');await w(250);ok(J(rows())===J(['m2'])&&cL.querySelector('.cp.hit')&&/MD-77/.test(cL.querySelector('.cp.hit').textContent),'seri no normalize arama seti acti');
ty(cQ,'kk-1');await w(250);ok(J(rows())===J(['m1'])&&cL.querySelectorAll('.cp').length===3,'kismi seri: set parcalari acik');
cL.querySelector('[data-o="m1"]').click();ok(!cL.querySelector('.cpl'),'acik set kapatilabilir');
ty(cQ,'bilkent');await w(250);ok(J(rows())===J(['m2','m3']),'kurum/konum metni arama: '+rows());ty(cQ,'');await w(250);
// düzenleme: tüm set parçaları tek update.in
cOpen('m1');ok(cDlg.open&&/Set 1/.test(cTi.textContent),'set detayi acildi');cfD.value='demoda';ty(cfK,'ibni');await w(20);cfKL.querySelector('[data-id="k1"]').click();cfB.value='2026-12-01';cfE.value='2026-12-20';cfN.value='not';
cf.requestSubmit();await w(80);ok(__in.t==='cihazlar'&&J(__in.ids)===J(['m1','m1a','m1b'])&&__in.r.durum==='demoda'&&__in.r.kurum_id==='k1'&&!('notlar' in __in.r),'update.in tum parcalar: '+J(__in));
ok(CH.m1a.durum==='demoda'&&CH.m1b.kurum_id==='k1'&&CH.m1.demo_bitis==='2026-12-20'&&CH.m1.notlar==='not'&&!CH.m1a.notlar,'parcalar ayni durum/kurum, not yalnizca monitor');ok(!cDlg.open,'kaydedince kapandi');
cOpen('m1');cfB.value='2026-12-10';cfE.value='2026-12-01';cf.requestSubmit();await w(30);ok(/bitişi/.test(cfErr.textContent)&&cDlg.open,'tarih dogrulamasi');
ty(cfK,'olmayan kurum xyz');cfB.value='';cf.requestSubmit();await w(30);ok(/listeden/.test(cfErr.textContent),'serbest kurum metni engellendi');cDlg.close();
// geçmiş
cOpen('m2');await w(80);ok(/Ofiste → Demoda/.test(cfH.textContent)&&/Bilkent KVC/.test(cfH.textContent)&&(cfH.textContent.match(/ilk kayıt/g)||[]).length===1,'hareket gecmisi: '+cfH.textContent);
ok(!cfH.querySelector('b')&&/<b>x/.test(cfH.textContent),'gecmis XSS');ok(cfOn.hidden&&!cfOk.hidden,'onerisiz sette yalniz Dogrulandi');cDlg.close();
// öneri: kurum mevcut
const nK=DB.kurumlar.length;cOpen('m3');ok(!cfOn.hidden&&/Bilkent KVC/.test(cfOn.textContent),'oneri dugmesi');cfOn.click();await w(80);
ok(CH.m3.kurum_id==='k3'&&DB.kurumlar.length===nK&&CH.m3.dogrulama_gerekli===true&&cfK.value==='Bilkent KVC Hastanesi','oneri: mevcut kurum baglandi, dogrulama kalir');cDlg.close();
// öneri: kurum yok, onay reddedilirse hiçbir şey olmaz
let cq=0;window.confirm=()=>(cq++,false);cOpen('m4');cfOn.click();await w(50);ok(cq===1&&!CH.m4.kurum_id&&DB.kurumlar.length===nK,'onay reddi: kurum olusmadi');
// 23505: kurum veritabanında var, önbellekte yok → mevcut seçilir
window.confirm=()=>true;DB.kurumlar.push({id:'kZ',il:'İzmir',ad:'Yeni Tıp Merkezi',tur:'hastane'});cfOn.click();await w(100);ok(CH.m4.kurum_id==='kZ'&&KU.kZ,'23505: mevcut kurum secildi '+CH.m4.kurum_id+' '+cfErr.textContent+' '+J(__last)+' dis='+cfOn.disabled+' hid='+cfOn.hidden+' ed='+cEd+' n='+DB.kurumlar.length);cDlg.close();
// öneri: gerçekten yeni kurum
DB.kurumlar=DB.kurumlar.filter(k=>k.id!=='kZ');delete KU.kZ;CH.m4.kurum_id=null;DB.cihazlar.find(c=>c.id==='m4').kurum_id=null;cInv();cOpen('m4');cfOn.click();await w(100);
const yk=Object.values(KU).find(k=>k.ad==='Yeni Tıp Merkezi');ok(yk&&yk.il==='İzmir'&&yk.tur==='hastane'&&CH.m4.kurum_id===yk.id,'yeni kurum olusturuldu ve baglandi');
cfOk.click();await w(80);ok(CH.m4.dogrulama_gerekli===false&&J(__in.ids)===J(['m4'])&&CH.m4.dogrulama_notu,'Dogrulandi: isaret kalkti, not kaldi');cDlg.close();
// kurum paneli
show('map');sel('Ankara');kuAc='k3';ilKur();ok(/Bu kurumdaki cihazlar/.test(kurs.textContent)&&/Set 2/.test(kurs.textContent)&&/Set 3/.test(kurs.textContent),'kurum panelinde cihazlar: '+kurs.textContent.slice(0,200));
const r=[...kurs.querySelectorAll('.krow')].find(x=>/Set 3/.test(x.textContent));r.click();ok(!vCihaz.hidden&&cL.querySelector('[data-o="m3"]').getAttribute('aria-expanded')==='true','kurumdan sete gidildi');
// hata durumu: tekrar dene
const of=sb.from;sb.from=t=>t==='cihazlar'?{select:()=>({order:()=>({range:()=>Promise.resolve({error:{message:'ağ hatası'}})})})}:of(t);await loadCh();ok(!cYok.hidden&&/ağ hatası/.test(cYok.textContent)&&!tCihaz.hidden,'genel hata: mesaj + sekme acik');
sb.from=of;cRe.click();await w(80);ok(CA===true&&cYok.hidden&&rows().length===6,'tekrar dene yukledi');
show('board');ok(cols.querySelectorAll('.card').length>0&&vCihaz.hidden,'pano bozulmadi')}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
