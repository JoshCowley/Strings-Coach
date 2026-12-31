/* ---------- MusicXML ---------- */
/* Articulations, techniques and ornaments that choose a note's sound in playback (n.ar, a list of words; see the
   main script's Articulations block). Direction words such as pizz., arco, sul pont., con sord. and P.M. carry on
   until cancelled. */
const XART={staccato:'stac',staccatissimo:'stacc2',spiccato:'spic',accent:'acc','strong-accent':'marc',tenuto:'ten','detached-legato':'loure',stress:'stress',
 scoop:'scoop',plop:'plop',doit:'doit',falloff:'fall',smear:'scoop','snap-pizzicato':'snap','hammer-on':'ho','pull-off':'po',harmonic:'harm',
 'trill-mark':'trill',mordent:'mord','inverted-mordent':'imord',turn:'turn','inverted-turn':'turn','delayed-turn':'turn','brass-bend':'bend',stopped:'mute','half-muted':'mute'};
function xmlTech(el,tech){
 const t=new Set(tech),S=el.getElementsByTagName('sound')[0];
 if(S){const pz=S.getAttribute('pizzicato');if(pz==='yes')t.add('pizz');if(pz==='no')t.delete('pizz')}
 for(const w of el.getElementsByTagName('words')){const s=' '+w.textContent.toLowerCase().replace(/\s+/g,' ').trim()+' ';
  if(/ pizz/.test(s))t.add('pizz');if(/ arco\b/.test(s)){t.delete('pizz');t.delete('legno')}
  if(/sul pont|ponticello| s\.\s?p\./.test(s)){t.add('pont');t.delete('tasto')}if(/sul tasto|flautando| s\.\s?t\./.test(s)){t.add('tasto');t.delete('pont')}
  if(/ ord\.? |ordinario| nat\.? |naturale|normale| norm\.? /.test(s))['pont','tasto','legno','pm','pm1','trem','harm'].forEach(x=>t.delete(x));
  if(/senza sord|remove mute|mute off|mutes? out| open /.test(s))['sord','harmon','cup'].forEach(x=>t.delete(x));
  else if(/con sord|straight mute|with mute| muted? /.test(s))t.add('sord');
  if(/harmon/.test(s))t.add('harmon');if(/cup mute/.test(s))t.add('cup');if(/col legno/.test(s))t.add('legno');
  if(/ p\.\s?m\.?|palm mut/.test(s))t.add(el.getElementsByTagName('dashes').length||el.getElementsByTagName('bracket').length?'pm':'pm1');
  if(/let ring| l\.\s?v\.|laissez/.test(s))t.add('ring');
  if(/ trem\.? |tremolo/.test(s))t.add('trem');
  if(/non vib|senza vib| n\.\s?v\./.test(s))t.delete('vib');else if(/ vib\.| vibrato/.test(s))t.add('vib');
  if(/growl/.test(s))t.add('growl');if(/flutter|flz|frull/.test(s))t.add('flz');}
 for(const d of[...el.getElementsByTagName('dashes'),...el.getElementsByTagName('bracket')])if(d.getAttribute('type')==='stop')t.delete('pm');
 return[...t];
}
function xmlArt(n,nt,el,tech){
 const a=new Set((tech||[]).map(x=>x==='pm1'?'pm':x));
 if(nt)for(const x of nt.getElementsByTagName('*')){const nm=x.nodeName,v=XART[nm];
  if((nm==='hammer-on'||nm==='pull-off')&&x.getAttribute('type')==='start')continue; /* XMLFIX: marks the note it arrives on */
  if(nm==='glissando'||nm==='slide'){if(x.getAttribute('type')!=='stop')a.add(nm==='slide'?'slide':'gliss');continue}
  if(nm==='wavy-line'){if(x.getAttribute('type')!=='stop')a.add('vib');continue}
  if(v)a.add(v);
  if(nm==='tremolo'){const ty=x.getAttribute('type')||'single',k=parseInt(x.textContent)||3;
   if(ty==='single'&&k<3&&n.qd>0)n.trn=Math.max(2,Math.round(n.qd/(.5/Math.pow(2,k-1))));else a.add('trem')}
  if(nm==='bend'){const al=parseFloat((x.getElementsByTagName('bend-alter')[0]||{}).textContent)||1;n.bnd=Math.abs(al)||1;
   a.add(x.getElementsByTagName('release').length?'bendr':x.getElementsByTagName('pre-bend').length?'prebend':'bend')}}
 if(a.has('trill'))a.delete('vib');
 for(const p of el.getElementsByTagName('play'))for(const c of p.children)if(c.nodeName==='mute'){const t=c.textContent.trim();
  if(t==='palm')a.add('pm');else if(t==='straight'||t==='on'||t==='practice')a.add('sord');else if(/harmon/.test(t))a.add('harmon');else if(t==='cup')a.add('cup')}
 const nh=el.getElementsByTagName('notehead')[0];if(nh){const t=nh.textContent.trim();if(t==='x'||t==='cross')a.add('dead');else if(t==='diamond')a.add('harm')}
 if(el.getAttribute('pizzicato')==='yes')a.add('pizz');
 const dy=parseFloat(el.getAttribute('dynamics'));if(dy>0)n.vel=Math.round(Math.min(127,dy*.9));
 if(a.size)n.ar=[...a];
}
const xmlKeep=n=>{const o={};for(const k of['ar','vel','bnd','trn'])if(n[k]!=null)o[k]=n[k];return o};
/* General MIDI programs that name a playing style */
function midiArt(list,tick){let p=-1;for(const x of list||[]){if(x.tick<=tick)p=x.p;else break}
 return p===45?{ar:['pizz']}:p===44?{ar:['trem']}:p===28?{ar:['pm']}:p===31?{ar:['harm']}:{}}
