#!/usr/bin/env node
/* Strings Coach: split the single-file page into source modules.
   node tools/split.js <page.html> <srcDir>
   Writes <srcDir>/build.json (the order of the parts) and one file per part. Every part is an exact slice of the page,
   so tools/build.js puts the same bytes back together. Cuts:
   - between the HTML and the contents of every inline <script> or <style> of 2 KB or more;
   - inside the large scripts listed in DEEP, before each section header comment ("/* ----- Title" or "/* ===== Title")
     that sits between two top-level statements (found with acorn, so a cut never lands inside a function or string).
   Re-running it on a newer page rewrites srcDir to match that page (old module files are removed first). */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
let acorn;for(const p of ['acorn','/opt/node-tools/node_modules/acorn']){try{acorn=require(p);break}catch(_){}}
if(!acorn){console.error('acorn is needed (npm i acorn)');process.exit(1)}
const args=process.argv.slice(2);const force=args.includes('--force');const [pagePath,srcDir]=args.filter(a=>a!=='--force');
if(!pagePath||!srcDir){console.error('usage: node tools/split.js page.html srcDir');process.exit(1)}
const page=fs.readFileSync(pagePath,'utf8');
const MIN=2048;
/* scripts split further, found by their first header words; group = folder name */
const DEEP=[
 {re:/^\s*\{\s*\nconst \$=id=>document\.getElementById/,group:'main',extra:[[/^stage\.classList\.toggle\('tall'/,'/* ---------- startup']]},
 {re:/^\s*const HAND_GLB=/,group:'core'},
 {re:/^\s*\/\* -+ Chord and double-stop check/,group:'listen'},
 {re:/^\s*\/\* =+ Remote lessons/,group:'remote'}];
/* names for whole inline blocks, by their first words */
const NAMES=[[/Audio setup \(window\.SCAudio\)/,'audio-setup'],[/Menu registry \(window\.SCMenu\)/,'menu-registry'],
 [/Technique guides \(Dec 2026\)/,'technique-guides'],[/Adds figures inside the technique guides/,'technique-diagrams'],[/MARK='sc-backup-last'/,'backup']];
function slug(t){t=t.replace(/^\/\*\s*[-=]+\s*/,'').replace(/\s[-=]{3,}.*$/,'').replace(/\*\/.*$/,'');
 t=t.replace(/\([^)]*\)?/g,' ').replace(/\bwindow\.SC\w+/g,' ').split(/[.;]| -{3,}| ={3,}/)[0];
 const w=t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&|\+/g,' and ').split(/[^a-z0-9]+/).filter(Boolean);
 let o='';for(const x of w){if((o+'-'+x).length>40)break;o=o?o+'-'+x:x}return o||'part'}
/* 1. top level: html text and raw-text element contents */
const segs=[];let i=0,h=0;const low=page.toLowerCase();const tagRe=/<(script|style)\b[^>]*>/gi;
for(;;){tagRe.lastIndex=i;const m=tagRe.exec(page);if(!m)break;const tag=m[1].toLowerCase(),cs=m.index+m[0].length,ce=low.indexOf('</'+tag,cs);
 if(ce<0)throw new Error('unclosed '+tag);if(ce-cs>=MIN){segs.push({kind:'html',a:h,b:cs});segs.push({kind:tag==='script'?'js':'css',a:cs,b:ce,tag:m[0]});h=ce}i=page.indexOf('>',ce)+1}
segs.push({kind:'html',a:h,b:page.length});
/* merge adjacent html (blocks under 2 KB stay inside the HTML) */
const parts=[];for(const s of segs){const p=parts[parts.length-1];if(s.kind==='html'&&p&&p.kind==='html'&&p.b===s.a)p.b=s.b;else if(s.b>s.a||s.kind!=='html')parts.push({...s})}
/* 2. deep split */
function cutsOf(js,extra){const comments=[];const ast=acorn.parse(js,{ecmaVersion:'latest',onComment:comments});let body=ast.body;
 if(body.length===1&&body[0].type==='BlockStatement')body=body[0].body;const gaps=body.map((s,k)=>[k?body[k-1].end:0,s.start]);
 const out=[];for(const c of comments){if(c.type!=='Block')continue;const head=js.slice(c.start,c.start+200);if(!/^\/\* (-{5,}|={5,}) \S/.test(head))continue;
  if(js.lastIndexOf('\n',c.start-1)+1!==c.start)continue;if(!gaps.some(([e,s])=>c.start>=e&&c.end<=s))continue;out.push({at:c.start,title:head.split('\n')[0]})}
 /* extra cuts before a top-level statement that has no header of its own: [regex on its first words, title] */
 for(const [re,title] of extra||[]){const st=body.find(x=>re.test(js.slice(x.start,x.start+200)));if(st&&js.lastIndexOf('\n',st.start-1)+1===st.start)out.push({at:st.start,title})}
 return out.sort((p,q)=>p.at-q.at)}
