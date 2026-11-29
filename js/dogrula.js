// B-104 Doğrulama kuyruğu: Trello'dan aktarılan dogrulama_gerekli=true faaliyetler gruplanır, toplu ama seçmeli onaylanır.
// Not ayrıştırma: dogrulama_notu '; ' (eski ' | ') ve satırla ayrılmış maddeler; '[...]' satırları bu ekranın bıraktığı izlerdir.
// Toplu yazım: aynı değeri alacak kayıtlar tek .update().in('id',ids) ile (not kayıt başına farklı olduğundan nota göre gruplanır). Son toplu işlem 30 sn geri alınabilir.
// Eski şema (tablo/sütun yok): sekme gizli kalır. KVKK: metinler yalnız esc/textContent ile basılır.
const DG={R:{},ok:null,ld:null,v:'kurum',p:1,o:new Set(),x:new Set(),eg:null,ku:null,u:null,tm:null,cz:null},
DGC='id,tur,durum,planlanan_tarih,gerceklesen_tarih,created_at,kurum_id,kisi_id,sorumlu,ozet,ham_metin,dogrulama_gerekli,dogrulama_notu',
DGV={kurum:'Kurum adayı',il:'İl varsayımı',kvkk:'KVKK kontrolü',kisi:'Kişi adayı',diger:'Diğer notlar'},
dgM=n=>(n||'').split(/\s*[;|]\s*|\n/).map(s=>s.trim()).filter(Boolean),dgIz=(f,t)=>dgM(f.dogrulama_notu).some(s=>s.startsWith('['+t)),
dgA=(f,t)=>{const r=new RegExp('^'+t+' aday[ıi]:\\s*(.+)$','i');for(const s of dgM(f.dogrulama_notu)){const m=s.match(r);if(m)return m[1].trim()}return''},
dgAdd=(n,t,v)=>(n?n+'\n':'')+`[${t}: ${v?v+', ':''}${me.textContent||'?'}, ${ymd(new Date())}]`,
dgD=f=>(f.gerceklesen_tarih||f.planlanan_tarih||f.created_at||'').slice(0,10),
// Kayıt hangi görünümlerde bekliyor (iz bırakılmışsa o görünümden düşer; hepsi bitmiş ama kayıt kuyruktaysa "diger"e düşer)
dgK=f=>{const m=dgM(f.dogrulama_notu),r=[];if(dgA(f,'kurum')&&!dgIz(f,'kurum onaylandı'))r.push('kurum');if(m.some(s=>/^il varsay/i.test(s))&&!dgIz(f,'il varsayımı onaylandı'))r.push('il');
if(m.some(s=>/^KVKK/i.test(s))&&!dgIz(f,'KVKK kontrol edildi'))r.push('kvkk');if(dgA(f,'kişi'))r.push('kisi');if(!r.length)r.push('diger');const q=r.filter(v=>!dgIz(f,'doğrulandı: '+v+','));return q.length||dgIz(f,'doğrulandı: diger,')?q:['diger']},
// İl adayı seçilen kurumun ilinden farklı mı; grubun il adayı dağılımı
dgUy=(f,il)=>{const a=dgA(f,'il');return!!a&&!!il&&norm(a)!==norm(il)},
dgIlD=L=>{const c={};L.forEach(f=>{const a=dgA(f,'il')||'belirsiz';c[a]=(c[a]||0)+1});return Object.keys(c).sort((a,b)=>c[b]-c[a]).map(k=>k+' '+c[k]).join(', ')},
dgOz=f=>{const t=f.ozet||f.ham_metin||'';return t.length>140?t.slice(0,140)+'…':t};
async function dgYk(){if(DG.ld)return DG.ld;DG.ld=(async()=>{const A=[];let a=0,er=null;
for(;;){const {data,error}=await sb.from('faaliyetler').select(DGC).eq('dogrulama_gerekli',true).order('created_at').order('id').range(a,a+999);if(error){er=error;break}A.push(...data);if(data.length<1000)break;a+=1000}
if(er){const eski=/faaliyetler|dogrulama|schema cache|does not exist|column/i.test(er.message||'');DG.ok=false;tDogrula.hidden=eski;dgErr.textContent=eski?'':'Doğrulama kuyruğu alınamadı: '+er.message;if(eski&&!vDogrula.hidden)show('map');else dgCiz();return}
Object.keys(DG.R).forEach(k=>delete DG.R[k]);A.forEach(f=>DG.R[f.id]=f);DG.ok=true;dgErr.textContent='';tDogrula.hidden=false;dgSec();dgCiz();if(vDogrula.hidden&&location.hash==='#dogrula')show('dogrula')})();
try{await DG.ld}finally{DG.ld=null}}
// Filtre seçenekleri (mevcut seçim korunur)
function dgSec(){const L=Object.values(DG.R),o=(s,V,E)=>{const v=s.value;s.innerHTML=s.options[0].outerHTML+[...new Set(V)].filter(Boolean).sort((a,b)=>String(b).localeCompare(a,'tr')).map(x=>`<option value="${esc(x)}">${esc(E?E[x]||x:x)}</option>`).join('');s.value=v;if(s.value!==v)s.value=''};
o(dgS,L.flatMap(f=>[f.sorumlu,...fEk(f)]));o(dgY,L.map(f=>dgD(f).slice(0,4)));o(dgT,L.map(f=>f.tur),FTUR);[...dgS.options].slice(1).sort((a,b)=>a.text.localeCompare(b.text,'tr')).forEach(x=>dgS.appendChild(x))}
// Saf hesap: filtrelenmiş kayıtlardan görünüm grupları (test: dgGr('kurum'))
function dgFl(){const q=norm(dgQ.value||''),s=dgS.value,y=dgY.value,t=dgT.value;
return Object.values(DG.R).filter(f=>f.dogrulama_gerekli===true&&(!s||fKim(f,s))&&(!y||dgD(f).startsWith(y))&&(!t||f.tur===t)&&(!q||norm([f.dogrulama_notu,f.ozet,(KU[f.kurum_id]||{}).ad].join(' ')).includes(q)))}
function dgGr(v,L){L=L||dgFl();const M={};L.filter(f=>dgK(f).includes(v)).forEach(f=>{let k,t;
if(v==='kurum'||v==='kisi'){t=dgA(f,v==='kurum'?'kurum':'kişi');k=norm(t)}else if(v==='kvkk'){k=f.id;t=''}else if(v==='il'){k='il';t='İl varsayımı'}
else{t=dgM(f.dogrulama_notu).filter(s=>s[0]!=='['&&!/^il aday/i.test(s)).join('; ')||'(not yok)';k=norm(t)}
(M[k]=M[k]||{k:v+':'+k,t,L:[]}).L.push(f)});return Object.values(M).sort((a,b)=>b.L.length-a.L.length||a.t.localeCompare(b.t,'tr'))}
// ---- Ekran ----
const dgSl=g=>g.L.filter(f=>!DG.x.has(f.id)),
dgSat=(f,cb)=>{const k=KU[f.kurum_id];return`<div class="dgs">${cb?`<input type="checkbox" data-x="${esc(f.id)}" aria-label="Seç"${DG.x.has(f.id)?'':' checked'}>`:''}<div class="dgb"><div class="meta"><span>${esc(fmt(dgD(f)))}</span><span class="pill">${esc(FTUR[f.tur]||f.tur||'')}</span>${f.sorumlu?`<span>${esc(f.sorumlu)}</span>`:''}${k?`<span class="pill">${esc(k.ad)}</span>`:''}</div><div class="ftx">${esc(dgOz(f))}</div><small class="stats">${esc(dgM(f.dogrulama_notu).join(' · '))}</small></div><button type="button" class="b" data-a="t1" data-id="${esc(f.id)}">Doğrulandı</button></div>`},
dgKv=f=>`<div class="dgs dgkv" data-id="${esc(f.id)}"><div class="dgb"><div class="meta"><span>${esc(fmt(dgD(f)))}</span><span class="pill">${esc(FTUR[f.tur]||f.tur||'')}</span>${f.sorumlu?`<span>${esc(f.sorumlu)}</span>`:''}</div><label class="lab">Özet<textarea rows="2" maxlength="2000" data-f="ozet"></textarea></label><label class="lab">Ham metin<textarea rows="3" maxlength="5000" data-f="ham_metin"></textarea></label><small class="stats">${esc(dgM(f.dogrulama_notu).join(' · '))}</small><div class="kvkk">Hasta adı/kimlik gibi kişisel veriyi silin, sonra onaylayın.</div></div><div class="dgbt"><button type="button" class="b" data-a="kv" data-id="${esc(f.id)}">Kaydet, KVKK onayla</button><button type="button" class="b" data-a="t1" data-id="${esc(f.id)}">Doğrulandı</button></div></div>`;
function dgGh(g,i){const v=DG.v,op=DG.o.has(g.k),s=dgSl(g).length,ku=g.L.filter(f=>f.kurum_id).length;
return`<div class="dgg" data-g="${i}"><div class="dgh"><div><b>${esc(g.t)}</b> — ${g.L.length} faaliyet${v==='kurum'&&ku?` <small class="stats">(${ku} kayıtta kurum zaten var)</small>`:''}${s!==g.L.length?` <small class="stats">· ${s} seçili</small>`:''}</div><div class="dgbt">
<button type="button" class="b" data-a="ac" aria-expanded="${op}">${op?'Kapat':'Kayıtlar'}</button>${v==='kurum'?'<button type="button" class="b" data-a="ku">Kurum seç</button>':''}${v==='il'?`<button type="button" class="b" data-a="il"${s?'':' disabled'}>Varsayım doğru (${s})</button>`:''}<button type="button" class="b" data-a="ok"${s?'':' disabled'}>Doğrulandı (${s})</button></div></div>
${op?`<div class="dgi">${g.L.slice(0,200).map(f=>dgSat(f,1)).join('')}${g.L.length>200?`<span class="stats">İlk 200 kayıt gösteriliyor; işlem tüm gruba (${g.L.length}) uygulanır.</span>`:''}</div>`:''}</div>`}
function dgCiz(){clearTimeout(DG.tm);const n=Object.values(DG.R).filter(f=>f.dogrulama_gerekli===true).length;tDogrula.textContent='Doğrula ('+n+')';if(vDogrula.hidden)return;
vDogrula.appendChild(dgE);const ae=document.activeElement,K={};dgL.querySelectorAll('.dgkv').forEach(e=>{if([...e.querySelectorAll('textarea')].some(t=>t===ae||t.value!==t._o))K[e.dataset.id]=e});const L=dgFl(),G=DG.G=DG.ok?dgGr(DG.v,L):[],P=DG.p*50,c={};L.forEach(f=>dgK(f).forEach(k=>c[k]=(c[k]||0)+1));
[...dgV.options].forEach(o=>o.textContent=DGV[o.value]+' ('+(c[o.value]||0)+')');
dgBas.textContent=DG.ok===null?'Yükleniyor…':DG.ok?n+' faaliyet doğrulama bekliyor'+(L.length!==n?', filtreyle '+L.length+' gösteriliyor':'')+'.':'';
dgL.innerHTML=!DG.ok?'':!G.length?`<div class="empty">${n?'Bu görünümde filtreye uyan kayıt yok.':'Doğrulama bekleyen kayıt yok.'}</div>`:
DG.v==='kvkk'?G.slice(0,P).map(g=>dgKv(g.L[0])).join(''):(DG.v==='kisi'?'<div class="stats">Kişi kaydı oluşturma henüz yok; aday adı notta kalır. Kayıtları açıp tek tek ya da toplu doğrulayabilirsiniz.</div>':'')+G.slice(0,P).map(dgGh).join('');
// KVKK: odakta ya da kaydedilmemiş taslağı olan kart eski DOM düğümüyle korunur
if(DG.v==='kvkk'){dgL.querySelectorAll('.dgkv').forEach(e=>{const o=K[e.dataset.id];if(o){e.replaceWith(o);return}const f=DG.R[e.dataset.id];e.querySelectorAll('textarea').forEach(t=>t._o=t.value=f[t.dataset.f]||'')});if(ae&&ae!==document.activeElement&&dgL.contains(ae))ae.focus()}
dgMo.hidden=G.length<=P;dgMo.textContent='Daha fazla ('+(G.length-P)+')';
const gi=G.findIndex(g=>g.k===DG.eg),gd=gi>=0&&dgL.querySelector(`.dgg[data-g="${gi}"]`);if(gd){gd.appendChild(dgE);dgE.hidden=false;dgBt()}else{DG.eg=null;dgE.hidden=true}}
const dgRf=()=>{clearTimeout(DG.tm);DG.tm=setTimeout(dgCiz,150)};
function dgAc(){vDogrula.hidden=false;if(DG.ok===null&&me.textContent)dgYk();dgCiz()}
// ---- Yazım ----
// P: kayıtlar, fn(f) → satır değişikliği; aynı değişikliği alanlar tek istekte (100'lük parçalar). kn: yalnız kurum_id boş olanlara.
async function dgUp(P,fn,kn){const M={},U=[];let er='',d=0;P.forEach(f=>{const r=fn(f);if(!r)return;const j=JSON.stringify(r);(M[j]=M[j]||{r,L:[]}).L.push(f)});
for(const {r,L} of Object.values(M))for(let i=0;i<L.length;i+=100){const C=L.slice(i,i+100);if(P.length>100)dgIn.textContent=d+'/'+P.length+' yazıldı…';d+=C.length;let q=sb.from('faaliyetler').update(r).in('id',C.map(f=>f.id));if(kn)q=q.is('kurum_id',null);
const {data,error}=await q.select('id');if(error){er=error.message;continue}const ok=new Set((data||[]).map(x=>x.id));
C.filter(f=>ok.has(f.id)).forEach(f=>{const pv={};Object.keys(r).forEach(k=>pv[k]=f[k]===undefined?null:f[k]);U.push({f:Object.assign({},f),pv,w:r});Object.assign(f,r);if(typeof F!=='undefined'&&F[f.id])Object.assign(F[f.id],r);if(r.dogrulama_gerekli===false)delete DG.R[f.id]})}
return{U,er,n:U.length,b:P.length}}
function dgSon(t,res){clearInterval(DG.ut);dgErr.textContent=res.er?'Bazı kayıtlar güncellenemedi: '+res.er:res.n<res.b?(res.b-res.n)+' kayıt güncellenmedi (değişmiş ya da yetki yok olabilir).':'';
if(res.n){DG.u={U:res.U,s:30};const d=()=>{if(!DG.u){dgIn.textContent='';return}dgIn.innerHTML=`${esc(t)}: ${res.n} kayıt güncellendi. <button type="button" class="b" id="dgGa">Geri al (${DG.u.s})</button>`;dgGa.onclick=dgGeri};d();
DG.ut=setInterval(()=>{if(!DG.u||--DG.u.s<=0){DG.u=null;clearInterval(DG.ut)}d()},1000)}else dgIn.textContent='';dgSec();dgCiz()}
async function dgGeri(){const u=DG.u;if(!u)return;DG.u=null;clearInterval(DG.ut);dgIn.textContent='Geri alınıyor…';const M={};let er='',n=0,sk=0;
// Yalnız hâlâ bu işlemin yazdığı değerleri taşıyan kayıtlar geri alınır (koşullu update); arada değişenler atlanır
u.U.forEach(x=>{const j=JSON.stringify([x.pv,x.w]);(M[j]=M[j]||{r:x.pv,w:x.w,L:[]}).L.push(x)});
for(const {r,w,L} of Object.values(M))for(let i=0;i<L.length;i+=100){const C=L.slice(i,i+100);let q=sb.from('faaliyetler').update(r).in('id',C.map(x=>x.f.id));Object.keys(w).forEach(k=>q=w[k]===null?q.is(k,null):q.eq(k,w[k]));
const {data,error}=await q.select('id');if(error){er=error.message;continue}
const ok=new Set((data||[]).map(x=>x.id));sk+=C.length-ok.size;C.filter(x=>ok.has(x.f.id)).forEach(x=>{n++;DG.R[x.f.id]=Object.assign(x.f,r);if(typeof F!=='undefined'&&F[x.f.id])Object.assign(F[x.f.id],r)})}
dgIn.textContent=n+' kayıt eski haline döndü.'+(sk?` ${sk} kayıt sonradan değiştiği için atlandı.`:'');dgErr.textContent=er?'Geri alma kısmen başarısız: '+er:'';dgSec();dgCiz()}
// v görünümünde doğrulama: başka görünümde (KVKK dahil) bekleyen madde varsa yalnız iz eklenir, kayıt kuyrukta kalır
const dgKl=(f,v)=>dgK(f).filter(x=>x!==v),
dgOk=(P,t,v)=>dgUp(P,f=>{const n=dgAdd(f.dogrulama_notu,'doğrulandı',v);return dgKl(f,v).length?{dogrulama_notu:n}:{dogrulama_gerekli:false,dogrulama_notu:n}}).then(r=>dgSon(t,r));
dgL.onchange=e=>{const x=e.target.dataset&&e.target.dataset.x;if(!x)return;if(e.target.checked)DG.x.delete(x);else DG.x.add(x);dgRf()};
dgL.onclick=async e=>{const b=e.target.closest('button');if(!b||b.disabled||dgE.contains(b))return;const a=b.dataset.a,gd=b.closest('.dgg'),g=gd&&DG.G[+gd.dataset.g];
if(a==='t1'){const f=DG.R[b.dataset.id];if(!f)return;b.disabled=true;await dgOk([f],'Doğrulandı',DG.v);return}
if(a==='kv'){const f=DG.R[b.dataset.id],e2=b.closest('.dgkv');if(!f||!e2)return;const r={dogrulama_notu:dgAdd(f.dogrulama_notu,'KVKK kontrol edildi')},T=[...e2.querySelectorAll('textarea')];
T.forEach(t=>{if(t.value!==t._o)r[t.dataset.f]=t.value.trim()||null});b.disabled=true;const res=await dgUp([f],()=>r);if(res.n)T.forEach(t=>t._o=t.value=f[t.dataset.f]||'');else b.disabled=false;dgSon('KVKK onaylandı',res);return}
if(!g)return;if(a==='ac'){DG.o.has(g.k)?DG.o.delete(g.k):DG.o.add(g.k);dgCiz();return}
if(a==='ku'){DG.eg=DG.eg===g.k?null:g.k;DG.ku=null;dgK_.value='';dgEr.textContent='';const il=dgIlA(g);dgIl.value=il;dgOn_(g);dgBt();dgCiz();if(DG.eg)dgK_.focus();return}
const S=dgSl(g);if(!S.length)return;
if(a==='il'){if(!confirm(`${S.length} kaydın il varsayımı doğru olarak işaretlensin mi? (Kayıtlar doğrulama kuyruğunda kalır.)`))return;b.disabled=true;dgSon('İl varsayımı onaylandı',await dgUp(S,f=>({dogrulama_notu:dgAdd(f.dogrulama_notu,'il varsayımı onaylandı')})));return}
if(a==='ok'){const v=DG.v,nb=S.filter(f=>dgKl(f,v).length).length;if(!confirm(`"${g.t}" grubundaki ${S.length} kayıt doğrulandı olarak işaretlensin mi?`+(S.length<g.L.length?` (${g.L.length-S.length} hariç tutuldu)`:'')+(nb?` ${nb} kayıt başka kontrol bekliyor, kuyrukta kalacak.`:'')))return;b.disabled=true;await dgOk(S,'Doğrulandı',v)}};
// ---- Kurum seçimi (grup editörü) ----
const dgW=s=>norm(s||'').replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w.length>=3&&!(typeof CZ!=='undefined'&&CZ.gen.has(w))),
dgIlA=g=>{const c={};g.L.forEach(f=>{const a=dgA(f,'il'),il=a&&ILLER.find(n=>norm(n)===norm(a));if(il)c[il]=(c[il]||0)+1});const k=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];if(k)return k;
const t=norm(g.t),m=ILLER.find(n=>t.split(/\s+/).includes(norm(n)));return m||''},
dgBt=()=>{const g=(DG.G||[]).find(x=>x.k===DG.eg),k=KU[DG.ku],Y=g?dgSl(g).filter(f=>!f.kurum_id):[],S=Y.filter(f=>!(k&&dgUy(f,k.il))),u=Y.length-S.length;dgAp.disabled=!k||!S.length;dgAp.textContent='Bu gruba uygula ('+S.length+')'+(u?` · ${u} farklı ilde, hariç`:'')};
function dgOn_(g){const D=`<span class="stats">İl adayı dağılımı: ${esc(dgIlD(g.L))}.</span> `;const w=dgW(g.t),il=dgIl.value,B=Object.values(KU).map(k=>({k,s:norm(k.ad)===norm(g.t)?99:dgW(k.ad).filter(x=>w.some(y=>x.startsWith(y)||y.startsWith(x))).length})).filter(x=>x.s).sort((a,b)=>b.s-a.s||(b.k.il===il)-(a.k.il===il)||byAd(a.k,b.k)).slice(0,6);
dgOn.innerHTML=D+(B.length?'<span class="stats">Benzer kurumlar:</span>'+B.map(x=>`<button type="button" class="b" data-k="${esc(x.k.id)}">${esc(x.k.ad)} <small>${esc(x.k.il)}</small></button>`).join(''):'<span class="stats">Benzer adlı kurum yok; aşağıdan arayın ya da yeni ekleyin.</span>')}
const dgPk=id=>{const k=KU[id];if(!k)return;DG.ku=id;dgK_.value=k.ad;if(dgIl.value!==k.il)dgIl.value=k.il;dgBt()};
dgOn.onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.k)dgPk(b.dataset.k)};
dgIl.innerHTML='<option value="">İl seçin</option>'+ILLER.map(n=>`<option>${esc(n)}</option>`).join('');
combo({inp:dgK_,box:dgKL,clear:()=>{DG.ku=null;dgBt()},pick:dgPk,extra:`<select aria-label="Kurum türü">${Object.entries(TUR).map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select>`,
src:q=>{if(CRM!==true)return{items:[],msg:'Kurum listesi hazır değil.'};const il=dgIl.value,it=k=>({id:k.id,t:k.ad,s:k.il+' · '+(TUR[k.tur]||k.tur)});let L=Object.values(KU);
if(q.length<2){L=L.filter(k=>k.il===il).sort(byAd);return{items:L.slice(0,8).map(it),msg:'Aramak için en az 2 harf yazın.'}}
L=L.filter(k=>norm(k.ad).includes(q)).sort((a,b)=>(b.il===il)-(a.il===il)||byAd(a,b));const ay=L.find(k=>k.il===il&&norm(k.ad)===q);
return{items:L.slice(0,8).map(it),msg:ay?'Bu ilde bu adla kurum var; listeden seçin.':L.length?'':'Eşleşen kurum yok.',add:!ay}},
add:async(v,box)=>{const il=dgIl.value;if(!il)return'Önce il seçin.';const d=Object.values(KU).find(k=>k.il===il&&norm(k.ad)===norm(v));if(d){dgPk(d.id);return}
if(!confirm(`"${v}" (${il}) kurum listesine eklensin mi?`))return'Vazgeçildi.';
const {data,error}=await sb.from('kurumlar').insert({il,ad:v,tur:box.querySelector('select').value}).select().single();
if(error&&error.code==='23505'){const r=await sb.from('kurumlar').select('*').eq('il',il);if(r.data)r.data.forEach(k=>KU[k.id]=k);const m=Object.values(KU).find(k=>k.il===il&&norm(k.ad)===norm(v));if(!m)return'Bu ilde aynı adlı kurum var.';dgPk(m.id);return}
if(error)return'Eklenemedi: '+(error.code==='23514'?'Kurum adı en fazla 200 karakter olabilir.':error.message);KU[data.id]=data;dgPk(data.id)}});
dgAp.onclick=async()=>{const g=(DG.G||[]).find(x=>x.k===DG.eg),k=KU[DG.ku];if(!g||!k)return;const S=dgSl(g),Y0=S.filter(f=>!f.kurum_id),Fz=Y0.filter(f=>dgUy(f,k.il)),Y=Y0.filter(f=>!dgUy(f,k.il));if(!Y.length){dgEr.textContent=Fz.length?'Seçili kayıtların il adayı bu kurumun ilinden farklı.':'';return}
if(!confirm(`"${k.ad}" (${k.il}) kurumu ${Y.length} kayda yazılacak. İl adayı dağılımı: ${dgIlD(Y0)}.`+(Fz.length?` UYARI: ${Fz.length} kaydın il adayı ${k.il} değil (${dgIlD(Fz)}); bu kayıtlar hariç tutuldu.`:'')+(S.length-Y0.length?` ${S.length-Y0.length} kayıtta kurum zaten var, atlanır.`:'')+(g.L.length-S.length?` ${g.L.length-S.length} kayıt hariç tutuldu.`:'')+' Onaylıyor musunuz?'))return;
dgAp.disabled=true;dgEr.textContent='';const r=await dgUp(Y,f=>({kurum_id:k.id,dogrulama_notu:dgAdd(f.dogrulama_notu,'kurum onaylandı')}),1);DG.eg=null;dgSon('Kurum "'+k.ad+'" uygulandı',r)};
dgIl.onchange=()=>{const k=KU[DG.ku];if(k&&k.il!==dgIl.value){DG.ku=null;dgK_.value=''}dgBt()};dgEx.onclick=()=>{DG.eg=null;dgCiz()};
// ---- Filtre / gezinme / realtime ----
[dgS,dgY,dgT].forEach(s=>s.onchange=()=>{DG.p=1;dgCiz()});dgQ.oninput=()=>{DG.p=1;dgRf()};dgV.onchange=()=>{DG.v=dgV.value;DG.p=1;DG.eg=null;dgCiz()};dgMo.onclick=()=>{DG.p++;dgCiz()};
tDogrula.onclick=()=>show('dogrula');addEventListener('hashchange',()=>{if(location.hash==='#dogrula'&&vDogrula.hidden&&!tDogrula.hidden)show('dogrula')});
sb.channel('dogrula').on('postgres_changes',{event:'*',schema:'public',table:'faaliyetler'},p=>{if(DG.ok!==true)return;const id=(p.new&&p.new.id)||(p.old&&p.old.id);if(!id)return;
if(p.eventType!=='DELETE'&&p.new.dogrulama_gerekli===true)DG.R[id]=Object.assign(DG.R[id]||{},p.new);else delete DG.R[id];dgRf()}).subscribe();
// start() bu dosya yüklenmeden çalışmış olabilir
if(me.textContent)dgYk()
