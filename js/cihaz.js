// B-105 Cihazlar: set = kök parça (monitör/büyük cihaz) + ust_id ile bağlı parçalar. Özet, filtre, seri no arama, düzenleme, hareket geçmişi.
// CA: null yükleniyor, true hazır, false hata (tablo yoksa sekme gizli). CH: cihaz önbelleği (id→satır).
const CH={},CDR={ofiste:'Ofiste',demoda:'Demoda',sahada_kullanimda:'Sahada',satildi:'Satıldı',serviste:'Serviste',bilinmiyor:'Bilinmiyor'},
CPT={monitor:'Monitör',modul:'Modül',kanal_kablosu:'Kanal kablosu',guc_kablosu:'Güç kablosu',modul_kablosu:'Modül kablosu',parmak_probu:'Parmak probu',buyuk_cihaz:'Ana cihaz',kucuk_cihaz:'Küçük cihaz',kamera_kolu:'Kamera kolu',diger:'Diğer'},
CPO=Object.keys(CPT),CF={u:'',d:'',q:'',dg:false,dw:false,s:''},cAc=new Set(),cKp=new Set();
let CA=null,caErr='',cS=null,cEd=null,cKu=null,cKd=false,cHq=0,cRt=0,cQt=0,cAr=true;// cAr: arsiv_tarihi sütunu var (migration 013); yoksa eski davranış (gerçek silme)
const sNo=s=>norm(String(s||'')).replace(/[^a-z0-9]/g,''),cE=s=>esc(String(s??'')),cInv=()=>{cS=null},
cPo=(a,b)=>CPO.indexOf(a.parca_tipi)-CPO.indexOf(b.parca_tipi)||String(a.seri_no||'').localeCompare(String(b.seri_no||''),'tr',{numeric:true}),
cKok=c=>{let x=c,i=0;while(x.ust_id&&CH[x.ust_id]&&i++<10)x=CH[x.ust_id];return x},
cKuA=id=>{const k=id&&KU[id];return k?k.ad+' ('+k.il+')':''},cKiA=h=>{const p=h&&h.kisi_id&&KI[h.kisi_id];return p?p.ad:''},
cDw=h=>!!h.demo_bitis&&!['ofiste','satildi'].includes(h.durum)&&h.demo_bitis<=ymd(czD7()),czD7=()=>{const d=new Date();d.setDate(d.getDate()+7);return d},
cBas=s=>(CPT[s.h.parca_tipi]||s.h.parca_tipi)+' '+(s.h.seri_no||'(seri no yok)')+(s.h.lot?' · Lot '+s.h.lot:''),
cMsg=e=>e.code==='23514'?'Geçersiz değer (demo bitişi başlangıçtan önce olamaz).':e.code==='P0001'?'Seçili kişi bu kuruma ait değil; kişiyi değiştirin ya da kaldırın.':e.message;
// Setler (önbellekli; CH değişince cInv)
function cSets(){if(cS)return cS;const M={};Object.values(CH).forEach(c=>{const k=cKok(c);(M[k.id]=M[k.id]||[]).push(c)});
cS=Object.keys(M).map(id=>{const h=CH[id],p=[h,...M[id].filter(c=>c!==h).sort(cPo)];return{h,p,set:['monitor','buyuk_cihaz'].includes(h.parca_tipi)||p.length>1,dg:!!h.dogrulama_gerekli}})
.sort((a,b)=>a.h.urun.localeCompare(b.h.urun,'tr')||(b.set-a.set)||String(a.h.set_no||'').localeCompare(String(b.h.set_no||''),'tr',{numeric:true})||String(a.h.seri_no||'').localeCompare(String(b.h.seri_no||''),'tr',{numeric:true}));
cS.by={};cS.forEach(s=>cS.by[s.h.id]=s);return cS}
// Filtre/özet/rozet yalnız ana kayıt (monitör/ana cihaz); bağlı parçalar arayüzde gösterilmez. Seri no/lot ≥2 karakter, normalize, kısmi
function cFil(){const q=CF.q.trim(),qn=q?norm(q):'',qs=sNo(q),H=new Set();
const L=cSets().filter(s=>{const h=s.h;const so=CF.s==='*'?ben():CF.s;if(CF.u&&h.urun!==CF.u||CF.d&&h.durum!==CF.d||CF.dg&&!s.dg||CF.dw&&!cDw(h)||CF.s&&h.sorumlu!==so)return false;if(!q)return true;
if(qs.length>=2&&(sNo(h.seri_no).includes(qs)||sNo(h.lot).includes(qs))){H.add(h.id);return true}
return norm([cKuA(h.kurum_id),cKiA(h),h.sorumlu,h.konum_notu,h.set_no&&'set '+h.set_no,h.urun].filter(Boolean).join(' ')).includes(qn)});return{L,H}}
function cOzet(){const S=cSets(),U={},D={},su=S.filter(s=>!CF.u||s.h.urun===CF.u);S.forEach(s=>{const u=U[s.h.urun]=U[s.h.urun]||[0,0];u[s.set?0:1]++});su.forEach(s=>D[s.h.durum]=(D[s.h.durum]||0)+1);
const dg=S.filter(s=>s.dg).length,dw=S.filter(s=>cDw(s.h)).length,
bx=(a,p,n,t)=>`<button type="button" class="cbx${a.includes('data-dw')&&n?' late':''}" ${a} aria-pressed="${p}"><b>${n}</b><small>${cE(t)}</small></button>`;
cOz.innerHTML=Object.keys(U).sort((a,b)=>a.localeCompare(b,'tr')).map(u=>bx(`data-u="${cE(u)}"`,CF.u===u,U[u][0],u+(U[u][1]?` (+${U[u][1]} tekil parça)`:''))).join('')
+Object.keys(CDR).filter(d=>D[d]).map(d=>bx(`data-d="${d}"`,CF.d===d,D[d],CDR[d])).join('')+bx('data-dg="1"',CF.dg,dg,'Doğrulama bekleyen')+(dw||CF.dw?bx('data-dw="1"',CF.dw,dw,'Demo bitişi yakın/geçmiş'):'')}
function cRen(){if(vCihaz.hidden)return;cYok.hidden=CA!==false;cAdB.hidden=CA!==true;if(CA===false){RE.ch=()=>{CA=null;cRen();loadCh()};cYok.innerHTML=dur('hata',caErr,'ch');cOz.innerHTML=cL.innerHTML='';cSt.textContent='';return}
if(CA===null){cOz.innerHTML='';cL.innerHTML=dur('yuk','Cihazlar yükleniyor…');cSt.textContent='';return}
const us=[...new Set(Object.values(CH).map(c=>c.urun))].sort((a,b)=>a.localeCompare(b,'tr'));if(CF.u&&!us.includes(CF.u))CF.u='';
cU.innerHTML='<option value="">Tüm ürünler</option>'+us.map(u=>`<option value="${cE(u)}">${cE(u)}</option>`).join('');cU.value=CF.u;
cD.innerHTML='<option value="">Tüm durumlar</option>'+Object.entries(CDR).map(([v,l])=>`<option value="${v}">${l}</option>`).join('');cD.value=CF.d;cSo.value=CF.s;cSo.options[1].disabled=!ben();cDg.checked=CF.dg;cOzet();
const {L,H}=cFil();cSt.textContent=L.length+' kayıt'+(CF.dw?' · demo uyarısı filtresi':'');
if(!Object.keys(CH).length){cL.innerHTML='<div class="durum bos">Henüz cihaz kaydı yok.</div>';return}if(!L.length){cL.innerHTML='<div class="durum bos">Filtreyle eşleşen cihaz yok.</div>';return}
let g='',o='';L.forEach(s=>{const h=s.h,ac=cAc.has(h.id)||!cKp.has(h.id)&&H.has(h.id),ku=cKuA(h.kurum_id);
if(h.urun!==g){g=h.urun;o+=`<h3>${cE(g)} <small class="stats">${L.filter(x=>x.h.urun===g).length}</small></h3>`}
o+=`<div class="cr" data-id="${cE(h.id)}"><button type="button" class="crh" data-o="${cE(h.id)}" aria-expanded="${ac}"><span class="crt"><b>${cE(cBas(s))}</b> · ${ku?cE(ku)+(cKiA(h)?' · '+cE(cKiA(h)):''):h.kurum_id?'<span class="cmu">kayıtlı olmayan kurum</span>':`<span class="cmu">${cE(h.konum_notu||'konum yok')}</span>`}${h.sorumlu?' · <span class="csr">'+cE(h.sorumlu)+'</span>':''}</span><span class="meta">${s.dg?'<span class="pill late">Doğrulama gerekli</span>':''}${cDw(h)?`<span class="pill late">Demo bitişi ${fmt(h.demo_bitis)}</span>`:''}<span class="badge cd-${cE(h.durum)}">${cE(CDR[h.durum]||h.durum)}</span></span></button>`;
if(ac)o+=`<div class="cpl"><div class="cp${H.has(h.id)?' hit':''}"><span>${cE(CPT[h.parca_tipi]||h.parca_tipi)}${h.alt_tip?' <small class="stats">'+cE(h.alt_tip)+'</small>':''}</span><span class="mono">${cE(h.seri_no||'—')}</span><span class="stats">${h.lot?'Lot '+cE(h.lot):''}${h.sorumlu?' · '+cE(h.sorumlu):''}</span><span>${h.dogrulama_gerekli?`<span class="pill late" title="${cE(h.dogrulama_notu)}">Doğrula</span>`:''}</span></div><div class="row"><button type="button" class="b" data-e="${cE(h.id)}">Düzenle · geçmiş</button></div></div>`;
o+='</div>'});cL.innerHTML=o}
cOz.onclick=e=>{const b=e.target.closest('.cbx');if(!b)return;const d=b.dataset;if(d.u!=null)CF.u=CF.u===d.u?'':d.u;else if(d.d)CF.d=CF.d===d.d?'':d.d;else if(d.dg)CF.dg=!CF.dg;else if(d.dw)CF.dw=!CF.dw;cRen()};
cL.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.e){cOpen(b.dataset.e);return}const id=b.dataset.o;if(!id)return;
if(b.getAttribute('aria-expanded')==='true'){cAc.delete(id);cKp.add(id)}else{cAc.add(id);cKp.delete(id)}cRen()};
cU.onchange=()=>{CF.u=cU.value;cRen()};cSo.onchange=()=>{CF.s=cSo.value;cRen()};cD.onchange=()=>{CF.d=cD.value;cRen()};cDg.onchange=()=>{CF.dg=cDg.checked;cRen()};
cQ.oninput=()=>{clearTimeout(cQt);cQt=setTimeout(()=>{CF.q=cQ.value;cKp.clear();cRen()},150)};
function chAc(){vCihaz.hidden=false;cRen()}
// Kurum panelinden: filtreleri temizle, seti aç, göster
function cGit(id){CF.u=CF.d=CF.q='';CF.dg=CF.dw=false;cQ.value='';cAc.add(id);show('cihaz');const r=cL.querySelector(`.cr[data-id="${CSS.escape(id)}"]`);if(r&&r.scrollIntoView)r.scrollIntoView({block:'start'})}
function chKur(kid){const x=document.createElement('div');x.className='ftl';if(CA!==true){if(CA===null)x.innerHTML='<div class="durum yuk">Cihazlar yükleniyor…</div>';return x}
const L=cSets().filter(s=>s.h.kurum_id===kid);x.innerHTML='<div class="stats">Bu kurumdaki cihazlar</div>'+(L.length?'':'<div class="durum bos">Bu kuruma bağlı cihaz yok.</div>');
L.forEach(s=>{const r=document.createElement('div');r.className='krow';r.tabIndex=0;r.setAttribute('role','button');r.innerHTML=`<span></span><span class="badge cd-${cE(s.h.durum)}">${cE(CDR[s.h.durum]||s.h.durum)}</span>`;
r.firstChild.textContent=s.h.urun+' · '+cBas(s)+(cKiA(s.h)?' · '+cKiA(s.h):'')+' ';r.onclick=()=>cGit(s.h.id);r.onkeydown=e=>{if(e.key==='Enter')r.onclick()};x.appendChild(r)});return x}
// Düzenleme (değişen alanlar bağlı parçalara da yazılır, kullanıcı parçaları görmez). Set formu yalnızca kullanıcının DEĞİŞTİRDİĞİ alanları yazar; parçalar arasında farklı alan "Karışık" gösterilir ve dokunulmaz.
cfD.innerHTML=Object.entries(CDR).map(([v,l])=>`<option value="${v}">${l}</option>`).join('');cpD.innerHTML=cfD.innerHTML;
const CFL={durum:'Durum',sorumlu:'Sorumlu',kurum_id:'Kurum',demo_baslangic:'Demo başlangıç',demo_bitis:'Demo bitiş'},CDO=cfD.innerHTML,CST=new Set('hastane hastanesi hast tip merkez merkezi universite universitesi fakulte fakultesi klinik klinigi poliklinik devlet sehir egitim arastirma ozel saglik ve'.split(' '));
let cMx={},cIv={},cDt=new Set(),cPe=null,cpKu=null,cpKd=false,cOs=[];
[['durum',cfD],['sorumlu',cfS],['demo_baslangic',cfB],['demo_bitis',cfE]].forEach(([f,el])=>{el.addEventListener('input',()=>cDt.add(f));el.addEventListener('change',()=>cDt.add(f))});
const cUs=()=>me.textContent||'?',cAdd=(n,t)=>(n?n+'\n':'')+`[${t}: ${cUs()}, ${ymd(new Date())}]`,cPn=x=>(CPT[x.parca_tipi]||x.parca_tipi)+' '+(x.seri_no||'(seri no yok)'),
cWd=(a,il)=>norm(a).split(/[^a-z0-9]+/).filter(w=>w.length>=3&&!CST.has(w)&&w!==norm(il||'')),
cOnL=s=>{const M={};[s.h].forEach(x=>{const m=/[öo]neri kurum\s*:\s*([^\n;()]+?)\s*\(([^()\n]+)\)/i.exec(x.dogrulama_notu||'');if(m){const ad=m[1].trim(),il=m[2].trim(),k=norm(ad)+'|'+norm(il);(M[k]=M[k]||{ad,il,n:0}).n++}});return Object.values(M)},
cOner=s=>cOnL(s)[cOs.length>1?+cfOs.value||0:0]||null,
cTur=a=>{const w=norm(a).split(/[^a-z0-9]+/);return w.some(x=>/^klini/.test(x))?'klinik':w.some(x=>/^(hastane\w*|tip|universite\w*|sehir|devlet|hast)$/.test(x))?'hastane':'diger'};
function cPL(s){cfP.innerHTML=(!s.h.dogrulama_gerekli&&/\[doğrulandı:/.test(s.h.dogrulama_notu||'')?`<div class="row"><button type="button" class="b" data-pg="${cE(s.h.id)}">Doğrulama işaretini geri koy</button></div>`:'');
if(cPe&&!CH[cPe]){cpE.hidden=true;cPe=null}}
function cDgD(s){const n=[s.h].filter(x=>x.dogrulama_gerekli||x.dogrulama_notu),sv=cfOs.value;cOs=cOnL(s);cfDg.hidden=!n.length;
cfDn.textContent=n.map(x=>cPn(x)+(x.dogrulama_gerekli?' [doğrulama gerekli]':'')+(x.dogrulama_notu?': '+x.dogrulama_notu:'')).join('\n');
cfOs.hidden=cOs.length<2;cfOs.innerHTML=cOs.map((o,i)=>`<option value="${i}">${cE(o.ad)} (${cE(o.il)})</option>`).join('');if(sv&&+sv<cOs.length)cfOs.value=sv;
const o=cOner(s);cfOn.hidden=!o||CRM!==true||cOs.length<2&&[s.h].every(x=>x.kurum_id&&KU[x.kurum_id]&&norm(KU[x.kurum_id].ad)===norm(o.ad));cfOn.textContent=cOs.length>1?'Seçili öneriyi onayla':o?`Öneriyi onayla: ${o.ad} (${o.il})`:'';cfOk.hidden=!s.dg;cfSm.hidden=true;cfSm.innerHTML=''}
function cOpen(id){const s=cSets().by[id];if(!s)return;cEd=id;const h=s.h;cTi.textContent=h.urun+' · '+cBas(s);
cPs.textContent=[h.lot&&'Lot '+h.lot,h.konum_notu&&'Kaynak konum: '+h.konum_notu,h.kaynak&&'Kaynak: '+h.kaynak,s.p.length>1&&'Değiştirdiğiniz durum, kurum, sorumlu ve demo bilgisi bağlı parçalara da yazılır.'].filter(Boolean).join(' · ');
cMx={};Object.keys(CFL).forEach(f=>{const n=s.p.filter(x=>(x[f]??null)!==(h[f]??null)).length;if(n)cMx[f]=n});const mx=f=>'Karışık (bağlı parçalarda farklı)';
cfD.innerHTML=(cMx.durum?`<option value="">${mx('durum')}</option>`:'')+CDO;cfD.value=cMx.durum?'':h.durum;
const so=cfS.querySelector('option[value="__mx"]');if(so)so.remove();if(cMx.sorumlu)cfS.insertAdjacentHTML('afterbegin',`<option value="__mx">${mx('sorumlu')}</option>`);cfS.value=cMx.sorumlu?'__mx':h.sorumlu||'';
cKu=cMx.kurum_id?null:h.kurum_id||null;cKd=false;cfK.value=cKuA(cKu)?KU[cKu].ad:'';
cfK.disabled=CRM!==true;cfK.placeholder=cMx.kurum_id?mx('kurum_id')+' · değiştirmezseniz korunur':CRM===true?(cKu&&!KU[cKu]?'Bağlı kurum listede yok':'Kurum ara (en az 2 harf)'):CRM===null?'Kurumlar yükleniyor…':kuErr;
cfB.value=cMx.demo_baslangic?'':h.demo_baslangic||'';cfE.value=cMx.demo_bitis?'':h.demo_bitis||'';cfN.value=h.notlar||'';cfKL.hidden=true;cfErr.textContent=cfIn.textContent='';
cIv={durum:cfD.value,sorumlu:cfS.value,demo_baslangic:cfB.value,demo_bitis:cfE.value};cDt=new Set();
const mk=Object.keys(cMx);cfMx.hidden=!mk.length;cfMx.textContent=mk.length?'Bağlı parçalarda farklı değer var: '+mk.map(f=>CFL[f]).join(', ')+'. Siz değiştirmedikçe korunur; değiştirirseniz bağlı parçalar da güncellenir.':'';
cpE.hidden=true;cPe=null;cfOs.value='';cDgD(s);cPL(s);if(!cDlg.open)cDlg.showModal();cHis(h.id)}
const cKs=(inp,box,set)=>combo({inp,box,clear:()=>set(null),pick:id=>{set(id);inp.value=KU[id].ad},
src:q=>{if(q.length<2)return{items:[],msg:'Aramak için en az 2 harf yazın.'};const L=Object.values(KU).filter(k=>norm(k.ad).includes(q)).sort(byAd);
return{items:L.slice(0,10).map(k=>({id:k.id,t:k.ad,s:k.il})),msg:L.length?'':'Eşleşen kurum yok. Yeni kurum il panelinden ya da kart formundan eklenir.'}}});
cKs(cfK,cfKL,id=>{cKu=id;cKd=true});cKs(cpK,cpKL,id=>{cpKu=id;cpKd=true});
// Kısmi başarı: dönen satır sayısı istenenden azsa uyarı (dönenler önbelleğe yine işlenir)
async function cUpd(ids,row){const {data,error}=await sb.from('cihazlar').update(row).in('id',ids).select();if(error)return cMsg(error);
if(!data||!data.length)return'Kayıt güncellenmedi (yetki ya da kayıt silinmiş olabilir).';data.forEach(c=>CH[c.id]=c);cInv();cRen();ilKart();
return data.length!==ids.length?`Kısmi güncelleme: bağlı kayıtlardan ${ids.length-data.length} tanesi yetki ya da silinme nedeniyle güncellenemedi. Listeyi kontrol edin.`:''}
const cRf=()=>{const t=cSets().by[cEd];if(t){cDgD(t);cPL(t)}};
cfX.onclick=()=>cDlg.close();cDlg.addEventListener('close',()=>{if(!cDlg.open){cEd=null;cHq++;cPe=null}});
cf.onsubmit=async e=>{e.preventDefault();const s=cSets().by[cEd];if(!s){cfErr.textContent='Set bulunamadı (silinmiş olabilir).';return}const h=s.h;
if(cKd&&cfK.value.trim()&&!cKu){cfErr.textContent='Kurumu listeden seçin ya da alanı boşaltın.';return}if(cfB.value&&cfE.value&&cfE.value<cfB.value){cfErr.textContent='Demo bitişi başlangıçtan önce olamaz.';return}
const row={},v={durum:cfD.value,sorumlu:cfS.value,demo_baslangic:cfB.value,demo_bitis:cfE.value};
Object.keys(v).forEach(f=>{if(v[f]===cIv[f]&&!(cMx[f]&&cDt.has(f)))return;if(f==='durum'&&!v[f]||f==='sorumlu'&&v[f]==='__mx')return;row[f]=v[f]||null});
if(cKd&&(cMx.kurum_id||cKu!==(h.kurum_id||null))){const n=s.p.filter(x=>x.kurum_id).length;if(!cKu&&n&&!confirm('Kurum alanı boş: cihazın kurum bağlantısı kaldırılacak (bağlı parçalar da güncellenir). Devam edilsin mi?'))return;row.kurum_id=cKu}
const nt=cfN.value.trim()||null,ch=nt!==(h.notlar||null),ot=s.p.filter(x=>x!==h).map(x=>x.id),rk=Object.keys(row).length;
if(!rk&&!ch){cDlg.close();return}cfSv.disabled=true;cfErr.textContent='';let er='';
if(!ch)er=await cUpd(s.p.map(x=>x.id),row);else{if(rk&&ot.length)er=await cUpd(ot,row);if(!er)er=await cUpd([h.id],Object.assign({},row,{notlar:nt}))}
cfSv.disabled=false;if(er){cfErr.textContent='Kaydedilemedi: '+er;cRf();return}cDlg.close()};
// Doğrulama işaretini geri koy (ana kayıt). Parça başına düzenleme arayüzden kaldırıldı (cpE gizli kalır)
cfP.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;cfErr.textContent='';
if(d.pg){const x=CH[d.pg];if(!x||!confirm(cPn(x)+' için doğrulama işareti geri konsun mu?'))return;b.disabled=true;const er=await cUpd([x.id],{dogrulama_gerekli:true,dogrulama_notu:cAdd(x.dogrulama_notu,'işaret geri kondu')});if(er){b.disabled=false;cfErr.textContent='Güncellenemedi: '+er}else cfIn.textContent=cPn(x)+' yeniden doğrulama bekliyor.';cRf()}};
cpX.onclick=()=>{cpE.hidden=true;cPe=null};
cpSv.onclick=async()=>{const x=CH[cPe];if(!x){cpErr.textContent='Parça bulunamadı (silinmiş olabilir).';return}if(cpKd&&cpK.value.trim()&&!cpKu){cpErr.textContent='Kurumu listeden seçin ya da alanı boşaltın.';return}
const row={},nt=cpN.value.trim()||null;if(cpD.value!==x.durum)row.durum=cpD.value;if(cpKd&&cpKu!==(x.kurum_id||null)){if(!cpKu&&!confirm(cPn(x)+' parçasının kurum bağlantısı kaldırılsın mı?'))return;row.kurum_id=cpKu}if(nt!==(x.notlar||null))row.notlar=nt;
if(!Object.keys(row).length){cpE.hidden=true;cPe=null;return}cpSv.disabled=true;const er=await cUpd([x.id],row);cpSv.disabled=false;if(er){cpErr.textContent='Kaydedilemedi: '+er;return}cpE.hidden=true;cPe=null;cfIn.textContent=cPn(x)+' güncellendi.';cRf()};
// Öneri onayı: birden çok öneri → seçim; birebir kurum yoksa aynı ildeki benzer adlılar → mevcut olanı seç / yeni oluştur
async function cLnk(k,nc){const s=cSets().by[cEd];if(!s)return;const df=s.p.filter(x=>x.kurum_id&&x.kurum_id!==k.id).length;
if(!nc&&!confirm(`"${k.ad}" (${k.il}) kurumu bu cihaza yazılacak (bağlı parçalar da güncellenir).${df?' Kayıtlı farklı kurumun üzerine yazılır.':''} Onaylıyor musunuz?`))return;
cfOn.disabled=true;const er=await cUpd(s.p.map(x=>x.id),{kurum_id:k.id});cfOn.disabled=false;if(er){cfErr.textContent='Bağlanamadı: '+er;cRf();return}
cKu=k.id;cKd=false;delete cMx.kurum_id;cfK.value=k.ad;cfIn.textContent='Cihaz "'+k.ad+'" kurumuna bağlandı. Seri no doğrulaması "Doğrulandı" ile kapatılır.';cRf();cHis(cEd)}
async function cNew(o,il){const s=cSets().by[cEd];if(!s)return;if(!confirm(`"${o.ad}" (${il}) kurum listesinde yok. Oluşturulup bu cihaza yazılsın mı?`))return;cfOn.disabled=true;
let k;const r=await sb.from('kurumlar').insert({il,ad:o.ad,tur:cTur(o.ad)}).select().single();
if(r.error&&r.error.code==='23505'){const q=await sb.from('kurumlar').select('*').eq('il',il);if(q.data)q.data.forEach(x=>KU[x.id]=x);k=Object.values(KU).find(x=>x.il===il&&norm(x.ad)===norm(o.ad))}
else if(r.error){cfOn.disabled=false;cfErr.textContent='Kurum eklenemedi: '+r.error.message;return}else{KU[r.data.id]=r.data;k=r.data}
cfOn.disabled=false;if(!k){cfErr.textContent='Bu ilde aynı adlı kurum var ama okunamadı; tekrar deneyin.';return}await cLnk(k,true)}
cfOn.onclick=async()=>{const s=cSets().by[cEd],o=s&&cOner(s);if(!o)return;if(CRM!==true){cfErr.textContent='Kurum listesi hazır değil.';return}
const il=ILLER.find(n=>norm(n)===norm(o.il));if(!il){cfErr.textContent='Önerideki il tanınmadı: '+o.il;return}cfErr.textContent='';
const k=Object.values(KU).find(x=>x.il===il&&norm(x.ad)===norm(o.ad));if(k)return cLnk(k);
const w=cWd(o.ad,il),B=Object.values(KU).filter(x=>x.il===il&&cWd(x.ad,il).some(t=>w.includes(t))).sort(byAd).slice(0,8);if(!B.length)return cNew(o,il);
cfSm._o={o,il};cfSm.innerHTML=`<div class="stats">"${cE(o.ad)}" adıyla birebir kurum yok; ${cE(il)} ilinde benzer adlı kurumlar var. Mevcut olanı seçin ya da yeni oluşturun:</div>`+B.map(x=>`<button type="button" class="b" data-k="${cE(x.id)}">Mevcut: ${cE(x.ad)}</button>`).join('')+`<button type="button" class="b" data-new="1">Yeni oluştur: ${cE(o.ad)}</button>`;cfSm.hidden=false};
cfSm.onclick=e=>{const b=e.target.closest('button');if(!b)return;const m=cfSm._o;cfSm.hidden=true;if(b.dataset.k&&KU[b.dataset.k])cLnk(KU[b.dataset.k]);else if(b.dataset.new&&m)cNew(m.o,m.il)};
cfOs.onchange=()=>{cfSm.hidden=true;cfOn.hidden=CRM!==true};
// Doğrulama: yalnız ana kayıt; notuna doğrulayan + tarih eklenir
cfOk.onclick=async()=>{const s=cSets().by[cEd];if(!s)return;const P=[s.h].filter(x=>x.dogrulama_gerekli);if(!P.length||!confirm(cPn(s.h)+' doğrulandı olarak işaretlensin mi?\n(Mevcut not silinmez; sonuna doğrulayan ve tarih eklenir.)'))return;
cfOk.disabled=true;const E=[];for(const x of P){const er=await cUpd([x.id],{dogrulama_gerekli:false,dogrulama_notu:cAdd(x.dogrulama_notu,'doğrulandı')});if(er)E.push(cPn(x)+': '+er)}
cfOk.disabled=false;if(E.length)cfErr.textContent="Doğrulanamadı: "+E.join('; ');else cfIn.textContent='Doğrulandı olarak işaretlendi.';cRf()};
// Hareket geçmişi: kök parçanın kayıtları; toplu aktarımın "ilk kayıt" satırları tek satır
// Tur 4 (migration 018): eski_sorumlu/yeni_sorumlu varsa "Sorumlu: X → Y"; sütunlar yoksa (eski şema) boş
const cSr=h=>{const e=h.eski_sorumlu||null,y=h.yeni_sorumlu||null;return e&&y!==e?' · Sorumlu: '+cE(e)+' → '+cE(y||'yok'):!e&&y?' · Sorumlu: '+cE(y):''};
async function cHis(id){const q=++cHq;cfH.innerHTML='<div class="durum yuk">Geçmiş yükleniyor…</div>';
const {data,error}=await sb.from('cihaz_hareketleri').select('*').eq('cihaz_id',id).order('tarih',{ascending:false}).limit(200);if(q!==cHq)return;
if(error){RE.cg=()=>cHis(id);cfH.innerHTML=dur('hata','Geçmiş alınamadı: '+error.message,'cg');return}
const A=data||[],I=A.filter(h=>h.aciklama==='ilk kayıt'),L=A.filter(h=>h.aciklama!=='ilk kayıt').concat(I.slice(-1));
const ku=k=>k?cKuA(k)||'kayıtlı olmayan kurum':'kurum yok',du=d=>CDR[d]||d||'—';
cfH.innerHTML=L.length?L.map(h=>`<div class="fti"><div class="meta"><span>${h.tarih?new Date(h.tarih).toLocaleString('tr-TR'):''}</span>${h.aciklama?`<span class="pill">${cE(h.aciklama)}</span>`:''}</div><div class="ftx">${h.eski_durum!=null&&h.eski_durum!==h.yeni_durum?cE(du(h.eski_durum))+' → ':''}${cE(du(h.yeni_durum))}${h.eski_kurum_id!==h.yeni_kurum_id&&h.eski_durum!=null?' · '+cE(ku(h.eski_kurum_id))+' → '+cE(ku(h.yeni_kurum_id)):' · '+cE(ku(h.yeni_kurum_id))}${cSr(h)}</div>${h.konum_notu?`<div class="stats ftx">${cE(h.konum_notu)}</div>`:''}</div>`).join('')+(A.length>=200?'<span class="stats">Son 200 hareket gösteriliyor.</span>':''):'<div class="durum bos">Hareket kaydı yok.</div>'}
// Yükleme: 1000 satır sınırı nedeniyle sayfalı (range), en çok 20 sayfa
// Arşivdekiler (arsiv_tarihi dolu) yüklenmez; sütun yoksa (eski şema) filtresiz yüklenir
const cNoAr=e=>e&&(e.code==='42703'||/arsiv_tarihi/.test(e.message||''));
async function loadCh(){const A=[];let e=null;for(let i=0;i<20;i++){let q=sb.from('cihazlar').select('*');if(cAr)q=q.is('arsiv_tarihi',null);const {data,error}=await q.order('id').range(i*1000,i*1000+999);
if(error){if(cAr&&cNoAr(error)){cAr=false;A.length=0;i=-1;continue}e=error;break}A.push(...data);if(data.length<1000)break}
if(e){CA=false;const yok=e.code==='PGRST205'||e.code==='42P01'||/schema cache|does not exist/i.test(e.message||'');caErr=yok?'Cihaz kayıtları bu veritabanında yok.':'Cihazlar alınamadı: '+e.message;
tCihaz.hidden=yok;if(yok&&!vCihaz.hidden)show('map');else if(!yok&&location.hash==='#cihaz'&&vCihaz.hidden)show('cihaz');else cRen();ilKart();return}
Object.keys(CH).forEach(k=>delete CH[k]);A.forEach(c=>CH[c.id]=c);cInv();CA=true;tCihaz.hidden=false;if(!vCihaz.hidden)cRen();else if(location.hash==='#cihaz')show('cihaz');ilKart();if(typeof kyOnS==='function')kyOnS()}
sb.channel('cihazlar').on('postgres_changes',{event:'*',schema:'public',table:'cihazlar'},p=>{if(CA!==true)return;const x=p.new&&p.new.id?p.new:p.old;
if(p.eventType==='DELETE'||p.new.arsiv_tarihi)delete CH[x.id];else CH[p.new.id]=p.new;cInv();clearTimeout(cRt);cRt=setTimeout(()=>{cRen();ilKart();if(cDlg.open&&cEd){const s=cSets().by[cEd];if(!s){cfErr.textContent='Bu cihaz başka bir ekranda listeden kaldırıldı ya da başka bir cihaza bağlandı.';return}cDgD(s);cPL(s);if(s.p.some(c=>c.id===x.id))cHis(cEd)}},200)}).subscribe();
tCihaz.onclick=()=>show('cihaz');addEventListener('hashchange',()=>{if(location.hash==='#cihaz'&&vCihaz.hidden)show('cihaz')});
// Ekle / Kaldır. Ekle: yalnız ana kayıt (parça eklenmez), kaynak='manuel'; aynı ürün+seri no istemcide uyarılır (indeks tekil değil). Kaldır: arşive alma (eski şemada gerçek silme), 10 sn Geri al; arşivdeki seri no eklenirken geri getirme önerilir.
const CUR=['Casibrain BR-100','Narcotrend','SafeLM Videoskop','Nutrivent','Ağrı monitörü'],cW1=u=>norm(u).split(/\s+/)[0];let cnKu=null,cnDup=null,cUn=null,cGu=null;
cSt.insertAdjacentHTML('beforebegin','<button class="b p" type="button" id="cAdB" hidden>+ Cihaz ekle</button>');
cfX.parentNode.insertAdjacentHTML('afterbegin','<button class="b" type="button" id="cfRm">Kaldır</button>');
document.body.insertAdjacentHTML('beforeend',`<dialog id="cnDlg"><form id="cnF" method="dialog"><h2>Cihaz ekle</h2><div class="two"><label>Ürün<select id="cnU"></select></label><label id="cnTw">Tip<select id="cnT"><option value="buyuk_cihaz">Ana cihaz</option><option value="kucuk_cihaz">Küçük cihaz</option><option value="kamera_kolu">Kamera kolu</option></select></label></div>
<label id="cnAw" hidden>Ürün adı<input id="cnA" maxlength="100"></label><div class="two"><label>Seri no<input id="cnS" maxlength="100" autocomplete="off"></label><label>Lot<input id="cnL" maxlength="100" autocomplete="off"></label></div>
<div class="two"><label>Durum<select id="cnD">${CDO}</select></label><label>Sorumlu<select id="cnSo">${cfS.innerHTML}</select></label></div><div class="lab">Kurum<input id="cnK" autocomplete="off" maxlength="200" aria-label="Kurum"><div class="cbl" id="cnKL" hidden></div></div>
<label>Not<textarea id="cnN" rows="2" maxlength="2000"></textarea></label><div class="stats" id="cnW" hidden></div><div class="err" id="cnErr" aria-live="polite"></div><div class="row"><span class="sp"></span><button class="b" type="button" id="cnX">Vazgeç</button><button class="b p" type="submit" id="cnSv">Ekle</button></div></form></dialog>`);
cKs(cnK,cnKL,id=>{cnKu=id});cfOk.textContent='Doğrulandı';
const cnUr=()=>{const ex=[...new Set(Object.values(CH).map(c=>c.urun))].sort((a,b)=>a.localeCompare(b,'tr')),L=CUR.map(u=>ex.find(e=>cW1(e)===cW1(u))||u);ex.forEach(e=>{if(!L.includes(e))L.push(e)});return L},
cnUv=()=>cnU.value==='__d'?cnA.value.trim():cnU.value,cnTp=u=>cW1(u)==='casibrain'?'monitor':cW1(u)==='safelm'?cnT.value:'buyuk_cihaz',
cnSy=()=>{cnAw.hidden=cnU.value!=='__d';cnTw.hidden=cW1(cnU.value)!=='safelm';cnDup=null;cnW.hidden=true},
cMsgS=(m,u)=>{cUn=u||null;tost(m,u?cGu:null)};
cAdB.onclick=()=>{if(CA!==true)return;cnF.reset();cnU.innerHTML=cnUr().map(u=>`<option value="${cE(u)}">${cE(u)}</option>`).join('')+'<option value="__d">Diğer</option>';cnD.value='ofiste';cnKu=null;
cnK.disabled=CRM!==true;cnK.placeholder=CRM===true?'Kurum ara (en az 2 harf), isteğe bağlı':CRM===null?'Kurumlar yükleniyor…':kuErr;cnErr.textContent='';cnSy();cnDlg.showModal();cnS.focus()};
cnU.onchange=cnT.onchange=cnA.oninput=cnS.oninput=()=>cnSy();cnX.onclick=()=>cnDlg.close();
cnW.onclick=e=>{const b=e.target.closest('[data-k]');if(b){cnDlg.close();cGit(b.dataset.k)}};
cnF.onsubmit=async e=>{e.preventDefault();const u=cnUv(),sn=cnS.value.trim();cnErr.textContent='';
if(!u){cnErr.textContent='Ürün adını yazın.';return}if(!sn){cnErr.textContent='Seri no gerekli.';return}if(cnK.value.trim()&&!cnKu){cnErr.textContent='Kurumu listeden seçin ya da alanı boşaltın.';return}
const d=Object.values(CH).find(c=>norm(c.urun)===norm(u)&&sNo(c.seri_no)===sNo(sn));
if(d&&cnDup!==d.id){cnDup=d.id;cnW.innerHTML=`Bu ürün ve seri no ile kayıt zaten var: <b>${cE(d.urun+' · '+cPn(d))}</b> · ${cE(CDR[d.durum]||d.durum)}${d.kurum_id?' · '+cE(cKuA(d.kurum_id)||'kayıtlı olmayan kurum'):''} <button class="b" type="button" data-k="${cE(cKok(d).id)}">Mevcut kaydı aç</button> Yine de eklemek için tekrar "Ekle"ye basın.`;cnW.hidden=false;return}
if(cAr){cnSv.disabled=true;const q=await sb.from('cihazlar').select('*').not('arsiv_tarihi','is',null).limit(1000);cnSv.disabled=false;const A=q.data||[],a=!q.error&&A.find(c=>!c.ust_id&&norm(c.urun)===norm(u)&&sNo(c.seri_no)===sNo(sn));
if(a&&confirm(`Bu seri no arşivde var — geri getirilsin mi?\n${a.urun} ${a.seri_no} (${CDR[a.durum]||a.durum})\n\nTamam: arşivdeki kayıt bağlı parçalarıyla geri gelir. İptal: yeni kayıt açılır.`)){cnSv.disabled=true;const ids=[a.id,...A.filter(c=>c.ust_id===a.id).map(c=>c.id)],er=await cGeri(ids);cnSv.disabled=false;
if(er){cnErr.textContent='Geri getirilemedi: '+er;return}cnDlg.close();cMsgS(a.urun+' '+a.seri_no+' arşivden geri getirildi.');return}}
const r={urun:u,parca_tipi:cnTp(u),seri_no:sn,lot:cnL.value.trim()||null,durum:cnD.value,kurum_id:cnKu,sorumlu:cnSo.value||null,notlar:cnN.value.trim()||null,kaynak:'manuel'};
cnSv.disabled=true;const {data,error}=await sb.from('cihazlar').insert(r).select().single();cnSv.disabled=false;if(error){cnErr.textContent='Eklenemedi: '+cMsg(error);return}
CH[data.id]=data;cInv();cnDlg.close();cRen();ilKart();cMsgS(data.urun+' '+data.seri_no+' eklendi.')};
// Kaldır: arşive alma (arsiv_tarihi=şimdi, tüm set tek update; geçmiş korunur, tetikleyici hareket yazar). Eski şemada (sütun yok) gerçek silme.
cfRm.onclick=async()=>{const s=cSets().by[cEd];if(!s)return;const h=s.h,ad=h.urun+' '+(h.seri_no||'(seri no yok)');
if(!confirm(cAr?ad+' listeden kaldırılsın mı?':ad+' listeden kaldırılsın mı?\n\nCihazın hareket geçmişi ve işlere bağlantısı da silinir; Geri al bunları geri getirmez.'))return;
cfRm.disabled=true;cfErr.textContent='';const R=s.p.map(x=>Object.assign({},x)),D=[];let er='';
if(cAr){const ids=s.p.map(x=>x.id),{data,error}=await sb.from('cihazlar').update({arsiv_tarihi:new Date().toISOString()}).in('id',ids).select();
if(error)er=cMsg(error);else{(data||[]).forEach(c=>D.push(c.id));if(!D.length)er='kayıt kaldırılamadı (yetki ya da zaten kaldırılmış)';else if(D.length<ids.length)er=`bağlı kayıtlardan ${ids.length-D.length} tanesi kaldırılamadı`}}
else for(const x of [...s.p].reverse()){const {data,error}=await sb.from('cihazlar').delete().eq('id',x.id).select();if(error){er=cMsg(error);break}if(Array.isArray(data)&&!data.length){er='kayıt silinemedi (yetki ya da zaten silinmiş)';break}D.push(x.id)}
D.forEach(id=>delete CH[id]);cInv();cfRm.disabled=false;const U=cAr?{a:1,ids:D}:R.filter(x=>D.includes(x.id));
if(er){cRen();ilKart();if(CH[h.id])cfErr.textContent=(D.length?'Kısmen kaldırıldı. ':'')+'Kaldırılamadı: '+er;else{cDlg.close();cMsgS('Kısmen kaldırıldı: '+er,U)}return}
cDlg.close();cRen();ilKart();cMsgS(ad+' listeden kaldırıldı.',U)};
// Arşivden geri getir (aynı id'ler, arsiv_tarihi=null); dönen satırlar önbelleğe
async function cGeri(ids){const {data,error}=await sb.from('cihazlar').update({arsiv_tarihi:null}).in('id',ids).select();if(error)return cMsg(error);
(data||[]).forEach(c=>CH[c.id]=c);cInv();cRen();ilKart();return!data||!data.length?'kayıt bulunamadı (yetki ya da kalıcı silinmiş)':data.length<ids.length?`${ids.length-data.length} bağlı kayıt geri getirilemedi`:''}
// Geri al: arşiv modunda aynı id'ler arşivden çıkar. Eski şemada önce kök(ler), sonra bağlı parçalar aynı id ve alanlarla insert edilir
cGu=async()=>{const u=cUn;if(!u)return;cUn=null;let er='';if(u.a)er=await cGeri(u.ids);else{const P=u.filter(x=>!x.ust_id||!u.some(y=>y.id===x.ust_id)),C=u.filter(x=>!P.includes(x));
for(const g of [P,C])if(g.length&&!er){const {data,error}=await sb.from('cihazlar').insert(g).select();if(error)er=cMsg(error);else(data&&data.length?data:g).forEach(c=>CH[c.id]=c)}}
cInv();cRen();ilKart();cMsgS(er?'Geri alınamadı: '+er:'Geri alındı.')};
// start() bu dosya yüklenmeden çalışmış olabilir
if(me.textContent)loadCh()
