// ---- 五年目の四月（後日談）と、思い出の戦い（持ち主と決定 2026-12-31） ----
// 最後の夜に勝った人だけに、トップページから開く。台本は script/6-april.md。記録（ほかの年）は、何も変えない
// 助けた人が、町のどこで暮らしているか。[した事（CAME と同じ）, 場所, 話す人, 地の文, 一言]。助けていない人は、名前を出さず「まだ会っていない人」とだけ数える（責めない。もう一度あの年を遊ぶ理由になる）
const FOLK=[
['雨もりの家の代金をまけた','広場','家の人','屋根の上から、声がした。くぎをくわえた人が、手をふっている。','いい屋根だろ。前に、代金をまけてくれた剣士がいてな。いまは、おれが人の屋根を直してる'],
['雪の日の旅の人に、宿代を出した','広場','旅の人','大きな荷物の人が、宿の前で、だれかに道を教えていた。','雪の日に、宿代を出してもらってね。……旅の途中だったのに、もう三年、この町にいるよ'],
['歌うたいに、危ないと知らせた','広場','歌うたい','木の下で、歌っている人がいた。子供たちが、いっしょに歌っている。','この歌、とちゅうで一度、消されかけたんだ。いまは、二十番まである'],
['歌うたいをさがす書類を、下に回した','広場','歌の仲間','歌の人の横で、太鼓をたたく人が、片目をつぶった。','書類が、なぜか、いちばん下に回ったんだって。おかげで、逃げる時間があったのさ'],
['肖像画を燃やす火を止めた','広場','広場の近くの人','角の家に、洗たく物が、たくさん干してある。','あの夜の火で、うちも危なかったんだよ。……まくらも、カーテンも、ちゃんと残ってる'],
['407番を逃がした','広場','森の番人','迷子の子供を、森の番人が、送りとどけてきた。','見つけたのは、わしじゃない。札のない、大きなやつさ。森の入口まで、背中に乗せてきた'],
['一騎打ちで、言葉を取り消さなかった','広場','町の若者','わたしと同じくらいの年の人が、店の柱を、まっすぐ立てていた。','大勢の前で『見た事は、見ました』って言った人がいてさ。おれも、うそは、やめたんだ'],
['ステゴと和解した','広場','広場で見ていた人','ベンチのおばあさんが、広場のまん中を、指さした。','あそこで、大きな剣がね、ぴたっと止まったの。いまは、二人で、わたしの荷物を持ってくれるよ'],
['町の人に、やる事を配った','広場','くぎの人','道の板を直している人がいた。くぎが、全部、まっすぐだ。','こわくて動けなかった時に、『くぎを一本』とたのまれてね。……一本なら、できたんだ'],
['貧しい客に、つけで売った','店','常連の人','店の前で、財布を数えている人がいた。','つけは、とっくに返したよ。きょうは、だれかの分を、先に払いに来たんだ'],
['お守りはただの木だと言った','店','お守りを買った人','首に、木のお守りを下げた人が、店から出てきた。','ただの木だよ。店の子が、正直にそう言ったんだ。だから、気に入ってる'],
['テラノに、お守りの代金を返した','店','市場の人','市場の人が、よろず屋を指さして、笑った。','あの店はね、お金を返しに、客を追いかけて走るんだ。つりを忘れても、安心だよ'],
['店の落書きを、全部消した','店','となりの店の人','よろず屋の白い壁を、となりの店の人が、ふいていた。','ひどい落書きが、朝には消えてた事があってね。いまは、わたしが当番'],
['協会の餌の注文をことわった','店','となりの村の人','荷車の麦を、村の人が、下ろしている。','麦が足りない年に、売ってくれた店だ。だから、いい麦は、ここに一番に持ってくる'],
['焼け跡で、残った品を配った','店','毛布の人','軒先で、古い毛布をひざにかけた人が、豆をむいていた。','火事の夜にもらった毛布さ。ほつれたら、直してる。……もう、六回直したよ'],
['ディプロに「たすけて」と言えた','店','ディプロの店の人','上品な服の人が、よろず屋へ、荷物を運びこんでいる。','『たすけて』と言われたら、行く決まりなんです。……こちらも、よく言うんですよ'],
['正体を知られても、市場の人を守った','店','市場の八百屋','八百屋さんが、かぶを一つ、投げてよこした。','持ってきな。あの記録係の先生が好きなやつだ。うそつきだけど、逃げなかったんだよ、あの人は'],
['トリケラに、人前であやまった','店','お客さん','店の前に、列ができていた。いちばんうしろの人が、教えてくれた。','口上の子がね、人前で、頭を下げた店なんだ。あやまられた子は、飴をくれたってさ'],
['丁稚のために、だまっていた','店','番頭の子','よろず屋のとなりの店で、小さな番頭さんが、そろばんをはじいていた。','おれ、やめさせられる所だったんだ。だれかが、だまって、損をしてくれた'],
['お守りの代金の書類を、早く通した','店','お守りを作る人','道ばたで、おばあさんが、小さな木をけずっていた。','お金が早く来た冬があってね。まきを買って、つぎの分を彫れたの。ほら、もう四十年目'],
['夜の倉庫で、モサの名前をたずねた','協会','ケントロ','廊下で、夜番のケントロさんが、名札をみがいていた。','おれの名札だ。……名前を聞かれるって、いいもんだな。いまは、全員の名札がある'],
['協会の夜番に、飴を差し入れた','協会','ケントロ','夜番のケントロさんの手帳に、小さな包み紙が、はさんであった。','寒い夜に、飴をくれた子がいてな。もう、においもしないんだが'],
['台帳に「五百箱」と書いた','協会','荷運びの人','中庭で、荷運びの人が、箱を数えている。わざわざ、声に出して。','数は、見たとおりに書く。そう書いてくれた人が、いたからな'],
['試験に「事実」と書いた','協会','若い職員','若い職員さんが、かべの答案を見上げていた。立派な額に、入っている。','『事実』って、三文字だけ書いた……あ、二文字ですね。わたしの、お手本なんです'],
['布告に、自分の名前を書きそえた','協会','書類係','入口の布告の、いちばん下に、小さな名前が書いてある。','書いた人の名前の欄です。最初に書いた人は、すごく、手がふるえてたそうですよ'],
['縄を半分に切り、両方に売った','協会','縄の係の人','鐘のひもが、まん中で、結んであった。','ギルドの縄と、協会の縄だ。結んで一本にした。……ほどけた事は、一度もない'],
['夜の見張りの仕事を、ギルドに回した','協会','夜の見張りの人','門の横の部屋から、ねむそうな人が、出てきた。','協会の書類で、ギルドのおれに、仕事が来たんだ。あれから、ずっと、夜はおれが見てる'],
['門番の食事の書類を通した','砦','門番','門番の人が、パンを半分、わけてくれた。','二つあるんだ。昔は、一つでな。書類を通してくれた人には、まだ、礼を言えてない'],
['鐘を鳴らす男の事を、だまっておいた','砦','イクチ','塔の上から、鐘の係のイクチさんが、下りてきた。','昔、だまっていてくれた人がいてね。……おかげで、いまは、昼を知らせる鐘だ。もうすぐ、鳴らすよ'],
['モサの兄にも、飴を届けた','砦','イクチ','鐘の係のイクチさんの、道具箱の中に、飴が一つ、入っていた。','番号でよばれてた時に、もらった飴だ。もったいなくて、食べられない'],
['自分で鐘を鳴らしに走った','砦','塔を見ていた人','砦の石に座って、赤んぼうをだいた人が、塔を見ていた。','火事の夜にね、あの鐘が鳴ったの。だから、わたしも、この子も、ここにいる'],
['書類を持ち出した','砦','店をなくした人','砦の中庭に、小さな茶店ができていた。','火事で、店をなくしたんだ。本当の事が書いてある書類が出てきて……ここで、やり直せた'],
['見舞金の書類を、先に通した','砦','けがをしていた人','砦のまわりを、走っている人がいた。もう、三周目だ。','足をやられたんだけどね。見舞金が早くて、医者に行けた。見てくれ、この足'],
['テラノに、報酬を多くわたした','小屋','となり町の剣士','小屋のうらで、剣士の人が、すぶりをしていた。','となり町から来た。報酬を分けてくれる仲間がいる、と聞いてな。……来て、正解だった'],
['師匠を連れに来た人を、傷つけずに帰した','小屋','用心棒だった人','大きな人が、いもの皮を、ていねいに、むいている。','師匠を連れて行く仕事で、来たんだ。なのに、いもを出された。いまは、いも係だ'],
['怪物から、笑った人たちも守った','小屋','笑っていた人','小屋の戸に、饅頭の包みが、下げてあった。置いた人が、こっちを見た。','前に、笑っちまったんだ、あいつの話を。……それなのに、うちまで守りに来た。だから、毎週だ'],
['新人の車輪を直した','鍋','新人だった人','入口で、荷車をおさえてくれた人がいた。','車輪なら、おれが見てやるよ。おれも新人の時、直してもらったんだ'],
['妹に手紙と金を送った','鍋','妹','台所から、同じ目をした女の子が、顔を出した。','兄さんの、妹です。村から、手伝いに来ました。……兄さん、手紙は、書くんですよ'],
['ギルドの手数料のまちがいを直した','鍋','マイア','受付のマイアさんが、わたしの名前を、帳面に書いてくれた。','手数料は、一回だけです。まえに、まちがいを教えてくれた人が、いましたので'],
['ギルドに、薬と縄を安く売った','鍋','ギルドの人','戦士の人たちが、つめて、席をあけてくれた。','あの店の縄は、切れない。二回、命を助けられた。……三回目は、いらないけどな'],
['ギルドの鍋に、品物を出した','鍋','鍋の仲間','鍋の横に、塩の袋が、おいてある。『よろず屋より』と書いてあった。','鍋がうすかった年に、出してくれたんだ。それから、毎年、来る'],
['報告書に「不明」と書いた','鍋','乾杯の仲間','かべに、紙が一枚、はってあった。『だれがやったか　不明』。','協会のだれかが、かばってくれたらしい。……だれかは、不明だ。乾杯の時は、その人にも一杯つぐ']];
// 場所：[印, 題, だれがいる（顔）, 名前]
const APL=[['広場','町の広場',['aoi'],'street'],['店','よろず屋',['mio'],'shop'],['協会','王立協会',['moN','shion'],'office'],['砦','東の砦',['gald'],'fort_d'],['小屋','師匠の小屋',['teB','g_aro'],'field'],['鍋','ギルド',['toma'],'guild']];
const EPK='nt12_ep',MMK='nt12_mem',epS=()=>jp(EPK,{see:{},met:{},n:0}),HLK='nt12_hlp',
 // 一度でも助けた人は、記録を入れかえても、町に住みつづける（持ち主 2026-12-31「全員あったと思うのに、まだ会ってない人がでてる」。ステゴ1年目の9月は、仕事でテラノを助けるか、妹に送るかの、どちらかしかできないので、1回の記録では全員に会えなかった）
 helpAdd=A=>{const o=jp(HLK,{});let n=0;for(const f of A)if(CAME[f]&&!o[f]){o[f]=1;n++}if(n)wr(HLK,o);return o},helpedAll=()=>{const r=recs();return{...helpAdd(Object.keys(r).flatMap(id=>deeds(id,r[id])))}},
 // まだ助けていない人の、手がかり：いつ・何をしている時か。だれを、どう助けるかは言わない
 hintF=(f)=>{const l=L.find(q=>q[2]===f),D=DEED[f],S={'雨もりの家の代金をまけた':[6,'仕事'],'新人の車輪を直した':[0,'7月から10月の、とつぜんの出来事'],'妹に手紙と金を送った':[9,'その月だけの行動'],'雪の日の旅の人に、宿代を出した':[1,'仕事'],'テラノに、報酬を多くわたした':[9,'仕事'],'歌うたいに、危ないと知らせた':[10,'その月だけの行動'],'ギルドの手数料のまちがいを直した':[5,'その月だけの行動'],'夜の倉庫で、モサの名前をたずねた':[8,'その月だけの行動']}[f];if(S)return['ステゴ1年目'+(S[0]?`　${S[0]}月`:''),S[1]];return l?[(l[0]==='ALL3'?'テラノ・プテラ・パラサの3年目':`${HR[l[0][0]].n}${yr(l[0])}年目`)+`　${ML2(l[1])}月`,D&&D.ch?'会話の選択':'その月だけの行動']:['','']},
 hintAll=H=>modal(`<h3 class="hw2">助けると、町に住む人</h3><p>ほかの年で、だれかを助けると、その人が町に住むようになる。一度助ければ、記録を選び直しても、いなくならない。</p>${APL.map(p=>{const A=FOLK.filter(q=>q[1]===p[0]&&!H[q[0]]);return A.length?`<p><b>${p[1]}</b>${A.map(q=>{const h=hintF(q[0]);return`<br>・${h[0]}　<small>${h[1]}</small>`}).join('')}</p>`:''}).join('')}`);
