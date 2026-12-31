/* ---------- audio ---------- */
const RA={ac:null,mic:false,on:[],tapOk:false};
function AC(){if(!RA.ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;RA.ac=new A({latencyHint:'interactive'})}if(RA.ac.state==='suspended')RA.ac.resume().catch(()=>{});return RA.ac}
const TAP=`class T extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(512);this.n=0;this.t=0}process(i){const c=i[0]&&i[0][0];if(c){if(this.n===0)this.t=currentTime;this.b.set(c.subarray(0,512-this.n),this.n);this.n+=c.length;if(this.n>=512){this.port.postMessage({x:this.b,t:this.t},[this.b.buffer]);this.b=new Float32Array(512);this.n=0}}return true}}registerProcessor('sc-rl-tap',T);`;
async function micOn(){if(RA.mic)return true;const ac=AC();if(!ac)throw new Error('noaudio');
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('nomic');
 RA.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}});
 RA.src=ac.createMediaStreamSource(RA.stream);
 const feed=(x,t)=>RA.on.forEach(f=>{try{f(x,t)}catch(e){console.error(e)}});
 try{if(!ac.audioWorklet)throw 0;if(!RA.tapOk){const u=URL.createObjectURL(new Blob([TAP],{type:'application/javascript'}));await ac.audioWorklet.addModule(u);URL.revokeObjectURL(u);RA.tapOk=true}
  RA.tap=new AudioWorkletNode(ac,'sc-rl-tap',{numberOfInputs:1,numberOfOutputs:1,channelCount:1,channelCountMode:'explicit'});RA.tap.port.onmessage=e=>feed(e.data.x,e.data.t)}
 catch(_){const sp=ac.createScriptProcessor(1024,1,1);sp.onaudioprocess=e=>feed(new Float32Array(e.inputBuffer.getChannelData(0)),e.playbackTime-1024/ac.sampleRate);RA.tap=sp}
 RA.sink=ac.createGain();RA.sink.gain.value=0;RA.src.connect(RA.tap);RA.tap.connect(RA.sink);RA.sink.connect(ac.destination);RA.mic=true;return true}
function micOff(){RA.on=[];if(RA.stream)RA.stream.getTracks().forEach(t=>t.stop());try{RA.src&&RA.src.disconnect();RA.tap&&RA.tap.disconnect();RA.sink&&RA.sink.disconnect()}catch(_){}RA.mic=false;RA.stream=null}
function beep(when,f,dur,vol){const ac=RA.ac,o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.connect(g);g.connect(ac.destination);
 const v=vol||.5;g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(v,when+.002);g.gain.setValueAtTime(v,when+dur-.01);g.gain.linearRampToValueAtTime(0,when+dur);o.start(when);o.stop(when+dur+.02)}
function click(when,acc){const ac=RA.ac,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=acc?1500:1000;o.connect(g);g.connect(ac.destination);
 g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(acc?.28:.18,when+.001);g.gain.exponentialRampToValueAtTime(.0005,when+.035);o.start(when);o.stop(when+.05)}
/* this device's own delay (speaker out + microphone in), seconds; an estimate until measured */
function devLat(){if(ST.dev!=null)return{s:ST.dev/1000,est:false};const ac=RA.ac;return{s:((ac&&ac.baseLatency)||0.01)+((ac&&ac.outputLatency)||0.02)+0.01,est:true}}
const micErr=e=>e&&e.name==='NotAllowedError'?'Microphone access was declined. Allow it in the address bar, then try again.':e&&e.name==='NotFoundError'?'No microphone was found.':e&&e.message==='noaudio'?'This browser can’t play sound from the page.':'The microphone couldn’t be opened.';

