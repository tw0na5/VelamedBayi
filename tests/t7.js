// Tur 7: kayıt formunda çoklu hoca (metindeki tüm kayıtlı kişiler çip, ekle/çıkar, kurumla tutarlı), ek kişiler faaliyet_kisileri'ne; tablo yoksa sessiz, hata olursa uyarı ve faaliyet kalır; panoda ek kişiler salt-okunur. Eski şema bozulmaz.
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},J=x=>JSON.stringify(x);
window.confirm=()=>true;window.alert=()=>{};
try{await w(500);
if(MODE==='old'){ok(FA===false,'eski sema FA=false');show('kayit');await w(60);kySifir();ty(yM,'Bilkent KVC Hija Yılmaz ve Ayşe Tekin ile görüştüm');await w(450);ok(!KY.ek.length&&!KY.ki,'eski sema: ek kisi yok');const e=document.getElementById('yKiE');ok(!e||e.hidden,'eski sema: ek cip gizli')}
else{DB.faaliyet_kisileri=[];[{id:'p5',kurum_id:'k3',ad:'Ayşe Tekin',rol:'hekim'},{id:'p6',kurum_id:'k3',ad:'Mehmet Oral',rol:'hekim'},{id:'p7',kurum_id:'k1',ad:'Zeynep Kara',rol:'hekim'},{id:'p8',kurum_id:'k3',ad:'<img src=x onerror=window.__x=1>Selin Ak',rol:'hekim'}].forEach(p=>{DB.kisiler.push(p);KI[p.id]=p});
show('kayit');await w(60);kySifir();ty(yM,'Bilkent KVC Hija Yılmaz, Ayşe Tekin ve Mehmet Oral ile görüştüm; Zeynep Kara da aradı');await w(450);
ok(KY.ku==='k3'&&KY.ki==='p2','ilk kisi ana: '+KY.ku+' '+KY.ki);ok(J(KY.ek)===J(['p5','p6']),'ek kisiler (baska kurum yok): '+J(KY.ek));
const E=document.getElementById('yKiE');ok(E&&!E.hidden&&E.querySelectorAll('[data-ek]').length===3&&/Ayşe Tekin/.test(E.textContent),'ek cipler + ekle dugmesi: '+(E&&E.textContent));
E.querySelector('[data-ek="p6"]').click();ok(J(KY.ek)===J(['p5'])&&KY.man.ek,'cip ile cikar: '+J(KY.ek));
yKiC.querySelectorAll('[data-ki]').forEach(b=>{if(b.dataset.ki==='p6')b.click()});ok(KY.ek.includes('p6')||!yKiC.querySelector('[data-ki="p6"]'),'oneri cipinden ekle: '+J(KY.ek));
if(!KY.ek.includes('p6'))KY.ek.push('p6');kyCip();E.querySelector('[data-ek="+"]').click();ok(!KY.ki&&KY.ek.includes('p2'),'+ Ek kisi: ana kisi eke alindi');kyKi('p8',1);ok(KY.ki==='p8'&&!KY.ek.includes('p8'),'yeni ana kisi');
ok(!window.__x&&E.innerHTML.indexOf('<img')<0,'ek cip esc');KY.ek.push('p7');kyCip();ok(!KY.ek.includes('p7'),'baska kurum kisi duser');
kyKu('k1',1);ok(!KY.ek.length,'kurum degisince tutarsiz ek kisiler duser: '+J(KY.ek));
// Kaydet: ana kisi kisi_id, digerleri faaliyet_kisileri
kySifir();ty(yM,'Bilkent KVC Hija Yılmaz ve Ayşe Tekin ile görüştüm');await w(450);ok(KY.ki==='p2'&&J(KY.ek)===J(['p5']),'kayit oncesi: '+KY.ki+J(KY.ek));
const n0=DB.faaliyetler.length;yKay.click();await w(150);const f=DB.faaliyetler[n0];ok(f&&f.kisi_id==='p2'&&f.kurum_id==='k3','faaliyet kisi_id ana: '+J(f&&f.kisi_id));
ok(J(DB.faaliyet_kisileri.map(r=>[r.faaliyet_id,r.kisi_id]))===J([[f.id,'p5']]),'faaliyet_kisileri yazildi: '+J(DB.faaliyet_kisileri));ok(!/Uyarı/.test(yOkM.textContent),'uyari yok: '+yOkM.textContent);ok(!KY.ek.length,'form sifirlandi');
// Tablo yok: sessiz; başka hata: uyarı, faaliyet kalır
const of=sb.from;let er={code:'PGRST205',message:"Could not find the table 'public.faaliyet_kisileri' in the schema cache"};sb.from=t=>t==='faaliyet_kisileri'?{insert:()=>Promise.resolve({error:er})}:of.call(sb,t);
kySifir();ty(yM,'Bilkent KVC Hija Yılmaz ve Ayşe Tekin demo yaptım');await w(450);const n1=DB.faaliyetler.length;yKay.click();await w(150);ok(DB.faaliyetler.length===n1+1&&!/Uyarı/.test(yOkM.textContent)&&/Kaydedildi/.test(yOkM.textContent),'tablo yok: sessiz, kayit var: '+yOkM.textContent);
er={code:'P0001',message:'Kişi bu kuruma ait değil'};kySifir();ty(yM,'Bilkent KVC Hija Yılmaz ve Ayşe Tekin eğitim verdim');await w(450);const n2=DB.faaliyetler.length;yKay.click();await w(150);ok(DB.faaliyetler.length===n2+1&&/Uyarı: ek kişiler/.test(yOkM.textContent),'hata: uyari, kayit var: '+yOkM.textContent);
sb.from=()=>({insert:()=>Promise.reject(new Error('ag'))});ok(/Uyarı/.test(await kyFkY({id:'z',kurum_id:'k3',kisi_id:'p2'},['p5'])),'istisna: uyari');sb.from=of;ok(await kyFkY({id:'z',kurum_id:null},['p5'])==='','kurumsuz faaliyete ek yazilmaz');
// Pano: ek kişiler salt-okunur
HM.fk=true;HM.FK[f.id]=['p5','p2','p8'];show('pano');await w(60);pnAc(f.id);await w(40);const P=document.getElementById('pdKiE');ok(P&&!P.hidden&&/Ayşe Tekin/.test(P.textContent)&&!/Hija/.test(P.textContent),'pano ek kisiler: '+(P&&P.textContent));ok(!window.__x&&P.innerHTML.indexOf('<img')<0&&!P.querySelector('input,button'),'pano salt-okunur, esc');pdX.click();
pnAc('f1');await w(40);ok(P.hidden,'ek kisi yoksa gizli');pdX.click()}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
