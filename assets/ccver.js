/* ConcreteCraft report verification (QR). Same system as the lab platform (soil-lab-platform):
   - every printed report carries a QR in its signature strip; the QR opens verify.html?t=<token>
   - verify.html shows the ORIGINAL full report, read-only, with a banner: original / modified / replaced
   - publishing needs the lab login (Firebase Auth, Email/Password or Google); scanning needs no login
   - config (apiKey, projectId, baseUrl) comes from fbconfig.js and can be edited from the settings panel (⚙)
   Only the refresh token is stored, never the password. Nothing secret lives here: the web apiKey is public by design. */
(function(){
var FB=window.CC_FB||{};
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function dirBase(){var u=location.href.split('#')[0].split('?')[0];return u.replace(/\/[^\/]*$/,'')}
function cfg(){var c={apiKey:FB.apiKey||'',projectId:FB.projectId||'',baseUrl:FB.baseUrl||'',fsBase:'',authBase:'',tokenBase:''};
 var s=store('cc_fb_cfg');if(s&&s.apiKey&&s.projectId){c.apiKey=s.apiKey;c.projectId=s.projectId;c.baseUrl=s.baseUrl||c.baseUrl;c.fsBase=s.fsBase||'';c.authBase=s.authBase||'';c.tokenBase=s.tokenBase||''}
 c.baseUrl=(c.baseUrl||dirBase()).replace(/\/+$/,'');c.configured=!!(c.apiKey&&c.projectId);
 c.fs=c.fsBase||'https://firestore.googleapis.com';c.auth=c.authBase||'https://identitytoolkit.googleapis.com';c.tok=c.tokenBase||'https://securetoken.googleapis.com';return c}
function sha256(str){var enc=unescape(encodeURIComponent(str)),l=enc.length,i,j,w=[],hh=[],k=[];var rr=function(v,a){return(v>>>a)|(v<<(32-a))};var p=0,isP={},c=2;for(;p<64;c++){if(!isP[c]){for(i=0;i<313;i+=c)isP[i]=c;hh[p]=(Math.pow(c,.5)*4294967296)|0;k[p++]=(Math.pow(c,1/3)*4294967296)|0}}hh=hh.slice(0,8);enc+='\x80';while(enc.length%64-56)enc+='\x00';for(i=0;i<enc.length;i++){j=enc.charCodeAt(i);w[i>>2]|=j<<((3-i)%4)*8}w[w.length]=((l*8)/4294967296)|0;w[w.length]=(l*8)|0;for(j=0;j<w.length;){var ww=w.slice(j,j+=16),old=hh.slice(0);for(i=0;i<64;i++){var w15=ww[i-15],w2=ww[i-2],a=hh[0],e=hh[4];var t1=hh[7]+(rr(e,6)^rr(e,11)^rr(e,25))+((e&hh[5])^(~e&hh[6]))+k[i]+(ww[i]=(i<16)?ww[i]:(ww[i-16]+(rr(w15,7)^rr(w15,18)^(w15>>>3))+ww[i-7]+(rr(w2,17)^rr(w2,19)^(w2>>>10)))|0);var t2=(rr(a,2)^rr(a,13)^rr(a,22))+((a&hh[1])^(a&hh[2])^(hh[1]&hh[2]));hh=[(t1+t2)|0].concat(hh);hh[4]=(hh[4]+t1)|0;hh.length=8}for(i=0;i<8;i++)hh[i]=(hh[i]+old[i])|0}var out='';for(i=0;i<8;i++)for(j=3;j+1;j--){var b=(hh[i]>>(j*8))&255;out+=(b<16?'0':'')+b.toString(16)}return out}
function opts(){var o=store('cc_ver_opts')||{};return{qr:o.qr!==false}}
function setOpt(k,v){var o=store('cc_ver_opts')||{};o[k]=v;store('cc_ver_opts',o)}
function token(){var a=new Uint8Array(32),s='',A='abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';(window.crypto||window.msCrypto).getRandomValues(a);for(var i=0;i<32;i++)s+=A[a[i]%A.length];return s}
function recFor(fp){var db=store('cc_ver_reg')||{n:0,by:{}};if(!db.by[fp]){db.n++;db.by[fp]={id:'CC-'+new Date().getFullYear()+'-'+('000000'+db.n).slice(-6),tok:token(),at:new Date().toISOString(),pub:false};store('cc_ver_reg',db)}return db.by[fp]}
function markPub(fp){var db=store('cc_ver_reg');if(db&&db.by[fp]){db.by[fp].pub=true;store('cc_ver_reg',db)}}
function lastRec(){var db=store('cc_ver_reg');if(!db||!db.n)return null;var last=null;Object.keys(db.by).forEach(function(k){if(!last||db.by[k].at>last.at)last=db.by[k]});return last}
function verifyUrl(tok){return cfg().baseUrl+'/verify.html?t='+tok}
function qrData(url,cell){var q=qrcode(0,'M');q.addData(url);q.make();return q.createDataURL(cell||4,(cell||4)*2)}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var BOX='<div class="qr"><span>QR</span></div>';
/* put a real QR into the signature strip of every page of a report document (string in, string out) */
function wrap(html){
 try{html=String(html);if(!opts().qr||html.indexOf(BOX)<0)return{html:html,rec:null};
  var fp=sha256(html),r=recFor(fp),img=qrData(verifyUrl(r.tok),4);
  var box='<div class="qr" style="flex-direction:column;gap:1px"><img src="'+img+'" alt="QR" style="width:15mm;height:15mm;image-rendering:pixelated"><span style="width:auto;height:auto;border:0;font-size:4.2pt;color:#333;white-space:nowrap">'+r.id+' | FP '+fp.slice(0,8).toUpperCase()+'</span></div>';
  var out=html.split(BOX).join(box);return{html:out,rec:r,fp:fp}
 }catch(e){return{html:html,rec:null}}}

/* English BS/BRE report: not built from the shared template, so it gets its own QR block and a standalone document to publish */
var BSCSS='body{margin:0;background:#fff}#bs-rep{display:block;background:#fff;color:#000;direction:ltr;font:12px Arial,sans-serif;padding:16mm;max-width:210mm;margin:0 auto;box-sizing:border-box}.bsr-t{width:100%;border-collapse:collapse;margin:6px 0}.bsr-t th,.bsr-t td{border:1px solid #444;padding:3px 6px;text-align:left;color:#000}.bsr-t th{background:#eee}#bs-rep h1{font-size:18px}#bs-rep h2{font-size:14px;margin-top:12px}#bs-rep h3{font-size:12px}.bsr-s{font-size:10px;color:#333;margin:4px 0}.bsr-w{color:#a00;margin:4px 0}';
function wrapBS(inner){
 try{inner=String(inner);if(!opts().qr)return{inner:inner,rec:null};
  var fp=sha256(inner),r=recFor(fp),img=qrData(verifyUrl(r.tok),4);
  var qb='<div class="bsr-qr" style="display:flex;justify-content:flex-end;align-items:center;gap:8px;margin-top:12px;font-size:9px;color:#333"><div style="text-align:right">Scan to verify this report<br>'+r.id+' | FP '+fp.slice(0,8).toUpperCase()+'</div><img src="'+img+'" alt="QR" style="width:20mm;height:20mm;image-rendering:pixelated"></div>';
  var full=inner+qb;
  var doc='<!doctype html><html lang="en"><head><meta charset="utf-8"><title>BS mix design report</title><style>'+BSCSS+'</style></head><body><div id="bs-rep">'+full+'</div></body></html>';
  return{inner:full,html:doc,rec:r,fp:fp}
 }catch(e){return{inner:inner,rec:null}}}
/* ---- lab sign-in: Email/Password (REST) or Google (Firebase SDK loaded on demand) ---- */
var _tok=null;
function authSave(a){store('cc_fb_auth',{rt:a.refreshToken||a.refresh_token,e:a.email||(store('cc_fb_auth')||{}).e||''});_tok=null}
function getToken(){var C=cfg();if(_tok&&_tok.exp>Date.now()+60000)return Promise.resolve(_tok.t);
 var au=store('cc_fb_auth');if(!au||!au.rt)return Promise.reject(new Error('not signed in'));
 return fetch(C.tok+'/v1/token?key='+C.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(au.rt)}).then(function(r){return r.json()}).then(function(j){if(!j.id_token)throw new Error('session expired');_tok={t:j.id_token,exp:Date.now()+(+j.expires_in||3600)*1000};if(j.refresh_token)authSave({refreshToken:j.refresh_token,email:au.e});_tok={t:j.id_token,exp:Date.now()+(+j.expires_in||3600)*1000};return j.id_token})}
function signInEmail(e,p){var C=cfg();return fetch(C.auth+'/v1/accounts:signInWithPassword?key='+C.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:e,password:p,returnSecureToken:true})}).then(function(r){return r.json()}).then(function(a){if(!a.idToken)throw new Error((a.error&&a.error.message)||'auth failed');authSave({refreshToken:a.refreshToken,email:a.email||e});return a.email||e})}
function loadJs(u){return new Promise(function(ok,no){var x=document.createElement('script');x.src=u;x.onload=ok;x.onerror=function(){no(new Error('SDK load failed (internet?)'))};document.head.appendChild(x)})}
function signInGoogle(){var C=cfg(),base='https://www.gstatic.com/firebasejs/10.12.2/';
 return(window.firebase&&firebase.auth?Promise.resolve():loadJs(base+'firebase-app-compat.js').then(function(){return loadJs(base+'firebase-auth-compat.js')})).then(function(){if(!firebase.apps.length)firebase.initializeApp({apiKey:C.apiKey,authDomain:C.projectId+'.firebaseapp.com',projectId:C.projectId});return firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider())}).then(function(r){authSave({refreshToken:r.user.refreshToken,email:r.user.email});return r.user.email})}
