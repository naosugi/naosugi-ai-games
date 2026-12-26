const $=id=>document.getElementById(id),wait=ms=>new Promise(r=>setTimeout(r,ms));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const IMG={};for(const k in SPR){IMG[k]=new Image();IMG[k].src=SPR[k];}
const img=(k,cls='')=>`<img src="${SPR[k]}" alt="" class="${cls}">`;
/* ---- 音 ---- */
let ac;
function tone(f,d=.12,type='square',v=.06,at=0,to){if(!save.snd)return;try{ac=ac||new(window.AudioContext||webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d);}catch(e){}}
const NOTE=[523,587,659,784,880,1047,1175,1319,1568];
/* ---- 背景（小さく描いて大きく見せる） ---- */
const TH={savanna:['#6cc3e8','#ffe6a3','#d9a441','#b97f2f','#8b5a22'],dusk:['#e8663c','#ffc766','#b5672c','#8a4722','#5d2e1a'],river:['#7fd0e0','#e6f5c0','#7fae4a','#4f8a4a','#2f7f9a','#2f5f3a'],dino:['#7d5a9e','#ffb27a','#5c7a4a','#3f5d40','#2c4230']};
function paintBg(th){const cv=$('bg'),k=4,w=cv.width=Math.ceil(innerWidth/k),h=cv.height=Math.ceil(innerHeight/k),x=cv.getContext('2d'),p=TH[th],hz=Math.round(h*.62);
  const n=9;for(let i=0;i<n;i++){x.fillStyle=`color-mix(in srgb,${p[1]} ${i*100/(n-1)}%,${p[0]})`;x.fillRect(0,Math.round(hz*i/n),w,hz);}
  x.fillStyle='#fff4c4';const sx=Math.round(w*.76),sy=Math.round(hz*.62),R=12;for(let y=-R;y<=R;y++){const q=Math.round(Math.sqrt(R*R-y*y));x.fillRect(sx-q,sy+y,q*2,1);}
  for(let l=0;l<3;l++){x.fillStyle=p[2+l];for(let i=0;i<w;i++){const y=hz+l*h*.13+Math.sin(i/(19-l*4)+l*2)*(4-l)+Math.sin(i/7+l)*1.2;x.fillRect(i,Math.round(y),1,h);}}
  const tree=(tx,ty,s)=>{x.fillStyle=p[5]||p[4];x.fillRect(tx,ty-14*s,Math.ceil(2*s),14*s);if(th==='dino'){for(const[a,b]of[[-7,2],[-5,0],[0,-2],[5,0],[7,2]])x.fillRect(tx+a*s-2*s,ty-14*s+b*s,5*s,2*s);}
    else{x.fillRect(tx-10*s,ty-16*s,22*s,3*s);x.fillRect(tx-7*s,ty-19*s,16*s,3*s);}};
  tree(Math.round(w*.16),hz+4,1.5);tree(Math.round(w*.9),hz+2,1);if(w>150){tree(Math.round(w*.35),hz+2,1);tree(Math.round(w*.05),hz+9,2);}
  if(th==='river'){x.fillStyle='#bfe9ee';for(let i=0;i<26;i++)x.fillRect((i*37)%w,Math.round(h*.9)+(i*13)%Math.ceil(h*.1),7,1);}}

function rr(x,X,Y,w,h,r){x.beginPath();x.roundRect(X,Y,w,h,r);}
