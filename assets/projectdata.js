/* ConcreteCraft — shared project data (بيانات المشروع).
   One place to type the project / dates / sample code / technician / temp / humidity / machine once, plus a
   tick list of the tests that should pull them. A ticked test page fills its own shared fields from here on load.
   Storage: cc-project (values) + cc-project-tests (array of test ids). Screen only; reports are untouched. */
(function(){
function g(k,d){try{var v=CCk.g(k);return v==null?d:v}catch(e){return d}}
function s(k,v){try{CCk.s(k,v)}catch(e){}}
function data(){try{return JSON.parse(g('cc-project','{}'))||{}}catch(e){return {}}}
function saveData(o){s('cc-project',JSON.stringify(o))}
function links(){try{var a=JSON.parse(g('cc-project-tests','[]'));return Array.isArray(a)?a:[]}catch(e){return []}}
function saveLinks(a){s('cc-project-tests',JSON.stringify(a))}
function customs(){try{var a=JSON.parse(g('cc-project-custom','[]'));return Array.isArray(a)?a.filter(function(x){return x&&x.n}):[]}catch(e){return []}}
function saveCustoms(a){s('cc-project-custom',JSON.stringify(a))}

var TESTS=[['c117','C117','المواد الأنعم من #200'],['c127','C127','الكثافة النوعية — خشن'],['c128','C128','الكثافة النوعية — ناعم'],['c131','C131','مقاومة التآكل'],['c136','C136','التحليل المنخلي'],['c142','C142','كتل الطين والجزيئات الهشة'],['c29','C29','الكثافة الظاهرية'],['c39','C39','مقاومة الانضغاط'],['c40','C40','الشوائب العضوية'],['c88','C88','اختبار الأصالة'],['d2419','D2419','المكافئ الرملي'],['d4791','D4791','الجزيئات المفلطحة'],['tech','TECH','ورقة متابعة الفني'],['mix','MIX','تصميم الخلطة'],['bs','BS','تصميم الخلطة BS']];

/* ---------- the shared-data page ---------- */
var form=document.getElementById('pj-form');
if(form){
  var d=data();
  if(d.machine!=null||d.ref!=null){delete d.machine;delete d.ref;saveData(d);}
  [].forEach.call(form.querySelectorAll('input[data-k]'),function(inp){
    var k=inp.getAttribute('data-k');
    if(d[k]!=null)inp.value=d[k];
    inp.addEventListener('input',function(){var o=data();o[k]=inp.value;saveData(o);msg('اتحفظ '+new Date().toLocaleTimeString('en-GB'));});
    inp.addEventListener('change',function(){var o=data();o[k]=inp.value;saveData(o);});
  });
  var box=document.getElementById('pj-tests'),on=links();
  box.innerHTML=TESTS.map(function(t){return '<label class="pj-t"><input type="checkbox" value="'+t[0]+'"'+(on.indexOf(t[0])>=0?' checked':'')+'><b>'+t[1]+'</b><span>'+t[2]+'</span></label>'}).join('');
  [].forEach.call(box.querySelectorAll('input'),function(cb){cb.addEventListener('change',function(){
    var a=links(),i=a.indexOf(cb.value);
    if(cb.checked&&i<0)a.push(cb.value);else if(!cb.checked&&i>=0)a.splice(i,1);
    saveLinks(a);msg('اتحفظ الاختيار ('+a.length+' اختبار)');});});
  function setAll(v){var a=v?TESTS.map(function(t){return t[0]}):[];saveLinks(a);[].forEach.call(box.querySelectorAll('input'),function(cb){cb.checked=v});msg(v?'كل الاختبارات معلَّمة':'اتشالت العلامات');}
  document.getElementById('pj-all').onclick=function(){setAll(true)};
  document.getElementById('pj-none').onclick=function(){setAll(false)};
  document.getElementById('pj-save').onclick=function(){msg('اتحفظ ✓',true)};
  /* ---- custom fields ---- */
  var cbox=document.getElementById('pj-custom');
  function cmsg(t){var m=document.getElementById('pj-cmsg');if(m)m.textContent=t}
  function paintCustom(){
    var a=customs();
    cbox.innerHTML=a.length?a.map(function(x,i){
      return '<div style="display:flex;gap:8px;align-items:flex-end;margin-bottom:8px;flex-wrap:wrap">'+
        '<div class="pj-f" style="flex:1 1 200px"><label>اسم الحقل</label><input data-ci="'+i+'" data-cf="n" value="'+String(x.n).replace(/"/g,'&quot;')+'"></div>'+
        '<div class="pj-f" style="flex:1 1 200px"><label>القيمة</label><input data-ci="'+i+'" data-cf="v" value="'+String(x.v==null?'':x.v).replace(/"/g,'&quot;')+'"></div>'+
        '<label style="display:flex;align-items:center;gap:6px;font:700 11.5px Cairo,system-ui;color:hsl(var(--muted-foreground));padding-bottom:10px"><input type="checkbox" data-ci="'+i+'" data-cf="p"'+(x.p===false?'':' checked')+' style="width:17px;height:17px;accent-color:hsl(var(--primary))">يظهر في التقرير</label>'+
        '<button type="button" class="pj-btn gh" data-del="'+i+'" style="align-self:flex-end">حذف</button></div>';
    }).join(''):'<div class="pj-note" style="margin-bottom:8px">مفيش حقول إضافية بعد.</div>';
    [].forEach.call(cbox.querySelectorAll('input[data-ci]'),function(inp){
      inp.addEventListener('input',function(){var a=customs(),i=+inp.getAttribute('data-ci'),f=inp.getAttribute('data-cf');if(!a[i])return;a[i][f]=inp.value;saveCustoms(a);cmsg('اتحفظ')});
    });
    [].forEach.call(cbox.querySelectorAll('input[type=checkbox][data-ci]'),function(inp){
      inp.addEventListener('change',function(){var a=customs(),i=+inp.getAttribute('data-ci');if(!a[i])return;a[i].p=inp.checked;saveCustoms(a);cmsg('اتحفظ')});
    });
    [].forEach.call(cbox.querySelectorAll('button[data-del]'),function(b){
      b.onclick=function(){var a=customs();a.splice(+b.getAttribute('data-del'),1);saveCustoms(a);paintCustom();cmsg('اتشال')};
    });
  }
  paintCustom();
  document.getElementById('pj-add').onclick=function(){
    var n=document.getElementById('pj-cn'),v=document.getElementById('pj-cv'),nm=(n.value||'').trim();
    if(!nm){cmsg('اكتب اسم الحقل');return;}
    var fixed=['اسم المشروع','المالك','الاستشاري','المقاول','الموقع','المصدر','كود العينة','تاريخ الاستلام','تاريخ الاختبار','اسم الفني','درجة الحرارة','الرطوبة','طريقة أخذ العينة'];
    var a=customs();
    if(fixed.some(function(f){return f===nm})||a.some(function(x){return String(x.n).trim()===nm})){cmsg('الحقل ده موجود بالفعل');return;}
    a.push({n:nm,v:v.value||'',p:true});saveCustoms(a);n.value='';v.value='';paintCustom();cmsg('اتضاف ✓',true);
  };
  function msg(t,ok){var m=document.getElementById('pj-msg');if(!m)return;m.textContent=t;m.className='pj-note'+(ok?' pj-ok':'')}
  return;
}

/* ---------- every other page: fill this page's shared fields when it is ticked ---------- */
var PAGE=(location.pathname.split('/').pop()||'').replace('.html','');
var on2=links();
if(!PAGE||on2.indexOf(PAGE)<0)return;
var D=data();
var MAP=[
 ['project',['اسم المشروع','Project Name','Project']],
 ['client',['المالك','Client']],
 ['consultant',['الاستشاري','Consultant']],
 ['contractor',['المقاول','Contractor']],
 ['location',['الموقع','Location']],
 ['source',['المصدر','Source']],
 ['sample',['رقم العينة','Sample No']],
 ['recv',['تاريخ الاستلام','Sample Receipt','Receipt']],
 ['test',['تاريخ الاختبار','Test Date']],
 ['tech',['اسم الفني','Technician']],
 ['temp',['درجة الحرارة','Temp']],
 ['hum',['الرطوبة','Humidity']],
 ['method',['طريقة أخذ العينة','Sampling']],

];
function setVal(el,v){
  var proto=el.tagName==='SELECT'?window.HTMLSelectElement.prototype:window.HTMLInputElement.prototype;
  var setter=Object.getOwnPropertyDescriptor(proto,'value');
  try{setter.set.call(el,v)}catch(e){el.value=v}
  el.dispatchEvent(new Event('input',{bubbles:true}));
  el.dispatchEvent(new Event('change',{bubbles:true}));
  el.setAttribute('data-ccp-filled','1');
}
function fill(){
  var inputs=[].slice.call(document.querySelectorAll('main input:not([type=checkbox]):not([type=radio]):not([type=file]),main textarea'));
  var done=0;
  MAP.forEach(function(pair){
    var key=pair[0],v=D[key];if(v==null||String(v).trim()==='')return;
    var el=inputs.filter(function(el){
      if(el.closest('#cc-rep-dlg'))return false;
      var box=el.parentElement?el.parentElement.textContent:'';
      var ph=(el.getAttribute('placeholder')||'')+' '+(el.getAttribute('aria-label')||'')+' '+String(box||'').slice(0,90);
      return pair[1].some(function(t){return ph.indexOf(t)>=0});
    })[0];
    if(!el)return;
    if(el.type==='date'&&!/^\d{4}-\d{2}-\d{2}$/.test(v))return;
    setVal(el,v);done++;
  });
  return done;
}
function bootAll(){
  var first=!document.querySelector('.cc-shared-note');
  var n=fill();
  if(first){var main=document.querySelector('main');
   if(main){var bar=document.createElement('div');bar.className='cc-shared-note cc-noprint';
    bar.style.cssText='margin:0 0 8px;padding:7px 10px;border:1px solid hsl(var(--primary)/.35);border-radius:9px;background:hsl(var(--primary)/.08);font:700 11.5px Cairo,system-ui;color:hsl(var(--foreground));display:flex;gap:8px;align-items:center;flex-wrap:wrap';
    bar.innerHTML='<span>البيانات المشتركة مفعّلة لهذا الاختبار — بتتعبّى من «بيانات المشروع».</span><a href="project.html" style="color:hsl(var(--primary));text-decoration:underline">تعديل البيانات</a><button type="button" style="margin-inline-start:auto;background:hsl(var(--card));border:1px solid hsl(var(--border));border-radius:7px;padding:3px 9px;font:700 11.5px Cairo;color:inherit;cursor:pointer">تحديث الآن</button>';
    bar.querySelector('button').onclick=function(){fill();};
    var h=main.querySelector('h1,h2,.text-center');if(h&&h.parentNode)h.parentNode.insertBefore(bar,h);else main.insertBefore(bar,main.firstChild);
    var cs=customs();
    if(cs.length&&!document.querySelector('.cc-custom-note')){
      var cb=document.createElement('div');cb.className='cc-custom-note cc-noprint';
      cb.style.cssText='margin:0 0 8px;padding:7px 10px;border:1px dashed hsl(var(--border));border-radius:9px;font:700 11.5px Cairo,system-ui;color:hsl(var(--foreground));display:flex;gap:6px 14px;flex-wrap:wrap';
      cb.innerHTML='<span style="color:hsl(var(--muted-foreground))">حقول إضافية:</span>'+cs.map(function(x){return '<span>'+String(x.n)+': <b>'+String(x.v==null?'':x.v)+'</b></span>'}).join('');
      bar.parentNode.insertBefore(cb,bar.nextSibling);
    }
   }}
  return n;
}
window.CCPROJECT_FILL=bootAll;window.CCPROJECT_CUSTOM=function(){return customs()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(bootAll,300)});else setTimeout(bootAll,300);
[600,1400,2600,4200].forEach(function(t){setTimeout(bootAll,t)});
window.addEventListener('load',function(){setTimeout(bootAll,600)});
})();
