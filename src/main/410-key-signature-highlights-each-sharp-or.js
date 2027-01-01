/* ---------- Key signature highlights (keycol thread): each sharp or flat in the key signature gets its own colour,
   and every note it changes gets a soft watercolour brush stroke of that colour behind its note head. The notes and the
   key signature stay black; the key signature's sharps and flats get a matching dab. A written accidental in the bar
   (natural, sharp or flat) takes over for that pitch, so those notes get no stroke. On by default;
   View › Highlight notes changed by the key signature. Strokes sit behind the stave lines and notes, so marking colours,
   the playing cursor and the looped-bar band show as before. Colours are fixed hex values that the stylesheet maps to
   light/dark theme colours. localStorage sc-keycol ('0' = off). ---------- */
var KC_HEX=['#1468b8','#c4560a','#a5408e','#00806f','#6a4fc4','#8a6a1c','#4f6b7d'];
function kcOn(){try{return localStorage.getItem('sc-keycol')!=='0'}catch(_){return true}}
/* colour for a letter in the key of f fifths (written key), or null */
function kcFor(step,f){if(!f||!kcOn())return null;const o=f>0?'FCGDAEB':'BEADGCF',i=o.indexOf(String(step).toUpperCase());return i>=0&&i<Math.abs(f)?KC_HEX[i]:null}
/* mark key k of a StaveNote for a stroke; the stroke is drawn when the note is drawn */
function kcPaint(sn,k,col){if(!col||!sn)return;(sn.__kcb=sn.__kcb||[]).push([k,col])}
/* small seeded random so a stroke keeps its shape every time the score is redrawn */
function kcRnd(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)%10000)/10000}}
/* outline of one brush stroke: centre cx,cy, length L, height H, angle a (radians), r = random. Returns an SVG path d */
function kcShape(cx,cy,L,H,a,r,sc){sc=sc||1;const N=11,top=[],bot=[],c=Math.cos(a),s=Math.sin(a);
 const P=(x,y)=>[cx+(x*c-y*s)*sc,cy+(x*s+y*c)*sc];
 for(let i=0;i<=N;i++){const t=i/N,x=-L/2+L*t+(r()-.5)*L*.04;
  const prof=Math.pow(Math.sin(Math.PI*(.03+.94*t)),.38)*(1-.26*t*t),bow=-H*.16*Math.sin(Math.PI*t); // blunt start, thinner tail, slight curve
  top.push(P(x,bow-H/2*prof*(.88+r()*.2)));bot.push(P(x,bow+H/2*prof*(.88+r()*.2)))}
 const pts=top.concat(bot.reverse()),n=pts.length,f=v=>v.toFixed(1);
 let d='M'+f((pts[n-1][0]+pts[0][0])/2)+' '+f((pts[n-1][1]+pts[0][1])/2);
 for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];d+='Q'+f(p[0])+' '+f(p[1])+' '+f((p[0]+q[0])/2)+' '+f((p[1]+q[1])/2)}
 return d+'Z'}
/* the layer that holds the strokes, behind everything else in this SVG */
function kcLayer(ctx){const svg=ctx&&ctx.svg;if(!svg||!svg.ownerDocument)return null;
 let L=null;for(const ch of svg.children)if(ch.getAttribute&&ch.getAttribute('class')==='kcbrs'){L=ch;break}
 if(!L){L=svg.ownerDocument.createElementNS('http://www.w3.org/2000/svg','g');L.setAttribute('class','kcbrs');L.setAttribute('aria-hidden','true');
  let at=svg.firstChild;while(at&&at.nodeName&&/^(defs|style)$/i.test(at.nodeName))at=at.nextSibling;svg.insertBefore(L,at)}
 return L}
/* one watercolour stroke: a wash, an uneven second wash (pigment pooling) and a slightly darker dried edge */
function kcStroke(ctx,cx,cy,L,H,a,col,seed,attrs){const lay=kcLayer(ctx);if(!lay)return null;
 const NS='http://www.w3.org/2000/svg',doc=lay.ownerDocument,g=doc.createElementNS(NS,'g'),i=KC_HEX.indexOf(col);
 g.setAttribute('class','kcbr kc'+(i+1));for(const k in attrs||{})g.setAttribute(k,attrs[k]);
 const r=kcRnd(seed),d1=kcShape(cx,cy,L,H,a,r),d2=kcShape(cx+(r()-.3)*L*.18,cy+(r()-.5)*H*.2,L*.78,H*.62,a+(r()-.5)*.2,r);
 const mk=(d,o)=>{const p=doc.createElementNS(NS,'path');p.setAttribute('d',d);for(const k in o)p.setAttribute(k,o[k]);g.appendChild(p)};
 mk(d1,{class:'kcw1',fill:col,'fill-opacity':'.34'});mk(d2,{class:'kcw2',fill:col,'fill-opacity':'.2'});
 mk(d1,{class:'kcw3',fill:'none',stroke:col,'stroke-opacity':'.3','stroke-width':'.6','stroke-linejoin':'round'});
 lay.appendChild(g);return g}
