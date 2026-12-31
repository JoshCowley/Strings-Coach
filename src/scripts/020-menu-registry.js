
/* ---------- Menu registry (window.SCMenu). Source: strings-coach-ui/registry.js. How to use: strings-coach-ui/README.md ---------- */
(()=>{if(window.SCMenu)return;
const MENUS=['File','Edit','View','Learn','Practice','Workshop','Jam','Tools','Teacher','Help'];
const items=[],insts={},subs=[];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const role=()=>document.documentElement.dataset.role||'student';
function clean(o){if(!o||typeof o!=='object')throw new Error('SCMenu.add needs an object');
 const id=String(o.id||'').trim(),label=String(o.label||'').trim();if(!id||!label)throw new Error('SCMenu.add needs id and label');
 const menu=MENUS.includes(o.menu)?o.menu:'Tools';
 const sub=Array.isArray(o.sub)?o.sub.filter(s=>s&&s.label).map((s,i)=>({id:String(s.id||id+'-'+i),label:String(s.label),run:typeof s.run==='function'?s.run:null,check:typeof s.check==='function'?s.check:null})):null;
 return {id,label,menu,run:typeof o.run==='function'?o.run:null,sub:sub&&sub.length?sub:null,group:o.group?String(o.group):'',order:+o.order||0,
  shortcut:o.shortcut?String(o.shortcut):'',check:typeof o.check==='function'?o.check:null,role:o.role==='teacher'||o.role==='student'?o.role:'',
  keywords:o.keywords?String(o.keywords):'',seq:items.length}}
let tm=0;const changed=()=>{clearTimeout(tm);tm=setTimeout(()=>{subs.forEach(f=>{try{f()}catch(e){console.error(e)}});if(SCMenu.legacy)legacy()},0)};
const SCMenu={menus:MENUS.slice(),legacy:true,
 add(o){const it=clean(o);const k=items.findIndex(x=>x.id===it.id);if(k>=0){it.seq=items[k].seq;items[k]=it}else items.push(it);changed();return it.id},
 remove(id){const k=items.findIndex(x=>x.id===id);if(k>=0){items.splice(k,1);changed()}},
 list(menu){return items.filter(x=>(!menu||x.menu===menu)&&(!x.role||x.role===role())).sort((a,b)=>a.order-b.order||a.seq-b.seq)},
 get(id){return items.find(x=>x.id===id)||null},
 run(id){for(const x of items){if(x.id===id&&x.run){x.run();return true}if(x.sub)for(const s of x.sub)if(s.id===id&&s.run){s.run();return true}}return false},
 addInstrument(o){if(!o||!o.id)return;insts[o.id]={id:String(o.id),name:String(o.name||o.id),family:String(o.family||'Other')};changed()},
 instrument(id){return insts[id]||null},
 onChange(f){if(typeof f==='function')subs.push(f)},
 refresh:changed};
/* Today's ☰ list: one group per menu that has registered items, named after the menu */
function legacy(){const L=document.getElementById('fnlist');if(!L)return;
 for(const m of MENUS){const its=SCMenu.list(m);let d=L.querySelector(`details.fcat[data-scm="${m}"]`);
  if(!its.length){if(d)d.remove();continue}
  if(!d){d=document.createElement('details');d.className='fcat';d.dataset.scm=m;let o=true;try{const v=localStorage.getItem('sc-cat-scm-'+m);if(v!=null)o=JSON.parse(v)}catch(_){}d.open=o;
   d.addEventListener('toggle',()=>{try{localStorage.setItem('sc-cat-scm-'+m,JSON.stringify(d.open))}catch(_){}});
   d.addEventListener('click',e=>{const b=e.target.closest('button[data-scm-id]');if(b){SCMenu.run(b.dataset.scmId)}});L.appendChild(d)}
  d.innerHTML=`<summary>${esc(m)}</summary><div class="fn"><div class="fbody tgrow" style="padding-left:0;display:flex;flex-wrap:wrap;gap:6px 8px">${its.map(x=>x.sub?x.sub.map(s=>`<button type="button" data-scm-id="${esc(s.id)}" style="width:auto">${esc(x.label)}: ${esc(s.label)}</button>`).join(''):`<button type="button" data-scm-id="${esc(x.id)}" style="width:auto">${esc(x.label)}</button>`).join('')}</div></div>`}}
window.SCMenu=SCMenu;
const q=Array.isArray(window.SCMenuQueue)?window.SCMenuQueue:[];
window.SCMenuQueue={push(...calls){for(const c of calls){try{if(Array.isArray(c)&&typeof SCMenu[c[0]]==='function')SCMenu[c[0]](c[1])}catch(e){console.error(e)}}return 0}};
window.SCMenuQueue.push(...q);
})();
