// Pano (DECISIONS 2026-11-28 sadeleştirme): açılış ekranı. Kart = faaliyet (F, kayit.js). Sütun = sorumlu kişi (giriş yapan ilk), açık kartlar zamana göre gruplu;
// tamamlananlardan yalnız son 30 gün sayılır ve katlanmış durur (açılınca çizilir). Arama tüm kayıtlarda (tamamlananlar dahil). Realtime: kayit.js kanalı → ilKart → pnRen.
// Detay paneli: düzenleme (yalnız değişen alanlar gönderilir), ✓ tamamla (+ takip kartı), kurum geçmişi, Trello bağlantısı, öneri onayı.
// Öneri biçimi dogrula.js ile aynı: dogrulama_notu maddeleri "kurum adayı: X", "kişi adayı: Y", "KVKK…"; izler "[… onaylandı: değer, kullanıcı, tarih]". Kişi asla otomatik birleştirilmez.
// Eski şema: dogrulama_* sütunu yoksa öneri kutusu görünmez ve bu alanlar gönderilmez; faaliyetler yoksa pano hata metnini gösterir (loadF haritaya geçer).
const SOR=['Yıldırım','Tuna','Hakan','Erkan'],PNG=[['gec','Gecikmiş'],['bug','Bugün'],['haf','Bu hafta'],['son','Sonra'],['yok','Tarihsiz']],
PN={so:'',q:'',ur:'',tu:'',ku:'',bn:false,ac:{},kq:{},dr:null,id:null,dt:false,ku_:null,ki_:null,us:new Set(),tm:null,qt:null,un:null,ut:null,yeni:null,fo:null,sl:false,ki:null},
pAc=f=>f.durum==='planlandi',pTr=v=>v?(String(v).length>10?ymd(new Date(v)):String(v).slice(0,10)):'',
pT=f=>pTr(f.planlanan_tarih)||pTr(f.takip_tarihi),pB=f=>pTr(f.gerceklesen_tarih||f.updated_at||f.created_at),
pGr=f=>{const t=pT(f),b=bugun();return!t?'yok':t<b?'gec':t===b?'bug':t<=haftaSonu()?'haf':'son'},
pKu=f=>(KU[f.kurum_id]||{}).ad||'',pKi=f=>(KI[f.kisi_id]||{}).ad||'',pSo=s=>SOR.includes(s)?s:'',
pBas=f=>{const t=(f.ozet||(f.ham_metin||'').split('\n')[0]||'').trim();return t?t.length>140?t.slice(0,140)+'…':t:FTUR[f.tur]||'Kart'},
pAra=f=>norm([f.ozet,f.ham_metin,f.notlar,f.sonraki_adim,FAS[f.firsat_asama],f.rakip,(f.urunler||[]).join(' '),pKu(f),pKi(f),FTUR[f.tur]].filter(Boolean).join(' ')),
pUc=u=>{const i=URN.indexOf(u);return'u'+(i<0?6:i)},
pFl=f=>(!PN.ur||(f.urunler||[]).includes(PN.ur))&&(!PN.tu||f.tur===PN.tu)&&(!PN.ku||norm(pKu(f)).includes(PN.ku))&&(!PN.bn||fKim(f,ben())),
pM=n=>(n||'').split(/\s*[;|]\s*|\n/).map(s=>s.trim()).filter(Boolean),pIz=(f,t)=>pM(f.dogrulama_notu).some(s=>s.startsWith('['+t)),
pA=(f,t)=>{const r=new RegExp('^'+t+' aday[ıi]:\\s*(.+)$','i');for(const s of pM(f.dogrulama_notu)){const m=s.match(r);if(m)return m[1].trim()}return''},
pIzE=(n,t,v)=>(n?n+'\n':'')+`[${t}: ${v?v+', ':''}${me.textContent||'?'}, ${ymd(new Date())}]`,
// Bekleyen öneriler: kurum/kişi adayı (alan boş ve iz yok), KVKK kontrolü
pOn=f=>{if(f.dogrulama_gerekli!==true)return[];const r=[],z=(k,a)=>!pIz(f,k+' onaylandı')&&!pIz(f,k+' yoksayıldı')&&!pIz(f,'doğrulandı: '+a+',');
if(pA(f,'kurum')&&!f.kurum_id&&z('kurum','kurum'))r.push('kurum');if(pA(f,'kişi')&&!f.kisi_id&&z('kişi','kisi'))r.push('kisi');
if(pM(f.dogrulama_notu).some(s=>/^KVKK/i.test(s))&&!pIz(f,'KVKK kontrol edildi'))r.push('kvkk');
// İl varsayımı notu ya da il adayı ≠ bağlı kurumun ili: "il varsayımı onaylandı" izine kadar bekler
if((pM(f.dogrulama_notu).some(s=>/^il varsay/i.test(s))||pIlU(f))&&!pIz(f,'il varsayımı onaylandı')&&!pIz(f,'doğrulandı: il,'))r.push('il');return r},
pIlU=(f,k)=>{const a=pA(f,'il'),u=KU[k||f.kurum_id];return!!a&&!!u&&norm(a)!==norm(u.il)},
pUy=f=>f.dogrulama_gerekli===true&&pAc(f),
// Bu kartın sonraki adımı için açık takip kartı var mı (çift takip kartı engeli)
pTkV=f=>!!f.sonraki_adim&&Object.values(F).some(g=>g.id!==f.id&&pAc(g)&&g.ozet===f.sonraki_adim.slice(0,140)&&(g.kurum_id||null)===(f.kurum_id||null)),
PDL={ozet:'Özet',durum:'Durum',sorumlu:'Sorumlu',tur:'Tür',kurum_id:'Kurum',kisi_id:'Kişi',urunler:'Ürünler',planlanan_tarih:'Planlanan tarih',gerceklesen_tarih:'Gerçekleşen tarih',sonraki_adim:'Sonraki adım',takip_tarihi:'Takip tarihi',notlar:'Notlar',firsat_asama:'Fırsat aşaması',tahmini_tutar:'Tahmini tutar',teklif_tarihi:'Teklif tarihi',ihale_tarihi:'İhale tarihi',rakip:'Rakip',kayip_nedeni:'Kayıp nedeni',ekip:'Birlikte gidilen'},
pV=(k,v)=>Array.isArray(v)?v.slice().sort().join('|'):k==='tahmini_tutar'?(v==null||v===''?null:+v):/tarih/.test(k)?pTr(v):v??null;
// ---- Pano çizimi ----
function pnRen(){clearTimeout(PN.tm);PN.tm=setTimeout(pnCiz,40)}
function pnAc0(){pnCiz();if(matchMedia('(min-width:861px)').matches&&!pnDlg.open&&document.activeElement===document.body)yM.focus()}
function pnCiz(){clearTimeout(PN.tm);if(vPano.hidden)return;
vKayit.hidden=FA===false&&!KY.of;if(FA!==true){pnC.innerHTML=FA===null?dur('yuk','Kartlar yükleniyor…'):dur('hata',faErr,faR());pnSt.textContent='';const kq=FA===false?pKq():[];if(kq.length){const e=document.createElement('section');e.className='col pcol';e.setAttribute('aria-label','Gönderilmedi');e.innerHTML=`<h3><span class="pch"><span>Gönderilmedi</span></span><small class="late" title="Cihazda bekliyor, gönderilmedi">${kq.length} sırada</small></h3>`;kq.forEach(x=>e.appendChild(pKqK(x)));pnC.appendChild(e)}return}
const ae=document.activeElement,fk=ae&&pnC.contains(ae)?ae.dataset.id?`[data-id="${ae.dataset.id}"]`:ae.dataset.t!=null?`[data-t="${ae.dataset.t}"]`:'':'';
const b=ben();if(PN.so&&PN.bn&&b&&PN.so!==b){PN.bn=false;pnFb.checked=false;PN.bk=1}const q=PN.q,s30=ymd(czD(new Date(),-30)),S=[...(b?[b]:[]),...SOR.filter(s=>s!==b)],C={};S.forEach(s=>C[s]={a:[],k:[]});let na=0,ng=0,nq=0;
const X=PN.so||PN.bn&&b||'';Object.values(F).forEach(f=>{if(!pFl(f)||q&&!pAra(f).includes(q))return;let s=pSo(f.sorumlu);if(X&&s!==X&&fEk(f).includes(X))s=X;const v=!PN.so||s===PN.so;C[s]=C[s]||{a:[],k:[]};if(q&&v)nq++;
if(pAc(f)){C[s].a.push(f);if(v){na++;if(pGr(f)==="gec")ng++}}else if(q||pB(f)>=s30)C[s].k.push(f)});
const KQ={};pKq().forEach(x=>{if(q&&!norm([x.s.ozet,x.s.ham_metin].filter(Boolean).join(' ')).includes(q))return;const s=pSo(x.s.sorumlu)||b||'';(KQ[s]=KQ[s]||[]).push(x);C[s]=C[s]||{a:[],k:[]}});
const fr=document.createDocumentFragment();
[...S,...(C['']?['']:[])].forEach(s=>{if(PN.bn&&b&&s!==b||PN.so&&s!==PN.so)return;const c=C[s],e=document.createElement('section'),ad=s||'Atanmamış';e.className='col pcol';e.dataset.s=s;e.setAttribute('aria-label',ad);
e.innerHTML=`<h3><span class="pch">${s?`<span class="dot" style="background:var(${R[s]})"></span>`:''}<span></span></span><small title="Açık iş">${c.a.length} açık</small>${KQ[s]?`<small class="late" title="Cihazda bekliyor, gönderilmedi"> · ${KQ[s].length} sırada</small>`:""}</h3>`;e.querySelector('.pch span:last-child').textContent=ad+(s&&s===b?' (ben)':'');
if(KQ[s]){const h=document.createElement('h4');h.className='pgh gec';h.innerHTML=`Gönderilmedi <small>${KQ[s].length}</small>`;e.appendChild(h);KQ[s].forEach(x=>e.appendChild(pKqK(x)))}
const G={},s90=ymd(czD(new Date(),-90));c.a.forEach(f=>{let g=pGr(f);if(g==='gec'&&pT(f)<s90)g='esk';(G[g]=G[g]||[]).push(f)});
PNG.forEach(([g,l])=>{const L=G[g];if(!L)return;L.sort((x,y)=>g==='yok'?(y.created_at||'').localeCompare(x.created_at||''):pT(x).localeCompare(pT(y)));
const h=document.createElement('h4');h.className='pgh '+g;h.innerHTML=`${l} <small>${L.length}</small>`;e.appendChild(h);L.forEach(f=>e.appendChild(pnKart(f)))});
// 90 günden eski gecikmiş açık kartlar (ör. Trello'dan gelen eski planlar) ayrı, katlanmış grupta; veri değişmez
if(G.esk){const ek='e:'+s,ac=q?!PN.kq[ek]:!!PN.ac[ek],t=document.createElement('button');t.type='button';t.className='ptam pesk';t.dataset.t=ek;t.setAttribute('aria-expanded',ac);t.textContent=(ac?'▾ ':'▸ ')+'Eski açık (90 günden eski) · '+G.esk.length;
t.onclick=()=>{if(q)PN.kq[ek]=!PN.kq[ek];else PN.ac[ek]=!PN.ac[ek];pnCiz()};e.appendChild(t);if(ac)G.esk.sort((x,y)=>pT(y).localeCompare(pT(x))).forEach(f=>e.appendChild(pnKart(f)))}
if(!c.a.length&&!KQ[s])e.insertAdjacentHTML('beforeend',dur('bos pbos',q?'Eşleşen açık iş yok.':'Açık iş yok · yukarıdan yazıp ekleyin.'));
if(c.k.length){const ac=q?!PN.kq[s]:!!PN.ac[s],t=document.createElement('button');t.type='button';t.className='ptam';t.dataset.t=s;t.setAttribute('aria-expanded',ac);
t.textContent=(ac?'▾ ':'▸ ')+(q?'Tamamlanan · eşleşen ':'Tamamlanan (son 30 gün) · ')+c.k.length;t.onclick=()=>{if(q)PN.kq[s]=!PN.kq[s];else PN.ac[s]=!PN.ac[s];pnCiz()};e.appendChild(t);
if(ac){c.k.sort((x,y)=>pB(y).localeCompare(pB(x)));const M=q?50:c.k.length;c.k.slice(0,M).forEach(f=>e.appendChild(pnKart(f)));if(c.k.length>M)e.insertAdjacentHTML('beforeend',`<div class="stats pbos">+${c.k.length-M} kayıt daha; aramayı daraltın.</div>`)}}
e.ondragover=ev=>{if(!PN.dr||!s)return;ev.preventDefault();e.classList.add('over')};e.ondragleave=ev=>{if(!e.contains(ev.relatedTarget))e.classList.remove('over')};
e.ondrop=ev=>{ev.preventDefault();e.classList.remove('over');const id=PN.dr;PN.dr=null;let d='';try{d=ev.dataTransfer.getData('text/plain')}catch(_){}if(id&&s&&F[id]&&(!d||d===id))pnSor(id,s,PN.dc)};fr.appendChild(e)});
pnC.innerHTML='';pnC.appendChild(fr);pnSt.textContent=`${na} açık iş`+(ng?` · ${ng} gecikmiş`:'')+(q?` · aramada ${nq} kart`:'');
const n=[PN.ur,PN.tu,PN.ku,PN.bn,PN.so].filter(Boolean).length;pnFB.textContent='Filtre'+(n?` (${n})`:'');pnSo.hidden=!PN.so;pnSo.textContent='Yalnız '+(PN.so||'')+(PN.so&&PN.bk?' · Sadece benim kapatıldı':'')+' ✕';
if(fk&&!pnDlg.open){const x=pnC.querySelector(fk);if(x)x.focus()}pdTaze();if(PN.yeni){const x=pnC.querySelector(`[data-id="${PN.yeni}"]`);if(x&&x.scrollIntoView)x.scrollIntoView({block:'nearest',inline:'nearest'});PN.yeni=null}}
// B-205 fırsat rozeti: aşama + kısa tutar; kapalı (kazanıldı/kaybedildi) soluk
const pFr=f=>{const a=f.firsat_asama;if(!FAS[a])return'';const t=fsTl(f.tahmini_tutar);return`<span class="pill fsr fs-${a}${FAA.includes(a)?'':' fsk'}" title="Fırsat: ${FAS[a]}${t?' · tahmini '+fsG(f.tahmini_tutar)+' TL':''}">${FAS[a]}${t?' · '+t:''}</span>`};
function pnKart(f){const e=document.createElement('div'),a=pAc(f),g=a&&pGr(f),t=a?pT(f):pB(f),km=[pKu(f),pKi(f)].filter(Boolean).join(' · ');
e.className='card pk'+(g==='gec'?' gec':'')+(a?'':' bit')+(PN.yeni===f.id?' yeni':'');e.dataset.id=f.id;e.tabIndex=0;e.setAttribute('role','button');e.draggable=true;
e.innerHTML=`<div class="tt"></div>${km?'<div class="pkm"></div>':''}<div class="meta">${(f.urunler||[]).map(u=>`<span class="uc ${pUc(u)}">${esc(URL_[u]||u)}</span>`).join('')}${f.tur&&f.tur!=='ziyaret'?`<span>${esc(FTUR[f.tur]||f.tur)}</span>`:''}${t?`<span class="pill${g==='gec'?' late':g==='bug'?' today':''}">${a?'':'✓ '}${fmt(t)}</span>`:''}${f.durum==='iptal'?'<span class="pill">İptal</span>':''}${pFr(f)}${fEk(f).map(x=>`<span class="pek" title="Birlikte: ${esc(x)}">+${esc(x)}</span>`).join('')}${pUy(f)?'<span class="pill dgr pkw" title="Kontrol gerekli: öneri bekliyor" aria-label="Kontrol gerekli">⚠</span>':''}</div>${a?'<button type="button" class="pkok" title="Tamamlandı olarak işaretle" aria-label="Tamamlandı">✓</button>':''}`;
e.querySelector('.tt').textContent=pBas(f);if(km)e.querySelector('.pkm').textContent=km;
e.onclick=ev=>{if(ev.target.closest('.pkok')){ev.stopPropagation();pnTm(f.id);return}pnAc(f.id)};e.onkeydown=k=>{if(k.target===e&&(k.key==='Enter'||k.key===' ')){k.preventDefault();pnAc(f.id)}};
e.ondragstart=ev=>{PN.dr=f.id;const c=e.closest(".pcol");PN.dc=c?c.dataset.s:null;e.classList.add('drag');ev.dataTransfer.effectAllowed='move';try{ev.dataTransfer.setData('text/plain',f.id)}catch(_){}};
e.ondragend=()=>{PN.dr=null;e.classList.remove('drag');pnC.querySelectorAll('.over').forEach(x=>x.classList.remove('over'))};return e}
// Durum mesajı (+ isteğe bağlı 10 sn geri al)
// u = tek işleme bağlı geri alma kaydı ({id,o,tk,tu} ya da {sil:satır}); yeni mesaj eskisini düşürür
function pnMsg(t,u){PN.un=u||null;tost(t,u?pnGu:null)}
async function pnYaz(id,r){const {data,error}=await sb.from('faaliyetler').update(r).eq('id',id).select().single();if(error)return error;F[id]=data&&data.id?data:{...F[id],...r};if(PN.id===id&&PN.s0)Object.keys(r).forEach(k=>PN.s0[k]=F[id][k]);ilKart();return null}
// Ekip (tur 3): kart hedef sütunda zaten görünüyorsa (sorumlu ya da ekipte) yazım yok; ekip görünümündeki kart (dc ≠ sorumlu sütunu) başka sütuna bırakılırsa onay sorulur
async function pnSor(id,s,dc){const f=F[id];if(!f||fKim(f,s))return;if(dc!=null&&dc!==pSo(f.sorumlu)&&!confirm(`Bu kartın sorumlusu ${f.sorumlu||"atanmamış"}; sorumluyu ${s} yapmak istiyor musunuz?`))return;const o=f.sorumlu;F[id]={...f,sorumlu:s};pnCiz();
const {error}=await sb.from('faaliyetler').update({sorumlu:s}).eq('id',id);if(error){if(F[id])F[id]={...F[id],sorumlu:o};pnCiz();pnMsg('Taşınamadı: '+error.message);return}pnMsg('Sorumlu: '+s+'.');if(PN.id===id&&PN.s0)PN.s0.sorumlu=s;if(PN.id===id&&pnDlg.open&&!PN.dt)pdDol(F[id])}
// Tamamla: detay açıksa kaydedilmemiş düzenlemeler de aynı yazımda gider; tk = takip kartı aç
async function pnTm(id,tk){const f=F[id];if(!f||!pAc(f))return;const ic=PN.id===id&&pnDlg.open;let r={durum:'gerceklesti',gerceklesen_tarih:new Date().toISOString()};
if(ic){const x=pdFark();if(!x)return;r={...x,...r}}const o={durum:f.durum,gerceklesen_tarih:f.gerceklesen_tarih??null},b=ic?pdTm:null;if(b)b.disabled=true;
const er=await pnYaz(id,r);if(b)b.disabled=false;if(er){const m='Kaydedilemedi: '+fsE(er);if(ic)pdEr.textContent=m;else pnMsg(m);return}
const u={id,o,tk:null,tu:null};let m='Tamamlandı.';if(tk){if(!F[id].sonraki_adim)m+=' Takip kartı için sonraki adım yazın.';else if(pTkV(F[id]))m+=' Takip kartı zaten açık.';else{const x=await pnTkA(F[id]);if(x&&x.id){u.tk=x.id;u.tu=x.updated_at;m+=' Takip kartı açıldı.'}else m+=' Takip kartı açılamadı: '+x}}
pnMsg(m,u);if(ic){PN.dt=false;pdDol(F[id])}}
async function pnTkA(f){const c=coz(f.sonraki_adim,{}),t=f.takip_tarihi||c.plan||c.takip,
r={tur:c.tur||'ziyaret',durum:'planlandi',kurum_id:f.kurum_id||null,kisi_id:f.kisi_id||null,urunler:f.urunler||[],ozet:f.sonraki_adim.slice(0,140),sorumlu:pSo(f.sorumlu)||ben()||null,kaynak:'manuel',planlanan_tarih:t?isoGun(t):null};
const {data,error}=await sb.from('faaliyetler').insert(r).select().single();if(error)return fsE(error);F[data.id]=data;PN.yeni=data.id;ilKart();return data}
// Geri al: silinen kart aynı id ve tüm alanlarıyla geri eklenir; takip kartı yalnız açıldığından beri düzenlenmediyse silinir
async function pnGu(){const u=PN.un;if(!u)return;
if(u.sil){const {data,error}=await sb.from('faaliyetler').insert(u.sil).select().single();if(error){pnMsg('Geri alınamadı: '+error.message,u);return}F[u.sil.id]=data&&data.id?data:u.sil;PN.yeni=u.sil.id;ilKart();pnMsg('Kart geri getirildi.');return}
const er=await pnYaz(u.id,u.o);let e2=null,d2='';if(!er&&u.tk&&F[u.tk]){if(F[u.tk].updated_at!==u.tu)d2=' Takip kartı düzenlendiği için silinmedi.';else{const r=await sb.from('faaliyetler').delete().eq('id',u.tk);e2=r.error;if(!e2){delete F[u.tk];ilKart()}}}
if(er){pnMsg('Geri alınamadı: '+er.message,u);return}pnMsg(e2?'Geri alındı; takip kartı silinemedi: '+e2.message:'Geri alındı.'+d2);if(!er&&PN.id===u.id&&pnDlg.open&&!PN.dt)pdDol(F[u.id])}
// ---- Başlık: arama, ☰ menü, ← Pano ----
pnQ.oninput=()=>{clearTimeout(PN.qt);PN.qt=setTimeout(()=>{PN.q=norm(pnQ.value);PN.kq={};if(vPano.hidden)show('pano');else pnCiz()},150)};
const mnK=f=>{mnL.hidden=!f;mnB.setAttribute('aria-expanded',!!f);if(f){mCihaz.hidden=tCihaz.hidden;mRapor.hidden=tRapor.hidden;mStok.hidden=tStok.hidden;mYon.hidden=tRapor.hidden;const x=mnL.querySelector('button:not([hidden])');if(x)x.focus()}};
mnB.onclick=()=>mnK(mnL.hidden);mnL.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;mnK(0);show(b.dataset.v)};
mnL.onkeydown=e=>{const B=[...mnL.querySelectorAll('button:not([hidden])')],i=B.indexOf(document.activeElement);if(e.key==='Escape'){mnK(0);mnB.focus()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();B[(i+(e.key==='ArrowDown'?1:B.length-1))%B.length].focus()}};
document.addEventListener('click',e=>{if(!mnL.hidden&&!e.target.closest('.mnw'))mnK(0)});pGeri.onclick=()=>show('pano');
// ---- Filtre çubuğu ----
pnFu.innerHTML+=URN.map(u=>`<option value="${esc(u)}">${esc(URL_[u]||u)}</option>`).join('');pnFt.innerHTML+=Object.entries(FTUR).map(([v,l])=>`<option value="${v}">${l}</option>`).join('');
pnFB.onclick=()=>{pnF.hidden=!pnF.hidden;pnFB.setAttribute('aria-expanded',!pnF.hidden);if(!pnF.hidden)pnKl.innerHTML=Object.values(KU).sort(byAd).map(k=>`<option value="${esc(k.ad)}">`).join('')};
const pnFo=()=>{PN.ur=pnFu.value;PN.tu=pnFt.value;PN.ku=norm(pnFk.value);if(pnFb.checked&&!PN.bn&&PN.so&&PN.so!==ben())PN.so='';PN.bn=pnFb.checked;PN.bk=0;pnCiz()};[pnFu,pnFt,pnFb].forEach(x=>x.onchange=pnFo);pnFk.oninput=pnFo;
pnFx.onclick=()=>{pnFu.value=pnFt.value=pnFk.value='';pnFb.checked=false;PN.so='';pnFo()};
// B-202: yönetici panelinden "yalnız bu kişi" (PN.so); çip tıklanınca kalkar
pnSo.onclick=()=>{PN.so='';PN.bk=0;pnCiz()};
// ---- Yazıp ekle: kayit.js formu; Enter → önizleme (coz), ikinci Enter/Kaydet → ekle. Tur 3: dokunmatikte (yDok) Enter yeni satır, kayıt yalnız Ekle/Kaydet düğmesiyle ----
const yBoy=()=>{yM.style.height='auto';yM.style.height=Math.max(52,Math.min(yM.scrollHeight+2,innerHeight*.4))+'px'},yAc=()=>{if(!yM.value.trim()){yM.focus();return}clearTimeout(KY.tm);kyCoz();yDet.hidden=false;yOnz.hidden=true};
yM.addEventListener('input',()=>{yBoy();if(!yM.value.trim()&&!yDet.hidden&&!yKu.value&&!yKi.value){yDet.hidden=true;yOnz.hidden=false}});
yM.addEventListener('keydown',k=>{if(k.key==='Enter'&&!k.shiftKey&&!k.ctrlKey&&!k.metaKey&&!yDok()){k.preventDefault();if(yDet.hidden)yAc();else yKay.click()}else if(k.key==='Escape'&&!yDet.hidden){k.preventDefault();yVaz.click()}});
yOnz.onclick=yAc;yVaz.onclick=()=>{kySifir();yDet.hidden=true;yOnz.hidden=false;yBoy();yM.focus()};
{const k0=yKay.onclick;yKay.onclick=async()=>{const n=KY.son;await k0();if(KY.son&&KY.son!==n){const f=F[KY.son];yDet.hidden=true;yOnz.hidden=false;yBoy();if(f){PN.yeni=f.id;(KY.sonL||[f.id]).forEach(i=>{const g=F[i];if(g&&!pAc(g))PN.ac[pSo(g.sorumlu)]=true});yOkM.textContent+=` Kart: ${f.sorumlu||'Atanmamış'} · ${pAc(f)?'açık':'Tamamlanan'}.`}pnCiz();if(!vPano.hidden)yM.focus()}}}
// ---- Detay paneli ----
pdTu.innerHTML=Object.entries(FTUR).map(([v,l])=>`<option value="${v}">${l}</option>`).join('');
const pdKiY=()=>{pdKi.disabled=!PN.ku_;pdKi.placeholder=PN.ku_?'Kişi ara ya da ekle':'Önce kurum seçin'};
// Tur 7: ek kişiler (faaliyet_kisileri) salt-okunur; tablo yoksa/eşleşme yoksa gizli. Harita yüklemediyse bir kez yüklenir; ekranda seçili kişi/kurum (PN.ki_/PN.ku_) değişince yenilenir, kurumla tutarsız ek kişi gösterilmez
function pdKiEk(f){let e=document.getElementById('pdKiE');if(!e){e=document.createElement('div');e.id='pdKiE';e.className='stats';pdKi.parentNode.appendChild(e)}const hm=typeof HM!=='undefined',o=f&&PN.id===f.id,ki=o?PN.ki_:f&&f.kisi_id,ku=o?PN.ku_:f&&f.kurum_id,kk=typeof kyKk==='function'?kyKk:x=>x,L=ku?(hm&&f&&HM.FK[f.id]||[]).filter((i,n,a)=>i!==ki&&KI[i]&&a.indexOf(i)===n&&(!KI[i].kurum_id||kk(KI[i].kurum_id)===kk(ku))):[];e.hidden=!L.length;e.innerHTML=L.length?'Ek kişiler: '+L.map(i=>`<span class="pkiE">${esc(KI[i].ad)}${f?`<button type="button" class="pkiX" data-k="${esc(i)}" aria-label="${esc(KI[i].ad)} ek kişisini çıkar" title="Çıkar">×</button>`:''}</span>`).join(', '):'';e.onclick=ev=>{const b=ev.target.closest('.pkiX');if(b&&f)pdKiSil(f.id,b.dataset.k,b)};if(hm&&f&&HM.fk===null&&typeof hmFkY==='function')hmFkY().then(()=>{if(PN.id===f.id&&HM.fk)pdKiEk(F[f.id]||f)})}
function pdKuS(id){const k=KU[id],f=F[PN.id];PN.ku_=k?id:null;pdKu.value=k?k.ad:'';if(PN.ki_&&KI[PN.ki_]&&KI[PN.ki_].kurum_id!==PN.ku_){PN.ki_=null;pdKi.value=''}PN.dt=true;pdKiY();pdKiEk(f);
if(k&&f&&pIlU(f,id))pdEr.textContent=`Uyarı: il adayı (${pA(f,'il')}) seçilen kurumun iliyle (${k.il}) uyuşmuyor; kart kontrol listesinde kalır.`}
const pdKuX=()=>{PN.ku_=null;PN.dt=true;if(PN.ki_){PN.ki_=null;pdKi.value='';pdEr.textContent='Kurum kaldırıldı; kişi bağlantısı da kaldırılacak.'}pdKiY();pdKiEk(F[PN.id])};
function pdKiS(id){const p=KI[id];PN.ki_=p?id:null;pdKi.value=p?p.ad:'';PN.dt=true;pdKiEk(F[PN.id])}
const pdUrC=()=>{pdUr.innerHTML=URN.map(u=>`<button type="button" class="chip" aria-pressed="${PN.us.has(u)}" data-u="${esc(u)}">${esc(URL_[u]||u)}</button>`).join('')};
pdUr.onclick=e=>{const b=e.target.closest('[data-u]');if(!b)return;const u=b.dataset.u;PN.us.has(u)?PN.us.delete(u):PN.us.add(u);PN.dt=true;pdUrC()};
// Tur 3: "Birlikte" (ekip, migration 016) çipleri: sorumlu dışındaki kişiler, çoklu seçim. Satırda ekip anahtarı yoksa (eski şema) gizli ve alan gönderilmez
const pdEkW=document.createElement('div');pdEkW.className='lab';pdEkW.innerHTML='Birlikte gidilen<div class="ycip" id="pdEk" role="group" aria-label="Birlikte gidilen"></div>';pdSo.closest('.two').after(pdEkW);PN.ek=new Set();
const pdEkC=()=>{const s=pdSo.value;pdEkW.querySelector('.ycip').innerHTML=SOR.filter(x=>x!==s).map(x=>`<button type="button" class="chip" data-e="${esc(x)}" aria-pressed="${PN.ek.has(x)}">${esc(x)}</button>`).join('')};
pdEkW.onclick=e=>{const b=e.target.closest('[data-e]');if(!b)return;const x=b.dataset.e;PN.ek.has(x)?PN.ek.delete(x):PN.ek.add(x);PN.dt=true;pdEkC()};pdSo.addEventListener('change',()=>{PN.ek.delete(pdSo.value);pdEkC()});
combo({inp:pdKu,box:pdKuL,clear:pdKuX,pick:pdKuS,
extra:`<select aria-label="Kurum türü">${Object.entries(TUR).map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select><select aria-label="Kurumun ili" class="yil"><option value="">İl seçin</option>${ILLER.map(n=>`<option>${n}</option>`).join('')}</select>`,
src:q=>{if(q.length<2)return{items:[],msg:'Aramak için en az 2 harf yazın.'};const L=Object.values(KU).filter(k=>norm(k.ad).includes(q)).sort(byAd);
return{items:L.slice(0,8).map(k=>({id:k.id,t:k.ad,s:k.il+' · '+(TUR[k.tur]||k.tur)})),msg:L.length?'':'Eşleşen kurum yok.',add:!L.some(k=>norm(k.ad)===q)}},
add:async(v,box)=>{const ss=box.querySelectorAll('select'),il=ss[1].value;if(!il)return'Kurumun ilini seçin.';const {data,error}=await sb.from('kurumlar').insert({il,ad:v,tur:ss[0].value}).select().single();
if(error&&error.code==='23505'){const r=await sb.from('kurumlar').select('*').eq('il',il);if(r.data)r.data.forEach(k=>KU[k.id]=k);const m=Object.values(KU).find(k=>k.il===il&&norm(k.ad)===norm(v));if(!m)return'Bu ilde aynı adlı kurum zaten var.';pdKuS(m.id);return}
if(error)return'Eklenemedi: '+(error.code==='23514'?'Kurum adı en fazla 200 karakter olabilir.':error.message);KU[data.id]=data;pdKuS(data.id)}});
combo({inp:pdKi,box:pdKiL,clear:()=>{PN.ki_=null;PN.dt=true;pdKiEk(F[PN.id])},pick:pdKiS,extra:'<input placeholder="Unvan / bölüm (isteğe bağlı)" aria-label="Unvan">',
src:q=>{if(!PN.ku_)return{items:[],msg:'Önce kurum seçin.'};let L=Object.values(KI).filter(p=>p.kurum_id===PN.ku_);const n=L.length;if(q.length>=2)L=L.filter(p=>norm(p.ad).includes(q));
return{items:L.sort(byAd).slice(0,12).map(p=>({id:p.id,t:p.ad,s:p.unvan||ROL[p.rol]||''})),msg:!n?'Bu kurumda kayıtlı kişi yok.':L.length?'':'Eşleşen kişi yok.',add:q.length>=2&&!L.some(p=>norm(p.ad)===q)}},
add:async(v,box)=>{if(!PN.ku_)return'Önce kurum seçin.';const u=box.querySelector('input').value.trim();const {data,error}=await sb.from('kisiler').insert({kurum_id:PN.ku_,ad:v,unvan:u||null}).select().single();
if(error)return'Eklenemedi: '+error.message;KI[data.id]=data;pdKiS(data.id)}});
const pdSl0=()=>{clearTimeout(PN.st);PN.sl=false;pdSil.textContent='Sil';pdSil.classList.remove('danger')};
function pnAc(id){const f=F[id];if(!f)return;if(vPano.hidden)show('pano');if(pnDlg.open&&PN.id!==id&&PN.dt&&!confirm('Kaydedilmemiş değişiklikler silinsin mi?'))return;
if(!pnDlg.open)PN.fo=id;pdDol(f);if(!pnDlg.open)pnDlg.showModal();pdOz.focus()}
function pdDol(f){PN.id=f.id;PN.ua=f.updated_at;PN.s0=JSON.parse(JSON.stringify(f));PN.dt=false;PN.ki=null;PN.kY=null;pdSl0();pdBa.textContent=pBas(f);pdOz.value=f.ozet||'';pdDu.value=f.durum||'gerceklesti';
pdSo.innerHTML=(pSo(f.sorumlu)?'':'<option value="">Atanmamış</option>')+SOR.map(s=>`<option>${s}</option>`).join('');pdSo.value=pSo(f.sorumlu);pdTu.value=f.tur||'ziyaret';
PN.ku_=f.kurum_id||null;PN.ki_=f.kisi_id||null;pdKu.value=pKu(f);pdKi.value=pKi(f);pdKuL.hidden=pdKiL.hidden=true;pdKiY();pdKiEk(f);PN.us=new Set(f.urunler||[]);pdUrC();PN.ek=new Set(fEk(f));pdEkW.hidden=!('ekip' in f);pdEkC();
pdPl.value=pTr(f.planlanan_tarih);pdGe.value=pTr(f.gerceklesen_tarih);pdSn.value=f.sonraki_adim||'';pdTk.value=f.takip_tarihi||'';pdNo.value=f.notlar||'';
const h=!!f.ham_metin&&f.ham_metin.trim()!==(f.ozet||'').trim();pdHw.hidden=!h;pdHm.textContent=h?f.ham_metin:'';
const a=pAc(f);pdTm.hidden=pdTkW.hidden=!a;pdTkC.checked=!!f.sonraki_adim;pdYT.hidden=a||!f.sonraki_adim||pTkV(f);pdYT.disabled=false;pdYT.textContent='Takip kartı aç';
const u=!!f.kaynak_url&&/^https:\/\/trello\.com\//.test(f.kaynak_url);pdLk.hidden=!u;if(u)pdLk.href=f.kaynak_url;else pdLk.removeAttribute('href');
pdMt.textContent=[f.kaynak==='trello'?'Trello aktarımı':'',f.created_at?'Oluşturulma: '+new Date(f.created_at).toLocaleDateString('tr-TR'):''].filter(Boolean).join(' · ');pdEr.textContent='';pdFsD(f);pdOnr(f);pdGec(f)}
// B-205 Fırsat bölümü: satırda sütun yoksa (eski şema) gizli; aşama boşsa kapalı. Kayıp nedeni yalnız "kaybedildi"de görünür.
pdFa.insertAdjacentHTML('beforeend',Object.entries(FAS).map(([v,l])=>`<option value="${v}">${l}</option>`).join(''));
const pdFsO_=()=>{const a=pdFa.value;pdFkW.hidden=a!=='kaybedildi';const t=fsTl(fsP(pdFt.value));pdFsO.textContent=a?'· '+FAS[a]+(t?' · '+t:''):''};
function pdFsD(f){const v='firsat_asama' in f;pdFs.hidden=!v;if(!v)return;pdFa.value=FAS[f.firsat_asama]?f.firsat_asama:'';pdFt.value=fsG(f.tahmini_tutar);
pdFtt.value=pTr(f.teklif_tarihi);pdFit.value=pTr(f.ihale_tarihi);pdFr.value=f.rakip||'';pdFkn.value=f.kayip_nedeni||'';pdFs.open=!!pdFa.value;pdFsO_()}
pdFa.addEventListener('change',()=>{pdFsO_();if(pdFa.value)pdFs.open=true});pdFt.addEventListener('input',pdFsO_);
// Fırsat farkı r'ye eklenir; geçersiz tutar → false (hata gösterilir)
function pdFsF(f,o,r,s){if(!('firsat_asama' in f))return true;const a=pdFa.value||null,n=fsP(pdFt.value);
if(n!==null&&!(n>=0&&n<1e11)){pdFs.open=true;pdEr.textContent='Tahmini tutar geçersiz: 0 veya pozitif bir sayı yazın (örn. 250.000 ya da 250.000,50).';return false}
s('firsat_asama',a);if(pV('tahmini_tutar',o.tahmini_tutar)!==n)r.tahmini_tutar=n;s('teklif_tarihi',pdFtt.value||null);s('ihale_tarihi',pdFit.value||null);s('rakip',pdFr.value.trim()||null);
s('kayip_nedeni',a==='kaybedildi'?pdFkn.value.trim()||null:null);return true}
// Başka ekrandan (realtime) değişen ya da silinen açık kart: düzenleme yoksa panel yenilenir
function pdTaze(){if(!pnDlg.open||!PN.id)return;const f=F[PN.id];if(!f){pdEr.textContent="Bu kart başka bir ekranda silindi.";return}if(PN.dt||f.updated_at===PN.ua)return;if(PN.ki||pdDg.contains(document.activeElement))return;const a=document.activeElement&&document.activeElement.id;pdDol(f);const x=a&&document.getElementById(a);if(x&&pnDlg.contains(x))x.focus()}
// Değişen alanlar; kurum/kişi metni listeden seçilmemişse null (hata gösterilir)
// Karşılaştırma açılış anı görüntüsüyle (PN.s0); aynı alan uzakta da değiştiyse üzerine yazmadan önce sorulur
function pdFark(){const f=F[PN.id];if(!f)return null;const o=PN.s0||f;if(!PN.ku_&&PN.ki_){PN.ki_=null;pdKi.value=''}if(pdKu.value.trim()&&!PN.ku_||pdKi.value.trim()&&!PN.ki_){pdEr.textContent='Kurum/kişiyi listeden seçin, "+ Yeni ekle" ile ekleyin ya da alanı boşaltın.';return null}
const r={},s=(k,v)=>{if((o[k]??null)!==v)r[k]=v},d=(k,el)=>{if(el.value!==pTr(o[k]))r[k]=el.value?isoGun(el.value):null};
s('ozet',pdOz.value.trim()||null);s('durum',pdDu.value);s('sorumlu',pdSo.value||null);s('tur',pdTu.value);s('kurum_id',PN.ku_);s('kisi_id',PN.ki_);
const U=[...PN.us];if(U.slice().sort().join('|')!==(o.urunler||[]).slice().sort().join('|'))r.urunler=U;if('ekip' in f){const E=[...PN.ek].filter(x=>SOR.includes(x)&&x!==(pdSo.value||null));if(E.slice().sort().join('|')!==fEk(o).slice().sort().join('|')||(o.sorumlu||null)!==(pdSo.value||null)&&(o.ekip||[]).includes(pdSo.value))r.ekip=E.length?E:null}d('planlanan_tarih',pdPl);d('gerceklesen_tarih',pdGe);
s('sonraki_adim',pdSn.value.trim()||null);s('takip_tarihi',pdTk.value||null);s('notlar',pdNo.value.trim()||null);if(!pdFsF(f,o,r,s))return null;
// Elle bağlanan kurum/kişi bekleyen öneriyi kapatır
if('dogrulama_notu' in f){const p=pOn(f);let n=f.dogrulama_notu;if(r.kurum_id&&p.includes('kurum'))n=pIzE(n,'kurum onaylandı',KU[r.kurum_id].ad);if(r.kisi_id&&p.includes('kisi'))n=pIzE(n,'kişi onaylandı',KI[r.kisi_id].ad);
if(n!==f.dogrulama_notu){r.dogrulama_notu=n;if(!pOn({...f,...r}).length)r.dogrulama_gerekli=false}}const C=Object.keys(r).filter(k=>PDL[k]&&pV(k,f[k])!==pV(k,o[k])&&pV(k,f[k])!==pV(k,r[k]));
if(C.length&&!confirm('Bu alan başka biri tarafından değiştirildi: '+C.map(k=>PDL[k]).join(', ')+'. Üzerine yazılsın mı?')){pdEr.textContent='Kaydedilmedi. Güncel hali görmek için kartı kapatıp yeniden açın.';return null}return r}
pdF.onsubmit=async e=>{e.preventDefault();pdEr.textContent='';const r=pdFark();if(!r)return;if(!Object.keys(r).length){PN.dt=false;pnDlg.close();return}
// KVKK: yalnız değişen metin alanları denetlenir (onay, engel değil)
if(!kvOk(r.ozet,r.notlar,r.sonraki_adim)){pdEr.textContent='Kaydedilmedi; hasta bilgisini çıkarıp yeniden deneyin.';return}
pdKy.disabled=true;const er=await pnYaz(PN.id,r);pdKy.disabled=false;if(er){pdEr.textContent='Kaydedilemedi: '+fsE(er);return}PN.dt=false;pnMsg('Kaydedildi.');pnDlg.close()};
pdF.addEventListener('input',e=>{if(e.target!==pdKu&&e.target!==pdKi&&!e.target.closest('#pdDg'))PN.dt=true});pdF.addEventListener('change',e=>{if(e.target.tagName==='SELECT'&&!e.target.closest('.cbl,#pdDg'))PN.dt=true});
pdTm.onclick=()=>pnTm(PN.id,pdTkC.checked);
pdYT.onclick=async()=>{const f=F[PN.id];if(!f||pTkV(f)){pdYT.hidden=true;return}pdYT.disabled=true;const x=await pnTkA(f);if(x&&x.id){pdYT.hidden=true;pnMsg('Takip kartı açıldı.')}else{pdYT.disabled=false;pdEr.textContent='Takip kartı açılamadı: '+x}};
// Sil: iki adımlı (ilk tıklamadan sonraki 700 ms yok sayılır, onay 4 sn sonra düşer); silinen satır 10 sn geri alınabilir
pdSil.onclick=async()=>{const t=Date.now();if(pdSil.disabled)return;if(!PN.sl){PN.sl=t;pdSil.textContent='Silmek için tekrar tıklayın';pdSil.classList.add('danger');clearTimeout(PN.st);PN.st=setTimeout(pdSl0,4e3);return}if(t-PN.sl<700)return;clearTimeout(PN.st);
const id=PN.id,o=JSON.parse(JSON.stringify(F[id]||{}));pdSil.disabled=true;const {error}=await sb.from('faaliyetler').delete().eq('id',id);pdSil.disabled=false;if(error){pdSl0();pdEr.textContent='Silinemedi: '+error.message;return}
delete F[id];PN.dt=false;PN.fo=null;pnDlg.close();pnMsg('Kart silindi.',o.id?{sil:o}:null);ilKart()};
const pdKapat=()=>{if(PN.dt&&!confirm('Kaydedilmemiş değişiklikler silinsin mi?'))return;PN.dt=false;pnDlg.close()};
pdX.onclick=pdKapat;pnDlg.addEventListener('cancel',e=>{e.preventDefault();pdKapat()});pnDlg.addEventListener('click',e=>{if(e.target===pnDlg)pdKapat()});
pnDlg.addEventListener('close',()=>{if(pnDlg.open||!PN.id&&!PN.fo)return;const id=PN.fo;PN.id=null;PN.fo=null;pnCiz();const x=id&&pnC.querySelector(`[data-id="${id}"]`);if(x)x.focus();else pnQ.focus()});
// Kurum geçmişi: aynı kurumun son 10 faaliyeti (tıkla → o kart)
function pdGec(f){pdGc.innerHTML='';if(!f.kurum_id){pdGc.innerHTML='<span class="stats">Kurum bağlı değil.</span>';return}
const L=Object.values(F).filter(g=>g.kurum_id===f.kurum_id&&g.id!==f.id).sort((a,b)=>(fTar(b)||'').localeCompare(fTar(a)||''));if(!L.length){pdGc.innerHTML='<div class="durum bos">Bu kurumda başka kayıt yok.</div>';return}
L.slice(0,10).forEach(g=>{const e=document.createElement('div'),d=fTar(g);e.className='fti';e.tabIndex=0;e.setAttribute('role','button');
e.innerHTML=`<div class="meta"><span>${d?new Date(d).toLocaleDateString('tr-TR'):''}</span><span class="pill">${esc(FTUR[g.tur]||g.tur)}</span>${pAc(g)?'<span class="pill today">Açık</span>':''}${g.sorumlu?`<span>${esc(g.sorumlu)}</span>`:''}</div><div class="ftx"></div>`;
e.querySelector('.ftx').textContent=pBas(g);e.onclick=()=>pnAc(g.id);e.onkeydown=k=>{if(k.key==='Enter')pnAc(g.id)};pdGc.appendChild(e)});
if(L.length>10)pdGc.insertAdjacentHTML('beforeend',`<span class="stats">+${L.length-10} eski kayıt (aramadan bulunur)</span>`)}
// ---- Öneri onayı ----
function pdOnr(f){if(f.dogrulama_gerekli!==true){pdDg.hidden=true;pdDg.innerHTML='';return}pdDg.hidden=false;const p=pOn(f),N=pM(f.dogrulama_notu).filter(s=>!s.startsWith('[')&&!/^(kurum|kişi) aday/i.test(s)&&!/^KVKK/i.test(s)&&!/^il varsay/i.test(s));
let h='<b>Kontrol gerekli</b>';
if(p.includes('kurum')){const a=pA(f,'kurum'),il=pA(f,'il');let c=coz(a,{KU,KI:{}}).kurum;if(!c.length)c=Object.values(KU).filter(k=>norm(k.ad).includes(norm(a))).map(k=>k.id);
c=c.filter(i=>KU[i]).sort((x,y)=>(!!il&&norm(KU[y].il)===norm(il))-(!!il&&norm(KU[x].il)===norm(il))).slice(0,3);
h+=`<div class="pdo"><span>Kurum: <b>${esc(a)}</b>?</span>${c.map(i=>`<button type="button" class="b" data-o="ku" data-id="${i}">Bağla: ${esc(KU[i].ad)} <small>${esc(KU[i].il)}</small></button>`).join('')}<button type="button" class="b" data-o="kub">${c.length?'Başka kurum…':'Kurum seç / ekle'}</button><button type="button" class="b" data-o="kuy">Yoksay</button></div>`}
if(p.includes('kisi')){const a=pA(f,'kişi');h+=`<div class="pdo"><span>Kişi adayı: <b>${esc(a)}</b></span>${f.kurum_id?'<button type="button" class="b" data-o="ki">Kişi olarak kaydet</button>':'<span class="pdn">Önce kurumu bağlayın.</span>'}<button type="button" class="b" data-o="kiy">Yoksay</button></div><div id="pdKs"></div>`}
if(p.includes('il')){const V=pM(f.dogrulama_notu).filter(s=>/^il varsay/i.test(s)),k=KU[f.kurum_id],u=pIlU(f);h+=`<div class="pdo"><span>${V.length?esc(V.join(' · ')):'İl varsayımı'}${u?` · il adayı <b>${esc(pA(f,'il'))}</b>, kurumun ili <b>${esc(k.il)}</b>`:''}</span><button type="button" class="b" data-o="il">İl varsayımı doğru</button></div>`}
if(p.includes('kvkk'))h+='<div class="pdo"><span>KVKK: metinde hasta bilgisi olmadığını kontrol edin.</span><button type="button" class="b" data-o="kv">Kontrol ettim</button></div>';
if(!p.length)h+='<div class="pdo"><span class="pdn">Bekleyen öneri yok.</span><button type="button" class="b" data-o="ok">Doğrulandı</button></div>';
if(N.length)h+=`<div class="pdn">${N.map(esc).join(' · ')}</div>`;pdDg.innerHTML=h;if(PN.ki&&p.includes('kisi'))pdKsC(f)}
// Kişi kaydı: aynı kurumda benzer kişi varsa önce seçtirilir; yeni kişi yalnız açık onayla eklenir
const pKiT=a=>a.replace(/\s+(hoca|hocam|hocamız|hanım|bey)\b.*$/i,'').trim(),
pBz=(kid,a)=>{const w=czW(a).filter(x=>x.length>=3);return Object.values(KI).filter(p=>p.kurum_id===kid&&(w.some(x=>czW(p.ad).some(y=>y===x||y.length>=4&&x.length>=4&&(y.startsWith(x)||x.startsWith(y))))||norm(p.ad).includes(norm(pKiT(a)))))};
function pdKsC(f){const x=document.getElementById('pdKs');if(!x)return;const a=pA(f,'kişi'),B=pBz(f.kurum_id,a);
x.innerHTML=`<div class="cdg">${B.length?`<span class="pdn">Bu kurumda benzer kişi var; aynı kişiyse seçin:</span><div class="pdo">${B.map(p=>`<button type="button" class="b" data-o="kis" data-id="${p.id}">${esc(p.ad)}${p.unvan?` <small>${esc(p.unvan)}</small>`:''}</button>`).join('')}</div>`:''}
<div class="two"><label>Ad<input id="pdKsA" maxlength="200"></label><label>Unvan<input id="pdKsU" maxlength="200" placeholder="İsteğe bağlı"></label></div><div class="row"><button type="button" class="b" data-o="kix">Vazgeç</button><span class="sp"></span><button type="button" class="b p" data-o="kin">${B.length?'Farklı kişi, yeni kaydet':'Yeni kişi olarak kaydet'}</button></div></div>`;
document.getElementById('pdKsA').value=pKiT(a)}
async function pdOy(r,m){const f=F[PN.id];if(!f)return;const v={...f,...r};if(!pOn(v).length)r.dogrulama_gerekli=false;const er=await pnYaz(f.id,r);if(er){pdEr.textContent='Kaydedilemedi: '+er.message;return}
const n=F[f.id];PN.ki=null;pdOnr(n);pdGec(n);if('kurum_id' in r){PN.ku_=n.kurum_id;pdKu.value=pKu(n);pdKiY()}if('kisi_id' in r){PN.ki_=n.kisi_id;pdKi.value=pKi(n)}if('kurum_id' in r||'kisi_id' in r)pdKiEk(n);pnMsg(m)}
pdDg.onclick=async e=>{const b=e.target.closest('[data-o]');if(!b||b.disabled)return;const f=F[PN.id];if(!f)return;const o=b.dataset.o,n=f.dogrulama_notu;b.disabled=true;
try{if(o==='ku'){const k=KU[b.dataset.id];if(k&&pIlU(f,k.id)&&!confirm(`İl adayı (${pA(f,'il')}) kurumun iliyle (${k.il}) uyuşmuyor. Yine de bağlansın mı?`))return;if(k)await pdOy({kurum_id:k.id,dogrulama_notu:pIzE(n,'kurum onaylandı',k.ad)},'Kurum bağlandı.')}
else if(o==='kub'){pdKu.value=pA(f,'kurum');pdKu.focus();pdKu.dispatchEvent(new Event('input'))}
else if(o==='kuy')await pdOy({dogrulama_notu:pIzE(n,'kurum yoksayıldı',pA(f,'kurum'))},'Kurum önerisi yoksayıldı.');
else if(o==='kiy')await pdOy({dogrulama_notu:pIzE(n,'kişi yoksayıldı',pA(f,'kişi'))},'Kişi önerisi yoksayıldı.');
else if(o==='il')await pdOy({dogrulama_notu:pIzE(n,'il varsayımı onaylandı',pA(f,'il')||(KU[f.kurum_id]||{}).il)},'İl varsayımı onaylandı.');
else if(o==='kv')await pdOy({dogrulama_notu:pIzE(n,'KVKK kontrol edildi')},'KVKK kontrolü kaydedildi.');
else if(o==='ok')await pdOy({dogrulama_notu:pIzE(n,'doğrulandı: diger'),dogrulama_gerekli:false},'Doğrulandı.');
else if(o==='ki'){PN.ki=1;pdKsC(f);const x=document.getElementById('pdKsA');if(x)x.focus()}
else if(o==='kix'){PN.ki=null;pdOnr(f)}
else if(o==='kis'){const p=KI[b.dataset.id];if(p&&p.kurum_id===f.kurum_id)await pdOy({kisi_id:p.id,dogrulama_notu:pIzE(n,'kişi onaylandı',p.ad)},'Kişi bağlandı.')}
else if(o==='kin'){const ad=document.getElementById('pdKsA').value.trim(),un=document.getElementById('pdKsU').value.trim();if(!ad){pdEr.textContent='Kişi adını yazın.';return}if(!f.kurum_id){pdEr.textContent='Önce kurumu bağlayın.';return}
// Kişi eklendi ama bağlama başarısız olduysa tekrar denemede aynı kişi kullanılır (PN.kY)
let p=PN.kY&&PN.kY.f===f.id&&PN.kY.k===f.kurum_id&&norm(PN.kY.ad)===norm(ad)&&KI[PN.kY.id];
if(!p){const {data,error}=await sb.from('kisiler').insert({kurum_id:f.kurum_id,ad,unvan:un||null}).select().single();if(error){pdEr.textContent='Kişi eklenemedi: '+error.message;return}KI[data.id]=data;p=data;PN.kY={f:f.id,k:f.kurum_id,ad,id:data.id}}
await pdOy({kisi_id:p.id,dogrulama_notu:pIzE(n,'kişi onaylandı',p.ad)},'Kişi kaydedildi ve bağlandı.');if(F[f.id]&&F[f.id].kisi_id===p.id)PN.kY=null}}finally{b.disabled=false}};
// İlk çizim (start() bu dosyadan önce çalışmış olabilir)
pnCiz();
// Tur 10: ek kişiyi karttan çıkar (faaliyet_kisileri delete, RLS "izinli siler"); başarıda HM.FK yerelde güncellenir, hata detayda gösterilir
async function pdKiSil(fid,k,b){const p=KI[k];if(!confirm(`${p?p.ad:'Bu kişi'} bu karttan çıkarılsın mı?`))return;if(b)b.disabled=true;
const {data,error}=await sb.from('faaliyet_kisileri').delete().eq('faaliyet_id',fid).eq('kisi_id',k).select(),au=PN.id===fid,ee=error||(!data||!data.length?{message:'çıkarılamadı (yetki)'}:null);if(ee){if(b)b.disabled=false;const em='Ek kişi çıkarılamadı: '+(error&&typeof fsE==='function'?fsE(error):ee.message);if(au)pdEr.textContent=em;else pnMsg(em);return}
if(typeof HM!=='undefined'){HM.FK[fid]=(HM.FK[fid]||[]).filter(i=>i!==k);if(typeof hmRen==='function')hmRen()}if(au&&PN.id===fid){pdEr.textContent='';pdKiEk(F[fid])}pnMsg((p?p.ad:'Ek kişi')+' karttan çıkarıldı.')}
// Tur 10: çevrimdışı kuyruk (kayit.js vbKuyruk) panoda: yalnız bu kullanıcının öğeleri, sorumlu sütununda salt-okunur "Gönderilmedi" kartları; F'ye eklenmez
function pKq(){let a=[];try{a=JSON.parse(localStorage.getItem('vbKuyruk')||'[]')}catch(e){}const u=me.textContent;return Array.isArray(a)?a.filter(x=>x&&x.s&&u&&x.u===u):[]}
function pKqK(x){const s=x.s,e=document.createElement('div'),t=(s.ozet||(s.ham_metin||'').split('\n')[0]||'').trim()||FTUR[s.tur]||'Kayıt',km=[(KU[s.kurum_id]||{}).ad,(KI[s.kisi_id]||{}).ad].filter(Boolean).join(' · ');
e.className='card pk pkq';e.tabIndex=0;e.setAttribute('role','button');e.dataset.q=x.id;e.title='Cihazda bekliyor; bağlantı gelince gönderilir. Kayıt ekranına git';
e.innerHTML=`<div class="tt">${esc(t.length>140?t.slice(0,140)+'…':t)}</div>${km?`<div class="pkm">${esc(km)}</div>`:''}<div class="meta"><span class="pill late">Gönderilmedi</span>${typeof kyPE==='function'&&kyPE(x)?`<span class="pill">${esc(kyPE(x))}</span>`:''}${x.h?`<span class="stats">${esc(x.h)}</span>`:''}</div>`;
const g=()=>show('kayit');e.onclick=g;e.onkeydown=k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();g()}};return e}
{const st=document.createElement('style');st.textContent='.pk.pkq{border:1px dashed var(--y);background:transparent;opacity:.9;cursor:pointer}.pkiX{border:0;background:none;color:var(--mut);cursor:pointer;font-weight:700;padding:0 6px;min-width:24px;min-height:24px}.pkiX:hover{color:var(--r,#c00)}';document.head.appendChild(st)}
{const r=()=>{if(!vPano.hidden)pnRen();if(typeof rpRen==='function'&&!vRapor.hidden)rpRen()};addEventListener('vbKuyruk',r);addEventListener('storage',e=>{if(!e.key||e.key==='vbKuyruk')r()})}
