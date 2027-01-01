/* ---------- Loading ---------- */
async function loadFile(file){
 try{PATH.step=null}catch(_){}
 if(!file)return;
 msg('Reading '+file.name+'…');
 try{
  const buf=await file.arrayBuffer(),nm=file.name.toLowerCase();
  let s;const h=new Uint8Array(buf,0,Math.min(4,buf.byteLength)),hs=h.join();
  if(/\.(mscz|mscx|sib|mus|gp\d?|pdf)$/.test(nm))throw new Error('That file type can’t be read here. Export it from your notation app as MusicXML (.musicxml or .mxl) or MIDI (.mid).');
  if(hs==='77,84,104,100'||hs==='82,73,70,70'||/\.(mid|midi|kar)$/.test(nm))s=parseMidi(buf);
  else if(hs.startsWith('80,75'))s=parseXml(await unzipMxl(buf));
  else{const enc=h[0]===255&&h[1]===254?'utf-16le':h[0]===254&&h[1]===255?'utf-16be':'utf-8';s=parseXml(new TextDecoder(enc).decode(buf))}
  if(!s.title)s.title=file.name.replace(/\.[^.]+$/,'');
  setSong(s);
 }catch(err){msg((err&&err.message)||'Couldn’t read that file.',1)}
}
function setSong(s){
 song=s;
 const re={cello:/cello|violoncell|vc/i,bass:/bass|contrabass|kontrabass|cb/i,guitar:/guitar|gtr|git/i,violin:/violin|vln|vl\b|vn\b/i,viola:/viola|vla\b|bratsche/i,altosax:/alto\s*sax|a\.?\s*sax|saxophone|sax/i,trumpet:/trumpet|tromba|tpt|cornet/i}[inst.id];
 let best=s.parts.findIndex(p=>re.test(p.name));if(best<0)best=0;
 $('part').innerHTML=s.parts.map((p,i)=>`<option value="${i}">${esc(p.name)} (${p.notes.length})</option>`).join('');
 $('part').value=best;$('part').hidden=s.parts.length<2||s.title==='Demo'; /* only a file with several parts gets the part chooser */
 rebuild();
}
function demo(){
 try{PATH.step=null}catch(_){}
 setSong({title:'Demo',parts:[
  {name:'Ode to Joy (Beethoven) in D',notes:demoNotes(inst,'ode'),dyn:[{k:'dyn',q:0,v:'p'},{k:'wedge',q:4,q1:7.9,v:'cresc'},{k:'dyn',q:8,v:'mf'},{k:'dyn',q:16,v:'f'},{k:'wedge',q:24,q1:30,v:'dim'},{k:'dyn',q:28,v:'p'}]}, /* demo dynamics, added so the phrasing check has markings to compare with */
  {name:'D major scale, two octaves',notes:demoNotes(inst,'scale')}],measures:buildMeasures(32,[{q:0,beats:4,bt:4}],[{q:0,fifths:2}])});
}

