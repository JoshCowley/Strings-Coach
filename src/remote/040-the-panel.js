/* ---------- the panel ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
#rlpanel{z-index:58}#rlpanel .rlsec{max-width:80ch}#rlpanel .rlsec[hidden]{display:none}
#rlpanel .rlnote{border-left:3px solid var(--acc);background:var(--bg);padding:8px 12px;border-radius:0 8px 8px 0;margin:10px 0}
#rlpanel .rlrow{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin:8px 0}
#rlpanel .rlrow label{display:flex;flex-direction:column;gap:3px;font-size:13px;color:var(--mute)}
#rlpanel select,#rlpanel input[type=number],#rlpanel input[type=text]{min-height:40px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);padding:6px 8px;font:400 15px Inter,system-ui,sans-serif}
#rlpanel input[type=text].rlcode{font:600 18px 'IBM Plex Mono',monospace;letter-spacing:.03em;width:15ch}
#rlpanel .rlbig{font:600 clamp(26px,5vw,44px)/1.15 Inter,system-ui,sans-serif;margin:10px 0 2px}
#rlpanel .rlbeat{display:flex;gap:8px;margin:8px 0}#rlpanel .rlbeat i{width:22px;height:22px;border-radius:50%;border:2px solid var(--line);display:block}
#rlpanel .rlbeat i.on{background:var(--acc);border-color:var(--acc)}
#rlpanel .rlstage{border:1px solid var(--line);border-radius:12px;padding:12px 16px;margin:10px 0;background:var(--bg)}
#rlpanel .rlstage.T{border-color:#2b6cb0}#rlpanel .rlstage.S{border-color:#2f7d4f}
#rlpanel table{border-collapse:collapse;margin:6px 0}#rlpanel td,#rlpanel th{border-bottom:1px solid var(--line);padding:4px 10px;text-align:left;font-size:14px}
#rlpanel .rlres{font:600 20px Inter,system-ui,sans-serif;margin:6px 0}
#rlpanel ol li,#rlpanel ul li{margin:3px 0}
#rlpanel .rlapps{margin:6px 0}#rlpanel .small a{color:var(--acc)}
#rlpanel .rltk{list-style:none;padding:0}#rlpanel .rltk li{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;border-bottom:1px solid var(--line);padding:6px 0}
#rlpanel .rltk li span{flex:1 1 220px}
#rlmini{position:fixed;z-index:57;right:12px;bottom:12px;background:var(--card);border:1px solid var(--line);border-radius:10px;box-shadow:0 8px 20px rgba(0,0,0,.16);padding:8px 10px;display:flex;gap:10px;align-items:center;font:600 15px Inter,system-ui,sans-serif}
#rlmini[hidden]{display:none}#rlmini button{min-height:36px}
.rlmenu{display:flex;flex-wrap:wrap;gap:6px 8px}
</style>`);

const SECS=[['setup','Set up the call'],['lag','Lag check'],['play','Play along on a call'],['rec','Record and send']];
document.body.insertAdjacentHTML('beforeend',`<aside class="cpanel" id="rlpanel" hidden aria-label="Remote lessons"><div class="cphead">
<div class="seg" role="group" aria-label="Remote lesson tools" id="rltabs">${SECS.map(([k,n])=>`<button type="button" data-rl="${k}" aria-pressed="false">${n}</button>`).join('')}</div>
<button type="button" id="rlX" aria-label="Close remote lessons">✕</button></div><div class="cpin">
${SECS.map(([k])=>`<section class="rlsec" id="remote-${k}" hidden></section>`).join('')}
<p class="small">Nothing in Remote lessons goes over the internet by itself. Beeps and clicks reach the other person only as sound through your call, and recordings stay on this device until you save the file and choose to send it.</p>
</div></aside><div id="rlmini" hidden role="status" aria-live="polite"><span id="rlminiT"></span><button type="button" data-rla="open">Open</button><button type="button" data-rla="clkstop">Stop</button></div>`);

const UI={sec:'setup',back:null};
const role=()=>roleNow();
function rolePick(){const r=role();return`<div class="rlrow"><span>I’m the</span><div class="seg" role="group" aria-label="Who is using this device">${['student','teacher'].map(k=>`<button type="button" data-rlrole="${k}" aria-pressed="${r===k}">${k==='student'?'Student':'Teacher'}</button>`).join('')}</div></div>`}

const APPS={
 zoom:{n:'Zoom',steps:['Zoom app: Settings (gear) → Audio. Under <b>Microphone modes</b>, tick <b>Original sound for musicians</b>.','In a meeting: the up arrow next to the microphone → <b>Original sound for musicians</b>. It stays on for later meetings.','This turns off Zoom’s echo cancellation and audio clean-up, so use headphones while you play.'],src:['https://teamdynamix.umich.edu/TDClient/30/Portal/KB/Article/1316/Zoom-Enabling-Original-Sound-Music-and-Professional-Audio-Settings','University of Michigan: Zoom Original sound']},
 teams:{n:'Teams',steps:['In the meeting: the arrow next to <b>Mic</b> → <b>More audio settings</b> → turn on <b>High fidelity music mode</b>.','Microsoft suggests a good external microphone or headphones, and advises against Bluetooth headsets.','Not available in Teams live events or with spatial audio on.'],src:['https://support.microsoft.com/en-US/teams/notifications-settings/use-high-fidelity-music-mode-to-play-music-in-microsoft-teams','Microsoft: high-fidelity music mode in Teams']},
 meet:{n:'Google Meet',steps:['Before joining: More options (three dots) → Settings → Audio → turn <b>Noise cancellation</b> off.','During the meeting: More options → Settings → Audio → Noise cancellation off.','Meet’s noise cancellation removes sounds that aren’t speech, which can include your instrument.'],src:['https://support.google.com/meet/answer/9919960','Google: filter out noise in Meet']}};
function drawSetup(){const s=R$('remote-setup'),a=APPS[ST.app]||APPS.zoom;
 s.innerHTML=`<h2>Set up the call</h2>
<p>A video call always has some delay, often more than musicians can play together through. These settings make the instrument sound clearer; the other tabs work around the delay.</p>
<h3>Music settings in your call app</h3><div class="seg rlapps" role="group" aria-label="Call app">${Object.entries(APPS).map(([k,v])=>`<button type="button" data-rlapp="${k}" aria-pressed="${ST.app===k}">${v.n}</button>`).join('')}</div>
<ol>${a.steps.map(x=>`<li>${x}</li>`).join('')}</ol><p class="small">Source: <a href="${a.src[0]}" target="_blank" rel="noopener">${a.src[1]}</a>. Menus move between versions of the app.</p>
<h3>For both of you</h3><ul>
<li>Wired headphones while playing, so the call doesn’t pick up the other person’s sound and the coach’s clicks. Speakers only for the lag check.</li>
<li>A wired internet connection if you can, and close other apps that use the internet.</li>
<li>Put the device where the teacher can see both hands and the bow.</li></ul>
<h3>Lesson habits that work with the delay</h3><ul>
<li><b>Keep the beat in the student’s room.</b> The metronome or backing track plays on the student’s device, and the student counts themselves in.</li>
<li><b>Take turns.</b> Teacher plays a phrase, then the student answers: call and response, not playing together. The <a href="#remote-play">lesson clock</a> keeps the turns.</li>
<li><b>Don’t play or talk over the student.</b> Online it interrupts rather than guides. Say exactly where to start and stop, then let them play.</li>
<li><b>Record the hard bits.</b> When the call is choppy, the student records the passage here and sends the file through your school’s usual app; it has no lag and no call noise (<a href="#remote-rec">Record and send</a>).</li>
<li><b>Mix it up.</b> Share the score on screen, use the chat for written notes, and switch between playing, listening and talking.</li></ul>
<p class="small">Habits drawn from <a href="https://resources.trinitycollege.com/teachers/music/dealing-with-latency" target="_blank" rel="noopener">Trinity College London: dealing with latency</a> and <a href="https://www.musicandpractice.org/volume-6/the-potential-of-videoconferencing-and-low-latency-technology-for-instrumental-teaching/" target="_blank" rel="noopener">Music &amp; Practice: videoconferencing and low-latency teaching</a>, which reports musicians playing together comfortably at up to about 35 ms of delay and duos strongly affected beyond 100 ms.</p>`}