function parseXml(text){
  const doc=new DOMParser().parseFromString(text,'application/xml');
  if(doc.getElementsByTagName('parsererror').length)throw new Error('This file is not valid XML.');
  const root=doc.documentElement;
  if(root.nodeName==='score-timewise')throw new Error('Timewise MusicXML isn’t supported. Export as standard (partwise) MusicXML.');
  if(root.nodeName!=='score-partwise')throw new Error('This XML file is not a MusicXML score.');
  const kid=(el,n)=>{for(const c of el.children)if(c.nodeName===n)return c;return null};
  const txt=(el,n,d)=>{const c=el&&kid(el,n);return c?c.textContent.trim():d};
  const names={};
  for(const sp of root.getElementsByTagName('score-part'))names[sp.getAttribute('id')]=txt(sp,'part-name',sp.getAttribute('id'));
  const STEP={C:0,D:2,E:4,F:5,G:7,A:9,B:11},BU={whole:4,half:2,quarter:1,eighth:.5,'16th':.25};
  const tempo=[],parts=[],measures=[];let pi=0,ts={beats:4,bt:4},fifths=0;
  for(const part of root.children){
    if(part.nodeName!=='part')continue;
    let div=1,cur=0,last=0,tr=0,tech=[];const notes=[],ties={},dyn=[];
    for(const meas of part.children){
      if(meas.nodeName!=='measure')continue;
      if(pi===0)measures.push({q:cur,beats:ts.beats,bt:ts.bt,fifths});
      for(const el of meas.children){
        const nn=el.nodeName;
        if(pi===0&&(nn==='direction'||nn==='sound'))IMPW.jump(el);
        /* written dynamics and hairpins, for the phrasing check (any part) */
        if(nn==='direction')tech=xmlTech(el,tech);
        if(nn==='direction'){const off=(+txt(el,'offset',0)||0)/div;
          for(const d of el.getElementsByTagName('dynamics'))for(const c of d.children)dyn.push({k:'dyn',q:cur+off,v:c.nodeName});
          for(const w of el.getElementsByTagName('wedge')){const ty=w.getAttribute('type');if(ty==='crescendo'||ty==='diminuendo')dyn.push({k:'wedge',q:cur+off,v:ty==='crescendo'?'cresc':'dim',open:1});
            else if(ty==='stop'){const o=dyn.slice().reverse().find(x=>x.k==='wedge'&&x.open);if(o){o.q1=cur+off;delete o.open}}}}
        if(nn==='attributes'){
          const d=txt(el,'divisions');if(d)div=+d||1;if(+txt(el,'staves',1)>1)IMPW.flag('staves');
          if(pi===0){const tm=kid(el,'time');if(tm&&txt(tm,'beats')){ts={beats:parseInt(txt(tm,'beats'))||4,bt:+txt(tm,'beat-type',4)||4}}
            const ky=kid(el,'key');if(ky&&txt(ky,'fifths')!==undefined)fifths=+txt(ky,'fifths',0)||0;
            Object.assign(measures[measures.length-1],{beats:ts.beats,bt:ts.bt,fifths})}
          const t=kid(el,'transpose');if(t)tr=(+txt(t,'chromatic',0)||0)+12*(+txt(t,'octave-change',0)||0);
        }else if(nn==='barline'){if(pi===0)IMPW.bar(measures[measures.length-1],el,kid)}else if(nn==='harmony'){IMPW.flag('harmony')}else if(nn==='backup'){cur-=(+txt(el,'duration',0))/div}
        else if(nn==='forward'){cur+=(+txt(el,'duration',0))/div}
        else if((nn==='direction'||nn==='sound')&&pi===0){
          const s=nn==='sound'?el:kid(el,'sound');
          if(s&&s.getAttribute('tempo'))tempo.push({q:cur,bpm:+s.getAttribute('tempo')});
          else if(nn==='direction'){
            const mt=el.getElementsByTagName('metronome')[0];
            if(mt&&txt(mt,'per-minute')){let f=BU[txt(mt,'beat-unit','quarter')]||1;if(kid(mt,'beat-unit-dot'))f*=1.5;const b=parseFloat(txt(mt,'per-minute'))*f;if(b>0)tempo.push({q:cur,bpm:b})}
          }
        }else if(nn==='note'){
          if(kid(el,'grace')||kid(el,'cue')){if(!kid(el,'rest'))IMPW.n(kid(el,'grace')?'grace':'cue');continue}
          const dur=(+txt(el,'duration',0)||0)/div,chord=!!kid(el,'chord'),st=chord?last:cur;
          if(!chord){last=cur;cur+=dur}
          const pt=kid(el,'pitch');if(!pt){if(kid(el,'unpitched'))IMPW.n('unpitched');continue}
          const step=txt(pt,'step','C'),alt=Math.round(+txt(pt,'alter',0)||0),oct=+txt(pt,'octave',4);
          const m=(oct+1)*12+STEP[step]+alt+tr;
          const tt=[...el.children].filter(c=>c.nodeName==='tie').map(c=>c.getAttribute('type'));
          if(tt.includes('stop')&&ties[m]){const n=ties[m];n.qd=st+dur-n.q;if(!tt.includes('start'))delete ties[m];const nt0=kid(el,'notations');if(nt0)for(const x of nt0.getElementsByTagName('slur'))if(x.getAttribute('type')==='stop')n.sle=1; /* XMLFIX */continue}
          const n={q:st,qd:dur,m,step,alt};
          const nt=kid(el,'notations');
          if(nt)IMPW.marks(nt);if(kid(el,'lyric'))IMPW.flag('lyrics');
          if(nt)for(const x of nt.getElementsByTagName('*')){
            if(x.nodeName==='up-bow')n.bow='up';else if(x.nodeName==='down-bow')n.bow='down';
            else if(x.nodeName==='slur'){const ty=x.getAttribute('type');if(ty==='start')n.sl=(n.sl||0)+1;if(ty==='stop')n.sle=1}
          }
          xmlArt(n,nt,el,tech);if(!chord)tech=tech.filter(x=>x!=='pm1');
          notes.push(n);if(tt.includes('start'))ties[m]=n;
        }
      }
    }
    dyn.forEach(x=>{if(x.open){x.q1=cur;delete x.open}});
    parts.push({id:part.getAttribute('id'),name:names[part.getAttribute('id')]||('Part '+(pi+1)),notes,dyn});pi++;
  }
  tempo.sort((a,b)=>a.q-b.q);
  if(!tempo.length||tempo[0].q>0)tempo.unshift({q:0,bpm:120});
  const segs=[];let acc=0;
  for(let i=0;i<tempo.length;i++){if(i)acc+=(tempo[i].q-tempo[i-1].q)*60/tempo[i-1].bpm;segs.push({q:tempo[i].q,bpm:tempo[i].bpm,s:acc})}
  const sec=q=>{let g=segs[0];for(const x of segs){if(x.q<=q+1e-9)g=x;else break}return g.s+(q-g.q)*60/g.bpm};
  for(const p of parts)p.notes=p.notes.map(n=>({t:sec(n.q),d:Math.max(.05,sec(n.q+n.qd)-sec(n.q)),q:n.q,qd:n.qd,m:n.m,step:n.step,alt:n.alt,bow:n.bow,sl:n.sl,sle:n.sle,...xmlKeep(n)}));
  const out=parts.filter(p=>p.notes.length);
  if(!out.length)throw new Error('No pitched notes found in this score.');
  const title=txt(kid(root,'work')||root,'work-title','')||txt(root,'movement-title','');
  const endQ=Math.max(...out.map(p=>Math.max(...p.notes.map(n=>n.q+n.qd))));
  measures.forEach((m,i)=>{m.len=i<measures.length-1?measures[i+1].q-m.q:m.beats*4/m.bt;m.s=sec(m.q);m.s1=sec(m.q+m.len)});
  const ms=measures.filter(m=>m.len>1e-6);
  return {title,parts:out,measures:ms.length?ms:buildMeasures(endQ,[],[])};
}