// 話すための仮の記録（ほかの年の記録には、さわらない）
const ghost=()=>{st={v:1,id:'Y4',hero:'S',m:15,gold:0,hp:100,mood:3,lv:{b:1,a:1,t:1},lv0:{b:1,a:1,t:1},eq:{w:0,ar:0},sw:'f',tie:{},note:[],aid:[],facts:{},fl:{last:1,solo:1,rl:1,horn:1,apr:1},docs:[],hist:[],log:[],over:'STMKPA'.split(''),ult:Object.values(UL),rd:{w:0,l:0,f:0,r:0},res:0};Y.api.LOG.length=0;Y.api.use(st);swArt(0)};
const apAct=k=>SCN.A5['*'].act['0'+k][0],bowlArt=w=>pxA(30,20,g=>{const P=(c,x,y,W,H)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};P('#2a1420',3,3,24,3);P('#2a1420',2,5,26,4);P('#2a1420',3,9,24,3);P('#2a1420',5,12,20,3);P('#2a1420',9,15,12,4);P(w?'#c8302a':'#7a6a78',3,6,24,3);P(w?'#c8302a':'#7a6a78',4,9,22,3);P(w?'#a02020':'#5a4c5a',6,12,18,2);P(w?'#a02020':'#5a4c5a',10,14,10,4);P(w?'#ffd34a':'#9a8a96',4,4,22,2);P(w?'#fff0c0':'#4a3c4a',6,4,18,1);P(w?'#ff7a5a':'#8a7a86',5,7,3,3)}).toDataURL();
let BWL=0;const bowl=()=>BWL||(BWL=[bowlArt(0),bowlArt(1)]);
// 五年目の四月：好きな順に歩く。鍋へ行ったら終わり
async function april(){ghost();const S={see:{},met:{},n:0,...epS()},H=helpedAll(),walk={};show2(`<div class="mo" style="background-image:url(${BGS.field})"></div>`);
 await titleCard('五年目','四月','新人の、一日目','field',Y.api.img('g_rook','n'));await block(apAct('始まり'));
 for(;;){const k=await aprilMap(H,S,walk);if(!k)return home();if(k==='鍋')await block(apAct('頁')); /* 二百年前と、何がちがったのか（持ち主 2026-12-31「改めて言語化すると総括になっていい」）。答えは「足りない、と言えた」。新人の紙の字で、プテラが気づく。だから、1か所も回っていない間は、鍋を選べない */const again=walk[k];if(!again&&k!=='鍋')await block(apAct(k));if(k==='鍋')await block({...apAct('鍋'),l:apAct('鍋').l.slice(0,1)});
  // 助けた人：1回に3人まで。まだ見ていない人から。もう一度行くと、つづき
  const A=FOLK.filter(q=>q[1]===k&&H[q[0]]),nw=A.filter(q=>!(walk.f||{})[q[0]]).sort((a,b)=>(S.met[a[0]]?1:0)-(S.met[b[0]]?1:0)).slice(0,3);walk.f=walk.f||{};
  for(const q of nw){walk.f[q[0]]=1;S.met[q[0]]=1;await scene({bg:apAct(k).bg,bgm:k==='鍋'?'nabe':'heart',l:[['',q[3]],['@'+q[2],q[4]]]})}
  walk[k]=1;S.see[k]=1;if(k==='小屋')S.mem=1;wr(EPK,S);
  if(k==='小屋'&&!again)await scene({bg:'field',l:[['!','「思い出の戦い」が開いた。トップページから、いつでも遊べる']]});
  if(k==='鍋'){await block({...apAct('鍋'),l:apAct('鍋').l.slice(1)});S.n=(S.n||0)+1;S.mem=1;wr(EPK,S);return aprilEnd(H)}}}
