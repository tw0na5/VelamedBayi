// B-200 Haftalık faaliyet raporu: hızlı kayıttan oluşan F (kayit.js) ile KU/KI önbelleklerinden üretilir; ek veri girişi ve şema değişikliği yok.
// KVKK: ham_metin raporda kullanılmaz (yalnız ozet/sonraki_adim). Zaman damgaları yerel güne çevrilir (ymd); hafta Pzt–Paz.
const RP={w:null,tm:null},RDR={gerceklesti:'Gerçekleşti',planlandi:'Planlandı',iptal:'İptal'},RSN={olumlu:'Olumlu',notr:'Nötr',olumsuz:'Olumsuz',belirsiz:'Belirsiz'},RGN=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
const rpPzt=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-(x.getDay()+6)%7);return x},rpEk=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x},
rpGn=s=>new Date(s+'T00:00:00'),rpG=t=>t?ymd(new Date(t)):'',
// Faaliyetin rapor günü: gerçekleşti → gerçekleşen tarih, diğerleri → planlanan tarih (yoksa oluşturulma)
rpTs=f=>(f.durum==='gerceklesti'?f.gerceklesen_tarih:f.planlanan_tarih)||f.created_at||'',rpT=f=>rpG(rpTs(f)),rpMs=f=>+new Date(rpTs(f))||0,
rpK=f=>f.kurum_id||(KI[f.kisi_id]||{}).kurum_id||'',rpKA=f=>(KU[rpK(f)]||{}).ad||'Kurum belirtilmemiş',
rpU=f=>(f.urunler||[]).map(u=>URL_[u]||u).join(', '),rpGun=d=>d?RGN[rpGn(d).getDay()]+' '+fmt(d):'',
rpDr=f=>(RDR[f.durum]||f.durum||'')+(f.dogrulama_gerekli===true?' · doğrulanmadı':''),rpSn=f=>f.sonraki_adim?f.sonraki_adim+(f.takip_tarihi?' ('+fmt(f.takip_tarihi)+')':''):f.takip_tarihi?'Takip: '+fmt(f.takip_tarihi):'';
// Saf hesap (test: rpVeri(pazartesi,sorumlu,bugun))
function rpVeri(w,so,bg){bg=bg||bugun();const A=ymd(w),Z=ymd(rpEk(w,6)),L=Object.values(F).filter(f=>!so||fKim(f,so)),by=(x,y)=>rpMs(x)-rpMs(y);
const H=L.filter(f=>{const d=rpT(f);return d>=A&&d<=Z}).sort(by),G=H.filter(f=>f.durum==='gerceklesti'),tr={},sn={};
G.forEach(f=>{tr[f.tur]=(tr[f.tur]||0)+1;const s=RSN[f.sonuc]?f.sonuc:'_';sn[s]=(sn[s]||0)+1});
const gm={};H.forEach(f=>{const k=rpK(f);(gm[k]=gm[k]||[]).push(f)});
const gr=Object.keys(gm).map(k=>({k,ad:(KU[k]||{}).ad||'',il:(KU[k]||{}).il||'',L:gm[k]})).sort((x,y)=>!x.ad-!y.ad||y.L.length-x.L.length||x.ad.localeCompare(y.ad,'tr'));
// Takip penceresi: bu haftaysa bugünden, geçmiş haftada hafta sonrasından, gelecek haftada hafta başından itibaren 7 gün
const r=bg>=A&&bg<=Z?bg:bg>Z?ymd(rpEk(w,7)):A,S=ymd(rpEk(rpGn(r),7)),kp=f=>typeof faKap==='function'&&faKap(f);
// Hafta başından önce kalmış açık takipler de dahil (gecikmiş); gc: gecikme ölçütü (geçmiş haftada hafta sonu, değilse bugün)
const gc=t=>bg>Z?t<=Z:t<bg,TK=L.filter(f=>{if(!f.takip_tarihi||f.durum==='iptal'||kp(f))return false;const c=rpG(f.created_at);return c>=A&&c<=Z||f.takip_tarihi<=S}).sort((x,y)=>x.takip_tarihi<y.takip_tarihi?-1:x.takip_tarihi>y.takip_tarihi?1:0);
// Yalnız seçili haftadan önceki gerçekleşmemiş planlar (hafta içindekiler zaten 'Planlanan (bekleyen)')
const GP=L.filter(f=>{const d=rpT(f);return f.durum==='planlandi'&&d<bg&&d<A}).sort(by),bos=so?Object.values(F).filter(f=>{const d=rpT(f);return !f.sorumlu&&d>=A&&d<=Z}).length:0;
// Tur 5: Ertelenen = notlarda kyErK'nin yazdığı "[ertelendi: eski→yeni, kişi]" eski günü bu haftada (planlanan_tarih ileri taşındığı için H'de yok); iptal edilmişse Yapılmadı'da sayılır.
// Tur 6: kümeler ayrık, H = G + P + YP. P = günü gelmemiş plan (bekleyen), YG = günü geçmiş gerçekleşmemiş plan, I = iptal; Yapılmadı YP = I + YG (nedenli liste). Önceden günü geçen plan P'de de sayılıyordu.
const ER=L.filter(f=>f.durum!=='iptal'&&rpEr(f).some(x=>x.e>=A&&x.e<=Z)).map(f=>({f,x:rpEr(f).filter(x=>x.e>=A&&x.e<=Z).pop()})).sort((a,b)=>a.x.e<b.x.e?-1:a.x.e>b.x.e?1:0),
YG=H.filter(f=>f.durum==='planlandi'&&rpT(f)<bg),I=H.filter(f=>f.durum==='iptal'),YP=H.filter(f=>f.durum==='iptal'||f.durum==='planlandi'&&rpT(f)<bg);
return{A,Z,bg,H,G,P:H.filter(f=>f.durum==='planlandi'&&rpT(f)>=bg),I,YG,UR:rpUr(G,A,Z,so),tr,sn,ku:new Set(G.map(rpK).filter(Boolean)).size,gr,TK,GP,gc,bos,ER,YP}}
const RER=/\[ertelendi: (\d\d)\.(\d\d)\.(\d{4})→(\d\d)\.(\d\d)\.(\d{4}), ([^\]]*)\]/g,rpEr=f=>[...String(f.notlar||'').matchAll(RER)].map(m=>({e:m[3]+'-'+m[2]+'-'+m[1],y:m[6]+'-'+m[5]+'-'+m[4],k:m[7].trim()})),
rpYn=f=>f.durum==='iptal'?'İptal'+((String(f.notlar||'').match(/\[iptal: [^,\]]*, ([^\]]*)\]/)||[])[1]?' ('+String(f.notlar).match(/\[iptal: [^,\]]*, ([^\]]*)\]/)[1].trim()+')':''):'Plan günü geçti, gerçekleşmedi';
// Tur 6: ürün bazlı sayı. n = gerçekleşen faaliyetlerde metin eşleşmesi (özet, sonraki adım, ürünler); s = haftadaki stok kullanım adedi (SHr son 200 hareket, stok.js; yoksa 0). Hekim adı/ham_metin kullanılmaz.
const RUR=[['LMA',/\blma\b/],['NIRS/sensör',/\bnirs\b|sensor/],['Casibrain monitör',/casibrain|monitor/],['Solüsyon',/solusyon|soluyon/]],rpUt=f=>norm([f.ozet,f.sonraki_adim,rpU(f)].filter(Boolean).join(' ')),
rpUr=(G,A,Z,so)=>{const SH=(typeof SHr!=='undefined'&&Array.isArray(SHr)?SHr:[]).filter(h=>{const d=rpG(h.created_at);return h.tur==='kullanim'&&d>=A&&d<=Z&&(!so||h.kisi===so)});
return RUR.map(([a,r])=>({a,n:G.filter(f=>r.test(rpUt(f))).length,s:SH.filter(h=>r.test(norm(String(((typeof SK!=='undefined'&&SK[h.kalem_id])||{}).urun||'')))).reduce((t,h)=>t+Math.abs(+h.miktar||0),0)})).filter(x=>x.n||x.s)},
// İnceleme: SHr son 200 hareketle sınırlı; dolu ve en eski yüklü hareket haftanın başından sonraysa stok sayısı eksik olabilir (not gösterilir)
rpUe=A=>{const H=typeof SHr!=='undefined'&&Array.isArray(SHr)?SHr:[];if(H.length<200)return false;const m=H.map(h=>rpG(h.created_at)).filter(Boolean).sort()[0];return!!m&&m>A},RUE=' (stok sayısı eksik olabilir)',
rpUm=x=>x.a+' '+x.n+(x.s?' (stoktan '+x.s+')':''),
// Tur 6: pazartesi/salı ilk açılışta, bu hafta (filtreye göre) gerçekleşen yoksa önceki hafta
rpVar=so=>{const b=rpPzt(new Date()),d=new Date().getDay();return(d===1||d===2)&&!rpVeri(b,so).G.length?rpEk(b,-7):b};
// ---- Ekran ----
const rpTd=(l,v)=>`<td data-l="${l}">${esc(v||'')}</td>`,rpTb=(h,R)=>`<table class="rpt"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${R.join('')}</tbody></table>`,
rpKu=f=>(KU[rpK(f)]||{}).ad||'',rpSr=f=>(f.sorumlu||'')+(fEk(f).length?' + '+fEk(f).join(', '):''),rpKi=f=>(KI[f.kisi_id]||{}).ad||'',
rpSat=f=>`<tr>${rpTd('Tarih',rpGun(rpT(f)))}${rpTd('Tür',FTUR[f.tur]||f.tur)}${rpTd('Durum',rpDr(f))}${rpTd('Sorumlu',rpSr(f))}${rpTd('Kişi',rpKi(f))}${rpTd('Ürünler',rpU(f))}${rpTd('Özet',f.ozet)}${rpTd('Sonuç',RSN[f.sonuc])}${rpTd('Sonraki adım',rpSn(f))}</tr>`,
rpBx=(n,l,c)=>`<div class="cbx${c?' '+c:''}"><b>${n}</b><small>${l}</small></div>`,rpPl=(M,E)=>Object.entries(M).sort((x,y)=>y[1]-x[1]).map(([k,n])=>`<span class="pill">${esc(E[k]||k)} <b>${n}</b></span>`).join('')||'<span class="stats">—</span>';
function rpRen(){clearTimeout(RP.tm);RP.tm=setTimeout(rpCiz,30)}
function rpCiz(){clearTimeout(RP.tm);if(FA!==null){tRapor.hidden=tKayit.hidden;if(tRapor.hidden&&!vRapor.hidden){show('map');return}if(!tRapor.hidden&&vRapor.hidden&&location.hash==='#rapor'){show('rapor');return}}
if(vRapor.hidden)return;if(!RP.w||!RP.vd&&FA===true){if(FA===true)RP.vd=1;RP.w=FA===true?rpVar(rpSo.value):rpPzt(new Date())}const so=rpSo.value,A=ymd(RP.w),Z=ymd(rpEk(RP.w,6)),bu=A===ymd(rpPzt(new Date())),ge=A===ymd(rpEk(rpPzt(new Date()),-7));
rpH.textContent=fmt(A).slice(0,5)+' – '+fmt(Z);rpB.disabled=bu;rpBas.textContent=fmt(A)+' – '+fmt(Z)+(bu?' (bu hafta)':ge?' (geçen hafta)':'')+' · '+(so||'Tüm sorumlular')+' · Hazırlandı: '+new Date().toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short'});
rpYok.hidden=FA!==false;if(FA===false){rpYok.innerHTML=dur('hata',faErr,faR());rpI.innerHTML=rpKq();rpX.disabled=rpP.disabled=rpKp.disabled=rpSh.disabled=true;return}
if(FA===null){rpI.innerHTML=dur('yuk','Faaliyetler yükleniyor…');rpX.disabled=rpP.disabled=rpKp.disabled=rpSh.disabled=true;return}
const V=rpVeri(RP.w,so);
rpX.disabled=rpKp.disabled=rpSh.disabled=!V.H.length&&!V.TK.length&&!V.GP.length&&!V.ER.length;rpP.disabled=false;
let h=rpKq()+(so?`<div class="stats" id="rpBos">Not: sorumlusu boş kayıtlar bu filtrede gösterilmez${V.bos?' (bu hafta '+V.bos+' kayıt)':''}.</div>`:'')+
`<div class="coz rpz">${rpBx(V.G.length,'Gerçekleşen')}${rpBx(V.P.length,'Planlanan (bekleyen)')}${rpBx(V.H.length,'Hafta toplamı')}${rpBx(V.ku,'Farklı kurum')}${rpBx(V.TK.length,'Takip gereken')}${rpBx(V.GP.length,'Gerçekleşmemiş plan (önceki)',V.GP.length?'late':'')}</div><div class="coz rpe">${rpBx(V.ER.length,"Ertelenen")}${rpBx(V.YP.length,"Yapılmadı (iptal "+V.I.length+" + günü geçen "+V.YG.length+")",V.YP.length?"late":"")}</div><div class="stats" id="rpTp">Hafta toplamı ${V.H.length} = Gerçekleşen ${V.G.length} + Planlanan (bekleyen) ${V.P.length} + Yapılmadı ${V.YP.length}. Ertelenen bu toplama girmez.</div>`+
`<div class="rpd"><b>Tür</b>${rpPl(V.tr,FTUR)}</div><div class="rpd" id="rpUs"><b>Ürün</b>${V.UR.length?V.UR.map(x=>`<span class="pill">${esc(x.a)} <b>${x.n}</b>${x.s?' · stoktan '+x.s:''}</span>`).join('')+(V.UR.some(x=>x.s)&&rpUe(A)?'<span class="stats">'+RUE+'</span>':''):'<span class="stats">—</span>'}</div><div class="rpd"><b>Sonuç</b>${rpPl(V.sn,Object.assign({_:'Girilmemiş'},RSN))}</div><h3>Kurum bazlı faaliyetler</h3>`;
h+=V.gr.length?V.gr.map(g=>`<div class="rpk"><h4>${esc(g.ad||'Kurum belirtilmemiş')} <small>${esc(g.il)}${g.il?' · ':''}${g.L.length} faaliyet</small></h4>${rpTb(['Tarih','Tür','Durum','Sorumlu','Kişi','Ürünler','Özet','Sonuç','Sonraki adım'],g.L.map(rpSat))}</div>`).join(''):'<div class="durum bos">Bu hafta için faaliyet kaydı yok.</div>';
h+='<h3>Takip gereken</h3>'+(V.TK.length?rpTb(['Takip','Kurum','Kişi','Sorumlu','Sonraki adım','Özet'],V.TK.map(f=>`<tr>${rpTd('Takip',(V.gc(f.takip_tarihi)?'Gecikmiş · ':'')+fmt(f.takip_tarihi))}${rpTd('Kurum',rpKu(f))}${rpTd('Kişi',rpKi(f))}${rpTd('Sorumlu',f.sorumlu)}${rpTd('Sonraki adım',f.sonraki_adim)}${rpTd('Özet',f.ozet)}</tr>`)):'<div class="durum bos">Takip gereken faaliyet yok.</div>');
h+='<h3>Gerçekleşmemiş planlar <small class="stats">(seçili haftadan önceki)</small></h3>'+(V.GP.length?rpTb(['Planlanan','Kurum','Tür','Kişi','Sorumlu','Özet'],V.GP.map(f=>`<tr>${rpTd('Planlanan',rpGun(rpT(f)))}${rpTd('Kurum',rpKu(f))}${rpTd('Tür',FTUR[f.tur]||f.tur)}${rpTd('Kişi',rpKi(f))}${rpTd('Sorumlu',f.sorumlu)}${rpTd('Özet',f.ozet)}</tr>`)):'<div class="durum bos">Tarihi geçmiş, gerçekleşmemiş plan yok.</div>');
h+='<h3>Ertelenen</h3>'+(V.ER.length?rpTb(['Eski plan','Yeni tarih','Kurum','Tür','Erteleyen','Sorumlu','Özet'],V.ER.map(({f,x})=>`<tr>${rpTd('Eski plan',rpGun(x.e))}${rpTd('Yeni tarih',rpGun(x.y))}${rpTd('Kurum',rpKu(f))}${rpTd('Tür',FTUR[f.tur]||f.tur)}${rpTd('Erteleyen',x.k)}${rpTd('Sorumlu',f.sorumlu)}${rpTd('Özet',f.ozet)}</tr>`)):'<div class="durum bos">Bu hafta ertelenen plan yok.</div>');
h+='<h3>Yapılmadı <small class="stats">(iptal ya da bu hafta günü geçmiş, gerçekleşmemiş plan; bekleyen planlar ve önceki haftaların planları burada sayılmaz)</small></h3>'+(V.YP.length?rpTb(['Planlanan','Neden','Kurum','Tür','Sorumlu','Özet'],V.YP.map(f=>`<tr>${rpTd('Planlanan',rpGun(rpT(f)))}${rpTd('Neden',rpYn(f))}${rpTd('Kurum',rpKu(f))}${rpTd('Tür',FTUR[f.tur]||f.tur)}${rpTd('Sorumlu',f.sorumlu)}${rpTd('Özet',f.ozet)}</tr>`)):'<div class="durum bos">Bu hafta yapılmayan plan yok.</div>');
rpI.innerHTML=h}
// Tur 3: kişi filtresi varsayılanı "Ben" (ben() boşsa Tümü); elle seçim (RP.sm) korunur
function rpAc(){vRapor.hidden=false;if(!RP.sm){const b=ben();if(b&&[...rpSo.options].some(o=>o.value===b))rpSo.value=b}rpCiz()}
rpO.onclick=()=>{RP.vd=1;RP.w=rpEk(RP.w||rpPzt(new Date()),-7);rpCiz()};rpS.onclick=()=>{RP.vd=1;RP.w=rpEk(RP.w||rpPzt(new Date()),7);rpCiz()};rpB.onclick=()=>{RP.vd=1;RP.w=rpPzt(new Date());rpCiz()};rpSo.onchange=()=>{RP.sm=1;rpCiz()};
// Excel: index.html 'Excel'e aktar' kalıbı (; ayraç, UTF-8 BOM, formül enjeksiyonu kapalı)
const rpQ=v=>{let s=String(v??'');if(/^[\s\u00a0]*[=+\-@]|^[\t\r]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
rpX.onclick=()=>{if(FA!==true||!RP.w)return;const so=rpSo.value,V=rpVeri(RP.w,so),r=(b,f)=>[b,rpKu(f),(KU[rpK(f)]||{}).il,fmt(rpT(f)),FTUR[f.tur]||f.tur,rpDr(f),rpSr(f),rpKi(f),rpU(f),f.ozet,RSN[f.sonuc],f.sonraki_adim,fmt(f.takip_tarihi||'')];
const rows=[...V.gr.flatMap(g=>g.L.map(f=>r('Hafta',f))),...V.TK.map(f=>r('Takip gereken',f)),...V.GP.map(f=>r('Gerçekleşmemiş plan (önceki)',f)),...V.ER.map(({f,x})=>r(`Ertelenen (${fmt(x.e)} → ${fmt(x.y)}${x.k?', '+x.k:''})`,f)),...V.YP.map(f=>r('Yapılmadı: '+rpYn(f),f)),...V.UR.map(x=>['Ürün: '+x.a,'','',fmt(V.A)+' – '+fmt(V.Z),'','','','','',x.a,x.n+' gerçekleşen faaliyet'+(x.s?'; stoktan kullanım '+x.s+(rpUe(V.A)?RUE:''):''),'',''])];
const csv=[['Bölüm','Kurum','İl','Tarih','Tür','Durum','Sorumlu','Kişi','Ürünler','Özet','Sonuç','Sonraki adım','Takip tarihi'],...rows].map(x=>x.map(rpQ).join(';')).join('\r\n');
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv;charset=utf-8'}));a.download='faaliyet-raporu-'+V.A+(so?'-'+norm(so):'')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e3)};
// Yazdır / PDF: print CSS yalnızca body.rpPr iken rapor dışını gizler
rpP.onclick=()=>{document.body.classList.add('rpPr');print()};
addEventListener('beforeprint',()=>{if(!vRapor.hidden)document.body.classList.add('rpPr')});addEventListener('afterprint',()=>document.body.classList.remove('rpPr'));
tRapor.onclick=()=>show('rapor');addEventListener('hashchange',()=>{if(location.hash==='#rapor'&&vRapor.hidden&&!tRapor.hidden)show('rapor')});
// loadF bu dosyadan önce bitmiş olabilir
if(FA!==null)rpCiz()

// Tur 1: düz metin özet (WhatsApp vb.); ham_metin yok (KVKK). Kopyala her yerde, Paylaş yalnız navigator.share varsa
function rpMetin(){const so=rpSo.value,V=rpVeri(RP.w,so),L=['Haftalık faaliyet raporu · '+fmt(V.A)+' – '+fmt(V.Z)+' · '+(so||'Tüm sorumlular'),
'Gerçekleşen '+V.G.length+' · Planlanan (bekleyen) '+V.P.length+' · Kurum '+V.ku+' · Takip '+V.TK.length+' · Ertelenen '+V.ER.length+' · Yapılmadı '+V.YP.length+' (iptal '+V.I.length+' + günü geçen plan '+V.YG.length+')',
'Hafta toplamı '+V.H.length+' = gerçekleşen + bekleyen + yapılmadı (ertelenen ayrı)'];{const n=rpKqN();if(n)L.splice(1,0,'Not: '+n+' kayıt cihazda bekliyor (gönderilmedi), sayılara dahil değil.')}if(V.UR.length)L.push('Ürün: '+V.UR.map(rpUm).join(' · ')+(V.UR.some(x=>x.s)&&rpUe(V.A)?RUE:''));
// Tur 3: tür sayıları (çoktan aza); kurum grupları sayıya göre, "Kurum belirtilmemiş" en sonda (rpVeri sırası); ekip "+ X" ile
const tl=Object.entries(V.tr).sort((x,y)=>y[1]-x[1]).map(([k,n])=>(FTUR[k]||k)+' '+n).join(' · ');if(tl)L.push('Tür: '+tl);
const sat=f=>'- '+[rpGun(rpT(f)),FTUR[f.tur]||f.tur,f.durum!=='gerceklesti'?rpDr(f):'',fEk(f).length?rpSr(f):'',rpKi(f),f.ozet,f.sonraki_adim?'→ '+rpSn(f):''].filter(Boolean).join(' · ');
if(V.gr.length){L.push('');V.gr.forEach(g=>{L.push('*'+(g.ad||'Kurum belirtilmemiş')+'*'+(g.il?' ('+g.il+')':''));g.L.forEach(f=>L.push(sat(f)))})}
if(V.TK.length){L.push('','*Takip gereken*');V.TK.forEach(f=>L.push('- '+(V.gc(f.takip_tarihi)?'Gecikmiş · ':'')+fmt(f.takip_tarihi)+' · '+[rpKu(f),f.sonraki_adim||f.ozet].filter(Boolean).join(' · ')))}
if(V.GP.length){L.push('','*Gerçekleşmemiş planlar (önceki)*');V.GP.forEach(f=>L.push('- '+[rpGun(rpT(f)),rpKu(f),f.ozet].filter(Boolean).join(' · ')))}
if(V.ER.length){L.push('','*Ertelenen*');V.ER.forEach(({f,x})=>L.push('- '+[fmt(x.e)+' → '+fmt(x.y),rpKu(f),f.ozet,x.k].filter(Boolean).join(' · ')))}
if(V.YP.length){L.push('','*Yapılmadı*');V.YP.forEach(f=>L.push('- '+[rpGun(rpT(f)),rpYn(f),rpKu(f),f.ozet].filter(Boolean).join(' · ')))}return L.join('\n')}
const rpKop=async t=>{try{await navigator.clipboard.writeText(t);return true}catch(_){const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}a.remove();return ok}};
rpKp.onclick=async()=>{if(FA!==true||!RP.w)return;tost(await rpKop(rpMetin())?'Rapor metni kopyalandı.':'Kopyalanamadı; tarayıcı izin vermedi.')};
rpSh.hidden=typeof navigator.share!=='function';rpSh.onclick=async()=>{if(FA!==true||!RP.w)return;try{await navigator.share({title:'Haftalık faaliyet raporu',text:rpMetin()})}catch(e){if(e&&e.name!=='AbortError')tost('Paylaşılamadı: '+(e.message||e))}};
// Tur 10: çevrimdışı kuyruk (kayit.js vbKuyruk) uyarısı: bu kullanıcının gönderilmemiş kayıtları rapora dahil değil
function rpKqN(){let a=[];try{a=JSON.parse(localStorage.getItem('vbKuyruk')||'[]')}catch(e){}const u=me.textContent;return Array.isArray(a)&&u?a.filter(x=>x&&x.u===u).length:0}
function rpKq(){const n=rpKqN();return n?`<div class="stats late" id="rpKuy" role="status">${n} kayıt cihazda bekliyor (gönderilmedi), sayılara dahil değil.</div>`:''}
