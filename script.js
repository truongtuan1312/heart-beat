const $=id=>document.getElementById(id),c=$('c'),g=c.getContext('2d');
const audio=new Audio();audio.loop=true;
let ac,an,data,demo=false,pulse=0,avg=0,last=0,z=0,prev=0,nextKick=0,paused=false;
const colors=['#ff3fc4','#ff5a5a','#8b5cff','#ff3fc4','#ffd45a','#5a6bff'];
const stars=Array.from({length:140},()=>[Math.random()*6.283,Math.random()]);
const isScreen=location.hash==='#chieu';let proj=null;
if(isScreen){
$('bar').remove();document.title='Màn hình chiếu';c.style.cursor='none';
addEventListener('message',e=>{if(e.source===window.opener&&e.data){pulse=e.data.pulse;z=e.data.z}});
c.ondblclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()};
}else $('w').onclick=()=>{proj=window.open(location.href.split('#')[0]+'#chieu','chieu','popup,width=960,height=540');if(!proj)$('msg').textContent='Trình duyệt chặn cửa sổ mới, hãy cho phép popup rồi bấm lại'};
function init(){if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();an=ac.createAnalyser();an.fftSize=1024;an.smoothingTimeConstant=.4;data=new Uint8Array(an.frequencyBinCount);ac.createMediaElementSource(audio).connect(an);an.connect(ac.destination)}ac.resume()}
if(!isScreen)$('f').onchange=e=>{const file=e.target.files[0];if(!file)return;init();demo=false;paused=false;$('p').textContent='Tạm dừng';audio.src=URL.createObjectURL(file);audio.play().then(()=>$('msg').textContent=file.name).catch(()=>$('msg').textContent='Không phát được file này, thử file MP3 khác')};
if(!isScreen)$('d').onclick=()=>{init();audio.pause();demo=true;paused=false;$('p').textContent='Tạm dừng';nextKick=ac.currentTime;$('msg').textContent='Đang chạy nhịp demo 120 BPM'};
if(!isScreen)$('p').onclick=()=>{paused=!paused;$('p').textContent=paused?'Phát tiếp':'Tạm dừng';if(paused){audio.pause();ac&&ac.suspend()}else{ac&&ac.resume();if(!demo&&audio.src)audio.play()}};
if(!isScreen)$('s').onclick=e=>{e.stopPropagation();$('bar').classList.add('hide')};
if(!isScreen)c.onclick=()=>$('bar').classList.remove('hide');
if(!isScreen)$('fs').onclick=()=>{const el=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else if(el.requestFullscreen)el.requestFullscreen().catch(()=>{});else $('msg').textContent='Máy này không hỗ trợ toàn màn hình'};
function kick(t){const o=ac.createOscillator(),v=ac.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(45,t+.15);v.gain.setValueAtTime(.8,t);v.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(v);v.connect(an);o.start(t);o.stop(t+.26)}
function heart(x,y,s){g.beginPath();g.moveTo(x,y-s*.45);g.bezierCurveTo(x+s*.45,y-s*1.05,x+s*1.35,y-s*.35,x,y+s*.85);g.bezierCurveTo(x-s*1.35,y-s*.35,x-s*.45,y-s*1.05,x,y-s*.45);g.stroke()}
function draw(now){
const dt=Math.min((now-prev)/1000,.05);prev=now;
const r=devicePixelRatio>1?1.5:1,W=innerWidth,H=innerHeight;
if(c.width!==Math.round(W*r)||c.height!==Math.round(H*r)){c.width=W*r;c.height=H*r}
g.setTransform(r,0,0,r,0,0);
if(demo&&!paused&&ac){if(nextKick<ac.currentTime)nextKick=ac.currentTime;while(nextKick<ac.currentTime+.1){kick(nextKick);nextKick+=.5}}
if(an&&!paused){an.getByteFrequencyData(data);let bass=0;for(let i=1;i<5;i++)bass+=data[i]/1020;
if(bass>avg*1.18&&bass>.35&&now-last>250){pulse=1;last=now}avg+=(bass-avg)*.08}
if(!isScreen)pulse*=Math.pow(.02,dt);
if(!paused&&!isScreen)z+=dt*(.5+pulse*2);
if(proj&&!proj.closed)proj.postMessage({pulse,z},'*');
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
