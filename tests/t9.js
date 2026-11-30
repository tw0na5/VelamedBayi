// Tur 9 / B-201: çevrimdışı kuyruk (localStorage vbKuyruk): ağ hatasında kuyruğa, online'da sırayla gönderim, 23505 = başarılı, RLS hatası kuyruğa girmez, koşullu yazma "bağlantı gerekli", çıkışta uyarı
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},J=x=>JSON.stringify(x);
window.confirm=()=>true;window.alert=()=>{};
try{await w(500);localStorage.removeItem('vbKuyruk');
if(MODE==='old'){ok(typeof kyAg==='function'&&kyAg({message:'TypeError: Failed to fetch'})&&!kyAg({code:'42501',message:'x'}),'eski sema: kyAg tanimli');show('kayit');await w(60);ok(!document.getElementById('yKuy')||document.getElementById('yKuy').hidden,'eski sema: kuyruk durumu gizli')}
else{DB.faaliyet_kisileri=[];const uf=sb.from;let MD='ok',IL=[];const NE=(c,m)=>{const p=Promise.resolve({error:c?{code:c,message:m||'rls'}:{message:'TypeError: Failed to fetch'}});return{select:()=>Object.assign(p.then(x=>x),{single:()=>p})}};
sb.from=t=>{const b=uf.call(sb,t);if(t==='faaliyet_kisileri')b.upsert=R=>{const N=[];R.forEach(r=>{if(!DB.faaliyet_kisileri.some(z=>z.faaliyet_id===r.faaliyet_id&&z.kisi_id===r.kisi_id)){const z=Object.assign({id:'fk'+DB.faaliyet_kisileri.length},r);DB.faaliyet_kisileri.push(z);N.push(z)}});const p=Promise.resolve({data:null,error:null});p.select=()=>Promise.resolve({data:N,error:null});return p};
if(t==='faaliyetler'){const oi=b.insert;b.insert=r=>{IL.push(r);if(MD==='net')return NE();if(MD==='rls')return NE('42501');if(MD==='chk')return NE('23514');if(MD==='dup')return NE('23505','duplicate key value violates unique constraint "faaliyetler_pkey"');if(MD==='dup2')return NE('23505','duplicate key value violates unique constraint "baska_uq"');if(MD==='t503')return NE('503');if(MD==='jwt')return NE('PGRST301');return oi(r)}}return b};
[{id:'p5',kurum_id:'k3',ad:'Ayşe Tekin',rol:'hekim'},{id:'p6',kurum_id:'k3',ad:'Mehmet Oral',rol:'hekim'}].forEach(p=>{DB.kisiler.push(p);KI[p.id]=p});
const Q=()=>JSON.parse(localStorage.getItem('vbKuyruk')||'[]'),UU=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,YK=()=>document.getElementById('yKuy'),OL=v=>Object.defineProperty(navigator,'onLine',{value:v,configurable:true});
show('kayit');await w(60);
// 0) kyAg: yalnız ağ hatası
ok(kyAg({message:'TypeError: Failed to fetch'})&&kyAg({message:'Load failed'})&&!kyAg({code:'42501',message:'Failed to fetch'})&&!kyAg({code:'23514',message:'x'})&&!kyAg(null)&&!kyAg({message:'permission denied'}),'kyAg: yalniz kodsuz ag hatasi');
// 1) tek kart, ağ hatası → kuyruk (id, ek kişi), form temiz, mesaj
MD='net';const n0=DB.faaliyetler.length;kySifir();ty(yM,'Bilkent KVC Ayşe hoca ve Mehmet hocayla demo yaptım');await w(450);ok(KY.ki==='p5'&&J(KY.ek)===J(['p6']),'hazirlik: ana p5 ek p6: '+J([KY.ki,KY.ek]));yKay.click();await w(250);
let q=Q();ok(q.length===1&&q[0].t==='faaliyetler'&&UU.test(q[0].id)&&q[0].id===q[0].s.id&&J(q[0].e)===J(['p6'])&&q[0].s.kurum_id==='k3'&&q[0].u===me.textContent&&q[0].z>0,'tek: kuyruga yazildi: '+J(q));
ok(DB.faaliyetler.length===n0&&yM.value===''&&/Çevrimdışı: 1 kayıt sırada, bağlantı gelince gönderilecek/.test(yOkM.textContent)&&!yErr.textContent,'tek: form temiz, mesaj: '+yOkM.textContent+'|'+yErr.textContent);
ok(YK()&&!YK().hidden&&/1 kayıt sırada/.test(YK().textContent),'durum satiri gorunur');
// 2) çevrimdışıyken gönderim denenmez; online'da gönderilir, ek kişi yazılır, kuyruk boşalır
const nl=IL.length;OL(false);MD='ok';await kyKuyG();ok(IL.length===nl&&Q().length===1,'offline: gonderim denenmedi');
OL(true);const id1=q[0].id;await kyKuyG();await w(200);const f1=DB.faaliyetler.find(f=>f.id===id1);
ok(f1&&f1.kisi_id==='p5'&&Q().length===0&&J(DB.faaliyet_kisileri.filter(r=>r.faaliyet_id===id1).map(r=>r.kisi_id))===J(['p6'])&&/1 çevrimdışı kayıt gönderildi/.test(YK().textContent),'online: gonderildi, ek kisi yazildi, kuyruk bos: '+J(f1)+YK().textContent);
// 3) ağ hatası sürerse kayıt kuyrukta kalır (kaybolmaz)
MD='net';kySifir();ty(yM,'Ege Klinik ziyaret yaptım');await w(450);yKay.click();await w(200);await kyKuyG();ok(Q().length===1&&!Q()[0].h,'ag hatasi surerse kuyrukta kalir, hata isareti yok');
// 4) 23505 → başarılı say, kuyruktan düşer (çift kayıt yok)
MD='dup';const nd=DB.faaliyetler.length;await kyKuyG();ok(Q().length===0&&DB.faaliyetler.length===nd,'23505: basarili sayildi, cift kayit yok');
// 5) RLS/check hatası kuyruğa ALINMAZ (form korunur, hata görünür)
MD='rls';kySifir();ty(yM,'Ege Klinik demo yaptım');await w(450);yKay.click();await w(200);ok(Q().length===0&&/Kaydedilemedi/.test(yErr.textContent)&&yM.value==='Ege Klinik demo yaptım','RLS hatasi: kuyruga girmez, form korunur: '+yErr.textContent);
// 6) kuyruktaki satır gönderimde check hatası → kalır, işaretli, "gönderilemedi" görünür, tekrar denenmez; silme düğmesi
MD='net';kySifir();ty(yM,'Ege Klinik eğitim verdim');await w(450);yKay.click();await w(200);MD='chk';await kyKuyG();q=Q();ok(q.length===1&&q[0].h&&/gönderilemedi/.test(YK().textContent)&&!!YK().querySelector('button'),'gonderim hatasi: kuyrukta kalir, isaretli: '+J(q.map(x=>x.h)));
const ni=IL.length;await kyKuyG();ok(IL.length===ni,'hatali oge tekrar denenmez');YK().querySelector('button').click();ok(Q().length===0,'gonderilemeyenleri sil');
// 7) toplu: ağ hatasında tüm satırlar kuyruğa (ayrı uuid), form temiz; sonra online gönderim
MD='net';kySifir();KY.mm=1;ty(yM,'Bilkent KVC demo yaptım\nEge Klinik ziyaret yaptım');await w(450);const nb=DB.faaliyetler.length;yKay.click();await w(300);q=Q();ok(q.length===2&&q[0].id!==q[1].id&&q.every(x=>UU.test(x.id)&&x.id===x.s.id&&!('_k' in x.s)&&!('_e' in x.s))&&DB.faaliyetler.length===nb&&yM.value===''&&/Çevrimdışı: 2 kayıt sırada/.test(yOkM.textContent),'toplu: 2 satir kuyrukta: '+J(q.map(x=>x.s.ham_metin))+yOkM.textContent);
MD='ok';await kyKuyG();await w(200);ok(Q().length===0&&DB.faaliyetler.length===nb+2&&q.every(x=>DB.faaliyetler.some(f=>f.id===x.id)),'toplu: online gonderim');
// 8) koşullu yazma (plan tamamla) çevrimdışıyken kuyruğa alınmaz → "Bağlantı gerekli"
const Pl={id:'q9',tur:'ziyaret',durum:'planlandi',kurum_id:'k3',kisi_id:null,urunler:[],planlanan_tarih:bugun()+'T09:00:00',sorumlu:yS.value||ben(),updated_at:'2026-11-28',notlar:null,ozet:'Bilkent plan q9'};DB.faaliyetler.push(Pl);F.q9=JSON.parse(JSON.stringify(Pl));
kySifir();ty(yM,'Bilkent KVC rutin kontrol yaptım');await w(450);yErC.checked=true;OL(false);const nq=IL.length;yKay.click();await w(200);OL(true);
ok(Pl.durum==='planlandi'&&Q().length===1&&Q()[0].t==='plan'&&IL.length===nq,'plan tamamla offline (tur 12): kuyruga alinir, sunucuya yazilmaz: '+yErr.textContent);localStorage.removeItem('vbKuyruk');
ok(/Bağlantı gerekli/.test(fsE({message:'TypeError: Failed to fetch'}))&&fsE({code:'23514'})==='Geçersiz alan değeri.','fsE: ag hatasi baglanti gerekli, diger hata eski');
Pl.durum='iptal';F.q9.durum='iptal';
// 9) çıkış uyarısı: kuyruk varsa onay; reddedilirse signOut çağrılmaz
MD='net';kySifir();ty(yM,'Ege Klinik demo yaptım');await w(450);yKay.click();await w(200);let cm='',so=0;const osg=sb.auth.signOut;sb.auth.signOut=()=>{so++};window.confirm=m=>{cm=m;return false};document.getElementById('out').click();await w(100);ok(Q().length===1&&so===0&&/1 kayıt henüz gönderilmedi/.test(cm),'cikis: uyari, reddedilince cikilmaz, kuyruk durur: '+cm);
sb.auth.signOut=osg;window.confirm=()=>true;localStorage.removeItem('vbKuyruk');
// 10) farklı kullanıcının kuyruğu gönderilmez
localStorage.setItem('vbKuyruk',J([{id:'11111111-1111-4111-8111-111111111111',t:'faaliyetler',s:{id:'11111111-1111-4111-8111-111111111111',tur:'ziyaret',durum:'gerceklesti',ham_metin:'baska'},e:[],z:1,u:'baskakisi'}]));MD='ok';const nu=DB.faaliyetler.length;await kyKuyG();ok(DB.faaliyetler.length===nu&&Q().length===1,'baska kullanicinin kaydi gonderilmez');
localStorage.removeItem('vbKuyruk');
// 11) geçici hata (kodsuz/503/PGRST301) kalıcı işaretlenmez, kalır; 23505 pkey dışı kalıcı; kalıcı hata kodu işaretlenir
const mk=(id,m,z)=>({id,t:'faaliyetler',s:{id,tur:'ziyaret',durum:'gerceklesti',ham_metin:m,kurum_id:'k3'},e:[],z:z||Date.now(),u:me.textContent}),ID=n=>'2222222'+n+'-2222-4222-8222-222222222222';
for(const md of ['t503','jwt','net']){localStorage.setItem('vbKuyruk',J([mk(ID(1),'gecici '+md)]));MD=md;await kyKuyG();q=Q();ok(q.length===1&&!q[0].h,'gecici hata ('+md+'): kuyrukta kalir, kalici isaretlenmez')}
localStorage.setItem('vbKuyruk',J([mk(ID(1),'dup2 metin')]));MD='dup2';await kyKuyG();q=Q();ok(q.length===1&&!!q[0].h,'23505 pkey disi: kalici hata');
localStorage.setItem('vbKuyruk',J([mk(ID(1),'rls metin')]));MD='rls';await kyKuyG();q=Q();ok(q.length===1&&!!q[0].h,'42501: kalici hata');
// 12) gönderim öncesi oturum tazeleme: oturum yoksa gönderilmez
localStorage.setItem('vbKuyruk',J([mk(ID(2),'oturumsuz')]));MD='ok';const gs=sb.auth.getSession;let gc=0;sb.auth.getSession=()=>{gc++;return Promise.resolve({data:{session:null}})};const ng=IL.length;await kyKuyG();ok(gc===1&&IL.length===ng&&Q().length===1,'oturum yok: gonderilmez');sb.auth.getSession=gs;await kyKuyG();ok(Q().length===0,'oturum varken gonderilir');
// 13) ek kişi: önce kyFkY sonra kuyruktan silme; kyFkY hatasında öğe kuyrukta kalır, sonra (pkey 23505) tamamlanır
const ky0=kyFkY;let seen=-1;kyFkY=async(f,L)=>{seen=Q().length;return''};const it=mk(ID(3),'ekkisi');it.e=['p6'];localStorage.setItem('vbKuyruk',J([it]));MD='ok';await kyKuyG();ok(seen===1&&Q().length===0,'ek kisi: kyFkY calisirken oge hala kuyrukta, sonra silinir: '+seen);
let fc=0;kyFkY=async()=>{fc++;return fc<2?' Uyarı: ek kişiler yazılamadı.':''};const it2=mk(ID(4),'ekkisi2');it2.e=['p6'];localStorage.setItem('vbKuyruk',J([it2]));await kyKuyG();ok(Q().length===1&&fc===1,'ek kisi hata: oge kuyrukta kalir');MD='dup';await kyKuyG();ok(Q().length===0&&fc===2,'ek kisi yeniden denendi, tamamlandi');kyFkY=ky0;
// 14) KVKK: 7 günden eski kayıt girişte onayla silinir (iptalde kalır); başka kullanıcınınki sorulup silinir; süresi dolan gönderilmez
const old=Date.now()-8*864e5,ot=mk(ID(5),'eski kayit '+'x'.repeat(60),old),ob=mk(ID(6),'baska');ob.u='baskakisi';localStorage.setItem('vbKuyruk',J([ot]));MD='ok';const ng2=IL.length;await kyKuyG();ok(IL.length===ng2&&Q().length===1,'suresi dolan gonderilmez');localStorage.setItem('vbKuyruk',J([ot,ob,mk(ID(7),'taze')]));
let cq=[];window.confirm=m=>{cq.push(m);return false};kyQU=null;kyQT();ok(cq.length===2&&/1 eski kayıt.*silinecek/.test(cq[0])&&Q().length===3,'iptal: eskiler ve baskasinin kaydi saklanir: '+cq.length);
cq=[];window.confirm=m=>{cq.push(m);return true};kyQU=null;kyQT();q=Q();ok(cq.length===2&&q.length===1&&q[0].id===ID(7),'onay: eski ve baska kullanici kaydi silindi: '+J(q.map(x=>x.id)));kyQT();ok(cq.length===2,'ayni oturumda tekrar sorulmaz');
// 15) kalıcı özet: her öğenin ilk 40 karakteri, tek kuyruk elemanı
localStorage.setItem('vbKuyruk',J([mk(ID(8),'a'.repeat(60)),mk(ID(9),'ikinci kayit')]));kyQD();const li=[...YK().querySelectorAll('li')].map(x=>x.firstChild.textContent);ok(document.querySelectorAll('#yKuy').length===1&&li.length===2&&li[0].endsWith('a'.repeat(40))&&!li[0].endsWith('a'.repeat(41))&&li[1].endsWith('ikinci kayit')&&/\d\d:\d\d/.test(li[1]),'kalici ozet: ilk 40 karakter liste: '+J(li));
// 16) aynı id iki kez kuyruğa alınmaz; toplu yolda kuyruğa alınca buton metni sıfırlanır
const d0=Q().length;kyQE([[{id:ID(8),ham_metin:'x'},[]]]);ok(Q().length===d0,'ayni id cift girmez');
MD='net';localStorage.removeItem('vbKuyruk');kySifir();KY.mm=1;ty(yM,'Bilkent KVC demo yaptım\nEge Klinik ziyaret yaptım');await w(450);yKay.click();await w(300);ok(Q().length===2&&yKay.textContent!=='Ekleniyor…'&&!yKay.disabled,'toplu kuyruga alinca buton metni sifirlanir: '+yKay.textContent);
localStorage.removeItem('vbKuyruk')}
}catch(e){L.push('FAIL istisna '+e.message+' '+e.stack)}
L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
