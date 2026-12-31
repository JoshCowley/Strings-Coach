
/* ===================== Remote lessons (Dec 2026) =====================
   Tools for lessons over a video call (Zoom, Teams, Meet), where the call's delay makes playing together impossible.
   Everything here runs on this device. Beeps and clicks travel through the call like any other sound;
   recordings stay on this device until the person saves the file and chooses to send it.
   Sections: setup (call settings and lesson habits), lag (device delay + call lag check), play (lesson clock:
   shared start code, call and response, student plays / teacher listens, with the teacher's click shifted by the lag),
   rec (quick recording and saved takes as sound files).
   Links in: data-remote="setup|lag|play|rec", #remote-setup … #remote-rec, or window.SCRemote.open(section). */
{
const R$=id=>document.getElementById(id);
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
const ST=Object.assign({dev:null,devAt:null,lag:null,lagAt:null,nudge:0,tempo:72,beats:4,bars:2,gap:1,rounds:4,mode:'cr',role:null,tclick:true,sclick:false,app:'zoom'},LS.get('sc-remote',{}));
const save=()=>LS.set('sc-remote',ST);
const roleNow=()=>ST.role||(LS.get('sc-role','student')==='teacher'?'teacher':'student');
const escH=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const K=0.3;            /* the answering device always replies this long after it hears a beep, so the sender can subtract it */
const F_SEND=800,F_ANS=2000; /* beep pitches: far apart, so the two detectors don't hear each other's beep */

