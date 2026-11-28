// QA regresyon (B-102, mock fikstürü c1-c4 ile güncellendi): pano, filtreler, atanan, Excel, eski kart, XSS. MODE=ok ile çalışır.
(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m),n=()=>cols.querySelectorAll('.card').length;
let blob=null;URL.createObjectURL=b=>{blob=b;return'blob:x'};HTMLAnchorElement.prototype.click=function(){};
try{await w(300);show('board');ok(n()===4,'pano 4 kart');
fIl.value='Ankara';board();ok(n()===2,'il filtresi Ankara');fIl.value='İzmir';board();ok(n()===1,'il filtresi İzmir 1');fIl.value='';
fSor.value='Tuna';board();ok(n()===2,'sorumlu filtresi (ilin sorumlusu Tuna)');fSor.value='Hakan';board();ok(n()===0,'sorumlu Hakan 0');
K.c1.atanan='Hakan';board();ok(n()===1&&atOf(K.c1)==='Hakan','atanan ilin sorumlusunu ezer');delete K.c1.atanan;fSor.value='';
fZ.value='gec';board();ok(n()===0,'gecikmis filtresi (tarihsiz)');fZ.value='yok';board();ok(n()===4,'tarihsiz filtresi');fZ.value='';
fQ.value='dr. ışık';board();ok(n()===2,'aramada kisi adi');fQ.value='isik';board();ok(n()===2,'aramada aksansiz isik (norm yok, bilgi)');fQ.value='';board();
xls.onclick();const t=await blob.text(),ln=t.replace(/^﻿/,'').split('\r\n');const u=new Uint8Array(await blob.arrayBuffer());ok(u[0]===0xEF&&u[1]===0xBB&&u[2]===0xBF,'CSV BOM (bayt)');
ok(ln[0].split(';').length===10&&/"Kurum";"Kişi"$/.test(ln[0]),'CSV 10 kolon: '+ln[0]);ok(ln.length===5,'CSV 4 satir');
ok(ln.some(l=>/"İbni Sina Hastanesi";"Dr\. Işık"$/.test(l)),'CSV kurum/kisi dolu');ok(ln.some(l=>/^"Eski kart".*;"";""$/.test(l)),'CSV eski kart bos kurum');
KU.kx={id:'kx',il:'Ankara',ad:'<img src=x onerror="window.__x=1">',tur:'diger'};K.c1.kurum_id='kx';board();sel('Ankara');await w(100);
ok(!window.__x&&!cols.querySelector('img')&&!document.getElementById('kurs').querySelector('img'),'XSS kurum adi kacirildi');delete K.c1.kurum_id;delete KU.kx;board();
fIl.value='';show('board');openCard('c1');kB.value='Eski kart';kf.onsubmit(new Event('submit'));await w(50);
ok(!('kurum_id' in __last.r)&&!('kisi_id' in __last.r),'eski kart kaydinda kurum/kisi gonderilmiyor (kDirty bag koruma)');ok(K.c1&&K.c1.durum==='yapilacak','eski kart durum korundu');
}catch(e){L.push('EXC '+e.message)}
L.push('ERR: '+JSON.stringify(__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
