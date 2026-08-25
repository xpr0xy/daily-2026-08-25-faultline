import{DEFAULT_STATE,PRESETS,renderPCM,encodeWav,recipeJSON,parseRecipe}from'./audio.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let state=structuredClone(DEFAULT_STATE),audioCtx=null,source=null,active=-1;
const canvas=$('#fault'),ctx=canvas.getContext('2d'),notes=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
for(let n=24;n<=60;n++)$('#root').add(new Option(`${notes[n%12]}${Math.floor(n/12)-1}`,n));
function sync(){for(const k of['root','duration','strike','shell','rupture','drive','width'])$(`#${k}`).value=state[k];for(const k of['duration','strike','shell','rupture','drive','width'])$(`#${k}-out`).textContent=k==='duration'?`${state[k].toFixed(2)}s`:Math.round(state[k]*100);$('#duration-readout').textContent=`${state.duration.toFixed(2)} SEC`;draw();}
function changed(){draw();$('#message').textContent='material changed · exact render armed.';}
for(const k of['duration','strike','shell','rupture','drive','width'])$(`#${k}`).oninput=e=>{state[k]=+e.target.value;$(`#${k}-out`).textContent=k==='duration'?`${state[k].toFixed(2)}s`:Math.round(state[k]*100);if(k==='duration')$('#duration-readout').textContent=`${state.duration.toFixed(2)} SEC`;changed();};
$('#root').oninput=e=>{state.root=+e.target.value;changed();};
$$('[data-preset]').forEach(b=>b.onclick=()=>{state=structuredClone(PRESETS[b.dataset.preset]);sync();changed();});
function buffer(r){const b=audioCtx.createBuffer(2,r.left.length,r.sampleRate);b.copyToChannel(r.left,0);b.copyToChannel(r.right,1);return b;}
async function trigger(){stop();audioCtx??=new AudioContext();await audioCtx.resume();source=audioCtx.createBufferSource();source.buffer=buffer(renderPCM(state,{raw:$('#raw').getAttribute('aria-pressed')==='true'}));source.connect(audioCtx.destination);source.onended=()=>{source=null;$('#stop').disabled=true;$('#trigger').disabled=false;$('#status').textContent='ARMED';};source.start();$('#stop').disabled=false;$('#trigger').disabled=true;$('#status').textContent='FIRING';}
function stop(){if(source){source.onended=null;try{source.stop();source.disconnect();}catch{}source=null;}$('#stop').disabled=true;$('#trigger').disabled=false;$('#status').textContent='ARMED';}
$('#trigger').onclick=trigger;$('#stop').onclick=stop;
$('#raw').onpointerdown=()=>{$('#raw').setAttribute('aria-pressed','true');trigger();};for(const ev of['pointerup','pointercancel','pointerleave'])$('#raw').addEventListener(ev,()=>{$('#raw').setAttribute('aria-pressed','false');});
function download(bytes,name,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
$('#export').onclick=()=>{const b=encodeWav(renderPCM(state));download(b,'faultline-impact.wav','audio/wav');$('#message').textContent=`printed ${b.length.toLocaleString()} bytes · stereo 48k wav.`;};
$('#save-recipe').onclick=()=>download(new TextEncoder().encode(recipeJSON(state)),'faultline-recipe.json','application/json');
$('#load-recipe').onchange=async e=>{try{state=parseRecipe(await e.target.files[0].text());sync();changed();$('#message').textContent='recipe loaded.';}catch(err){$('#message').textContent=`recipe rejected: ${err.message}`;}e.target.value='';};
$('#rack-toggle').onclick=()=>{const open=$('#rack-toggle').getAttribute('aria-expanded')==='true';$('#rack-toggle').setAttribute('aria-expanded',String(!open));$('#rack-toggle').textContent=open?'OPEN':'CLOSE';$('#rack-body').classList.toggle('open',!open);};
function geom(){const r=canvas.getBoundingClientRect();return{r,sx:canvas.width/r.width,sy:canvas.height/r.height};}
function points(){return state.curve.map((v,i)=>[55+i*(canvas.width-110)/11,42+(1-v)*(canvas.height-105)]);}
function pick(e){const g=geom(),x=(e.clientX-g.r.left)*g.sx,y=(e.clientY-g.r.top)*g.sy;let hit=-1,d=32;points().forEach((p,i)=>{const q=Math.hypot(x-p[0],y-p[1]);if(q<d){d=q;hit=i;}});return hit;}
function move(e){const g=geom(),y=(e.clientY-g.r.top)*g.sy;state.curve[active]=Math.max(0,Math.min(1,1-(y-42)/(canvas.height-105)));changed();}
canvas.onpointerdown=e=>{active=pick(e);if(active<0)return;canvas.setPointerCapture(e.pointerId);move(e);};canvas.onpointermove=e=>{if(active>=0)move(e);};canvas.onpointerup=canvas.onpointercancel=()=>active=-1;
function draw(){const W=canvas.width,H=canvas.height,pts=points();ctx.clearRect(0,0,W,H);ctx.fillStyle='#24211d';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#4e493f';ctx.lineWidth=1;for(let i=0;i<6;i++){const y=42+i*(H-105)/5;ctx.beginPath();ctx.moveTo(55,y);ctx.lineTo(W-55,y);ctx.stroke();}ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.lineTo(W-55,H-40);ctx.lineTo(55,H-40);ctx.closePath();ctx.fillStyle='#ff4f24';ctx.fill();ctx.strokeStyle='#f6efe0';ctx.lineWidth=4;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();pts.forEach((p,i)=>{ctx.fillStyle=i===active?'#2470ff':'#24211d';ctx.strokeStyle='#f6efe0';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p[0],p[1],13,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#f6efe0';ctx.font='700 10px monospace';ctx.textAlign='center';ctx.fillText(String(i+1).padStart(2,'0'),p[0],p[1]+4);});}
window.__FAULTLINE__={getState:()=>structuredClone(state),render:()=>encodeWav(renderPCM(state)),isPlaying:()=>!!source,setPoint:(i,v)=>{state.curve[i]=v;changed();}};sync();
