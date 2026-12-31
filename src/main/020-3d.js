/* ---------- 3D ---------- */
const cv=$('cv'),stage=$('stage');
let renderer,scene,cam,ctl,board,marks,rig,sun,dirty=true;
const probe=document.createElement('i');probe.style.display='none';document.body.appendChild(probe);
const cssCol=v=>{probe.style.color=`var(${v})`;return getComputedStyle(probe).color};
const X=o=>inst.L*(1-Math.pow(2,-o/12));
