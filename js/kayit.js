// B-103/B-209 Hızlı kayıt: serbest yazılan metinden faaliyet alanları önerilir (coz), kullanıcı görür/düzeltir, Kaydet.
// FA: null yükleniyor, true hazır, false tablo yok/hata (eski şema: düğme ve ekran gizlenir). F: faaliyet önbelleği.
const F={},URN=['Casibrain BR-100','Narcotrend','SafeLM','LMA','Nutrivent','Ağrı monitörü','diger'],URL_={diger:'Diğer'},
FTUR={ziyaret:'Ziyaret',hekim_gorusmesi:'Hekim görüşmesi',demo:'Demo',egitim:'Eğitim',kurulum:'Kurulum',teknik_servis:'Teknik servis',teslim:'Teslim',satinalma_gorusmesi:'Satın alma görüşmesi',bayi_gorusmesi:'Bayi görüşmesi',ihale:'İhale',kongre:'Kongre',diger:'Diğer'};
let FA=null,faErr='';
// B-205 Fırsat (migration 014): aşama null = fırsat değil. Eski şema: satırda firsat_asama anahtarı yoksa fırsat arayüzü gizli, alan gönderilmez.
const FAS={ilgi:'İlgi',demo:'Demo',teklif:'Teklif',ihale:'İhale',kazanildi:'Kazanıldı',kaybedildi:'Kaybedildi'},FAA=['ilgi','demo','teklif','ihale'],
fsV=()=>Object.values(F).some(f=>'firsat_asama' in f),
// Kısa tutar: 250000 → "250 B₺", 1250000 → "1,3 M₺"
fsTl=v=>{if(v==null||v===''||isNaN(+v))return'';const n=+v,f=(x,d)=>x.toLocaleString('tr-TR',{maximumFractionDigits:d});return n>=999500?f(n/1e6,1)+' M₺':n>=1e3?f(n/1e3,0)+' B₺':f(n,0)+' ₺'};
// Türkçe tutar: "250.000"→250000, "250.000,50"→250000.5, "1,5"→1.5, "250000.50"→250000.5; boş→null, geçersiz→NaN. fsG: 250000.5→"250.000,50"
const fsP=s=>{s=String(s??'').replace(/\s/g,'');if(!s)return null;if(s.includes(','))return/^\d{1,3}(\.\d{3})*,\d+$|^\d+,\d+$/.test(s)?+s.replace(/\./g,'').replace(',','.'):NaN;if(/^\d{1,3}(\.\d{3})+$/.test(s))return+s.replace(/\./g,'');return/^\d+(\.\d+)?$/.test(s)?+s:NaN},
fsG=v=>{if(v==null||v===''||isNaN(+v))return'';const n=+v;return n.toLocaleString('tr-TR',n%1?{minimumFractionDigits:2,maximumFractionDigits:2}:{maximumFractionDigits:0})},
// P0001: kişi-kurum tutarlılık tetikleyicisi (migration 015)
fsE=e=>kyAg(e)?'Bağlantı gerekli; bağlantı gelince tekrar deneyin.':e.code==='P0001'?'Seçili kişi bu kuruma ait değil; kişiyi değiştirin ya da kaldırın.':e.code==='23514'?'Geçersiz alan değeri.':e.message;
// KVKK (elle kayıt): 11 haneli TC no, 10-11 haneli telefon, "hasta" (hastane değil), yatak/protokol no → kaydetmeden önce onay (engel değil). kvH saf (test), kvOk onay sorar
// Tur 3: önce ISO/nokta tarih ve saat çıkarılır; telefon = (+90)0?5xx ile başlayan 10-11 hane (boşluk/tire/nokta/parantez ayraçlı), TC = ilk hanesi 0 olmayan bitişik 11 hane. "12 15 20 30" gibi diziler sayılmaz
// Tur 6: "hasta" sözü ürün kullanım cümlesinde (LMA/sensör/kullanıldı/vaka…) uyarmaz; "hasta adı" ya da "hasta"dan sonra büyük harfli ad ("hasta Ali", "hastası Y") her zaman uyarır
// İnceleme: istisna dar kalıp KVN ("hastada 3 LMA kullanıldı", "iki hastada LMA", "3 adet LMA hastada kullanıldı"); kalıp dışında kalan her "hasta" uyarır. Büyük harfli ad hasta'dan sonra (ürün adı hariç) ya da hemen önünde (ürün/il/kurum kelimesi hariç) her zaman uyarır
const KVA=/\bhasta(?!ne)\w*/,KVPw=/^(lma|nirs|casibrain|narcotrend|safelm|safe|nutrivent|br)$/,KVS='(\\d{1,4}|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on)',KVH='hasta(da|ya|lar|larda|lara)?',KVP='((adet|kutu|tane|paket) )?(lma|nirs|sensor|solusyon|prob|casibrain|narcotrend|safe ?lm|nutrivent)\\w*( (sensor|prob)\\w*)?',
KVN=new RegExp(' (('+KVS+' )?'+KVH+' ('+KVS+' )?'+KVP+'|'+KVS+' '+KVP+' '+KVH+') (kullan\\w*|takil\\w*|takt\\w*|verildi)(?= )','g'),
kvKw=w=>{const x=norm(w);return KVPw.test(x)||czIl().has(x)||typeof KU!=='undefined'&&Object.values(KU).some(k=>czW(k.ad).includes(x))},
kvHa=(s,n)=>{if(!KVA.test(n))return false;if(/\bhasta\w* ?(adi|adini|ismi|isim|isimli|soyadi)\b/.test(n))return true;const R=/(?:^|[^a-zçğıöşüA-ZÇĞİÖŞÜ])[Hh]asta(?!ne)[^\s,.;:!?]*[\s:,]+([A-ZÇĞİÖŞÜ][a-zçğıöşü]*)(?=[\s,.;:!?']|$)/g,R2=/([A-ZÇĞİÖŞÜ][a-zçğıöşü]+)[\s,]+[Hh]asta(?!ne)/g;let m;
while(m=R.exec(s))if(!KVPw.test(norm(m[1])))return true;while(m=R2.exec(s))if(!kvKw(m[1]))return true;return String(s).split(/[.;!?\n]+/).some(x=>KVA.test(czT(x).replace(KVN,'  ')))},
kvH=(...a)=>{const s=a.filter(Boolean).join(' ').replace(/\b\d{4}-\d{1,2}-\d{1,2}\b|\b\d{1,2}[./]\d{1,2}[./]\d{2,4}\b|\b\d{1,2}:\d{2}\b/g,' '),n=norm(s);
return/(?<![\d+])(\+?90[ \-.]?)?\(?0?5\d{2}\)?[ \-.]?\d{3}[ \-.]?\d{2}[ \-.]?\d{2}(?!\d)/.test(s)||/(?<!\d)[1-9]\d{10}(?!\d)/.test(s)||kvHa(s,n)||/\byatak ?(no|num)|\bprotokol ?(no|num)/.test(n)},
kvOk=(...a)=>!kvH(...a)||confirm('Not hasta bilgisi içeriyor olabilir; çıkarmanız önerilir. Yine de kaydedilsin mi?');
// ---- Çözümleme (saf fonksiyon; test: coz(metin,{KU,KI,now})) ----
const CZ={gen:new Set('hastanesi hastane hast universitesi universite fakultesi tip egitim arastirma merkezi merkez ve devlet ozel klinik klinigi klinikleri saglik bilimleri ile the of dr prof doc uzm op hoca hocam bey hanim'.split(' ')),
ay:'ocak subat mart nisan mayis haziran temmuz agustos eylul ekim kasim aralik'.split(' '),gun:['pazar','pazartesi','sali','carsamba','persembe','cuma','cumartesi'],g3:['paz','pzt','sal','car','per','cum','cmt'],
say:{bir:1,iki:2,uc:3,dort:4,bes:5,alti:6,yedi:7,sekiz:8,dokuz:9,on:10},
ur:[['Casibrain BR-100',/\b(casibrain\w*|nirs\w*|br ?100)\b/],['Narcotrend',/\b(narcotrend\w*|narkotrend\w*|eeg\w*)\b/],['SafeLM',/\b(safe ?lm\w*|videoskop\w*|video ?laringoskop\w*)\b/],['LMA',/\blma\w*\b/],['Nutrivent',/\bnutrivent\w*\b/],['Ağrı monitörü',/ agri (monitor|cihaz|demo)/]],
tur:[['teknik_servis',/\b(servis|ariza|tamir|bakim)\w*|\b(cihaz|sensor|kablo|prob|monitor|modul|parca|batarya|pil|ekran|adaptor|kamera)\w*( \w+){0,2} degis(tir|ti|im|ik)\w*/],['demo',/\bdemo\w*/],['kurulum',/\b(kurulum\w*|kuruldu\w*|montaj\w*)/],['egitim',/\begitim(?!\w*( ve)? arastirma)\w*/],['teslim',/\bteslim\w*|\b(cihaz|urun|monitor|numune|sensor|kutu|parca|sistem|kablo|lma|solusyon|malzeme|modul|prob|set|kit)\w*( \w+){0,2} (birak(t|il|acag|acak)\w*|verildi\b)/],['ihale',/\b(ihale|sartname)\w*/],['satinalma_gorusmesi',/\bsatin ?al(ma|in)\w*|\balim(i|lari|lar|ina|inda|indan|in)?\b|\bsiparis\w*/],['kongre',/\b(kongre|sempozyum)\w*/],['bayi_gorusmesi',/\bbayi\w*/],['hekim_gorusmesi',/\b(hoca\w*|doktor\w*|hekim\w*|prof|doc|dr|uzm)\b/]],
// gec: kelime sonu geçmiş zaman eki (kök ≥3 harf); gx: eke benzeyen isimler (il adları ayrıca); gk: tek başına kurum belirtmeyen genel kelimeler
gec:/^[a-z]{3,}[dt][iu][mk]?(ler|lar|niz|nuz)?$/,gx:new Set('ortopedi kadin satin egitim kendi simdi hamdi ferdi hayati efendi remzi'.split(' ')),
gk:new Set('sehir gazi yeni kent devlet universite universitesi egitim arastirma merkez merkezi ozel tip fakultesi hastane hastanesi saglik il ilce kamu askeri asker sehri'.split(' ')),
fut:/ (sonra|haftaya|yarin|gelecek|onumuzdeki|kadar|icinde|icerisinde) /,plan:/\b(\w+(ecek|acak|eceg|acag)\w*|plan\w*|gidilecek|randevu\w*)\b/,
son:/\b(ara(yacag\w*|nacak|sin|yalim|yin|yiniz)?|teklif\w*|gonder\w*|numune\w*|demo kur\w*|tekrar\w*|randevu\w*|toplanti\w*|takip\w*|hatirlat\w*|bilgi ver\w*|fiyat ver\w*)\b/};
const czT=s=>' '+norm(s||'').replace(/[^a-z0-9]+/g,' ')+' ',czW=s=>czT(s).trim().split(' ').filter(w=>w&&!CZ.gen.has(w)),
// Tur 6: ön ek eşleşmesi daha uzun bir il adının içindeyse sayılmaz ("gazi" ≠ "gaziantep")
czM=(w,tk)=>tk.some(t=>t===w||w.length>=4&&t.startsWith(w)&&![...czIl()].some(i=>i.length>w.length&&i.startsWith(w)&&t.startsWith(i))),
czIl=()=>CZ.il||(CZ.il=new Set((typeof ILLER!=='undefined'?ILLER:[]).map(n=>norm(n).replace(/[^a-z0-9]/g,'')))),
czG=t=>{const I=czIl();return t.trim().split(' ').some(w=>CZ.gec.test(w)&&!CZ.gx.has(w)&&!I.has(w))},czD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
// Tur 5: metinden tutar önerisi: "250.000 TL", "250 bin", "1,2 milyon", "₺250000"; para birimi ya da bin/milyon yoksa (ör. "3 LMA") null. Birden çoksa en büyüğü
const czTu=s=>{const R=/(₺\s*)?(\d+(?:[.,]\d+)*)\s*(milyon|mn|bin)?\s*(tl|₺|try|lira)?(?![a-zçğıöşü\d])/gi;let m,b=null;s=String(s||'').toLocaleLowerCase('tr');
while(m=R.exec(s)){if(!m[1]&&!m[3]&&!m[4]||m[3]==='mn'&&!m[1]&&!m[4])continue;let v=fsP(m[2]);if(!Number.isFinite(v))continue;v*=m[3]==='bin'?1e3:m[3]?1e6:1;v=Math.round(v*100)/100;if(v>0&&v<1e11&&(b==null||v>b))b=v}return b};
function czTarih(T,now,pl){const b=new Date(now.getFullYear(),now.getMonth(),now.getDate());let m;
m=T.match(/ (\d{1,2}) (\d{1,2})(?: (\d{2,4}))? /);if(m&&+m[2]>=1&&+m[2]<=12&&+m[1]>=1&&+m[1]<=31){let y=m[3]?+m[3]%100+2000:b.getFullYear(),d=new Date(y,m[2]-1,+m[1]);if(!m[3]&&d<b)d.setFullYear(y+1);return d}
if(m=T.match(new RegExp(' (\\d{1,2}) ('+CZ.ay.join('|')+')\\w* '))){let d=new Date(b.getFullYear(),CZ.ay.indexOf(m[2]),+m[1]);if(d<b)d.setFullYear(d.getFullYear()+1);return d}
if(m=T.match(/ (\d+|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on) (gun|hafta|ay)\w* (sonra|icinde|icerisinde) /)){const n=+m[1]||CZ.say[m[1]];if(m[2]==='ay'){const d=new Date(b);d.setMonth(d.getMonth()+n);return d}return czD(b,n*(m[2]==='gun'?1:7))}
const hf=/ (haftaya|gelecek hafta|onumuzdeki hafta|haftaki)/.test(T);
// Tur 4: planda bugünün gün adı = bugün (gerçekleşende 7 gün sonra); kısaltmalar (Pzt/Sal/Çar…) da gün adı
for(let i=0;i<7;i++){if(new RegExp(' ('+CZ.gun[i]+'(y?[ae]|d[ae]|gunu)?|'+CZ.g3[i]+') ').test(T)){let n=(i-b.getDay()+7)%7;if(!n&&!pl)n=7;const d=czD(b,n);if(hf&&n<=7-(b.getDay()||7))d.setDate(d.getDate()+7);return d}}
if(/ (obur gun|ertesi gun)/.test(T))return czD(b,2);if(/ yarin/.test(T))return czD(b,1);if(hf)return czD(b,7);
if(/ (gelecek ay|onumuzdeki ay|aya) /.test(T)){const d=new Date(b);d.setMonth(d.getMonth()+1);return d}
if(pl&&/ bugun/.test(T))return b;return null}
// Dönüş: {kurum:[id],kisi:[id],urunler:[],tur,durum,takip,plan,sonraki} (kurum/kisi: en iyi adaylar; 1 tane = kesin öneri)
function coz(s,c){c=c||{};const KUc=c.KU||{},KIc=c.KI||{},now=c.now||new Date(),T=czT(s),tk=T.replace(/ agri (?=(monitor|cihaz|demo))/g,' ').trim().split(' '),r={kurum:[],kisi:[],urunler:[],tur:'ziyaret',durum:'gerceklesti',takip:'',plan:'',sonraki:'',firsat:''};
if(!T.trim())return r;
const sg=String(s).split(/[.;!?,\n]+/).map(x=>x.trim()).filter(Boolean);let sn='';
sg.forEach(x=>{const t=czT(x);if(CZ.son.test(t)&&!(czG(t)&&!CZ.plan.test(t)))sn=x});r.sonraki=sn;
const A=sg.length>1&&sn?czT(sg.filter(x=>x!==sn).join(' ')):T,A2=A.replace(/ (gelecek|onumuzdeki) (hafta|ay)/g,' ');
// Açık gelecek işareti (-ecek/-acak, planla, yarın/haftaya) geçmiş ekini yener; "haftaya ara" gibi takip ifadesi tek cümledeyse yenmez
r.durum=CZ.plan.test(A2)||/ (yarin|haftaya)\b/.test(A2)&&!(czG(A2)&&CZ.son.test(A2))?'planlandi':'gerceklesti';
// Tur 3: gün adıyla başlayan satır ("Salı Bilkent KVC rutin kontrol", "1. Çarşamba …") geçmiş eki yoksa plan; "dün/önceki gün" gerçekleşti, tarih o gün (r.gt)
if(new RegExp('^ (\\d{1,2} )?(('+CZ.gun.join('|')+')(y?[ae]|d[ae]|gunu)?|'+CZ.g3.join('|')+') ').test(T)&&!czG(A))r.durum='planlandi';
if(/ (dun|dunku|onceki gun|evvelsi gun|evvelki gun) /.test(T)){r.durum='gerceklesti';r.gt=ymd(czD(new Date(now.getFullYear(),now.getMonth(),now.getDate()),/ dun(ku)? /.test(T)?-1:-2))}
const sc=(L,f)=>{let bs=0,o=[];L.forEach(x=>{const v=f(x);if(v>bs){bs=v;o=[x.id]}else if(v&&v===bs)o.push(x.id)});return o};
const ilT=ilv=>czM(norm(ilv||'').replace(/[^a-z0-9]/g,''),tk),zy={},kp={};
// zy: yalnızca genel kelime/il adıyla eşleşen kurum (ör. "Gazi'ye", "Aydın Devlet") doğrudan atanmaz, çip olur
r.kurum=sc(Object.values(KUc),k=>{const ws=czW(k.ad),il=norm(k.il||'').replace(/[^a-z0-9]/g,''),s0=ws.filter(w=>w!==il),sig=s0.length?s0:ws,mw=sig.filter(w=>czM(w,tk)),m=mw.length;
zy[k.id]=!mw.some(w=>!CZ.gk.has(w)&&w!==il)&&!(ilT(k.il)&&mw.some(w=>w!==il));
return kp[k.id]=m?m+m/sig.length+(ilT(k.il)?.5:0)+(T.includes(czT(k.ad))?1:0):0});r.kp=kp;
// Tur 3: eşit adaylar aynı kök ağacındaysa (ust_id) en üstteki (ana hastane) seçilir; özel birim adı metinde geçseydi puanı yüksek olurdu
if(r.kurum.length>1){const dp=id=>{let k=KUc[id],i=0;while(k&&k.ust_id&&KUc[k.ust_id]&&i<6){k=KUc[k.ust_id];i++}return[k?k.id:id,i]},D=r.kurum.map(id=>[id,...dp(id)]);
if(D.every(x=>x[1]===D[0][1])){const mn=Math.min(...D.map(x=>x[2])),U=D.filter(x=>x[2]===mn);if(U.length===1)r.kurum=[U[0][0]]}}
r.kz=r.kurum.length===1&&!!zy[r.kurum[0]];
// Kurum adayı varsa yalnızca o kurum(lar)daki kişiler önerilir
r.kisi=sc(Object.values(KIc),p=>{if(r.kurum.length&&!r.kurum.includes(p.kurum_id))return 0;const ws=czW(p.ad).filter(w=>w.length>=3),m=ws.filter(w=>czM(w,tk)).length;return m?m+m/ws.length+(r.kurum.includes(p.kurum_id)?1:0):0});
if(!r.kurum.length&&r.kisi.length===1&&KIc[r.kisi[0]]&&KUc[KIc[r.kisi[0]].kurum_id])r.kurum=[KIc[r.kisi[0]].kurum_id];
// Tür: kurum adındaki kelimeler (ör. "Dr. Lütfi Kırdar", "Eğitim ve Araştırma") hariç
const kw=r.kurum.length===1&&KUc[r.kurum[0]]?czT(KUc[r.kurum[0]].ad).trim().split(' '):[],At=kw.length?' '+A.trim().split(' ').filter(t=>!kw.some(w=>t===w||w.length>=4&&t.startsWith(w))).join(' ')+' ':A;
const tr=CZ.tur.find(([,re])=>re.test(At));if(tr)r.tur=tr[0];
// Tur 3: kurumsuz, kişisiz ve ziyaret/görüşme sözü yoksa (ofis, depo, imza) 'diger': rapordaki ziyaret sayısı şişmez
else if(!r.kurum.length&&!r.kisi.length&&!/ (ziyaret|gorus|gorust|gittim|gidildi|ugradim|ugranildi)\w*/.test(A))r.tur='diger';
// Tur 4: ziyaret/görüşme sözü + bırakma → teslim değil ziyaret (hoca varsa ve ziyaret/rutin kontrol sözü yoksa hekim görüşmesi)
if(r.tur==='teslim'&&/ (ziyaret|rutin kontrol|konust|gorust|gorusul)\w*/.test(At))r.tur=/ (ziyaret|rutin kontrol)/.test(At)||!/\b(hoca\w*|doktor\w*|hekim\w*|prof|doc|dr|uzm)\b/.test(At)?'ziyaret':'hekim_gorusmesi';
CZ.ur.forEach(([u,re])=>{if(re.test(T))r.urunler.push(u)});
// B-205 fırsat aşaması yalnız ÖNERİ: ihale/şartname > teklif (kullanıcı görmeden kayda yazılmaz, kyCoz)
// Tur 5: kazanıldı/kaybedildi kapalı aşama ipucu (ihale/teklif'i yener); tutar önerisi (r.tutar), "N adet LMA kullanıldı/bırakıldı" stok önerisi (r.stk)
r.firsat=/ (kazanildi|kazanildik|kazandik|kazanilmis|kazandigimiz|ihaleyi aldik|aldik ihaleyi) /.test(T)?'kazanildi':/ (kaybedildi|kaybettik|kaybedilmis|kaybetmis\w*|kaybettigimiz) /.test(T)?'kaybedildi':/ (ihale|sartname)\w* /.test(T)?'ihale':/ teklif\w* /.test(T)?'teklif':'';
// Tur 6: stok önerisi: sayı ürünün önünde ya da arkasında ("3 LMA kullanıldı", "LMA 3 adet kullanıldı"); ürün LMA/NIRS-sensör/solüsyon/prob (r.stu); "4 numara"/"no 4" → r.stn (sayı sanılmaz)
r.tutar=czTu(s);const T2=T.replace(/ (\d{1,2}) (numara|no) | (numara|no) (\d{1,2}) /,(x,a,b,c,d)=>{r.stn=a||d;return' '}),SN='(\\d{1,4}|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on)',SB='(adet |kutu |paket |tane |sise )?',SP='(lma|nirs|sensor|solusyon|prob)\\w*( (sensor|prob)\\w*)?',SV='(\\w+ )?(kullan\\w*|birak\\w*|takildi|takt\\w*|verildi|verdim) ';
let sm=T2.match(new RegExp(' '+SN+' '+SB+SP+' '+SV)),sn0,sb0,sp0;if(sm){sn0=sm[1];sb0=sm[2];sp0=sm[3]}else if(sm=T2.match(new RegExp(' '+SP+' '+SN+' '+SB+SV))){sp0=sm[1];sn0=sm[4];sb0=sm[5]}
if(sm){const n=+sn0||CZ.say[sn0];if(n>0&&n<=1000){r.stk={n,b:sb0?sb0.trim():''};r.stu=sp0==='nirs'?'sensor':sp0}}
// Tur 5: "teklif(i) verildi" teslim değil (rapordaki teslim şişmez); bırakma/teslim sözü yoksa sıradaki tür ya da satın alma görüşmesi
if(r.tur==='teslim'&&/ teklif\w* /.test(At)&&!/ (teslim\w*|birak\w*) /.test(At)){const t2=CZ.tur.find(([k,re])=>k!=='teslim'&&k!=='hekim_gorusmesi'&&re.test(At));r.tur=t2?t2[0]:'satinalma_gorusmesi'}
// Gerçekleşen kayıtta tarih, geçmiş eylemin tarihi olabilir ("salı günü demo yaptım"): gelecek işareti yoksa takip üretilmez
const d=czTarih(T,now,r.durum==='planlandi');if(d){const v=ymd(d);if(r.durum==='planlandi')r.plan=v;else if(CZ.fut.test(T)||CZ.plan.test(T)||!czG(A))r.takip=v}
// Tur 3: tarihsiz plan ("…sorulacak", "…alınacak") engellenmez; varsayılan yarın (r.pv: varsayılan, önizlemede belirtilir)
// Tur 4: takip/öğrenme ("ne oldu", "öğrenilecek", "sorulacak", "takip") tarihsizse 7 gün sonra (r.pv=7)
if(r.durum==='planlandi'&&!r.plan){const w=/ (ne oldu|ogren\w*|sorul\w*|takip\w*) /.test(T)?7:1;r.plan=ymd(czD(new Date(now.getFullYear(),now.getMonth(),now.getDate()),w));r.pv=w}
// Tur 4: erteleme/iptal sözü (önizlemede açık planı güncelleme önerisi)
r.ert=/ ertele\w* /.test(T)?'ertele':/ iptal\w* /.test(T)?'iptal':'';
// ertK: talep/emir kalıbı (ertelendi, ertele, ertelenecek) → varsayılan işaretli. İPTAL HİÇBİR ZAMAN varsayılan işaretli değil (geri dönüşü zor; orkestratör kararı). "ertelenmiş" gibi anlatım yalnız öneri.
r.ertK=/ (ertelendi|ertele|ertelenecek) /.test(T)&&r.ert!=='iptal'?1:0;
return r}
// ---- Ekran ----
const KY={man:{},on:{},ku:null,ki:null,ek:[],ur:new Set(),durum:'gerceklesti',son:null,gt:null,tm:null,dk:false,mm:null,mk:{},mkI:null,dok:null};
const ben=()=>({yildirim:'Yıldırım',tuna:'Tuna',hakan:'Hakan',erkan:'Erkan'})[norm(me.textContent||'')]||'';
// Tur 3 ekip (migration 016, "birlikte gidilen"): fEk sorumlu hariç ekip; fKim x sorumlu ya da ekipte; fEkV sütun var mı (eski şema: anahtar yok → ekip arayüzü gizli, alan gönderilmez)
const fEk=f=>f&&Array.isArray(f.ekip)?f.ekip.filter(x=>x&&x!==f.sorumlu):[],fKim=(f,x)=>!!x&&!!f&&(f.sorumlu===x||fEk(f).includes(x)),fEkV=()=>Object.values(F).some(f=>'ekip' in f);
// Dokunmatik (pointer:coarse): Enter yeni satır, kayıt yalnız düğmeyle. KY.dok test için zorlanabilir
const yDok=()=>KY.dok!=null?!!KY.dok:typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
const yOn=(el,on)=>el.classList.toggle('oner',!!on);
function kyDur(v,u){KY.durum=v;if(u)KY.man.durum=1;yOn(yDurW,!KY.man.durum&&KY.on.durum);yYap.setAttribute('aria-pressed',v==='gerceklesti');yPla.setAttribute('aria-pressed',v==='planlandi');yPlT.hidden=v!=='planlandi';const g=KY.c&&KY.c.gt;yYap.textContent=g?'Yaptım · '+fmt(g):'Yaptım';if(typeof yGun!=='undefined'){kyGn();KY.c?kyEr(KY.c):kyErC()}}
// Otomatik (u yok) çağrı elle seçilmiş kişiyi silmez
function kyKu(id,u){const k=id&&KU[id];if(u)KY.man.ku=1;if((k?id:null)!==KY.ku&&KY.ki&&KI[KY.ki]&&KI[KY.ki].kurum_id!==id&&(u||!KY.man.ki)){KY.ki=null;yKi.value=''}KY.ku=k?id:null;yKu.value=k?k.ad:'';yOn(yKu,!KY.man.ku&&KY.ku);kyCip();if(typeof kyCiz==='function')kyCiz();if(typeof yErW!=='undefined'&&KY.c)kyEr(KY.c)}
function kyKi(id,u){const p=id&&KI[id];if(u)KY.man.ki=1;KY.ki=p?id:null;yKi.value=p?p.ad:'';yOn(yKi,!KY.man.ki&&KY.ki);if(p&&!KY.ku&&KU[p.kurum_id])kyKu(p.kurum_id,u);kyCip()}
function kyUr(){yUr.innerHTML=URN.map(u=>`<button type="button" class="chip${KY.ur.has(u)&&!KY.man.ur&&KY.on.ur&&KY.on.ur.includes(u)?' oner':''}" aria-pressed="${KY.ur.has(u)}" data-u="${esc(u)}">${esc(URL_[u]||u)}</button>`).join('')}
// Birden çok aday ya da zayıf (genel kelimeli) tek kurum adayı: çip olarak seçtir
// Tur 4: kurum adayları en çok 3, kullanıcının son 30 günde en sık kullandığı önce (kyCoz sıralar); seçili yoksa nötr "Seç:"
function kyCip(){const c=KY.c||{kurum:[],kisi:[]},h=(L,M,f)=>L.length>1||f==='ku'&&c.kz&&L.length?(f==='ku'&&!KY.ku?'<span class="stats ysec">Seç:</span>':'')+L.filter(i=>M[i]).map(i=>`<button type="button" class="chip" data-${f}="${i}" aria-pressed="${f==='ku'?KY.ku===i:KY.ki===i}"${f==='ki'?` aria-label="${esc(M[i].ad)}${KY.ki===i?' (ana kişi)':KY.ek.includes(i)?' (ek kişi), ana kişi yap':', ana kişi yap'}"`:''}>${esc(M[i].ad)}${f==='ku'?` <small>${esc(M[i].il)}</small>`:KY.ki===i?' <small>ana</small>':KY.ek.includes(i)?' <small>ek</small>':''}</button>${f==='ki'&&KY.ki&&KY.ki!==i&&!KY.ek.includes(i)&&kyEkU(i)?`<button type="button" class="chip" data-kie="${esc(i)}" aria-label="${esc(M[i].ad)} ek kişi olarak ekle" title="Ek kişi olarak ekle">+ek</button>`:''}`).join(''):'';
yKuC.innerHTML=h(c.kurum,KU,'ku');yKiC.innerHTML=h(c.kisi,KI,'ki');yKuC.hidden=!yKuC.innerHTML;yKiC.hidden=!yKiC.innerHTML;kyEkC()}
// Tur 7 çoklu hoca: tam adı metinde geçen kişiler, metindeki sıraya göre; otomatik ek için ad en az 2 kelime (tek kelimelik ad yanlış eşleşir)
const kyKiH=s=>{const T=czT(s),tk=T.trim().split(' ');return Object.values(KI).map(p=>{const ws=czW(p.ad).filter(w=>w.length>=3);return ws.length>1&&ws.every(w=>czM(w,tk))?[p.id,Math.min(...ws.map(w=>{const i=T.indexOf(' '+w);return i<0?1e9:i}))]:0}).filter(Boolean).sort((a,b)=>a[1]-b[1]).map(x=>x[0])},
// Tur 8: tek kelimelik ad + hitap ("X hoca/hocam/hocayla", "X abi/bey/hanım", "Dr./Doç./Prof. X"): kurum ağacında (ku) o kelimeyi adında taşıyan kişi TEK ise öneri. → [[id,konum]]
kyKiT=(s,ku)=>{if(!ku)return[];const k=kyKk(ku),tk=czT(s).trim().split(' '),T=czT(s),P=Object.values(KI).filter(p=>p.kurum_id&&kyKk(p.kurum_id)===k),R=[];tk.forEach((x,i)=>{if(x.length<3||!(/^(hoca|hocam|hocayla|hocanin|hocaya|abi|abla|bey|hanim|dr|doc|prof|doktor)$/.test(tk[i+1]||'')||/^(dr|doc|prof|doktor)$/.test(tk[i-1]||'')))return;const M=P.filter(p=>czW(p.ad).some(w=>w.length>=3&&czM(w,[x])));if(M.length===1&&!R.some(r=>r[0]===M[0].id))R.push([M[0].id,T.indexOf(' '+x+' ')])});return R},
kyKiS=(s,L)=>{const T=czT(s),q=p=>Math.min(...czW(p.ad).filter(w=>w.length>=3).map(w=>{const i=T.indexOf(' '+w);return i<0?1e9:i}));return[...new Set(L)].filter(i=>KI[i]).sort((a,b)=>q(KI[a])-q(KI[b]))},
kyEkU=i=>KI[i]&&i!==KY.ki&&KY.ku&&KI[i].kurum_id&&kyKk(KI[i].kurum_id)===kyKk(KY.ku);
// Ek kişi çipleri (×: çıkar, + Ek kişi: ana kişiyi eke alıp yeni ana kişi seçtirir); kurumla tutarsız olanlar düşer
function kyEkC(){let e=document.getElementById('yKiE');if(!e){e=document.createElement('div');e.id='yKiE';e.className='ycip';yKiC.after(e);e.onclick=x=>{const b=x.target.closest('[data-ek]');if(!b)return;KY.man.ek=1;if(b.dataset.ek==='+'){if(KY.ki&&!KY.ek.includes(KY.ki))KY.ek.push(KY.ki);KY.ki=null;KY.man.ki=1;yKi.value='';yOn(yKi,0);kyCip();yKi.focus()}else{KY.ek=KY.ek.filter(i=>i!==b.dataset.ek);kyCip()}}}
if(KY.ek.length)KY.ek=KY.ek.filter((i,n,a)=>a.indexOf(i)===n&&kyEkU(i));const L=KY.ek;e.innerHTML=(L.length?'<span class="stats ysec">Ek kişi:</span>'+L.map(i=>`<button type="button" class="chip${(KY.ekO||[]).includes(i)&&!KY.man.ek?' oner':''}" data-ek="${esc(i)}" aria-pressed="true" title="${(KY.ekO||[]).includes(i)?'Tek adla eşleşti (kurumda tek kişi); doğru değilse çıkarın':'Ek kişiyi çıkar'}" aria-label="${esc(KI[i].ad)} ek kişisini çıkar">${esc(KI[i].ad)} ×</button>`).join(''):'')+(KY.ki&&KY.ku?'<button type="button" class="chip" data-ek="+" aria-pressed="false">+ Ek kişi</button>':'');e.hidden=!e.innerHTML}
// Ek kişileri faaliyet_kisileri'ne yazar. Tablo yoksa sessiz (''), diğer hatada uyarı metni; faaliyet kaydı her durumda kalır. upsert+ignoreDuplicates: faaliyet_kisileri_uq (faaliyet_id,kisi_id) çakışması sessiz atlanır
const kyFkS=async(f,L)=>{KY.fkN=0;const m=await kyFkY(f,L);return m||(KY.fkN<0?' Ek kişiler yazıldı.':KY.fkN?` +${KY.fkN} ek kişi.`:'')};// Tur 8: başarıda " +N ek kişi." (N = dönen satır = gerçekten eklenen; sayı alınamazsa "Ek kişiler yazıldı."). kyFkY sözleşmesi aynı: başarı ''
async function kyFkY(f,L){L=(L||[]).filter(i=>f&&f.kurum_id&&i!==f.kisi_id&&KI[i]&&!(typeof HM!=='undefined'&&(HM.FK[f.id]||[]).includes(i)));if(!L.length)return'';try{const q=sb.from('faaliyet_kisileri').upsert(L.map(k=>({faaliyet_id:f.id,kisi_id:k})),{onConflict:'faaliyet_id,kisi_id',ignoreDuplicates:true}),{data,error}=await(q&&typeof q.select==='function'?q.select('id'):q);if(!error||error.code==='23505'){KY.fkN=!error&&Array.isArray(data)?data.length:-1;return''}if(error.code==='42P01'||error.code==='PGRST205'||/schema cache|does not exist/i.test(error.message||''))return'';return' Uyarı: ek kişiler yazılamadı ('+fsE(error)+').'}catch(e){return' Uyarı: ek kişiler yazılamadı.'}}
// Tur 4: kurum adaylarını sorumlunun son 30 gündeki kullanımına göre sırala (eşitlikte coz sırası), en çok 3 → [[id,adet]]
// P: coz eşleşme puanları (r.kp); sıra önce eşleşme gücü, sonra kullanım; kesme (3) sıralamadan sonra → en iyi eşleşen korunur
const kyFr=(L,s,P)=>{const t=ymd(czD(new Date(),-30)),n={};L.forEach(i=>n[i]=0);if(s)Object.values(F).forEach(f=>{if(!f.kurum_id||!fKim(f,s)||fGun(f)<t)return;const k=kyKk(f.kurum_id);L.forEach(i=>{if(f.kurum_id===i||k===i)n[i]++})});return L.slice().sort((a,b)=>(P?(P[b]||0)-(P[a]||0):0)||n[b]-n[a]).slice(0,3).map(i=>[i,n[i]])};
// KY.kuS: kurum belirsizlikte otomatik ön-seçildi (doğrulanmadı); kapalı önizlemeden kayıtta önizleme açılır, yazılmaz
function kyCoz(){const r=coz(yM.value,{KU,KI});KY.c=r;KY.on={};const m=KY.man;let fr=null;if(r.kurum.length>1){const S=kyFr(r.kurum,yS.value||ben(),r.kp);r.kurum=S.map(x=>x[0]);if(S[0][1]>0)fr=S[0][0]}
// Elle seçilmiş kişi varsa kurum önerisi o kişinin kurumu; seçili kurum dışındaki kişi önerilmez. Belirsizlikte en sık kullanılan aday önerilir (önceden seçili)
KY.kuS=0;if(!m.ku){let v=r.kurum.length===1&&!r.kz?r.kurum[0]:fr;if(m.ki&&KY.ki&&KI[KY.ki])v=KI[KY.ki].kurum_id;KY.kuS=!!fr&&v===fr;KY.on.ku=!!v;kyKu(v)}
const H0=kyKiH(yM.value),kk0=H0.length>1&&KI[H0[0]].kurum_id;if(!m.ku&&!KY.ku&&kk0&&KU[kk0]&&H0.every(i=>KI[i].kurum_id&&kyKk(KI[i].kurum_id)===kyKk(kk0))){KY.on.ku=true;kyKu(kk0)}
if(!m.ki){if(KY.ku)r.kisi=r.kisi.filter(i=>KI[i]&&KI[i].kurum_id===KY.ku);const v=r.kisi.length===1?r.kisi[0]:null;KY.on.ki=!!v;kyKi(v)}
// Tur 7: metinde tam adı geçen, seçili kurumla (aynı ağaç) tutarlı tüm kişiler; ilki ana kişi, diğerleri ek kişi (elle değiştirildiyse dokunulmaz)
// Tur 8: tek kelimelik hitaplı ad (kyKiT, kurumda benzersiz) da ana/ek önerisi (KY.ekO: önerilen, kesik çizgili); 2 kelime şartı kurum dışı/çoklu eşleşmede kalır
KY.ekO=[];if(!m.ek){const T1=kyKiT(yM.value,KY.ku).map(x=>x[0]),H=kyKiS(yM.value,H0.filter(i=>KY.ku&&KI[i].kurum_id&&kyKk(KI[i].kurum_id)===kyKk(KY.ku)).concat(T1));if(!m.ki&&!KY.ki&&(H.length>1||T1.length)){KY.on.ki=true;kyKi(H[0])}KY.ekO=T1.filter(i=>!H0.includes(i));KY.ek=H.filter(i=>i!==KY.ki);kyEkC()}
if(!m.ur){KY.ur=new Set(r.urunler);KY.on.ur=r.urunler}kyUr();
if(!m.tur){yTur.value=r.tur;yOn(yTur,yM.value.trim()&&r.tur!=='ziyaret')}
if(!m.durum){KY.on.durum=!!yM.value.trim();kyDur(r.durum)}
if(!m.plan){yPlT.value=r.plan||'';yOn(yPlT,!!r.plan)}
if(!m.tk){yTk.value=r.takip;yOn(yTk,!!r.takip)}
if(!m.son){ySon.value=r.sonraki;yOn(ySon,!!r.sonraki)}
yFaW.hidden=!fsV();if(!m.fa){yFa.value=yFaW.hidden?'':r.firsat;yOn(yFa,!!yFa.value)}if(!m.ft){yFt.value=yFaW.hidden||r.tutar==null?'':fsG(r.tutar);yOn(yFt,!!yFt.value)}kyFt();kyCiz();kyCip();kyGn();kyEr(r);kyMl()}
// Tur 4: plan günü çipleri (Pzt-Cum, bugünden itibaren en yakın); tarih alanı yanında, değiştirilebilir
function kyGn(){const p=KY.durum==='planlandi';yGun.hidden=!p;if(!p){yGun.innerHTML='';return}const b=new Date(),b0=new Date(b.getFullYear(),b.getMonth(),b.getDate());
yGun.innerHTML=['Pzt','Sal','Çar','Per','Cum'].map((g,i)=>[ymd(czD(b0,(i+1-b.getDay()+7)%7)),g]).sort((x,y)=>x[0]<y[0]?-1:1).map(([v,g])=>`<button type="button" class="chip" data-gd="${v}" aria-pressed="${yPlT.value===v}">${g} ${fmt(v).slice(0,5)}</button>`).join('')}
yGun.onclick=e=>{const b=e.target.closest('[data-gd]');if(!b)return;yPlT.value=b.dataset.gd;KY.man.plan=1;yOn(yPlT,0);kyGn();kyErC()};
// Tur 4 erteleme: metinde "ertele/iptal" + seçili kurumun kök ağacında (ürün yazıldıysa ürünü de tutan) AÇIK plan → "Mevcut planı güncelle"
// Aday: önce seçili sorumlunun (fKim) planları, yoksa başkasınınki (KY.er.b, ayrı uyarı); bugüne en yakın önce, 7 günden eski geçmiş planlar sona.
// Varsayılan işaretli yalnız: talep/emir kalıbı (ertK) + tek aday + kendi planı. Birden çok aday → seçilebilir liste (KY.erS). KY.erG: kurum|tür|sorumlu|adaylar (değişince varsayılan yeniden)
function kyErU(f,b){const d=pTr0(f.planlanan_tarih);if(!d)return 1e6;const x=Math.round((new Date(d+'T12:00')-new Date(b+'T12:00'))/864e5);return x<-7?1e4-x:Math.abs(x)}
function kyErD(){let d=document.getElementById('yErD');if(!d){d=document.createElement('div');d.id='yErD';d.className='stats yt yerd';d.hidden=true;yErW.after(d);d.onchange=e=>{const x=e.target.closest('[name=yErR]');if(!x||!KY.er)return;const g=KY.er.L.find(f=>f.id===x.value);if(g){KY.erS=g.id;KY.er.g=g;yErC.checked=true;(KY.erU=KY.erU||{})[g.id]=true;kyErC()}}}return d}
// Tur 6: erteleme/iptal sözü yoksa ve "Yaptım" ise: aynı kök kurumda (kişi seçiliyse planın kişisi boş ya da aynı) ±7 gün içindeki açık plan → "Bu planı tamamla" (t:'tamam', varsayılan İŞARETSİZ)
function kyEr(r){KY.er=null;const ku=KY.ku,s=yS.value,t=r&&(r.ert||(KY.durum==='gerceklesti'?'tamam':''));if(t&&ku&&!KY.ml){const k=kyKk(ku),U=r.urunler||[],tm=t==='tamam',b=tm&&r.gt||bugun(),G=Object.values(F).filter(f=>f.durum==='planlandi'&&f.kurum_id&&kyKk(f.kurum_id)===k&&(!U.length||(f.urunler||[]).some(u=>U.includes(u)))&&(!tm||kyErU(f,b)<=7&&(!KY.ki||!f.kisi_id||f.kisi_id===KY.ki))),
M=G.filter(f=>fKim(f,s)),L=(M.length?M:G).map(f=>[f,kyErU(f,b)]).sort((x,y)=>x[1]-y[1]||String(x[0].planlanan_tarih||'').localeCompare(String(y[0].planlanan_tarih||''))).map(x=>x[0]);
if(L.length)KY.er={g:L.find(f=>f.id===KY.erS)||L[0],t,L,b:!M.length,ku}}
if(!KY.er){yErW.hidden=true;kyErD().hidden=true;return}const e=KY.er,G=[ku,e.t,s,e.L.map(f=>f.id).join(',')].join('|');if(KY.erG!==G){KY.erG=G;KY.erS=null;e.g=e.L[0];const ur=KY.ur?[...KY.ur]:r.urunler||[],pu=e.g.urunler||[],tu=!e.g.tur||e.g.tur===yTur.value,uo=ur.length&&pu.length?pu.some(u=>ur.includes(u)):!!e.g.tur&&e.g.tur===yTur.value;yErC.checked=e.L.length===1&&!e.b&&(!!r.ertK||e.t==='tamam'&&KY.durum==='gerceklesti'&&e.g.kurum_id===ku&&pTr0(e.g.planlanan_tarih)<=(r.gt||bugun())&&(!KY.ki||!e.g.kisi_id||e.g.kisi_id===KY.ki)&&tu&&uo);if(KY.erU&&e.g.id in KY.erU)yErC.checked=KY.erU[e.g.id]}yErW.hidden=false;kyErC()}
const kyErY=()=>KY.durum==='planlandi'&&yPlT.value?yPlT.value:ymd(czD(new Date(),7));
function kyErC(){if(!KY.er)return;const E=KY.er,g=E.g,es=pTr0(g.planlanan_tarih),e=fmt(es),y=kyErY(),ka=KU[g.kurum_id]?' · '+KU[g.kurum_id].ad:'',on=f=>String(f.ozet||FTUR[f.tur]||'Plan').slice(0,60)+(f.sorumlu&&f.sorumlu!==yS.value?' ('+f.sorumlu+')':''),o=on(g);
yErT.textContent=E.t==='iptal'?`Mevcut planı iptal et: ${o}, ${e}${ka}`:E.t==='tamam'?`Bu planı tamamla: ${o}, ${e}${ka} (yeni kart açılmaz)`:`Mevcut planı güncelle: ${o}, ${e} → ${fmt(y)}${ka} (yeni kart açılmaz)`;
const d=kyErD(),W=[];if(E.b)W.push(`<div class="late">Bu plan başka kişiye ait (${esc(g.sorumlu||'sorumlu yok')}); kendi açık planınız yok. Doğruysa kutuyu işaretleyin.</div>`);
if(E.t==='ertele'&&es&&y<=es)W.push(`<div class="late">Yeni tarih (${fmt(y)}) eski plan tarihinden (${e}) ${y===es?'farklı değil':'önce'}; tarihi kontrol edin.</div>`);
if(E.L.length>1)W.push(`<div>${E.L.length} açık plan var; güncellenecek planı seçin:</div>`+E.L.map(f=>`<label class="yerr"><input type="radio" name="yErR" value="${esc(f.id)}"${f===g?' checked':''}> ${esc(on(f))}, ${fmt(pTr0(f.planlanan_tarih))}${KU[f.kurum_id]?' · '+esc(KU[f.kurum_id].ad):''}</label>`).join(''));
d.innerHTML=W.join('');d.hidden=!W.length}
// Koşullu yazma (updated_at aynıysa; kyEkle gibi). Notlara "[ertelendi: eski→yeni, kişi] metin" ya da "[iptal: tarih, kişi] metin"
// Tur 6: t:'tamam' → durum gerçekleşti + gerceklesen_tarih (y = ISO) + "[tamamlandı: tarih, kişi] metin". x: formdaki fırsat/tutar/cihaz; yalnız satırda sütun varsa yazılır (eski şema: atlanır, x.yaz boş kalır)
async function kyErK(er,s,t,y,x){const ip=er.t==='iptal',tm=er.t==='tamam';x=x||{};for(let k=0;k<2;k++){const q=await sb.from('faaliyetler').select('*').eq('id',er.g.id).single();if(q.error)return q.error;const v=Array.isArray(q.data)?q.data[0]:q.data;if(!v)return'Kayıt bulunamadı (silinmiş olabilir).';
if('ua' in x){const nt=String(v.notlar||''),sf=`, ${s}] ${t}`,ix=nt.lastIndexOf(sf),tg='['+(ip?'iptal':tm?'tamamlandı':'ertelendi')+': ',tx=ix<0?-1:nt.lastIndexOf(tg,ix);if(tx>=0&&nt.slice(tx,ix).indexOf('\n')<0&&(ip?v.durum==='iptal':tm?v.durum==='gerceklesti':v.durum==='planlandi')){x.yaz=[];F[v.id]=Object.assign({},F[v.id],v);return null}}
if(v.durum!=='planlandi')return'Plan zaten kapatılmış — panodan kontrol edin';if('ua' in x){if(!x.ua)return'Plan sürümü bilinmiyor — panodan kontrol edin';const pa=Date.parse(x.ua),pv=Date.parse(v.updated_at);if(v.updated_at&&(isNaN(pa)||isNaN(pv)?String(v.updated_at)!==String(x.ua):pa!==pv))return'Plan bu arada değişmiş — panodan kontrol edin'}const e=fmt(pTr0(v.planlanan_tarih)),L=v.notlar?String(v.notlar).split('\n'):[];
L.push((ip?`[iptal: ${e}, ${s}]`:tm?`[tamamlandı: ${e}, ${s}]`:`[ertelendi: ${e}→${fmt(y)}, ${s}]`)+' '+t);const n=L.join('\n');if(n.length>1e4)return'Notlar alanı dolu (10.000 karakter).';
const r=ip?{durum:'iptal',notlar:n}:tm?{durum:'gerceklesti',gerceklesen_tarih:y,notlar:n}:{planlanan_tarih:isoGun(y),notlar:n};x.yaz=[];if(!ip)['firsat_asama','tahmini_tutar','cihaz_id'].forEach(k=>{if(k in x&&k in v){r[k]=x[k];x.yaz.push(k)}});
if(tm&&x.m)Object.entries(x.m).forEach(([k,w])=>{if(!(k in v)||w==null||w===''||Array.isArray(w)&&!w.length)return;r[k]=k==='urunler'?[...new Set([...(v.urunler||[]),...w])]:w});if(tm&&x.ki&&'kisi_id' in v&&!v.kisi_id)r.kisi_id=x.ki;let u=sb.from('faaliyetler').update(r).eq('id',v.id);if(v.updated_at)u=u.eq('updated_at',v.updated_at);const {data,error}=await u.select(v.updated_at?'id,updated_at':'id');if(error)return error;
if(Array.isArray(data)?data.length:data){const w=Array.isArray(data)?data[0]:data;F[v.id]=Object.assign({},F[v.id],v,r,w&&w.updated_at?{updated_at:w.updated_at}:{});return null}}return'Güncellenemedi (yetki ya da kayıt değişmiş olabilir).'}
function kySifir(){Object.keys(KY.man).forEach(k=>delete KY.man[k]);KY.c=null;KY.mm=null;KY.mk={};KY.mkI=null;KY.mp={};KY.mpI=null;KY.erG=KY.erS=KY.mlW=KY.mlX=KY.erH=null;KY.mt={};KY.ri={};KY.erU={};if(!KY.tkK)kyTkS();KY.kuS=0;yOnB.hidden=true;yOnB.textContent='';kyCfK();yM.value='';yKu.value=yKi.value='';if(typeof yCi!=='undefined')yCi.value='';KY.ku=KY.ki=null;KY.ek=[];if(!KY.sM)yS.value=ben();kyCoz();yErr.textContent=''}
yS.addEventListener('change',()=>{KY.sM=1;kyEr(KY.c)});yErC.addEventListener('change',()=>{if(KY.er)(KY.erU=KY.erU||{})[KY.er.g.id]=yErC.checked});yPlT.addEventListener('input',()=>{kyGn();kyErC()});yPlT.addEventListener('change',()=>{kyGn();kyErC()});
yFa.innerHTML='<option value="">Fırsat değil</option>'+Object.entries(FAS).map(([v,l])=>`<option value="${v}">${l}</option>`).join('');yFa.onchange=()=>{KY.man.fa=1;yOn(yFa,0);kyFt()};
// Tur 5: tahmini tutar (migration 014; yFaW ile birlikte gizli = eski şema) ve isteğe bağlı cihaz seçici (faaliyetler.cihaz_id; sütun/cihaz verisi yoksa gizli)
yFaW.lastElementChild.outerHTML='<label id="yFtW">Tahmini tutar (TL)<input id="yFt" inputmode="decimal" maxlength="20" placeholder="ör. 250.000" autocomplete="off"></label>';
yFaW.insertAdjacentHTML('afterend','<div class="two yt" id="yCiW" hidden><label>Cihaz (isteğe bağlı)<select id="yCi"><option value="">Cihaz yok</option></select></label><span class="stats" id="yCiN"></span></div>');
yOk.insertAdjacentHTML('beforeend','<div class="ystk" id="yStk" hidden></div><div class="ystk" id="yStkQ" hidden></div>');
document.head.insertAdjacentHTML('beforeend','<style>#yFtW[hidden],#yCiW[hidden],#yStk[hidden],#yStkQ[hidden],#yIade[hidden]{display:none}.ystk{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;margin-top:6px;padding:6px 8px;border:1px solid var(--line);border-radius:6px}.ystk select{max-width:100%}</style>');
yFt.oninput=()=>{KY.man.ft=1;yOn(yFt,0)};yCi.onchange=()=>{KY.man.ci=1;kyCiz()};yS.addEventListener('change',()=>{if(!yCiW.hidden)kyCiz()});
function kyFt(){yFtW.hidden=!yFa.value}
// Tur 6: fırsat aşaması (sütun var + önizleme görüldü/elle), tutar (aşamayla; geçersizse null döner, yErr yazılır), cihaz (seçici görünürken). Tek kart ve plan güncelleme ortak
function kyEx(){const o={};if(!yFaW.hidden&&yFa.value&&(!yDet.hidden||KY.man.fa))o.firsat_asama=yFa.value;const ftv=yFtW.hidden||yFaW.hidden?null:fsP(yFt.value);if(Number.isNaN(ftv)||ftv!=null&&(ftv<0||ftv>=1e11)){yErr.textContent='Tutar geçersiz (ör. 250.000 ya da 250000,50).';yFt.focus();return null}
if(o.firsat_asama&&ftv!=null&&(!yDet.hidden||KY.man.ft))o.tahmini_tutar=ftv;if(!yCiW.hidden&&yCi.value)o.cihaz_id=yCi.value;return o}
// Toplu eklemede yazılmayan form alanları (açık uyarı için); stok önerisi nesnesi {n,b,u,no}
const kyXw=()=>[!yCiW.hidden&&yCi.value&&'cihaz',!yFaW.hidden&&yFa.value&&(!yDet.hidden||KY.man.fa||KY.man.ft)&&'fırsat aşaması/tutar'].filter(Boolean),
kySk=r=>r&&r.stk?Object.assign({},r.stk,{u:r.stu||'lma',no:r.stn||''}):null;
// Cihaz listesi: kök parçalar (monitör/ana cihaz), arşivlenmemiş; seçili kurumun (kök kurum dahil) cihazları önce, kalanlar "Diğer"
const kyCiV=()=>typeof CA!=='undefined'&&(CA===true&&typeof CH!=='undefined'&&Object.keys(CH).length&&FA===true&&Object.values(F).some(f=>'cihaz_id' in f)||!!(KY.of&&FA===false&&KY.chI&&KY.chC&&Object.keys(KY.chC).length));
function kyCiz(){if(typeof yCi==='undefined')return;yCiW.hidden=!kyCiV();if(yCiW.hidden){yCi.value='';return}const v=yCi.value,k=KY.ku&&kyKk(KY.ku),
L=Object.values(kyCH()).filter(c=>!c.ust_id&&!c.arsiv_tarihi).sort((a,b)=>kyCP(b)-kyCP(a)||String(a.urun).localeCompare(String(b.urun),'tr')||String(a.seri_no||'').localeCompare(String(b.seri_no||''),'tr',{numeric:true})),
o=c=>`<option value="${esc(c.id)}">${esc([c.urun,c.seri_no,c.sorumlu,!k&&KU[c.kurum_id]&&KU[c.kurum_id].ad].filter(Boolean).join(' · '))}</option>`,B=k?L.filter(c=>c.kurum_id&&kyKk(c.kurum_id)===k):[],D=L.filter(c=>!B.includes(c));
yCi.innerHTML='<option value="">Cihaz yok</option>'+(B.length?`<optgroup label="Bu kurumda">${B.map(o).join('')}</optgroup><optgroup label="Diğer">${D.map(o).join('')}</optgroup>`:D.map(o).join(''));
yCi.value=L.some(c=>c.id===v)?v:'';yCiN.textContent=k?B.length?B.length+' cihaz bu kurumda':'Bu kurumda kayıtlı cihaz yok':'';kyCiU()}
// Tur 11: metindeki ürüne (Casibrain/NIRS, monitör vb.) uyan cihaz önce (1/0); seçilen cihazın sorumlusu kaydı yapandan farklıysa salt bilgi uyarısı
function kyCP(c){const U=KY.c&&KY.c.urunler||[],n=norm(String(c.urun||''));return U.some(u=>{const t=norm(u).split(' ')[0];return t.length>=2&&n.includes(t)||t==='casibrain'&&/nirs|br ?100/.test(n)||t==='agri'&&/monitor/.test(n)})?1:0}
function kyCiU(){const c=yCi.value&&kyCH()[yCi.value],b=yS.value||ben();if(c&&c.sorumlu&&b&&c.sorumlu!==b)yCiN.textContent=(yCiN.textContent?yCiN.textContent+' · ':'')+'Cihaz '+c.sorumlu+' üzerinde görünüyor (bilgi)'}
combo({inp:yKu,box:yKuL,clear:()=>{KY.ku=null;KY.man.ku=1;yOn(yKu,0)},pick:id=>kyKu(id,1),
extra:`<select aria-label="Kurum türü">${Object.entries(TUR).map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select><select aria-label="Kurumun ili" class="yil"><option value="">İl seçin</option>${ILLER.map(n=>`<option>${n}</option>`).join('')}</select>`,
src:(q,v)=>{if(q.length<2)return{items:[],msg:'Aramak için en az 2 harf yazın.'};const L=Object.values(KU).filter(k=>norm(k.ad).includes(q)).sort(byAd),ay=L.some(k=>norm(k.ad)===q);
return{items:L.slice(0,8).map(k=>({id:k.id,t:k.ad,s:k.il+' · '+(TUR[k.tur]||k.tur)})),msg:L.length?'':'Eşleşen kurum yok.',add:!ay}},
add:async(v,box)=>{const il=box.querySelector('.yil').value||cur;if(!il)return'Kurumun ilini seçin.';const ss=box.querySelectorAll('select');
const {data,error}=await sb.from('kurumlar').insert({il,ad:v,tur:ss[0].value}).select().single();
if(error&&error.code==='23505'){const r=await sb.from('kurumlar').select('*').eq('il',il);if(r.data)r.data.forEach(k=>KU[k.id]=k);const m=Object.values(KU).find(k=>k.il===il&&norm(k.ad)===norm(v));if(!m)return'Bu ilde aynı adlı kurum zaten var.';kyKu(m.id,1);return}
if(error)return'Eklenemedi: '+(error.code==='23514'?'Kurum adı en fazla 200 karakter olabilir.':error.message);KU[data.id]=data;kyKu(data.id,1);ilKart()}});
combo({inp:yKi,box:yKiL,clear:()=>{KY.ki=null;KY.man.ki=1;yOn(yKi,0)},pick:id=>kyKi(id,1),extra:'<input placeholder="Unvan / bölüm (isteğe bağlı)" aria-label="Unvan">',
src:q=>{let L=Object.values(KI).filter(p=>!KY.ku||p.kurum_id===KY.ku);if(q.length<2&&!KY.ku)return{items:[],msg:'Aramak için en az 2 harf yazın.'};if(q.length>=2)L=L.filter(p=>norm(p.ad).includes(q));
return{items:L.sort(byAd).slice(0,10).map(p=>({id:p.id,t:p.ad,s:[p.unvan||ROL[p.rol],!KY.ku&&KU[p.kurum_id]&&KU[p.kurum_id].ad].filter(Boolean).join(' · ')})),msg:L.length?'':KY.ku?'Bu kurumda eşleşen kişi yok.':'Eşleşen kişi yok.',add:!!KY.ku&&q.length>=2&&!L.some(p=>norm(p.ad)===q)}},
add:async(v,box)=>{if(!KY.ku)return'Önce kurum seçin.';const u=box.querySelector('input').value.trim();const {data,error}=await sb.from('kisiler').insert({kurum_id:KY.ku,ad:v,unvan:u||null}).select().single();
if(error)return'Eklenemedi: '+error.message;KI[data.id]=data;kyKi(data.id,1)}});
yM.oninput=()=>{clearTimeout(KY.tm);KY.tm=setTimeout(kyCoz,300)};
yKuC.onclick=e=>{const b=e.target.closest('[data-ku]');if(b)kyKu(b.dataset.ku,1)};yKiC.onclick=e=>{const x=e.target.closest('[data-kie]');if(x){const i=x.dataset.kie;if(kyEkU(i)&&!KY.ek.includes(i)){KY.man.ek=1;KY.ek=KY.ek.concat(i)}kyCip();return}const b=e.target.closest('[data-ki]');if(b)kyKi(b.dataset.ki,1)};
// Ana kişi yoksa ek listesindeki ilk kişi ana olur (yalnız ek kişili kayıt yazılmaz); kayıttan önce çağrılır
const kyEkA=()=>{if(!KY.ki&&!yKi.value.trim()&&KY.ek.length){const i=KY.ek.find(j=>KI[j]);KY.ek=KY.ek.filter(j=>j!==i);if(i)kyKi(i,1)}},kyEkT=()=>KY.ek.filter(kyEkU).concat(KY.ki?[KY.ki]:[]);
yUr.onclick=e=>{const b=e.target.closest('[data-u]');if(!b)return;KY.man.ur=1;const u=b.dataset.u;KY.ur.has(u)?KY.ur.delete(u):KY.ur.add(u);kyUr()};
yYap.onclick=()=>kyDur('gerceklesti',1);yPla.onclick=()=>kyDur('planlandi',1);
[[yTur,'tur'],[yPlT,'plan'],[yTk,'tk'],[ySon,'son']].forEach(([el,k])=>el.addEventListener('input',()=>{KY.man[k]=1;yOn(el,0)}));yTur.onchange=()=>{KY.man.tur=1;yOn(yTur,0)};
yS.innerHTML='<option value="">Sorumlu seçin</option>'+['Yıldırım','Tuna','Hakan','Erkan'].map(n=>`<option>${n}</option>`).join('');yTur.innerHTML=Object.entries(FTUR).map(([v,l])=>`<option value="${v}">${l}</option>`).join('');
const isoGun=v=>new Date(v+'T09:00:00').toISOString();
// ---- Tur 2/3: çok satırlı yapıştırma → ayrı işler. 2-15 dolu satır, hepsi <120 karakter → önizlemede Tek kart / N ayrı iş geçişi.
// Varsayılan (mlV): tarihle başlayan satır (günlük not) → tek kart; madde/gün adı/saat başlı satırlar (≥2, en az yarısı) → ayrı; yoksa ≥2 farklı kurum → ayrı.
// Son kural zayıftır: kullanıcının son elle seçimi (localStorage vbMl) onu ezer. KY.mm: bu metin için elle seçim (kySifir sıfırlar). KY.mk: satır metni → elle seçilen kurum (null = kurumsuz)
const mlS=t=>String(t||'').split('\n').map(x=>x.trim()).filter(Boolean),mlO=L=>L.length>=2&&L.length<=15&&L.every(x=>x.length<120),
mlTb=/^\d{4}-\d{1,2}-\d{1,2}|^\d{1,2}[./]\d{1,2}([./]\d{2,4})?(?!\d)/,mlMb=/^([-•*–·▪►]|\d{1,2}[.)](?!\d)|\d{1,2}:\d{2}(?!\d))/,
mlGn=x=>new RegExp('^(('+CZ.gun.join('|')+')(y?[ae]|d[ae]|gunu)?|'+CZ.g3.join('|')+')$').test(czT(x).trim().split(' ')[0]),
mlHa=()=>{try{const v=localStorage.getItem('vbMl');return v==='1'?1:v==='0'?0:null}catch(_){return null}},
mlV=(L,R)=>{if(L.some(x=>mlTb.test(x)))return 0;const n=L.filter(x=>mlMb.test(x)||mlGn(x)).length;if(n>=2&&n*2>=L.length)return 1;const h=mlHa();return h!=null?h:new Set(R.map(o=>o.kurum_id).filter(Boolean)).size>=2?1:0},
pTr0=v=>v?ymd(new Date(v)):'',
// Satır → faaliyet satırı (kyCoz kuralları: zayıf/çoklu kurum adayı atanmaz, kişi kurumla uyumlu tek aday; kişiden kurum). _p plan tarihi, _pv varsayılan plan (1 yarın, 7 hafta), _a kurum belirsiz, _c adaylar, _s belirsizlikte en sık kullanılan önerildi
// Tur 4: çok aday → kyFr sırası (en çok 3); kullanıcının son 30 günde kullandığı varsa o atanır (_s). KY.mp: satır metni → elle seçilen plan tarihi
mlR=(t,s)=>{const r=coz(t,{KU,KI}),el=!!KY.mk&&t in KY.mk;let ku=el?KY.mk[t]&&KU[KY.mk[t]]?KY.mk[t]:null:r.kurum.length===1&&!r.kz&&KU[r.kurum[0]]?r.kurum[0]:null,sg=0;
if(!el&&r.kurum.length>1){const S=kyFr(r.kurum,s,r.kp);r.kurum=S.map(x=>x[0]);if(S[0][1]>0&&KU[S[0][0]]){ku=S[0][0];sg=1}}
const kL=r.kisi.filter(i=>KI[i]&&(!ku||KI[i].kurum_id===ku)),ki=kL.length===1?kL[0]:null;if(ki&&!ku&&!el&&KU[KI[ki].kurum_id])ku=KI[ki].kurum_id;
if(r.durum==='planlandi'&&KY.mp&&KY.mp[t]){r.plan=KY.mp[t];r.pv=0}
const o={tur:r.tur,durum:r.durum,kurum_id:ku,kisi_id:ki&&KI[ki].kurum_id===ku?ki:null,urunler:r.urunler,ozet:t.slice(0,140),ham_metin:t,sonraki_adim:r.sonraki||null,takip_tarihi:r.takip||null,sorumlu:s,kaynak:'manuel'};o._c=r.kurum;if(sg)o._s=1;if(r.stk)o._k=kySk(r);const H=ku?kyKiS(t,kyKiH(t).filter(i=>KI[i].kurum_id&&kyKk(KI[i].kurum_id)===kyKk(ku)).concat(kyKiT(t,ku).map(x=>x[0]))):[];if(!o.kisi_id&&H.length&&KI[H[0]].kurum_id===ku)o.kisi_id=H[0];o._e=H.filter(i=>i!==o.kisi_id);
if(!ku&&!el&&r.kurum.length)o._a=1;if(r.durum==='planlandi'){o.planlanan_tarih=isoGun(r.plan);o._p=r.plan;if(r.pv)o._pv=r.pv}else o.gerceklesen_tarih=r.gt?isoGun(r.gt):new Date().toISOString();return o},
mlTm=o=>{['_p','_pv','_a','_c','_s','_k','_e','_g'].forEach(k=>delete o[k]);return o};
// Tur 8: toplu satır → "Bu planı tamamla" adayı (o._g; tek karttaki kyEr kuralları: aynı kök kurum, ±7 gün, ürün/kişi uyumlu, önce sorumlunun planı). Bir plan yalnız bir satıra önerilir. KY.mt: satır metni → seçilen plan id (varsayılan işaretsiz)
function mlPl(R){const X=[];R.forEach(o=>{o._g=null;if(o.durum!=='gerceklesti'||!o.kurum_id)return;const k=kyKk(o.kurum_id),U=o.urunler||[],b=pTr0(o.gerceklesen_tarih)||bugun(),G=Object.values(F).filter(f=>f.durum==='planlandi'&&f.kurum_id&&!X.includes(f.id)&&kyKk(f.kurum_id)===k&&(!U.length||(f.urunler||[]).some(u=>U.includes(u)))&&kyErU(f,b)<=7&&(!o.kisi_id||!f.kisi_id||f.kisi_id===o.kisi_id)),M=G.filter(f=>fKim(f,o.sorumlu)),g=(M.length?M:G).sort((x,y)=>kyErU(x,b)-kyErU(y,b))[0];if(g){o._g=g.id;X.push(g.id)}});return R}
const mlPo=(g,s)=>String(g.ozet||FTUR[g.tur]||'Plan').slice(0,60)+(g.sorumlu&&g.sorumlu!==s?' ('+g.sorumlu+')':'')+', '+fmt(pTr0(g.planlanan_tarih));
function kyMl(){const L=mlS(yM.value),a=mlO(L),R=a?mlPl(L.map(t=>mlR(t,yS.value))):[],nS=R.filter(o=>o._s).length,m=!!(a&&(KY.mm!=null?KY.mm:mlV(L,R)));KY.ml=m?L:null;yDet.classList.toggle('ml',m);yMl.hidden=!a;if(!yKay.disabled)yKay.textContent=m?`Tümünü ekle (${L.length})`:'Kaydet';
if(!a){yMl.innerHTML='';return}
const P=(v,t)=>`<button class="b" type="button" data-mt="${v}" aria-pressed="${(v==='cok')===m}">${t}</button>`;
let h=`<div class="mlh"><span class="ytg mlg" role="group" aria-label="Kayıt biçimi">${P('tek','Tek kart')}${P('cok',L.length+' ayrı iş')}</span><b class="stats">${m?L.length+' iş olarak eklenecek':'Tek kart olarak eklenecek'}</b>${m&&nS?`<b class="stats mlo" role="status">${nS} satırda kurum otomatik seçildi, kontrol edin</b>`:''}${m&&kyXw().length?`<b class="stats late mlx" role="status">Toplu eklemede ${kyXw().join(' ve ')} kayda yazılmaz; gerekiyorsa tek kart olarak kaydedin.</b>`:''}</div>`;
// Tur 4: belirsiz kurum nötr "Seç" + aday çipleri (önerilen basılı, kesik çizgili); plan çipine dokununca tarih seçici
if(m)h+=R.map((o,i)=>{const ca=(o._a||o._s)&&o._c.filter(k=>KU[k]),kc=o.kurum_id?KU[o.kurum_id].ad:o._a?'Seç':'Kurumsuz',g=o.durum==='gerceklesti'&&pTr0(o.gerceklesen_tarih),c=[o.kisi_id&&KI[o.kisi_id].ad,FTUR[o.tur]||o.tur,g&&g!==bugun()&&'Yapıldı: '+fmt(g),o.takip_tarihi&&'Takip: '+fmt(o.takip_tarihi),...o.urunler,...o._e.map(i=>'+ek: '+KI[i].ad)].filter(Boolean);
return`<div class="mlr"><span class="mlt"></span><span class="ycip">${ca&&ca.length?ca.map(k=>`<button type="button" class="chip mlc${o.kurum_id===k?' oner':''}" data-mc="${i}" data-mci="${esc(k)}" aria-pressed="${o.kurum_id===k}" aria-label="${i+1}. satırın kurumu: ${esc(KU[k].ad)}">${esc(KU[k].ad)}</button>`).join('')+(o._s?`<span class="pill mlo" title="Kurum belirsizdi, otomatik seçildi (doğrulanmadı)">Otomatik, kontrol edin</span>`:'')+`<button type="button" class="pill mlk" data-mk="${i}" title="Başka kurum ara" aria-label="${i+1}. satır için başka kurum ara">${o._a?'Seç ':''}✎</button>`:`<button type="button" class="pill mlk" data-mk="${i}" title="Satırın kurumunu değiştir" aria-label="${i+1}. satırın kurumu: ${esc(kc)}; değiştir">${esc(kc)} ✎</button>`}${o._p?`<button type="button" class="pill mlp" data-mp="${i}" aria-label="${i+1}. satırın plan tarihi: ${fmt(o._p)}; değiştir">Plan: ${o._pv===7?'1 hafta sonra (varsayılan)':o._pv?'yarın (varsayılan)':fmt(o._p)} ✎</button>`:''}${KY.mpI===i&&o._p?`<input type="date" class="mlpi" data-mpi="${i}" value="${o._p}" aria-label="${i+1}. satırın plan tarihi">`:''}${c.map(x=>`<span class="pill">${esc(x)}</span>`).join('')}${o._g&&F[o._g]?`<label class="pill mltp"><input type="checkbox" data-mtp="${i}"${(KY.mt||{})[L[i]]===o._g?' checked':''}> Bu planı tamamla: ${esc(mlPo(F[o._g],o.sorumlu))}</label>`:''}</span><button class="b x" type="button" data-mx="${i}" aria-label="${i+1}. satırı çıkar" title="Satırı çıkar">✕</button>${KY.mkI===i?`<div class="mlke"><input class="mlki" autocomplete="off" placeholder="Kurum ara" aria-label="${i+1}. satırın kurumu"><div class="cbl" hidden></div><button class="b" type="button" data-mk0="${i}">Kurumsuz</button></div>`:''}</div>`}).join('');
yMl.innerHTML=h;if(!m)return;yMl.querySelectorAll('.mlt').forEach((e,i)=>e.textContent=L[i]);const x=yMl.querySelector('.mlki');if(x){const i=KY.mkI,c=R[i]._c||[];
const dr=combo({inp:x,box:x.nextElementSibling,clear:()=>{},pick:id=>{KY.mk[L[i]]=id;KY.mkI=null;kyMl()},add:async()=>{},
src:q=>{if(q.length<2){const C=c.filter(k=>KU[k]);return{items:C.map(k=>({id:k,t:KU[k].ad,s:KU[k].il})),msg:C.length?'':'Aramak için en az 2 harf yazın.'}}const M=Object.values(KU).filter(k=>norm(k.ad).includes(q)).sort(byAd);return{items:M.slice(0,8).map(k=>({id:k.id,t:k.ad,s:k.il+' · '+(TUR[k.tur]||k.tur)})),msg:M.length?'':'Eşleşen kurum yok.'}}});
x.focus();dr()}}
yMl.onclick=e=>{const b=e.target.closest('[data-mt],[data-mx],[data-mk],[data-mk0],[data-mc],[data-mp]');if(!b)return;
if(b.dataset.mc){KY.mk[mlS(yM.value)[+b.dataset.mc]]=b.dataset.mci;KY.mkI=null;kyMl();return}if(b.dataset.mp){const i=+b.dataset.mp;KY.mpI=KY.mpI===i?null:i;kyMl();const x=yMl.querySelector('.mlpi');if(x){x.focus();try{x.showPicker&&x.showPicker()}catch(_){}}return}if(b.dataset.mt){KY.mm=b.dataset.mt==='cok'?1:0;try{localStorage.setItem('vbMl',String(KY.mm))}catch(_){}kyMl();return}
if(b.dataset.mk){const i=+b.dataset.mk;KY.mkI=KY.mkI===i?null:i;kyMl();return}if(b.dataset.mk0){const L=mlS(yM.value);KY.mk[L[+b.dataset.mk0]]=null;KY.mkI=null;kyMl();return}
const L=mlS(yM.value);L.splice(+b.dataset.mx,1);KY.mkI=null;yM.value=L.join('\n');if(typeof yBoy==='function')yBoy();kyCoz()};
yMl.addEventListener('change',e=>{const c=e.target.closest('[data-mtp]');if(c){const t=mlS(yM.value)[+c.dataset.mtp],o=mlPl(mlS(yM.value).map(x=>mlR(x,yS.value)))[+c.dataset.mtp];KY.mt=KY.mt||{};if(c.checked&&o&&o._g)KY.mt[t]=o._g;else delete KY.mt[t];return}const x=e.target.closest('[data-mpi]');if(!x||!x.value)return;KY.mp[mlS(yM.value)[+x.dataset.mpi]]=x.value;KY.mpI=null;kyMl()});
yMl.addEventListener('keydown',e=>{if(e.key==='Escape'&&KY.mkI!=null){e.preventDefault();e.stopPropagation();KY.mkI=null;kyMl()}});
yS.addEventListener('change',()=>{if(KY.ml)kyMl()});
async function kyMlKay(){const L=KY.ml;if(!yS.value){yErr.textContent='Sorumlu seçin.';yS.focus();return}
let R=mlPl(L.map(t=>mlR(t,yS.value)));
// Tur 4: otomatik ön-seçilen kurum (_s) doğrulanmadı: kapalı önizlemede önizleme açılır; açıkken ilk basışta uyarı, aynı metinle ikinci basış ekler (KY.mlW)
const nS=R.filter(o=>o._s).length,sg=L.join('\n');if(nS&&(yDet.hidden||KY.mlW!==sg)){KY.mlW=sg;yDet.hidden=false;yOnz.hidden=true;kyMl();yErr.textContent=`${nS} satırda kurum otomatik seçildi, kontrol edin. Doğruysa yeniden "Tümünü ekle"ye basın.`;return}
// Tur 6: formda seçili cihaz/fırsat/tutar toplu satırlara yazılmaz: ilk basışta açık uyarı, aynı metinle ikinci basış ekler (KY.mlX)
const xw=kyXw();if(xw.length&&KY.mlX!==sg){KY.mlX=sg;yErr.textContent=`Toplu eklemede ${xw.join(' ve ')} kayda yazılmaz (yalnız tek kartta). Tek kart olarak kaydedin ya da yine de eklemek için yeniden "Tümünü ekle"ye basın.`;return}
// KVKK: tüm satırlar için tek onay
if(!kvOk(...L,...R.map(o=>o.sonraki_adim))){yErr.textContent='Eklenmedi; hasta bilgisini çıkarıp yeniden deneyin.';yM.focus();return}
// Tur 3: başka sorumlunun aynı gün aynı kök kurum kaydı → satır içi panel (tek karttaki gibi); "ekle" seçilirse o satırlar hedef kayda eklenir, kalanlar yeni kart olur
// Tur 8: satır ek kişileri (o._e) faaliyet_kisileri'ne; "Bu planı tamamla" seçili satır (KY.mt) planı tamamlar (kyErK, yeni kart yok); birlikte+ekle seçilen plan satırında plan "birlikte yapıldı" notuyla iptal edilir (çift sayım olmaz)
const P=R.filter(o=>o._g&&F[o._g]&&(KY.mt||{})[o.ham_metin]===o._g),D=R.map(o=>{const d=kyCi(o);return d&&Object.assign(d,{o})}).filter(Boolean);let ek=0,nB=0,tm=0;const FM=[],TS=[],TF=[],BW=[];
if(D.length){yKay.disabled=true;const c=await kyCf(D);yKay.disabled=false;if(c==='vaz'){yErr.textContent='Eklenmedi.';return}
if(c==='ekle'){for(const d of D){yKay.disabled=true;const e=await kyEkle(d.g,d.o.ham_metin,yS.value);if(!e){FM.push(await kyFkS(F[d.g.id]||d.g,d.o._e));if(P.includes(d.o)){const e2=await kyErK({g:F[d.o._g],t:'iptal'},yS.value,`Birlikte yapıldı, ${d.g.sorumlu} kaydına eklendi: ${d.o.ham_metin}`,null,{});if(e2)BW.push(e2.message?fsE(e2):e2);else nB++}}yKay.disabled=false;
if(e){if(ek){yM.value=R.filter(o=>!D.slice(0,ek).some(z=>z.o===o)).map(o=>o.ham_metin).join('\n');if(typeof yBoy==='function')yBoy();kyCoz()}yErr.textContent=(ek?ek+' satır eklendi, kalanlar formda. ':'')+'Eklenemedi: '+(e.message?fsE(e):e);return}ek++}R=R.filter(o=>!D.some(d=>d.o===o))}}
for(const o of P.filter(o=>R.includes(o))){yKay.disabled=true;const e=await kyErK({g:F[o._g],t:'tamam'},yS.value,o.ham_metin,o.gerceklesen_tarih,{m:{sonraki_adim:o.sonraki_adim,takip_tarihi:o.takip_tarihi,urunler:o.urunler},ki:o.kisi_id});yKay.disabled=false;
if(e)TF.push([o.ham_metin,e.message?fsE(e):e]);else{tm++;FM.push(await kyFkS(F[o._g],o._e));if(o._k)TS.push([o.ham_metin,o._k,F[o._g]])}}R=R.filter(o=>!P.includes(o));
const fkT=()=>{const n=FM.reduce((s,x)=>s+(+((x.match(/\+(\d+) ek kişi/)||[])[1]||0)),0),u=FM.some(x=>/Ek kişiler yazıldı/.test(x)),w=FM.find(x=>/Uyarı/.test(x));return(u?' Ek kişiler yazıldı.':n?` +${n} ek kişi.`:'')+(w||'')},
xM=()=>(tm?` ${tm} plan tamamlandı (yeni kart açılmadı).`:'')+(nB?` ${nB} plan birlikte yapıldığı için kapatıldı.`:'')+(BW.length?` Uyarı: ${BW.length} plan kapatılamadı (${BW[0]}); panodan kapatın.`:'')+fkT(),
tfT=()=>TF.length?`${TF.length} satırın planı tamamlanamadı (${TF[0][1]}); satır formda bırakıldı.`:'',tfY=()=>{if(!TF.length)return;yM.value=TF.map(x=>x[0]).join('\n');if(typeof yBoy==='function')yBoy();kyCoz();yErr.textContent=tfT()},
sO=(h,k,f)=>{const d=document.createElement('div');d.className='ystk yskS';d.style.width='100%';yStk.appendChild(d);skOner(d,k,f);if(d.hidden)d.remove();else{yStk.hidden=false;const b=document.createElement('b');b.className='stats';b.textContent=h.slice(0,60)+':';d.prepend(b)}};
if(!R.length){kySifir();yDet.hidden=true;yOnz.hidden=false;yOk.hidden=false;yGeri.hidden=true;yOkM.textContent=(ek?ek+' satır başka sorumlunun kaydına eklendi (yeni kart açılmadı).':'')+xM();kyTk();ilKart();if(typeof pnCiz==='function')pnCiz();yStk.hidden=true;yStk.innerHTML='';if(typeof skOner==='function')TS.forEach(x=>sO(...x));tfY();yM.focus();return}
const Sk=R.map((o,i)=>[o.ham_metin,o._k,i]).filter(x=>x[1]),Ek=R.map(o=>[o.ham_metin,o._e||[]]);R.forEach(mlTm);R.forEach((o,i)=>kyRid(o,i));kyTkS(yM.value);yKay.disabled=true;yKay.textContent='Ekleniyor…';let r0;try{r0=await sb.from('faaliyetler').insert(R).select()}catch(e){r0={error:e}}let {data,error}=r0;
// Aynı id'li önceki deneme sunucuya ulaşmışsa (faaliyetler_pkey 23505) kayıtlar zaten var: başarı say
if(error&&error.code==='23505'&&/faaliyetler_pkey/.test(error.message||'')){let q;try{q=await sb.from('faaliyetler').select('*').in('id',R.map(o=>o.id))}catch(e){q={}}if(q.data&&q.data.length===new Set(R.map(o=>o.id)).size){data=q.data;error=null}}yKay.disabled=false;
// B-201: yalnız ağ hatasında yerel kuyruğa (kalan satırlar, ek kişileriyle); RLS/check hatası eskisi gibi formda kalır
if(error&&kyAg(error)&&kyQE(R.map((o,i)=>{const z=Sk.find(x=>x[2]===i);return[o,Ek[i][1],z&&z[1]]}))){yKay.textContent='Kaydet';kySifir();kyTk();ilKart();if(tm&&typeof pnCiz==='function')pnCiz();yOk.hidden=false;yGeri.hidden=true;KY.son=KY.sonL=null;yOkM.textContent=(ek?ek+' satır başka sorumlunun kaydına eklendi. ':'')+kyQM()+(Sk.length?' Stok düşümü önerisi kayıt gönderilince çıkacak.':'')+xM();kyQD();tfY();return}
if(error){if(ek||tm||TF.length){yM.value=R.map(o=>o.ham_metin).concat(TF.map(x=>x[0])).join('\n');if(typeof yBoy==='function')yBoy();kyCoz()}kyMl();yErr.textContent=(ek?ek+' satır başka kayda eklendi; ':'')+(tm?tm+' plan tamamlandı; ':'')+(ek||tm?'kalanlar: ':'')+'Eklenemedi: '+fsE(error)+(TF.length?'. '+tfT():'')+(BW.length?` Uyarı: ${BW.length} plan kapatılamadı; panodan kapatın.`:'');return}
const A=Array.isArray(data)?data:data?[data]:[];A.forEach(f=>F[f.id]=f);const Ke=new Set();for(const [h,e] of Ek){if(!e.length)continue;const f=A.find(f=>!Ke.has(f)&&f.ham_metin===h);if(!f)continue;Ke.add(f);yKay.disabled=true;FM.push(await kyFkS(f,e));yKay.disabled=false}
KY.sonL=A.map(f=>f.id);KY.son=KY.sonL[KY.sonL.length-1]||null;KY.sonT=tm+nB;kySifir();kyTk();ilKart();if(tm&&typeof pnCiz==='function')pnCiz();yOk.hidden=false;yOkM.textContent=A.length+' iş eklendi.'+(ek?` ${ek} satır başka sorumlunun kaydına eklendi.`:'')+xM();yGeri.hidden=!KY.son;
// Tur 6: stok kullanımı geçen her satır için ayrı öneri (tek karttaki gibi işaretsiz). Eşleme: aynı sıradaki dönen satır, değilse kullanılmamış aynı metinli satır (aynı metinli iki satır tek karta bağlanmaz)
const Ku=new Set();yStk.hidden=true;yStk.innerHTML='';if(typeof skOner==='function'){Sk.forEach(([h,k,i])=>{const f=A[i]&&!Ku.has(A[i])&&A[i].ham_metin===h?A[i]:A.find(f=>!Ku.has(f)&&f.ham_metin===h);if(!f)return;Ku.add(f);sO(h,k,f)});TS.forEach(x=>sO(...x))}tfY();
clearTimeout(KY.gt);KY.gt=setTimeout(()=>{yGeri.hidden=true;KY.son=KY.sonL=null},1e4);yM.focus()}
// ---- Tur 2/3: aynı kök kurum (ust_id zinciri) + aynı gün + gerçekleşen kayıt, YALNIZ başka sorumlunun kaydı (kendi kaydı ya da ekibinde olduğu kayıt uyarı vermez)
const kyKk=id=>id&&(typeof oKk==='function'?oKk(KU,id):id),fGun=f=>{const d=f.gerceklesen_tarih||f.created_at;return d?ymd(new Date(d)):''},
kyCi=o=>{if(o.durum!=='gerceklesti'||!o.kurum_id||!o.sorumlu)return null;const k=kyKk(o.kurum_id),b=o.gerceklesen_tarih?fGun(o):bugun(),
g=Object.values(F).filter(g=>g.durum==='gerceklesti'&&g.kurum_id&&g.sorumlu&&!fKim(g,o.sorumlu)&&fGun(g)===b&&kyKk(g.kurum_id)===k).sort((x,y)=>String(y.created_at||'').localeCompare(String(x.created_at||'')))[0];return g?{g,k}:null},
daE=n=>/[eiöü][^aeıioöuü]*$/i.test(n)?'de':'da';
function kyCfK(){yCf.hidden=true;yCf.innerHTML='';if(KY.cf){const r=KY.cf;KY.cf=null;r('vaz')}}
// Satır içi onay paneli: 'ekle' | 'ayri' | 'vaz'. D: tek {g,k} ya da (çoklu modda) dizi
function kyCf(D){kyCfK();D=[].concat(D);return new Promise(res=>{const d=D[0],g=d.g,t1=D.length===1,ku=KU[d.k]?KU[d.k].ad:'bu kurum',oz=String(g.ozet||g.ham_metin||'').slice(0,120),B=(c,t,p)=>`<button class="b${p?' p':''}" type="button" data-c="${c}">${t}</button>`;
yCf.innerHTML=(t1?'<div>Bugün <b class="cfS"></b> da <b class="cfK"></b> için kayıt girmiş: <q></q>. Birlikte mi gittiniz?</div>':'<div>Bugün bu kurumlara başka sorumlu kayıt girmiş. Birlikte mi gittiniz?</div><ul class="cfL"></ul>')+'<div class="row">'+B('vaz','Vazgeç')+'<span class="sp"></span>'+B('ayri','Hayır, ayrı kaydet')+B('ekle',t1?'Evet, onun kaydına ekle':'Evet, '+D.length+' satırı onların kaydına ekle',1)+'</div>';
if(t1){yCf.querySelector('q').textContent=oz;yCf.querySelector('.cfS').textContent=g.sorumlu;yCf.querySelector('.cfS').nextSibling.textContent=' '+daE(g.sorumlu)+' ';yCf.querySelector('.cfK').textContent=ku}
else{const u=yCf.querySelector('.cfL');D.forEach(z=>{const li=document.createElement('li');li.textContent=`${KU[z.k]?KU[z.k].ad:''}: ${z.g.sorumlu} — "${String(z.g.ozet||'').slice(0,60)}" ← ${String(z.o.ham_metin||'').slice(0,60)}`;u.appendChild(li)})}
KY.cf=res;yCf.hidden=false;yCf.onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;KY.cf=null;yCf.hidden=true;yCf.innerHTML='';res(b.dataset.c)};const p=yCf.querySelector('.p');if(p)p.focus()})}
// "Onun kaydına ekle" (Tur 3): hedef kaydın ekip dizisine kendini ekler (ekip ∪ {ben}, sorumlu hariç) + notlara "[+X: metin]". Yeni kart açılmaz.
// Eski şema (satırda ekip anahtarı yok): yalnız notlar, "Birlikte: X" satırıyla. select('*') eski şemada da çalışır.
// Koşullu yazma: kayıt okunduğu andan beri değişmediyse (updated_at aynı; uzun notu URL'ye koymamak için) güncellenir (eş zamanlı ekleme ezilmez); 0 satır → bir kez taze okuyup tekrar
async function kyEkle(g,t,s){for(let k=0;k<2;k++){const q=await sb.from('faaliyetler').select('*').eq('id',g.id).single();if(q.error)return q.error;const v=Array.isArray(q.data)?q.data[0]:q.data;if(!v)return'Kayıt bulunamadı (silinmiş olabilir).';
const ev='ekip' in v,o=v.notlar==null?null:v.notlar,L=o?String(o).split('\n'):[];if(!ev){const i=L.findIndex(x=>/^Birlikte: /.test(x));if(i<0)L.unshift('Birlikte: '+s);else if(!L[i].slice(10).split(', ').includes(s))L[i]+=', '+s}
L.push(`[+${s}: ${t}]`);const n=L.join('\n');if(n.length>1e4)return'Notlar alanı dolu (10.000 karakter); ayrı kaydedin.';
const r={notlar:n};if(ev){const E=[...new Set([...(Array.isArray(v.ekip)?v.ekip:[]),s])].filter(x=>x&&x!==v.sorumlu);r.ekip=E.length?E:null}
let u=sb.from('faaliyetler').update(r).eq('id',g.id);if(v.updated_at)u=u.eq('updated_at',v.updated_at);const {data,error}=await u.select('id');if(error)return error;
if(Array.isArray(data)?data.length:data){F[g.id]=Object.assign({},F[g.id],r);return null}}return'Kayıt bulunamadı ya da değişmiş, tekrar deneyin.'}
yKay.onclick=async()=>{clearTimeout(KY.tm);yStk.hidden=true;kyCoz();kyEkA();yErr.textContent='';const t=yM.value.trim();if(KY.ml)return kyMlKay();
if(yKu.value.trim()&&!KY.ku||yKi.value.trim()&&!KY.ki){yErr.textContent='Kurum/kişiyi listeden seçin, "+ Yeni ekle" ile ekleyin ya da alanı boşaltın.';return}
// Kurumsuz iş (ofis, depo, imza, evrak) de kaydedilir; yalnız metin zorunlu
if(!t){yErr.textContent='Ne yapıldığını yazın.';yM.focus();return}if(!yS.value){yErr.textContent='Sorumlu seçin.';yS.focus();return}
// Tur 4: belirsizlikte otomatik ön-seçilen kurum (doğrulanmadı) kapalı önizlemeden (Ctrl+Enter) yazılmaz; önizleme açılır
if(yDet.hidden&&KY.kuS&&!KY.man.ku&&KY.ku){yDet.hidden=false;yOnz.hidden=true;yErr.textContent='Kurum otomatik seçildi ('+KU[KY.ku].ad+'); kontrol edip yeniden kaydedin.';return}
// Tur 8: "Yaptım" + tek aday, kendi planı, plan günü gelmiş/geçmiş (±7 içinde) + kutu işaretsiz → aynı metin/plan için bir kez hatırlat (KY.erH); ikinci basış yeni kart açar
if(KY.er&&KY.er.t==='tamam'&&!yErW.hidden&&!yErC.checked&&KY.durum==='gerceklesti'&&KY.er.L.length===1&&!KY.er.b&&pTr0(KY.er.g.planlanan_tarih)<=(KY.c&&KY.c.gt||bugun())){const g=KY.er.g,h=t+'|'+g.id;if(KY.erH!==h){KY.erH=h;yDet.hidden=false;yOnz.hidden=true;yErr.textContent=`Açık plan var: ${mlPo(g,yS.value)}${KU[g.kurum_id]?' · '+KU[g.kurum_id].ad:''}. Tamamlamak için kutuyu işaretleyin ya da tekrar basın.`;yErC.focus();return}}
// Tur 4: "Mevcut planı güncelle/iptal et" seçiliyse yeni kart açılmaz; açık plan kartı koşullu güncellenir
// Tur 6: formdaki fırsat/tutar/cihaz plana yazılır (sütun yoksa açık uyarı); "tamamla" sonrası stok önerisi plan kartıyla
if(KY.er&&!yErW.hidden&&yErC.checked){const of=navigator.onLine===false,ex=kyEx();if(!ex)return;if(!kvOk(t)){yErr.textContent='Kaydedilmedi; hasta bilgisini çıkarıp yeniden deneyin.';yM.focus();return}const er=KY.er,tm=er.t==='tamam',y=tm?KY.c&&KY.c.gt?isoGun(KY.c.gt):new Date().toISOString():kyErY(),sk=kySk(KY.c);if(kyKk(er.g.kurum_id)!==kyKk(KY.ku)){yErr.textContent='Seçili kurum planın kurumuyla uyuşmuyor; '+(tm?'plan tamamlanmadı':'erteleme yapılmadı')+', kontrol edin.';return}
// Tur 8: tamamlamada da "birlikte mi?" (başka sorumlunun aynı gün aynı kök kurumda gerçekleşen kaydı). Ekle → onun kaydına eklenir, plan "birlikte yapıldı" notuyla iptal (çift sayım olmaz)
if(tm){const cd=kyCi({durum:'gerceklesti',kurum_id:KY.ku,sorumlu:yS.value,gerceklesen_tarih:y});if(cd&&of){yErr.textContent='Bağlantı gerekli: bugün bu kurumda başka sorumlunun kaydı var ("birlikte mi?" sorusu çevrimdışı sorulamaz); bağlantı gelince tekrar deneyin.';return}if(cd){yKay.disabled=true;const c=await kyCf(cd);yKay.disabled=false;if(c==='vaz'){yErr.textContent='Kaydedilmedi.';yM.focus();return}
if(c==='ekle'){const ekL=kyEkT(),xL=Object.keys(ex).filter(k=>k!=='yaz').map(k=>({firsat_asama:'fırsat aşaması',tahmini_tutar:'tutar',cihaz_id:'cihaz'})[k]||k);yKay.disabled=true;const e=await kyEkle(cd.g,t,yS.value);const fkM=e?'':await kyFkS(F[cd.g.id]||cd.g,ekL),e2=e?null:await kyErK({g:er.g,t:'iptal'},yS.value,`Birlikte yapıldı, ${cd.g.sorumlu} kaydına eklendi: ${t}`,null,{});yKay.disabled=false;if(e){yErr.textContent='Eklenemedi: '+(e.message?fsE(e):e);return}
kySifir();yDet.hidden=true;yOnz.hidden=false;yOk.hidden=false;yGeri.hidden=true;yOkM.textContent=`${cd.g.sorumlu} kaydına eklendi (yeni kart açılmadı).`+(e2?' Uyarı: plan kapatılamadı ('+(e2.message?fsE(e2):e2)+'); panodan kapatın.':' Plan birlikte yapıldığı için kapatıldı.')+fkM+(xL.length?' Not: '+xL.join(', ')+' yazılmadı (başka kayda eklendi).':'');kyTk();ilKart();if(typeof pnCiz==='function')pnCiz();yM.focus();return}}}
// Tur 12: çevrimdışı plan tamamla/ertele/iptal → kuyruk (t:'plan'); gönderimde kyErK koşullu yazma (updated_at = şimdi okunan, ua = çevrimdışı anındaki)
if(of){const g=er.g;if(kyQ().some(q=>q.t==='plan'&&q.p&&q.p.pid===g.id)){yErr.textContent='Bu plan için sırada bekleyen işlem var; önce onu gönderin ya da kuyruktan silin.';return}const m=tm?{sonraki_adim:ySon.value.trim()||null,takip_tarihi:yTk.value||null,urunler:[...KY.ur],sonuc:KY.c&&KY.c.sonuc||null}:null;if(!kyQP({pid:g.id,islem:er.t,s:yS.value,n:t,y,ua:(F[g.id]||g).updated_at||null,x:Object.assign({},ex),m,ki:tm?KY.ki:null},tm?kyEkT():[],tm?sk:null,{tur:g.tur,durum:'planlandi',kurum_id:g.kurum_id,kisi_id:g.kisi_id||null,sorumlu:yS.value,ham_metin:t,ozet:t.split('\n')[0].slice(0,140)})){yErr.textContent='Kuyruğa yazılamadı (cihaz depolaması dolu ya da kapalı); bağlantı gelince tekrar deneyin.';return}
kySifir();yDet.hidden=true;yOnz.hidden=false;yOk.hidden=false;yGeri.hidden=true;KY.son=KY.sonL=null;yOkM.textContent=kyQM()+' Plan: '+({tamam:'tamamlanacak',ertele:'ertelenecek',iptal:'iptal edilecek'}[er.t])+' (bağlantı gelince; plan o arada değişirse gönderilemeyenlerde kalır).'+(tm&&sk?' Stok düşümü önerisi gönderilince çıkacak.':'');kyQD();kyTk();ilKart();if(typeof pnCiz==='function')pnCiz();yM.focus();return}
if(tm)Object.defineProperty(ex,'m',{value:{sonraki_adim:ySon.value.trim()||null,takip_tarihi:yTk.value||null,urunler:[...KY.ur],sonuc:KY.c&&KY.c.sonuc||null},enumerable:false});if(tm)Object.defineProperty(ex,'ki',{value:KY.ki,enumerable:false});const ekL=tm?kyEkT():[];yKay.disabled=true;const e=await kyErK(er,yS.value,t,y,ex);yKay.disabled=false;
if(e){yErr.textContent=e.message?'Güncellenemedi: '+fsE(e):/^Güncellenemedi/.test(e)?e:'Güncellenemedi: '+e;return}const xk=er.t==='iptal'?[]:Object.keys(ex).filter(k=>k!=='yaz'),xy=ex.yaz||[],xn={firsat_asama:'fırsat aşaması',tahmini_tutar:'tutar',cihaz_id:'cihaz'},xs=(xy.length?' '+xy.map(k=>xn[k]).join(', ')+' plana yazıldı.':'')+(xk.length>xy.length?' Uyarı: '+xk.filter(k=>!xy.includes(k)).map(k=>xn[k]).join(', ')+' bu veritabanında plana yazılamadı.':'');const fkM=tm&&F[er.g.id]?await kyFkS(F[er.g.id],ekL):'';
kySifir();yDet.hidden=true;yOnz.hidden=false;yOk.hidden=false;yGeri.hidden=true;yOkM.textContent=(er.t==='iptal'?'Plan iptal edildi':tm?'Plan tamamlandı olarak işaretlendi':'Plan '+fmt(y)+' tarihine ertelendi')+' (yeni kart açılmadı).'+xs+fkM;kyTk();ilKart();if(typeof pnCiz==='function')pnCiz();yStk.hidden=true;if(tm&&sk&&F[er.g.id]&&typeof skOner==='function')skOner(yStk,sk,F[er.g.id]);yM.focus();return}
const pl=KY.durum==='planlandi';if(pl&&!yPlT.value){yErr.textContent='Planlanan tarihi seçin.';return}
const row={tur:yTur.value||'ziyaret',durum:KY.durum,kurum_id:KY.ku,kisi_id:KY.ki,urunler:[...KY.ur],ozet:t?t.split('\n')[0].slice(0,140):null,ham_metin:t||null,sonraki_adim:ySon.value.trim()||null,takip_tarihi:yTk.value||null,sorumlu:yS.value,kaynak:'manuel'};
if(pl)row.planlanan_tarih=isoGun(yPlT.value);else row.gerceklesen_tarih=KY.c&&KY.c.gt?isoGun(KY.c.gt):new Date().toISOString();
// Fırsat aşaması: yalnız sütun varsa ve kullanıcı önizlemeyi gördüyse (Ctrl+Enter ile kapalı önizlemeden gelen öneri yazılmaz)
const ex=kyEx();if(!ex)return;Object.assign(row,ex);
if(!kvOk(t,row.sonraki_adim)){yErr.textContent='Kaydedilmedi; hasta bilgisini çıkarıp yeniden deneyin.';yM.focus();return}
// Tur 2/3: aynı kök kurumda aynı gün başka sorumlunun gerçekleşen kaydı → "birlikte mi?" (kendi kaydı uyarı vermez)
const cd=kyCi(row);if(cd){yKay.disabled=true;const c=await kyCf(cd);yKay.disabled=false;if(c==='vaz'){yErr.textContent='Kaydedilmedi.';yM.focus();return}
if(c==='ekle'){const ekL=kyEkT();yKay.disabled=true;const e=await kyEkle(cd.g,t,yS.value);const fkM=e?'':await kyFkS(F[cd.g.id]||cd.g,ekL);yKay.disabled=false;if(e){yErr.textContent='Eklenemedi: '+(e.message?fsE(e):e);return}
kySifir();yDet.hidden=true;yOnz.hidden=false;yOk.hidden=false;yGeri.hidden=true;yOkM.textContent=`${cd.g.sorumlu} kaydına eklendi (yeni kart açılmadı).`+fkM;ilKart();if(typeof pnCiz==='function')pnCiz();yM.focus();return}}
kyRid(row);kyTkS(yM.value);yKay.disabled=true;yKay.textContent='Kaydediliyor…';let r1;try{r1=await sb.from('faaliyetler').insert(row).select().single()}catch(e){r1={error:e}}let {data,error}=r1;
if(error&&error.code==='23505'&&/faaliyetler_pkey/.test(error.message||'')){let q;try{q=await sb.from('faaliyetler').select('*').eq('id',row.id).single()}catch(e){q={}}if(q.data){data=q.data;error=null}}yKay.disabled=false;yKay.textContent='Kaydet';
if(error&&kyAg(error)&&kyQE([[row,KY.ek.filter(kyEkU),kySk(KY.c)]])){const sk0=kySk(KY.c);kySifir();kyTk();ilKart();KY.son=KY.sonL=null;yOk.hidden=false;yGeri.hidden=true;yOkM.textContent=kyQM()+(sk0?' Stok düşümü önerisi kayıt gönderilince çıkacak.':'');kyQD();yM.focus();return}
if(error){yErr.textContent='Kaydedilemedi: '+fsE(error);return}
const sk=kySk(KY.c),ekL=KY.ek.filter(kyEkU);F[data.id]=data;KY.son=data.id;KY.sonL=null;yKay.disabled=true;const fkM=await kyFkS(data,ekL);yKay.disabled=false;kySifir();kyTk();ilKart();yOk.hidden=false;yOkM.textContent='Kaydedildi'+(KU[data.kurum_id]?': '+KU[data.kurum_id].ad:'')+'.'+fkM;yGeri.hidden=false;
yStk.hidden=true;if(sk&&typeof skOner==='function')skOner(yStk,sk,data);
clearTimeout(KY.gt);KY.gt=setTimeout(()=>{yGeri.hidden=true;KY.son=null},1e4);yM.focus()};
// Geri al: yalnızca bu oturumda az önce oluşturulan kayıt, 10 sn içinde
// Tur 2: toplu eklemede (KY.sonL) yalnız az önce eklenen id'ler silinir
yGeri.onclick=async()=>{const id=KY.son;if(!id)return;const ids=KY.sonL&&KY.sonL.includes(id)?KY.sonL.slice():[id];yGeri.disabled=true;const q=sb.from('faaliyetler').delete(),{error}=await(ids.length>1?q.in('id',ids):q.eq('id',id));yGeri.disabled=false;
// Silme sürerken yeni kayıt yapıldıysa (KY.son değişti) yeni kaydın geri al düğmesi/zamanlayıcısı korunur
const yeni=KY.son!==id,pT=ids.length>1&&KY.sonT?' Tamamlanan/kapatılan planlar geri açılmadı; gerekirse panodan düzeltin.':'';if(error){if(!yeni)yOkM.textContent='Geri alınamadı: '+error.message;return}const ds=ids.map(i=>F[i]).filter(Boolean),d=ids.length>1?ds.length&&Object.assign({},ds[0],{ham_metin:ds.map(x=>x.ham_metin||'').join('\n'),kurum_id:null,kisi_id:null}):F[id];const SkL=ids.flatMap(i=>F[i]&&Array.isArray(F[i]._sk)?F[i]._sk:[]),skY=ids.some(i=>F[i]&&F[i]._sk),yStN=skY?(SkL.length&&typeof skIade==='function'?' Stok düşümü geri alınmadı; "İade gir" ile stoğa geri ekleyin.':' Stok hareketi ayrıca düzeltilmeli (Stok ekranından iade girin).'):'';ids.forEach(i=>delete F[i]);
if(!yeni){KY.son=KY.sonL=null;clearTimeout(KY.gt);yGeri.hidden=true;yStk.hidden=true;yOkM.textContent=(ids.length>1?ids.length+' kayıt geri alındı.':'Kayıt geri alındı.')+yStN+pT}else yOkM.textContent+=' (Önceki kayıt geri alındı.'+yStN+pT+')';KY.sonT=0;
if(d&&!yM.value.trim()&&!yeni){yM.value=d.ham_metin||'';kyCoz();if(d.kurum_id)kyKu(d.kurum_id,1);if(d.kisi_id)kyKi(d.kisi_id,1)}
else if(d&&d.ham_metin&&!yeni)yOkM.textContent='Kayıt geri alındı. Form dolu olduğu için metni geri yüklenmedi: "'+d.ham_metin.slice(0,300)+(d.ham_metin.length>300?'…':'')+'"';kyIdB(SkL);kyTk();ilKart();if(typeof pnCiz==='function')pnCiz()};
// Tur 8: geri alınan kaydın stok düşümü için tek dokunuş iade (onaylı; skIade ters hareket 'iade' yazar). Bir kez girilir
// Tur 8 inceleme: bekleyen iadeler liste (KY.iad, her geri alma bir öğe); kySifir silmez; düğme "İade gir (N)"; başarısız öğe listede kalır
function kyIdB(S){KY.iad=KY.iad||[];if(S&&S.length&&typeof skIade==='function')KY.iad.push(S);let b=document.getElementById('yIade');if(!b){b=document.createElement('button');b.id='yIade';b.type='button';b.className='b p';yStk.before(b)}
const u=()=>{const n=KY.iad.length;b.textContent=`İade gir (${n})`;b.hidden=!n};u();b.disabled=false;b.onclick=async()=>{const Q=KY.iad.slice();if(!Q.length)return;if(!confirm('Stok iadesi girilsin mi? '+Q.map(skIdT).join('; ')))return;b.disabled=true;const ok=[],er=[];for(const s of Q){const e=await skIade(s);if(e)er.push(e);else{ok.push(s);KY.iad=KY.iad.filter(x=>x!==s)}}b.disabled=false;u();
yOkM.textContent+=(ok.length?' İade girildi: '+ok.map(skIdT).join('; ')+'.':'')+(er.length?' İade girilemedi: '+er[0]+(KY.iad.length?` (${KY.iad.length} bekliyor)`:''):'')}}
yM.onkeydown=k=>{if(k.key==='Enter'&&(k.ctrlKey||k.metaKey)){k.preventDefault();yKay.click()}};
// Takiplerim: takip ≤ bugün+7, iptal değil, sorumlu ben; aynı kurum/kişide sonra gerçekleşmiş faaliyet varsa kapanmış sayılır
const faKap=f=>Object.values(F).some(g=>g.id!==f.id&&g.durum==='gerceklesti'&&g.created_at>f.created_at&&(f.kurum_id?g.kurum_id===f.kurum_id:f.kisi_id&&g.kisi_id===f.kisi_id));
function kyTk(){if(FA!==true){yTkL.innerHTML=FA===null?dur('yuk','Takipler yükleniyor…'):dur('hata',faErr,faR());return}
const b=ben(),s=ymd(czD(new Date(),7)),bg=bugun();if(!b){yTkL.innerHTML='<span class="stats">Takipler sorumlu adına göre listelenir; bu hesap Yıldırım/Tuna/Hakan/Erkan değil.</span>';return}
const L=Object.values(F).filter(f=>f.takip_tarihi&&f.takip_tarihi<=s&&f.durum!=='iptal'&&fKim(f,b)&&!faKap(f)).sort((x,y)=>x.takip_tarihi<y.takip_tarihi?-1:1);
yTkL.innerHTML=L.length?'':'<div class="durum bos">Önümüzdeki 7 günde takibiniz yok.</div>';
L.forEach(f=>{const r=document.createElement('div'),g=f.takip_tarihi<bg;r.className='krow';r.tabIndex=0;r.setAttribute('role','button');
r.innerHTML=`<span></span><span class="pill${g?' late':f.takip_tarihi===bg?' today':''}">${g?'Gecikti · ':''}${fmt(f.takip_tarihi)}</span>`;
r.firstChild.textContent=[KU[f.kurum_id]&&KU[f.kurum_id].ad,KI[f.kisi_id]&&KI[f.kisi_id].ad,f.sonraki_adim||f.ozet].filter(Boolean).join(' · ');
r.title='Bu kurum için yeni kayıt başlat';r.onclick=()=>{if(f.kurum_id)kyKu(f.kurum_id,1);if(f.kisi_id)kyKi(f.kisi_id,1);yM.focus();scrollTo(0,0)};r.onkeydown=e=>{if(e.key==='Enter')r.onclick()};yTkL.appendChild(r)})}
// Kurum paneli zaman çizelgesi (ilKur'dan çağrılır)
const fTar=f=>f.durum==='planlandi'?f.planlanan_tarih:f.gerceklesen_tarih||f.created_at;
function faTl(kid){const x=document.createElement('div');x.className='ftl';if(FA!==true){if(FA===null)x.innerHTML='<div class="durum yuk">Faaliyetler yükleniyor…</div>';return x}
const L=Object.values(F).filter(f=>f.kurum_id===kid).sort((a,b)=>(fTar(b)||'').localeCompare(fTar(a)||''));
x.innerHTML='<div class="stats">Faaliyetler</div>'+(L.length?'':'<div class="durum bos">Bu kurumda faaliyet kaydı yok.</div>');
L.slice(0,30).forEach(f=>{const e=document.createElement('div');e.className='fti';const d=fTar(f),t=f.ozet||f.ham_metin||'';
e.innerHTML=`<div class="meta"><span>${d?new Date(d).toLocaleDateString('tr-TR'):''}</span><span class="pill">${esc(FTUR[f.tur]||f.tur)}</span>${f.durum!=='gerceklesti'?`<span class="pill">${f.durum==='planlandi'?'Planlandı':'İptal'}</span>`:''}${f.sorumlu?`<span>${esc(f.sorumlu+(fEk(f).length?' + '+fEk(f).join(', '):''))}</span>`:''}${KI[f.kisi_id]?`<span>${esc(KI[f.kisi_id].ad)}</span>`:''}${f.dogrulama_gerekli===true?'<span class="pill dgr" title="Aktarılan kayıt; bilgiler doğrulanmadı">doğrulanmadı</span>':''}</div><div class="ftx"></div>${f.sonraki_adim?'<div class="stats fsn"></div>':''}`;
e.querySelector('.ftx').textContent=t.length>120?t.slice(0,120)+'…':t;e.querySelector('.ftx').title=t;const sn=e.querySelector('.fsn');if(sn)sn.textContent='Sonraki: '+f.sonraki_adim+(f.takip_tarihi?' ('+fmt(f.takip_tarihi)+')':'');x.appendChild(e)});
if(L.length>30)x.insertAdjacentHTML('beforeend',`<span class="stats">+${L.length-30} eski kayıt</span>`);return x}
function kyAc(){vKayit.hidden=false;yFaW.hidden=!fsV();kyFt();kyCiz();const kyS=KY.oc&&CRM!==true&&Object.keys(KU).length?'Son bilinen liste (güncellenemedi).':'';yYok.textContent=FA===false?(KY.of?'Çevrimdışı — '+(KY.oc?'son bilinen listeler kullanılıyor; ':'kurum/kişi listesi yok, kurum eşleşmez; ')+'yazdıklarınız kuyruğa alınır, bağlantı gelince gönderilir.':faErr+(kyS?' '+kyS:'')):kyS;yYok.hidden=!yYok.textContent;yForm.hidden=FA===false&&!KY.of;kyTk();kyQD();kyStY();kyTkR();if(!yS.value)yS.value=ben();if(matchMedia('(min-width:861px)').matches)yM.focus()}
// Faaliyet yeniden yükleyici: şema yoksa ("…yok.") tekrar denemek anlamsız
RE.fa=async()=>{FA=null;ilKart();if(typeof rpCiz==='function'&&!vRapor.hidden)rpCiz();await loadF();if(FA===true&&!vPano.hidden)kyAc()};const faR=()=>/yok\.$/.test(faErr)?'':'fa';
async function loadF(){if(FA!==true&&CRM!==true&&!Object.keys(KU).length){kyOnR();KY.pre=Object.keys(KU).length?1:0}const A=[];let a=0,error=null,rt=0;
for(;;){const r=await sb.from('faaliyetler').select('*').order('created_at',{ascending:false}).order('id').range(a,a+999);if(r.error){if(!rt&&!a&&/abort/i.test(String(r.error.name||'')+(r.error.message||''))){rt=1;continue}error=r.error;break}A.push(...(r.data||[]));if(!r.data||r.data.length<1000)break;a+=1000}const data=A;
if(error){FA=false;faErr=/faaliyetler|schema cache|does not exist/i.test(error.message||'')?'Faaliyet kayıtları bu veritabanında yok.':'Faaliyetler alınamadı: '+error.message;
KY.of=kyAg(error)&&!/yok\.$/.test(faErr);if(KY.of)kyOnR();else if(KY.pre&&CRM!==true&&/yok\.$/.test(faErr)){[KU,KI].forEach(M=>Object.keys(M).forEach(k=>delete M[k]));KY.oc=0}KY.pre=0;tKayit.hidden=/yok\.$/.test(faErr);if(tKayit.hidden&&!vKayit.hidden)show('map');else if(!vKayit.hidden)kyAc();ilKart();return}
Object.keys(F).forEach(k=>delete F[k]);data.forEach(f=>F[f.id]=f);FA=true;KY.of=0;KY.pre=0;kyOnA();kyOnS();setTimeout(kyOnS,3e3);tKayit.hidden=false;if(!vKayit.hidden)kyAc();else if(location.hash==='#kayit')show('kayit');kyTk();ilKart();kyQT();kyKuyG()}
sb.channel('faaliyetler').on('postgres_changes',{event:'*',schema:'public',table:'faaliyetler'},p=>{if(FA!==true)return;
if(p.eventType==='DELETE')delete F[p.old.id];else F[p.new.id]=p.eventType==='UPDATE'&&F[p.new.id]?Object.assign({},F[p.new.id],p.new):p.new;kyTk();ilKart()}).subscribe();
tKayit.onclick=()=>show('kayit');addEventListener('hashchange',()=>{if(location.hash==='#kayit'&&vKayit.hidden)show('kayit')});
KY.tkK=1;kySifir();KY.tkK=0;
// B-201 Çevrimdışı kuyruk (localStorage vbKuyruk, yalnız bu cihaz): [{id (istemci uuid = faaliyet id), t:'faaliyetler', s:satır, e:ek kişi id'leri, z:zaman, u:kullanıcı, h:gönderim hatası}]
// Yalnız ağ hatası kuyruğa girer (kyAg: kodsuz fetch/ağ hatası ya da navigator.onLine false). Gönderim sırayla; aynı id 23505 verirse (önceki deneme sunucuya ulaşmıştı) başarılı sayılır. Koşullu yazmalar (plan tamamla/ertele/iptal, birlikte-ekle) kuyruğa alınmaz → "Bağlantı gerekli"
function kyAg(e){return!!e&&!e.code&&(navigator.onLine===false||/failed to fetch|networkerror|network request|load failed|fetch failed|timed? ?out|aborted/i.test(String(e.message||e)))}
const kyUid=()=>typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:r&3|8).toString(16)}),
kyQ=()=>{try{const a=JSON.parse(localStorage.getItem('vbKuyruk')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}},
kyQY=a=>{try{a.length?localStorage.setItem('vbKuyruk',JSON.stringify(a)):localStorage.removeItem('vbKuyruk');dispatchEvent(new CustomEvent('vbKuyruk'));return true}catch(e){return false}},
kyQB=()=>kyQ().filter(x=>x.u===me.textContent),
kyQM=()=>`Çevrimdışı: ${kyQB().length} kayıt sırada, bağlantı gelince gönderilecek.`,
// P: [[satır, ek kişi id'leri]]; yazılamazsa (depolama dolu/kapalı) false → çağıran hata akışına düşer, form korunur
kyQE=P=>{const a=kyQ(),I=new Set(a.map(x=>x.id)),Z=new Set();return kyQY(a.concat(P.filter(([s])=>!I.has(s.id)).map(([s,e,k])=>{while(Z.has(s.id))s.id=kyUid();Z.add(s.id);const q={id:s.id,t:'faaliyetler',s,e:e||[],z:Date.now(),u:me.textContent};if(k&&k.n>0)q.sk=k;return q})))},
// Tur 12: plan öğesi {id,t:'plan',p:{pid,islem,s,n,y,ua,x,m,ki},s:özet satır (pano/rapor/liste için),e,sk,z,u}; kyPE: etiket
kyPE=x=>x&&x.t==='plan'&&x.p?'Plan: '+({tamam:'tamamlanacak',ertele:'ertelenecek',iptal:'iptal edilecek'}[x.p.islem]||'güncellenecek'):'',
kyQP=(p,e,k,s)=>{const q={id:kyUid(),t:'plan',p,s,e:e||[],z:Date.now(),u:me.textContent};if(k&&k.n>0)q.sk=k;return kyQY(kyQ().concat([q]))},
// KVKK: kuyruk öğesi 7 gün yaşar (süresi dolan gönderilmez, girişte onayla silinir). Kalıcı hata yalnız bu kodlarda (kyKal); diğer her hata geçici → öğe kalır, sonraki turda yeniden denenir
kyQS=6048e5,kyKal=e=>!!e&&/^(42501|23502|23503|23514|22P02|P0001|PGRST204)$/.test(e.code||''),kyQG=()=>kyQB().filter(x=>(x.z||0)>=Date.now()-kyQS);let kyQU=null;
// Girişte (loadF) bir kez: 7 günden eski kendi kayıtları ve başka kullanıcıya ait kayıtlar için onay; iptal edilirse saklanır (başkasınınki yine gönderilmez)
function kyQT(){const u=me.textContent;if(!u||kyQU===u)return;kyQU=u;const a=kyQ(),lim=Date.now()-kyQS,E=a.filter(x=>x.u===u&&(x.z||0)<lim),O=a.filter(x=>x.u!==u);let s=a;
if(E.length&&confirm(`${E.length} eski kayıt (7 günden eski) gönderilemedi ve silinecek. Tamam: sil, İptal: cihazda kalsın.`))s=s.filter(x=>!E.includes(x));
if(O.length&&confirm(`Bu cihazda başka kullanıcıya ait ${O.length} gönderilmemiş kayıt var; bu hesapla gönderilmez. Silinsin mi? (İptal: cihazda kalsın)`))s=s.filter(x=>!O.includes(x));if(s.length!==a.length)kyQY(s);kyQD()}
function kyQD(m){let d=document.getElementById('yKuy');if(!d){d=document.createElement('div');d.id='yKuy';d.className='stats late';d.setAttribute('aria-live','polite');yOk.before(d)}const L=kyQB(),h=L.filter(x=>x.h);d.hidden=!L.length&&!m;d.textContent=(L.length?kyQM()+(h.length?` ${h.length} kayıt gönderilemedi (${h[0].h}).`:''):'')+(m?' '+m:'');
if(L.length){const u=document.createElement('ul');L.forEach(x=>{const i=document.createElement('li');i.textContent=(kyPE(x)?kyPE(x)+' · ':'')+[(KU[x.s&&x.s.kurum_id]||{}).ad,x.z?new Date(x.z).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}):''].filter(Boolean).join(' · ')+(x.z||(KU[x.s&&x.s.kurum_id]||{}).ad?' · ':'')+String(x.s&&(x.s.ham_metin||x.s.ozet)||'(metin yok)').slice(0,40)+(x.h?' (gönderilemedi)':(x.z||0)<Date.now()-kyQS?' (süresi doldu)':'');const b=document.createElement('button');b.type='button';b.className='b x';b.textContent='✕';b.title='Kuyruktan sil';b.setAttribute('aria-label','Kuyruktaki kaydı sil');b.onclick=()=>{if(confirm('Bu kayıt kuyruktan silinsin mi? Sunucuya hiç gönderilmedi: "'+String(x.s&&(x.s.ham_metin||x.s.ozet)||'').slice(0,80)+'"')){kyQY(kyQ().filter(z=>z.id!==x.id));kyQD()}};i.append(' ',b);u.append(i)});d.append(u)}
if(h.length){const b=document.createElement('button');b.type='button';b.className='b';b.textContent='Gönderilemeyenleri sil';b.onclick=()=>{if(confirm(h.length+' kayıt silinsin mi? Bu kayıtlar sunucuya hiç gönderilmedi.')){kyQY(kyQ().filter(x=>!(x.u===me.textContent&&x.h)));kyQD()}};d.append(' ',b)}}
let kyQK=0;
async function kyKuyG(){if(kyQK||typeof sb==='undefined'||!me.textContent||navigator.onLine===false||!kyQG().some(x=>!x.h))return;kyQK=1;let n=0,w='';
// Oturum tazelenir (getSession); oturum yoksa gönderilmez. Kalıcı hata (kyKal) ya da faaliyetler_pkey dışı 23505 → işaretlenir; faaliyetler_pkey 23505 = önceki deneme ulaşmıştı, başarı; diğer her hata geçici → break
try{let ss;try{ss=await sb.auth.getSession()}catch(e){}if(!ss||!ss.data||!ss.data.session)return;
for(const x of kyQG().filter(x=>!x.h)){let r;
// Tur 12: plan öğesi: kyErK (updated_at koşullu); metin hatası/0 satır = kalıcı (x.h, sessiz ezme yok); ağ/yetki-dışı hata geçici → break; yazıldıysa x.d (yeniden gönderilmez, yalnız ek kişi tekrarı)
if(x.t==='plan'){if(!x.d){const p=x.p;let e;try{e=await kyErK({g:{id:p.pid},t:p.islem},p.s,p.n,p.y,Object.assign({},p.x,{ua:p.ua,m:p.m,ki:p.ki}))}catch(z){e=z}
if(e){const sz=typeof e==='string';if(!(sz||e.code==='PGRST116'||kyKal(e)))break;x.h=sz?(/^Güncellenemedi/.test(e)?'Plan bu arada değişmiş — panodan kontrol edin':e):e.code==='PGRST116'?'Plan bulunamadı (silinmiş olabilir)':fsE(e);kyQY(kyQ().map(z=>z.id===x.id?x:z));continue}x.d=1;kyQY(kyQ().map(z=>z.id===x.id?x:z))}r={data:F[x.p.pid]||Object.assign({},x.s,{id:x.p.pid})}}
else try{r=await sb.from(x.t).insert(x.s).select().single()}catch(e){r={error:e}}const er=r.error,pk=!!er&&er.code==='23505'&&/faaliyetler_pkey/.test(er.message||'');
if(er&&!pk){if(kyKal(er)||er.code==='23505'){x.h=er.code==='23503'?'Kurum/kişi artık yok — kaydı düzeltip yeniden girin':fsE(er);kyQY(kyQ().map(z=>z.id===x.id?x:z));continue}break}
const f=r.data||F[x.id]||x.s;if(r.data&&FA===true&&x.t!=='plan')F[f.id]=f;if((x.e||[]).length){const m=await kyFkY(f,x.e);if(m){x.k=(x.k||0)+1;if(x.k<3){kyQY(kyQ().map(z=>z.id===x.id?x:z));continue}w+=m}}
kyQY(kyQ().filter(z=>z.id!==x.id));n++;if(x.sk)kyStE(x,f)}}finally{kyQK=0}
const so=n?kyStY():0;kyQD(n?n+' çevrimdışı kayıt gönderildi.'+w+(so?' Stok önerisi aşağıda; işaretleyip onaylayın.':kyStQ().length?' Stok önerisi kayıt ekranını açınca çıkacak.':''):'');if(n){if(typeof kyTk==='function')kyTk();ilKart();if(typeof pnCiz==='function')pnCiz()}}
addEventListener('online',kyKuyG);setInterval(()=>{if(kyQ().length)kyKuyG()},3e4);
if(sb.auth&&sb.auth.onAuthStateChange)sb.auth.onAuthStateChange((ev,s)=>{if(ev==='SIGNED_OUT')kyOnT();else if(s)setTimeout(kyKuyG,1500)});
// Çıkışta (index.html'deki #out, yakalama aşaması): gönderilmemiş kayıt varsa uyar; çıkılırsa kayıtlar cihazda kalır (yalnız aynı hesap gönderir), ikinci soruyla cihazdan silinebilir
document.addEventListener('click',e=>{const o=e.target.closest&&e.target.closest('#out');if(!o)return;const n=kyQB().length;if(!n){kyOnT();return}
if(!confirm(`${n} kayıt henüz gönderilmedi (bu cihazda duruyor). Çıkış yapılırsa kayıtlar cihazda kalır ve aynı hesapla girince gönderilir. Yine de çıkılsın mı?`)){e.stopImmediatePropagation();e.preventDefault();return}
if(confirm(`Gönderilmemiş ${n} kayıt var. Cihazdan SİLİNSİN mi? (İptal = sakla)`))kyQY(kyQ().filter(x=>x.u!==me.textContent));kyOnT()},true);
// Tur 10: çevrimdışı soğuk açılış. Kurum/kişi listeleri başarılı yüklemede localStorage'a (vbOn_<kullanıcı>, 7 gün) yazılır; loadF ağ hatasıyla düşerse oradan gelir ve form açık kalır (KY.of). Çıkışta silinir
// Tur 12: cihaz seçici için CH (yalnız id/urun/seri_no/kurum_id/sorumlu/ust_id; arşivli yazılmaz; ch=liste, ci=faaliyetlerde cihaz_id sütunu var, cz=zaman) aynı anahtarda; CA hazır değilse eski ch (7 gün içindeyse) korunur. Çevrimdışıyken KY.chC (CH'ye karışmaz)
function kyOnS(){try{if(!KY.cik&&CRM===true&&FA===true&&me.textContent){const k='vbOn_'+me.textContent,o={z:Date.now(),ku:Object.values(KU),ki:Object.values(KI)};if(typeof CA!=='undefined'&&CA===true){o.ch=Object.values(CH).filter(c=>!c.arsiv_tarihi).map(c=>({id:c.id,urun:c.urun,seri_no:c.seri_no,kurum_id:c.kurum_id,sorumlu:c.sorumlu,ust_id:c.ust_id}));o.ci=Object.values(F).some(f=>'cihaz_id' in f)?1:0;o.cz=Date.now()}else{try{const d=JSON.parse(localStorage.getItem(k)||'null');if(d&&Array.isArray(d.ch)&&d.cz>=Date.now()-kyQS){o.ch=d.ch;o.ci=d.ci;o.cz=d.cz}}catch(e){}}localStorage.setItem(k,JSON.stringify(o))}}catch(e){}}
const kyCH=()=>typeof CA!=='undefined'&&CA===true?CH:KY.of&&KY.chC||CH;
function kyOnR(){KY.oc=0;KY.chC=null;KY.chI=0;kyOnA();try{const d=JSON.parse(localStorage.getItem('vbOn_'+me.textContent)||'null');if(!d||!(d.z>=Date.now()-kyQS)||!Array.isArray(d.ku)||!Array.isArray(d.ki))return;if(Array.isArray(d.ch)&&d.cz>=Date.now()-kyQS){KY.chC={};d.ch.forEach(c=>c&&c.id&&(KY.chC[c.id]=c));KY.chI=d.ci?1:0}if(!Object.keys(KU).length){d.ku.forEach(k=>KU[k.id]=k);d.ki.forEach(p=>KI[p.id]=p)}KY.oc=1}catch(e){}}
// KVKK: çıkışta (#out ve SIGNED_OUT) tüm vbOn_* anahtarları ve taslak silinir, KY.cik ile kyOnS yeniden yazmaz; kyOnA(açılışta/girişte): süresi dolan ve başka kullanıcıya ait vbOn_* silinir
function kyOnT(){KY.cik=1;try{Object.keys(localStorage).filter(k=>k.indexOf('vbOn_')===0).forEach(k=>localStorage.removeItem(k));sessionStorage.removeItem('vbTaslak');kyStW(a=>a.filter(x=>x&&x.u!==me.textContent))}catch(e){}}
function kyOnA(){try{kyStW(a=>a.filter(x=>x&&(x.z||0)>=Date.now()-kyQS));const u='vbOn_'+me.textContent;Object.keys(localStorage).filter(k=>k.indexOf('vbOn_')===0).forEach(k=>{let d=null;try{d=JSON.parse(localStorage.getItem(k))}catch(e){}if(k!==u||!d||!(d.z>=Date.now()-kyQS))localStorage.removeItem(k)})}catch(e){}}
setInterval(kyOnS,6e5);addEventListener('online',()=>{if(KY.of&&typeof RE.fa==='function'){RE.fa();if(typeof loadC==='function')loadC()}});
// Tur 10: gönderim başlarken metin sessionStorage taslağına (başarıda/kySifir'de silinir); sayfa gönderim sırasında kapanırsa kyAc'ta forma döner. Aynı içerikli tekrar basışta aynı istemci id (KY.ri; gerceklesen_tarih hariç) → çift kayıt olmaz
function kyTkS(t){try{t&&!KY.cik?sessionStorage.setItem('vbTaslak',JSON.stringify({u:me.textContent,t})):sessionStorage.removeItem('vbTaslak')}catch(e){}}
function kyRid(o,i){const k=(i||0)+"|"+JSON.stringify(Object.assign({},o,{id:0,gerceklesen_tarih:0}));KY.ri=KY.ri||{};return o.id=KY.ri[k]||(KY.ri[k]=kyUid())}
function kyTkR(){if(KY.tkR)return;KY.tkR=1;try{const d=JSON.parse(sessionStorage.getItem('vbTaslak')||'null');if(d&&d.t&&d.u===me.textContent&&!yM.value){yM.value=d.t;if(typeof yBoy==='function')yBoy();kyCoz();yErr.textContent='Önceki gönderim tamamlanmamıştı; metniniz geri yüklendi. Gönderilmiş olabilir: kaydı kontrol edip gerekirse yeniden gönderin.'}}catch(e){}}
// start() bu dosya yüklenmeden çalışmış olabilir
if(me.textContent)loadF()
// Tur 11: çevrimdışı kuyruktan giden kayıtta stok önerisi (x.sk). Gönderilince kayıt ekranındaysa hemen, değilse vbStok'ta bekler ve kyAc'ta (onay kutusu işaretsiz) gösterilir; 7 gün
function kyStQ(){let a=[];try{a=JSON.parse(localStorage.getItem('vbStok')||'[]')}catch(e){}return(Array.isArray(a)?a:[]).filter(x=>x&&x.sk&&x.u===me.textContent&&(x.z||0)>=Date.now()-kyQS)}
// vbStok tüm kullanıcıların öğelerini taşır: yazımda hepsi okunur, yalnız çağıranın süresi dolmuşları süzülür, başkasınınkine dokunulmaz
function kyStW(fn){try{let a=[];try{a=JSON.parse(localStorage.getItem('vbStok')||'[]')}catch(e){}a=fn(Array.isArray(a)?a:[]);a.length?localStorage.setItem('vbStok',JSON.stringify(a)):localStorage.removeItem('vbStok')}catch(e){}}
function kyStD(id){kyStW(a=>a.filter(x=>!x||x.id!==id||x.u!==me.textContent))}
function kyStE(x,f){const u=me.textContent,lim=Date.now()-kyQS;kyStW(a=>{a=a.filter(z=>z&&(z.u!==u||(z.z||0)>=lim));if(!a.some(z=>z.id===x.id&&z.u===x.u))a.push({id:x.id,u:x.u,z:Date.now(),h:String((x.s&&(x.s.ham_metin||x.s.ozet))||'').slice(0,60),sk:x.sk,so:f&&f.sorumlu||x.s&&x.s.sorumlu||''});return a})}
function kyStY(){const L=kyStQ();if(!L.length||vPano.hidden||vKayit.hidden||typeof skOner!=='function'||typeof SA==='undefined'||SA!==true)return 0;const Q=document.getElementById('yStkQ');if(!Q)return 0;L.forEach(x=>{if([...Q.children].some(c=>c.dataset.id===x.id))return;const d=document.createElement('div');d.className='ystk yskS';d.style.width='100%';d.dataset.id=x.id;skOner(d,x.sk,F[x.id]||{sorumlu:x.so});if(d.hidden){kyStD(x.id);return}Q.appendChild(d);Q.hidden=false;const b=document.createElement('b');b.className='stats';b.textContent=x.h+':';d.prepend(b);
// Yalnız stoktan düşüm başarılıysa ya da "Gerek yok" ile vbStok'tan silinir
const g=document.createElement('button');g.type='button';g.className='b';g.textContent='Gerek yok';g.onclick=()=>{kyStD(x.id);d.remove();Q.hidden=!Q.children.length};d.append(' ',g);const mo=new MutationObserver(()=>{const m=d.querySelector('.yskM');if(m&&/^Stoktan düşüldü/.test(m.textContent)){mo.disconnect();kyStD(x.id);g.remove()}});mo.observe(d,{subtree:true,childList:true,characterData:true})});return Q.children.length}
