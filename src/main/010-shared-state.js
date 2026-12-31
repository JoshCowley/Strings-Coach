
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FC={'1':0x2f6fa7,'2':0x3c8c5a,'3':0xd29a2a,'4':0x8a4fa0,'T':0xb2362a};
let bowPlan=[];
let inst=INST.cello,song=null,events=[],sol=[],bows=[],cur=-1,dur=0;
let playing=false,ac=null,master=null,t0=0,off=0,sched=0,playNotes=[];

