/* ---------- open / close / events ---------- */
const DRAW={setup:drawSetup,lag:drawLag,play:drawPlay,rec:drawRec};
function draw(){SECS.forEach(([k])=>{const el=R$('remote-'+k);el.hidden=k!==UI.sec;if(k===UI.sec)DRAW[k]()});document.querySelectorAll('#rltabs [data-rl]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rl===UI.sec)))}
function open(sec){sec=String(sec||'').replace(/^#?remote-/,'');if(DRAW[sec])UI.sec=sec;else if(!UI.sec)UI.sec='setup';const P=R$('rlpanel');
 if(P.hidden){UI.back=document.activeElement;const side=R$('side');if(side&&!side.hidden&&R$('menuX'))R$('menuX').click();if(sec==='rec')RC.takes=null}
 P.hidden=false;R$('rlmini').hidden=true;draw();P.scrollTop=0;R$('rlX').focus()}
function close(){R$('rlpanel').hidden=true;if(LG.busy==='ans')stopAnswer();if(location.hash.startsWith('#remote-'))try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}
 if(CL.on)R$('rlmini').hidden=false;const b=UI.back;UI.back=null;if(b&&b.isConnected&&b.focus)b.focus()}
window.SCRemote={open,close,ids:SECS.map(s=>'remote-'+s[0])};
R$('rlX').addEventListener('click',close);
document.addEventListener('click',e=>{const t=e.target.closest('#rlpanel [data-rl],#rlpanel [data-rlrole],#rlpanel [data-rlapp],#rlpanel [data-rla],#rlmini [data-rla]');if(!t)return;const d=t.dataset;
 if(d.rl){UI.sec=d.rl;draw();R$('rlpanel').scrollTop=0;return}
 if(d.rlrole){ST.role=d.rlrole;save();draw();return}
 if(d.rlapp){ST.app=d.rlapp;save();drawSetup();return}
 switch(d.rla){
  case 'open':open('play');break;
  case 'dev':devCheck();break;case 'send':sendBeeps();break;case 'ans':answerBeeps();break;
  case 'mk':makeCode();break;case 'join':joinCode();break;case 'clkstop':stopClock('Stopped.');break;
  case 'cp':navigator.clipboard&&navigator.clipboard.writeText(CL.code).then(()=>{CL.msg='Start code copied.';drawPlay()},()=>{});break;
  case 'rgo':recGo();break;case 'rstop':recStop();break;
  case 'rsave':if(RC.blob)saveFile(`strings-coach-recording-${stamp()}.${RC.ext}`,RC.blob);break;
  case 'rdel':if(RC.url)URL.revokeObjectURL(RC.url);RC.url=null;RC.blob=null;RC.msg='Deleted.';drawRec();break;
  case 'tk':takeToFile(d.id);break;}});
R$('rlpanel').addEventListener('change',e=>{const el=e.target,id=el.id;
 const num=(v,a,b,d)=>{v=Math.round(+v);return isFinite(v)?Math.max(a,Math.min(b,v)):d};
 if(id==='rlmode'){ST.mode=el.value;ST.bars=ST.mode==='cr'?2:8}else if(id==='rltempo')ST.tempo=num(el.value,30,240,72);else if(id==='rlbeats')ST.beats=+el.value;else if(id==='rlbars')ST.bars=+el.value;
 else if(id==='rlgap')ST.gap=+el.value;else if(id==='rlrounds')ST.rounds=+el.value;else if(id==='rltclick')ST.tclick=el.checked;else if(id==='rlsclick')ST.sclick=el.checked;
 else if(id==='rllag'){ST.lag=el.value===''?null:num(el.value,0,2000,null);ST.lagAt=ST.lag==null?null:'typed in';ST.nudge=0;save();drawLag();return}else return;
 save();if(['rlmode','rlbars','rlgap','rlrounds','rltempo','rlbeats'].includes(id)){CL.code=CL.on?CL.code:'';drawPlay()}});
R$('rlpanel').addEventListener('input',e=>{if(e.target.id==='rlnudge'){ST.nudge=(+e.target.value)-(ST.lag||0);save();const v=R$('rlnudgeV');if(v)v.textContent=e.target.value+' ms'}});
R$('rlpanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}else if([' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))e.stopPropagation()});
document.addEventListener('click',e=>{const t=e.target.closest('[data-remote],a[href^="#remote-"]');if(!t)return;const id=t.dataset.remote||t.getAttribute('href');
 if(!SECS.some(([k])=>'remote-'+k===String(id).replace(/^#/,'')||k===id))return;e.preventDefault();open(id)});
const fromHash=()=>{if(/^#remote-/.test(location.hash))open(location.hash)};addEventListener('hashchange',fromHash);fromHash();
/* the menu: a "Remote lessons" group, just before Practice */
const Lm=R$('fnlist');if(Lm){const d=document.createElement('details');d.className='fcat';let o=false;try{const v=localStorage.getItem('sc-cat-Remote lessons');if(v!=null)o=JSON.parse(v)}catch(_){}d.open=o;
 d.innerHTML=`<summary>Remote lessons</summary><div class="fn"><div class="fbody rlmenu" style="padding-left:0">${SECS.map(([k,n])=>`<button type="button" data-remote="${k}">${n}</button>`).join('')}</div></div>`;
 d.addEventListener('toggle',()=>{try{localStorage.setItem('sc-cat-Remote lessons',JSON.stringify(d.open))}catch(_){}});
 const before=[...Lm.children].find(c=>{const s=c.querySelector('summary');return s&&s.textContent.trim()==='Practice'});Lm.insertBefore(d,before||null)}
}

