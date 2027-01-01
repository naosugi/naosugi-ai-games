// ===== 車をQRで送る・受け取る =====
// QRの中身は、公開ページのURL＋車コード。スマホのカメラで読むと、そのままゲームが開いて車が届く。
// ゲームの中に読み取り機能を作らないのは、カメラの許可がいらず、iPhoneでもAndroidでも同じ手順になるため
const HOME='https://naosugi.github.io/naosugi-ai-games/games/butsukari/';
const nameOK=t=>(t||'').replace(/[<>&"'`\\\s]/g,'').slice(0,12),carURL=x=>HOME+'#c='+enc(x)+(nameOK(A.nm)?'&n='+encodeURIComponent(nameOK(A.nm)):'');
// 貼られた物が、リンクでも車コードだけでも読む
function readCar(t){const m=/GSN[12]-[0-9A-Za-z]+/.exec(t||'');if(!m||!dec(m[0]))return null;let n='';const k=/[#&]n=([^&\s]*)/.exec(t);if(k)try{n=decodeURIComponent(k[1])}catch(e){}return{c:m[0],n:nameOK(n)||'友だちの車'}}
const pal=c=>(A.pals||[]).find(p=>p.c===c);
function keep(x){A.pals=[x,...(A.pals||[]).filter(p=>p.c!==x.c)].slice(0,20);store()}
function share(){save();const it=[],add=(n,x)=>it.push({n,d:sound(x)?'切り札：'+SPECIALS[x.sp].n:'まだ組み立て途中です',car:x.car,no:!sound(x),f:()=>showQR(x,n)});it.push({sec:'フリー対戦用の車'});A.free.slots.forEach((x,i)=>add('フリー'+'ABC'[i],x));A.st.forEach((s,k)=>{if(s){it.push({sec:`ストーリーのセーブ${k+1}の車`});s.slots.forEach((x,i)=>add(slotName(i),x))}});
 it.push({sec:'QRが読めない時'},{n:'もらったリンクを貼る',d:'リンクや車コードの文字から、車を受け取る',f:()=>paste()});sheet('どの車を送る？',it)}
function showQR(x,n){const e=$('sheet'),b=e.querySelector('.body');e.querySelector('h2').textContent=n+'を送る';b.innerHTML=`<div class="qrw"><canvas id="qc"></canvas><div><b>相手のスマホのカメラで、読み取ってもらってください。</b><br>ゲームが開いて、この車が届きます。<label>名前（なくてもよい）<input id="qn" maxlength="12" autocomplete="off" placeholder="例：ドリル大王"></label></div></div><div class="row"><button id="qs">リンクを送る</button></div>`;
 const q=$('qn');q.value=A.nm||'';const go=()=>{const c=$('qc'),k=qrcode(0,'L');k.addData(carURL(x));k.make();const N=k.getModuleCount()+8,z=Math.max(4,Math.floor(720/N));c.width=c.height=N*z;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#000';for(let r=0;r<N-8;r++)for(let i=0;i<N-8;i++)if(k.isDark(r,i))g.fillRect((i+4)*z,(r+4)*z,z,z)};go();
 q.oninput=()=>{A.nm=nameOK(q.value);store();go()};
 const s=$('qs');s.onclick=async()=>{SE.tap();const u=carURL(x);if(navigator.share)try{await navigator.share({title:'ぶつカーり',text:`「${nameOK(A.nm)||'ぶつカーり'}」と勝負しよう！`,url:u});return}catch(err){if(err&&err.name==='AbortError')return}
  let ok=false;try{await navigator.clipboard.writeText(u);ok=true}catch(err){const t=document.createElement('textarea');t.value=u;b.append(t);t.select();try{ok=document.execCommand('copy')}catch(z){}if(ok)t.remove()}s.textContent=ok?'リンクをコピーしました':'下の文字を、長押しでコピーしてください'};e.classList.add('show');b.scrollTop=0}
function paste(cb){const e=$('sheet');e.querySelector('h2').textContent='車を受け取る';e.querySelector('.body').innerHTML='<div>QRは、スマホのカメラで読むだけで届きます。リンクや車コードの文字をもらった時は、ここに貼ってください。</div><textarea id="k2"></textarea><div class="row"><button id="kf" class="main">受け取る</button></div><div id="km" class="warn"></div>';
 $('kf').onclick=()=>{const x=readCar($('k2').value);if(!x){SE.no();$('km').textContent='車を読み取れません。全部コピーできているか確かめてください';return}keep(x);SE.open(true);if(cb)cb(x);else arrive(x)};e.classList.add('show')}
// 車が届いた時。届いた車は「友だちの車」に残るので、ここで決めなくてもよい
function arrive(x){const c=dec(x.c),s=S;S=A.free;const l=lack(c.car);S=s;sheet(`「${x.n}」が届いた！`,[{n:x.n,d:'切り札：'+SPECIALS[c.sp].n+'<br>'+[...new Set(c.car.map(pid))].filter(t=>!FREE.includes(t)).map(short).join('・'),car:c.car,team:1},
 {n:'この車と対戦する ▶',d:'自分の車をえらんで、コンピュータが動かすこの車と戦う',on:true,f:()=>{stop();Object.assign(A.fr,{how:'own',who:'cpu',rule:'one'});A.fr.foe[0]='k'+x.c;store();openFree()}},
 {n:'自分の車庫に入れる',d:l.length?'足りない部品があります：'+l.join('、'):'フリー対戦用の車として、自由に作りかえられる',no:l.length>0,f:()=>sheet('どこに入れる？（前の車は消えます）',A.free.slots.map((y,i)=>({n:'フリー'+'ABC'[i],d:'切り札：'+SPECIALS[y.sp].n,car:y.car,f:()=>{stop();A.free.slots[i]={car:clone(c.car),sp:c.sp};A.free.cur=i;freeGarage();note=`「${x.n}」を入れました`;draw()}})))},
 {sec:'届いた車は、フリー対戦の「友だちの車」に残ります'}])}
function fromLink(){const x=readCar(location.hash);if(!/^#c=/.test(location.hash))return;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}if(run&&!Q.demo)stop();if(scr!=='title')openTitle();if(!x)return sheet('車を読み取れませんでした',[{n:'とじる',d:'QRを、もう一度読み取ってみてください',f:()=>{}}]);keep(x);arrive(x)}
addEventListener('hashchange',fromLink);
