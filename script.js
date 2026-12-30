const $=id=>document.getElementById(id),c=$('c'),g=c.getContext('2d');
const audio=new Audio();audio.loop=true;
let lp,level=0,ac,an,data,demo=false,pulse=0,avg=0,last=0,z=0,prev=0,nextKick=0,paused=false;
const colors=['#ff3fc4','#ff5a5a','#8b5cff','#ff3fc4','#ffd45a','#5a6bff'];
const stars=Array.from({length:140},()=>[Math.random()*6.283,Math.random()]);
const isScreen=location.hash==='#chieu';let proj=null;
if(isScreen){
$('bar').remove();document.title='Màn hình chiếu';c.style.cursor='none';
addEventListener('message',e=>{if(e.source===window.opener&&e.data){if(e.data.hit)pulse=1;paused=e.data.paused;setTheme(e.data.theme)}});
c.ondblclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()};
}else $('w').onclick=()=>{proj=window.open(location.href.split('#')[0]+'#chieu','chieu','popup,width=960,height=540');if(!proj)$('msg').textContent='Trình duyệt chặn cửa sổ mới, hãy cho phép popup rồi bấm lại'};
function init(){if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();an=ac.createAnalyser();an.fftSize=1024;data=new Float32Array(an.fftSize);lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=150;lp.connect(an);const src=ac.createMediaElementSource(audio);src.connect(lp);src.connect(ac.destination)}ac.resume()}
if(!isScreen)$('f').onchange=e=>{const file=e.target.files[0];if(!file)return;init();grid=null;beat=null;demo=false;paused=false;$('p').textContent='Tạm dừng';audio.src=URL.createObjectURL(file);audio.play().then(()=>analyze(file)).catch(()=>$('msg').textContent='Không phát được file này, thử file MP3 khác')};
if(!isScreen)$('d').onclick=()=>{init();audio.pause();demo=true;paused=false;$('p').textContent='Tạm dừng';nextKick=ac.currentTime;$('msg').textContent='Đang chạy nhịp demo 120 BPM'};
if(!isScreen)$('p').onclick=()=>{paused=!paused;$('p').textContent=paused?'Phát tiếp':'Tạm dừng';if(paused){audio.pause();ac&&ac.suspend()}else{ac&&ac.resume();if(!demo&&audio.src)audio.play()}};
if(!isScreen)$('s').onclick=e=>{e.stopPropagation();$('bar').classList.add('hide')};
if(!isScreen)c.onclick=()=>$('bar').classList.remove('hide');
if(!isScreen)$('fs').onclick=()=>{const el=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else if(el.requestFullscreen)el.requestFullscreen().catch(()=>{});else $('msg').textContent='Máy này không hỗ trợ toàn màn hình'};
function kick(t){const o=ac.createOscillator(),v=ac.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(45,t+.15);v.gain.setValueAtTime(.8,t);v.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(v);v.connect(lp);v.connect(ac.destination);o.start(t);o.stop(t+.26)}
function heart(x,y,s){g.beginPath();g.moveTo(x,y-s*.45);g.bezierCurveTo(x+s*.45,y-s*1.05,x+s*1.35,y-s*.35,x,y+s*.85);g.bezierCurveTo(x-s*1.35,y-s*.35,x-s*.45,y-s*1.05,x,y-s*.45);g.stroke()}
function draw(now){
const dt=Math.min((now-prev)/1000,.05);prev=now;
const r=devicePixelRatio>1?1.5:1,W=innerWidth,H=innerHeight;
if(c.width!==Math.round(W*r)||c.height!==Math.round(H*r)){c.width=W*r;c.height=H*r}
g.setTransform(r,0,0,r,0,0);
pulse*=Math.pow(.02,dt);
if(!paused)z+=dt*(.5+pulse*2);
const x=W/2,y=H*.46,max=Math.max(W,H)*1.1;
g.globalCompositeOperation='source-over';g.fillStyle='rgba(28,5,24,.55)';g.fillRect(0,0,W,H);
g.globalCompositeOperation='lighter';
g.strokeStyle='#ffb3e655';g.lineWidth=1;
for(const [a,o] of stars){const d=((o+z*.25)%1)**2*max,l=d*(.04+pulse*.08);g.beginPath();g.moveTo(x+Math.cos(a)*d,y+Math.sin(a)*d);g.lineTo(x+Math.cos(a)*(d+l),y+Math.sin(a)*(d+l));g.stroke()}
const N=12,base=Math.floor(z),f=z-base;
for(let i=0;i<N;i++){const k=(i+f)/N,s=max*k*k*k+12+pulse*26*k;
g.strokeStyle=colors[((i-base)%6+6)%6];
for(const [w,a] of [[14,.12],[6,.3],[2,1]]){g.lineWidth=w*(.3+k)*(1+pulse*.6);g.globalAlpha=a*Math.min(1,k*5);heart(x,y,s)}}
g.globalAlpha=1;
requestAnimationFrame(draw)}
requestAnimationFrame(draw);

