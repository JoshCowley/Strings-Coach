/* ===================== Menu: every function in one list; a tick pins it to the ribbon ===================== */
const FN=[],CATS=['Music','Playback','View','Listen & assess','Recordings','Practice','Teacher','Settings'];
const FN_DEF=['transport','tempo','metro','listen','mode'];
/* kinds: ctl = a control that moves between the menu and the ribbon; act = a button (one in each place); pane = settings that stay in the menu (the ribbon gets a shortcut) */
function fnAdd(o){FN.push(o)}
function fnBuild(){
 const side=$('side'),ab=side.querySelector('.appbar'),pop=side.querySelector('details.menu .pop'),lvl=$('plevel').closest('label'),viewB=$('view');
 const wrap=(nodes,cls)=>{const s=document.createElement('span');s.className='fx '+(cls||'');nodes.filter(Boolean).forEach(n=>s.appendChild(n));return s};
 /* split the old Settings box into its sections */
 const sec={};let curS=null;[...pop.children].forEach(c=>{if(c.matches('h4.sh')){curS=c.textContent.trim();sec[curS]=document.createElement('div');sec[curS].className='fpane';return}if(curS)sec[curS].appendChild(c)});
 const mic=$('mic'),grpMic=mic.parentNode,meter=grpMic.querySelector('.meter');
 const modeL=grpMic.querySelector('label[for=pmode]');
 const rb=document.querySelector('.rbar');
 const g=sel=>[...rb.children].find(c=>c.matches(sel));
 const instP=document.createElement('div');instP.className='fpane';instP.append(ab.querySelector('.seg.inst'),$('part'));
 const seekG=ab.querySelector('.sgrp .grp');
 const laneC=document.createElement('span');laneC.className='fx';laneC.innerHTML=`<label class="row2"><span>Waveform</span><select id="colane" aria-label="Colour the waveform by">${Object.entries(LANES).map(([k,v])=>`<option value="${k}"${k===CO.lane?' selected':''}>${v}</option>`).join('')}</select></label><label class="chk"><input type="checkbox" id="cowave"${CO.wave?' checked':''}> Show</label>`;
 const recC=document.createElement('span');recC.className='fx';recC.innerHTML=`<label class="chk"><input type="checkbox" id="corec"${CO.recOn?' checked':''}> Record marked play-throughs</label>`;
 const roleC=document.createElement('span');roleC.className='fx';roleC.innerHTML=`<label class="row2"><span>Role</span><select id="fnrole"><option value="student">Student</option><option value="teacher">Teacher</option></select></label>`;
 const routC=document.createElement('button');routC.type='button';routC.id='rchip';routC.className='rchip';
 [['inst','Music','Instrument and part','pane',instP],['open','Music','Open music','ctl',$('learnBtn')],['fing','Music','Edit fingering','ctl',g('.fgw')],
  ['transport','Playback','Play, previous, next','ctl',g('.grp:not(.tempo):not(.fgw)')],['tempo','Playback','Tempo','ctl',g('.tempo')],['metro','Playback','Metronome','ctl',$('metro').closest('.grp')],['seek','Playback','Position in the piece','ctl',seekG],
  ['tuner','View','Tuner','ctl',$('tunerBtn')],['reset','View','Reset the 3D view','ctl',viewB],['display','View','Display settings','pane',sec['Display']],
  ['listen','Listen & assess','Start listening','ctl',wrap([mic,meter])],['mode','Listen & assess','Practice mode','ctl',wrap([modeL,$('pmode'),$('pstart')])],['level','Listen & assess','Marking level','ctl',wrap([lvl])],
  ['lane','Listen & assess','Waveform colours','ctl',laneC],['analysis','Listen & assess','Analysis','act',()=>openPanel('analysis')],
  ['rec','Recordings','Record marked play-throughs','ctl',recC],['takes','Recordings','Takes and compare','act',()=>openPanel('takes')],
  ['routine','Practice','Practice routine','act',()=>openPanel('practice','today'),routC],['goals','Practice','Goals','act',()=>openPanel('practice','goals')],['notes','Practice','Session notes','act',()=>openPanel('practice','notes')],
  ['tech','Practice','Technique tracking','act',()=>openPanel('practice','tech')],['summary','Practice','Summary for teacher','act',()=>openPanel('practice','summary')],
  ['role','Teacher','Student or teacher','ctl',roleC],['teacher','Teacher','Teacher tools','act',()=>openPanel('teacher','students')],['community','Teacher','Teacher community (mock-up)','act',()=>openPanel('teacher','community')],
  ['sound','Settings','Sound','pane',sec['Sound']],['psettings','Settings','Practice settings','pane',sec['Practice']]
 ].forEach(([id,cat,label,kind,x,rib])=>fnAdd({id,cat,label,kind,node:kind==='act'?null:x,act:kind==='act'?x:null,rib}));
 /* the menu panel, rebuilt as the list */
 const head=ab.querySelector('.shead');ab.innerHTML='';ab.appendChild(head);
 ab.insertAdjacentHTML('beforeend',`<p class="small fnintro">Tick a function to pin it to the ribbon under the music. Unticked functions stay here.</p><div id="fnlist"></div><button type="button" id="fnreset">Back to the default ribbon</button>`);
 const L=$('fnlist');
 for(const c of CATS){const d=document.createElement('details');d.className='fcat';d.open=store.get('sc-cat-'+c,true);d.innerHTML=`<summary>${esc(c)}</summary>`;d.addEventListener('toggle',()=>store.set('sc-cat-'+c,d.open));
  for(const f of FN.filter(x=>x.cat===c)){const row=document.createElement('div');row.className='fn';row.dataset.fn=f.id;
   row.innerHTML=`<label class="pin"><input type="checkbox" aria-label="Pin ${esc(f.label)} to the ribbon"><span>${esc(f.label)}</span></label><div class="fbody"></div>`;
   f.row=row;f.body=row.querySelector('.fbody');f.cb=row.querySelector('input');f.cb.addEventListener('change',()=>{const P=pins();P[f.id]=f.cb.checked;store.set('sc-pins',P);fnPlace()});
   if(f.kind==='act'){const b=document.createElement('button');b.type='button';b.textContent=f.label;b.addEventListener('click',f.act);f.body.appendChild(b)}
   if(f.kind==='pane'&&f.node)f.body.appendChild(f.node);
   d.appendChild(row)}
  L.appendChild(d)}
 $('fnreset').addEventListener('click',()=>{store.set('sc-pins',{});fnPlace()});
 /* the ribbon: pinned items, then the "More" button, then the status line */
 rb.insertAdjacentHTML('afterbegin','<div class="ritems" id="ritems"></div><div class="rmorew"><button type="button" id="rmore" aria-expanded="false" aria-controls="rmorep" hidden>More ▾</button><div class="rmorep" id="rmorep" hidden></div></div>');
 $('rmore').addEventListener('click',()=>{const o=$('rmorep').hidden,P=$('rmorep');P.hidden=!o;$('rmore').setAttribute('aria-expanded',String(o));if(o){const r=$('rmore').getBoundingClientRect(),w=P.offsetWidth;P.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';P.style.bottom=(innerHeight-r.top+8)+'px'}});
 document.addEventListener('click',e=>{if(!$('rmorep').hidden&&!e.target.closest('.rmorew'))$('rmorep').hidden=true,$('rmore').setAttribute('aria-expanded','false')});
laneC.querySelector('#colane').addEventListener('change',e=>{CO.lane=e.target.value;store.set('sc-lane',CO.lane);drawLane();if(!$('cpanel').hidden)drawPanel()});
laneC.querySelector('#cowave').addEventListener('change',e=>{CO.wave=e.target.checked;store.set('sc-wave',CO.wave);renderScore()});
recC.querySelector('#corec').addEventListener('change',e=>{CO.recOn=e.target.checked;store.set('sc-recon',CO.recOn)});
roleC.querySelector('#fnrole').addEventListener('change',e=>{store.set('sc-role',e.target.value);syncRole();if(!$('cpanel').hidden)drawPanel()});
 routC.addEventListener('click',()=>openPanel('practice','today'));
 fnPlace();[...rb.children].forEach(c=>{if(!c.matches('#ritems,.rmorew,#msg')&&!c.children.length)c.remove()}); /* the old, now empty, groups */
 addEventListener('resize',ribbonFit);
}
const pins=()=>store.get('sc-pins',{}),pinned=f=>{const P=pins();return f.id in P?!!P[f.id]:FN_DEF.includes(f.id)};
function fnPlace(){const R=$('ritems');R.innerHTML='';$('rmorep').innerHTML='';
 for(const f of FN){const on=pinned(f);f.cb.checked=on;f.row.classList.toggle('on',on);
  if(f.kind==='ctl'){if(on){const s=document.createElement('span');s.className='rit';s.dataset.fn=f.id;s.appendChild(f.node);R.appendChild(s);f.body.innerHTML='<span class="onrib">On the ribbon</span>'}
   else{f.body.innerHTML='';f.body.appendChild(f.node)}}
  else if(on){const s=document.createElement('span');s.className='rit';s.dataset.fn=f.id;let b=f.rib;
   if(!b){b=document.createElement('button');b.type='button';b.textContent=f.label;b.addEventListener('click',f.kind==='pane'?()=>menuGo(f):f.act)}s.appendChild(b);R.appendChild(s)}}
 ribbonRoutine();ribbonFit()}
function menuGo(f){menuOpen(true);const d=f.row.closest('details');d.open=true;f.row.scrollIntoView({block:'center'});f.row.classList.add('flash');setTimeout(()=>f.row.classList.remove('flash'),1200)}
/* items that don't fit on one line go into "More" (the status text gives way first) */
function ribbonFit(){const R=$('ritems'),M=$('rmorep'),btn=$('rmore');if(!R)return;
 while(M.firstChild)R.appendChild(M.firstChild);M.hidden=true;btn.hidden=true;
 const its=[...R.children];if(!its.length)return;const max=R.parentNode.clientWidth-24;
 if(R.scrollWidth<=max-120)return;btn.hidden=false;const room=max-btn.offsetWidth-16;
 let w=0;const gap=12;for(const it of its){w+=it.offsetWidth+gap;if(w>room)M.appendChild(it)}}
function ribbonRoutine(){const b=$('rchip');if(!b)return;const s=sess(),R=routine();
 if(s&&!s.done){const st=R.steps[s.idx];b.textContent=`Routine · ${s.idx+1}/${R.steps.length}${st?' · '+st.name.split(':')[0]:''}${s.paused?' (paused)':''}`;b.classList.add('live')}
 else{b.textContent='Practice routine';b.classList.remove('live')}}
