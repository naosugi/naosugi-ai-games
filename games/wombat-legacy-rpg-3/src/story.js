// ---- 序章：毒草の 下の 芋 ----
// 葉や 芽に 毒が ある（ジャガイモの 実際の 性質）ので、ウォンバットたちは 毒草として 近よらない。
// 根もとの 芋は、遺跡から こぼれた 本物の 種（花の あとの 実の 種）から 育った もの、という 設定（DESIGN.md 2章）
function prologue(done){
  const names=(()=>{const P=readPrev();return P.length?P[0].names:['ガッシJr','ユーカJr','モフJr'];})();
  const P1=G.hero.name,V1=vilOf('donta'),V2=vilOf('mogu'),P2=V1?V1.name:'ドンタ',P3=V2?V2.name:'モグ';
  const S=[
    {who:'',t:'ユーカリ村の はずれ。\nここには、だれも 近よらない 草が しげっている。'},
    {who:names[1]+'（おばあちゃん）',t:'あの 草の 葉っぱには 毒が あるんだよ。食べたら おなかを こわす。近よっちゃ だめだよ。'},
    {who:P1,t:'…でも この 草、根もとの 土が ふくらんでる。何か 埋まってる みたい。'},
    {who:P1,t:'よーし、ひっぱって みよう！',pull:1},
    {who:'',t:'すぽん！\n根っこに、まるい かたまりが いくつも ついてきた。',reveal:1},
    {who:names[1]+'（おばあちゃん）',t:'これは… 芋だね。葉や 芽や、日に あたって 緑に なった ところには 毒が 多いけど、土の 中の 芋は 食べられるかも しれない。'},
    {who:'',t:'ぬいた あとの 地面が、がらがらと くずれた。',hole:1},
    {who:P2+'（おさななじみ）',t:'下に 金属の とびら！ 草は ここから 生えてたんだ。はやく 開けてみようよ！'},
    {who:names[0]+'（おじいちゃん）',t:'わしらが 子どもの ころ もぐった 穴とは ちがう。もっと 古い、だれかが 作った ものじゃ。'},
    {who:P3+'（おさななじみ）',t:'まって。まずは この 芋を 畑で ふやそう。たねいもに すれば ふえるはず。とびらの 先は、じゅんびしてからだよ。'},
  ];
  let i=0,pulls=0,t0=performance.now();
  const el=document.createElement('div');el.id='story';
  el.innerHTML='<canvas id="stCv" width="224" height="140"></canvas><div id="stBox"><b id="stWho"></b><p id="stTxt"></p></div><div id="stBtns"></div>';
  document.body.appendChild(el);
  const cv=el.querySelector('#stCv'),x=cv.getContext('2d');x.imageSmoothingEnabled=false;
  const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h));};
  const pot=document.createElement('canvas');pot.width=20;pot.height=20;iconCanvas(pot,'potato');
  const draw=()=>{if(!document.body.contains(el))return;const t=(performance.now()-t0)/1000;const s=S[i]||{};
    // 空と 丘
    for(let y=0;y<60;y++){x.fillStyle=mix('#9fd4f0','#e8f4f8',y/60);x.fillRect(0,y,224,1);}
    for(let X=0;X<224;X++){const h=52+Math.round(Math.sin(X*.04)*5);R(X,h,1,10,'#8aac6a');}
    R(0,60,224,80,'#7cb256');for(let k=0;k<60;k++)R((k*53)%224,62+(k*29)%76,1,1,'#94c86a');
    // ユーカリの 木
    for(const [tx,s2] of [[20,1],[200,1.2]]){R(tx,26,2,36*s2,'#e8e0d0');x.fillStyle='#6f9a6a';x.beginPath();x.ellipse(tx+1,24,12*s2,8*s2,0,0,7);x.fill();}
    const hole=i>=6,pulled=i>=4;
    // 穴と とびら
    if(hole){x.fillStyle='#3a2a1a';x.beginPath();x.ellipse(112,104,30,12,0,0,7);x.fill();R(96,98,32,10,'#6a7480');R(96,98,32,2,'#9aa4b0');R(110,100,4,6,'#3a4048');
      if(i===6&&!G.reduce)for(let k=0;k<8;k++)R(84+((k*17+t*40)%56),92+((k*7+t*30)%20),2,2,'#8a6a4a');}
    // 毒草（ジャガイモの 株）
    if(!pulled){const sh=s.pull?Math.round(Math.sin(t*30)*Math.min(3,pulls)):0;
      for(let k=0;k<7;k++){const bx=96+k*5+sh;R(bx,84-(k%3)*4,1,18,'#3a6a2a');x.fillStyle=k%2?'#4f8a3a':'#3f7a30';x.beginPath();x.ellipse(bx+2,82-(k%3)*4,5,3,0,0,7);x.fill();}
      R(100,78,2,2,'#f4f0ff');R(110,74,2,2,'#f4f0ff');R(122,77,2,2,'#f4f0ff');x.fillStyle='#8a6a4a';x.beginPath();x.ellipse(112,102,18,4,0,0,7);x.fill();}
    // 芋
    if(pulled&&!hole||i===5){const k=Math.min(1,(t%99)*2);for(let n=0;n<4;n++)x.drawImage(pot,0,0,20,20,72+n*22,60-(i===4?Math.sin(Math.min(1,t)*Math.PI)*10:0),24,24);}
    // ウォンバットたち（正面）
    const pose={eye:s.reveal?'happy':'open',blush:!!s.reveal};
    for(let n=0;n<3;n++){const fr=n===0?sprite(pose,'front'):wombatSprite(n===1?'kar':'war','front',pose);const wx=pulled?40+n*60:30+n*30+(n===0&&s.pull?50:0);x.drawImage(fr,wx-20,140-fr.height-(s.reveal&&!G.reduce?Math.abs(Math.sin(t*8+n))*3:0));}
    requestAnimationFrame(draw);};
  const show=()=>{const s=S[i];el.querySelector('#stWho').textContent=s.who;el.querySelector('#stTxt').textContent=s.t;t0=performance.now();
    const b=el.querySelector('#stBtns');b.innerHTML='';
    if(s.pull){const bt=document.createElement('button');bt.className='go';bt.textContent='💪 ひっぱる（あと 3回）';bt.onclick=()=>{pulls++;sfx('dig');bt.textContent=pulls>=3?'…！':'💪 ひっぱる（あと '+(3-pulls)+'回）';if(pulls>=3){bt.disabled=true;setTimeout(()=>{i++;sfx('harvest');show();},400);}};b.appendChild(bt);}
    else{const bt=document.createElement('button');bt.className='go';bt.textContent=i<S.length-1?'▶ つぎへ':'🌱 畑へ';bt.onclick=()=>{sfx('tap');if(i<S.length-1){i++;if(S[i].hole)sfx('dig');show();}else{el.remove();done&&done();}};b.appendChild(bt);
      if(i===0){const sk=document.createElement('button');sk.textContent='とばす';sk.onclick=()=>{el.remove();done&&done();};b.appendChild(sk);}}};
  show();requestAnimationFrame(draw);
}
