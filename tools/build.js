#!/usr/bin/env node
/* Strings Coach: build the single-file page from the modules.
   node tools/build.js <srcDir> <out.html> [--check page.html]
   Joins the files listed in <srcDir>/build.json, in order, with nothing added. Then parses every inline script
   (acorn) so a broken module is caught before publishing. --check compares the result byte for byte with a page. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
let acorn=null;for(const p of ['acorn','/opt/node-tools/node_modules/acorn']){try{acorn=require(p);break}catch(_){}}
const a=process.argv.slice(2);const ci=a.indexOf('--check');const check=ci>=0?a.splice(ci,2)[1]:null;const [srcDir,out]=a;
if(!srcDir||!out){console.error('usage: node tools/build.js srcDir out.html [--check page.html]');process.exit(1)}
const m=JSON.parse(fs.readFileSync(path.join(srcDir,'build.json'),'utf8'));
/* a module file that build.json doesn't list is never built: say so */
const listed=new Set(m.parts.map(f=>path.normalize(f)));
for(const g of fs.readdirSync(srcDir,{withFileTypes:true}))if(g.isDirectory())for(const f of fs.readdirSync(path.join(srcDir,g.name))){const r=path.normalize(path.join(g.name,f));if(!listed.has(r))console.warn('not in build.json, so not built: '+r)}
const html=m.parts.map(f=>fs.readFileSync(path.join(srcDir,f),'utf8')).join('');
fs.writeFileSync(out,html);
const sha=crypto.createHash('sha256').update(html).digest('hex');
console.log('built '+out+': '+Buffer.byteLength(html)+' bytes, sha256 '+sha);
let bad=0;
if(acorn){const re=/<script\b([^>]*)>/gi;let mm,k=0;const low=html.toLowerCase();
 while((mm=re.exec(html))){const cs=mm.index+mm[0].length,ce=low.indexOf('</script',cs);if(/\bsrc=/.test(mm[1])||/type=["']?(module|application\/json|text\/template)/i.test(mm[1])){re.lastIndex=ce;continue}
  const js=html.slice(cs,ce);k++;try{acorn.parse(js,{ecmaVersion:'latest'})}catch(e){bad++;const ln=html.slice(0,cs).split('\n').length+e.loc.line-1;console.error('script '+k+' does not parse: '+e.message+' (page line '+ln+')')}re.lastIndex=ce}
 console.log(k+' inline scripts parsed, '+bad+' with errors')}
else console.log('acorn not found: scripts not parsed');
if(check){const ref=fs.readFileSync(check);const same=Buffer.compare(ref,Buffer.from(html,'utf8'))===0;console.log('same as '+path.basename(check)+': '+same);if(!same)process.exitCode=2}
if(bad)process.exitCode=1;
