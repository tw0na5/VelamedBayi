// B-106 Stok: LMA numara/lot/SKT, kişi (personel/depo) bazlı stok = hareket toplamı. Özet (numara×kişi), kalem listesi, hızlı hareket formu, geçmiş.
// SA: null yükleniyor, true hazır, false hata (tablo yoksa sekme gizli). SK: kalem önbelleği (id→satır). SD: kalem→{kişi:adet} (stok_durum görünümü). SHr: son hareketler.
// Transfer = aynı transfer_id'li iki satır (kaynak -n, hedef +n), tek insert çağrısıyla (atomik). Negatif stok engellenmez, uyarı gösterilir.
const SK={},SD={},SKI=['Yıldırım','Tuna','Hakan','Erkan','depo'],STR={giris:'Giriş',transfer:'Transfer',kullanim:'Kullanım',sayim:'Sayım',iade:'İade'},SKE=5,SKG=90;
let SA=null,skErr='',SHr=[],skRq=0,skRt=0,skKuId=null,skKd=false,skQt=0;
const skK=k=>k==='depo'?'Depo':k,skNm=k=>k.urun+(k.numara?' '+k.numara:''),skTo=k=>Object.values(SD[k.id]||{}).reduce((a,b)=>a+b,0),
skGun=s=>s?Math.round((new Date(s+'T00:00:00')-new Date(ymd(new Date())+'T00:00:00'))/864e5):null,
skKa=id=>{if(!id)return'';const k=typeof KU!=='undefined'&&KU[id];return k?k.ad+' ('+k.il+')':'kayıtlı olmayan kurum'},
skBul=(u,n,l)=>Object.values(SK).find(k=>k.urun===u&&(k.numara||'')===n&&k.lot.toLowerCase()===l.toLowerCase()),
skMsg=e=>e.code==='23514'?'Geçersiz değer (miktar/uzunluk sınırı).':e.code==='23505'?'Bu numara ve lot zaten kayıtlı.':e.message,
skSg=n=>(n>0?'+':'')+n,
skUy=k=>{if(!k.skt||skTo(k)<=0)return'';const g=skGun(k.skt);return g<0?`<span class="pill late">SKT geçti (${fmt(k.skt)})</span>`:g<=SKG?`<span class="pill late">SKT ${g} gün kaldı</span>`:''};
document.head.insertAdjacentHTML('beforeend','<style>#vStok{max-width:900px;margin:0 auto;display:flex;flex-direction:column;gap:10px}#vStok[hidden]{display:none}.skt{border-collapse:collapse;width:100%;font-size:.9rem}.skt th,.skt td{border:1px solid var(--line);padding:4px 8px;text-align:right}.skt th:first-child,.skt td:first-child{text-align:left}.skt .neg,.skr .neg{color:#c0392b;font-weight:700}.skt .z{opacity:.4}.skr{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;justify-content:space-between;padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:var(--bg);font-size:.9rem}.skf{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}.skf label{display:flex;flex-direction:column;gap:2px;font-size:.8rem}.skf [hidden]{display:none}</style>');
function skOzet(){const G={};Object.values(SK).forEach(k=>{const o=G[skNm(k)]=G[skNm(k)]||{t:{},k:[]};o.k.push(k);Object.entries(SD[k.id]||{}).forEach(([p,a])=>o.t[p]=(o.t[p]||0)+a)});
const ks=Object.keys(G).sort((a,b)=>a.localeCompare(b,'tr',{numeric:true}));if(!ks.length){skOz.innerHTML='<span class="stats">Henüz stok kaydı yok. Aşağıdaki formdan Giriş ekleyin.</span>';return}
const c=n=>n?`<td class="${n<0?'neg':''}">${n}</td>`:'<td class="z">·</td>';
skOz.innerHTML=`<table class="skt"><thead><tr><th>Ürün / numara</th>${SKI.map(p=>`<th>${esc(skK(p))}</th>`).join('')}<th>Toplam</th><th></th></tr></thead><tbody>`+ks.map(g=>{const o=G[g],tp=SKI.reduce((a,p)=>a+(o.t[p]||0),0),sk=o.k.some(k=>skUy(k));
return`<tr><td><b>${esc(g)}</b></td>${SKI.map(p=>c(o.t[p]||0)).join('')}<td><b>${tp}</b></td><td>${tp===0?'<span class="pill">Bitti</span>':tp>0&&tp<=SKE?`<span class="pill late">Kritik stok (≤${SKE})</span>`:''}${sk?'<span class="pill late">SKT uyarısı</span>':''}${Object.values(o.t).some(n=>n<0)?'<span class="pill late">Negatif stok</span>':''}</td></tr>`}).join('')+'</tbody></table>'}
function skList(){const q=norm(skQ.value.trim()),z=skZ.checked;let L=Object.values(SK).filter(k=>(z||skTo(k)!==0||Object.values(SD[k.id]||{}).some(n=>n))&&(!q||norm(skNm(k)+' '+k.lot).includes(q)));
L.sort((a,b)=>skNm(a).localeCompare(skNm(b),'tr',{numeric:true})||String(a.skt||'9').localeCompare(String(b.skt||'9'))||a.lot.localeCompare(b.lot,'tr',{numeric:true}));
skSt.textContent=L.length+' kalem';if(!L.length){skL.innerHTML='<span class="stats">'+(Object.keys(SK).length?'Filtreyle eşleşen ya da stoku olan kalem yok.':'Henüz kalem yok.')+'</span>';return}
let g='',o='';L.forEach(k=>{if(skNm(k)!==g){g=skNm(k);o+=`<h3>${esc(g)}</h3>`}const t=skTo(k),d=Object.entries(SD[k.id]||{}).filter(([,n])=>n).sort((a,b)=>SKI.indexOf(a[0])-SKI.indexOf(b[0]));
o+=`<div class="skr"><span><b>Lot ${esc(k.lot)}</b> · ${k.skt?'SKT '+esc(fmt(k.skt)):'<span class="stats">SKT yok</span>'}</span><span class="meta">${skUy(k)}${Object.values(SD[k.id]||{}).some(n=>n<0)?'<span class="pill late">Negatif stok</span>':''}</span><span class="stats">${d.map(([p,n])=>esc(skK(p))+' <span class="'+(n<0?'neg':'')+'">'+n+'</span>').join(' · ')||'stok yok'}</span><span class="${t<0?'neg':''}"><b>${t}</b> adet</span></div>`});skL.innerHTML=o}
function skHis(){if(!SHr.length){skH.innerHTML='<span class="stats">Hareket kaydı yok.</span>';return}const T={},L=[];
SHr.forEach(h=>{if(h.transfer_id){const o=T[h.transfer_id];if(o){o.p.push(h);return}const x={h,p:[h]};T[h.transfer_id]=x;L.push(x)}else L.push({h,p:[h]})});
skH.innerHTML=L.map(({h,p})=>{const k=SK[h.kalem_id],kn=k?skNm(k)+' · Lot '+k.lot:'silinmiş kalem',tr=p.length===2&&h.transfer_id,a=tr&&p.find(x=>x.miktar<0),b=tr&&p.find(x=>x.miktar>0),
tx=tr&&a&&b?`${esc(skK(a.kisi))} → ${esc(skK(b.kisi))}: ${b.miktar} adet`:`${esc(skK(h.kisi))}: ${skSg(h.miktar)} adet`+(h.tur==='sayim'?' (sayım farkı)':'');
return`<div class="fti"><div class="meta"><span>${h.created_at?new Date(h.created_at).toLocaleString('tr-TR'):''}</span><span class="pill">${esc(STR[h.tur]||h.tur)}</span></div><div class="ftx"><b>${esc(kn)}</b> · ${tx}${h.kurum_id?' · '+esc(skKa(h.kurum_id)):''}</div>${h.notu?`<div class="stats ftx">${esc(h.notu)}</div>`:''}</div>`}).join('')+(SHr.length>=200?'<span class="stats">Son 200 hareket gösteriliyor.</span>':'')}
function skRen(){if(vStok.hidden)return;skYok.hidden=SA!==false;
if(SA===false){skYok.innerHTML=`${esc(skErr)} <button class="b" type="button" id="skRe">Tekrar dene</button>`;skRe.onclick=()=>{SA=null;skRen();loadSk()};skOz.innerHTML=skL.innerHTML=skH.innerHTML='';skSt.textContent='';return}
if(SA===null){skOz.innerHTML='';skL.innerHTML='<span class="stats">Stok yükleniyor…</span>';skH.innerHTML='';skSt.textContent='';return}
skOzet();skList();skHis();skLot()}
// Form: tür'e göre alanlar; numara+lot eşleşirse mevcut stok ve SKT gösterilir
function skTg(){const t=skT.value;skHdW.hidden=t!=='transfer';skKuW.hidden=t!=='kullanim';skSW.hidden=t!=='giris';skMl.textContent=t==='sayim'?'Sayılan adet':'Miktar';skKl.textContent=t==='transfer'?'Nereden':'Kişi / yer';skInfo()}
function skLot(){const u=skU.value.trim()||'LMA',n=skN.value.trim();skLd.innerHTML=Object.values(SK).filter(k=>k.urun===u&&(k.numara||'')===n).map(k=>`<option value="${esc(k.lot)}"></option>`).join('')}
function skInfo(){const k=skBul(skU.value.trim()||"LMA",skN.value.trim(),skLt.value.trim());if(k&&k.skt){skS.value=k.skt;skS.disabled=true}else if(skS.disabled){skS.disabled=false;skS.value=""}
skMs.textContent=k?`Kayıtlı lot · ${skK(skKi.value)} üzerinde ${(SD[k.id]||{})[skKi.value]||0} adet, toplam ${skTo(k)}`:skLt.value.trim()?(skT.value==='giris'?'Yeni lot olarak eklenecek.':'Bu numara/lot kayıtlı değil; önce Giriş ile ekleyin.'):''}
skT.innerHTML=Object.entries(STR).map(([v,l])=>`<option value="${v}">${l}</option>`).join('');skKi.innerHTML=SKI.map(p=>`<option value="${p}">${skK(p)}</option>`).join('');skHd.innerHTML=skKi.innerHTML;skHd.value='Tuna';
skM.step='any';skT.onchange=skTg;skKi.onchange=skInfo;skU.oninput=skN.oninput=()=>{skLot();skInfo()};skLt.oninput=skInfo;
combo({inp:skKu,box:skKuL,clear:()=>{skKuId=null;skKd=true},pick:id=>{skKuId=id;skKd=true;skKu.value=KU[id].ad},
src:q=>{if(q.length<2)return{items:[],msg:'Aramak için en az 2 harf yazın.'};const L=Object.values(KU).filter(k=>norm(k.ad).includes(q)).sort(byAd);return{items:L.slice(0,10).map(k=>({id:k.id,t:k.ad,s:k.il})),msg:L.length?'':'Eşleşen kurum yok.'}}});
skKu.addEventListener('input',()=>{skKd=true});
skF.onsubmit=async e=>{e.preventDefault();skEr.textContent='';skOk.textContent='';const t=skT.value,u=skU.value.trim()||'LMA',no=skN.value.trim(),lot=skLt.value.trim(),ki=skKi.value,hd=skHd.value,m=+skM.value,nt=skNt.value.trim()||null;
if(SA!==true){skEr.textContent='Stok verisi hazır değil.';return}if(skM.value!==''&&Number.isFinite(m)&&!Number.isInteger(m)){skEr.textContent='Miktar tam sayı olmalı (ondalık girilemez).';return}if(!lot){skEr.textContent='Lot zorunlu.';return}
if(!(skM.value!==''&&Number.isFinite(m))||(t==='sayim'?m<0:m<1)||m>1e6){skEr.textContent=t==='sayim'?'Sayılan adet 0 ile 1.000.000 arasında olmalı.':'Miktar 1 ile 1.000.000 arasında olmalı.';return}
if(t==='transfer'&&hd===ki){skEr.textContent='Kaynak ve hedef aynı olamaz.';return}
if(t==='kullanim'&&skKd&&skKu.value.trim()&&!skKuId){skEr.textContent='Kurumu listeden seçin ya da alanı boşaltın.';return}
if(t==="sayim"||t==="kullanim"||t==="transfer"){skBt.disabled=true;await loadSk();skBt.disabled=false;if(SA!==true){skEr.textContent='Stok yenilenemedi; güncel olmayan stokla işlem yapılmadı. Tekrar deneyin.';return}}
let k=skBul(u,no,lot);if(!k&&t!=="giris"){skEr.textContent='Bu numara/lot kayıtlı değil; önce Giriş ile ekleyin.';return}
const cur=k?(SD[k.id]||{})[ki]||0:0;let R;
if(t==='giris'||t==='iade')R=[{kisi:ki,miktar:m}];else if(t==='kullanim')R=[{kisi:ki,miktar:-m}];
else if(t==='transfer'){const id=crypto.randomUUID();R=[{kisi:ki,miktar:-m,transfer_id:id},{kisi:hd,miktar:m,transfer_id:id}]}
else{if(m===cur){skEr.textContent=`Sayım mevcut stokla aynı (${cur}); hareket yazılmadı.`;return}R=[{kisi:ki,miktar:m-cur}]}
if((t==='kullanim'||t==='transfer')&&cur-m<0&&!confirm(`${skK(ki)} üzerinde ${cur} adet var; ${m} adet düşülürse stok ${cur-m} olur (negatif). Yine de kaydedilsin mi?`))return;
if(t==='giris'&&skGun((k&&k.skt)||skS.value)<0&&!confirm('SKT geçmiş, yine de kaydedilsin mi?'))return;
skBt.disabled=true;
if(!k){const r=await sb.from('stok_kalemleri').insert({urun:u,numara:no||null,lot,skt:skS.value||null}).select().single();if(r.error){skBt.disabled=false;skEr.textContent='Kalem eklenemedi: '+skMsg(r.error);if(r.error.code==='23505')loadSk();return}SK[r.data.id]=r.data;k=r.data}
else if(t==="giris"&&skS.value&&!k.skt){const r=await sb.from('stok_kalemleri').update({skt:skS.value}).eq('id',k.id).select().single();if(r.error){skBt.disabled=false;skEr.textContent='SKT güncellenemedi: '+skMsg(r.error);return}SK[k.id]=r.data}
const kid=skKuId&&t==='kullanim'?skKuId:null,{error}=await sb.from('stok_hareketleri').insert(R.map(x=>({...x,kalem_id:k.id,tur:t,kurum_id:kid,notu:nt})));skBt.disabled=false;
if(error){skEr.textContent='Hareket kaydedilemedi: '+skMsg(error)+(SK[k.id]?' (kalem eklendi; tekrar deneyebilirsiniz.)':'');loadSk();return}
skM.value='';skNt.value='';skKu.value='';skKuId=null;skKd=false;skOk.textContent=`Kaydedildi: ${STR[t]} · ${skNm(k)} · Lot ${k.lot} · ${t==='transfer'?skK(ki)+' → '+skK(hd):skK(ki)}.`;await loadSk();skInfo()};
skQ.oninput=()=>{clearTimeout(skQt);skQt=setTimeout(()=>{if(SA===true)skList()},150)};skZ.onchange=()=>{if(SA===true)skList()};
function skAc(){vStok.hidden=false;skTg();skRen()}
// Yükleme: 1000 satır sınırı nedeniyle sayfalı (range), en çok 20 sayfa; hareketler son 200
async function loadSk(){const q=++skRq,pg=async(t,...c)=>{const A=[];for(let i=0;i<20;i++){let r=sb.from(t).select('*');c.forEach(x=>r=r.order(x));const {data,error}=await r.range(i*1000,i*1000+999);if(error)return{error};A.push(...data);if(data.length<1000)break}return{A}};
const [a,b,c]=await Promise.all([pg('stok_kalemleri','id'),pg('stok_durum','kalem_id','kisi'),sb.from('stok_hareketleri').select('*').order('created_at',{ascending:false}).limit(200)]);if(q!==skRq)return;
const e=a.error||b.error||c.error;
if(e){SA=false;const yok=e.code==='PGRST205'||e.code==='42P01'||/schema cache|does not exist/i.test(e.message||'');skErr=yok?'Stok kayıtları bu veritabanında yok.':'Stok alınamadı: '+e.message;
tStok.hidden=yok;if(yok&&!vStok.hidden)show('pano');else if(!yok&&location.hash==='#stok'&&vStok.hidden)show('stok');else skRen();return}
Object.keys(SK).forEach(k=>delete SK[k]);Object.keys(SD).forEach(k=>delete SD[k]);a.A.forEach(k=>SK[k.id]=k);b.A.forEach(d=>(SD[d.kalem_id]=SD[d.kalem_id]||{})[d.kisi]=d.adet);SHr=c.data||[];
SA=true;tStok.hidden=false;if(!vStok.hidden)skRen();else if(location.hash==='#stok')show('stok')}
// Realtime: kalem/hareket değişince (başka ekran dahil) kısa gecikmeyle yeniden yükle
sb.channel('stok').on('postgres_changes',{event:'*',schema:'public',table:'stok_kalemleri'},()=>{if(SA===null)return;clearTimeout(skRt);skRt=setTimeout(loadSk,300)})
.on('postgres_changes',{event:'*',schema:'public',table:'stok_hareketleri'},()=>{if(SA===null)return;clearTimeout(skRt);skRt=setTimeout(loadSk,300)}).subscribe();
tStok.onclick=()=>show('stok');addEventListener('hashchange',()=>{if(location.hash==='#stok'&&vStok.hidden)show('stok')});
if(me.textContent)loadSk()
