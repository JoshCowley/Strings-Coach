/* ---------- Events ---------- */
document.querySelectorAll('[data-inst]').forEach(b=>b.addEventListener('click',()=>{
 document.querySelectorAll('[data-inst]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 inst=INST[b.dataset.inst];$('flip').checked=false;vsegSync();loadBank(inst.id);sndStatus();stage.classList.toggle('tall',inst.bowed||inst.id==='altosax');resize();buildBoard();
 if(PR.running)prStop(true);liveOv=null;PR.liveC=null;PR.liveM=null;PR.liveSet=null;if(PR.on)engineSetup();PATH.step=null;drawPath();
 if(!song||song.title==='Demo')demo();else rebuild();
}));
$('file').addEventListener('change',()=>setTimeout(learnDone,0));$('file').addEventListener('change',e=>{loadFile(e.target.files[0]);e.target.value=''});
['part','line','oct'].forEach(id=>$(id).addEventListener('change',()=>rebuild()));
$('bpm').addEventListener('change',()=>{const v=+$('bpm').value;if(v>0)setRate(v/baseBpm());mFree=null});
document.querySelectorAll('[data-pct]').forEach(b=>b.addEventListener('click',()=>{setRate(Math.round(RATE*100+ +b.dataset.pct)/100);mFree=null}));
$('metro').addEventListener('change',()=>{audio();mFree=null});
$('refs').addEventListener('click',ev=>{const b=ev.target.closest('[data-ref]');if(!b)return;audio();const m=+b.dataset.ref,go=()=>voice(m,ac.currentTime+.02,2.5);const k=banks[inst.id];if(k&&k.state==='loading')k.p.then(go);else go()});
$('play').addEventListener('click',()=>{if(practising()){presFade(!PR.running);PR.running?prStop():prStart()}else{presFade(!playing);playing?stop():play()}});
$('prev').addEventListener('click',()=>{stop();setCur(Math.max(0,cur-1))});
$('next').addEventListener('click',()=>{stop();setCur(Math.min(events.length-1,cur+1))});
$('seek').addEventListener('input',e=>{const was=playing;stop();off=+e.target.value;setCur(findEv(off));off=+e.target.value;showTime(off);if(was)play()});
$('score').addEventListener('click',e=>{const g=e.target.closest('g[id^="vf-e"]');if(g){stop();setCur(+g.id.slice(4).split('_')[0])}});
$('flip').addEventListener('change',()=>{buildBoard();drawMarks()});
document.querySelectorAll('.vseg button').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.v)));
$('names').addEventListener('change',()=>{if(sol[cur]){drawMarks();dirty=true}});
$('hand').addEventListener('change',()=>{if(inst.wind){drawMarks();return}if(hand){hand.root.visible=$('hand').checked&&!inst.wind;dirty=true}if(rhand&&sol[cur])drawMarks()});
$('guides').addEventListener('change',()=>{buildBoard();drawMarks()});
$('view').addEventListener('click',()=>{camKeep=null;resetView()});
document.addEventListener('keydown',e=>{
 if(e.target.closest('select,input:not([type=checkbox]):not([type=range])'))return;
 if(e.key===' '&&!e.target.closest('button')){e.preventDefault();playing?stop():play()}
 if(e.key==='ArrowRight'&&!e.target.closest('input')){stop();setCur(Math.min(events.length-1,cur+1))}
 if(e.key==='ArrowLeft'&&!e.target.closest('input')){stop();setCur(Math.max(0,cur-1))}
});
['dragenter','dragover'].forEach(t=>stage.addEventListener(t,e=>{e.preventDefault();stage.classList.add('over')}));
['dragleave','drop'].forEach(t=>stage.addEventListener(t,e=>{e.preventDefault();stage.classList.remove('over')}));
stage.addEventListener('drop',e=>loadFile(e.dataTransfer.files[0]));

