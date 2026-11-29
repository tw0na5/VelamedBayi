// B-212 UX (mock): tek bildirim (role=status, geri al, hata kalıcı), tek durum biçimi + Tekrar dene, ✓ her zaman görünür ve aria-label, boş sütun ipucu,
// yazıp ekle Enter/Shift+Enter + kayıttan sonra odak kutuda, ☰ menü odak/Esc/aria-expanded, rapor data-l dolu, eski şema.
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),J=x=>JSON.stringify(x);window.confirm=()=>true;
const ty=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},key=(el,k,o)=>{const e=new KeyboardEvent('keydown',Object.assign({key:k,bubbles:true,cancelable:true},o||{}));el.dispatchEvent(e);return e};
try{await w(700);
// ---- Bildirim ----
ok(tst.getAttribute('role')==='status'&&document.querySelectorAll('[role=status]').length===1,'tek role=status bildirim');ok(!document.getElementById('pnMs')&&!document.getElementById('cMs')&&!document.getElementById('oMs'),'dagınık mesaj alanlari kaldirildi');
let n=0;tost('Deneme',()=>{n++;tost('Geri alındı.')});ok(tst.classList.contains('on')&&!tsG.hidden&&tsM.textContent==='Deneme','bildirim + geri al gorunur');tsG.click();await w(20);ok(n===1&&tsG.hidden&&tsM.textContent==='Geri alındı.','geri al cagrildi, tek kez');
tost('Kaydedilemedi: ağ');ok(tst.classList.contains('hata')&&!tsX.hidden,'hata bildirimi kirmizi + kapat');await w(50);tsX.click();ok(!tst.classList.contains('on')&&tsM.textContent==='','kapat temizler');
const d=dur('hata','<b>x</b>','yokboyle');ok(!/<b>/.test(d)&&!/data-re/.test(d),'dur: kacis + kayitsiz yukleyicide dugme yok');ok(/durum bos/.test(dur('bos','a'))&&/durum yuk/.test(dur('yuk','a')),'dur: bos/yuk sinifi');
if(MODE==='old'){show('pano');await w(100);const p=pnC.querySelector('.durum.hata');ok(!!p&&!p.querySelector('[data-re]'),'eski sema: tablo yok -> hata, Tekrar dene yok: '+(p&&p.textContent));
show('rapor');await w(50);ok(tRapor.hidden||!rpYok.querySelector('[data-re]'),'eski sema: rapor tekrar dene yok')}
else{
// ---- Pano ----
F.u1={id:'u1',durum:'planlandi',tur:'ziyaret',ozet:'UX kart',sorumlu:'Tuna',kurum_id:'k1',created_at:'2026-11-20'};DB.faaliyetler.push(F.u1);show('pano');pnCiz();await w(100);const ck=pnC.querySelector('.pk .pkok');ok(!!ck&&ck.getAttribute('aria-label')==='Tamamlandı','pkok aria-label Tamamlandi');ok(ck&&+getComputedStyle(ck).opacity>0.3,'pkok fare olmadan da gorunur: '+(ck&&getComputedStyle(ck).opacity));
const bo=[...pnC.querySelectorAll('.durum.bos')].map(x=>x.textContent);ok(bo.some(t=>/Açık iş yok · yukarıdan yazıp ekleyin/.test(t)),'bos sutun ipucu: '+J(bo));
// Hata -> Tekrar dene -> yüklenir
const of=sb.from;sb.from=t=>t==='faaliyetler'?{select:()=>({order:()=>({order:()=>({range:()=>Promise.resolve({data:null,error:{message:'ağ hatası'}})})})})}:of(t);await loadF();await w(100);
const he=pnC.querySelector('.durum.hata');ok(!!he&&/ağ hatası/.test(he.textContent)&&!!he.querySelector('[data-re]'),'pano hata + Tekrar dene');sb.from=of;he.querySelector('[data-re]').click();await w(150);ok(FA===true&&!pnC.querySelector('.durum.hata')&&pnC.querySelectorAll('.pk').length>0,'Tekrar dene yukledi');
// Yazıp ekle: Shift+Enter yeni satıra izin verir, Enter önizler, kayıttan sonra odak kutuda
ty(yM,"Bilkent KVC'de Hija hocayla görüştüm");const e1=key(yM,'Enter',{shiftKey:true});ok(!e1.defaultPrevented&&yDet.hidden,'Shift+Enter engellenmez, onizleme acilmaz');
key(yM,'Enter');ok(!yDet.hidden,'Enter onizler');yM.focus();ok(!yForm.hidden&&document.activeElement===yM,'Tekrar dene sonrasi yazip ekle formu gorunur');key(yM,'Enter');await w(120);ok(yDet.hidden&&document.activeElement===yM&&!!KY.son,'kayit sonrasi odak kutuda '+J([yDet.hidden,document.activeElement.tagName,document.activeElement.className,document.activeElement.textContent.slice(0,30),KY.son]));
// Menü
mnB.click();await w(10);ok(!mnL.hidden&&mnB.getAttribute('aria-expanded')==='true'&&document.activeElement===mnL.querySelector('button:not([hidden])'),'menu: acilinca ilk oge odakta');
key(document.activeElement,'Escape');await w(10);ok(mnL.hidden&&mnB.getAttribute('aria-expanded')==='false'&&document.activeElement===mnB,'menu: Esc kapatir, odak dugmede');
// Rapor data-l
show('rapor');await w(100);const td=[...rpI.querySelectorAll('.rpt td')];ok(td.length>0&&td.every(x=>(x.dataset.l||'').trim()),'rapor: tum hucrelerde data-l ('+td.length+')');
// Silme bildirimi tek yerden + geri al
show('pano');await w(50);const id=Object.keys(F).find(k=>F[k].durum==='planlandi');pnAc(id);await w(30);pdSil.click();await w(20);if(pnDlg.open){await w(750);pdSil.click();await w(80)}ok(!F[id]&&/silindi/.test(tsM.textContent)&&!tsG.hidden,'silme bildirimi toastta + geri al '+J([id,!!F[id],tsM.textContent,pnDlg.open,pdEr.textContent]));tsG.click();await w(80);ok(!!F[id],'geri al: kart geri geldi')}
}catch(e){ok(0,'hata '+e.message+' '+e.stack)}
ok(!__err.length,'konsol hatasi yok: '+__err.join(' | '));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