const titleCard=(a,b,c,bg,im)=>new Promise(ok=>{show2(`<div class="maku"><i style="background-image:url(${BGS[bg]})"></i><img src="${im}" alt=""><div><small>すべては魔王のために</small><h1>新人</h1><p><b>五</b>年目</p><h2><span>${b}</span>${c}</h2></div></div>`);snd('ready');bgm('town');const e=$$('.maku');let d=0;const f=()=>{if(d||!e.isConnected)return;d=1;e.classList.add('out');setTimeout(ok,320)};setTimeout(()=>e.onclick=f,350);setTimeout(f,3400)});
const cnt=(k,H)=>{const A=FOLK.filter(q=>q[1]===k);return[A.filter(q=>H[q[0]]).length,A.length]};
function aprilMap(H,S,walk){return new Promise(ok=>{const n=APL.filter(q=>q[0]!=='鍋'&&walk[q[0]]).length;show2(`<div class="tw apr" style="background-image:url(${BGS.street})"><div class="th"><h3>どこへ行く？</h3><p>${n?n<5?'好きな順に、行ける。同じ所へ、もう一度行ってもいい':'町を、ひと回りした。おなかが、へった':'『足りない物は、ありますか』と、聞いて歩こう'}</p>${FOLK.some(q=>!H[q[0]])?'<button id="hn_">手がかり</button>':''}<button id="bx">やめる</button></div><div class="tg g3">${APL.map(q=>{const[a,t]=cnt(q[0],H),left=FOLK.filter(f=>f[1]===q[0]&&H[f[0]]&&!(walk.f||{})[f[0]]).length;return`<button ${q[0]==='鍋'&&!n?'disabled ':''}class="apb${walk[q[0]]?' dn':''}${q[0]==='鍋'?' nb':''}" data-k="${q[0]}"><i style="background-image:url(${BGS[q[3]]})"></i>${q[2].map(f=>`<img src="${Y.api.img(f,'s')}" alt="">`).join('')}<b>${q[0]==='鍋'?'ギルドの鍋へ':q[1]}</b><small>${q[0]==='鍋'?n?'きょうは、ここで終わり':'まだ、紙が、まっ白だ':walk[q[0]]&&left?`まだ、${left}人いるようだ`:t-a?`助けると会える人 あと${t-a}人`:'みんなに、会える'}</small></button>`}).join('')}</div></div>`);const d=$$('.apr');d.querySelector('#bx').onclick=()=>{snd('ok');ok(0)};const hb=d.querySelector('#hn_');if(hb)hb.onclick=()=>{snd('ok');hintAll(H)};d.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{snd('ready');ok(b.dataset.k)})})}
async function aprilEnd(H){const t=FOLK.length,a=FOLK.filter(q=>H[q[0]]).length;bgm('ending');show2(`<div class="fi ape" style="background-image:url(${BGS.guild})"><img class="bwl" src="${bowl()[1]}" alt=""><h1>五年目の四月　おわり</h1><p>足りない物は、まだ、たくさんある。</p><div class="su"><span>町で会えた、助けた人 <b>${a} / ${t}</b></span></div>${a<t?`<p class="more">ほかの年で助けると、町に住む人が、あと${t-a}人いる。</p>`:'<p class="more">助けられる人には、全員、会えた。</p>'}<div class="r2">${a<t?'<button id="r0">手がかりを見る</button>':''}<button id="yag">つぎへ</button></div></div>`);const hb=$$('#r0');if(hb)hb.onclick=()=>{snd('ok');hintAll(H)};await new Promise(ok=>$$('#yag').onclick=()=>{snd('ok');ok()});home()}
// ---- 思い出の戦い ----
// 入口は、師匠アロの寝言。1〜3は最後まで遊んだ人の思い出、4〜6は本編に無い「夢」。好きな3人で戦う
// ふつう＝育てた力のまま。ハード＝六人とも同じ力（MHL）にそろえ、敵は大技が早く、続けて来る（持ち主「ハードモードを用意してクリアしたらちょっとした印」）。印は、トップページの椀だけで、強さのごほうびは無い
const MHL={b:18,a:18,t:18,w:3,ar:3,n:1};
// w・hw＝敵の組（ふつう・ハード）、e,a＝敵の体力と攻撃 [ふつう, ハード]（node mem-sim.js で測った）
const MEM=[
{k:'giga',n:'ギガノ',s:'丘の上の、最後の勝負',f:['giN'],pl:'fl',tm:0,bgm:'giga',w:[['giga','orc','hound']],add:['hound','goblin'],re:1,e:[3.6,5.5],a:[3.7,5.5],l:['丘の上に、あの日のギガノ先生が、立っている。','@ギガノ','諸君。……もう一度、たのむ。手加減は、いらない']},
{k:'shou',n:'魔王',s:'先頭にいた、茶色い戦士',f:['shou'],pl:'fl',rift:1,bgm:'maou',w:[['shou']],hw:[['shou','tat']],cvm:{shou:'tat'},e:[4.6,6],a:[6.6,10],l:['夜空が、縦に割れている。あの足音が、近づいてくる。','@魔王','……また、おまえたちか']},
{k:'maou',n:'本当の魔王',s:'最後の夜の、いちばん奥',f:['maou'],pl:'fl',rift:1,bgm:'maou',w:[['dos','tat','maou']],e:[2.1,2.9],a:[5.2,9],l:['歌が、聞こえる。低くて、やさしい歌だ。','@本当の魔王','小さき者たち。……わすれずに、いてくれたな']},
{k:'sup',dr:1,n:'支えた三人',s:'アンキロ・ディプロ・オビラ',f:['gald','elza','val'],pl:'fl',bgm:'duel',w:[['gald','val','elza']],cvm:{elza:'gald',val:'gald'},e:[4.3,6.3],a:[3.9,5.7],l:['広い原っぱに、三人が、ならんでいる。一度に相手をした事は、ない。','@アンキロ','一人ずつなんて、水くさいぞ！ まとめて、来い！','@ディプロ','今日は、値引きなしよ','@オビラ','三人で組むのは、初めてだ。……悪くない']},
{k:'sen',dr:1,n:'先生たち',s:'アロ・ギガノ・四〇七番',f:['g_aro','giO'],pl:'fl',bgm:'giga',w:[['n407','aro','giga']],cvm:{giga:'n407'},nk:1,art:['n407'],e:[4.3,5.8],a:[3.4,4.9],l:['アロが、起きて、立っている。棒を一本だけ、持っている。','@アロ','夢の中くらいはな。……来い。止めてやる','@ギガノ','前は、四〇七番にたのんだ。私は、うしろで支える','','大きな魔物が、三人の前に出て、しっぽを、一度だけふった。']},
{k:'us',dr:1,n:'夢の三人',s:'選ばなかった、自分たち',f:[],pl:'fl',bgm:'sky',e:[7.5,10],a:[6,8.5],l:['むこうから、よく知っている三人が、歩いてくる。','','同じ顔。同じ武器。ただ、少しだけ、強そうに見える。']}];
const mmS=()=>jp(MMK,{}),FRONT=['toma','teB','mio','aoi','rin','shion'],CAPT={toma:'剣　かばう・飛ばす',teB:'剣　受ける・止める',mio:'弓　煙玉・回復',aoi:'弓　ねらう・回復',rin:'杖　火・鐘',shion:'杖　雷・風'};
let TEAM=['toma','mio','rin'],MHD=0;
function memTop(){ghost();bgm('heart');const M=mmS();show2(`<div class="tw mem" style="background-image:url(${BGS.night})"><div class="th"><h3>思い出の戦い</h3><p>好きな三人で、戦い直す。<b>夢</b>は、本編に無かった戦い</p><button id="bx">もどる</button></div><div class="tg g3">${MEM.map((q,i)=>{const m=M[q.k]||{};return`<button class="mmb${q.dr?' dr':''}" data-i="${i}">${q.dr?'<em>夢</em>':''}<span class="mfs">${(q.f.length?q.f:['toma','mio','moN']).map(f=>`<img src="${Y.api.img(f,'n')}" alt="">`).join('')}</span><b>${q.n}</b><small>${q.s}</small><span class="mmk">${m.n?'<u>勝った</u>':''}${m.h?`<img src="${bowl()[1]}" alt="ハードで勝った">`:''}</span></button>`}).join('')}</div></div>`);$$('#bx').onclick=()=>{snd('ok');home()};el.querySelectorAll('.mmb').forEach(b=>b.onclick=()=>{snd('ready');memPick(MEM[+b.dataset.i])})}
function memPick(q){const M=mmS()[q.k]||{};const d=()=>{show2(`<div class="tw mem pk" style="background-image:url(${BGS.night})"><div class="th"><h3>${q.n}</h3><p>${MHD?'<b>ハード</b>　六人とも、同じ力になる。敵の大技が早く、続けて来る':'<b>ふつう</b>　育てた力のまま、戦う'}</p><button id="bx">もどる</button></div><div class="hdm"><button data-h="0" class="${MHD?'':'on'}">ふつう${M.n?'　勝った':''}</button><button data-h="1" class="${MHD?'on':''}">ハード${M.h?`<img src="${bowl()[1]}" alt="勝った">`:''}</button></div><div class="tmm">${FRONT.map(k=>`<button data-t="${k}" class="${TEAM.includes(k)?'on':''}"><img src="${Y.api.img(k==='rin'?'moN':k,TEAM.includes(k)?'s':'n')}" alt=""><b>${HR[BI[k]].n}</b><small>${CAPT[k]}</small></button>`).join('')}</div><button id="bo" ${TEAM.length===3?'':'disabled'}>${TEAM.length===3?'この三人で、戦う':`あと${3-TEAM.length}人 選ぶ`}</button></div>`);$$('#bx').onclick=()=>{snd('ok');memTop()};el.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{MHD=+b.dataset.h;snd('ok');d()});el.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t,i=TEAM.indexOf(k);if(i>=0)TEAM.splice(i,1);else if(TEAM.length<3)TEAM.push(k);else return snd('no');TEAM.sort((a,b)=>FRONT.indexOf(a)-FRONT.indexOf(b));snd('ok');d()});$$('#bo').onclick=()=>{snd('par');memGo(q)}};d()}
// 戦いの設定。mem-sim.js も、これをそのまま使う
const memCfg=(q,hd,u)=>{const L=hd?MHL:null,vv=h=>L||sum(h,4),v=k=>MATE(vv(BI[k]),4),T=u.map(k=>{const r=vv(BI[k]);return Math.max(r.t,MLV[4])}),t=Math.round(T.reduce((a,b)=>a+b,0)/3),un=FRONT.filter(k=>!u.includes(k)),w=q.k==='us'?[un.map(k=>'q'+k)]:hd&&q.hw||q.w,X=MDX[q.k];
 return{y:'思い出：'+q.n,yr:4,pl:q.pl,tm:q.tm||0,mute:q.k==='shou',rift:q.rift?BGS.riftfx:0,fire:0,tn:q.dr?'#8c84c8':q.rift?'#6a5aa8':0,ki:2,u,u2:0,w:w.map(r=>[...r]),em:q.e[hd]*X.e,zk:1,ea:q.a[hd]*X.a,lock:LK[4],kt:PWR.kt(t),ct:PWR.ct(t),q:PWR.q(t),hr:'-',tr:{b:0,a:0,t:0},show:'',re:!!q.re,add:q.add&&[...q.add,...(hd?['hound']:[])],again:1,mod:v,bgm:q.bgm,sky:hd?0:bsSky(),hd,dx:X.dx,cvm:q.cvm,nk:q.nk,mem:1}};
