window.__err=[];window.onerror=(m,s,l,c)=>{__err.push(m+' @'+l+':'+c)};window.addEventListener('unhandledrejection',e=>__err.push('rej '+e.reason));
var SUPABASE_URL='x',SUPABASE_ANON_KEY='x';
var DB={iller:[{il:'Ankara',sorumlu:'Tuna'}],isler:[
{id:'c1',il:'Ankara',baslik:'Eski kart',durum:'yapilacak',sira:1,created_at:'2026-11-01',updated_at:'2026-11-01'},
{id:'c2',il:'Ankara',baslik:'Kurumlu kart',durum:'devam',sira:2,kurum_id:'k1',kisi_id:'p1',created_at:'2026-11-01',updated_at:'2026-11-01'},
{id:'c3',il:'Bursa',baslik:'Silinmis kurumlu',durum:'yapilacak',sira:3,kurum_id:'kX',kisi_id:'pX',created_at:'2026-11-01',updated_at:'2026-11-01'},
{id:'c4',il:'İzmir',baslik:'=1+1 formul',durum:'yapilacak',sira:4,kurum_id:'k1',kisi_id:'p1',aciklama:'@cmd',created_at:'2026-11-01',updated_at:'2026-11-01'}],
kurumlar:[{id:'k1',il:'Ankara',ad:'İbni Sina Hastanesi',tur:'hastane'},{id:'k2',il:'İzmir',ad:'Ege Klinik',tur:'klinik'},{id:'k3',il:'Ankara',ad:'Bilkent KVC Hastanesi',tur:'hastane'},{id:'k4',il:'Ankara',ad:'Ankara Şehir Hastanesi',tur:'hastane'},{id:'k5',il:'İstanbul',ad:'Cerrahpaşa Tıp Fakültesi',tur:'hastane'},{id:'k6',il:'Ankara',ad:'Gazi Üniversitesi Hastanesi',tur:'hastane'}],
kisiler:[{id:'p1',kurum_id:'k1',ad:'Dr. Işık',unvan:'Kardiyoloji',rol:'hekim'},{id:'p2',kurum_id:'k3',ad:'Hija Yılmaz',rol:'hekim'},{id:'p3',kurum_id:'k4',ad:'Ahmet Kaya',rol:'hekim'},{id:'p4',kurum_id:'k5',ad:'Ahmet Demir',rol:'hekim'}],faaliyetler:[{id:'f1',tur:'demo',durum:'gerceklesti',kurum_id:'k1',kisi_id:'p1',ozet:'Eski demo',sonraki_adim:'Teklif gönder',takip_tarihi:'2020-01-01',sorumlu:'Tuna',created_at:'2020-01-01',gerceklesen_tarih:'2020-01-01T10:00:00Z'}]};
var MODE=window.MODE||'ok';var n=0;
function q(t){var st={t:t,op:'select'};var b={order:function(){return b},limit:function(){return b},select:function(){return b},eq:function(k,v){st.k=k;st.v=v;return b},single:function(){st.one=1;return b},
insert:function(r){st.op='ins';st.r=r;return b},update:function(r){st.op='upd';st.r=r;return b},upsert:function(r){st.op='ups';return b},delete:function(){st.op='del';return b},
then:function(res,rej){var out;if(MODE==='old'&&(t==='kurumlar'||t==='kisiler'||t==='faaliyetler'))out={error:{message:"Could not find the table 'public.kurumlar' in the schema cache"}};
else if(st.op==='select')out={data:JSON.parse(JSON.stringify(DB[t]||[]))};
else if(st.op==='ins'&&t==='kurumlar'&&DB.kurumlar.some(function(k){return k.il===st.r.il&&k.ad.trim().toLowerCase()===st.r.ad.trim().toLowerCase()}))out={error:{code:'23505',message:'duplicate key value violates unique constraint'}};
else if(st.op==='ins'){var r=Object.assign({id:'n'+(++n),created_at:'2026-11-28',updated_at:'2026-11-28'},st.r);DB[t].push(r);window.__last={t:t,r:st.r};out={data:r}}
else if(st.op==='upd'){var x=DB[t].find(function(z){return z[st.k]===st.v});Object.assign(x,st.r);window.__last={t:t,r:st.r};out={data:x}}else if(st.op==='del'){DB[t]=DB[t].filter(function(z){return z[st.k]!==st.v});window.__del={t:t,v:st.v};out={data:null}}else out={data:null};
return Promise.resolve(out).then(res,rej)}};return b}
var supabase={createClient:function(){var ch={on:function(){return ch},subscribe:function(){return ch}};return{from:q,channel:function(){return ch},rpc:q,
auth:{getSession:function(){return Promise.resolve({data:{session:{user:{email:'tuna@bayi.local'}}}})},onAuthStateChange:function(){},signOut:function(){}}}}};
