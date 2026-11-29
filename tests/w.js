// Tur 1: 375 px yatay taşma. Üst pencere aynı sayfayı width=375 iframe içinde açar (?f), iframe'in scrollWidth'ini ölçer; iframe kendi testini koşmaz.
if(window===top)(async()=>{const L=[],w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>L.push((c?'PASS ':'FAIL ')+m);
try{const f=document.createElement('iframe');f.style.cssText='width:375px;height:812px;border:0';f.src=location.href.split('?')[0]+'?f';document.body.appendChild(f);await new Promise(r=>f.onload=r);await w(700);
const W=f.contentWindow,D=f.contentDocument,de=D.documentElement;ok(W.innerWidth===375,'iframe genisligi '+W.innerWidth);
const tas=()=>{const o=[];D.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>376&&!e.closest('[hidden]')){let p=e.parentElement,k=0;while(p&&p!==D.body){const s=W.getComputedStyle(p);if(/auto|scroll|hidden/.test(s.overflowX)){k=1;break}p=p.parentElement}if(!k)o.push((e.id||e.tagName+'.'+e.className)+':'+Math.round(r.right))}});return o.slice(0,8).join(' ')};
for(const v of['pano','kayit','map','rapor','cihaz','stok']){W.show(v);await w(250);ok(de.scrollWidth<=375,'375px '+v+' scrollWidth='+de.scrollWidth+' '+tas())}
W.show('kayit');await w(200);W.me.textContent='yildirim.uzunkullaniciadi';W.yOnz.click();await w(300);ok(de.scrollWidth<=375,'uzun ad + onizleme scrollWidth='+de.scrollWidth+' '+tas());const s=D.getElementById('oL');ok(true,'oneri '+W.oS.hidden+' sw='+s.scrollWidth+' cw='+s.clientWidth+' n='+s.children.length)
}catch(e){L.push('FAIL istisna '+e.message)}
L.push('errors: '+JSON.stringify(window.__err));const p=document.createElement('pre');p.id='RES';p.textContent=L.join('\n');document.body.appendChild(p)})();
