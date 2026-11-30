// Harita yakınlaştırma (kullanıcı isteği 2026-11-29, DECISIONS sade/sekme yok): il tıklanınca SVG viewBox ~400 ms ile o ile yaklaşır, diğer iller soluklaşır.
// Kurumlar pin: konum kullanılmaz (kullanıcı kararı 2026-11-29); pinler il şeklinin içinde isPointInFill ızgarasına eşit aralıkla dizilir, ada göre sıralı. Vurgu: faaliyet sayısı (boyut) ve son faaliyet yakınlığı (renk).
// Birimler (ust_id) ayrı pin değil, ana hastanenin kartında bölüm olur. Pin → yan panelde (mobilde alttan) hastane kartı: cihazlar, faaliyetler bölüm → hoca gruplu.
// Dış servis yok. Eski şema (kurumlar/faaliyetler yok): tip ve kartta hata/boş metni.
const HM={ho:new Set(),z:null,bek:null,vb:[0,0,1000,428],an:0,k:null,tum:false,kir:false,tm:null,FK:{},fk:null},TV=[0,0,1000,428],
hmP=n=>[...svg.querySelectorAll('path')].find(e=>e.dataset.n===n),
hmKs=n=>CRM===true?Object.values(KU).filter(k=>k.il===n&&!(k.ust_id&&KU[k.ust_id])).sort(byAd):[],
hmCo=k=>Object.values(KU).filter(u=>u.ust_id===k.id),
hmFa=k=>{if(typeof F==='undefined'||FA!==true)return[];const C=new Set([k.id,...hmCo(k).map(u=>u.id)]);return Object.values(F).filter(f=>C.has(f.kurum_id))},
hmT=f=>f.durum==='planlandi'?pT(f):pTr(f.gerceklesen_tarih||f.created_at),
hmSon=A=>A.filter(f=>f.durum==='gerceklesti').map(f=>pTr(f.gerceklesen_tarih||f.created_at)).sort().pop()||'',
hmRk=s=>{if(!s)return'hp0';const g=(new Date(bugun())-new Date(s))/864e5;return g<=30?'hp3':g<=180?'hp2':'hp1'},
HSW=new Set(['hastanesi','hastane','eğitim','ve','araştırma','tıp','fakültesi','fakultesi','egitim','arastirma']),
hmKis=a=>{const w=(a||'').split(/\s+/).filter(x=>x&&!HSW.has(x.toLocaleLowerCase('tr'))).join(' ')||a||'';return w.length>24?w.slice(0,23)+'…':w},
HBL=[['KVC',/kvc|kalp damar|kardiyovaskuler|kalp cerrahi/],['Anestezi',/anestez/],['YBÜ',/\bybu\b|yogun bakim/],['Ameliyathane',/ameliyathane/],['Onkoloji',/onkoloji/],['Nöroloji',/noroloji|norosirurji|beyin cerrahi/],['Çocuk',/cocuk|pediatri/],['Kardiyoloji',/kardiyoloji/],['Acil',/\bacil\b/]],
// Tur 5: hocanın kişi kaydındaki birim (kisiler.kurum_id = alt birim) faaliyetin kurumundan önce gelir
hmId=f=>[...new Set([f.kisi_id,...(HM.FK[f.id]||[])].filter(i=>i&&KI[i]))],
hmBo=(f,k)=>{const C=i=>i&&i!==k.id&&KU[i]&&(typeof oKk==='function'?oKk(KU,i):KU[i].ust_id)===k.id;const p=hmId(f).map(i=>KI[i]).find(p=>C(p.kurum_id));if(p)return{t:KU[p.kurum_id].ad,r:0};if(C(f.kurum_id))return{t:KU[f.kurum_id].ad,r:0};const t=norm([f.ozet,f.ham_metin,f.notlar,pA(f,'kurum')].filter(Boolean).join(' '));const m=HBL.find(b=>b[1].test(t));return m?{t:m[0],r:1}:{t:'Genel',r:2}},
hmHo=f=>{const I=[...new Set([f.kisi_id,...(HM.FK[f.id]||[])].filter(i=>i&&KI[i]))];if(I.length)return{t:I.map(i=>KI[i].ad).join(', '),a:0};const a=pA(f,'kişi');return a?{t:a,a:1}:{t:'Kişi belirtilmemiş',a:0}};
const hmG=document.createElementNS(NS,'g');hmG.id='hmG';svg.appendChild(hmG);
const hmB=document.createElement('button');hmB.type='button';hmB.className='b';hmB.id='hmB';hmB.hidden=true;hmB.textContent='← Türkiye';hmB.onclick=()=>hmGeri();svg.parentNode.insertBefore(hmB,svg);
const hmL=document.createElement('div');hmL.id='hmL';hmL.className='stats';hmL.hidden=true;hmL.innerHTML='<span class="hd hp3"></span>son 30 gün <span class="hd hp2"></span>6 ay <span class="hd hp1"></span>daha eski <span class="hd hp0"></span>faaliyet yok · büyük işaret = çok faaliyet';svg.after(hmL);
const hK=document.createElement('section');hK.id='hK';hK.hidden=true;hK.setAttribute('aria-label','Hastane kartı');
function hmVb(t){cancelAnimationFrame(HM.an);const a=HM.vb.slice(),t0=performance.now(),st=n=>{const p=Math.min(1,Math.max(0,(n-t0)/400)),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
HM.vb=a.map((v,i)=>v+(t[i]-v)*e);svg.setAttribute('viewBox',HM.vb.map(v=>+v.toFixed(2)).join(' '));if(p<1)HM.an=requestAnimationFrame(st);else clearTimeout(HM.at)};HM.an=requestAnimationFrame(st);clearTimeout(HM.at);HM.at=setTimeout(()=>{cancelAnimationFrame(HM.an);st(t0+400)},600)}
function hmYak(n){const pa=hmP(n);if(!pa)return;if(vMap.hidden){HM.bek=n;return}const b=pa.getBBox();if(!b.width){HM.bek=n;return}HM.bek=null;
if(HM.k&&(!KU[HM.k]||KU[HM.k].il!==n))hmKap();HM.z=n;svg.classList.add('hz');svg.querySelectorAll('path').forEach(e=>e.classList.toggle('uz',e!==pa));
const d=Math.max(b.width,b.height)*.12;hmB.hidden=hmL.hidden=false;hmFkY();hmPin();hmVb([b.x-d,b.y-d,b.width+2*d,b.height+2*d])}
function hmGeri(){HM.z=HM.bek=null;hmKap();svg.classList.remove('hz');svg.querySelectorAll('path.uz').forEach(e=>e.classList.remove('uz'));hmG.innerHTML='';hmB.hidden=hmL.hidden=true;tip.textContent='Bir ile tıklayın.';hmVb(TV)}
// İl şeklinin içinde kalan ızgara noktaları (ada göre sıralı kurumlar); isPointInFill yoksa kutu ızgarası
function hmIz(pa,b,m){if(!m)return[];const pt=svg.createSVGPoint(),ic=(x,y)=>{try{pt.x=x;pt.y=y;return pa.isPointInFill(pt)}catch(_){return true}};
for(let c=Math.ceil(Math.sqrt(m))+1;c<=40;c+=2){const R=[];for(let i=1;i<=c;i++)for(let j=1;j<=c;j++){const x=b.x+b.width*j/(c+1),y=b.y+b.height*i/(c+1);if(ic(x,y))R.push([x,y])}
if(R.length>=m)return Array.from({length:m},(_,i)=>R[Math.floor((i+.5)*R.length/m)])}return Array.from({length:m},()=>[b.x+b.width/2,b.y+b.height/2])}
function hmPin(){hmG.innerHTML='';const n=HM.z,pa=n&&hmP(n);if(!pa)return;const b=pa.getBBox(),s=Math.max(b.width,b.height)/100,L=hmKs(n);
if(CRM!==true){tip.textContent=CRM===null?'Kurumlar yükleniyor…':kuErr;return}tip.textContent=L.length?n+': '+L.length+' kurum. Bir hastaneye dokunun.':n+' ilinde kayıtlı kurum yok.';
const G=hmIz(pa,b,L.length);
L.forEach(k=>{const [x,y]=G.shift(),A=hmFa(k),r=s*(1.6+Math.min(Math.sqrt(A.length),5)*.5),g=document.createElementNS(NS,'g');
g.setAttribute('class','hpin '+hmRk(hmSon(A))+(HM.k===k.id?' on':''));g.dataset.id=k.id;g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',k.ad+', '+A.length+' faaliyet');
const c=document.createElementNS(NS,'circle'),t=document.createElementNS(NS,'text');c.setAttribute('cx',x.toFixed(2));c.setAttribute('cy',y.toFixed(2));c.setAttribute('r',r.toFixed(2));
t.setAttribute('x',x.toFixed(2));t.setAttribute('y',(y+r+s*2.6).toFixed(2));t.setAttribute('font-size',(s*2.8).toFixed(2));t.setAttribute('stroke-width',(s*.7).toFixed(2));t.textContent=hmKis(k.ad);
const ti=document.createElementNS(NS,'title');ti.textContent=k.ad;g.append(ti,c,t);g.onclick=e=>{e.stopPropagation();hmAc(k.id)};g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();hmAc(k.id)}};hmG.appendChild(g)})}
function hmAc(id){if(HM.k!==id){HM.ho.clear();HM.hs=null}HM.k=id;HM.tum=false;hmG.querySelectorAll('.hpin').forEach(g=>g.classList.toggle('on',g.dataset.id===id));hmKart();if(!side.contains(hK))side.prepend(hK);hK.hidden=false;if(hK.scrollIntoView&&matchMedia('(min-width:861px)').matches)hK.scrollIntoView({block:'nearest'})}
function hmKap(){HM.k=null;hK.hidden=true;hmG.querySelectorAll('.hpin.on').forEach(g=>g.classList.remove('on'))}
function hmKart(){const k=KU[HM.k];if(!k){hmKap();return}let A=hmFa(k).sort((x,y)=>(hmT(y)||'').localeCompare(hmT(x)||'')),ac=A.filter(f=>f.durum==='planlandi').length,M=HM.tum?A.length:20;
hK.innerHTML=`<div class="hkh"><h2></h2><button class="b" type="button" id="hKx" aria-label="Kartı kapat">✕</button></div><div class="stats" id="hKs"></div>
<div id="hKc"></div><div id="hKf"></div>`;const Q=i=>hK.querySelector("#"+i),hKs=Q("hKs"),hKx=Q("hKx"),hKc=Q("hKc"),hKf=Q("hKf");
hK.querySelector('h2').textContent=k.ad;hKs.textContent=[TUR[k.tur]||k.tur,ac+' açık iş',A.length+' faaliyet'].filter(Boolean).join(' · ');
hKx.onclick=hmKap;
if(typeof chKur==='function')hKc.appendChild(chKur(k.id));
if(FA!==true){hKf.innerHTML=FA===null?dur('yuk','Faaliyetler yükleniyor…'):dur('hata',faErr,faR());return}if(!A.length){hKf.innerHTML=dur('bos','Bu kurumda kayıtlı faaliyet yok.');return}
// Birim (ust_id çocuğu; faaliyetin kurumu ya da hocanın kurumu) → hoca. Sıra: gerçek birimler, metinden bölüm, Genel; hocalar: kayıtlı, aday, belirtilmemiş; her grupta en yeni önce. Hoca başlığı: tüm işleri aç/kapat.
// Tur 5: metinden bölüm bulunamayan (Genel) ama hocası belli kayıt → o hocanın bu kurumdaki en sık bölümü
const BO=new Map(A.map(f=>[f.id,hmBo(f,k)])),KB={};A.forEach(f=>{const b=BO.get(f.id);if(b.r<2)hmId(f).forEach(i=>{const m=KB[i]=KB[i]||{};m[b.t]=m[b.t]||{n:0,r:b.r};m[b.t].n++})});
const kb=i=>{const m=KB[i];if(!m)return null;const [t,v]=Object.entries(m).sort((x,y)=>y[1].n-x[1].n||x[1].r-y[1].r)[0];return{t,r:v.r}};
A.forEach(f=>{if(BO.get(f.id).r<2)return;const i=hmId(f).find(kb);if(i)BO.set(f.id,kb(i))});
// Tur 5: hocalar bölümden bağımsız tek liste (son görüşme = en yeni gerçekleşen, toplam iş); isme dokununca yalnız o hocanın tüm işleri
const HS=new Map(),ad=(key,t,a,f,b)=>{if(!HS.has(key))HS.set(key,{key,t,a,b,L:[]});HS.get(key).L.push(f)};
A.forEach(f=>{const I=hmId(f);I.forEach(i=>{const p=KI[i],u=p.kurum_id&&KU[p.kurum_id]&&p.kurum_id!==k.id&&KU[p.kurum_id].ust_id?KU[p.kurum_id].ad:'';ad('k:'+i,p.ad,0,f,u||(kb(i)||{}).t||'')});if(!I.length){const a=pA(f,'kişi');if(a)ad('a:'+a,a,1,f,BO.get(f.id).r<2?BO.get(f.id).t:'')}});
const HL0=[...HS.values()].map(x=>Object.assign(x,{s:hmSon(x.L)})).sort((x,y)=>x.a-y.a||(y.s||'').localeCompare(x.s||'')||y.L.length-x.L.length);
if(HM.hs&&!HS.has(HM.hs))HM.hs=null;const hs=HM.hs&&HS.get(HM.hs);
let hh=HL0.length?`<div id="hKh"><h3 class="pdg">Hocalar <small>${HL0.length}</small></h3>`+HL0.map(x=>`<div class="stats hhs${x.a?' aday':''}"><button type="button" class="hhb" data-s="${esc(x.key)}" aria-pressed="${HM.hs===x.key}" title="${HM.hs===x.key?'Tüm hocalar':'Bu hocanın tüm işleri'}">${HM.hs===x.key?'<b>'+esc(x.t)+'</b>':esc(x.t)}</button>${x.b?' · '+esc(x.b):''} · ${x.s?'son görüşme '+fmt(x.s):'görüşme yok'} · ${x.L.length} iş${x.a?' · aday · doğrulanmadı':''}</div>`).join('')+'</div>':'';
if(hs){const S=new Set(hs.L.map(f=>f.id));A=A.filter(f=>S.has(f.id));hh+=`<div class="stats" id="hKhs">${esc(hs.t)}: tüm işler (${A.length}) <button type="button" class="b" id="hKha">Tüm hocalar</button></div>`}
const B=new Map();A.forEach(f=>{const bo=BO.get(f.id),h=hmHo(f),hk=(h.a?'a:':h.t==='Kişi belirtilmemiş'?'y:':'k:')+h.t;if(!B.has(bo.t))B.set(bo.t,{r:bo.r,H:new Map()});const H=B.get(bo.t).H;if(!H.has(hk))H.set(hk,{h,hk,L:[]});H.get(hk).L.push(f)});
const hr=x=>x.hk[0]==='k'?0:x.hk[0]==='a'?1:2;let o='',gz=0;[...B.entries()].sort((x,y)=>x[1].r-y[1].r).forEach(([bo,{H}])=>{const HL=[...H.values()].sort((x,y)=>hr(x)-hr(y));let n=0;HL.forEach(x=>n+=x.L.length);o+=`<div class="hbl"><h3>${esc(bo)} <small>${n}</small></h3>`;HL.forEach(({h,hk,L})=>{const id=bo+"|"+hk,ac=HM.tum||!!HM.hs||HM.ho.has(id),G=ac?L:L.slice(0,3);if(G.length<L.length)gz=1;
o+=`<div class="hho${h.a?' aday':''}"><h4><button type="button" class="hhb" data-h="${esc(id)}" aria-expanded="${ac}" title="${ac?'Kapat':'Bu hocayla tüm işler'}">${esc(h.t)}</button> <small>${L.length} iş</small>${h.a?' <small title="Trello aktarımından aday; doğrulanmadı">aday · doğrulanmadı</small>':''}</h4>`;
G.forEach(f=>{const t=hmT(f),oz=(f.ozet||(f.ham_metin||'').split('\n')[0]||'').trim();o+=`<div class="hfr${f.durum==='planlandi'?' plan':''}" data-id="${esc(f.id)}" tabindex="0" role="button"><span class="hft">${t?fmt(t):'—'}${f.durum==='planlandi'?' · plan':''} · ${esc(FTUR[f.tur]||f.tur||'')}</span>${(f.urunler||[]).map(u=>`<span class="uc ${pUc(u)}">${esc(URL_[u]||u)}</span>`).join('')}<span class="hfo">${esc(oz.length>90?oz.slice(0,90)+'…':oz)}</span>${f.sorumlu?`<small>${esc(f.sorumlu)}</small>`:''}</div>`});if(G.length<L.length)o+=`<button type="button" class="hhm" data-h="${esc(id)}">+${L.length-G.length} iş daha</button>`;o+='</div>'});o+='</div>'});
if(gz)o+=`<button class="b" type="button" id="hKt">Tümünü göster (${A.length})</button>`;hKf.innerHTML=hh+o;const hKt=Q("hKt");if(hKt)hKt.onclick=()=>{HM.tum=true;hmKart()};const hKha=Q("hKha");if(hKha)hKha.onclick=()=>{HM.hs=null;hmKart()};hKf.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{HM.hs=HM.hs===b.dataset.s?null:b.dataset.s;hmKart()});
hKf.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{const i=b.dataset.h;if(HM.tum){HM.tum=false;HM.ho.clear()}else HM.ho.has(i)?HM.ho.delete(i):HM.ho.add(i);hmKart()});
hKf.querySelectorAll('.hfr').forEach(r=>{r.onclick=()=>pnAc(r.dataset.id);r.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();pnAc(r.dataset.id)}}})}
// faaliyet_kisileri: harita ilk açıldığında bir kez yüklenir; tablo yoksa sessizce yalnız kisi_id kullanılır
async function hmFkY(){if(HM.fk!==null)return;HM.fk=false;const {data,error}=await sb.from('faaliyet_kisileri').select('faaliyet_id,kisi_id');if(error||!data)return;HM.FK={};data.forEach(r=>(HM.FK[r.faaliyet_id]=HM.FK[r.faaliyet_id]||[]).push(r.kisi_id));HM.fk=true;hmRen();if(typeof oRen==='function')oRen();
sb.channel('faaliyet_kisileri').on('postgres_changes',{event:'*',schema:'public',table:'faaliyet_kisileri'},p=>{const o=p.old||{},n=p.new||{};if(o.faaliyet_id&&HM.FK[o.faaliyet_id])HM.FK[o.faaliyet_id]=HM.FK[o.faaliyet_id].filter(i=>i!==o.kisi_id);if(p.eventType!=='DELETE'&&n.faaliyet_id)(HM.FK[n.faaliyet_id]=HM.FK[n.faaliyet_id]||[]).push(n.kisi_id);hmRen()}).subscribe()}
function hmRen(){clearTimeout(HM.tm);HM.tm=setTimeout(()=>{if(vMap.hidden){HM.kir=true;return}HM.kir=false;if(HM.z)hmPin();if(HM.k&&!hK.hidden)hmKart()},60)}
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||vMap.hidden||document.querySelector('dialog[open]')||/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||''))return;
if(HM.z)hmGeri()});
{const s0=sel,w0=show;sel=function(n){s0(n);if(!hK.hidden||HM.k)side.prepend(hK);if(HM.z!==n)hmYak(n)};
show=function(v){w0(v);if(v!=='map')return;if(HM.bek)hmYak(HM.bek);else if(HM.kir)hmRen()}}