const kcSeed=(x,y,c)=>Math.round(x*7)*73856093^Math.round(y*7)*19349663^(c+1)*83492791;
/* draw hooks: StaveNote draws its marked heads' strokes; KeySignature adds a dab behind each sharp or flat */
function kcPatch(){
 const VF=window.Vex&&Vex.Flow;if(!VF)return;
 if(VF.StaveNote&&!VF.StaveNote.prototype.__kc){const SN=VF.StaveNote.prototype,od=SN.draw;
  SN.draw=function(){const out=od.apply(this,arguments);const B=this.__kcb;if(!B||!B.length||!kcOn())return out;
   try{const ctx=this.checkContext(),st=this.checkStave(),sp=st.getSpacingBetweenLines?st.getSpacingBetweenLines():10,ys=this.getYs(),
     hs=this.noteHeads||[],gw=this.getGlyphWidth?this.getGlyphWidth():sp*1.1,id='vf-'+this.getAttribute('id');
    for(const[k,col]of B){const h=hs[k];if(!h)continue;const w=(h.getWidth&&h.getWidth())||gw,x=h.getAbsoluteX()+w/2,y=(h.getY&&isFinite(h.getY())?h.getY():ys[k]);
     if(!isFinite(x)||!isFinite(y))continue;const seed=kcSeed(x,y,KC_HEX.indexOf(col)),r=kcRnd(seed^0x5bd1);
     kcStroke(ctx,x+w*.1,y+sp*.04,w*2.3,sp*1.45,-.17+(r()-.5)*.14,col,seed,{'data-for':id,'data-k':String(k)})}}catch(_){}
   return out};
  SN.__kc=1}
 if(VF.KeySignature&&!VF.KeySignature.prototype.__kc){const KS=VF.KeySignature.prototype,od=KS.draw;
  KS.draw=function(){const out=od.apply(this,arguments);if(!kcOn())return out;
   try{const t=this.checkStave(),e=t.checkContext(),sp=t.getSpacingBetweenLines?t.getSpacingBetweenLines():10,L=this.accList||[],cnt={};
    for(let i=0;i<this.glyphs.length;i++){const a=L[i]||{};if(a.type!=='#'&&a.type!=='b')continue;const n=cnt[a.type]=(cnt[a.type]||0)+1,col=KC_HEX[n-1];if(!col)continue;
     const g=this.glyphs[i],m=g.getMetrics?g.getMetrics():{},w=m.width||sp*.9,x=this.x+this.xPositions[i]+w/2,
      y=t.getYForLine(a.line)-(a.type==='b'?sp*.55:0),seed=kcSeed(x,y,n-1),r=kcRnd(seed^0x2c9);
     kcStroke(e,x,y,sp*(a.type==='b'?2.1:2.5),sp*1.45,Math.PI/2-.22+(r()-.5)*.12,col,seed,{'data-ks':String(n)})}}catch(_){}
   return out};
  KS.__kc=1}
}
try{kcPatch()}catch(_){}
(function(){const tog=()=>{const on=!kcOn();try{localStorage.setItem('sc-keycol',on?'1':'0')}catch(_){}
  try{renderScore()}catch(_){}try{window.SCMenu&&SCMenu.refresh()}catch(_){}
  try{msg(on?'Notes changed by the key signature are highlighted in the colour of their sharp or flat.':'Key signature highlights are off.')}catch(_){}};
 (window.SCMenuQueue=window.SCMenuQueue||[]).push(['add',{menu:'View',id:'kc-on',label:'Highlight notes changed by the key signature',run:tog,check:kcOn,
  group:'Practice views',order:74,keywords:'key signature sharps flats colour color highlight watercolour accidentals'}]);
 window.SCKeyCol={on:kcOn,colourFor:kcFor,toggle:tog,colours:KC_HEX.slice()};})();