const files=[];let n={};const used=new Set();
function name(group,k,base,ext){let s=base,j=2;while(used.has(group+'/'+s))s=base+'-'+(j++);used.add(group+'/'+s);return path.join(group,String(k).padStart(3,'0')+'-'+s+'.'+ext)}
let hk=0,ck=0,jk=0;
for(const p of parts){const text=page.slice(p.a,p.b);
 if(p.kind==='html'){files.push({file:name('html',(hk+=10),'page','html'),text});continue}
 if(p.kind==='css'){files.push({file:name('css',(ck+=10),'style','css'),text});continue}
 const deep=DEEP.find(d=>d.re.test(text));
 if(deep){const cuts=cutsOf(text,deep.extra);const at=[0,...cuts.map(c=>c.at).filter(x=>x>0),text.length];const titles=['start',...cuts.filter(c=>c.at>0).map(c=>c.title)];
  if(cuts.length&&cuts[0].at>0&&!text.slice(0,cuts[0].at).trim()){at.splice(1,1);titles.splice(1,1);titles[0]=cuts[0].title} /* nothing before the first header: no start file */
  for(let k=0;k+1<at.length;k++){const t=text.slice(at[k],at[k+1]);const base=k===0&&titles[0]==='start'?(/^\s*const HAND_GLB=/.test(t)?'hand-model-data':deep.group==='main'?'shared-state':'start'):slug(titles[k]);
   files.push({file:name(deep.group,(k+1)*10,base,'js'),text:t})}continue}
 const nm=(NAMES.find(([re])=>re.test(text.slice(0,400)))||[0,'script'])[1];
 files.push({file:name('scripts',(jk+=10),nm,'js'),text})}
/* html fragments are named after the part that follows them */
let hn=0;
for(let k=0;k<files.length;k++){const f=files[k];if(!f.file.startsWith('html'+path.sep)&&!f.file.startsWith('html/'))continue;used.delete('html/'+f.file.split(/[\\/]/)[1].replace(/^\d+-|\.html$/g,''));
 hn+=10;const nx=files[k+1];const base=k===0?'head':nx?'before-'+path.basename(nx.file).replace(/^\d+-|\.\w+$/g,''):'end';f.file=name('html',hn,base,'html')}
/* 3. write. Refuse to throw away module edits that were never built into a page: the modules on disk must still
   build to the page their build.json came from, unless --force */
const mf=srcDir&&path.join(srcDir,'build.json');
if(fs.existsSync(mf)&&!force){const om=JSON.parse(fs.readFileSync(mf,'utf8'));let cur='';try{cur=om.parts.map(f=>fs.readFileSync(path.join(srcDir,f),'utf8')).join('')}catch(_){}
 if(cur!==page&&crypto.createHash('sha256').update(cur).digest('hex')!==om.sha256){ /* fine when the modules build to this page (it was published from them) */console.error('The modules in '+srcDir+' have changes that are not in '+om.from+'. Build and publish them first, or run again with --force to drop them.');process.exit(3)}}
if(fs.existsSync(srcDir)){for(const g of ['html','css','scripts','main','core','listen','remote']){const d=path.join(srcDir,g);if(fs.existsSync(d))for(const f of fs.readdirSync(d))fs.unlinkSync(path.join(d,f))}}
for(const f of files){const fp=path.join(srcDir,f.file);fs.mkdirSync(path.dirname(fp),{recursive:true});fs.writeFileSync(fp,f.text)}
const sha=crypto.createHash('sha256').update(page).digest('hex');
const manifest={what:'Strings Coach page, split into modules. Build with: node tools/build.js '+srcDir+' out.html',from:path.basename(pagePath),sha256:sha,bytes:Buffer.byteLength(page),parts:files.map(f=>f.file)};
fs.writeFileSync(path.join(srcDir,'build.json'),JSON.stringify(manifest,null,1)+'\n');
/* MODULES.md: one line per part, with its size and its first header line, so a reader can find where a feature lives */
const kb=t=>(Buffer.byteLength(t)/1024).toFixed(0)+' KB';
const head=t=>{const m=t.match(/\/\* ?[-=]{3,} ?([^\n]*?)(?: ?[-=]{3,} ?\*\/| ?[-=]{3,}$|\*\/|$)/m);return m?m[1].replace(/\|/g,'/').slice(0,110):''};
const rows=files.map(f=>'| '+f.file.replace(/\\/g,'/')+' | '+kb(f.text)+' | '+head(f.text)+' |');
fs.writeFileSync(path.join(srcDir,'MODULES.md'),'# Strings Coach modules\n\nMade by tools/split.js from '+path.basename(pagePath)+' (sha256 '+sha.slice(0,12)+'…). Order = build order.\n\n| File | Size | First section header |\n| --- | --- | --- |\n'+rows.join('\n')+'\n');
const back=files.map(f=>f.text).join('');console.log(files.length+' parts; rejoins exactly: '+(back===page));