// 敵ごとの手直し（hx＝体力の倍率）
const MDX={giga:{e:1,a:1},shou:{e:1,a:1},maou:{e:1,a:1},
sup:{e:1,a:1,dx:{gald:{hx:1.2},val:{hx:1.9,iv:2.6},elza:{hx:1.9,iv:2.4,big:{n:'ねらいうち',w:1.4,m:1.9,cd:8,aim:1}}}},
sen:{e:1,a:1,dx:{n407:{hx:1},aro:{hx:.9,rg:150,big:{n:'置いとけ',w:2.2,m:2.2,cd:6.5,stc:1}},giga:{hx:.55}}},
us:{e:1,a:1,dx:Object.fromEntries(FRONT.map(k=>['q'+k,{hx:7}]))}};
async function memGo(q){const hd=MHD,u=[...TEAM],s0=[];ghost();if(hd)st.fl.hd=1;show2(`<div class="mo" style="background-image:url(${BGS[q.rift?'rift':'nightroad']})"></div>`);if(q.dr&&!(mmS()[q.k]||{}).s)s0.push(['','師匠アロの、夢の中。だれかの寝言が、聞こえた気がした。']);for(let i=0;i<q.l.length;){if(q.l[i]&&q.l[i][0]==='@'){s0.push([q.l[i],q.l[i+1]]);i+=2}else if(q.l[i]===''){s0.push(['',q.l[i+1]]);i+=2}else s0.push(['',q.l[i++]])}
 if(q.k==='giga')st.fl.horn=0;Y.api.use(st);await scene({bg:q.rift?'rift':q.dr?'nightroad':'fort',bgm:q.dr?'heart':q.bgm,l:s0});const M=mmS();M[q.k]={...(M[q.k]||{}),s:1};wr(MMK,M);
 await memArt([...(q.art||[]),...(q.k==='us'?FRONT.filter(k=>!u.includes(k)).map(k=>'q'+k):[])]);swArt(0);const c=memCfg(q,hd,u);let win=0;for(;;){win=await battleCfg(memCfg(q,hd,u));if(win)break;if(!await memLose(q,hd))return memPick(q)}
 const N=mmS(),o=N[q.k]||{},first=hd?!o.h:!o.n;N[q.k]={...o,[hd?'h':'n']:1};wr(MMK,N);await memWin(q,hd,first)}
