// Tur 6b: rapor kümeleri ayrık (H = Gerçekleşen + Planlanan (bekleyen) + Yapılmadı; iptal Yapılmadı içinde, ayrıca sayılmaz), pazartesi/salı önceki hafta varsayılanı, ürün bazlı satır (metin + stok kullanımı) ekranda/metinde/CSV'de.
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),J=JSON.stringify;
let blob=null;URL.createObjectURL=b=>{blob=b;return'blob:x'};HTMLAnchorElement.prototype.click=function(){};
try{await w(800);
if(MODE==='old'){show('rapor');await w(60);ok(typeof rpVeri==='function'&&FA===false,'eski sema: rapor hata durumunda, istisna yok')}
else{const W=rpPzt(new Date()),g=n=>ymd(rpEk(W,n)),bg=bugun(),gp=g(0)<bg;
// Varsayılan hafta: veri yokken (boş filtre) pazartesi/salı önceki hafta, diğer günler bu hafta; elle seçim korunur
const bo=[...rpSo.options].map(o=>o.value).find(v=>v&&!rpVeri(W,v).G.length);show('rapor');await w(60);
if(bo){rpSo.value=bo;RP.w=null;RP.vd=0;rpCiz();const d=new Date().getDay(),bk=d===1||d===2?ymd(rpEk(W,-7)):ymd(W);ok(ymd(RP.w)===bk,'varsayilan hafta (gun '+d+'): '+ymd(RP.w)+' beklenen '+bk);ok(d!==1&&d!==2||/geçen hafta/.test(rpBas.textContent),'baslikta gecen hafta');
rpB.click();rpCiz();ok(ymd(RP.w)===ymd(W)&&rpB.disabled,'bu hafta secimi korunur')}else ok(1,'bos sorumlu yok, varsayilan hafta testi atlandi');
const X={g1:{tur:'kullanim',durum:'gerceklesti',gerceklesen_tarih:g(0)+'T09:00:00',kurum_id:'k3',ozet:'Etlik 3 LMA kullanıldı',sorumlu:'Tuna'},
g2:{tur:'teslim',durum:'gerceklesti',gerceklesen_tarih:g(0)+'T10:00:00',kurum_id:'k3',ozet:'NIRS sensörü bırakıldı',sorumlu:'Tuna'},
g3:{tur:'demo',durum:'gerceklesti',gerceklesen_tarih:g(0)+'T11:00:00',kurum_id:'k1',ozet:'demo',urunler:['Casibrain BR-100'],sorumlu:'Tuna'},
p1:{tur:'egitim',durum:'planlandi',planlanan_tarih:g(6)+'T23:00:00',kurum_id:'k1',ozet:'Gelecek plan solüsyon',sorumlu:'Tuna'},
i1:{tur:'ziyaret',durum:'iptal',planlanan_tarih:g(0)+'T09:00:00',kurum_id:'k1',ozet:'İptal ziyaret',sorumlu:'Tuna',notlar:'[iptal: '+fmt(g(0))+', Hakan] gerek kalmadı'}};
if(gp)X.y1={tur:'demo',durum:'planlandi',planlanan_tarih:g(0)+'T08:00:00',kurum_id:'k4',ozet:'Geçmiş plan',sorumlu:'Tuna'};
Object.entries(X).forEach(([id,f])=>F[id]=Object.assign({id,urunler:[],created_at:g(-1)},f));
const V=rpVeri(W,'Tuna'),ids=a=>a.map(f=>f.id).sort(),xs=a=>ids(a).filter(i=>X[i]);
ok(V.G.length+V.P.length+V.YP.length===V.H.length,'toplam tutarli: '+[V.G.length,V.P.length,V.YP.length,V.H.length]);
ok(!V.P.some(f=>V.YP.includes(f))&&!V.P.some(f=>f.durum==='iptal'),'bekleyen ile yapilmadi cakismaz');
ok(J(xs(V.P))===J(['p1']),'bekleyen yalniz gunu gelmemis: '+J(xs(V.P)));
ok(J(xs(V.YP))===J(['i1'].concat(gp?['y1']:[]).sort())&&J(xs(V.YG))===J(gp?['y1']:[])&&V.YP.length===V.I.length+V.YG.length,'yapilmadi = iptal + gunu gecen: '+J(xs(V.YP)));
// Ürün: stok kullanımı (SHr/SK önbelleği) + metin eşleşmesi
SK.tk1={id:'tk1',urun:'LMA',lot:'L1'};SHr.push({id:'th1',kalem_id:'tk1',tur:'kullanim',miktar:-3,kisi:'Tuna',created_at:g(0)+'T09:05:00'},{id:'th2',kalem_id:'tk1',tur:'kullanim',miktar:-5,kisi:'Tuna',created_at:g(-3)+'T09:05:00'});
const U=rpVeri(W,'Tuna').UR,u=a=>U.find(x=>x.a===a)||{};
ok(u('LMA').n>=1&&u('LMA').s===3,'LMA: metin + bu haftanin stok kullanimi (gecen hafta haric) '+J(U));
ok(u('NIRS/sensör').n>=1&&u('Casibrain monitör').n>=1&&!U.some(x=>x.a==='Solüsyon'&&x.n),'NIRS, Casibrain; planlanan solusyon sayilmaz');
rpSo.value='Tuna';RP.w=W;RP.vd=1;rpCiz();
ok(/LMA/.test((document.getElementById('rpUs')||{}).textContent||'')&&/stoktan 3/.test(rpUs.textContent),'ekranda urun satiri: '+rpUs.textContent);
ok(/Hafta toplamı/.test(rpI.textContent)&&/iptal 1 \+ günü geçen/.test(rpI.querySelector('.rpe').textContent),'ekranda toplam ve yapilmadi aciklamasi');
const t=rpMetin(),l=t.split('\n');ok(/Yapılmadı \d+ \(iptal \d+ \+ günü geçen plan \d+\)/.test(l[1])&&!/· İptal \d/.test(l[1]),'metin ozet: '+l[1]);
ok(/^Hafta toplamı \d+ = gerçekleşen \+ bekleyen \+ yapılmadı/.test(l[2]),'metinde toplam aciklamasi');
ok(l.some(x=>/^Ürün: .*LMA \d+ \(stoktan 3\)/.test(x)&&/NIRS\/sensör/.test(x)),'metinde urun satiri');
rpX.click();const tx=blob?await blob.text():'';ok(/"Ürün: LMA"/.test(tx)&&/stoktan kullanım 3/.test(tx),'CSV urun satiri');
ok(!/eksik olabilir/.test(rpUs.textContent),'200den az hareket: eksik notu yok');const S0=SHr.slice(),W0=ymd(rpEk(rpPzt(new Date()),-7));SHr.length=0;for(let i=0;i<200;i++)SHr.push({id:'z'+i,tur:'giris',kalem_id:'x',miktar:1,created_at:new Date().toISOString()});ok(rpUe(W0)&&!rpUe('2999-01-01'),'rpUe: 200 hareket, en eski hafta basindan sonra → eksik');SHr.pop();ok(!rpUe(W0),'rpUe: 199 hareket tam');SHr.length=0;S0.forEach(h=>SHr.push(h));
Object.keys(X).forEach(i=>delete F[i]);delete SK.tk1;SHr.splice(SHr.findIndex(h=>h.id==='th1'),2);rpCiz()}
}catch(e){ok(0,'hata '+e.message+' '+e.stack)}
ok(!__err.length,'konsol hatasi yok: '+__err.join(' | '));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
