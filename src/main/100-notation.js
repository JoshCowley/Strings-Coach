/* ---------- Notation (VexFlow, MIT) ---------- */
let noteEls=[];
const KEYN={'-7':'Cb','-6':'Gb','-5':'Db','-4':'Ab','-3':'Eb','-2':'Bb','-1':'F','0':'C','1':'G','2':'D','3':'A','4':'E','5':'B','6':'F#','7':'C#'};
const ACC={'-2':'bb','-1':'b','0':'n','1':'#','2':'##'};
const DUR=[[16,'w'],[12,'hd'],[8,'h'],[6,'qd'],[4,'q'],[3,'8d'],[2,'8'],[1,'16']];
function keyAlts(f){const o={},sh='FCGDAEB',fl='BEADGCF';for(let i=0;i<Math.abs(f);i++)o[f>0?sh[i]:fl[i]]=f>0?1:-1;return o}
function split16(n){const r=[];for(const[v,d]of DUR)while(n>=v){r.push(d);n-=v}return r}
function wp(n){if(inst.wind)return wpW(n);const wm=n.m+inst.wshift,alt=n.alt||0;return{step:n.step,alt,oct:Math.floor((wm-alt)/12)-1,wm,m:n.m}}
const CLR={bass:[36,67],tenor:[50,74],treble:[57,96]};
function pickClef(ps,prev){
 if(inst.id==='guitar'||inst.id==='violin'||inst.wind)return 'treble';
 if(inst.id==='viola'){if(!ps.length)return prev||'alto';const mn=Math.min(...ps),mx=Math.max(...ps);if(prev==='treble'&&mn>=62)return 'treble';return mx>81?'treble':'alto'}
 if(!ps.length)return prev||'bass';
 const mn=Math.min(...ps),mx=Math.max(...ps),ok=c=>mn>=CLR[c][0]&&mx<=CLR[c][1];
 if(prev&&ok(prev))return prev;
 return ['bass','tenor','treble'].find(ok)||(mx>72?'treble':'bass');
}
function noteOf(e,m){return e.ns.find(x=>x.m===m)||Object.assign({m},spell(m,keyAt(song.measures,e.q)))}
