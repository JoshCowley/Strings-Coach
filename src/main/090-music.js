/* ---------- Music ---------- */
function msg(t,err){const m=$('msg');m.textContent=t;m.className='msg'+(err?' err':'')}
function written(n){if(inst.wind)return wWritten(n);const m=n.m+inst.wshift,alt=n.alt||0,st=n.step?n:spell(n.m,0);return noteName(st)+(Math.floor((m-(st.alt||0))/12)-1)}
function rebuild(keepT){
 stop();
 const p=song.parts[+$('part').value||0];
 const fit=fitOctave(inst,p.notes,$('oct').value);
 playNotes=fit.notes.slice().sort((a,b)=>a.t-b.t);
 events=toEvents(fit.notes,$('line').value);
 applyFixes();
 sol=solve(inst,events);
 bows=inst.bowed?bowings(events,song.measures):[];bowPlan=planBow();
 dur=playNotes.reduce((a,n)=>Math.max(a,n.t+n.d),0);
 $('seek').max=dur.toFixed(2);
 const moved=playNotes.filter(n=>n.moved).length,dropped=events.filter(e=>e.drop).length,miss=sol.filter(x=>!x).length;
 let t=`${song.title?song.title+' · ':''}${events.length} notes and chords for ${inst.name.toLowerCase()}`;
 if(fit.k)t+=` · moved ${fit.k>0?'up':'down'} ${Math.abs(fit.k)} octave${Math.abs(fit.k)>1?'s':''} to fit`;
 if(moved)t+=` · ${moved} out-of-range note${moved>1?'s':''} moved by an octave`;
 if(dropped)t+=` · ${dropped} chord${dropped>1?'s':''} trimmed`;
 if(miss)t+=` · ${miss} couldn’t be placed`;
 msg(t+'.');
 renderScore();
 setCur(keepT?findEv(off):0,true);
 buildBeats();$('bpm').value=Math.round(baseBpm()*RATE);
}
function isShift(i){const a=sol[i-1],b=sol[i];return a&&b&&!b.allOpen&&!a.allOpen&&(a.fr.p!==b.fr.p||a.fr.kind!==b.fr.kind)}
