// B-211 "Bu hafta" önerileri: pano üstünde, yazıp-ekle kutusunun altında yatay şerit (sekme değil, DECISIONS sade). Kurala dayalı, AI/dış servis yok; her öneride NEDEN yazar.
// Kurallar (kök kurum = ust_id zincirinin tepesi; aynı kurum tek öneri, nedenler birleşir): a) cihazı olan, son ziyaret ≥45 gün; b) geciken açık iş (son 90 gün);
// c) demo bitişi ≤7 gün/geçmiş; d) hoca (≥3 görüşme) ile 60+ gün görüşülmemiş; e) son 6 ayda ≥4 ziyaret ama bu ay yok; f) açık fırsatta teklif/ihale tarihi ≤7 gün/geçmiş (B-205). İleri tarihli planı olan kurumda a/d/e susar.
// Puan: cihaz + gecikme süresi + geçmiş sıklık. Ekle → yazıp-ekle önizlemesini doldurur (kaydetmez). Gizle → 14 gün (localStorage). Kart → haritada hastane kartı.
// Kişiselleştirme: ben() (kurumun il sorumlusu / kurumda kaydı / cihaz sorumlusu); "Herkes" seçilebilir. Eski şema (kurumlar/faaliyetler yok): şerit gizli.
const OE={tum:false,tm:null,son:null,gt:null},OMX=6,OUZ=45,
// Kural a: cihazı olan, ileri planı olmayan, son ziyareti OUZ+ gün önce (ya da hiç)
oUzK=(x,gs)=>x.ch.length>0&&!x.ileri&&(gs===null||gs>=OUZ),
oLs=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(_){return null}},
oDt=s=>new Date(s+'T12:00:00'),oG=(a,b)=>Math.round((oDt(b)-oDt(a))/864e5),
oKk=(M,id)=>{let k=id&&M[id],i=0;while(k&&k.ust_id&&M[k.ust_id]&&i++<5)k=M[k.ust_id];return k?k.id:null},
oGun=bg=>{let d=czD(oDt(bg),1);while(d.getDay()%6===0)d=czD(d,1);return ymd(d)},
oUr=L=>{const M={};L.forEach(h=>{const u=String(h.urun||'Cihaz').split(' ')[0];M[u]=(M[u]||0)+1});return Object.entries(M).map(([u,n])=>n+' '+u).join(', ')},
oGz=()=>{const g=oLs('oGz')||{},t=Date.now();let d=0;Object.keys(g).forEach(k=>{if(!(g[k]>t)){delete g[k];d=1}});if(d)oLs('oGz',g);return g};
// Saf hesap (test: oHes({F,KU,KI,CH,D,FK,b,bg})) → [{k,ad,il,ku,ki,p,N,y,tur,d,s,m}] puana göre
// Ortak toplama (oHes ve yönetici paneli oUz aynı kuralla çalışır): kök kurum başına son ziyaret, ileri plan, geciken, cihaz, demo; kişi başına görüşme
function oTop(c){const Fc=c.F||{},KUc=c.KU||{},KIc=c.KI||{},CHc=c.CH||{},Dc=c.D||{},FK=c.FK||{},b=c.b||'',bg=c.bg||bugun(),o=oDt(bg),
s6=ymd(czD(o,-183)),g90=ymd(czD(o,-90)),y7=ymd(czD(o,7)),ay=bg.slice(0,8)+'01',A={},P={},
a=k=>A[k]=A[k]||{son:'',n6:0,nay:0,ben:false,ileri:false,gec:[],ch:[],dm:[],fs:[]},
kk=f=>oKk(KUc,f.kurum_id)||(f.kisi_id&&KIc[f.kisi_id]?oKk(KUc,KIc[f.kisi_id].kurum_id):null);
Object.values(Fc).forEach(f=>{const k=kk(f),gt=f.durum==='gerceklesti'?pTr(f.gerceklesen_tarih||f.created_at):'';
if(gt)[...new Set([f.kisi_id,...(FK[f.id]||[])])].forEach(i=>{if(!i||!KIc[i])return;const p=P[i]=P[i]||{n:0,son:'',ben:false};p.n++;if(gt>p.son)p.son=gt;if(fKim(f,b))p.ben=true});
if(!k)return;const x=a(k);if(fKim(f,b))x.ben=true;
// B-205 kural f: açık fırsatta (ilgi/demo/teklif/ihale, iptal değil) teklif/ihale tarihi ≤ bugün+7 (geçmiş dahil); kartta en yakın gelecek, yoksa en yeni geçmiş tarih
if(FAA.includes(f.firsat_asama)&&f.durum!=='iptal'){const D=[['Teklif',pTr(f.teklif_tarihi)],['İhale',pTr(f.ihale_tarihi)]].filter(z=>z[1]&&z[1]<=y7).map(z=>({l:z[0],g:oG(bg,z[1])})),u=D.filter(z=>z.g>=0).sort((p,q)=>p.g-q.g)[0]||D.sort((p,q)=>q.g-p.g)[0];
if(u)x.fs.push({...u,a:f.firsat_asama,tl:fsTl(f.tahmini_tutar),ben:!b||fKim(f,b)})}
if(gt){if(gt>x.son)x.son=gt;if(gt>=s6)x.n6++;if(gt>=ay)x.nay++}
else if(f.durum==='planlandi'){const t=pTr(f.planlanan_tarih)||pTr(f.takip_tarihi);if(!t)return;if(t>=bg)x.ileri=true;else if(t>=g90&&(!b||fKim(f,b)))x.gec.push(oG(t,bg))}});
Object.values(CHc).forEach(h=>{if(h.ust_id&&CHc[h.ust_id]||h.parca_tipi&&!['monitor','buyuk_cihaz'].includes(h.parca_tipi))return;const k=oKk(KUc,h.kurum_id);if(!k||h.durum==='ofiste')return;
const x=a(k);x.ch.push(h);if(b&&h.sorumlu===b)x.ben=true;if(h.demo_bitis&&h.durum!=='satildi'&&pTr(h.demo_bitis)<=y7)x.dm.push(h)});
return{A,P,a,KUc,KIc,Dc,b,bg}}
function oHes(c){const{A,P,a,KUc,KIc,Dc,b,bg}=oTop(c);
const H={};Object.keys(P).forEach(i=>{const p=P[i],k=oKk(KUc,KIc[i].kurum_id);if(!k||p.n<3)return;const g=oG(p.son,bg);if(g<60)return;(H[k]=H[k]||[]).push({i,g,n:p.n,ben:p.ben,s:15+Math.min(p.n,10)*2+Math.min(g,365)/12});a(k)});
const R=[];Object.keys(A).forEach(k=>{const u=KUc[k],x=A[k];if(!u)return;const il=Dc[u.il]&&(Dc[u.il].s||Dc[u.il].sorumlu),me=!b||x.ben||il===b;
const hs=(H[k]||[]).filter(h=>me||h.ben).sort((p,q)=>q.s-p.s),fs=x.fs.filter(z=>me||z.ben).sort((p,q)=>p.g-q.g),N=[];let p=0,y=false,tur='ziyaret',ki=null;if(!me&&!hs.length&&!fs.length)return;
const gs=x.son?oG(x.son,bg):null;
if(fs.length){const z=fs[0];N.push(FAS[z.a]+' fırsatı · '+z.l+(z.g<0?' tarihi geçti ('+(-z.g)+' gün)':z.g===0?' bugün':' '+z.g+' gün sonra')+(z.tl?' · '+z.tl:'')+(fs.length>1?' (+'+(fs.length-1)+' fırsat)':''));p+=40+(z.g<0?10:0)+(fs.length-1)*5;y=true}
if(me&&oUzK(x,gs)){N.push(oUr(x.ch)+' · '+(gs===null?'ziyaret kaydı yok':'son ziyaret '+gs+' gün önce'));p+=30+Math.min(x.ch.length,10)*4+Math.min(gs===null?120:gs,180)/4}
if(x.gec.length){const m=Math.max(...x.gec);N.push(x.gec.length+' geciken iş'+(m>1?' (en eskisi '+m+' gün)':''));p+=25+x.gec.length*6+m/3;y=true}
if(me&&x.dm.length){const g=Math.min(...x.dm.map(h=>oG(bg,pTr(h.demo_bitis)))),s=x.dm.map(h=>h.seri_no||h.urun).filter(Boolean).slice(0,2).join(', ');
N.push((g<0?'Demo bitişi geçti ('+(g>=-60?(-g)+' gün':fmt(x.dm.map(h=>pTr(h.demo_bitis)).sort()[0]))+')':g===0?'Demo bugün bitiyor':'Demo bitişi '+g+' gün sonra')+(s?' · '+s:''));p+=35+(g<0?15:0)+(x.dm.length-1)*5;y=true}
if(hs.length&&!x.ileri){const h=hs[0];ki=h.i;N.push(KIc[h.i].ad+' · son görüşme '+h.g+' gün önce'+(hs.length>1?' (+'+(hs.length-1)+' hoca)':''));p+=h.s+(hs.length-1)*3;if(N.length===1)tur='hekim_gorusmesi'}
if(me&&!x.ileri&&x.n6>=4&&x.nay===0&&!oUzK(x,gs)){N.push('son 6 ayda '+x.n6+' ziyaret, bu ay yok');p+=10+Math.min(x.n6,12)*2}
if(!N.length)return;p+=Math.min(x.n6,10);
const ku=ki&&KUc[KIc[ki].kurum_id]?KIc[ki].kurum_id:k,s=b||il||'';
R.push({k,ad:u.ad,il:u.il,ku,ki,p:Math.round(p*10)/10,N,y,tur,d:oGun(bg),s,m:(KUc[ku]||u).ad+(tur==='hekim_gorusmesi'?' hoca görüşmesi':' ziyareti'),nd:N.join('; ')})});
return R.sort((p,q)=>q.p-p.p||p.ad.localeCompare(q.ad,'tr'))}
function oRen(){clearTimeout(OE.tm);OE.tm=setTimeout(oCiz,60)}
function oKim(){const b=ben();oKs.options[0].disabled=!b;if(!b)return'';return oKs.value==='*'?'':b}
function oCiz(){clearTimeout(OE.tm);if(vPano.hidden)return;oS.hidden=FA===false||CRM===false;if(oS.hidden)return;
const kat=oLs('oKat')===true;oKat.setAttribute('aria-expanded',!kat);oL.hidden=kat;
if(FA!==true||CRM!==true){oSay.textContent='';oTum.hidden=true;oL.innerHTML='<div class="durum yuk">Öneriler hazırlanıyor…</div>';return}
let L;try{const gz=oGz();L=oHes({F,KU,KI,CH:typeof CH!=='undefined'&&CA===true?CH:{},D,FK:typeof HM!=='undefined'?HM.FK:{},b:oKim(),bg:bugun()}).filter(o=>!gz[o.k])}
catch(e){oSay.textContent='';oTum.hidden=true;oL.innerHTML=`<span class="stats">Öneriler hesaplanamadı: ${esc(e.message)}</span>`;return}
OE.L=L;oSay.textContent=L.length?'· '+L.length:'';oTum.hidden=L.length<=OMX;oTum.textContent=OE.tum?'Daha az':'Tümü ('+L.length+')';oL.classList.toggle('tum',OE.tum);
if(!L.length){oL.innerHTML=`<span class="stats">Bu hafta için öneri yok${oKim()?' (yalnız sizin kurumlarınız; "Herkes" seçebilirsiniz)':''}.</span>`;return}
oL.innerHTML=(OE.tum?L:L.slice(0,OMX)).map(o=>`<div class="oc${o.y?' y':''}" data-k="${esc(o.k)}" tabindex="0" role="button" aria-label="${esc(o.ad)}: haritada aç"><div class="ot"><b>${esc(o.ad)}</b><small>${esc(o.il||'')}</small></div><ul>${o.N.map(n=>`<li>${esc(n)}</li>`).join('')}</ul><div class="row"><button class="b p" type="button" data-e="1">Ekle</button><button class="b" type="button" data-g="1">Gizle</button></div></div>`).join('')}
function oEkle(o){if(yM.value.trim()&&!confirm('Yazılmış metin silinip öneri doldurulsun mu?'))return;KY.sM=0;kySifir();yM.value=o.m;kyCoz();kyKu(o.ku,1);if(o.ki)kyKi(o.ki,1);
yTur.value=o.tur;KY.man.tur=1;yOn(yTur,0);kyDur('planlandi',1);yPlT.value=o.d;KY.man.plan=1;yOn(yPlT,0);if(o.s)yS.value=o.s;yErr.textContent='';yOk.hidden=true;
if(o.nd){yOnB.textContent='Öneri nedeni (kayda yazılmaz): '+o.nd;yOnB.hidden=false}yDet.hidden=false;yOnz.hidden=true;if(typeof yBoy==='function')yBoy();if(vKayit.scrollIntoView)vKayit.scrollIntoView({block:'start'});yM.focus()}
function oGizle(k){const g=oGz();g[k]=Date.now()+14*864e5;oLs('oGz',g);OE.son=k;const u=KU[k];tost((u?u.ad:"Öneri")+" 14 gün gizlendi.",oGeri);oCiz()}
function oAc(k){const u=KU[k];if(!u)return;show('map');if(u.il&&typeof sel==='function')sel(u.il);if(typeof hmAc==='function')hmAc(k)}
oL.onclick=e=>{const c=e.target.closest('.oc');if(!c)return;const o=(OE.L||[]).find(x=>x.k===c.dataset.k);if(!o)return;if(e.target.closest('[data-e]'))oEkle(o);else if(e.target.closest('[data-g]'))oGizle(o.k);else oAc(o.k)};
oL.onkeydown=e=>{if(e.key==='Enter'&&e.target.classList.contains('oc')){e.preventDefault();oAc(e.target.dataset.k)}};
function oGeri(){const g=oGz();delete g[OE.son];oLs("oGz",g);tost("");oCiz()}
oKat.onclick=()=>{oLs('oKat',!(oLs('oKat')===true));oCiz()};oTum.onclick=()=>{OE.tum=!OE.tum;oCiz()};
oKs.value=oLs('oKim')==='*'?'*':'';oKs.onchange=()=>{oLs('oKim',oKs.value);oCiz()};
{const c0=pnCiz;pnCiz=function(){c0.apply(this,arguments);oRen()}}
if(!vPano.hidden)oRen()

// B-202 yönetici paneli: "uzun süredir gidilmeyen ve cihazı olan" kurumlar (kural a, oHes ile aynı kişiselleştirme). → [{k,ad,il,n,u,gs}] en uzun önce
function oUz(c){const{A,KUc,Dc,b,bg}=oTop(c),R=[];Object.keys(A).forEach(k=>{const u=KUc[k],x=A[k];if(!u)return;const il=Dc[u.il]&&(Dc[u.il].s||Dc[u.il].sorumlu);if(b&&!x.ben&&il!==b)return;
const gs=x.son?oG(x.son,bg):null;if(oUzK(x,gs))R.push({k,ad:u.ad,il:u.il||'',n:x.ch.length,u:oUr(x.ch),gs,son:x.son})});
return R.sort((p,q)=>(q.gs===null?1e9:q.gs)-(p.gs===null?1e9:p.gs)||q.n-p.n||p.ad.localeCompare(q.ad,'tr'))}