function signedIn(){var a=store('cc_fb_auth');return !!(a&&a.rt)}
/* publish: create-only document reports/<token>. 409 = already there (rules forbid overwrite) = published. */
function publish(res){
 var C=cfg(),r=res.rec;if(!r)return Promise.reject(new Error('no QR in this report'));if(r.pub)return Promise.resolve('already');
 if(!C.configured)return Promise.reject(new Error('Firebase not configured'));
 if(res.html.length>900000)return Promise.reject(new Error('report too large to publish (1 MB limit)'));
 return getToken().then(function(idt){return fetch(C.fs+'/v1/projects/'+C.projectId+'/databases/(default)/documents/reports?documentId='+r.tok,{method:'POST',headers:{Authorization:'Bearer '+idt,'Content-Type':'application/json'},
  body:JSON.stringify({fields:{hfp:{stringValue:sha256(res.html)},id:{stringValue:r.id},fp:{stringValue:res.fp},at:{stringValue:r.at},html:{stringValue:res.html},status:{stringValue:'active'}}})})})
 .then(function(x){if(x.status===409){markPub(res.fp);r.pub=true;return 'exists'}if(!x.ok)throw new Error('publish failed '+x.status);markPub(res.fp);r.pub=true;return 'published'})}
function statusText(res){
 if(!res||!res.rec)return '';
 if(res.rec.pub)return 'QR: منشور ✓ ('+res.rec.id+')';
 if(!cfg().configured)return 'QR: Firebase غير مضبوط (⚙ الإعدادات)';
 if(!signedIn())return 'QR: لم يُنشر بعد. سجّل دخول المعمل من ⚙ الإعدادات ثم اطبع تاني، علشان الرابط يفتح.';
 return 'QR: هيتنشر عند الطباعة ('+res.rec.id+')'}