const memLose=(q,hd)=>new Promise(ok=>{show2(`<div class="fi ape" style="background-image:url(${BGS[q.rift?'rift':'nightroad']})"><h1>${q.dr?'目が、さめてしまった':'もう少しだった'}</h1><p class="more">${MHT[q.k][hd?1:0]}</p><div class="r2"><button id="r0">三人を選び直す</button><button id="yag">もう一度戦う</button></div></div>`);snd('omen');$$('#yag').onclick=()=>{snd('ready');ok(1)};$$('#r0').onclick=()=>{snd('ok');ok(0)}});
// 負けた時のヒント：その相手の、くずし方
const MHT={giga:['魔物が前にいる間は、奥から魔法が来る。前の魔物を、先に倒そう','二度目の大技は、ためている間に「飛ばす」「止める」で、くずせる'],shou:['「二百年の足音」が来たら、「かばう」か「受ける」で守ろう','お供がかばっている間は、きずが浅い。飛ばして、引きはがそう'],maou:['同じ必殺技を続けると、「もう、見た」と言われて、きずが浅くなる。三人の必殺技を、順番に使おう','歌が、早くもどってくる。くずす技の気合いを、いつも残しておこう'],sup:['アンキロが前でかばう。飛ばして、うしろの二人をねらおう','三人の大技が、続けて来る。「かばう」は、二つ目に合わせよう'],sen:['アロがかまえている間に剣が届くと、打ち返される。矢・魔法・「飛ばす」で、くずそう','四〇七番が眠ると、ギガノ先生が前に出てくる。先に、体力をもどしておこう'],us:['杖の人の大技は、全員に届く。先にねらうか、「かばう」で守ろう','三人の技が、続けて来る。いちばん止めたい一人を、決めておこう']};
async function memWin(q,hd,first){bgm('nabe');show2(`<div class="fi ape" style="background-image:url(${BGS.guild})">${hd&&first?`<img class="bwl in" src="${bowl()[1]}" alt="">`:`<div class="wf">${(q.f.length?q.f:FRONT.filter(k=>!TEAM.includes(k)).map(k=>k==='rin'?'moN':k)).map(f=>`<img src="${Y.api.img(f,'s')}" alt="">`).join('')}</div>`}<h1>${q.n}に、${hd?'ハードで ':''}勝った</h1><p>${hd?first?'椀が一つ、ふえた。トップページに、かざってある。':'椀は、もう、かざってある。':q.dr?'師匠アロが、寝返りをうった。少し、笑っている。':'「……強くなったな」と、聞こえた気がした。'}</p>${!hd&&!(mmS()[q.k]||{}).h?'<p class="more">「ハード」に勝つと、トップページに、小さな印がふえる。</p>':''}<button id="yag">つぎへ</button></div>`);if(hd&&first)snd('win');await new Promise(ok=>$$('#yag').onclick=()=>{snd('ok');ok()});memTop()}
// トップページの椀：ハードで勝った数だけ、ならぶ。押すと、だれに勝ったかだけ出る
const bowls=()=>{const M=mmS(),A=MEM.filter(q=>(M[q.k]||{}).h);return A.length?`<div class="bws">${A.map(q=>`<button data-b="${q.k}" aria-label="${q.n}に、ハードで勝った印"><img src="${bowl()[1]}" alt=""></button>`).join('')}</div>`:''};
const aprBtns=()=>jp('nt12_clear',0)?[['ha',epS().n?'五年目の四月':'五年目の四月<small>後日談</small>'],...(epS().mem?[['hm_','思い出の戦い']]:[])]:[];
// ---- 回想（持ち主 2026-12-31「回想っぽいシーン転換を挟む。セピア色か白黒の過去映像」）----
// 話している人の声だけを残し、立ち絵をかくして、うしろに昔の場面を流す。PAST の絵は、いまある背景と、戦いの絵。色は CSS の sepia
const PASTI={},pIm=k=>PASTI[k]||(PASTI[k]=Object.assign(new Image,{src:BGS[k]}));
const pSp=(g,id,p,n,X,Y,o={})=>{const b=A.B[id],f=b.ix[p][0]+Math.min(n,b.ix[p][1]-1),[sx,sy,w,h,ox,oy]=b.r[f],q=o.sil?.5:1,z=(SZ[id]||1)*1.5*(o.z||1);g.save();g.globalAlpha=(o.al??1);g.translate(X,Y);g.scale(o.f?z:-z,z);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(o.sil?IM[id].k:IM[id].n,sx*q,sy*q,w*q,h*q,-92+ox/3,-110+oy/3,w/3,h/3);g.restore()};
let PY=0,PH=340;const pBg=(g,k,W,dk=0)=>{const i=pIm(k);if(i.width){const s=Math.max(W/i.width,PH/i.height);g.imageSmoothingEnabled=false;g.drawImage(i,(W-i.width*s)/2,(k==='guild_n'||k==='office'?340-i.height*s:(PH-i.height*s)*.7-PY),i.width*s,i.height*s)}if(dk){g.fillStyle=`rgba(8,4,20,${dk})`;g.fillRect(0,-PY-4,W,PH+8)}};
const pSnow=(g,t,W,n,x0,x1)=>{g.fillStyle='#fff';for(let i=0;i<n;i++){const a=(t*(.22+i%5*.05)+i*.173)%1,X=lerp(x0,x1,(i*.377)%1)-a*60+Math.sin(t*2+i)*8;g.globalAlpha=.85;g.fillRect(X,a*250,2+i%3,2+i%3)}g.globalAlpha=1};
const PAST={
 // 裂け目の前に残った、剣と弓と魔法。だれなのかは、伝わっていないので、影だけ
 二百年前(g,t,W){pBg(g,'rift',W);const a=ease((t-.3)/1.5),X=W*.80+(1-a)*60;{const G=g.createRadialGradient(X,150,20,X,150,190);G.addColorStop(0,`rgba(255,240,215,${.42*a})`);G.addColorStop(1,'rgba(255,240,215,0)');g.fillStyle=G;g.fillRect(0,0,W,340)}pSp(g,'maou','idle',(t*2.4|0)%4,X,246,{sil:1,z:1.25,al:a});if(a>.8&&t%4>.16){g.fillStyle=`rgba(255,250,235,${(a-.8)*5})`;for(const d of[-1,1])g.fillRect(X-14+d*15,108,11,5)}
  {const G=g.createRadialGradient(W*.26,200,10,W*.26,200,170);G.addColorStop(0,'rgba(255,240,215,.34)');G.addColorStop(1,'rgba(255,240,215,0)');g.fillStyle=G;g.fillRect(0,0,W,340)}for(const[id,Y_,d]of[['toma',.38,0],['mio',.27,.25],['rin',.16,.5]]){const b=ease((t-d)/.6);pSp(g,id,id==='toma'?'grd':'idle',(t*3|0)%(id==='toma'?2:4),W*Y_-(1-b)*40,244,{sil:1,f:1,al:b})}},
 // 協会の魔物が来る → 町の人が追い返す → 鐘が鳴って、帰っていく（くり返す）
 魔物の稽古(g,t,W){pBg(g,'field',W);const c=t%6.4,go=c>4.1,M=[['goblin',0],['slime',.09],['orc',.2]];for(const[id,d]of M){const X=go?.60+d+(c-4.1)*.42:Math.max(.60+d,1.15+d-c*.42),run=go||X>.601+d,at=!run&&(c*1.4+d*4)%1.6<.3;if(X<1.2)pSp(g,id,run?'run':at?'atk':'idle',run?(t*9+d*20|0)%6:at?1:(t*4|0)%4,W*X,244,{f:go,z:.86})}for(const[i,[id,X]]of[['mac',.42],['mab',.31],['mac',.20]].entries()){const at=c>1.5&&!go&&(c*1.2+i*.33)%1<.34;pSp(g,id,at?'atk':'idle',at?1:(t*4+i|0)%4,W*X+(at?12:0),244-(go&&c<5.4?Math.abs(Math.sin((c-4.1)*7+i))*12:0),{f:1,z:.86})}
  const r=c>3.7&&c<5.4?Math.sin(t*16)*.32:0;g.save();g.translate(W*.5,34);g.rotate(r);g.fillStyle='#2b1628';g.fillRect(-19,8,38,40);g.fillRect(-26,44,52,12);g.fillStyle='#e0a020';g.fillRect(-15,12,30,34);g.fillRect(-22,46,44,7);g.fillStyle='#ffe48a';g.fillRect(-11,14,7,30);g.fillStyle='#2b1628';g.fillRect(-5,56,10,9);g.restore();if(r)for(let k=0;k<2;k++){const q=(t*1.6+k*.5)%1;g.strokeStyle=`rgba(255,240,190,${1-q})`;g.lineWidth=4;g.beginPath();g.arc(W*.5,66,30+q*90,0,7);g.stroke()}},
 // 引きつぎの紙：一枚目はわけがある、三枚目は「口で伝える」、四枚目からは日付と数だけ
 引きつぎの紙(g,t,W){pBg(g,'office',W,.55);const P=[['一枚目',['空から、敵が来る。','その日の、そなえに。'],1],['二枚目',['その日の、','そなえに。'],1],['三枚目',['わけは、口で伝える。','こわがらせるので。'],1],['四枚目',[],0]],w=Math.min(168,W*.215);P.forEach(([h,L,y],i)=>{const a=ease((t-i*.75)/.45);if(a<=0)return;const X=W*(.5+(i-1.5)*.235)-w/2,Y=58+(1-a)*-60;g.save();g.globalAlpha=a;g.translate(X+w/2,Y+92);g.rotate((i-1.5)*.025);g.translate(-w/2,-92);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(5,7,w,168);g.fillStyle='#f2e6c4';g.fillRect(0,0,w,168);g.fillStyle='#d8c493';g.fillRect(0,161,w,7);g.fillStyle='#5a3a20';const F=(s,x,y,z,b)=>{g.font=`${b||700} ${z}px "Hiragino Mincho ProN","Noto Serif JP",serif`;g.fillText(s,x,y)};F(h,12,24,14,900);g.fillRect(12,31,w-24,2);const z=Math.min(15,(w-26)/10);L.forEach((s,k)=>F(s,12,56+k*24,z,900));if(!y){g.strokeStyle='rgba(150,60,40,.55)';g.lineWidth=2;g.setLineDash([6,5]);g.strokeRect(12,42,w-24,46);g.setLineDash([])}['十一月　百二十','二月　　四十','八月　　三十'].forEach((s,k)=>F(s,12,112+k*19,12));g.restore()})},
 // だれも動かないギルド。戸が開いて、雪といっしょに、人影が立つ
 止まった冬(g,t,W,c){pBg(g,'guild_n',W,.5*(1-c)+.02);const o=ease((t-.5)/.7),D=W*.80;if(o>0){g.fillStyle='#dfeaff';g.globalAlpha=1;g.fillRect(D-66*o,30,132*o,216);const G=g.createRadialGradient(D,180,10,D,200,250);G.addColorStop(0,`rgba(225,236,255,${.6*o*(1-c*.6)})`);G.addColorStop(1,'rgba(225,236,255,0)');g.fillStyle=G;g.fillRect(0,0,W,340);pSnow(g,t,W,26,D-90,D+60)}
  // 人は立ち絵。うつむいて動かない顔 → 一人ずつ立ち上がって、笑顔（戦いの絵だと、倒れて見えた）
  const Q=[['g_town2',.10,.15],['g_vil2',.235,.95],['gald',.52,1.4],['g_oldw',.64,.55]];for(const[id,X,d]of Q){const u=c>0?ease((PCT-d)/.35):0,h=132,y=(1-u)*34-(u>0&&u<1?Math.sin(u*3.14)*22:0)+(u>=1?Math.sin(t*2.6+X*20)*1.6:0);pFace(g,id,u>.4?'s':'d',W*X,246+y,h,.42+.58*u)}
  pot(g,W*.375,206,1.25,c>0?1:0,t,c>.05);
  const s=ease((t-1)/.6);if(s>0){pFace(g,'toma',c>.3?'s':'n',D-c*16,250,172,s*(1-c),1);if(c>0)pFace(g,'toma',PCT>1.2?'s':'n',D-c*16,250,172,c);pSnow(g,t+3,W,c<.6?10:4,D-50,D+50)}}};
