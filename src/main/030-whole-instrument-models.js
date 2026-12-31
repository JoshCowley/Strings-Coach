/* ---------- Whole-instrument models (CC BY 4.0: cello "Cello" by VM-Models; double bass "Old Double Bass Low Poly Decimated" by Musicmastermatt) ----------
   M maps the model into board space (origin at the nut centre, +x to the bridge, +y out of the fingerboard, real centimetres);
   strings[] are each string's nut and bridge points in that space, highest string first. */
const MD={"cello":{"unit":1,"M":[0.00012030952348141,-2.1415769879240543e-05,-102.694091796875,0,-101.10478210449219,17.99721908569336,-0.0001222007122123614,0,17.99721908569336,101.10478210449219,2.7182899762597093e-21,0,124.003662109375,-27.64803695678711,-0.02599986083805561,1],"mir":false,"hide":["strings"],"strings":[{"nut":[0.002,0.01,-1.013],"br":[68.96,-0.227,-2.477]},{"nut":[0.007,0.038,-0.356],"br":[69.041,0.232,-0.917]},{"nut":[0.006,0.035,0.355],"br":[69.041,0.229,0.917]},{"nut":[-0.015,-0.083,1.013],"br":[68.958,-0.234,2.477]}],"xEnd":58.42,"wNut":2.82,"wEnd":6.04,"bmin":[-18.3,-30.4,-24.5],"bmax":[124.1,0.4,24.5]},"bass":{"unit":1,"M":[0.00020068000594619662,-5.701900226995349e-05,-0.7508403658866882,0,-0.7222526669502258,0.20521289110183716,-0.0002086231834255159,0,0.20521290600299835,0.7222526669502258,0,0,156.10853576660156,-50.56040573120117,0.032724808901548386,1],"mir":false,"hide":["strings.001","strings.002","strings.003","strings.004"],"strings":[{"nut":[0,0,-1.896],"br":[105.972,-0.101,-4.198]},{"nut":[0,0,-0.571],"br":[106.045,0.156,-1.374]},{"nut":[0,0,0.597],"br":[106.044,0.156,1.381]},{"nut":[-0.001,0,1.87],"br":[105.939,-0.21,4.19]}],"xEnd":80.68,"wNut":4.82,"wEnd":10.23,"bmin":[-25.6,-55.3,-37.1],"bmax":[163.4,3.8,37.2]}};
/* Violin: the user's supplied 3D model (models/violin.json), strings removed and simplified to about 70k triangles. */
MD.violin={"unit":1,"M":[45.41020584106445,59.36947250366211,-39.04479217529297,0,-63.21864700317383,54.91175842285156,9.970870018005371,0,32.444305419921875,23.901487350463867,74.0770034790039,0,23.228012084960938,-3.791025161743164,7.6935811042785645,1],"mir":false,"hide":[],"strings":[{"nut":[-0.001,-0.019,-0.662],"br":[32.493,-0.172,-1.698]},{"nut":[0.001,0.017,-0.262],"br":[32.505,0.102,-0.532]},{"nut":[0.002,0.054,0.241],"br":[32.507,0.154,0.548]},{"nut":[-0.003,-0.052,0.683],"br":[32.495,-0.083,1.682]}],"xEnd":26.95,"wNut":2.47,"wEnd":4.15,"bmin":[-9.8,-9.6,-10.1],"bmax":[48.2,0.1,10]};
/* Viola: no viola model was supplied, so the violin model is scaled up to a 37 cm string length (about a 16 inch viola). */
MD.viola=(()=>{const v=MD.violin,k=37/32.5,s=a=>a.map(x=>+(x*k).toFixed(3)),M=v.M.slice();for(let i=0;i<15;i++)if(i%4!==3)M[i]*=k;
 return Object.assign({},v,{file:'violin',M,strings:v.strings.map(q=>({nut:s(q.nut),br:s(q.br)})),xEnd:+(v.xEnd*k).toFixed(2),wNut:+(v.wNut*k).toFixed(2),wEnd:+(v.wEnd*k).toFixed(2),bmin:s(v.bmin),bmax:s(v.bmax)})})();
/* three views: the whole instrument (bowed instruments with a model), the neck close up, or the strings alone
   (no wood: frets, tapes and position marks stay as the reference for where the fingers land) */
let VIEW='whole';
const whole=()=>VIEW==='whole'&&inst.bowed&&!!MD[inst.id],stringsOnly=()=>VIEW==='strings';
/* the board's shape (string spacing and heights, width, curve, length) comes from the instrument model in every view,
   so the neck and strings views match the whole instrument exactly; guitar has no model and keeps its own shape */
const geoM=()=>(inst.bowed&&!!MD[inst.id])||(inst.id==='guitar'&&egWhole());
const mdC=()=>inst.id==='guitar'?egMD():MD[inst.id];
function vsegSync(){const wa=!!(inst.bowed&&MD[inst.id])||egAvail(),v=VIEW==='whole'&&!wa?'neck':VIEW;document.querySelectorAll('.vseg').forEach(x=>{x.hidden=!!inst.wind});document.querySelectorAll('.vseg button').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.v===v));if(b.dataset.v==='whole')b.disabled=!wa})}
function setView(v){VIEW=v;vsegSync();if(cam&&ctl)camKeep={inst:inst.id,p:cam.position.clone(),t:ctl.target.clone()}; /* switching views keeps the camera where it is */if(hand)hand.cur=null;buildBoard();drawMarks()}
const MS0=(s,x,k)=>{const m=mdC().strings[s],t=x/inst.L;return m.nut[k]+(m.br[k]-m.nut[k])*t};
const xEnd=()=>geoM()?mdC().xEnd:X(inst.maxOff)+1.2;
/* String 0 is the highest string. Guitar: highest string on top (chart and tab view). Cello and bass: nut at the top, strings lowest to highest from left to right (C G D A, E A D G), left hand from the right. */
const Z=(s,x)=>{const n=inst.open.length,f=$('flip').checked?-1:1;if(geoM())return f*MS0(s,x,2);return f*(s/(n-1)-.5)*W(x)*0.8};
