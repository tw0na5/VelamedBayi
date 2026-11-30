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
// Tur 5: birim (migration 019; eski şemada sütun yok → "adet"). skBv: sütun var mı (kalem yoksa bilinmez → gönderilir, sütun hatasında birimsiz yeniden denenir). skLs: son kullanılan lot (localStorage vbSkL)
skBi=k=>k&&k.birim||'adet',SBR=['adet','kutu','paket','set','şişe'],skBv=()=>!Object.keys(SK).length||Object.values(SK).some(k=>'birim' in k),
skLs=()=>{try{const o=JSON.parse(localStorage.getItem('vbSkL')||'null');return o&&typeof o.l==='string'?o:null}catch(_){return null}},skLw=k=>{try{localStorage.setItem('vbSkL',JSON.stringify({u:k.urun,n:k.numara||'',l:k.lot}))}catch(_){}},
skUy=k=>{if(!k.skt||skTo(k)<=0)return'';const g=skGun(k.skt);return g<0?`<span class="pill late">SKT geçti (${fmt(k.skt)})</span>`:g<=SKG?`<span class="pill late">SKT ${g} gün kaldı</span>`:''};
document.head.insertAdjacentHTML('beforeend','<style>#vStok{max-width:900px;margin:0 auto;display:flex;flex-direction:column;gap:10px}#vStok[hidden]{display:none}.skt{border-collapse:collapse;width:100%;font-size:.9rem}.skt th,.skt td{border:1px solid var(--line);padding:4px 8px;text-align:right}.skt th:first-child,.skt td:first-child{text-align:left}.skt .neg,.skr .neg{color:#c0392b;font-weight:700}.skt .z{opacity:.4}.skr{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;justify-content:space-between;padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:var(--bg);font-size:.9rem}.skf{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}.skf label{display:flex;flex-direction:column;gap:2px;font-size:.8rem}.skf [hidden]{display:none}</style>');
function skOzet(){const G={};Object.values(SK).forEach(k=>{const o=G[skNm(k)]=G[skNm(k)]||{t:{},k:[]};o.k.push(k);Object.entries(SD[k.id]||{}).forEach(([p,a])=>o.t[p]=(o.t[p]||0)+a)});
const ks=Object.keys(G).sort((a,b)=>a.localeCompare(b,'tr',{numeric:true}));if(!ks.length){skOz.innerHTML='<div class="durum bos">Henüz stok kaydı yok. Aşağıdaki formdan Giriş ekleyin.</div>';return}
const c=n=>n?`<td class="${n<0?'neg':''}">${n}</td>`:'<td class="z">·</td>';
skOz.innerHTML=`<table class="skt"><thead><tr><th>Ürün / numara</th>${SKI.map(p=>`<th>${esc(skK(p))}</th>`).join('')}<th>Toplam</th><th></th></tr></thead><tbody>`+ks.map(g=>{const o=G[g],tp=SKI.reduce((a,p)=>a+(o.t[p]||0),0),sk=o.k.some(k=>skUy(k)),bs=[...new Set(o.k.map(skBi))];
return`<tr><td><b>${esc(g)}</b></td>${SKI.map(p=>c(o.t[p]||0)).join('')}<td><b>${tp}</b> <span class="stats skOb">${esc(bs.length>1?'karışık birim: '+bs.join('/'):bs[0])}</span></td><td>${tp===0?'<span class="pill">Bitti</span>':tp>0&&tp<=SKE?`<span class="pill late">Kritik stok (≤${SKE})</span>`:''}${sk?'<span class="pill late">SKT uyarısı</span>':''}${Object.values(o.t).some(n=>n<0)?'<span class="pill late">Negatif stok</span>':''}</td></tr>`}).join('')+'</tbody></table>'}
function skList(){const q=norm(skQ.value.trim()),z=skZ.checked;let L=Object.values(SK).filter(k=>(z||skTo(k)!==0||Object.values(SD[k.id]||{}).some(n=>n))&&(!q||norm(skNm(k)+' '+k.lot).includes(q)));
L.sort((a,b)=>skNm(a).localeCompare(skNm(b),'tr',{numeric:true})||String(a.skt||'9').localeCompare(String(b.skt||'9'))||a.lot.localeCompare(b.lot,'tr',{numeric:true}));
skSt.textContent=L.length+' kalem';if(!L.length){skL.innerHTML='<div class="durum bos">'+(Object.keys(SK).length?'Filtreyle eşleşen ya da stoku olan kalem yok.':'Henüz kalem yok.')+'</div>';return}
let g='',o='';L.forEach(k=>{if(skNm(k)!==g){g=skNm(k);o+=`<h3>${esc(g)}</h3>`}const t=skTo(k),d=Object.entries(SD[k.id]||{}).filter(([,n])=>n).sort((a,b)=>SKI.indexOf(a[0])-SKI.indexOf(b[0]));
o+=`<div class="skr"><span><b>Lot ${esc(k.lot)}</b> · ${k.skt?'SKT '+esc(fmt(k.skt)):'<span class="stats">SKT yok</span>'}</span><span class="meta">${skUy(k)}${Object.values(SD[k.id]||{}).some(n=>n<0)?'<span class="pill late">Negatif stok</span>':''}</span><span class="stats">${d.map(([p,n])=>esc(skK(p))+' <span class="'+(n<0?'neg':'')+'">'+n+'</span>').join(' · ')||'stok yok'}</span><span class="${t<0?'neg':''}"><b>${t}</b> ${esc(skBi(k))}</span></div>`});skL.innerHTML=o}
function skHis(){if(!SHr.length){skH.innerHTML='<div class="durum bos">Hareket kaydı yok.</div>';return}const T={},L=[];
SHr.forEach(h=>{if(h.transfer_id){const o=T[h.transfer_id];if(o){o.p.push(h);return}const x={h,p:[h]};T[h.transfer_id]=x;L.push(x)}else L.push({h,p:[h]})});
skH.innerHTML=L.map(({h,p})=>{const k=SK[h.kalem_id],kn=k?skNm(k)+' · Lot '+k.lot:'silinmiş kalem',tr=p.length===2&&h.transfer_id,a=tr&&p.find(x=>x.miktar<0),b=tr&&p.find(x=>x.miktar>0),
tx=tr&&a&&b?`${esc(skK(a.kisi))} → ${esc(skK(b.kisi))}: ${b.miktar} ${esc(skBi(k))}`:`${esc(skK(h.kisi))}: ${skSg(h.miktar)} ${esc(skBi(k))}`+(h.tur==='sayim'?' (sayım farkı)':'');
return`<div class="fti"><div class="meta"><span>${h.created_at?new Date(h.created_at).toLocaleString('tr-TR'):''}</span><span class="pill">${esc(STR[h.tur]||h.tur)}</span></div><div class="ftx"><b>${esc(kn)}</b> · ${tx}${h.kurum_id?' · '+esc(skKa(h.kurum_id)):''}</div>${h.notu?`<div class="stats ftx">${esc(h.notu)}</div>`:''}</div>`}).join('')+(SHr.length>=200?'<span class="stats">Son 200 hareket gösteriliyor.</span>':'')}
function skRen(){if(vStok.hidden)return;skYok.hidden=SA!==false;
if(SA===false){RE.sk=()=>{SA=null;skRen();loadSk()};skYok.innerHTML=dur('hata',skErr,'sk');skOz.innerHTML=skL.innerHTML=skH.innerHTML='';skSt.textContent='';return}
if(SA===null){skOz.innerHTML='';skL.innerHTML=dur('yuk','Stok yükleniyor…');skH.innerHTML='';skSt.textContent='';return}
skOzet();skList();skHis();skLot();if(!skV0){skV0=1;skVar();skInfo()}}
// Form: tür'e göre alanlar; numara+lot eşleşirse mevcut stok ve SKT gösterilir
// Tur 6: transferde (kişi elle seçilmediyse) Nereden = depo, Nereye = giriş yapan (Nereye elle seçilmediyse); diğer türlerde kişi = ben
function skTg(){const t=skT.value,b=ben();if(!skKiM){if(t==='transfer'){skKi.value='depo';if(!skHdM&&SKI.includes(b))skHd.value=b}else if(SKI.includes(b))skKi.value=b}skHdW.hidden=t!=='transfer';skKuW.hidden=t!=='kullanim';skSW.hidden=t!=='giris';skBrW.hidden=t!=='giris'||!skBv();skMl.textContent=t==='sayim'?'Sayılan adet':'Miktar';skKl.textContent=t==='transfer'?'Nereden':'Kişi / yer';skLt.placeholder=t==='giris'?SLB:'Lot (zorunlu)';skInfo()}
// Tur 6: ürün alanına kayıtlı ürün adları (datalist skUd); yazım farkı ("nirs sensoru") kayıtlı adla birleşir (skUa)
function skLot(){const u=skUa(),n=skN.value.trim();skLd.innerHTML=Object.values(SK).filter(k=>k.urun===u&&(k.numara||'')===n).map(k=>`<option value="${esc(k.lot)}"></option>`).join('');skUd.innerHTML=[...new Set(Object.values(SK).map(k=>k.urun))].sort((a,b)=>a.localeCompare(b,'tr')).map(u=>`<option value="${esc(u)}"></option>`).join('')}
// Tur 6: lot boşsa yalnız Giriş'te "bilinmiyor" lotu (kullanım/transfer/sayımda lot zorunlu; şema lot NOT NULL, boş olmayan metin ister); aynı ürün/numaranın lotsuz girişleri tek kalemde toplanır
const SLB='bilinmiyor',skLv=()=>skLt.value.trim()||(skT.value==='giris'?SLB:''),skUa=()=>{const u=skU.value.trim()||'LMA',k=Object.values(SK).find(k=>k.urun===u)||Object.values(SK).find(k=>norm(String(k.urun||''))===norm(u));return k?k.urun:u};
function skInfo(){const k=skBul(skUa(),skN.value.trim(),skLv());if(k){skBr.value=skBi(k);skBr.disabled=true}else if(skBr.disabled){skBr.disabled=false;skBr.value='adet'}if(k&&k.skt){skS.value=k.skt;skS.disabled=true}else if(skS.disabled){skS.disabled=false;skS.value=""}
skMs.textContent=!skLv()?'Lot girin (kullanım, transfer ve sayımda zorunlu).':k?`Kayıtlı lot${skLt.value.trim()?'':' ('+SLB+')'} · ${skK(skKi.value)} üzerinde ${(SD[k.id]||{})[skKi.value]||0} ${skBi(k)}, toplam ${skTo(k)}`:skT.value==='giris'?(skLt.value.trim()?'Yeni lot olarak eklenecek.':`Lot boş: "${SLB}" lotu olarak eklenecek.`):'Bu numara/lot kayıtlı değil; önce Giriş ile ekleyin.'}
skT.innerHTML=Object.entries(STR).map(([v,l])=>`<option value="${v}">${l}</option>`).join('');skKi.innerHTML=SKI.map(p=>`<option value="${p}">${skK(p)}</option>`).join('');skHd.innerHTML=skKi.innerHTML;skHd.value='Tuna';
skSW.insertAdjacentHTML('afterend','<label id="skBrW">Birim<select id="skBr">'+SBR.map(b=>`<option>${b}</option>`).join('')+'</select></label>');
skU.insertAdjacentHTML('afterend','<datalist id="skUd"></datalist>');skU.setAttribute('list','skUd');skLt.required=false;skLt.placeholder=SLB;
// Tur 5: kişi varsayılanı giriş yapan (elle değiştirilene kadar); son kullanılan lot boş formda doldurulur
let skKiM=0,skHdM=0,skV0=0;function skVar(){const b=ben();if(!skKiM&&SKI.includes(b)&&skT.value!=='transfer'){skKi.value=b;if(skHd.value===b)skHd.value='depo'}const o=skLs();if(o&&!skLt.value.trim()&&skBul(o.u,o.n,o.l)){skU.value=o.u;skN.value=o.n;skLt.value=o.l;skLot()}}
skM.step='any';skT.onchange=skTg;skKi.onchange=()=>{skKiM=1;skInfo()};skHd.onchange=()=>{skHdM=1};skU.oninput=skN.oninput=()=>{skLot();skInfo()};skLt.oninput=skInfo;
combo({inp:skKu,box:skKuL,clear:()=>{skKuId=null;skKd=true},pick:id=>{skKuId=id;skKd=true;skKu.value=KU[id].ad},
src:q=>{if(q.length<2)return{items:[],msg:'Aramak için en az 2 harf yazın.'};const L=Object.values(KU).filter(k=>norm(k.ad).includes(q)).sort(byAd);return{items:L.slice(0,10).map(k=>({id:k.id,t:k.ad,s:k.il})),msg:L.length?'':'Eşleşen kurum yok.'}}});
skKu.addEventListener('input',()=>{skKd=true});
skF.onsubmit=async e=>{e.preventDefault();skEr.textContent='';const t=skT.value,u=skUa(),no=skN.value.trim(),lot=skLv(),ki=skKi.value,hd=skHd.value,m=+skM.value,nt=skNt.value.trim()||null;
if(SA!==true){skEr.textContent='Stok verisi hazır değil.';return}if(!lot){skEr.textContent='Lot zorunlu (kullanım, transfer ve sayımda).';skLt.focus();return}if(skM.value!==''&&Number.isFinite(m)&&!Number.isInteger(m)){skEr.textContent='Miktar tam sayı olmalı (ondalık girilemez).';return}
if(!(skM.value!==''&&Number.isFinite(m))||(t==='sayim'?m<0:m<1)||m>1e6){skEr.textContent=t==='sayim'?'Sayılan adet 0 ile 1.000.000 arasında olmalı.':'Miktar 1 ile 1.000.000 arasında olmalı.';return}
if(t==='transfer'&&hd===ki){skEr.textContent='Kaynak ve hedef aynı olamaz.';return}
if(t==='kullanim'&&skKd&&skKu.value.trim()&&!skKuId){skEr.textContent='Kurumu listeden seçin ya da alanı boşaltın.';return}
if(t==="sayim"||t==="kullanim"||t==="transfer"){skBt.disabled=true;await loadSk();skBt.disabled=false;if(SA!==true){skEr.textContent='Stok yenilenemedi; güncel olmayan stokla işlem yapılmadı. Tekrar deneyin.';return}}
let k=skBul(u,no,lot);if(!k&&t!=="giris"){skEr.textContent='Bu numara/lot kayıtlı değil; önce Giriş ile ekleyin.';return}
const cur=k?(SD[k.id]||{})[ki]||0:0;let R;
if(t==='giris'||t==='iade')R=[{kisi:ki,miktar:m}];else if(t==='kullanim')R=[{kisi:ki,miktar:-m}];
else if(t==='transfer'){const id=crypto.randomUUID();R=[{kisi:ki,miktar:-m,transfer_id:id},{kisi:hd,miktar:m,transfer_id:id}]}
else{if(m===cur){skEr.textContent=`Sayım mevcut stokla aynı (${cur}); hareket yazılmadı.`;return}R=[{kisi:ki,miktar:m-cur}]}
if((t==='kullanim'||t==='transfer')&&cur-m<0&&!confirm(`${skK(ki)} üzerinde ${cur} ${skBi(k)} var; ${m} ${skBi(k)} düşülürse stok ${cur-m} olur (negatif). Yine de kaydedilsin mi?`))return;
if(t==='giris'&&skGun((k&&k.skt)||skS.value)<0&&!confirm('SKT geçmiş, yine de kaydedilsin mi?'))return;
skBt.disabled=true;
if(!k){const o={urun:u,numara:no||null,lot,skt:skS.value||null};if(skBv()&&!skBrW.hidden)o.birim=skBr.value;let r=await sb.from('stok_kalemleri').insert(o).select().single();
if(r.error&&o.birim&&(r.error.code==='PGRST204'||r.error.code==='42703'||/birim/i.test(r.error.message||''))&&r.error.code!=='23514'){delete o.birim;r=await sb.from('stok_kalemleri').insert(o).select().single()}if(r.error){skBt.disabled=false;skEr.textContent='Kalem eklenemedi: '+skMsg(r.error);if(r.error.code==='23505')loadSk();return}SK[r.data.id]=r.data;k=r.data}
else if(t==="giris"&&skS.value&&!k.skt){const r=await sb.from('stok_kalemleri').update({skt:skS.value}).eq('id',k.id).select().single();if(r.error){skBt.disabled=false;skEr.textContent='SKT güncellenemedi: '+skMsg(r.error);return}SK[k.id]=r.data}
const kid=skKuId&&t==='kullanim'?skKuId:null,{error}=await sb.from('stok_hareketleri').insert(R.map(x=>({...x,kalem_id:k.id,tur:t,kurum_id:kid,notu:nt})));skBt.disabled=false;
if(error){skEr.textContent='Hareket kaydedilemedi: '+skMsg(error)+(SK[k.id]?' (kalem eklendi; tekrar deneyebilirsiniz.)':'');loadSk();return}
skLw(k);skM.value='';skNt.value='';skKu.value='';skKuId=null;skKd=false;tost(`Kaydedildi: ${STR[t]} · ${skNm(k)} · Lot ${k.lot} · ${t==='transfer'?skK(ki)+' → '+skK(hd):skK(ki)}.`);await loadSk();skInfo()};
// Tur 5: faaliyet kaydından stok kullanımı önerisi ("3 LMA kullanıldı"): onay kutusu işaretlenip "Stoktan düş"e basılmadan yazılmaz. sk={n,b}, f: kaydedilen faaliyet
// Tur 6: sk.u ürün (lma|sensor|solusyon|prob; kalem adı normalize içerir), sk.no metindeki numara: varsa o numaranın lotu seçilir (yoksa boş "lot seçin"), yoksa son lot/en çok stok
const SKP={lma:[/lma/,'LMA'],sensor:[/sensor|nirs/,'sensör'],solusyon:[/solusyon/,'solüsyon'],prob:[/prob/,'prob']};
function skOner(el,sk,f){if(SA!==true||!sk||!(sk.n>0)){el.hidden=true;return}const Pk=SKP[sk.u]||SKP.lma,ua=Pk[1],L=Object.values(SK).filter(k=>Pk[0].test(norm(String(k.urun||'')))),s=SKI.includes(f.sorumlu)?f.sorumlu:SKI.includes(ben())?ben():SKI[0];el.hidden=false;
if(!L.length){el.innerHTML=`<span class="stats">Metinde ${sk.n} ${esc(ua)} kullanımı var; kayıtlı ${esc(ua)} lotu yok. Stok ekranından Giriş ekleyin.</span>`;return}
const o=skLs(),srt=L.sort((a,b)=>((SD[b.id]||{})[s]||0)-((SD[a.id]||{})[s]||0)||skNm(a).localeCompare(skNm(b),'tr',{numeric:true})),Q=sk.no?srt.filter(k=>(k.numara||'')===sk.no):srt,d=o&&Q.find(k=>k.urun===o.u&&(k.numara||'')===o.n&&k.lot===o.l)||Q[0]||null;
el.innerHTML=`<label class="cdk"><input type="checkbox" class="yskC"> Stoktan düş:</label><input type="number" class="yskN" min="1" max="1000000" step="1" value="${sk.n}" aria-label="Miktar" style="width:5em"><span class="yskU"></span> ${esc(ua)}<select class="yskK" aria-label="Lot">${d?'':`<option value="">${sk.no?'Numara '+esc(sk.no)+' kayıtlı değil; lot seçin':'Lot seçin'}</option>`}${srt.map(k=>`<option value="${esc(k.id)}">${esc(skNm(k)+' · Lot '+k.lot)} (${esc(skK(s))}: ${(SD[k.id]||{})[s]||0} ${esc(skBi(k))})</option>`).join('')}</select><select class="yskP" aria-label="Kimden">${SKI.map(p=>`<option value="${p}">${esc(skK(p))}</option>`).join('')}</select><button class="b p yskB" type="button" disabled>Stoktan düş</button><span class="stats yskM" role="status"></span><div class="late yskW" role="alert" hidden></div>`;
const C=el.querySelector('.yskC'),K=el.querySelector('.yskK'),P=el.querySelector('.yskP'),B=el.querySelector('.yskB'),M=el.querySelector('.yskM'),N=el.querySelector('.yskN'),U=el.querySelector('.yskU'),W=el.querySelector('.yskW');K.value=d?d.id:'';P.value=s;C.onchange=()=>{B.disabled=!C.checked};
// Metindeki birim (kutu/paket) lot biriminden farklıysa uyarı: miktar düzenlenebilir, otomatik çevrilmez
const bu=()=>{const k=SK[K.value],lb=skBi(k),mb=sk.b&&sk.b!=='tane'?sk.b:'';U.textContent=' '+lb;W.hidden=!mb||mb===lb;W.textContent=W.hidden?'':`Metinde ${mb}, lot birimi ${lb} — miktarı kontrol edin.`};K.onchange=bu;bu();
B.onclick=async()=>{if(!C.checked)return;const n=Math.round(+N.value);if(!(n>=1&&n<=1e6)){M.textContent='Miktar 1 ile 1.000.000 arasında olmalı.';return}if(!K.value){M.textContent='Lot seçin.';return}B.disabled=true;M.textContent='';await loadSk();const k=SK[K.value],p=P.value;if(SA!==true||!k){M.textContent='Stok yenilenemedi ya da lot silinmiş; Stok ekranından işleyin.';B.disabled=false;return}
const cur=(SD[k.id]||{})[p]||0;if(cur-n<0&&!confirm(`${skK(p)} üzerinde ${cur} ${skBi(k)} var; ${n} düşülürse stok ${cur-n} olur (negatif). Yine de kaydedilsin mi?`)){B.disabled=false;return}
const {error}=await sb.from('stok_hareketleri').insert([{kisi:p,miktar:-n,kalem_id:k.id,tur:'kullanim',kurum_id:f.kurum_id||null,notu:('Faaliyet kaydından: '+(f.ozet||'')).slice(0,2000)}]);
if(error){M.textContent='Stoktan düşülemedi: '+skMsg(error);B.disabled=false;return}f._sk=(Array.isArray(f._sk)?f._sk:[]).concat({k:k.id,p,n,ku:f.kurum_id||null});skLw(k);C.disabled=K.disabled=P.disabled=N.disabled=true;M.textContent=`Stoktan düşüldü: ${skK(p)} −${n} ${skBi(k)} · ${skNm(k)} · Lot ${k.lot}.`;loadSk()}}
// Tur 8: geri alınan faaliyetin stok düşümünü ters hareketle geri ekler (tur 'iade', +n; aynı kalem/kişi/kurum). S: [{k,p,n,ku}]. Hata metni ya da null
const skIdT=S=>S.map(x=>{const k=SK[x.k];return`${skK(x.p)} +${x.n} ${k?skBi(k)+' · '+skNm(k)+' · Lot '+k.lot:'(kalem)'}`}).join('; ');
async function skIade(S){S=(S||[]).filter(x=>x&&x.k&&x.n>0&&SKI.includes(x.p));if(!S.length)return'İade edilecek hareket yok.';const {error}=await sb.from('stok_hareketleri').insert(S.map(x=>({kisi:x.p,miktar:x.n,kalem_id:x.k,tur:'iade',kurum_id:x.ku||null,notu:'Geri alınan faaliyet iadesi'})));if(error)return skMsg(error);loadSk();return null}
skQ.oninput=()=>{clearTimeout(skQt);skQt=setTimeout(()=>{if(SA===true)skList()},150)};skZ.onchange=()=>{if(SA===true)skList()};
function skAc(){vStok.hidden=false;skV0=0;skTg();skRen()}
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