const pFI={},pFace=(g,id,e,X,B,h,al,sil)=>{const k=id+e+(sil?1:0);let o=pFI[k];if(!o){o=pFI[k]={};const i=new Image;i.onload=()=>o.c=sil?pxA(i.width,i.height,q=>{q.drawImage(i,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#140a10';q.fillRect(0,0,i.width,i.height)}):i;i.src=Y.api.img(id,e)}if(!o.c)return;const w=h*o.c.width/o.c.height;g.save();g.globalAlpha=al;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(o.c,X-w/2,B-h,w,h);g.restore()};
let PCT=0;
// 場面のうしろに重ねる。m＝見せてから、せりふへ進むまでの秒。押すと、すぐ進む
const past=(sc,k,m=1.7)=>new Promise(ok=>{const o=sc.querySelector('.past');if(o)o.remove();const c=document.createElement('canvas'),q=Math.min(2,devicePixelRatio||1);c.className='past';c.width=innerWidth*q;c.height=innerHeight*q;sc.insertBefore(c,sc.querySelector('.bx'));sc.classList.add('old');PCT=0;c.k=k;const g=c.getContext('2d'),t0=performance.now();let d=0,lt=t0;const go=()=>{if(d)return;d=1;sc.removeEventListener('click',sk);ok()},sk=()=>{if(performance.now()-t0>450)go()};sc.addEventListener('click',sk);snd(o?'ok':'omen');
 const f=now=>{if(!c.isConnected)return;const t=(now-t0)/1000,K=Math.min(c.height/340,c.width/620),W=c.width/K;PH=c.height/K;PY=(PH-340)*.72;if(c.on)PCT+=Math.min(.05,(now-lt)/1000);lt=now;const j=SOFT?0:Math.sin(t*31)>.94?1.2:0;g.setTransform(K,0,0,K,0,(PY+j)*K);g.clearRect(0,-PY-4,W,PH+8);PAST[k](g,Math.max(0,t),W,c.on?ease(PCT/1.6):0);const e=c.on?1-ease(PCT/1.6):1;if(e>0){/* 古い映像の、ちらつき・きず・ふちの暗さ */g.setTransform(K,0,0,K,0,0);const H=PH;if(!SOFT){g.fillStyle=`rgba(255,240,200,${.05*e*(1+Math.sin(t*23)*Math.sin(t*7))})`;g.fillRect(0,0,W,H);for(let i=0;i<3;i++){const z=Math.floor(t*7)+i*17,r=Math.abs(Math.sin(z*91.7)*43758)%1;if(r<.4){g.fillStyle=`rgba(255,250,230,${.3*e})`;g.fillRect(r*2.5*W,0,1,H)}}for(let i=0;i<7;i++){const z=Math.floor(t*11)+i*29,r=Math.abs(Math.sin(z*12.9)*43758)%1,r2=Math.abs(Math.sin(z*78.2)*43758)%1;g.fillStyle=`rgba(40,24,10,${.4*e})`;g.fillRect(r*W,r2*H*.7,2,2)}}const G=g.createRadialGradient(W/2,H*.45,Math.min(W,H)*.32,W/2,H*.45,Math.max(W,H)*.66);G.addColorStop(0,'rgba(30,16,4,0)');G.addColorStop(1,`rgba(30,16,4,${.78*e})`);g.fillStyle=G;g.fillRect(0,0,W,H)}if(t>m)go();requestAnimationFrame(f)};requestAnimationFrame(f)});
Object.assign(Y.api.SFX,{'回想：二百年前':sc=>past(sc,'二百年前',2.2),'回想：魔物の稽古':sc=>past(sc,'魔物の稽古',2),'回想：引きつぎの紙':sc=>past(sc,'引きつぎの紙',3.2),'回想：止まった冬':sc=>past(sc,'止まった冬',2.2),
 '回想：色がもどる':sc=>{const c=sc.querySelector('.past');if(!c)return Promise.resolve();c.on=1;PCT=0;c.classList.add('col');snd('heal');for(let i=0;i<4;i++)setTimeout(()=>c.isConnected&&snd('land'),300+i*330);return new Promise(ok=>{let d=0;const go=()=>{if(!d){d=1;sc.removeEventListener('click',sk);ok()}},t0=performance.now(),sk=()=>performance.now()-t0>600&&go();sc.addEventListener('click',sk);setTimeout(go,2500)})},
 '回想：おわり':sc=>{const c=sc.querySelector('.past');if(c){c.classList.add('out');setTimeout(()=>c.remove(),520)}return new Promise(ok=>setTimeout(()=>{sc.classList.remove('old');ok()},520))}});
