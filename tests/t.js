(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m);
const ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))};
try{await w(300);
if(MODE==='old'){ok(CRM===false,'eski sema CRM=false');sel('Ankara');ok(/yok/.test(kurs.textContent),'kurs mesaj: '+kurs.textContent);openCard('c1');ok(kCrm.hidden,'dialog alanlari gizli');kB.value='Eski2';kf.onsubmit(new Event('submit'));await w(50);ok(!('kurum_id' in __last.r),'update kurum_id gondermiyor');ok(K.c1.baslik==='Eski2','eski kart kaydedildi')}
else{ok(CRM===true,'CRM yuklendi');show('board');ok(/İbni Sina Hastanesi · Dr\. Işık/.test(cols.textContent),'kart etiketi');ok(cols.querySelectorAll('.card').length===4,'4 kart');
fQ.value='ibni';board();ok(cols.querySelectorAll('.card').length===2,'aramada kurum adi');fQ.value='';board();show('map');
sel('Ankara');ok(/İbni Sina Hastanesi/.test(kurs.textContent)&&/2 açık/.test(kurs.textContent),'il kurum listesi: '+kurs.textContent);
[...kurs.querySelectorAll('.krow')].find(e=>/İbni/.test(e.textContent)).click();ok(/Kurumlu kart/.test(kurs.textContent),'acik isler acildi');
openCard(null,{il:'İzmir'});kKu.focus();ok(/Ege Klinik/.test(kKuL.textContent),'bos odakta ilin kurumlari');
ty(kKu,'IBNI');ok(/İbni Sina/.test(kKuL.textContent),'IBNI -> İbni (norm)');ty(kKu,'ibni sina hastanesi');kIl.value='Ankara';ty(kKu,'ibni sina hastanesi');ok(!kKuL.querySelector('.cbn')&&/zaten var/.test(kKuL.textContent),'mukerrer uyari, ekle yok');
kKuL.querySelector('.cbo').click();ok(selKu==='k1'&&kIl.value==='Ankara'&&!kKi.disabled,'kurum secildi, il doldu');
kIl.value='İzmir';ty(kKu,'Yeni Hst');ok(!!kKuL.querySelector('.cbn'),'yeni ekle var');kKuL.querySelector('select').value='klinik';kKuL.querySelector('.cbn').click();await w(50);
ok(selKu&&KU[selKu].ad==='Yeni Hst'&&KU[selKu].tur==='klinik'&&KU[selKu].il==='İzmir','kurum eklendi ve secildi');
kKi.focus();ok(/kayıtlı kişi yok/.test(kKiL.textContent),'kisi bos mesaj');ty(kKi,'Ayşe Öz');kKiL.querySelector('input').value='Hemşire';kKiL.querySelector('.cbn').click();await w(50);
ok(selKi&&KI[selKi].unvan==='Hemşire'&&KI[selKi].kurum_id===selKu,'kisi eklendi');
kB.value='Yeni kart';kf.onsubmit(new Event('submit'));await w(50);ok(__last.t==='isler'&&__last.r.kurum_id===selKu&&__last.r.kisi_id===selKi,'kart kurum/kisi ile kaydedildi');
openCard('c1');ok(kKu.value===''&&kKi.disabled,'eski kart bos');ty(kKu,'abc');kf.onsubmit(new Event('submit'));ok(/listeden/.test(kErr.textContent),'secilmemis metin uyarisi');dlg.close();
openCard('c2');ok(kKu.value==='İbni Sina Hastanesi'&&kKi.value==='Dr. Işık','kurumlu kart acildi');kIl.value='Bursa';kIl.onchange();ok(selKu===null,'il degisince kurum temizlendi');dlg.close();
const kd=(el,k)=>el.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));
openCard('c3');ok(selKu==='kX'&&selKi==='pX'&&kKu.value==='','yuklenmemis kurum bagi korunuyor');kB.value='Silinmis2';kf.onsubmit(new Event('submit'));await w(50);ok(!('kurum_id' in __last.r)&&!('kisi_id' in __last.r)&&DB.isler[2].kurum_id==='kX'&&DB.isler[2].kisi_id==='pX','dokunulmayan kurum/kisi ezilmedi');
openCard('c4');ok(kIl.value==='İzmir'&&kKu.value==='İbni Sina Hastanesi'&&kKi.value==='Dr. Işık','acilista il degismedi');kB.value='=1+1 formul';kf.onsubmit(new Event('submit'));await w(50);ok(!('kurum_id' in __last.r)&&__last.r.il==='İzmir','kayitta il korunuyor');
openCard('c2');kKu.focus();ty(kKu,'ibni sin');ok(selKi==='p1'&&kKi.value==='Dr. Işık','yazarken kisi korunuyor');kKuL.querySelector('.cbo[data-id="k1"]').click();ok(selKu==='k1'&&selKi==='p1','ayni kurum secilince kisi korunuyor');
ty(kKu,'Ege');kKuL.querySelector('.cbo[data-id="k2"]').click();ok(selKu==='k2'&&selKi===null&&kKi.value==='','farkli kurumda kisi temizlendi');dlg.close();
openCard(null,{il:'İzmir'});kKu.focus();ty(kKu,'ibni sina hastanesi');ok(!!kKuL.querySelector('.cbn'),'baska ilde ayni ad: ekle var');kd(kKu,'Enter');ok(selKu==='k1','Enter norm-esit secenegi secti');
ty(kKu,'Yeni Tur');kKuL.querySelector('select').value='bayi';ty(kKu,'Yeni Turx');ok(kKuL.querySelector('select').value==='bayi','tur yeniden cizimde korundu');
const nn=n;kd(kKu,'Enter');await w(50);ok(n===nn+1&&KU[selKu].ad==='Yeni Turx'&&KU[selKu].tur==='bayi','Enter esit yoksa yeni ekle');
kKi.focus();ty(kKi,'Ali');kKiL.querySelector('input').value='Müdür';ty(kKi,'Ali Can');ok(kKiL.querySelector('input').value==='Müdür','unvan yeniden cizimde korundu');dlg.close();
DB.kurumlar.push({id:'k9',il:'Bursa',ad:'Gizli Kurum',tur:'hastane'});openCard(null,{il:'Bursa'});kKu.focus();ty(kKu,'gizli kurum ');ok(!KU.k9&&!!kKuL.querySelector('.cbn'),'yuklenmemis kurum, ekle gorunuyor');
kKuL.querySelector('.cbn').click();await w(80);ok(selKu==='k9'&&/zaten var/.test(kErr.textContent),'23505 -> mevcut secildi: '+kErr.textContent);ok(kKu.maxLength===200,'maxlength 200');dlg.close();
let bl=null;const oc=URL.createObjectURL;URL.createObjectURL=b=>{bl=b;return'blob:x'};HTMLAnchorElement.prototype.click=function(){};show('board');xls.onclick();URL.createObjectURL=oc;const tx=await bl.text();
ok(tx.includes(`"'=1+1 formul"`)&&tx.includes(`"'@cmd"`)&&!/;"=/.test(tx)&&!/;"@/.test(tx),'CSV formul enjeksiyonu kacisli');show('map')}

}catch(e){L.push('EXC '+e.message+' '+e.stack)}
L.push('ERR: '+JSON.stringify(__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