function qrPng(last,cb){var u=qrData(verifyUrl(last.tok),10),im=new Image();im.onload=function(){var c=document.createElement('canvas');c.width=460;c.height=560;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,460,560);x.fillStyle='#111';x.textAlign='center';x.font='bold 24px Arial';x.fillText('Report No.',230,44);x.font='bold 22px Arial';x.fillStyle='#1d4ed8';x.fillText(last.id,230,76);x.imageSmoothingEnabled=false;x.drawImage(im,60,100,340,340);x.fillStyle='#222';x.font='17px Arial';x.fillText('Scan to verify this report',230,480);c.toBlob(function(b){cb(b)},'image/png')};im.src=u}
/* ---- settings panel ---- */
function panel(){
 var old=document.getElementById('cc-verpanel');if(old){old.remove();return}
 var C=cfg(),o=opts(),au=store('cc_fb_auth')||{},L=lastRec(),d=document.createElement('div');d.id='cc-verpanel';d.setAttribute('data-cc-skip','1');
 d.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:2147483000;display:flex;align-items:center;justify-content:center;font-family:Cairo,Segoe UI,Arial,sans-serif;direction:rtl;padding:10px;box-sizing:border-box';
 var B='display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:7px 14px;border:1px solid #2563eb;border-radius:8px;background:#2563eb;color:#fff;font:700 14px Cairo,Arial,sans-serif;cursor:pointer',S='background:#eff3fb;color:#1e3a8a;border-color:#9db4e6',I='width:100%;min-height:38px;padding:7px 10px;border:1px solid #8aa0c4;border-radius:8px;background:#fff;color:#111;font:15px Arial;box-sizing:border-box;direction:ltr;text-align:left',SEC='border:1px solid #d9e1f0;border-radius:10px;padding:12px 14px;margin:12px 0;background:#fafcff';
 d.innerHTML='<div style="background:#fff;color:#111;padding:18px 20px;border-radius:12px;width:min(640px,100%);max-height:94vh;overflow:auto;font-size:15px;line-height:1.5;text-align:right">'
  +'<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px"><b style="font-size:19px;color:#1e3a8a">إعدادات المنصة: QR والنشر</b><button type="button" id="cvx" style="'+B+';'+S+'">إغلاق</button></div>'
  +'<div style="'+SEC+'"><b>1. QR التحقق</b><label style="display:flex;gap:10px;align-items:center;margin:8px 0;cursor:pointer"><input type="checkbox" id="cvq" '+(o.qr?'checked':'')+' style="width:18px;height:18px"><span>إظهار QR التحقق في التقارير</span></label><small style="color:#555">الـQR بيفتح التقرير الأصلي كامل للقراءة فقط، بعلامة مطابق / معدل / مستبدل، من غير تسجيل دخول للعميل.</small></div>'
  +'<div style="'+SEC+'"><b>2. تسجيل دخول المعمل (للنشر فقط)</b><div id="cvst" style="margin:8px 0;padding:8px 10px;background:#eef1f6;border-radius:8px">'+(au.rt?'مسجّل: <bdi dir="ltr">'+esc(au.e||'')+'</bdi> <button type="button" id="cvout" style="'+B+';'+S+';min-height:30px;padding:3px 10px;margin-right:8px">خروج</button>':'غير مسجّل')+'</div>'
  +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><input type="text" id="cve" placeholder="Email" autocomplete="username" style="'+I+'"><input type="password" id="cvp" placeholder="Password" autocomplete="current-password" style="'+I+'"></div>'
  +'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px"><button type="button" id="cveb" style="'+B+'">دخول</button><button type="button" id="cvgb" style="'+B+';'+S+'">تسجيل الدخول بحساب Google</button></div><small style="color:#555;display:block;margin-top:6px">بيتخزن مفتاح الجلسة بس، مش الباسورد. تسجيل Google بيحمّل مكتبة Firebase من الإنترنت وقت الضغط بس.</small></div>'
  +'<div style="'+SEC+'"><b>3. QR آخر تقرير</b><div id="cvinfo" style="margin:8px 0;padding:8px 10px;background:#eef1f6;border-radius:8px"></div><div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" id="cvdl" style="'+B+'">تنزيل QR كصورة</button><button type="button" id="cvcp" style="'+B+';'+S+'">نسخ رابط التحقق</button></div></div>'
  +'<div style="'+SEC+'"><b>4. إعدادات Firebase</b><div style="margin:6px 0;color:#444;font-size:13px">المشروع: <bdi dir="ltr">'+esc(C.projectId||'—')+'</bdi><br>رابط الموقع للـQR: <bdi dir="ltr">'+esc(C.baseUrl)+'</bdi></div><button type="button" id="cvcfg" style="'+B+';'+S+'">تعديل إعدادات Firebase</button><small style="color:#555;display:block;margin-top:6px">apiKey و projectId و baseUrl. مفيش أي مفتاح سري. ملفا verify.html و fbconfig.js لازم يتحطوا في نفس مجلد الموقع.</small></div>'
  +'</div>';
 document.body.appendChild(d);var $=function(i){return d.querySelector('#'+i)};
 $('cvx').onclick=function(){d.remove()};
 $('cvq').onchange=function(){setOpt('qr',this.checked)};
 var again=function(){d.remove();panel()},fail=function(e){alert('فشل الدخول: '+(e&&e.message||e))};
 $('cveb').onclick=function(){if(!cfg().configured)return alert('اضبط إعدادات Firebase أولاً');signInEmail($('cve').value.trim(),$('cvp').value).then(again,fail)};
 $('cvgb').onclick=function(){if(!cfg().configured)return alert('اضبط إعدادات Firebase أولاً');signInGoogle().then(again,fail)};
 var ob=$('cvout');if(ob)ob.onclick=function(){localStorage.removeItem('cc_fb_auth');_tok=null;again()};
 $('cvinfo').innerHTML=L?('آخر تقرير: <bdi dir="ltr">'+L.id+'</bdi>'+(L.pub?' (منشور، الرابط شغال)':' (لم يُنشر بعد: سجّل دخول المعمل ثم اطبع التقرير تاني)')):'افتح تقرير أولاً (معاينة/طباعة) علشان يتكوّن له رمز.';
 $('cvdl').onclick=function(){var l=lastRec();if(!l)return alert('افتح تقرير أولاً');qrPng(l,function(b){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=l.id+'-qr.png';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(a.href)},500)})};
 $('cvcp').onclick=function(){var l=lastRec();if(!l)return alert('افتح تقرير أولاً');var u=verifyUrl(l.tok),ok=function(){alert('تم نسخ الرابط')};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,function(){prompt('انسخ الرابط:',u)});else prompt('انسخ الرابط:',u)};
 $('cvcfg').onclick=function(){var v=prompt('إعدادات Firebase الويب بصيغة JSON (apiKey, projectId, baseUrl). مفيش أي مفتاح سري.',JSON.stringify({apiKey:C.apiKey,projectId:C.projectId,baseUrl:C.baseUrl}));if(!v)return;try{var j=JSON.parse(v);if(!j.apiKey||!j.projectId)throw 0;store('cc_fb_cfg',j);location.reload()}catch(e){alert('صيغة غير صحيحة')}};
}
/* settings button in the header (next to the print-settings button) */
function addBtn(){var n=0,iv=setInterval(function(){n++;var pb=document.querySelector('header button[title="Print Settings"]');
 if(pb&&!document.getElementById('cc-verbtn')){var b=document.createElement('button');b.type='button';b.id='cc-verbtn';b.className=pb.className;b.title='QR / Settings';b.setAttribute('data-cc-skip','1');b.innerHTML='<span style="font-size:16px;line-height:1">⚙</span>';b.addEventListener('click',panel);pb.parentNode.insertBefore(b,pb);clearInterval(iv)}
 if(n>40)clearInterval(iv)},250)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addBtn);else addBtn();
function exportQr(res,cb){if(!res||!res.rec){alert('مفيش كيو ار للتقرير ده');return}var r=res.rec;
 var go=function(){qrPng(r,function(b){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=r.id+'-qr.png';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(a.href)},500);if(cb)cb()})};
 if(r.pub)return go();
 if(!signedIn()){alert('الكيو ار ده لسه مش منشور، فلو اتبعت للعميل مش هيفتح حاجة. سجّل دخول المعمل من زر ⚙ الأول، وبعدين حمّل الكيو ار.');return}
 publish(res).then(go,function(e){alert('فشل النشر: '+(e&&e.message||e)+'. الكيو ار مش اتحمّل.')})}
window.CCVer={exportQr:exportQr,wrap:wrap,wrapBS:wrapBS,publish:publish,statusText:statusText,panel:panel,sha256:sha256,cfg:cfg,signedIn:signedIn,lastRec:lastRec,signInEmail:signInEmail,verifyUrl:verifyUrl,qrData:qrData,opts:opts};
})();
