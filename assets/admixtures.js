'use strict';
(async()=>{
const main=document.getElementById('admixtures'), grid=main.querySelector('.admx-grid'), input=main.querySelector('input[type=search]');
const filters=[...main.querySelectorAll('.admx-tabs button')];
const formatDose=s=>s.replace(/[0-9.]+\s*–\s*[0-9.]+|[0-9][0-9.%]*/g,n=>'\u2066'+n+'\u2069');
const titles={mix:'إضافات تصميم الخلطة',special:'استخدامات متخصصة'};
const order=['hyperplast-pc318','hyperplast-pc155','flocrete-rpc7','flocrete-wp-crystal','donfiber-pp-m','cempatch-se'];
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const fact=(label,value,cls)=>{const e=node('div','',cls);const dd=node('dd');if(value instanceof Node)dd.append(value);else dd.textContent=value;e.append(node('dt',label),dd);return e};
const pdfIcon=()=>{const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');s.setAttribute('aria-hidden','true');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.7');p.setAttribute('d','M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10zm0 0v7h7M8 14h8m-8 3h6');s.append(p);return s};
function card(p){const a=node('article','','admx-card'), head=node('div','','admx-card-head'), title=node('h3');a.dataset.group=p.group;const b=node('bdi',p.name);b.dir='ltr';title.append(b);head.append(node('span',p.category,'admx-tag'),title,node('p',p.productType.replace('وملدن مية','ومخفض للمياه').replace('بجمنت','صبغة').replace('قلوي-فري','خالٍ من القلويات').replace(' (مش إضافة خلطة)','')));const list=node('dl');list.append(fact(p.id==='cempatch-se'?'مياه الخلط':'الجرعة المذكورة في النشرة',formatDose(p.dosage.display),'admx-dose'));if(p.reportedReferences){const refs=node('span');p.reportedReferences.split(' · ').forEach((t,n)=>{if(n)refs.append(' · ');const [reference,suffix]=t.split(' حسب الجرعة');const b=node('bdi',reference.startsWith('اختبارات')?reference:reference.replaceAll(' و ',' & '));b.dir=reference.startsWith('اختبارات')?'auto':'ltr';refs.append(b);if(suffix!==undefined)refs.append(' حسب الجرعة');});list.append(fact('المواصفة أو الاختبار المذكور',refs));}list.append(fact('الاستخدام',p.useDisplay,'admx-use'));
 a.append(head,list);let t;if(p.tdsPath===`assets/tds/${p.id}.pdf`&&/^[a-z0-9-]+$/.test(p.id)){t=node('a','','admx-tds');t.href=p.tdsPath;t.target='_blank';t.rel='noopener';}else if(document.documentElement.dataset.preview==='true'){t=node('button','','admx-tds');t.type='button';t.disabled=true;}if(t){t.append(pdfIcon(),node('span','النشرة الفنية (PDF)'));a.append(t);}return a;
}
try{
 const res=await fetch('assets/admixtures-data.json');if(!res.ok)throw new Error('Catalog unavailable');const data=await res.json();
 if(data.schemaVersion!==1||!Array.isArray(data.products))throw new Error('Unexpected catalog');
 const priority=p=>order.includes(p.id)?order.indexOf(p.id):999;
 const all=data.products.slice().sort((a,b)=>priority(a)-priority(b));
 const defs=all.map(p=>[p,card(p)]);grid.append(...defs.map(d=>d[1]));
 let group='mix';
 filters.forEach(btn=>{btn.querySelector('span').textContent=all.filter(p=>p.group===btn.dataset.filter).length;btn.addEventListener('click',()=>{group=btn.dataset.filter;paint();});});
 const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').replace(/[أإآ]/g,'ا').toLowerCase().trim();
 function paint(){const term=normalize(input.value);let shown=0;defs.forEach(([p,c])=>{c.hidden=p.group!==group||!normalize([p.name,p.productType,p.category,p.reportedReferences].join(' ')).includes(term);if(!c.hidden)shown++;});filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===group)));main.querySelector('#admx-group-title').textContent=titles[group];main.querySelector('#admx-counter').textContent=`${shown} من ${all.length} منتج`;main.querySelector('#admx-none').hidden=shown>0;}
 input.addEventListener('input',paint);paint();
}catch(e){main.querySelector('#admx-error').hidden=false;}
})();