async function unzipMxl(buf){
  const v=new DataView(buf);let e=-1;
  for(let i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-66000);i--)if(v.getUint32(i,true)===0x06054b50){e=i;break}
  if(e<0)throw new Error('Could not open this .mxl file.');
  const n=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);const files={};
  for(let i=0;i<n;i++){
    if(v.getUint32(p,true)!==0x02014b50)break;
    const meth=v.getUint16(p+10,true),csz=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),off=v.getUint32(p+42,true);
    files[new TextDecoder().decode(new Uint8Array(buf,p+46,nl))]={meth,csz,off};p+=46+nl+xl+cl;
  }
  const read=async nm=>{
    const f=files[nm],lnl=v.getUint16(f.off+26,true),lxl=v.getUint16(f.off+28,true);
    const data=new Uint8Array(buf,f.off+30+lnl+lxl,f.csz);
    if(f.meth===0)return new TextDecoder().decode(data);
    if(f.meth!==8)throw new Error('This .mxl file uses an unsupported compression method.');
    return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  };
  let root=null;
  if(files['META-INF/container.xml']){const m=(await read('META-INF/container.xml')).match(/full-path="([^"]+)"/);if(m)root=m[1]}
  if(!root||!files[root])root=Object.keys(files).find(k=>/\.(xml|musicxml)$/i.test(k)&&!k.startsWith('META-INF'));
  if(!root)throw new Error('No score found inside this .mxl file.');
  return read(root);
}