function listen(){
const now=performance.now();let hit=false;
if(demo&&!paused&&ac){if(nextKick<ac.currentTime)nextKick=ac.currentTime;while(nextKick<ac.currentTime+.1){kick(nextKick);nextKick+=.5}}
if(grid&&!demo&&!paused){const k=Math.floor((audio.currentTime-grid.phase)/grid.period);if(k!==beat){beat=k;pulse=1;hit=true;if(grid.strong[k])nextColor()}}
else if(an&&!paused){an.getFloatTimeDomainData(data);let sum=0;for(const v of data)sum+=v*v;
const now2=Math.sqrt(sum/data.length),rise=Math.max(0,now2-level);level=now2;
if(rise>Math.max(avg*2,.012)&&now-last>250){pulse=1;last=now;hit=true;if(rise>avg*4)nextColor()}avg+=(rise-avg)*.03}
if(proj&&!proj.closed)proj.postMessage({hit,paused,theme},'*')}
if(!isScreen){
try{new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),30)']))).onmessage=listen}
catch(e){setInterval(listen,30)}}

let grid=null,beat=null;
function findGrid(x,sr){
const h=512,n=Math.floor(x.length/h),o=new Float32Array(n);let prevE=0;
for(let i=0;i<n;i++){let sum=0;for(let j=i*h;j<(i+1)*h;j++)sum+=x[j]*x[j];const e=Math.log1p(100*Math.sqrt(sum/h));o[i]=i?Math.max(0,e-prevE):0;prevE=e}
let best={score:0};
for(let bpm=70;bpm<160;bpm+=.05){const p=60/bpm*sr/h,s=new Float64Array(48),m=new Float64Array(48);
for(let i=0;i<n;i++){const b=((i%p)/p*48)|0;s[b]+=o[i];m[b]++}
const v=Array.from(s,(a,i)=>a/(m[i]||1)),mean=v.reduce((a,b)=>a+b)/48||1;
for(let k=0;k<48;k++){const score=(v[k]+.5*(v[(k+47)%48]+v[(k+1)%48]))/mean;if(score>best.score)best={score,bpm,period:60/bpm,phase:k/48*60/bpm}}}
const at=[];for(let t=best.phase;t*sr/h<n;t+=best.period){const i=Math.round(t*sr/h);let m=0;for(let j=Math.max(0,i-5);j<Math.min(n,i+6);j++)m=Math.max(m,o[j]);at.push(m)}
const limit=[...at].sort((a,b)=>a-b)[Math.floor(at.length*.85)];best.strong=at.map(v=>v>limit);
return best}
async function analyze(file){
$('msg').textContent='Đang dò nhịp…';const src=audio.src;
try{const buf=await ac.decodeAudioData(await file.arrayBuffer());if(src!==audio.src)return;
grid=findGrid(buf.getChannelData(0),buf.sampleRate);$('msg').textContent=file.name+' ('+Math.round(grid.bpm)+' BPM). Lệch nhịp thì bấm Gõ nhịp đúng lúc trống đánh'}
catch(e){$('msg').textContent=file.name+' (không dò được BPM, đang nghe trực tiếp)'}}
if(!isScreen)$('t').onclick=()=>{if(grid){grid.phase=audio.currentTime%grid.period;beat=null}};

var theme=0;
function setTheme(n){const t=[['#ff3fc4','#ff5a5a','#8b5cff','#ff3fc4','#ffd45a','#5a6bff'],['#ff3fc4','#ff8ad8','#ff2e7e'],['#2ee6ff','#3f7bff','#7affd4'],['#ffd45a','#ff8a2a','#ff5a3a'],['#8b5cff','#c46bff','#5a6bff']][n];theme=n;for(let i=0;i<6;i++)colors[i]=t[i%t.length]}
if(!isScreen){
const clock=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0');let dragging=false;
$('col').onchange=e=>setTheme(+e.target.value);
$('seek').oninput=e=>{dragging=true;if(audio.duration){audio.currentTime=e.target.value/1000*audio.duration;beat=null;$('time').textContent=clock(audio.currentTime)}};
$('seek').onchange=()=>dragging=false;
audio.ontimeupdate=()=>{if(!dragging&&audio.duration){$('seek').value=audio.currentTime/audio.duration*1000;$('time').textContent=clock(audio.currentTime)}};
}

var changed=0;
function nextColor(){const now=performance.now();if(!$('auto').checked||now-changed<2000)return;changed=now;setTheme((theme+1)%5);$('col').value=theme}
