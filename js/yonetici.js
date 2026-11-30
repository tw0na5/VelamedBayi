// B-202 Yönetici paneli (☰ → Yönetici, #yonetici). Yalnız mevcut önbellekler (F faaliyet, KU kurum, KI kişi, CH cihaz, HM.FK); DB'ye yazmaz, ek sorgu yok.
// Tanımlar: gerçekleşen = durum 'gerceklesti', günü gerceklesen_tarih (yoksa created_at; oneri.js ile aynı); açık = 'planlandi' (pano); geciken = açık ve planlanan/takip tarihi < bugün (pano pnSt ile aynı).
// Açık/geciken/demodaki cihaz dönemden bağımsız anlık sayıdır; dönem yalnız gerçekleşenlere uygulanır. Kurum = kök kurum (oKk, birimler üst kuruma toplanır).
// "Uzun süredir gidilmeyen ve cihazı olan": oneri.js oUz (kural a, OUZ gün). Hesap tek geçişte (yoHes, saf; test: yoHes({F,KU,KI,CH,FK,k,d,bg})); realtime ilKart → 300 ms debounce.
const YO={tm:null,V:null,ac:new Set(),mb:null,ilk:0},YAY=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'],YDN={h:'Bu hafta',a:'Bu ay','3':'Son 3 ay',y:'Bu yıl'},
yoG=s=>new Date(s+'T12:00:00'),
// Dönem aralığı [A,Z] (yerel gün, dahil)
yoAr=(d,bg)=>{const o=yoG(bg),y=o.getFullYear(),m=o.getMonth();if(d==='h'){const p=czD(o,-((o.getDay()+6)%7));return{A:ymd(p),Z:ymd(czD(p,6))}}
if(d==='3')return{A:ymd(new Date(y,m-3,o.getDate()+1,12)),Z:bg};if(d==='y')return{A:y+'-01-01',Z:y+'-12-31'};return{A:ymd(new Date(y,m,1,12)),Z:ymd(new Date(y,m+1,0,12))}},
yoCh=(h,C)=>!h.arsiv_tarihi&&!(h.ust_id&&C[h.ust_id])&&!(h.parca_tipi&&!['monitor','buyuk_cihaz'].includes(h.parca_tipi)),
// Güçlü CSV kaçışı: baştaki boşluk/NBSP/tam genişlik sonrası = + - @ (ve tam genişlik eşleri), sekme/CR/LF/| ile başlayanlar metne çevrilir
// Tam tutar (TL, KDV hariç)
yoTL=v=>(Math.round((+v||0)*100)/100).toLocaleString('tr-TR',{maximumFractionDigits:2})+' TL',
// B-205 huni satırları: [etiket, adet, tutar, sınıf]
yoHu=H=>[...H.L.map(h=>[FAS[h.a],h.n,h.t,'']),['Açık toplam',H.ac.n,H.ac.t,'yhT'],[FAS.kazanildi,H.kz.n,H.kz.t,'yhK'],[FAS.kaybedildi,H.kb.n,H.kb.t,'yhK']],
yoQ=v=>{let s=String(v??'');if(/^[\s 　]*[=+\-@＝＋－＠]|^[\t\r\n|]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
function yoHes(c){const Fc=c.F||{},KUc=c.KU||{},KIc=c.KI||{},CHc=c.CH||{},FK=c.FK||{},k=c.k||'',bg=c.bg||bugun(),{A,Z}=yoAr(c.d||'a',bg),o=yoG(bg),
M0=ymd(new Date(o.getFullYear(),o.getMonth()-11,1,12)),P={},T={},U={},KS={},MS={},ku=new Set(),ho=new Set(),S=k?[k]:SOR;let g=0,ac=0,gc=0,dm=0;
[...S,...(k?[]:[''])].forEach(s=>P[s]={s,g:0,a:0,gc:0,ku:new Set(),son:''});
const kk=f=>oKk(KUc,f.kurum_id)||(f.kisi_id&&KIc[f.kisi_id]?oKk(KUc,KIc[f.kisi_id].kurum_id):null);
const HU={};Object.keys(FAS).forEach(a=>HU[a]={a,n:0,t:0});const hv=Object.values(Fc).some(f=>'firsat_asama' in f);
// Tur 3: kişi satırı ve kişi filtresi ekibi de sayar (sorumlu === X VEYA ekip ∋ X); toplamlar kayıt başına bir kez
Object.values(Fc).forEach(f=>{const s=pSo(f.sorumlu),e=fEk(f),Ps=[...new Set([s,...e])].map(x=>P[x]).filter(Boolean),ok=!k||f.sorumlu===k||e.includes(k);if(!ok&&!Ps.length)return;
// B-205 huni: fırsat tarihi = ihale > teklif > kart günü; kişi filtresi + dönem (açık aşamada ileri tarihli fırsat da sayılır: tarih ≥ dönem başı; kapalıda dönem içi); tutarsız fırsat adette sayılır, toplamda 0; iptal kart hariç
if(ok&&HU[f.firsat_asama]&&f.durum!=='iptal'){const t=pTr(f.ihale_tarihi)||pTr(f.teklif_tarihi)||pTr(f.gerceklesen_tarih||f.planlanan_tarih||f.created_at);if(t&&t>=A&&(t<=Z||FAA.includes(f.firsat_asama))){const h=HU[f.firsat_asama];h.n++;h.t+=+f.tahmini_tutar||0}}
if(f.durum==='gerceklesti'){const t=pTr(f.gerceklesen_tarih||f.created_at);if(!t)return;Ps.forEach(p=>{if(t>p.son)p.son=t});if(!ok)return;if(t>=M0&&t<=bg)MS[t.slice(0,7)]=(MS[t.slice(0,7)]||0)+1;if(t<A||t>Z)return;
const r=kk(f);g++;Ps.forEach(p=>{p.g++;if(r)p.ku.add(r)});if(r){ku.add(r);KS[r]=(KS[r]||0)+1}[f.kisi_id,...(FK[f.id]||[])].forEach(i=>{if(i&&KIc[i])ho.add(i)});
T[f.tur||'diger']=(T[f.tur||'diger']||0)+1;const L=f.urunler&&f.urunler.length?[...new Set(f.urunler)]:['_'];L.forEach(u=>U[u]=(U[u]||0)+1)}
else if(f.durum==='planlandi'&&ok){const t=pT(f),l=!!t&&t<bg;ac++;if(l)gc++;Ps.forEach(p=>{p.a++;if(l)p.gc++})}});
Object.values(CHc).forEach(h=>{if(h.durum==='demoda'&&yoCh(h,CHc)&&(!k||h.sorumlu===k))dm++});
const srt=O=>Object.entries(O).sort((x,y)=>y[1]-x[1]||String(x[0]).localeCompare(String(y[0]),'tr')),Ms=[];for(let i=11;i>=0;i--){const d=new Date(o.getFullYear(),o.getMonth()-i,1,12),a=ymd(d).slice(0,7);Ms.push({a,ad:YAY[d.getMonth()]+(d.getMonth()===0||i===11?' '+String(d.getFullYear()).slice(2):''),n:MS[a]||0})}
const HA=FAA.map(a=>HU[a]);
return{A,Z,bg,k,g,ku:ku.size,ho:ho.size,ac,gc,dm,H:{v:hv,L:HA,ac:{n:HA.reduce((x,h)=>x+h.n,0),t:HA.reduce((x,h)=>x+h.t,0)},kz:HU.kazanildi,kb:HU.kaybedildi},P:[...S,...(!k&&(P[''].g||P[''].a)?['']:[])].map(s=>Object.assign(P[s],{ku:P[s].ku.size})),T:srt(T),U:srt(U),K:srt(KS).slice(0,10).map(([id,n])=>({k:id,ad:(KUc[id]||{}).ad||'',il:(KUc[id]||{}).il||'',n})),M:Ms}}
// B-303 Demo → satış dönüşümü (saf; test: yoDm({F,KU,KI,CH,k,d,bg})). Vaka = dönemde gerçekleşen 'demo' faaliyeti × kök kurum × ürün (urunler boşsa '_'); kişi filtresi demo faaliyetinin sorumlusuna uygulanır.
// Vakanın ilk demo günü t; aynı kurum+ürün kartlarından fırsat günü (ihale>teklif>kart günü) t'den sonra ve t+12 ay içinde olanlar sayılır (iptal hariç). Teklif = teklif/ihale/kazanıldı aşaması, satış = kazanıldı, kayıp = kaybedildi (oranlar bağımsız).
// v=false: eşleşen hiç fırsat kartı yok → oran gösterilmez (sahte sayı yok). D: şu an demodaki cihazlar (arşiv/parça hariç), bitişe göre.
function yoDm(c){const Fc=c.F||{},KUc=c.KU||{},KIc=c.KI||{},CHc=c.CH||{},k=c.k||'',bg=c.bg||bugun(),{A,Z}=yoAr(c.d||'a',bg),VK={},FR={};
const kk=f=>oKk(KUc,f.kurum_id)||(f.kisi_id&&KIc[f.kisi_id]?oKk(KUc,KIc[f.kisi_id].kurum_id):null),ur=f=>[...new Set(f.urunler&&f.urunler.length?f.urunler:['_'])];
Object.values(Fc).forEach(f=>{const r=kk(f);if(!r)return;
if(f.tur==='demo'&&f.durum==='gerceklesti'&&(!k||fKim(f,k))){const t=pTr(f.gerceklesen_tarih||f.created_at);if(t&&t>=A&&t<=Z)ur(f).forEach(u=>{const q=r+'|'+u;if(!VK[q]||t<VK[q].t)VK[q]={r,u,t,tk:0,kz:0,kb:0,kn:new Set(),fr:0}})}
if(FAS[f.firsat_asama]&&f.durum!=='iptal')(FR[r]=FR[r]||[]).push(f)});
const T={n:0,tk:0,kz:0,kb:0},UU={},KN={};let v=false;
Object.values(VK).forEach(q=>{const e=ymd(new Date(+q.t.slice(0,4),+q.t.slice(5,7)-1+12,+q.t.slice(8,10),12));
(FR[q.r]||[]).forEach(f=>{if(!ur(f).includes(q.u))return;const t=pTr(f.ihale_tarihi)||pTr(f.teklif_tarihi)||pTr(f.gerceklesen_tarih||f.planlanan_tarih||f.created_at);if(!t||t<=q.t||t>e)return;
q.fr=1;const a=f.firsat_asama;if(a==='teklif'||a==='ihale'||a==='kazanildi')q.tk=1;if(a==='kazanildi')q.kz=1;if(a==='kaybedildi'){q.kb=1;q.kn.add(String(f.kayip_nedeni||'').trim()||'Belirtilmemiş')}});
if(q.fr)v=true;const u=UU[q.u]=UU[q.u]||{u:q.u,n:0,tk:0,kz:0,kb:0};[T,u].forEach(x=>{x.n++;x.tk+=q.tk;x.kz+=q.kz;x.kb+=q.kb});q.kn.forEach(n=>KN[n]=(KN[n]||0)+1)});
const D=Object.values(CHc).filter(h=>h.durum==='demoda'&&yoCh(h,CHc)&&(!k||h.sorumlu===k)).map(h=>{const r=oKk(KUc,h.kurum_id),b=pTr(h.demo_bitis);return{k:r||'',ad:r&&KUc[r]?KUc[r].ad||'':'',u:h.urun||'',b,g:!!b&&b<bg}}).sort((x,y)=>!x.b-!y.b||(x.b<y.b?-1:x.b>y.b?1:0));
return{A,Z,k,v,n:T.n,tk:T.tk,kz:T.kz,kb:T.kb,U:Object.values(UU).sort((x,y)=>y.n-x.n||(x.u==='_')-(y.u==='_')||String(x.u).localeCompare(String(y.u),'tr')),KN:Object.entries(KN).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0],'tr')),D}}
// ---- Ekran ----
const yoPc=(n,d)=>d?Math.round(n*100/d):0,yoUA=u=>u==='_'?'Ürün belirtilmemiş':URL_[u]||u;
function yoDmH(M,kr,ch){let h=`<h3>Demo → satış dönüşümü <small class="stats">demo yapılan kurum × ürün; demodan sonra 12 ay içinde aynı kurum ve üründe açılan fırsat kartları</small></h3>`;
if(!kr)h+=yoBos('Kurum kayıtları alınamadığı için hesaplanamadı.');else if(!M.n)h+=yoBos('Bu dönemde demo yok.');else if(!M.v)h+=yoBos('Bu dönemde '+M.n+' demo vakası var. Fırsat aşaması girildikçe dolacak.');
else{const p=(n,d)=>'%'+yoPc(n,d)+' ('+n+')';h+=rpTb(['Ürün','Demo vakası','Teklife dönüştü','Satışa dönüştü','Kaybedildi'],[{u:'',n:M.n,tk:M.tk,kz:M.kz,kb:M.kb},...M.U].map((x,i)=>`<tr${i?'':' class="yhT"'}>${yoTd('Ürün',i?yoUA(x.u):'Toplam')}${yoTd('Demo vakası',x.n)}${yoTd('Teklife dönüştü',p(x.tk,x.n))}${yoTd('Satışa dönüştü',p(x.kz,x.n))}${yoTd('Kaybedildi',p(x.kb,x.n))}</tr>`))}
h+=`<div class="yog"><div><h3>Kayıp nedeni</h3>${M.KN.length?yoBar(M.KN,M.kb):yoBos('Kaybedilen demo yok.')}</div><div><h3>Şu an demoda olan cihazlar</h3>`+(!ch?yoBos('Cihaz kayıtları henüz yüklenmedi.'):!M.D.length?yoBos('Şu an demoda cihaz yok.'):rpTb(['Kurum','Ürün','Demo bitişi'],M.D.map(x=>`<tr>${yoTd('Kurum',x.ad||'Kurum belirtilmemiş')}${yoTd('Ürün',x.u||'—')}<td data-l="Demo bitişi"${x.g?' class="late"':''}>${x.b?esc(fmt(x.b))+(x.g?' (geçti)':''):'—'}</td></tr>`)))+`</div></div>`;return h}
const yoBx=(n,l,c,t)=>`<div class="cbx${c?' '+c:''}"${t?` title="${esc(t)}"`:''}><b>${n}</b><small>${l}</small></div>`,yoBos=m=>`<div class="durum bos">${esc(m||'Bu dönemde kayıt yok.')}</div>`,
yoTd=(l,v)=>`<td data-l="${l}">${esc(String(v??''))}</td>`,
// Yatay çubuk: etiket + çubuk + sayı ve yüzde (renk tek başına anlam taşımaz)
yoBar=(L,top)=>!L.length?yoBos():`<div class="yob">${L.map(([l,n])=>{const y=top?Math.round(n*100/top):0;return`<div class="ybr"><span class="ybl" title="${esc(l)}">${esc(l)}</span><span class="ybt" aria-hidden="true"><span class="ybf" style="width:${Math.max(y,n?2:0)}%"></span></span><b>${n} <small>%${y}</small></b></div>`}).join('')}</div>`,
yoSv=M=>{const mx=Math.max(1,...M.map(m=>m.n)),W=30,H=120,t=M.reduce((a,m)=>a+m.n,0);
return`<svg class="yosv" viewBox="0 0 ${M.length*W} ${H+34}" role="img" aria-label="Son 12 ay gerçekleşen faaliyet: ${esc(M.map(m=>m.ad+' '+m.n).join(', '))}">${M.map((m,i)=>{const h=Math.round(m.n/mx*H),x=i*W+4;
return`<g><title>${esc(m.ad)}: ${m.n}</title><rect x="${x}" y="${H-h+14}" width="${W-8}" height="${h}" rx="2" class="ysr"></rect><text x="${x+(W-8)/2}" y="${H-h+10}" class="yst">${m.n}</text><text x="${x+(W-8)/2}" y="${H+28}" class="ysa">${esc(m.ad)}</text></g>`}).join('')}</svg>`+(t?'':yoBos('Son 12 ayda gerçekleşen faaliyet yok.'))};
// Kurumlar yüklenemediyse yeniden dene (şema yoksa düğme yok)
RE.ku=async()=>{CRM=null;yoCiz();try{await loadC()}catch(e){CRM=false;kuErr='Kurumlar alınamadı: '+e.message;ilKart()}yoCiz()};const yoKR=()=>/yok.$/.test(kuErr||'')?'':'ku';
function yoRen(){clearTimeout(YO.tm);YO.tm=setTimeout(yoCiz,300)}
function yoUz(V){if(CRM===false)return false;if(CRM!==true||typeof oUz!=='function')return null;if(typeof CA==='undefined'||CA!==true)return CA===false?false:null;
return oUz({F,KU,KI,CH,D,FK:typeof HM!=='undefined'?HM.FK:{},b:V.k,bg:V.bg}).slice(0,10)}
function yoCiz(){clearTimeout(YO.tm);if(location.hash==='#yonetici'&&vYon.hidden&&FA===true&&!tRapor.hidden){show('yonetici');return}if(vYon.hidden)return;
const d=yoD.value,k=yoK.value;yoX.disabled=yoP.disabled=FA!==true;
if(FA===false){yoBas.textContent='';yoI.innerHTML=dur('hata',faErr,faR());return}if(FA!==true){yoBas.textContent='';yoI.innerHTML=dur('yuk','Faaliyetler yükleniyor…');return}
let V;try{V=YO.V=yoHes({F,KU,KI,CH:typeof CH!=='undefined'&&CA===true?CH:{},FK:typeof HM!=='undefined'?HM.FK:{},k,d,bg:bugun()})}catch(e){yoI.innerHTML=dur('hata','Panel hesaplanamadı: '+e.message);return}
yoBas.textContent=fmt(V.A)+' – '+fmt(V.Z)+' ('+YDN[d]+') · '+(k||'Herkes')+' · Hazırlandı: '+new Date().toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short'});
const ch=typeof CA!=='undefined'&&CA===true,uz=yoUz(V),kr=CRM===true;
let h=`<div class="coz yoz">${yoBx(V.g,'Gerçekleşen faaliyet')}${yoBx(kr?V.ku:'—','Ziyaret edilen kurum')}${yoBx(kr?V.ho:'—','Görüşülen hoca')}${yoBx(V.ac,'Açık iş','','Şu an açık (dönemden bağımsız)')}${yoBx(V.gc,'Geciken iş',V.gc?'late':'','Tarihi geçmiş açık iş (dönemden bağımsız)')}${yoBx(ch?V.dm:'—','Demodaki cihaz','','Şu an demoda')}</div>`;
if(!V.g)h+=yoBos();
if(V.H.v)h+=`<h3>Fırsat hunisi <small class="stats">dönem: ihale, yoksa teklif, yoksa kart tarihi (açıkta ileri tarihliler dahil) · tahmini, TL KDV hariç</small></h3>`+(V.H.ac.n||V.H.kz.n||V.H.kb.n?rpTb(['Aşama','Adet','Toplam tahmini tutar'],yoHu(V.H).map(([l,n,t,c])=>`<tr${c?` class="${c}"`:''}>${yoTd('Aşama',l)}${yoTd('Adet',n)}${yoTd('Toplam tahmini tutar',yoTL(t))}</tr>`)):yoBos('Bu dönemde fırsat yok.'));
// Tur 4: telefonda (≤640px, CSS .yoKt) satır tek satır özet (Ad · gerçekleşen · açık · geciken); dokununca ayrıntı + "Panoda aç" (YO.ac açık satırlar, yeniden çizimde korunur)
const oz=p=>`<span class="yoOz"> · ${p.g} gerçekleşen · ${p.a} açık · ${p.gc} geciken</span>`,ya=s=>YO.ac.has(s||'_');
h+=`<h3>Kişi bazında <small class="stats">satıra tıklayın: panoda yalnız o kişi (telefonda önce ayrıntı)</small></h3><div class="yoKt">`+rpTb(['Kişi','Gerçekleşen','Açık','Geciken','Ziyaret edilen kurum','Son faaliyet'],V.P.map(p=>(p.s?`<tr class="yor${ya(p.s)?' ac':''}" data-s="${esc(p.s)}" tabindex="0" role="button" aria-expanded="${ya(p.s)}" aria-label="${esc(p.s)}: ${p.g} gerçekleşen, ${p.a} açık, ${p.gc} geciken"><td data-l="Kişi"><span class="dot" style="background:var(${R[p.s]})"></span> ${esc(p.s)}${oz(p)}</td>`:`<tr class="yoa${ya('')?' ac':''}" data-a="1" title="Sorumlusu boş ya da listede olmayan kayıtlar"><td data-l="Kişi">Atanmamış${oz(p)}</td>`)+`${yoTd('Gerçekleşen',p.g)}${yoTd('Açık',p.a)}<td data-l="Geciken"${p.gc?' class="late"':''}>${p.gc}</td>${yoTd('Ziyaret edilen kurum',kr?p.ku:'—')}${yoTd('Son faaliyet',p.son?fmt(p.son):'—')}${p.s?`<td class="yoPa"><button class="b" type="button" data-pa="${esc(p.s)}">Panoda aç</button></td>`:''}</tr>`))+'</div>';
h+=`<div class="yog"><div><h3>Faaliyet türü</h3>${yoBar(V.T.map(([t,n])=>[FTUR[t]||t,n]),V.g)}</div><div><h3>Ürün bazında</h3>${yoBar(V.U.map(([u,n])=>[u==='_'?'Ürün belirtilmemiş':URL_[u]||u,n]),V.g)}</div></div>`;
const kt=(L,f,b)=>!L.length?yoBos(b):rpTb(f[0],L.map(x=>`<tr class="yor" data-k="${esc(x.k)}" tabindex="0" role="button" aria-label="${esc(x.ad)}: haritada aç">${f[1](x)}</tr>`));
h+=`<div class="yog"><div><h3>En çok faaliyet (ilk 10)</h3>${kr?kt(V.K,[['Kurum','İl','Faaliyet'],x=>yoTd('Kurum',x.ad)+yoTd('İl',x.il)+yoTd('Faaliyet',x.n)]):dur('hata',kuErr||'Kurum kayıtları alınamadı.',yoKR())}</div>`+
`<div><h3>Uzun süredir gidilmeyen, cihazı olan <small class="stats">(${OUZ}+ gün, ileri planı yok)</small></h3>${uz===null?dur('yuk','Cihazlar yükleniyor…'):uz===false?CRM===false?dur('hata',kuErr||'Kurum kayıtları alınamadı.',yoKR()):dur('hata',typeof caErr!=='undefined'&&caErr||'Cihaz kayıtları alınamadı.','ch'):kt(uz,[['Kurum','Cihaz','Son ziyaret'],x=>yoTd('Kurum',x.ad+(x.il?' · '+x.il:''))+yoTd('Cihaz',x.u)+yoTd('Son ziyaret',x.gs===null?'Kayıt yok':x.gs+' gün önce')],'Bu ölçüte uyan kurum yok.')}</div></div>`;
h+=yoDmH(yoDm({F,KU,KI,CH:ch?CH:{},k,d,bg:V.bg}),kr,ch);
h+=`<h3>Aylık eğilim <small class="stats">son 12 ay, gerçekleşen${k?' · '+esc(k):''}</small></h3>${yoSv(V.M)}`;
yoI.innerHTML=h}
// Tur 4: kayıtlı seçim yoksa ilk açılışta kişi = ben() (listede değilse Herkes), dönem = Bu hafta
function yoAc(){vYon.hidden=false;if(!YO.ilk){YO.ilk=1;let s=null;try{s=JSON.parse(localStorage.getItem('yoF')||'null')}catch(_){}if(!s){yoD.value='h';const b=ben();yoK.value=SOR.includes(b)?b:''}}yoCiz()}
function yoKisi(s){if(!SOR.includes(s))return;PN.so=s;PN.bn=false;pnFb.checked=false;show('pano')}
const yoMb=()=>typeof matchMedia==='function'&&matchMedia('(max-width:640px)').matches;
yoI.onclick=e=>{const pa=e.target.closest('[data-pa]');if(pa){yoKisi(pa.dataset.pa);return}const r=e.target.closest('tr.yor,tr.yoa');if(!r)return;
if((YO.mb!=null?YO.mb:yoMb())&&r.closest('.yoKt')){const s=r.dataset.s||'_';YO.ac.has(s)?YO.ac.delete(s):YO.ac.add(s);r.classList.toggle('ac',YO.ac.has(s));r.setAttribute('aria-expanded',YO.ac.has(s));return}if(r.dataset.a)return;if(r.dataset.s)yoKisi(r.dataset.s);else if(r.dataset.k&&typeof oAc==='function')oAc(r.dataset.k)};
yoI.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('tr.yor')){e.preventDefault();e.target.click()}};
yoD.onchange=yoK.onchange=()=>{try{localStorage.setItem('yoF',JSON.stringify([yoD.value,yoK.value]))}catch(_){}yoCiz()};
try{const s=JSON.parse(localStorage.getItem('yoF')||'null');if(s&&YDN[s[0]])yoD.value=s[0];if(s&&(s[1]===''||SOR.includes(s[1])))yoK.value=s[1]}catch(_){}
yoX.onclick=()=>{if(FA!==true)return;const V=yoHes({F,KU,KI,CH:typeof CH!=='undefined'&&CA===true?CH:{},FK:typeof HM!=='undefined'?HM.FK:{},k:yoK.value,d:yoD.value,bg:bugun()}),uz=yoUz(V)||[],r=[];
const kr=CRM===true,ch=typeof CA!=='undefined'&&CA===true;r.push(['Özet','Gerçekleşen faaliyet',V.g],['Özet','Ziyaret edilen kurum',kr?V.ku:''],['Özet','Görüşülen hoca',kr?V.ho:''],['Özet','Açık iş (anlık)',V.ac],['Özet','Geciken iş (anlık)',V.gc],['Özet','Demodaki cihaz (anlık)',ch?V.dm:'']);
V.P.forEach(p=>r.push(['Kişi',p.s||'Atanmamış',p.g,p.a,p.gc,kr?p.ku:'',p.son?fmt(p.son):'']));V.T.forEach(([t,n])=>r.push(['Faaliyet türü',FTUR[t]||t,n]));V.U.forEach(([u,n])=>r.push(['Ürün',u==='_'?'Ürün belirtilmemiş':URL_[u]||u,n]));
if(V.H.v)yoHu(V.H).forEach(([l,n,t])=>r.push(['Fırsat hunisi (tutar TL)',l,n,'','','',String(Math.round(t*100)/100).replace('.',',')]));
V.K.forEach(x=>r.push(['En çok faaliyet',x.ad,x.n,'','','',x.il]));uz.forEach(x=>r.push(['Uzun süredir gidilmeyen (cihazlı)',x.ad,x.n,'','','',x.gs===null?'Ziyaret kaydı yok':x.gs+' gün önce · '+x.u]));V.M.forEach(m=>r.push(['Aylık',m.a,m.n]));
const M=yoDm({F,KU,KI,CH:ch?CH:{},k:yoK.value,d:yoD.value,bg:V.bg}),pc=(n,d)=>'%'+yoPc(n,d)+' ('+n+')';
if(!kr)r.push(['Demo dönüşümü','Kurum kayıtları alınamadı','','','','','']);else{r.push(['Demo dönüşümü','Toplam',M.n,'','','',M.v?'Teklif '+pc(M.tk,M.n)+' · Satış '+pc(M.kz,M.n)+' · Kayıp '+pc(M.kb,M.n):M.n?'Fırsat aşaması girildikçe dolacak':'Bu dönemde demo yok']);
if(M.v){M.U.forEach(x=>r.push(['Demo dönüşümü',yoUA(x.u),x.n,'','','','Teklif '+pc(x.tk,x.n)+' · Satış '+pc(x.kz,x.n)+' · Kayıp '+pc(x.kb,x.n)]));M.KN.forEach(([n,s])=>r.push(['Demo kayıp nedeni',n,s]))}}
if(ch)M.D.forEach(x=>r.push(['Şu an demoda',(x.ad||'Kurum belirtilmemiş')+' · '+(x.u||'—'),'','','','',x.b?fmt(x.b)+(x.g?' (geçti)':''):'Bitiş yok']));
const csv=[['Bölüm','Kalem','Sayı / Gerçekleşen','Açık','Geciken','Ziyaret edilen kurum','Son faaliyet / Bilgi'],...r].map(x=>x.map(yoQ).join(';')).join('\r\n'),a=document.createElement('a');
a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv;charset=utf-8'}));a.download='yonetici-'+V.A+'_'+V.Z+(V.k?'-'+norm(V.k):'')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e3)};
yoP.onclick=()=>{document.body.classList.add('yoPr');print()};
addEventListener('beforeprint',()=>{if(!vYon.hidden)document.body.classList.add('yoPr')});addEventListener('afterprint',()=>document.body.classList.remove('yoPr'));
addEventListener('hashchange',()=>{if(location.hash==='#yonetici'&&vYon.hidden&&!tRapor.hidden)show('yonetici')});
// Realtime: faaliyet/kurum/kişi/cihaz kanalları ilKart'ı, faaliyet_kisileri hmRen'i çağırır
{const k0=ilKart;ilKart=function(){k0.apply(this,arguments);if(!vYon.hidden)yoRen()}}
if(typeof hmRen==='function'){const h0=hmRen;hmRen=function(){h0.apply(this,arguments);if(!vYon.hidden)yoRen()}}
if(!vYon.hidden||location.hash==='#yonetici')yoCiz()
