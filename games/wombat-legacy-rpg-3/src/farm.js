// ---- 畑（1日の 朝の 部分）----
const W=224;let H=232;
const cv=document.getElementById('fcv'),ctx=cv.getContext('2d');
ctx.imageSmoothingEnabled=false;
const $=id=>document.getElementById(id);
let G=null;
const SAVE='wombatlegacy3_save_v2';
const rnd=Math.random;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// ---------- 作物 ----------
// 日数は「ゲームの1日＝実際の約1週間」で縮めためやす
const CROPS={
  radish:{name:'ラディッシュ',fam:'アブラナ科',how:'たね',water:1.0,seasons:[0,2,3],
    desc:'4日ほどで とれる。とりおくれると 中に「す」が はいる。'},
  potato:{name:'ジャガイモ',fam:'ナス科',how:'たねいも',water:.6,seasons:[0,2],
    desc:'芽かきと 土寄せが だいじ。水の やりすぎは くさる もと。'},
  tomato:{name:'ミニトマト',fam:'ナス科',how:'なえ',water:1.0,seasons:[0,1],
    desc:'支柱を たてて、わき芽を かく。赤くなったら どんどん とれる。'},
  eggplant:{name:'ナス',fam:'ナス科',how:'なえ',water:1.5,seasons:[0,1],
    desc:'水が 大すき。かわくと 実が かたくなる。とりおくれにも 注意。'},
  melon:{name:'スイカ',fam:'ウリ科',how:'なえ',water:.9,seasons:[0,1],
    desc:'花が さいたら 授粉。授粉した日から 数えて、とりどきを 見きわめる。'},
  cucumber:{name:'キュウリ',fam:'ウリ科',how:'なえ',water:1.3,seasons:[0,1],
    desc:'育つのが はやく、つぎつぎ とれる。とりわすれると すぐ 大きく なりすぎる。'},
  shishito:{name:'シシトウ',fam:'ナス科',how:'なえ',water:1.0,seasons:[0,1],
    desc:'長く とれつづける。水不足などで、ときどき 辛い 実が まじる。'},
  edamame:{name:'エダマメ',fam:'マメ科',how:'たね',water:1.1,seasons:[0,1],
    desc:'サヤが ふくらんだら とりどき。根に すむ 菌が、土を 肥やす 手助けを する。'},
  satsuma:{name:'サツマイモ',fam:'ヒルガオ科',how:'なえ',water:.5,seasons:[0,1],
    desc:'やせた 土でも 育つ。肥料が 多すぎると、葉ばかり しげる（つるぼけ）。'},
  pumpkin:{name:'カボチャ',fam:'ウリ科',how:'なえ',water:.9,seasons:[0,1],
    desc:'授粉して 実を つける。とったあとも 長く 保存が きく。'},
  corn:{name:'トウモロコシ',fam:'イネ科',how:'たね',water:1.1,seasons:[0,1],
    desc:'風で 受粉する。1列より 2列 以上で まとめて 植えると、実が そろいやすい。'},
  strawberry:{name:'イチゴ',fam:'バラ科',how:'なえ',water:1.0,seasons:[0,2],hardy:1,
    desc:'秋に 植えて 冬を こし、春に 実る。ランナーを のばして 子株で ふえる。'},
  // 秋まきで 冬を こす マメ（2026-12-15）。コメリ：生育適温 10〜20℃・輪作 4〜5年。滋賀県：10月下旬〜11月上旬まき。秋まき 春〜初夏 とり
  // かくし 作物（2026-12-15）。南米原産。花の あと 子房柄が 土に もぐって サヤが できる（いわき市・千葉市・マイナビ農業）。
  // 種まき 5〜6月・収穫 9〜11月（約5か月）・生育適温 15〜25℃・霜に 弱い。種は 食べている 豆 そのもの（千葉市）。生の 落花生 306kcal/100g（Slism）
  peanut:{name:'ラッカセイ',fam:'マメ科',how:'たね',water:.8,seasons:[0,1],
    desc:'黄色い 花の あと、花の 根もとが 土に もぐって、土の 中で サヤが そだつ。'},
  pea:{name:'エンドウ',fam:'マメ科',how:'たね',water:.9,seasons:[2],hardy:1,
    desc:'秋に まいて、小さな なえで 冬を こす。春に つるを のばして、サヤを たくさん つける。'},
};
// 1区画（約1㎡の 畝）に 植える 株数の めやす
const PLANTS={radish:40,potato:3,tomato:2,eggplant:2,melon:1,cucumber:2,shishito:2,edamame:8,satsuma:3,pumpkin:1,corn:6,strawberry:6,pea:8,peanut:4};
// 収穫の ときに、1株ぶんの 計算を 区画ぶんに ふやす 倍率
// なり疲れ：[この 年れいから つかれはじめる, 1日ごとに できばえが 下がる 量]（めやす）
const FAT={tomato:[18,2],eggplant:[18,2],shishito:[18,1.5],cucumber:[10,2.5],strawberry:[22,2],pea:[16,2]};
const PICK_MUL={tomato:2,eggplant:2,cucumber:2,shishito:4,strawberry:6,pea:4};
const UNIT={eggplant:'本',melon:'玉',pumpkin:'玉',cucumber:'本',shishito:'本',corn:'本',edamame:'たば',pea:'さや',peanut:'さや'};
const unitOf=k=>UNIT[k]||'こ';
// ---- 相場と 経験値 ----
// 経験値＝食べた ときの エネルギー（1kcal＝1けいけんち）。100gあたりの kcal は 日本食品標準成分表（八訂）の 値（生）を 記憶から 入れた 仮の 値（未確認）
const KCAL100={radish:13,potato:59,tomato:30,eggplant:18,melon:41,cucumber:13,shishito:24,edamame:125,satsuma:126,pumpkin:78,corn:89,strawberry:31,pea:47,peanut:306};
// 1つあたりの 食べられる 量（g）。1こ・1本・1たば・1玉の めやす（仮）
const GRAM={radish:12,potato:130,tomato:15,eggplant:70,melon:1200,cucumber:95,shishito:5,edamame:130,satsuma:220,pumpkin:1300,corn:150,strawberry:15,pea:6,peanut:3};
// 売値の もと（1つあたり）。日本の お店での 値段の 感覚から 置いた 仮の 値（1ウォン≒1円、未確認）
const PRICE={radish:25,potato:40,tomato:20,eggplant:60,melon:1000,cucumber:50,shishito:10,edamame:300,satsuma:150,pumpkin:500,corn:150,strawberry:35,pea:6,peanut:10};
const RANK_MUL={S:1.5,A:1.2,B:1,C:.6};
// 草弁当（遠征の 食料を ウォンで 買う）：1こ ＝ 1匹の 1日ぶん（KCAL_DAY と 同じ 260）。経験値には ならない（遠征の 食料は みな そう）
const BENTO={kcal:260,price:3,shelf:6};   // 草は いくらでも あるので 安い（2026-12-15 持ち主の 決定）
const expOf=k=>k==='bento'?BENTO.kcal:Math.max(1,Math.round(KCAL100[k]*GRAM[k]/100));
const foodName=c=>c==='bento'?'草弁当':CROPS[c].name;
const priceOf=(k,r)=>Math.max(1,Math.round(PRICE[k]*(RANK_MUL[r]||1)));
// 上手に 育てた ときの 1区画あたりの 収穫と 期間（試作の 計算で 出した めやす）
// 1区画で とれる 数と、畑を つかう 日数の めやす。くり返し とる 作物は、よい 時期に 植えて 毎日 世話した ときの 試算（2026-12-16）
const YIELD={radish:[40,5],potato:[24,14],tomato:[56,28],eggplant:[22,24],melon:[2,12],cucumber:[32,15],shishito:[48,24],edamame:[4,10],satsuma:[10,17],pumpkin:[2,13],corn:[6,13],strawberry:[36,35],pea:[32,30],peanut:[160,20]};
// ---- 保存・需要・食べあき ----
// ---- 気温 ----
// 1年の 平均気温の カーブ（春の はじめ 約7℃ → 夏の なかば 約26℃ → 冬の なかば 約4℃）。日本の 平地くらいの めやす
function meanTemp(day){const t=((day-1)%YEAR+YEAR)%YEAR;return 15+11*Math.sin(2*Math.PI*(t-6.5)/YEAR);}
function rollTemp(day,wx){return Math.round(meanTemp(day)+(rnd()-.5)*5+(wx==='sun'?1:wx==='rain'?-1.5:0));}
const seasonOf=d=>Math.floor(((d-1)%YEAR+YEAR)%YEAR/SEASON_LEN);
const dayInOf=d=>((d-1)%SEASON_LEN)+1;
// 作物ごとの 気温：[これ以下で 育たない, 適温の 下, 適温の 上]（だいたいの めやす）
const TEMP={radish:[4,13,22],potato:[3,12,21],tomato:[10,20,28],eggplant:[12,22,30],shishito:[12,22,30],cucumber:[12,20,28],melon:[13,23,30],pumpkin:[10,18,27],edamame:[10,20,28],satsuma:[13,22,30],corn:[10,22,30],strawberry:[5,15,23],pea:[3,12,20],peanut:[12,20,30]};
// 霜で かれる 作物（ジャガイモ・サツマイモは 葉や つるが かれて 芋が のこる）
const TENDER=['tomato','eggplant','shishito','cucumber','melon','pumpkin','edamame','corn'];
function growRate(k,T,d){const [mn,lo,hi]=TEMP[k];if(k==='strawberry'&&seasonOf(d??G.day)===3)return 0;if(T<=mn)return 0;if(T<lo)return (T-mn)/(lo-mn);if(T<=hi)return 1;return Math.max(.3,1-(T-hi)/8);}
// 植えどき（1年の 中の 日：0＝春1日目）。日本の 家庭菜園の 栽培暦を ゲームの 暦に おきかえた めやす
const PLANT_WIN={radish:[[2,11],[27,36]],potato:[[0,4],[25,28]],tomato:[[6,12]],eggplant:[[7,13]],shishito:[[7,13]],cucumber:[[6,18]],melon:[[7,12]],pumpkin:[[5,12]],edamame:[[5,16]],satsuma:[[8,15]],corn:[[4,12]],strawberry:[[30,36]],pea:[[31,36]],peanut:[[9,13]]};
const HARV={radish:4,potato:13,tomato:7,eggplant:6,shishito:7,cucumber:5,melon:11,pumpkin:12,edamame:9,satsuma:16,corn:12,pea:12,peanut:19};
const END_AGE={tomato:28,eggplant:28,shishito:28,cucumber:14,pea:24};
const inWin=(k,d)=>{const t=((d-1)%YEAR+YEAR)%YEAR;return PLANT_WIN[k].some(([a,b])=>t>=a&&t<=b);};
// 植えた 日から、平均気温で 育ちを 予想する
function predict(k,start,p){
  let age=0,cc=0;
  for(let d=start;d<start+90;d++){
    const T0=meanTemp(d);let T=T0;if(p){const f=facOf(p);T=T0+(f.house?(T0+6>30?1:6):0)+(f.mulch&&T0<18?2:0);}
    if(k==='potato'&&d>start&&T0>25&&age<HARV[k]&&!(p&&facOf(p).house))return {heat:d,age};
    if(d>start&&T0<7&&!(p&&facOf(p).house)&&(TENDER.includes(k)||k==='satsuma'||k==='peanut'))return {frost:d,age};
    if(TENDER.includes(k)||k==='satsuma'||k==='peanut'){cc=T<TEMP[k][0]?cc+1:0;if(d>start&&cc>=5&&age<HARV[k])return {frost:d,age};}
    if(k==='strawberry'){if(seasonOf(d)===0&&dayInOf(d)>=8&&age>=9)return {first:d};}
    else if(age>=HARV[k]){let last=d;if(END_AGE[k]){let a2=age;for(let e=d;e<d+60;e++){const T2=meanTemp(e);if(T2<TEMP[k][0]+3)break;if(k==='pea'&&a2>=12&&T2>24)break;a2+=growRate(k,T2,e);last=e;if(a2>=END_AGE[k])break;}}return {first:d,last};}
    age+=growRate(k,T,d);
  }
  return {never:1};
}
// 暦が まだ ない ときの 説明（はじめの 1回だけ くわしく）
function calUnknown(){return '<p class="png">📅 植えどき：まだ わからない<br><small style="color:#7a6040;font-weight:normal">遺跡で 暦を 見つけるか、1回 とれると わかる</small></p>'+once('calun','<p style="font-size:12px">暦が わかると、植えどき・とれる 時期・育つ 気温が 見られる。</p>');}
function predictText(k,start,p){
  const P=predict(k,start,p);
  if(P.first){const n=P.first-start;return {ok:true,t:'いま 植えると：'+(k==='strawberry'?'来年の ':'')+'約'+n+'日後（'+SEASONS[seasonOf(P.first)]+'）から とれる'+(P.last&&P.last>P.first?'。'+SEASONS[seasonOf(P.last)]+'ごろまで':'')};}
  if(P.frost)return {ok:false,t:'いま 植えると：育ちきる 前に 霜や 寒さが きそう（'+SEASONS[seasonOf(P.frost)]+'）'};
  if(P.heat)return {ok:false,t:'いま 植えると：芋が 太る 前に 暑さで 葉が かれそう（'+SEASONS[seasonOf(P.heat)]+'）'};
  return {ok:false,t:'いま 植えると：寒すぎて ほとんど 育たない'};
}
// 栽培暦の 帯（52日ぶん）：植えどき・とれる時期・きょう
function calStrip(k){
  const plant=new Array(YEAR).fill(0),harv=new Array(YEAR).fill(0);
  for(const [a,b] of PLANT_WIN[k])for(let t=a;t<=b;t++){plant[t]=1;const P=predict(k,t+1);if(P.first){const e=P.last||P.first+2;for(let d=P.first;d<=e;d++)harv[((d-1)%YEAR+YEAR)%YEAR]=1;}}
  const today=((G.day-1)%YEAR+YEAR)%YEAR;
  const row=(arr,cls)=>'<div class="cal">'+arr.map((v,t)=>'<i class="'+(v?cls:'')+(t===today?' now':'')+(t%SEASON_LEN===0?' sb':'')+'"></i>').join('')+'</div>';
  return '<div class="calw"><div class="call"><span>植える</span><span>とれる</span></div><div class="calr">'+row(plant,'cp')+row(harv,'ch')+'<div class="cals">'+SEASONS.map(x=>'<span>'+x+'</span>').join('')+'</div></div></div>';
}
// ---- 設備 ----
const FAC={
  mulch:{n:'マルチ',i:'⬛',cost:60,d:'黒い シートで 土を おおう。乾きにくく、草が ほとんど 生えない。寒い 時期は 地温が 上がって 育ちが よくなる（+2℃）。'},
  net:{n:'防虫ネット',i:'🕸',cost:80,mat:1,d:'細かい あみで おおう。アブラムシなどが ほとんど つかない。夏は 日よけにも なる（-1℃）。背の 高い 作物には 使えない。',tall:['tomato','cucumber','corn','eggplant']},
  house:{n:'ビニールハウス',i:'🏠',cost:500,mat:3,d:'中が 暖かく（窓を しめて +6℃・あけて +1℃）、霜も 雨も 当たらない。早く 植えたり 遅くまで とったり できる。雨が 当たらないので 水やりは 必ず 自分で。夏は 窓を あけないと 暑すぎる。'},
  tube:{n:'かん水チューブ',i:'🚿',cost:250,d:'毎朝、土が 乾いていたら 自動で ほどよく 水を やる。やりすぎは しない。'},
};
const facOf=p=>p.fac||(p.fac={});
function tempOffset(p,T){const f=facOf(p);let o=0;if(f.house)o+=f.open?1:6;if(f.mulch&&T<18)o+=2;if(f.net&&T>25)o-=1;return o;}
const effTemp=(p,T)=>(T??G.temp)+tempOffset(p,T??G.temp);
// もつ 日数（ゲームの 1日＝約1週間）。1〜2は 傷みやすい 作物、26は 長く 保存できる 作物
const SHELF={bento:6,radish:1,tomato:1,strawberry:1,cucumber:1,eggplant:1,shishito:1,edamame:1,corn:1,melon:2,potato:26,satsuma:26,pumpkin:26,pea:2,peanut:1};
// 倉庫（村で 建てる）が あると、日もち 1〜2日の 作物が 1日 長もち（すずしく 暗い 所に おく。めやす。IMPROVE.md 15章 W2）
const SHELF0=Object.assign({},SHELF);
function applyStore(){for(const k in SHELF0)SHELF[k]=SHELF0[k]+(G&&G.store&&k!=='bento'&&SHELF0[k]<=2?1:0);}
// 村で 1日に 売れる 量の めやす（これを こえると 値が 下がっていく）
const CAP={radish:20,potato:15,tomato:30,eggplant:10,melon:1,cucumber:15,shishito:20,edamame:3,satsuma:6,pumpkin:1,corn:4,strawberry:20,pea:30,peanut:40};
// 続けて 食べても あきない 量の めやす
const ECAP={radish:15,potato:6,tomato:20,eggplant:4,melon:1,cucumber:6,shishito:20,edamame:1,satsuma:3,pumpkin:1,corn:3,strawberry:20,pea:20,peanut:30};
const GROUP={potato:'いも・穀物',satsuma:'いも・穀物',corn:'いも・穀物',edamame:'豆',radish:'野菜',tomato:'野菜',eggplant:'野菜',cucumber:'野菜',shishito:'野菜',pumpkin:'野菜',melon:'くだもの',strawberry:'くだもの',pea:'豆',peanut:'豆'};
const DEM_REC=.25,APP_REC=.35,BAL_BONUS=[0,0,.1,.2,.3];
const dem=k=>G.demand[k]??1,app=k=>G.app[k]??1;
function freshOf(l){
  const age=G.day-l.d,S=SHELF[l.c]||1;
  if(l.c==='green')return {mul:0,label:'食べられない',age,bad:1};
  if(S<=2){if(age===0)return {mul:1,label:'とれたて',age};const last=age>=S;return {mul:S===2&&age===1?.9:.7,label:last?'しなびてきた・あした 傷む':'すこし しなびた',age,bad:last};}
  const sweet=(l.c==='satsuma'||l.c==='pumpkin')&&age>=2;
  return {mul:sweet?1.1:1,label:sweet?'追熟で あまく なった（あと'+(S-age)+'日）':'ほぞん できる（あと'+(S-age)+'日）',age,good:sweet};
}
function sellQuote(l,n){const f=freshOf(l);let d=dem(l.c),tot=0,u0=0,u1=0;
  for(let i=0;i<n;i++){const u=PRICE[l.c]*(RANK_MUL[l.r]||1)*f.mul*(.3+.7*d);if(!i)u0=u;u1=u;tot+=u;d=Math.max(0,d-1/CAP[l.c]);}
  return {tot:Math.round(tot),first:Math.round(u0),last:Math.round(u1),end:d};}
function eatQuote(l,n){let a=app(l.c),tot=0;for(let i=0;i<n;i++){tot+=expOf(l.c)*FOOD_EXP*(.3+.7*a);a=Math.max(0,a-1/ECAP[l.c]);}return {tot:Math.round(tot),end:a};}
const GOURD={melon:{ready:6,early:5,late:8},pumpkin:{ready:7,early:7,late:12}};
// 連作で あける 年数の めやす（主に 岡山県の「連作制限」の表。表に ない ものは 鈴鹿市・茨城県の 資料を 参考に した）
// ジャガイモは 資料で 1〜5年と 幅が ある（岡山県 4〜5年、コメリ 2〜3年、ヤンマー 1年以上）。家庭菜園向けの 多くに あわせて 2年（2026-12-15）
const ROT={radish:0,potato:2,tomato:4,eggplant:4,shishito:4,edamame:4,cucumber:2,strawberry:2,melon:3,pumpkin:0,corn:0,satsuma:1,pea:4,peanut:3};
const ROT_NOTE={radish:'連作しても 害が 少ない',pumpkin:'連作に 強い',corn:'連作に 強い',satsuma:'続けると センチュウが ふえやすい'};
// 科ごとの おもな 連作障害（土から うつる 病気・センチュウ）
const DISEASE={'ナス科':{n:'青枯病',kind:'wilt'},'ウリ科':{n:'つる割病',kind:'wilt'},'バラ科':{n:'萎黄病',kind:'wilt'},'マメ科':{n:'根の 病気',kind:'nema'},'ヒルガオ科':{n:'ネコブセンチュウ',kind:'nema'}};
// 同じ 科でも 作物で ちがう もの（2026-12-15 レビュー。エンドウは 萎凋病：愛知県。ラッカセイは キタネコブセンチュウ：千葉県「落花生栽培の手引」。
//  エダマメ（ダイズ）は ダイズシストセンチュウ。マリーゴールドが 効くのは ネコブ・ネグサレセンチュウ：長崎県・静岡県）。mari は マリーゴールドが 効くか、sign は 見て わかる しるし
const DISEASE_CROP={edamame:{n:'シストセンチュウ',kind:'nema',sign:'根に 白い 小さな 粒が ついている'},peanut:{n:'ネコブセンチュウ',kind:'nema',mari:1,sign:'根に こぶが ある'},
  satsuma:{n:'ネコブセンチュウ',kind:'nema',mari:1,sign:'根に こぶが ある'},pea:{n:'萎凋病',kind:'wilt'}};
const dzOf=k=>DISEASE_CROP[k]||DISEASE[CROPS[k].fam];
const YEAR=13*4;// 季節13日×4
// ゲームの 1日は 本物の 畑の 約1週間（めやす）。1つの 季節が 13日＝約13週＝約3か月
function dateLabel(d){return (Math.floor((d-1)/YEAR)+1)+'年目 '+SEASONS[Math.floor((d-1)/SEASON_LEN)%4]+' '+((d-1)%SEASON_LEN+1)+'日目';}
// 連作の 対策（2026-12-15。農研機構・山口県・京都府・長崎県などの 資料を もとに した めやす）
//  solar 太陽熱消毒：夏に 透明な ビニールで おおう。つる割病・萎黄病・センチュウに よく 効く。青枯病（ナス科）には 効きめが うすい
//  mari  マリーゴールド（対抗植物）：育てて すきこむ。センチュウを へらす
//  graft つぎ木なえ：病気に 強い 台木に つぐ（トマト・ナス・キュウリ・スイカ）
//  negi  ネギの 混植：ウリ科の 株元に ネギ。つる割病を おさえる
const CURE={solar:{n:'太陽熱消毒',f:(fam,kind)=>fam==='ナス科'?.8:.2,days:4},mari:{n:'マリーゴールド',f:(fam,kind,D)=>D&&D.mari?.2:1,days:10}};
const GRAFT=['tomato','eggplant','cucumber','melon'];
// つぎ木は 自分で つくる（店では 売って いない）。キュウリ・スイカの 台木は カボチャ、トマト・ナスは 温室で 見つけた 台木用の 種
const canGraft=k=>KN('graft')&&GRAFT.includes(k)&&(CROPS[k].fam!=='ウリ科'||!!(G.seeds&&G.seeds.pumpkin));
const cureMul=(p,fam,since,key)=>{let m=1;const D=key?dzOf(key):DISEASE[fam],kind=(D||{}).kind;for(const c of p.cures||[])if(c.d>since)m*=1-(1-CURE[c.k].f(fam,kind,D))*(c.s??1);return m;};
function rotRisk(p,key){
  const Y=ROT[key],fam=CROPS[key].fam;
  const prev=(p.hist||[]).filter(h=>h.f===fam&&(G.day-h.d)<Math.max(Y,.01)*YEAR);
  if(!Y||!prev.length)return {risk:0,prev,Y};
  const last=prev[prev.length-1],yrs=(G.day-last.d)/YEAR;
  let r=.55*(1-yrs/Y)+.15*(prev.length-1)+(prev.some(h=>h.dz)?.2:0)-p.fert*.08;
  const cm=cureMul(p,fam,last.d,key);r*=cm;
  return {risk:clamp(r,cm<1?.02:.05,.9),prev,yrs,Y,last,cm};
}
const riskWord=r=>r>=.45?'大':r>=.2?'中':'小';
const cornMates=(i)=>G.plots.filter((q,j)=>j!==i&&q.crop==='corn'&&!q.dead&&!!q.mk===!!G.plots[i].mk).length;
const SEASONS=['春','夏','秋','冬'];
const SEASON_LEN=13;
const WX={sun:{n:'はれ',i:'☀️',ev:28},cloud:{n:'くもり',i:'☁️',ev:14},rain:{n:'雨',i:'🌧️',ev:0}};
const WX_P=[[.5,.3,.2],[.6,.2,.2],[.45,.3,.25],[.5,.35,.15]];

// ---------- 状態 ----------
function newPlot(){return {crop:null,age:0,m:55,hp:100,maxHp:100,q:80,fert:0,last:null,weeds:0,aphid:false,wet:0,dead:false,done:false,
  staked:false,shoots:0,r:0,stale:0,cracked:0,thinned:false,earthed:false,green:false,flower:false,flowerAge:0,nextFlower:5,poll:null};}
function farmNewGame(){
  const g={qv:4,day:1,wx:'sun',fc:'cloud',temp:7,ftemp:8,hero:newHero(),pids:[],inv:{},flags:{},owned:{},skills:{},harv:{},slotMax:2,slv:1,dev:0,ruins:{},seeds:{potato:1},mat:0,ask:false,plotN:1,qi:0,know:{},info:{},plots:[],basket:{},lots:[],gold:0,flags:{},demand:{},app:{},today:{exp:0,groups:[]},compost:0,seen:{},zukan:{},learned:{},intro:false,reduce:false,snd:true};
  for(let i=0;i<6;i++)g.plots.push(newPlot());
  for(let i=1;i<6;i++)g.plots[i].weeds=2;   // 2番から先は まだ 草はら
  return g;
}
// 記録は 3つ（2026-12-30 持ち主「セーブデータを 三つまで 作りたい」）。1つめは 前からの 場所を そのまま つかう ので、いままでの 記録は「記録1」に なる
const SLOT_N=3,SLOT_KEY='wombatlegacy3_slot',slotKey=n=>n===1?SAVE:SAVE+'_'+n;
let curSlot=1;
function readSlot(n){try{const t=localStorage.getItem(slotKey(n));if(t){const g=JSON.parse(t);if(g&&g.plots&&g.plots.length===6)return g;}}catch(e){}return null;}
function setSlot(n){curSlot=n;try{localStorage.setItem(SLOT_KEY,String(n));}catch(e){}}
// さいごに あそんだ 記録。なければ、のこって いる 中で いちばん 新しい もの
{let n=1;try{n=+localStorage.getItem(SLOT_KEY)||1;}catch(e){}if(n<1||n>SLOT_N)n=1;
  const ok=k=>{const g=readSlot(k);return g&&g.intro?g:null;};
  if(!ok(n)){let best=null;for(let k=1;k<=SLOT_N;k++){const g=ok(k);if(g&&(!best||(g.savedAt||0)>best.t))best={k,t:g.savedAt||0};}if(best)n=best.k;}curSlot=n;}
function save(){const S=MF||PSW;let a,n;if(S){a=G.plots;n=G.plotN;G.plots=S.home;G.plotN=S.homeN;}G.savedAt=Date.now();try{localStorage.setItem(slotKey(curSlot),JSON.stringify(G));}catch(e){}finally{if(S){G.plots=a;G.plotN=n;}}}
function load(){return readSlot(curSlot);}
const season=()=>Math.floor((G.day-1)/SEASON_LEN)%4;
const dayIn=()=>(G.day-1)%SEASON_LEN+1;

// 区画の 中身を 入れかえる（前の 作物の 状態が のこらないように、いったん 空に する）
function resetPlot(p,keep){for(const k of Object.keys(p))delete p[k];Object.assign(p,newPlot(),keep||{});}
function plant(p,key,silent,graft){
  const fert=p.fert,last=p.last,weeds=p.weeds,m=p.m,hist=(p.hist||[]).slice(),fac=p.fac||{},cures=(p.cures||[]).slice(-4);
  let rr=rotRisk(p,key).risk;
  if(graft&&canGraft(key)){rr*=.15;}else graft=false;
  const mk=p.mk;resetPlot(p);if(mk)p.mk=1;
  p.crop=key;p.fert=0;p.last=last;p.weeds=weeds;p.m=m;p.rr=rr;p.dz=null;p.fac=fac;p.cures=cures;if(graft)p.graft=1;
  hist.push({c:key,f:CROPS[key].fam,d:G?G.day:1});p.hist=hist.filter(h=>!G||G.day-h.d<6*YEAR); // 件数でなく 日付で のこす（前は 8件で 古い 連作の 記録が 消えた）
  p.q=clamp(80+fert*6,0,100); // たい肥 1つで +6（前は +8。たい肥2で 植えた とたん 96 に なり、何も しなくても S だった）
  if(key==='satsuma'){p.tsuru=fert>=2;p.q=p.tsuru?70:84;}
}

// ---------- できばえ ----------
function rank(q){return q>=90?'S':q>=75?'A':q>=55?'B':'C';}
// 村人に 収穫を たのんだ ときは VH が 入る（とりのこしが 出る・演出なし）
let VH=null;
// まかせ畑（mfarm.js）：MF は 見ている あいだの 入れかえ、PSW は 保存の ときに 自分の 畑へ もどす ための もの。MEV は まかせ畑の 夜の 知らせ（朝には 出さない）
let MF=null,PSW=null;const MEV=[];
const MIMAWARI=.4; // 見回りで 1日に 上がる できばえ（16日で 約6）
function addBasket(key,n,r){if(VH&&key!=='green'){const lost=Math.round(n*VH.loss);VH.lost+=lost;n-=lost;VH.got.push([key,n]);}if(n<=0)return;const L=G.lots.find(l=>l.c===key&&l.r===r&&l.d===G.day);if(L)L.n+=n;else G.lots.push({c:key,r,n,d:G.day});}
function basketTotal(){return G.lots.reduce((a,l)=>a+l.n,0);}

// ---------- 段階の説明 ----------
function stageText(p){
  if(p.cover){const C=CURE[p.cover.k],n=p.cover.d0+C.days-G.day;return p.cover.k==='solar'?'透明な ビニールで おおって 太陽熱消毒中。あと '+n+'日（めやす）。':'マリーゴールドを 育てて いる。花ごと 土に すきこむ まで あと '+n+'日（めやす）。途中でも すきこめるが、効き目は 育った 日数の 分だけ。';}
  if(!p.crop)return p.fert?'土づくり ずみの 畑。':'あいている 畑。';
  if(p.dead)return p.done?'役目を おえた。ありがとう。':p.dz?'かれてしまった…（'+p.dz+'）。病気の 株は 畑の 外へ。':'かれてしまった…。抜いて たい肥に しよう。';
  if(p.seedFrom!=null){const n=SEEDABLE[p.crop]-(G.day-p.seedFrom);return n>0?'種用に のこしている。熟して かれるまで あと '+n+'日（めやす）。':'種が とれる ころ。';}
  if(p.dz&&p.dzk==='wilt')return '葉が 緑のまま しおれている。'+p.dz+'かもしれない。水では なおらない。';
  const a=p.age;
  switch(p.crop){
    case 'radish':return a<1?'たねを まいた。':a<2?'芽が 出た。':a<3?'葉っぱが ふえてきた。':a<4?'根もとが 赤く ふくらんできた。':a<7?'とりどき！':'とりおくれ。中に「す」が はいってきた。';
    case 'potato':
      if(p.frost)return (p.hot?'暑さで':'しもで')+' 葉が かれた。芋は 土の 中。'+(p.grown?'まだ 小さいが ':'')+'掘ろう。';
      if(a<2)return 'たねいもを うえた。';
      if(a<=4&&!p.thinned)return '芽が 何本も 出てきた。';
      if(a<5)return '芽を 2〜3本に したので、よく のびている。';
      if(!p.earthed&&a<13)return p.green?'芋が 顔を だして、緑に なってしまった。':'株が 大きく なってきた。根もとの 芋が 心配。';
      if(a<8)return '土寄せ ずみ。ぐんぐん のびている。';
      if(a<12)return '花が さいた。土の中で 芋が 太っている。';
      if(a<13)return '葉っぱが 黄色く なりはじめた。もうすぐ。';
      return '葉が 黄色く かれてきた。掘りどき！';
    case 'tomato':
      if(a<3&&!p.staked)return 'なえを うえた。そろそろ 支柱が いる。';
      if(!p.staked)return 'くきが たおれかけている！';
      {const sh=p.shoots>0?' わき芽が '+p.shoots+'本 のびている。':'';
      if(a<4)return 'すくすく のびている。'+sh;
      if(a<5)return '黄色い 花が さいた。'+sh;
      if(a<7)return '花の あとに、青い 実が ついた。'+sh;
      return (p.r>0?'赤い 実が '+p.r*PICK_MUL.tomato+'こ。':'次の 実が 色づくのを まっている。')+sh;}
    case 'eggplant':
      if(a<5)return 'なえを うえた。水を たっぷり ほしがる。';
      if(a<8)return 'むらさきの 花が さいた。';
      return p.r>0?'ナスが '+p.r*PICK_MUL.eggplant+'本 とれる。':'次の 実が 育っている。';
    case 'melon':case 'pumpkin':{const P=GOURD[p.crop];
      if(p.poll!=null){const d=a-p.poll;if(p.crop==='pumpkin')return '授粉から '+d+'日。'+(d<P.ready?'実が 大きく なっている。':d<P.late?'とりどき！ 実の つけ根が かたく なってきた。':'とりおくれ。早めに とろう。');
        return '授粉から '+d+'日。'+(d<5?'実が 大きく なっている。':d<6?'もう少し…かも。':d<8?'とりどき！ 実の近くの まきひげが かれてきた。':'とりおくれ。割れないうちに！');}
      if(p.flower)return '雌花が さいた！ 今のうちに 授粉しよう。';
      return a<2?'なえを うえた。根づくのを まっている。':a<5?'つるが のびはじめた。':'つるが のびている。花を まっている。';}
    case 'cucumber':
      if(a<3&&!p.staked)return 'なえを うえた。つるが のびる 前に、支柱と ネットを。';
      if(!p.staked)return 'つるが 地面を はっている。実が 曲がりそう。';
      if(a<5)return 'つるが ネットに からまって のびている。';
      return p.r>0?'キュウリが '+p.r*PICK_MUL.cucumber+'本。'+(p.stale?' 大きく なりすぎ！':''):'黄色い 花の あとに、小さな 実が ついた。';
    case 'shishito':
      if(a<5)return 'なえを うえた。';
      if(a<7)return '白い 花が さいた。';
      return p.r>0?'シシトウが '+p.r*PICK_MUL.shishito+'本。'+(p.stale>=3?' 赤く なってきた。':''):'次の 実が 育っている。';
    case 'peanut':
      if(p.frost)return 'しもで 葉が かれた。いそいで 掘ろう。';
      if(a<1)return 'たねを まいた。';if(a<3)return '芽が 出た。';if(a<7)return '葉が しげってきた。';
      if(a<10)return '黄色い 花が さいた。';if(a<19)return '花の 根もとが 土に もぐり、サヤが 育っている。';
      return '掘りどき！ 葉が 黄色く なってきた。';
    case 'pea':
      if(a<1)return 'たねを まいた。';if(a<3)return '芽が 出た。';
      if(a<8)return season()===3?'小さな なえのまま、冬を こしている。':'つるが のびはじめた。';
      if(a<12)return 'つるが ネットに からまり、白い 花が さいた。';
      return p.r>0?'サヤが '+p.r*PICK_MUL.pea+'さや。'+(p.stale>=3?' 豆が かたく なってきた。':''):'次の サヤが 育っている。';
    case 'edamame':
      if(a<1)return 'たねを まいた。';if(a<2)return '芽が 出た。';if(a<6)return '葉っぱが ふえてきた。';if(a<8)return '小さな 花が さいた。';
      if(a<9)return 'サヤが できてきた。';if(a<10)return 'サヤが ぷっくり ふくらんだ。とりどき！';return '豆が かたく なってきた。早く とろう';
    case 'satsuma':
      if(p.frost)return 'しもで つるが かれた。芋が 寒さで いたむ 前に 掘ろう。';
      if(a<2)return 'つる（なえ）を 植えた。根づくのを まっている。';
      if(a<4)return 'つるが のびはじめた。';
      if(p.tsuru)return a<16?'葉や つるが ものすごく しげっている…。':'掘りどき。…芋は 小さいかも。';
      return a<16?'つるが 畑に ひろがっている。土の 中で 芋が 太っている。':'掘りどき！';
    case 'corn':{const mt=cornMates(i_of(p));
      if(a<1)return 'たねを まいた。2列に 6株。'+(mt?'':' ほかにも 植えると もっと 実が そろう。');
      if(a<4)return '芽が 出た。'+(mt?'':' ほかにも 植えると もっと 実が そろう。');
      if(a<8)return 'ぐんぐん 背が のびている。';
      if(a<12)return 'てっぺんに 穂、実の 先に ひげが 出た。';
      return a<14?'ひげが 茶色く なった。とりどき！':'とりおくれ。甘みが 落ちてきた。';}
    case 'strawberry':
      if(season()===3)return '冬は ねむっている。';
      if(a<6)return 'なえを 植えた。'+(p.runners?' ランナーが のびている。':'');
      if(season()!==0&&!(season()===1&&dayIn()<=2)&&!p.r)return season()===2?'葉を ふやして、冬を こす じゅんびを している。':'実の 時期は おわった。'+(p.runners?' ランナーが のびている。':'');
      if(a<9||season()===0&&dayIn()<8&&!p.r)return '白い 花が さいた。'+(p.runners?' ランナーが のびている。':'');
      return (p.r>0?'イチゴが '+p.r*PICK_MUL.strawberry+'こ。':'次の 実が 色づくのを まっている。')+(p.runners?' ランナーが '+p.runners+'本。':'');
  }
  return '';
}
const i_of=p=>G.plots.indexOf(p);
// 今夜 かわいて あすの 朝 何に なるか（夜の かわき方と 同じ 式）。夏は 40〜70 でも ひと晩で からからに なるので、こちらで 知らせる（2026-12-16 レビュー）
function batchWhy(p,q,bt){if(bt<3||rank(clamp(q,0,100))===rank(clamp(q+bt,0,100)))return '';
  if(p.hit&&p.hit>=bt)return '';const w=p.bd?(p.bw||0)/p.bd:0;
  return w*2>=bt?'土が かわいたり、水が 多すぎたり、草に 養分を とられたりして、できが 下がった。':'暑さや 寒さ、日ざしの 少なさで、できが 下がった。';}
function mTomorrow(p){if(G.wx==='rain')return p.m;const e=WX[G.wx].ev*(.6+Math.max(0,G.temp)/40),c=p.crop?CROPS[p.crop]:null,f=facOf(p);
  return p.m-e*(c?c.water*(p.age<2?.7:1):.8)*(f.mulch?.6:1)*(f.house&&!f.open?1.15:1);}
function chips(p){
  const c=[];const f=facOf(p);
  for(const k in FAC)if(f[k])c.push([FAC[k].i+FAC[k].n+(k==='house'?(f.open?'（窓 あけ）':'（窓 しめ）')+' '+effTemp(p)+'℃':''),'good']);
  if(p.crop&&!p.dead||!p.crop){
    const m=p.m,dry=p.crop&&!p.dead&&G.wx!=='rain'&&mTomorrow(p)<25;c.push(m<20?['土 からから','bad']:m<35?['土 かわきぎみ','']:m>90?['土 びしょびしょ','bad']:dry?['土 今夜 かわきそう','']:['土 ほどよい','good']);
  }
  if(p.crop&&!p.dead){
    const hp=p.hp/p.maxHp;c.push(hp>.75?['元気','good']:hp>.4?['すこし よわっている','']:['ぐったり','bad']);
    if(p.dz)c.push([p.dz,'bad','rot']);
    else if(p.rr>0)c.push(['連作 注意（'+riskWord(p.rr)+'）','bad','rot']);
    if(p.tsuru)c.push(['つるぼけ','bad','tsuruboke']);
    {const T=effTemp(p),r=growRate(p.crop,T);if(r<.99)c.push([(T<TEMP[p.crop][1]?'寒くて':'暑くて')+' 育ち '+(r<=0?'止まる':'おそい'),r<=0?'bad':'']);}

  }
  if(p.weeds)c.push(['草 '+'🌿'.repeat(p.weeds),p.weeds>1?'bad':'']);
  if(p.aphid)c.push(['アブラムシ','bad','bug']);
  if(p.fert)c.push(['たい肥 '+p.fert,'good']);
  return c;
}

// ---------- できること ----------
const KN=k=>!!(G.know&&G.know[k]);
const mariPow=p=>Math.max(0,Math.min(1,(G.day-p.cover.d0)/CURE.mari.days));
function actions(p){
  const A=[];
  // マリーゴールドは 途中でも すきこめる。効き目は 育った 日数しだい（10日で 100%。2026-12-19 持ち主「途中で 抜けないのを なんとか したい」）
  if(!p.crop&&p.cover){if(p.cover.k==='mari'){const s=mariPow(p);A.push({k:'mariplow',n:'🌼 いま すきこむ（効き目 '+Math.round(s*100)+'%）'});}
    A.push({k:'covwait',n:'⏳ 待つ',sub:true});return A;}
  if(!p.crop){
    A.push({k:'plant',n:'🌱 植える'});
    if(KN('fert')&&G.compost>0&&p.fert<2)A.push({k:'fert',n:'🍂 土づくり'});
    const dirty=(p.hist||[]).some(h=>ROT[h.c]&&G.day-h.d<ROT[h.c]*YEAR);
    if(KN('solar')&&season()===1)A.push({k:'solar',n:'☀ 太陽熱消毒',sub:!dirty,hint:dirty&&(G.mat||0)>0});
    if(KN('mari')&&(season()===0||season()===1))A.push({k:'mari',n:'🌼 マリーゴールド',sub:!(p.hist||[]).some(h=>CROPS[h.c]&&(dzOf(h.c)||{}).mari&&G.day-h.d<ROT[h.c]*YEAR)});
  }else if(p.dead){
    A.push({k:'pull',n:'🧤 抜く'});
  }else{
    A.push({k:'water',n:'💧 水やり',hint:G.wx!=='rain'&&(p.m<35||mTomorrow(p)<25)}); // 今夜 からからに なりそうなら 知らせる（しおれる 前に）
    const a=p.age;
    switch(p.crop){
      case 'radish':if(a>=4)A.push({k:'dig',n:'🧺 収穫',hint:true});break; // とりどきを 目立たせる（とりおくれると す が はいる）
      case 'potato':
        if(KN('thin')&&a>=2&&a<=4&&!p.thinned)A.push({k:'thin',n:'✂️ 芽かき',hint:true});
        if(KN('earth')&&a>=5&&!p.earthed&&a<13)A.push({k:'earth',n:'⛏️ 土寄せ',hint:true});
        if(a>=13)A.push({k:'dig',n:'🧺 掘る',hint:true});break;
      case 'tomato':
        if(KN('stake')&&!p.staked)A.push({k:'stake',n:'🪵 支柱',hint:a>=2});
        if(KN('prune')&&p.shoots>0)A.push({k:'prune',n:'✂️ わき芽かき',hint:true});
        if(p.r>0)A.push({k:'pick',n:'🧺 収穫',hint:true});break;
      case 'eggplant':if(p.r>0)A.push({k:'pick',n:'🧺 収穫',hint:true});break;
      case 'melon':case 'pumpkin':
        if(KN('poll')&&p.flower&&p.poll==null)A.push({k:'poll',n:'🌼 授粉',hint:true});
        if(p.poll!=null&&a-p.poll>=GOURD[p.crop].early)A.push({k:'dig',n:'🧺 収穫',hint:a-p.poll>=GOURD[p.crop].ready});break;
      case 'cucumber':
        if(KN('stake')&&!p.staked)A.push({k:'stake',n:'🪵 支柱',hint:a>=2});
        if(p.r>0)A.push({k:'pick',n:'🧺 収穫',hint:true});break;
      case 'shishito':if(p.r>0)A.push({k:'pick',n:'🧺 収穫',hint:true});break; // 前は 3こ たまるまで 印が 出ず、その 時には もう とりおくれ だった
      case 'pea':if(p.r>0)A.push({k:'pick',n:'🧺 収穫',hint:true});break;
      case 'peanut':if(a>=19||p.frost)A.push({k:'dig',n:'🧺 掘る',hint:true});break;
      case 'edamame':if(a>=9)A.push({k:'dig',n:'🧺 収穫',hint:true});break;
      case 'satsuma':if(a>=16)A.push({k:'dig',n:'🧺 掘る',hint:true});break;
      case 'corn':if(a>=12)A.push({k:'dig',n:'🧺 収穫',hint:true});break;
      case 'strawberry':
        if(KN('runner')&&p.runners>0)A.push({k:'runner',n:'✂️ ランナー',hint:true});
        if(p.r>0)A.push({k:'pick',n:'🧺 収穫',hint:true});break;
    }
    if(p.aphid)A.push({k:'bug',n:'🐛 虫をとる',hint:true});
  }
  if(p.weeds)A.push({k:'weed',n:'🌿 草取り',hint:p.weeds>=2&&!!p.crop});
  if(facOf(p).house){const hot=G.temp+6>=30,cold=G.temp+1<12;A.push({k:'vent',n:facOf(p).open?'🪟 窓を しめる':'🪟 窓を あける',hint:(!facOf(p).open&&hot)||(facOf(p).open&&cold)});}
  if(KN('fac')||G.well)A.push({k:'facmenu',n:'🛠 設備',sub:true});
  if(p.crop&&!p.dead)A.push({k:'pull',n:'抜く',sub:true});
  if(p.crop&&!p.dead&&KN('negi')&&CROPS[p.crop].fam==='ウリ科'&&!p.negi&&p.age<4)A.push({k:'negi',n:'🌿 ネギを 混植',hint:p.rr>.15});
  // 種とり（IMPROVE.md 17章 F1）：とりどきの 株を 種用に のこし、熟して かれるまで 待って 種を とる
  if(p.crop&&!p.dead&&KN('seed')&&SEEDABLE[p.crop]!=null){
    if(p.seedFrom!=null){for(let j=A.length-1;j>=0;j--)if(A[j].k==='pick'||A[j].k==='dig')A.splice(j,1);
      if(G.day-p.seedFrom>=SEEDABLE[p.crop])A.unshift({k:'seedtake',n:'🌰 種を とる',hint:true});}
    else if(A.some(a=>a.k==='pick'||a.k==='dig'))A.push({k:'seedkeep',n:'🌰 種用に のこす',sub:true});}
  return A;
}
// 種で ふやす 作物と、とりどきから 種が とれるまでの 日数（めやす）。ジャガイモ・サツマイモ・イチゴは 芋や 株で ふえるので のぞく
const SEEDABLE={tomato:1,shishito:2,eggplant:3,cucumber:4,pumpkin:2,melon:2,edamame:3,radish:6,corn:3,pea:3,peanut:3};

// ---------- 作業の結果 ----------
function doAction(i,k){
  if(k.startsWith('plant:')){const [key,gf]=k.slice(6).split(':'),q=G.plots[i];plant(q,key,false,gf==='g');if(gf==='o'&&ownUse(key)>0)ownPlant(q,key);q.planted=performance.now();fx.plant(i,key);sfx('plant');
    // たね・なえは 植えた あと 水を たっぷり（たねいもは やらない）
    const wet=CROPS[key].how!=='たねいも';if(wet)q.m=Math.max(q.m,75);
    if(!G.reduce)harvestScene({crop:key,n:PLANTS[key],plant:true});
    say(CROPS[key].name+'の '+CROPS[key].how+'を 植えた（'+PLANTS[key]+'株）。'+(wet?'水を たっぷり やった。':'')+(q.rr>0?' …連作に なってしまった。病気が 出ないと いいけど。':''));save();refresh();return;}
  const p=G.plots[i],c=p.crop&&CROPS[p.crop];let msg='';
  switch(k){
    case 'water':{
      p.m=clamp(p.m+45,0,100);
      msg=p.m>90?'水を やった。…ちょっと やりすぎ かも。':'水を やった。土が しっとり。';
      if(G.wx==='rain')msg='雨なのに 水を やった。土が びしょびしょ。';
      if(p.dz&&p.dzk==='wilt')msg='水を やったけど、しおれたまま もどらない。根の 病気だ…。';
      fx.water(i);sfx('water');break;}
    case 'weed':p.weeds=0;msg='草を 取った。すっきり。';fx.bits(i,'#6aa83a');sfx('dig');break;
    case 'seedkeep':p.seedFrom=G.day;msg='いちばん よい 株を 種用に のこした。熟して かれるまで 待つ（あと '+SEEDABLE[p.crop]+'日 めやす）。';fx.bits(i,'#c8a060');sfx('pick');break;
    case 'seedtake':{const cr=p.crop,first=!(G.saved&&G.saved[cr]);G.saved=G.saved||{};G.saved[cr]=(G.saved[cr]||0)+1;G.sgen=G.sgen||{};G.sgen[cr]=Math.max(G.sgen[cr]||1,p.own?Math.min(3,p.own+1):1);p.dead=true;p.done=true;p.seedFrom=null;
      msg=CROPS[cr].name+'の 種を とった。よく かわかして しまっておく。';fx.bits(i,'#8a6a3a');sfx('harvest');
      if(first)setTimeout(()=>getCard({crops:[cr],title:'種を とった',name:CROPS[cr].name,sub:'自分で 育てて、自分で とった 種'}),300);break;}
    case 'bug':p.aphid=false;msg='アブラムシを 手で とった。';fx.bits(i,'#c8f080');sfx('pick');break;
    case 'covwait':msg=stageText(p);break;
    case 'mariplow':{const s=mariPow(p);p.cures=(p.cures||[]).concat([{k:'mari',d:G.day,s}]).slice(-4);delete p.cover;
      if(s>=.5)p.fert=Math.min(2,(p.fert||0)+1); // 若い 草は 量が 少ないので、土づくりは 半分 以上 育てた ときだけ
      msg='マリーゴールドを 土に すきこんだ（効き目 '+Math.round(s*100)+'%'+(s>=.5?'・土も 肥えた':'')+'）。';fx.bits(i,'#f0a020');sfx('plant');break;}
    case 'solar':if(!(G.mat>0)){msg='透明な ビニールが ない（ざいりょう 1 いる。村の 店でも 買える）。';break;}G.mat--;p.cover={k:'solar',d0:G.day};p.weeds=0;msg='水を まいて、透明な ビニールで ぴったり おおった。夏の 日ざしで 土の 中を 熱くする。';fx.bits(i,'#c8e8ff');sfx('dig');break;
    case 'mari':p.cover={k:'mari',d0:G.day};msg='マリーゴールドの 種を まいた。育てて、花ごと 土に すきこむ。';fx.bits(i,'#f0a020');sfx('plant');break;
    case 'negi':p.negi=1;p.rr*=.4;msg='株元に ネギを いっしょに 植えた。ネギの 根の まわりの 小さな 生き物が、つる割病を おさえる。';fx.bits(i,'#6ac04a');sfx('plant');break;
    case 'fert':G.compost--;p.fert++;msg='たい肥を まぜて 土づくり。次の 作物が よく 育ちそう。';fx.bits(i,'#3a2a1a');sfx('dig');break;
    case 'thin':p.thinned=true;msg='元気な 芽を 2〜3本 のこして、ほかを 抜いた。';fx.bits(i,'#7ac04a');sfx('pick');break;
    case 'earth':p.earthed=true;msg='根もとに 土を 寄せた。芋に 日が あたらなくなる。';fx.bits(i,'#7a5232');sfx('dig');break;
    case 'stake':p.staked=true;msg=p.crop==='cucumber'?'支柱を たてて、ネットを はった。つるが からまって のぼっていく。':'支柱を たてて、くきを ゆわえた。';fx.bits(i,'#8a6238');sfx('dig');break;
    case 'prune':msg='わき芽を '+p.shoots+'本 かいた。実に 栄養が いく。';p.shoots=0;fx.bits(i,'#9be060');sfx('pick');break;
    case 'runner':msg='ランナーを '+p.runners+'本 切った。栄養が 実に まわる。';p.runners=0;fx.bits(i,'#b85a4a');sfx('pick');break;
    case 'poll':p.poll=p.age;p.flower=false;msg='雄花の 花粉を 雌花に つけた。きょうを おぼえておこう。';fx.sparkle(i);sfx('poll');break;
    case 'pick':{
      // その回の できばえ＝株の できばえ − とりおくれ − 株の つかれ（なり疲れ：とれる 時期の 後半ほど 実が 小さく 味も おちる）− その 実が 育つ あいだの ようす ± ゆらぎ
      const F=FAT[p.crop],tired=F?Math.max(0,p.age-F[0])*F[1]:0,batch=p.bd?p.bp/p.bd:0;
      const n=p.r*(PICK_MUL[p.crop]||1),q=clamp(p.q-Math.max(0,p.stale-1)*10-tired-batch-(p.hit||0)+(rnd()*6-3),0,100),rk=rank(q),why=batchWhy(p,q,batch);p.bp=0;p.bd=0;p.bw=0;p.hit=0;
      addBasket(p.crop,n,rk);
      let note=p.stale?'すこし とりおくれ。':'';
      if(p.crop==='shishito'){const sp=p.stress>0?Math.min(n,1+Math.floor(p.stress/2)):(rnd()<.15?1:0);p.stress=0;if(sp)note='辛い シシトウが '+sp+'本 まじっていた！';}
      if(p.crop==='cucumber'&&p.stale)note='大きく なりすぎた キュウリが まじっていた。';
      if(!note&&tired>=10&&rank(q+tired)!==rk)note='株が つかれてきて、実が 小さく なってきた。';else if(!note&&why)note=why;
      msg=c.name+'を '+n+unitOf(p.crop)+' 収穫！（できばえ '+rk+'）'+(note?' '+note:'');
      fx.harvest(i,n,p.crop);queueHarvest({crop:p.crop,n,rank:rk,note,skills:recordHarvest(p.crop,n,rk)});p.r=0;p.stale=0;p.cracked=0;sfx('pick');break;}
    case 'dig':{
      let n=0,q=p.q;
      if(p.crop==='radish'){n=40;}
      if(p.crop==='potato'){n=p.thinned?24:30;if(!p.thinned)q-=8;}
      if(p.crop==='melon'){const d=p.age-p.poll;n=1;if(d===5){q-=25;msg='…ちょっと はやかった。中が 白っぽい。';}if(p.cracked)q-=20;}
      if(p.crop==='melon')n=2;
      if(p.crop==='pumpkin'){n=2;}
      if(p.crop==='edamame'){n=4;}
      if(p.crop==='satsuma'){n=p.tsuru?4:10;}
      if(p.dz&&p.dzk==='nema')n=Math.max(1,Math.ceil(n/2));
      if(p.grown)n=Math.max(1,Math.round(n*p.grown));
      if(p.crop==='corn'){n=6;}
      if(p.crop==='peanut'){n=Math.max(1,Math.round(160*(p.grown||1)*(p.dz&&p.dzk==='nema'?.5:1)));}
      const bt=p.bd?p.bp/p.bd:0;q-=bt+(p.hit||0)-(rnd()*6-3);const why=batchWhy(p,q,bt);p.bp=0;p.bd=0;p.bw=0;p.hit=0; // 育った あいだの ようす ± ゆらぎ（±3）
      const rk=rank(clamp(q,0,100));let gn=0;
      if(p.crop==='potato'&&p.green){gn=6;n-=6;}
      addBasket(p.crop,n,rk);if(gn)addBasket('green',gn,'-');
      msg=(msg?msg+' ':'')+c.name+'を '+n+unitOf(p.crop)+' 収穫！（できばえ '+rk+'）'+(gn?' 緑の 芋が '+gn+'こ。これは 食べられない。':'');
      const wasEda=p.crop==='edamame';
      fx.harvest(i,n+gn,p.crop);queueHarvest({crop:p.crop,n,rank:rk,green:gn,skills:recordHarvest(p.crop,n,rk),note:p.crop==='melon'&&p.age-p.poll===5?'…ちょっと はやかった。中が 白っぽい。':p.cracked?'とりおくれて 割れていた。':p.dz?'根や 芋に こぶが あった（'+p.dz+'）。':p.tsuru?'葉ばかり しげって、芋は 小さかった（つるぼけ）。':why?why:p.crop==='pumpkin'?'保存が きくので、あわてて 食べなくて いい。':''});sfx('pick');
      G.seen[p.crop]=1;finishPlot(p);
      if(wasEda){p.fert=Math.min(2,p.fert+1);msg+=' 根を のこした 土が 少し 肥えた。';}break;}
    case 'vent':{const f=facOf(p);f.open=!f.open;msg=f.open?'ハウスの 窓（すそ）を あけた。風が とおって すずしい。':'ハウスの 窓を しめた。中が あたたまる。';fx.bits(i,'#d8ecff');sfx('tap');break;}
    case 'pull':{
      if(p.dz){msg='病気の 株は たい肥に しない。畑の 外へ 持ちだした。';}
      else if(!p.dead&&p.age<1){if(p.hist&&p.hist.length&&p.hist[p.hist.length-1].d===G.day)p.hist.pop();msg='植えた ばかりの 株を 抜いた。';} // 植えて すぐ 抜くのは なかった ことに（たい肥が ふえる・連作の 記録が 消える 抜け道を ふさぐ）
      else{G.compost++;msg=p.dead?'抜いて たい肥に した。失ったのは 時間だけ。':'抜いて たい肥に した。';}
      fx.bits(i,'#7a5a3a');sfx('dig');finishPlot(p);break;}
  }
  say(msg);save();refresh();
}
// ---- 村人に 収穫を たのむ（G.askPick）。とりどきの 作物を 夕方に とって くれる ----
// 土の 中の 作物は とりのこしが 出やすい。しんちょうな 村人が いると 少ない
const VH_LOSS={potato:.15,satsuma:.15,edamame:.08};
function villagerHarvest(ev){
  if(!G.askPick)return;const help=(G.vil||[]).filter(v=>!v.away&&v.cond==='ok');if(!help.length)return;
  const careful=help.some(v=>v.trait==='shincho');
  G.plots.forEach((p,i)=>{if(i>=plotN()||!p.crop||p.dead)return;
    const a=actions(p).find(a=>(a.k==='pick'||a.k==='dig')&&a.hint);if(!a)return;
    const crop=p.crop;VH={loss:(VH_LOSS[crop]||.04)*(careful?.4:1),lost:0,got:[]};
    try{doAction(i,a.k);}finally{const r=VH;VH=null;const n=r.got.reduce((s,[k,v])=>k===crop?s+v:s,0);
      if(n>0)ev.push(help.slice(0,2).map(v=>v.name).join('・')+'が '+CROPS[crop].name+'を '+n+unitOf(crop)+' 収穫して くれた'+(r.lost?'（とりのこし '+r.lost+unitOf(crop)+'）':''));}});
}
function finishPlot(p){const last=CROPS[p.crop]?CROPS[p.crop].fam:null;const keep={fert:p.fert,m:p.m,weeds:p.weeds,hist:p.hist||[],fac:p.fac||{}};if(p.mk)keep.mk=1;resetPlot(p,keep);p.last=last;}

// ---------- 夜：1日の更新 ----------
function pickWx(){const P=WX_P[seasonOf(G.day+1)];const r=rnd();return r<P[0]?'sun':r<P[0]+P[1]?'cloud':'rain';}
function endDay(){
  const ev=[];
  if(G.hero.cond==='hurt'||G.hero.away)villagersWater();
  if(G.keeper===G.day)G.plots.forEach((p,i)=>{if(i<plotN()&&p.crop&&!p.dead&&p.m<45)p.m=60;}); // 留守番の おじいちゃんたちが 水やり
  villagerHarvest(ev);const ev0=WX[G.wx].ev*(.6+Math.max(0,G.temp)/40);const s0=season();const EV0=ev;
  G.plots.forEach((p,i)=>{
    if(i>=plotN()&&!p.mk)return;const ev=p.mk?MEV:EV0;
    const lbl=p.crop?CROPS[p.crop].name:'畑';
    // 草はどこでも のびる
    if(rnd()<(facOf(p).mulch?.05:.28)&&p.weeds<3){p.weeds++;if(p.weeds===2&&p.crop&&!p.dead)ev.push('草が のびてきた（'+(i+1)+'番の 畑）');}
    if(!p.crop){p.m=clamp(p.m-ev0*.8,0,100);return;}
    if(p.dead){p.m=clamp(p.m-ev0*.8,0,100);return;}
    const c=CROPS[p.crop];
    p.m=clamp(p.m-ev0*c.water*(p.age<2?.7:1)*(facOf(p).mulch?.6:1)*(facOf(p).house&&!facOf(p).open?1.15:1),0,100);
    let hurt=0;
    // 見回り：主人公が 家に いて 元気なら、毎日 畑を 見て 小さな 異変（乾き・虫・倒れ）に すぐ 手を 打てる。
    // そのぶん できばえが 少しずつ 上がる（「足音が いちばんの 肥やし」）。遺跡に 出た 日・けがの 日は つかない
    if(p.mk)p.q=Math.min(100,p.q+MIMAWARI*(.4+rnd()*1.3)); // まかせ畑：村の みんなの 世話。日に よって ゆれる（平均で 主人公の 1割増し。手おくれや 天気で 下がる ぶんと あわせて、ふだんは A、ときどき S や B）
    else if(G.hero.cond!=='hurt'&&!G.hero.out)p.q=Math.min(100,p.q+MIMAWARI*(G.hero.eq&&G.hero.eq.x==='x7'?1.5:1)); // むぎわらぼうし
    if(p.m<20){p.stress=(p.stress||0)+1;hurt+=p.crop==='satsuma'?4:12;p.q-=p.crop==='satsuma'?1:4;if(p.m<8)hurt+=6;ev.push(lbl+'が しおれている（土が からから）');}
    if(p.m>90){p.wet++;if(p.wet>=3){hurt+=p.crop==='potato'?15:8;p.q-=3;ev.push(lbl+'の 根が 水で いたんできた');}}else p.wet=0;
    if(p.weeds>=2){hurt+=3;if(p.crop&&!p.dead){p.bp=(p.bp||0)+3;p.bw=(p.bw||0)+3;}}
    if(p.aphid){hurt+=6;p.q-=2;}
    // 連作障害：土から うつる 病気・センチュウ
    if(p.rr>0&&!p.dz&&p.age>=3&&p.age<=12&&rnd()<p.rr/5){const D=dzOf(p.crop);if(D){p.dz=D.n;p.dzk=D.kind;if(p.hist&&p.hist.length)p.hist[p.hist.length-1].dz=D.n;
      if(D.kind==='wilt')ev.push(lbl+'が、葉が 緑のまま 急に しおれた。土の 病気（'+D.n+'）かもしれない');
      else{p.q-=20;ev.push(lbl+'の 育ちが わるい。'+(D.sign||'根が 茶色く いたんでいる')+'…（'+D.n+'）');}}}
    if(p.dz&&p.dzk==='wilt'){hurt+=30;}
    if(p.dz&&p.dzk==='nema'){p.q-=2;}
    // 気温で 育つ 速さが かわる（適温で 1日1段階）
    const T=effTemp(p),rate=growRate(p.crop,T);p.rate=rate;
    if(facOf(p).house&&T>=33){hurt+=6;p.q-=3;ev.push(lbl+'：ハウスの 中が 暑すぎる（'+T+'℃）。窓を あけよう');}
    // 夏の 野菜は 寒さが つづくと かれる（トマトなどは 原産地では 何年も 生きるが、日本の 畑では 冬を こせない 一年草として 育てる）。
    // 前は 育ちが 止まる だけで、年れいも 進まず、いつまでも かれなかった（2026-12-16 持ち主「ミニトマトが ずっと 枯れない」）
    if(TENDER.includes(p.crop)||p.crop==='satsuma'||p.crop==='peanut'){if(T<TEMP[p.crop][0]){p.cold=(p.cold||0)+1;hurt+=4+p.cold*3;
        // サツマイモ・ラッカセイは 芋や サヤが 土の 中に ある。寒さで 葉が かれても、すぐ 掘れば とれる（霜と 同じ あつかい）
        if((p.crop==='satsuma'||p.crop==='peanut')&&p.cold>=5&&!p.frost){const H=HARV[p.crop],lo=p.crop==='satsuma'?8:10;
          if(p.age<lo){p.dead=true;p.cd=1;ev.push(lbl+'：寒さで かれた。'+(p.crop==='satsuma'?'芋':'サヤ')+'が できる 前だった');return;}
          if(p.age<H){p.grown=p.age/H;p.q-=(H-p.age)*2;}p.age=Math.max(p.age,H);p.frost=1;p.cold=0;ev.push(lbl+'：寒さで 葉が かれた。'+(p.crop==='satsuma'?'芋':'サヤ')+'は 土の 中。早めに 掘ろう');return;}
        if((p.crop==='satsuma'||p.crop==='peanut')&&p.frost){if(p.cold>=6){p.dead=true;p.cd=1;ev.push(lbl+'：掘らずに おいた '+(p.crop==='satsuma'?'芋':'サヤ')+'が 寒さで いたんで しまった');return;}}
        else if(p.cold>=5){p.dead=true;p.cd=1;ev.push(lbl+'：寒さが つづいて かれた。夏の 野菜は 冬を こせない');return;}
        else ev.push(lbl+'：寒くて 育ちが 止まっている（'+T+'℃）'+(p.cold>=3?'。このままだと かれる':''));}
      else p.cold=0;}
    if(T>TEMP[p.crop][2]+4){p.q-=3;ev.push(lbl+'：暑すぎて 弱っている（'+T+'℃）');}
    // くり返し とれる 作物：つぎに とる 実の できばえは、その 実が 育った あいだの ようす（水の 多すぎ・少なすぎ、暑さ・寒さ）で きまる。
    // 前は 株の できばえ（p.q）だけで きまり、最初に S なら ずっと S だった（2026-12-16 持ち主の 指摘）
    // 1回 とる 作物も 同じ：育った あいだ ぜんぶの ようすの 平均が、とる ときの できばえに ひびく（たい肥2で 植えると 最初から S の まま だった）
    {const [mn,lo0,hi]=TEMP[p.crop],lo=(mn+lo0)/2;let pen=0;if(p.m<30)pen+=6;else if(p.m<45)pen+=2;if(p.m>92)pen+=4;const pw=pen;if(T<lo)pen+=Math.min(8,(lo-T)*1.5); // 寒さは 育つ 下限と 適温の 間より 下で
      if(T>hi)pen+=Math.min(8,(T-hi)*1.5);
      if(p.crop==='tomato'||p.crop==='strawberry'){if(G.wx==='rain')pen+=6;else if(G.wx==='cloud')pen+=2;} // 日ざしが 少ないと あまみが のらない
      if(rate>0){p.bp=(p.bp||0)+pen;p.bw=(p.bw||0)+pw;p.bd=(p.bd||0)+1;}} // 休んで いる 日（冬越し など）は 数えない
    if(p.frost&&p.crop==='satsuma')p.q-=10;
    p.gp=(p.gp||0)+rate;let a=p.age;
    while(p.gp>=1){p.gp-=1;p.age++;a=p.age;
    switch(p.crop){
      // とりのこした ものも、いつまでも 畑に のこらない（2026-12-16：ミニトマトと 同じく「ずっと そのまま」を なくす）。
      // ラディッシュは とうが 立って 花が さき、根は 食べられなく なる。ジャガイモは 土の 中で いずれ くさる
      case 'radish':if(a>=7){p.q-=12;}if(a===4)ev.push('ラディッシュが とりどき');
        if(a===10)ev.push('ラディッシュの とうが 立ちはじめた。早く 抜こう');if(a>=13&&p.seedFrom==null){p.dead=true;ev.push('ラディッシュに 花が さいた。根は もう 食べられない');}break;
      case 'potato':
        if(!p.frost&&a<13&&meanTemp(G.day)>25&&!facOf(p).house){if(a<6){p.dead=true;ev.push(lbl+'：暑さで ジャガイモが かれた。芋が できる 前だった');break;}
          p.grown=a/13;p.q-=(13-a)*2;p.age=13;p.frost=1;p.hot=1;ev.push(lbl+'：暑さで ジャガイモの 葉が かれた。芋は 土の 中。早めに 掘ろう');break;}
        if(a===5&&!p.thinned){p.q-=6;ev.push('ジャガイモの 芽が 多いまま…小さい 芋が ふえそう');}
        if(a===10&&!p.earthed){p.green=true;p.q-=12;ev.push('ジャガイモが 土から 顔を だして 緑に なった');}
        if(a===13)ev.push('ジャガイモの 葉が かれてきた。掘りどき');
        if(a>=19)p.q-=5;if(a===28)ev.push('掘らずに おいた ジャガイモが いたみはじめた');if(a>=32){p.dead=true;ev.push('土の 中で ジャガイモが くさって しまった');}break;
      case 'tomato':
        if(a>=3&&!p.staked){hurt+=8;p.q-=3;ev.push('ミニトマトの くきが たおれかけている');}
        if(a>=2&&a%2===0&&p.shoots<4){p.shoots++;if(p.shoots===1)ev.push('ミニトマトに わき芽が 出てきた');}
        if(p.shoots>=2)p.q-=(p.shoots-1)*3;
        if(p.r>0)p.stale++;
        if(p.stale>=3&&p.r>0){const lost=Math.ceil(p.r/2);p.r-=lost;ev.push('とりおくれた ミニトマトが '+lost+'こ 落ちた');}
        if(a>=7&&a<28){const add=p.hp>60?2:1;if(p.r===0&&!p.r1){p.r1=1;ev.push('ミニトマトが 赤く なった');}p.r=Math.min(12,p.r+add);}
        if(a>=30&&p.seedFrom==null){p.dead=true;p.done=true;ev.push('ミニトマトが 役目を おえた');}
        break;
      case 'eggplant':
        if(p.r>0){p.stale++;if(p.stale>=2)p.q-=6;}
        if(a>=HARV.eggplant&&a<28){if(p.m>=35){if(p.r===0&&!p.r1){p.r1=1;ev.push('ナスが とれる 大きさに なった');}p.r=Math.min(6,p.r+1);}else{p.q-=4;ev.push('水が たりず、ナスの 実が かたい');}}
        if(a>=30&&p.seedFrom==null){p.dead=true;p.done=true;ev.push('ナスが 役目を おえた');}
        break;
      case 'melon':case 'pumpkin':{const P=GOURD[p.crop];
        if(p.poll==null){
          // 外の 畑では 虫が 花粉を はこぶ ことも ある（ハウスの 中では 虫が 来ない）。手で 授粉すれば たしか
          if(p.flower&&!facOf(p).house&&rnd()<.35){p.poll=a;p.flower=false;ev.push(lbl+'の 雌花に 虫が 来て、花粉を はこんだ');}
          else if(p.flower){p.flowerAge++;if(p.flowerAge>=2){p.flower=false;p.nextFlower=a+2;ev.push(lbl+'の 雌花が しぼんだ。次の 花を 待とう');}}
          else if(a>=p.nextFlower){p.flower=true;p.flowerAge=0;ev.push(lbl+'の 雌花が さいた！');}
        }else{
          const d=a-p.poll;
          if(d===P.ready)ev.push(lbl+'の とりどき（授粉から '+P.ready+'日）');
          if(p.crop==='melon'){if(d>=8){p.q-=10;}if(d>=9&&!p.cracked&&rnd()<.5){p.cracked=1;ev.push('とりおくれた スイカが 割れた');}}
          else if(d>=P.late)p.q-=4;
        }
        break;}
      case 'cucumber':
        if(a>=3&&!p.staked){p.q-=3;if(a===3)ev.push('キュウリの つるが 地面を はいはじめた');}
        if(p.r>0){p.stale++;p.q-=6;if(p.stale===1)ev.push('とりわすれた キュウリが 大きく なりすぎた');}
        if(a>=5&&a<14){const add=p.hp>60?2:1;if(p.r===0&&!p.r1){p.r1=1;ev.push('キュウリが とれる 大きさに なった');}p.r=Math.min(8,p.r+add);}
        if(a>=15&&p.seedFrom==null){p.dead=true;p.done=true;ev.push('キュウリが 役目を おえた。夏に もう一度 植えると 秋まで とれる');} // 1株で とれるのは 2か月 前後（めやす）
        break;
      case 'shishito':
        if(p.r>0){p.stale++;if(p.stale>=3)p.q-=3;}
        if(a>=7&&a<28){if(p.r===0)ev.push('シシトウが とれはじめた');p.r=Math.min(10,p.r+1);}
        if(a>=30&&p.seedFrom==null){p.dead=true;p.done=true;ev.push('シシトウが 役目を おえた');}
        break;
      case 'pea':
        // 冬の 前に 大きく なりすぎると 寒さで いたむ（いわき市・オールアバウトの 栽培の 話より）
        if(a>=8&&a<12&&meanTemp(G.day)<7){p.q-=5;p.hp-=6;if(!p.coldHurt){p.coldHurt=1;ev.push('エンドウが 冬の 前に 大きく なりすぎて、寒さで いたんだ');}}
        if(p.r>0){p.stale++;if(p.stale>=3)p.q-=3;}
        if(a>=12&&a<22){if(p.r===0)ev.push('エンドウの サヤが とれはじめた');p.r=Math.min(10,p.r+1);}
        if(p.seedFrom==null&&(a>=24||(a>=12&&meanTemp(G.day)>24))){p.dead=true;p.done=true;ev.push(a>=24?'エンドウが 役目を おえた':'エンドウが 暑さで 役目を おえた');}
        break;
      case 'edamame':if(a===9)ev.push('エダマメの サヤが ふくらんだ');if(a>=10){p.q-=15;if(a===10)ev.push('エダマメの 豆が かたく なってきた');}break;
      case 'satsuma':if(a===16)ev.push('サツマイモの 掘りどき');if(a>=24)p.q-=3;break;
      case 'corn':

        if(a===12)ev.push('トウモロコシの ひげが 茶色く なった。とりどき');
        if(a>=14)p.q-=10;break;
      case 'strawberry':
        if(season()===3)break;
        if(season()<=1&&a>=8&&a%3===2&&(p.runners||0)<3){p.runners=(p.runners||0)+1;if(p.runners===1)ev.push('イチゴの ランナーが のびてきた');}
        if(p.runners)p.q-=p.runners*2;
        if(p.r>0){p.stale++;if(p.stale>=2)p.q-=6;}
        // 実が なるのは 春だけ（冬の 寒さを こえて 花芽が できる）
        if((season()===0&&dayIn()>=8||season()===1&&dayIn()<=2)&&a>=9&&a<28){if(p.r===0&&!p.r1){p.r1=1;ev.push('イチゴが 赤く なった');}p.r=Math.min(6,p.r+1);}
        if(a>=30&&p.seedFrom==null){p.dead=true;p.done=true;ev.push('イチゴが 役目を おえた');}
        break;
    }}
    // とりのこし：1回 とる 作物も いつまでも 畑に のこらない（ハウスで 寒さに あたらない と いつまでも のこった。2026-12-16 レビュー）
    if(!p.dead&&['edamame','corn','pumpkin','melon','satsuma','peanut'].includes(p.crop)&&p.seedFrom==null){
      if(actions(p).some(x=>x.k==='dig'&&x.hint)){p.ov=(p.ov||0)+1;if(p.ov>=3)p.q-=3;
        if(p.ov===8)ev.push(lbl+'：とりのこした '+CROPS[p.crop].name+'が いたみはじめた');
        if(p.ov>=12){p.dead=true;ev.push(lbl+'：とりのこした '+CROPS[p.crop].name+'が いたんで しまった');}}
      // スイカ・カボチャ：実が つかないまま（授粉されない まま）季節が すぎたら おわり
      if(!p.dead&&(p.crop==='melon'||p.crop==='pumpkin')&&p.poll==null&&p.age>=24){p.dead=true;ev.push(lbl+'：実が つかないまま 季節が すぎた。'+(facOf(p).house?'ハウスの 中は 虫が 来ないので、手で 授粉する':'雌花に 花粉が つかなかった'));}}
    // 種用に のこした 株も、種を とらずに おくと こぼれて しまう
    if(!p.dead&&p.seedFrom!=null&&SEEDABLE[p.crop]!=null&&G.day-p.seedFrom>SEEDABLE[p.crop]+12){p.dead=true;p.seedFrom=null;ev.push(lbl+'：種を とらずに おいたので、こぼれて しまった');}
    // 虫
    if(!p.aphid&&a>=2&&!['radish','satsuma'].includes(p.crop)&&rnd()<(facOf(p).net?.007:.07)){p.aphid=true;ev.push(lbl+'に アブラムシが ついた');}
    if(hurt===0&&!(p.dz&&p.dzk==='wilt'))p.hp=Math.min(p.maxHp,p.hp+6);else p.hp-=hurt;
    p.q=clamp(p.q,0,100);
    if(p.hp<=0&&!p.dead){p.dead=true;p.hp=0;ev.push(lbl+'が かれてしまった…');}
  });
  // アブラムシは となりへ うつる
  const aph=G.plots.map(p=>p.aphid);
  aph.forEach((v,i)=>{if(!v)return;for(const j of [i-1,i+1,i-3,i+3]){if(j<0||j>=G.plots.length||(Math.abs(j-i)===1&&Math.floor(j/3)!==Math.floor(i/3))||!!G.plots[j].mk!==!!G.plots[i].mk)continue;const q=G.plots[j];if(q.crop&&!q.dead&&!['radish','satsuma','corn'].includes(q.crop)&&!q.aphid&&!facOf(q).net&&rnd()<.2){q.aphid=true;}}});
  // きょうの 食事の バランス
  const gs=G.today.groups||[];const br=BAL_BONUS[Math.min(4,gs.length)]||0;
  if(br>0&&G.today.exp>0){const b=Math.round(G.today.exp*br);const ups=feedAll(b);if(ups.length)setTimeout(()=>levelUp(ups),900);ev.push('きょうの 食事は '+gs.join('・')+'。バランス ボーナス +'+b+'けいけん');}
  else if(gs.length===1&&G.today.exp>0)ev.push('きょうは '+gs[0]+'ばかり 食べた。ちがう なかまも 食べると ボーナスが つく');
  G.today={exp:0,groups:[]};
  for(const k in CROPS){G.demand[k]=Math.min(1,dem(k)+DEM_REC);G.app[k]=Math.min(1,app(k)+APP_REC);}
  // 次の日
  G.day++;G.wx=G.fc;G.temp=G.ftemp??rollTemp(G.day,G.wx);if(G.fc3&&G.fc2!=null){G.fc=G.fc2;G.ftemp=G.ftemp2;}else{G.fc=pickWx();G.ftemp=rollTemp(G.day+1,G.fc);}
  if(G.fc3){G.fc2=pickWx();G.ftemp2=rollTemp(G.day+2,G.fc2);} // 観測所の 予報：あさって まで
  // 霜：寒い 日に おりやすい
  // 霜は 前の 日の 朝に「兆し」として 知らせる（happen.js）。覆いを かけて いれば おりても 守れる
  G.frostToday=false;signNight(ev);
  G.plots.forEach((p,i)=>{if(p.cover&&G.day>=p.cover.d0+CURE[p.cover.k].days){const k=p.cover.k;p.cures=(p.cures||[]).concat([{k,d:G.day}]).slice(-4);delete p.cover;if(k==='mari')p.fert=Math.min(2,(p.fert||0)+1);
    ev.push((i+1)+'番の 畑の '+(k==='solar'?'太陽熱消毒が おわった。ビニールを はずした':'マリーゴールドを 土に すきこんだ。センチュウが へった')+'（連作の おそれが へる）');}});
  // かごの 中身が 傷む
  G.lots=G.lots.filter(l=>{if(l.c==='green')return true;const S=SHELF[l.c]||1;
    if(G.day-l.d>S){const cp=Math.max(1,Math.ceil(l.n/10));G.compost+=cp;ev.push(CROPS[l.c].name+' '+l.n+unitOf(l.c)+'が 傷んでしまった。たい肥に した（たい肥 +'+cp+'）');return false;}
    if(S<=2&&G.day-l.d===S)ev.push('かごの '+CROPS[l.c].name+'は きょうまで。売るか 食べよう');
    return true;});
  const s1=season();
  if(s1!==s0)ev.unshift(SEASONS[s1]+'が きた。');
  if(G.frostToday){ev.unshift('❄ しもが おりた（'+G.temp+'℃）');
    G.plots.forEach(p=>{if(!p.crop||p.dead)return;if(facOf(p).house)return;if(p.mk&&p.frostSafe)return; // まかせ畑は 村の みんなが 覆いを かける（ときどき まにあわない）
      if(p.crop==='potato'&&p.frost)return;if(p.crop==='satsuma'&&p.frost)return;
      if(p.crop==='peanut'&&p.frost)return;
      if(p.crop==='peanut'){if(p.age<10){p.dead=true;p.frz=1;(p.mk?MEV:ev).push('サヤが できる 前に、しもで ラッカセイが かれた');return;}
        if(p.age<19){p.grown=p.age/19;p.q-=(19-p.age)*2;p.age=19;}p.frost=1;(p.mk?MEV:ev).push('しもで ラッカセイの 葉が かれた。サヤは 土の 中。早めに 掘ろう');return;}
      if(p.crop==='potato'){if(p.age<6){p.age=Math.max(0,p.age-2);p.q-=6;p.thinned=false;(p.mk?MEV:ev).push('しもで ジャガイモの 葉が 黒く なった。わき芽が また のびて くる');return;} // 若い 株は かれずに もどる（茨城県 晩霜対策）
        if(p.age<13){p.grown=p.age/13;p.q-=(13-p.age)*3;p.age=13;}p.frost=1;(p.mk?MEV:ev).push('しもで ジャガイモの 葉が かれた。芋は 土の 中に ある'+(p.grown?'（まだ 小さい）':'')+'。早めに 掘ろう');return;}
      if(p.crop==='satsuma'){if(p.age<8){p.dead=true;p.frz=1;(p.mk?MEV:ev).push('芋が できる 前に、しもで サツマイモが かれた');return;}
        if(p.age<16)p.grown=p.age/16;p.q-=25;p.age=Math.max(p.age,16);p.frost=1;(p.mk?MEV:ev).push('しもで サツマイモの つるが かれた。芋は 寒さに 弱いので、すぐ 掘ろう');return;}
      if(TENDER.includes(p.crop)){p.dead=true;p.frz=1;(p.mk?MEV:ev).push('しもで '+CROPS[p.crop].name+'が かれた');}});}
  if(G.wx==='rain'){
    G.plots.forEach(p=>{if(facOf(p).house)return;const before=p.m;p.m=clamp(p.m+50,0,100);
      if(p.crop&&!p.dead&&before<25){
        if(p.crop==='tomato'&&p.r>0){const n=Math.ceil(p.r/2);p.cracked+=n;p.q-=5;(p.mk?MEV:ev).push('かわいた あとの 雨で、ミニトマトが '+n+'こ 割れた');}
        if(p.crop==='cucumber'&&p.r>0){p.q-=3;}
        if(p.crop==='melon'&&p.poll!=null&&G.day&&p.age-p.poll>=4&&!p.cracked&&rnd()<.5){p.cracked=1;(p.mk?MEV:ev).push('かわいた あとの 雨で、スイカに ひびが はいった');}
      }});
  }
  // かん水チューブ
  G.plots.forEach((p,i)=>{if(facOf(p).tube&&p.m<45){p.m=62;p.tubed=1;}else p.tubed=0;});
  ev.push(...villageNight());
  rollSign(G.flags&&G.flags.invite===1);
  save();
  return [...new Set(ev)];
}

// ---------- 音 ----------
let AC=null;
function sfx(kind){if(VH)return;
  if(!G||!G.snd||!seVol())return;
  // 戦いと 同じ AudioContext を 使う（ブラウザに よっては 数に 上限が ある）
  try{if(!ensureAudio())return;AC=SND.a;}catch(e){return;}lastSE=performance.now();
  const seq={water:[[660,.05],[520,.05],[440,.08]],dig:[[180,.05],[140,.06]],pick:[[880,.04],[1100,.05]],
    poll:[[990,.05],[1320,.05],[1760,.08]],harvest:[[523,.07],[659,.07],[784,.07],[1046,.14]],night:[[392,.18],[330,.18],[262,.3]],
    morning:[[523,.1],[659,.1],[784,.2]],tap:[[700,.03]],step:[[120,.025]],stamp:[[220,.06],[880,.05],[1175,.12]],plant:[[300,.05],[600,.06],[900,.1]],fanfare:[[784,.08],[784,.08],[784,.08],[1046,.3],[988,.1],[1046,.4]]}[kind]||[];
  let t=AC.currentTime+.02;
  for(const [f,d] of seq){const o=AC.createOscillator(),g=AC.createGain();o.type=kind==='dig'||kind==='step'?'triangle':'square';o.frequency.value=f;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.045*seVol(),t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02);t+=d*.9;}
}

// ---------- 描画の道具 ----------
const P=(x,y,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),1,1);};
const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
function ell(cx,cy,rx,ry,c){ctx.fillStyle=c;for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry+.01))));ctx.fillRect(Math.round(cx-w),Math.round(cy+y),w*2+1,1);}}
const FSPR=new Map();
function sprite(pose,view){const k=(view||'side')+JSON.stringify(pose);if(!FSPR.has(k)){const Rr=view==='front'?renderFront(pose):view==='back'?renderBack(pose):renderWombat(pose);const c=document.createElement('canvas');c.width=Rr.W;c.height=Rr.H;const x=c.getContext('2d');
  for(let y=0;y<Rr.H;y++)for(let i=0;i<Rr.W;i++){const kk=Rr.img[y*Rr.W+i];if(!kk)continue;x.fillStyle=PAL[kk]||kk;x.fillRect(i,y,1,1);}FSPR.set(k,c);}return FSPR.get(k);}

// ---------- 畑の配置 ----------
const PW=60,PH=44,PX0=14,PGX=8;
let PLOTS=[],ROW1=0,ROW2=0,TOPLANE=0;
const VLANES=[8,PX0+PW+PGX/2,PX0+2*PW+PGX*1.5,216];
function layout(){
  ROW2=H-72;ROW1=ROW2-70;TOPLANE=ROW1-6;
  // 畑の 置き方は 畑の 数で かわる：1つなら まんなか、3つまでは 横1列、4つからは 2列（たがやす 前の 場所も ふくめて ならべる）
  let n=1;try{n=Math.min(6,plotN()+(curQ().id==='expand'?1:0));}catch(e){}
  const top=n===4?2:3; // 4つの ときは 2つずつ 2列
  const rowOf=i=>n<=3?0:(i<top?0:1),inRow=r=>n<=3?n:(r===0?top:n-top),col=i=>n<=3?i:(i<top?i:i-top);
  PLOTS=[0,1,2,3,4,5].map(i=>{const r=rowOf(i),k=inRow(r),c=col(i),x0=Math.round(W/2-(k*PW+(k-1)*PGX)/2);
    return {x:x0+c*(PW+PGX),y:n<=3?Math.round((ROW1+ROW2)/2):(r?ROW2:ROW1),w:PW,h:PH,hide:i>=n};});
  if(window._crewReady){crew[1].y=crew[2].y=TOPLANE;if(!me.busy){me.y=nearestLane(me.y);} }
}
const laneOf=i=>PLOTS[i]?PLOTS[i].y+PH+14:H-6;
function nearestLane(y){const L=[TOPLANE,ROW1+PH+14,H-6];let b=L[0];for(const v of L)if(Math.abs(v-y)<Math.abs(b-y))b=v;return b;}

layout();
// ---------- ウォンバット ----------
const crew=[
  {x:150,y:TOPLANE,face:1,path:[],busy:null,t:0,pose:'idle',main:true},
  {x:30,y:TOPLANE,face:1,idle:'sit',t:0},
  {x:196,y:TOPLANE,face:-1,idle:'nap',t:0},
];
const me=crew[0];window._crewReady=1;
// 畑で くつろぐ 仲間：仲間に なった 村人だけ（パーティの 2匹目・3匹目）。遠征中・けが中は いない
function crewMate(w){const i=crew.indexOf(w);const m=G&&G.party[i];return m&&!m.away&&m.cond!=='hurt'?m:null;}
let queue=[];
function goTo(i,k){
  const pl=PLOTS[i];const tx=Math.round(pl.x+pl.w/2),ty=laneOf(i);
  const path=[];
  if(Math.abs(me.y-ty)>1){
    let best=VLANES[0];for(const v of VLANES)if(Math.abs(v-me.x)+Math.abs(v-tx)<Math.abs(best-me.x)+Math.abs(best-tx))best=v;
    path.push([best,me.y],[best,ty]);
  }
  path.push([tx,ty]);
  me.path=path;me.busy={i,k,phase:'walk',t:0};
}
function busy(){return !!me.busy;}

// ---------- 演出（パーティクル） ----------
let parts=[];let basketBump=0;
const fx={
  water(i){const pl=PLOTS[i];for(let n=0;n<26;n++)parts.push({x:me.x+me.face*14,y:me.y-24,vx:(pl.x+pl.w/2-me.x)/26+(rnd()-.5)*1.2,vy:-1.6-rnd(),g:.12,life:30+rnd()*10,c:rnd()<.5?'#8ac8f0':'#c8e8ff',sz:1,delay:n*1.2,splash:pl.y+pl.h-8});},
  bits(i,c){const pl=PLOTS[i];for(let n=0;n<14;n++)parts.push({x:pl.x+pl.w/2+(rnd()-.5)*16,y:pl.y+pl.h-12,vx:(rnd()-.5)*2,vy:-1.5-rnd()*1.5,g:.15,life:26,c,sz:rnd()<.3?2:1,delay:rnd()*6});},
  plant(i,key){const pl=PLOTS[i];const V=VIS[key]||[[0,0]];
    for(const [dx,dy] of V)for(let n=0;n<4;n++)parts.push({x:pl.x+pl.w/2+dx+(rnd()-.5)*4,y:pl.y-6+dy,vx:(rnd()-.5)*.4,vy:.6+rnd()*.6,g:.08,life:22,c:'#e8d0a0',sz:1,delay:n*3,splash:pl.y+pl.h-9+dy});
    for(let n=0;n<14;n++)parts.push({x:pl.x+pl.w/2+(rnd()-.5)*pl.w*.8,y:pl.y+pl.h-10,vx:(rnd()-.5)*.6,vy:-.5-rnd()*.8,g:0,life:40,c:rnd()<.5?'#b8f080':'#fff6a0',sz:1,tw:1,delay:10+rnd()*10});},
  sparkle(i){const pl=PLOTS[i];for(let n=0;n<16;n++)parts.push({x:pl.x+pl.w/2+12+(rnd()-.5)*10,y:pl.y+pl.h-14+(rnd()-.5)*8,vx:(rnd()-.5)*.8,vy:-.4-rnd()*.6,g:0,life:40,c:rnd()<.5?'#fff2a0':'#ffd040',sz:1,tw:1,delay:rnd()*10});},
  harvest(i,n,crop){if(VH)return;const pl=PLOTS[i];const col={radish:'#d8344a',potato:'#c8a060',tomato:'#e83a2a',eggplant:'#4a2a5a',melon:'#3f8a3a',cucumber:'#2f7a2a',shishito:'#6ac040',edamame:'#8ac060',satsuma:'#a83a5a',pumpkin:'#2f5a3a',corn:'#f0d040',strawberry:'#e8303a',pea:'#7ac050',peanut:'#c8a070'}[crop]||'#c8a060';
    for(let k=0;k<Math.min(n,10);k++)parts.push({x:pl.x+pl.w/2+(rnd()-.5)*14,y:pl.y+pl.h-14,home:1,t:0,delay:k*4,c:col,sz:crop==='melon'?4:2,life:80});
    for(let k=0;k<18;k++)parts.push({x:pl.x+pl.w/2,y:pl.y+pl.h-16,vx:(rnd()-.5)*3,vy:-1-rnd()*2,g:.08,life:30,c:'#fff6c0',sz:1,tw:1});},
};
function stepParts(){
  for(const q of parts){
    if(q.delay>0){q.delay--;continue;}
    q.life--;
    if(q.home){q.t++;const k=Math.min(1,q.t/40);const sx=q.sx??(q.sx=q.x),sy=q.sy??(q.sy=q.y);const ex=212,ey=10;
      q.x=sx+(ex-sx)*k;q.y=sy+(ey-sy)*k-Math.sin(k*Math.PI)*40;if(k>=1){q.life=0;basketBump=8;}}
    else{q.vy+=q.g;q.x+=q.vx;q.y+=q.vy;if(q.splash&&q.y>q.splash){q.life=0;for(let s=0;s<2;s++)parts.push({x:q.x,y:q.splash,vx:(rnd()-.5)*1.4,vy:-.6-rnd()*.6,g:.12,life:8,c:'#c8e8ff',sz:1});}}
  }
  parts=parts.filter(q=>q.life>0);
}
function drawParts(){for(const q of parts){if(q.delay>0)continue;if(q.tw&&(q.life>>2)%2)continue;R(q.x,q.y,q.sz,q.sz,q.c);}}

// ---------- 背景 ----------
let rain=[];for(let i=0;i<70;i++)rain.push({x:rnd()*W,y:rnd()*H,s:3+rnd()*2});
const clouds=[{x:20,y:14,w:30},{x:120,y:24,w:40},{x:180,y:10,w:26}];
function drawSky(t){
  const wx=G.wx;
  const top=wx==='rain'?'#7a8494':wx==='cloud'?'#a8b8c8':'#7ec0ee',bot=wx==='rain'?'#a0a8b0':wx==='cloud'?'#cfd8de':'#cfeaf6';
  for(let y=0;y<64;y++){const k=y/64;ctx.fillStyle=mix(top,bot,k);ctx.fillRect(0,y,W,1);}
  if(wx==='sun'&&!(night&&night.k>.4)){const sx=184,sy=18;ell(sx,sy,8,8,'#fff2a0');ell(sx,sy,6,6,'#ffe066');
    if(!G.reduce)for(let a=0;a<8;a++){const ang=a*Math.PI/4+t*.4;const r1=11,r2=14+Math.sin(t*3+a)*1.5;for(let r=r1;r<r2;r++)P(sx+Math.cos(ang)*r,sy+Math.sin(ang)*r,'#ffe88a');}}
  const cc=wx==='rain'?'#8a929c':'#ffffff',cs=wx==='rain'?'#6a727c':'#dfe8ee';
  const cn=wx==='sun'?1:3;
  for(let k=0;k<cn;k++){const c=clouds[k];const x=((c.x+(G.reduce?0:t*(3+k)))%(W+60))-30;
    ell(x,c.y+2,c.w/2,5,cs);ell(x-c.w/5,c.y,c.w/4,5,cc);ell(x+c.w/6,c.y-2,c.w/4,6,cc);ell(x,c.y+1,c.w/2-2,4,cc);}
  // 遠くの丘
  for(let x=0;x<W;x++){const h=50+Math.round(Math.sin(x*.035)*5+Math.sin(x*.09+1)*2);R(x,h,1,70-h,wx==='rain'?'#6e8a64':'#86a86a');}
  // ユーカリの木
  for(const [tx,s] of [[14,1],[60,.8],[150,.9],[206,1.1]]){
    R(tx,40-8*s,2,26*s,'#e8e0d0');P(tx+1,46,'#c8bca8');P(tx,52,'#c8bca8');
    ell(tx+1,36-8*s,9*s,6*s,wx==='rain'?'#5a7a5a':'#6f9a6a');ell(tx-3,38-6*s,5*s,4*s,'#86ac7e');ell(tx+5,34-9*s,5*s,4*s,'#5f8a5a');}
  // 草地
  R(0,62,W,H-62,wx==='rain'?'#6a9a4a':'#7cb256');
  for(let i=0;i<120;i++){const x=(i*53)%W,y=64+((i*97)%(H-64));P(x,y,'#94c86a');if(i%11===0){P(x+1,y,'#f4e870');}}
  // 柵
  const fy=ROW1-30;
  if(fy>70){for(let x=2;x<W;x+=12){R(x,fy-6,2,9,'#a8845a');P(x,fy-6,'#c8a478');}R(0,fy-4,W,1,'#8a6a44');R(0,fy,W,1,'#8a6a44');}
  // 巣穴（村の家）
  const hy=Math.round(Math.max(76,Math.min(fy-14,(64+fy)/2+4)));
  for(let y=hy+6;y<fy+2;y++){const x=108+Math.round(Math.sin(y*.12)*6);R(x-4,y,9,1,'rgba(190,160,110,.55)');}
  ell(108,hy,18,10,'#8a6a4a');ell(108,hy-2,13,7,'#9a7a56');ell(108,hy+3,7,6,'#2a1a10');R(96,hy-9,2,3,'#6a8a4a');ell(97,hy-10,3,2,'#7cb256');
  for(const [bx_,by_] of [[30,hy+4],[190,hy+2],[150,hy+12],[64,hy+14]]){if(by_>fy-4)continue;ell(bx_,by_,7,4,'#5f9a46');ell(bx_-2,by_-2,4,3,'#74b058');P(bx_+3,by_-1,'#f0e070');P(bx_-3,by_+1,'#f6a0b0');}
  // ほかの 村の ウォンバット（遠く）
  if(hy-62>6){for(const [vx,vy] of [[160,66],[176,68]]){ell(vx,vy,3,2,'#6e5640');P(vx+3,vy-1,'#5a4434');}}
  // 水がめ
  const wy=ROW1-20;R(56,wy-10,10,11,'#7a5a8a');R(55,wy-11,12,2,'#9a7aa8');R(57,wy-10,8,2,'#4a7ab0');P(58,wy-9,'#8ac0f0');R(57,wy-6,1,5,'#9a7aa8');
  // たい肥置き場（ためた 量で 大きくなる）
  const pn=Math.min(6,G.compost);const cx=168,cy=fy-7;R(cx-11,cy-8,1,9,'#8a6a44');R(cx+11,cy-8,1,9,'#8a6a44');R(cx-11,cy,23,1,'#8a6a44');
  if(pn)ell(cx,cy-1,3+pn*1.2,1+pn*.8,'#4a3020');if(pn>2){P(cx-2,cy-3,'#8a6a3a');P(cx+3,cy-2,'#a8844a');}
  // 小道
  R(0,ROW1+PH+6,W,10,'rgba(170,140,90,.35)');R(0,H-12,W,10,'rgba(170,140,90,.35)');
}
function mix(a,b,k){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const A=p(a),B=p(b);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*k)).join(',')+')';}

// ---------- 畑と作物の絵 ----------
let sel=-1;
function soilCol(m){return m<20?'#c8a272':m<35?'#a87a4c':m>90?'#56381f':'#8a5f3a';}
const CROP_COL={radish:'#d8344a',potato:'#c8a060',tomato:'#e83a2a',eggplant:'#5a2a6a',melon:'#3f8a3a',cucumber:'#2f7a2a',shishito:'#6ac040',edamame:'#8ac060',satsuma:'#a83a5a',pumpkin:'#2f5a3a',corn:'#f0d040',strawberry:'#e8303a',pea:'#7ac050',peanut:'#c8a070'};
function drawTag(i,t){
  const pl=PLOTS[i],p=G.plots[i];if(!p.crop)return;
  const since=p.planted?(performance.now()-p.planted)/1000:9;const pop=since<.6&&!G.reduce?Math.round((1-since/.6)*-6):0;
  const x=pl.x+pl.w-9,y=pl.y-4+pop;
  R(x+3,y+5,1,7,'#7a5232');R(x,y,8,6,'#f4e6c4');R(x,y,8,1,'#fff8e0');R(x,y+5,8,1,'#c8a878');ell(x+4,y+3,1.5,1.5,p.dead?'#8a7a6a':CROP_COL[p.crop]||'#888');
  if(since<1.2&&!G.reduce){const k=since/1.2;ctx.strokeStyle='rgba(255,250,180,'+(1-k).toFixed(2)+')';ctx.lineWidth=1;ctx.strokeRect(pl.x-2-k*4,pl.y-2-k*4,pl.w+4+k*8,pl.h+4+k*8);}
}
function drawPlot(i,t){
  const pl=PLOTS[i],p=G.plots[i];
  if(i>=plotN()){ // まだ 畑では ない。「たがやそう」の ときだけ、つぎの 場所に くいと なわを 出す
    if(pl.hide||i!==plotN())return;
    R(pl.x,pl.y,pl.w,pl.h,'#6a9a3e');for(let k=0;k<20;k++){const x=pl.x+2+((k*29+i*7)%(pl.w-4)),y=pl.y+3+((k*17+i*3)%(pl.h-6));R(x,y,1,3,k%3?'#4f8a2e':'#8ac24e');}
    for(const [a,b] of [[0,0],[pl.w-2,0],[0,pl.h-2],[pl.w-2,pl.h-2]]){R(pl.x+a,pl.y+b-6,2,8,'#a8783a');}
    const blink=(t*2|0)%2;R(pl.x,pl.y-4,pl.w,1,blink?'#fff8d0':'#d8c090');R(pl.x,pl.y+pl.h-4,pl.w,1,blink?'#fff8d0':'#d8c090');R(pl.x,pl.y-4,1,pl.h,blink?'#fff8d0':'#d8c090');R(pl.x+pl.w-1,pl.y-4,1,pl.h,blink?'#fff8d0':'#d8c090');
    return;}
  R(pl.x-1,pl.y-1,pl.w+2,pl.h+2,'#5a3e24');
  R(pl.x,pl.y,pl.w,pl.h,soilCol(p.m));
  for(let y=pl.y+5;y<pl.y+pl.h;y+=7)R(pl.x+2,y,pl.w-4,1,'rgba(40,20,8,.25)');
  if(p.m<20)for(let k=0;k<6;k++){const x=pl.x+6+((k*17+i*5)%(pl.w-12)),y=pl.y+6+((k*11)%(pl.h-12));P(x,y,'#8a6a42');P(x+1,y+1,'#8a6a42');P(x+2,y+1,'#8a6a42');}
  if(p.m>90)for(let k=0;k<4;k++){const x=pl.x+8+((k*19+i*7)%(pl.w-16)),y=pl.y+8+((k*13)%(pl.h-14));R(x,y,4,1,'#7aa0c0');R(x+1,y+1,2,1,'#a8c8e0');}
  for(let k=0;k<p.fert*6;k++)P(pl.x+4+((k*23)%(pl.w-8)),pl.y+4+((k*31)%(pl.h-8)),'#2e1e10');
  const F=facOf(p);
  if(F.mulch){R(pl.x+2,pl.y+3,pl.w-4,pl.h-6,'#2a2a30');for(let y=pl.y+8;y<pl.y+pl.h-4;y+=9)R(pl.x+3,y,pl.w-6,1,'#3a3a44');R(pl.x+2,pl.y+3,pl.w-4,1,'#4a4a56');
    if(p.crop&&!p.dead){const V=VIS[p.crop]||[[0,0]];for(const [dx,dy] of V)ell(pl.x+pl.w/2+dx,pl.y+pl.h-9+dy,3,1.5,soilCol(p.m));}}
  if(p.cover&&p.cover.k==='solar'){ctx.fillStyle='rgba(220,240,255,.45)';ctx.fillRect(pl.x+1,pl.y+1,pl.w-2,pl.h-2);for(let y=pl.y+3;y<pl.y+pl.h-2;y+=6)R(pl.x+2,y,pl.w-4,1,'rgba(255,255,255,.5)');
    for(let k=0;k<8;k++)P(pl.x+4+((k*13)%(pl.w-8)),pl.y+4+((k*7)%(pl.h-8)),'rgba(180,220,255,.9)');if(!G.reduce){const s=(t*20)%(pl.w+20)-10;for(let k=0;k<4;k++)P(pl.x+s+k,pl.y+3+k,'#ffffff');}R(pl.x,pl.y,pl.w,1,'#d8e8f4');R(pl.x,pl.y+pl.h-1,pl.w,1,'#d8e8f4');}
  if(p.cover&&p.cover.k==='mari'){const g=Math.min(1,(G.day-p.cover.d0+1)/6);for(let k=0;k<12;k++){const x=pl.x+5+((k*23)%(pl.w-10)),y=pl.y+6+((k*11)%(pl.h-10));R(x,y-Math.round(4*g),1,Math.round(4*g)+1,'#3a8a2a');if(g>.5){R(x-1,y-Math.round(4*g)-1,3,2,k%3?'#f0a020':'#e8702a');P(x,y-Math.round(4*g)-1,'#ffd040');}}}
  if(p.negi&&p.crop&&!p.dead){for(let k=0;k<3;k++){const x=pl.x+8+k*((pl.w-16)/2),y=pl.y+pl.h-6;R(x,y-6,1,6,'#5ab83a');R(x+2,y-5,1,5,'#4aa82a');P(x,y-7,'#8ad86a');}}
  if(F.tube){for(let x=pl.x+3;x<pl.x+pl.w-3;x++)P(x,pl.y+pl.h-4,'#2a6ac8');if(p.tubed&&!G.reduce&&(t*4|0)%2)for(let x=pl.x+6;x<pl.x+pl.w-3;x+=8)P(x,pl.y+pl.h-5,'#a8d8ff');}
  // 草
  const wpos=[[4,4],[pl.w-8,6],[6,pl.h-8],[pl.w-10,pl.h-9]];
  for(let k=0;k<p.weeds;k++){const [wx,wy]=wpos[k];const sw=G.reduce?0:Math.round(Math.sin(t*2+k)*.6);
    const X=pl.x+wx,Y=pl.y+wy+3;for(let h=0;h<5;h++){P(X+Math.round(sw*h/4)-Math.floor(h/2),Y-h,'#4a9a32');P(X+2+Math.round(sw*h/4),Y-h-1,'#5aa83a');P(X+4+Math.round(sw*h/4)+Math.floor(h/2),Y-h,'#3a8a2a');}P(X+2,Y-6,'#8ad04a');}
}
function plantEntity(i){const pl=PLOTS[i];return {y:pl.y+pl.h-8,draw:t=>{drawCrop(i,t);drawCover(i,t);drawSign(i,t);drawTag(i,t);}};}
function drawCover(i,t){
  const pl=PLOTS[i],F=facOf(G.plots[i]);
  if(F.net&&!F.house){const top=pl.y-14;ctx.fillStyle='rgba(255,255,255,.22)';ctx.fillRect(pl.x+1,top,pl.w-2,pl.y+pl.h-2-top);
    for(let x=pl.x+2;x<pl.x+pl.w-1;x+=3)for(let y=top+1;y<pl.y+pl.h-2;y+=3)P(x,y,'rgba(255,255,255,.55)');
    for(const x of [pl.x+1,pl.x+pl.w-2]){R(x,top,1,pl.y+pl.h-2-top,'#e8e8f0');}R(pl.x+1,top,pl.w-2,1,'#f4f4fa');}
  if(F.house){const top=pl.y-22,bot=pl.y+pl.h;const op=F.open;
    for(let y=top;y<bot;y++){const k=(y-top)/(bot-top);if(op&&k>.62)continue;ctx.fillStyle='rgba(220,240,255,'+(.18+.1*(1-k)).toFixed(2)+')';const inset=y<top+8?Math.round((top+8-y)*1.2):0;ctx.fillRect(pl.x-2+inset,y,pl.w+4-inset*2,1);}
    for(const fx of [pl.x-2,pl.x+pl.w+1])R(fx,top+8,1,bot-top-8,'#b8c0c8');
    for(let x=pl.x-2;x<pl.x+pl.w+2;x++){const dx=Math.min(x-(pl.x-2),(pl.x+pl.w+1)-x);const y=top+Math.max(0,8-Math.round(dx/1.2));P(x,y,'#c8d0d8');}
    for(let x=pl.x+8;x<pl.x+pl.w;x+=14)R(x,top+2,1,bot-top-2,'rgba(200,210,220,.6)');
    P(pl.x+6,top+10,'#ffffff');P(pl.x+7,top+11,'#ffffff');P(pl.x+8,top+12,'#ffffff');
    if(op){const ry=top+Math.round((bot-top)*.62);R(pl.x-2,ry,pl.w+4,2,'#d0e0ee');}}
}
function leafCols(p){
  if(p.dead||p.frost)return ['#8a6a3a','#a8844a','#6a4a2a'];
  if(p.dz&&p.dzk==='wilt')return ['#5a9a3a','#7ab04a','#3a7a2a'];
  if(p.m<20)return ['#9aa860','#b4bc78','#7a8848'];
  if(p.hp<p.maxHp*.45)return ['#a8b048','#c0c460','#808a30'];
  return ['#4f9a36','#7cc44e','#357a26'];
}
// 1区画（約1㎡）に 何株 植わっているかを 絵でも 見せる
const VIS={radish:[[-18,-12],[0,-12],[18,-12],[-18,0],[0,0],[18,0]],potato:[[-13,0],[13,0]],tomato:[[-12,0],[12,0]],eggplant:[[-12,0],[12,0]],shishito:[[-12,0],[12,0]],
  edamame:[[-17,0],[0,-4],[17,0]],corn:[[-17,0],[0,-3],[17,0]],strawberry:[[-13,-6],[13,0]],satsuma:[[0,0]],cucumber:[[0,0]],melon:[[0,0]],pumpkin:[[0,0]],pea:[[-12,0],[12,0]],peanut:[[-12,0],[12,0]]};
function drawCrop(i,t){const p=G.plots[i];if(!p.crop)return;const V=(!p.dead&&VIS[p.crop])||[[0,0]];
  V.forEach(([dx,dy],j)=>{ctx.save();ctx.translate(dx,dy);drawCropOne(i,t+j*.7,j);ctx.restore();});}
function drawCropOne(i,t,j){
  const pl=PLOTS[i],p=G.plots[i];if(!p.crop)return;
  const bx=pl.x+pl.w/2,by=pl.y+pl.h-9;
  const wilt=p.dz&&p.dzk==='wilt';const dry=p.m<20||wilt,droop=wilt?3:dry?2:0;
  const amp=G.reduce||p.dead?0:(G.wx==='rain'?1.6:1);
  const sw=h=>Math.round(amp*Math.min(1.2,h/24)*Math.sin(t*1.7+i*1.3+h*.04));
  const [L,LL,LD]=leafCols(p);
  // 葉っぱ1枚（dir: 1=右 -1=左）。かわくと 先が たれる
  const leaf=(x,y,dir,s)=>{s=s||3;ell(x+dir*s,y+droop*.5,s,Math.max(1,s*.6),L);P(x+dir*(s-1),y-1,LL);P(x+dir*(s*2-1),y+1+droop,LD);P(x+dir*s,y+1+droop*.5,LD);};
  if(p.dead){
    for(let y=0;y<12;y++)P(bx+Math.round(y*y/14),by-y,'#7a5a3a');ell(bx+9,by-10,3,1,'#a8844a');ell(bx-4,by-3,3,1,'#8a6a3a');ell(bx+4,by-6,2,1,'#9a7a4a');
    return;}
  const a=p.age;
  // 植えた ばかりの すがた：たねは 土の 山だけ、なえは 小さな 苗だけ（つるは まだ のびない）
  const seedMound=(a<1&&['radish','edamame','corn','pea','peanut'].includes(p.crop))||(a<2&&p.crop==='potato');
  const VINE={melon:2,pumpkin:2,satsuma:2,cucumber:2};
  if(VINE[p.crop]&&a<VINE[p.crop]&&!(p.crop==='cucumber'&&p.staked)){
    ell(bx,by+1,6,2,'#6a4428');const h=4+a*2;
    if(p.crop==='satsuma'){for(let y=0;y<h+2;y++)P(bx-2+Math.round(y*.4),by-y,'#7a4a6a');leaf(bx,by-h,1,2);leaf(bx-1,by-h+3,-1,2);if(a>=1)leaf(bx+2,by-h-2,1,2);}
    else{for(let y=0;y<h;y++)P(bx+sw(y),by-y,'#5a9a3a');ell(bx-3+sw(h),by-h,2.5,2,L);ell(bx+3+sw(h),by-h,2.5,2,L);P(bx-3,by-h-1,LL);if(a>=1){ell(bx+sw(h),by-h-3,2.5,2,LL);}}
    return;}
  if(seedMound){ell(bx,by+1,10,3.5,'#5a3a20');ell(bx,by,8,2.5,'#7a5232');P(bx-4,by-1,'#9a7048');P(bx+3,by-1,'#9a7048');ell(bx,by,9,3,'#6a4428');ell(bx,by-1,6,2,'#7a5232');P(bx-3,by-1,'#c8a878');P(bx+3,by,'#c8a878');P(bx,by-2,'#c8a878');return;}
  switch(p.crop){
    case 'radish':{
      const n=Math.min(7,2+a);for(let k=0;k<n;k++){const ang=-Math.PI*(.15+.7*k/(n-1||1));const len=4+Math.min(6,a*1.5);const s=sw(len);
        for(let r=1;r<=len;r++){const x=bx+Math.cos(ang)*r*1.2+s*(r/len),y=by-3+Math.sin(ang)*r+(droop&&r>3?1:0);P(x,y,r>len-3?LL:L);if(r>2)P(x+1,y,L);}}
      if(a>=3){const rr=a>=4?5:3;ell(bx,by,rr,3,'#d8344a');P(bx-2,by-2,'#f06a7a');P(bx-1,by-2,'#f06a7a');if(a>=7){P(bx,by,'#f4e8e0');P(bx+1,by+1,'#f4e8e0');P(bx+2,by,'#f4e8e0');}}
      break;}
    case 'potato':{
      if(p.earthed){ell(bx,by+1,18,5,'#6a4428');ell(bx,by-1,13,4,'#7a5232');}
      if(a<=4){const n=p.thinned?2:4;for(let k=0;k<n;k++){const ox=(k-(n-1)/2)*6;const h=3+a*3;for(let y=0;y<h;y++){P(bx+ox+sw(y)*(y/h),by-y,'#5a9a3a');}leaf(bx+ox+sw(h),by-h,k%2?1:-1,2);if(a>=3)leaf(bx+ox+sw(h-4),by-h+4,k%2?-1:1,2);}break;}
      const h=Math.min(26,8+a*1.8);const yel=a>=13,half=a>=12&&!yel;
      const cA=yel?'#c8b048':half?'#9ab040':L,cB=yel?'#a8903a':half?'#86a03a':LD,cC=yel?'#e0cc68':LL;
      const st=p.thinned?2:4;
      for(let k=0;k<st;k++){const ox=(k-(st-1)/2)*6;for(let y=0;y<h;y++)P(bx+ox+Math.round((k-(st-1)/2)*y*.3)+sw(y)*(y/h),by-y,yel?'#a89040':'#4a8a2a');}
      for(let k=0;k<14;k++){const ly=by-5-((k*7)%Math.max(5,h-4)),lx=bx+((k*11)%25)-12;const s=sw(by-ly);ell(lx+s,ly+droop*.5,4,2.5,k%3?cA:cB);P(lx+s-2,ly-1,cC);P(lx+s-1,ly-1,cC);}
      if(a>=8&&a<12){for(const [fx_,fy] of [[-7,h+1],[4,h+2],[10,h-3],[-2,h+3]]){const s=sw(fy);R(bx+fx_+s-1,by-fy,3,2,'#f4f0ff');P(bx+fx_+s,by-fy-1,'#e8e0ff');P(bx+fx_+s,by-fy,'#f0d040');}}
      if(!p.earthed&&a>=7){const c1=p.green?'#8aa848':'#c8a060',c2=p.green?'#a8c868':'#e0c080';ell(bx+9,by+2,4,3,c1);P(bx+7,by,c2);P(bx+8,by,c2);ell(bx-10,by+2,3,2,c1);P(bx-11,by+1,c2);}
      break;}
    case 'tomato':{
      const h=Math.min(40,10+a*4);const lean=!p.staked&&a>=3;
      if(p.staked){R(bx+6,by-44,2,45,'#8a6238');R(bx+6,by-44,1,45,'#a87a48');for(let y=10;y<h;y+=10)R(bx+1,by-y,6,1,'#e8dcc0');}
      const xs=y=>bx+sw(y)+(lean?Math.round(y*y/40):0);
      for(let y=0;y<h;y++){P(xs(y),by-y,'#4a8a2a');P(xs(y)+1,by-y,'#3a7a22');}
      for(let y=5;y<h;y+=5){const d=(y/5)%2?1:-1;leaf(xs(y)+d,by-y,d,y<h-8?4:3);}
      for(let k=0;k<p.shoots;k++){const y=7+k*7;if(y>h)break;const x=xs(y),d=k%2?-1:1;const bl=!G.reduce&&(t*3|0)%2;const c=bl?'#e0ff98':'#9be060';
        for(let r=1;r<5;r++)P(x+d*r,by-y-r,c);P(x+d*4,by-y-5,'#c8ff80');P(x+d*5,by-y-4,'#c8ff80');}
      if(a>=4){for(const [dy,dx] of [[2,3],[6,-3],[3,-4]]){if(dy>h)continue;const x=xs(h-dy)+dx;P(x,by-h+dy,'#f8d838');P(x+1,by-h+dy,'#f8d838');P(x,by-h+dy-1,'#fff070');}}
      if(a>=5){const fr=[[12,-4],[17,3],[22,-4],[10,3],[27,3],[15,-5],[32,-4],[20,4]];const nRipe=Math.min(8,p.r);const nG=a<7?3:Math.max(0,4-nRipe);
        fr.forEach(([y,dx],k)=>{if(y>h-3)return;const x=xs(y)+dx;let c=null;if(k<nRipe)c='#e8382a';else if(k<nRipe+nG)c='#8ac850';if(!c)return;
          ell(x,by-y,1.6,1.6,c);P(x-1,by-y-1,k<nRipe?'#ff9a80':'#c4e888');P(x,by-y-2,'#3a7a22');if(k<nRipe&&k<p.cracked){P(x,by-y,'#6a1a10');P(x+1,by-y+1,'#6a1a10');}});}
      break;}
    case 'eggplant':{
      const h=Math.min(30,8+a*2.6);
      for(let y=0;y<h;y++){P(bx+sw(y),by-y,'#5a3a6a');P(bx+sw(y)+1,by-y,'#4a2a5a');}
      for(let y=4;y<h;y+=4){const d=(y/4)%2?1:-1;leaf(bx+sw(y)+d,by-y,d,5);}
      if(a>=5){const s=sw(h);for(const [dx,dy] of [[3,4],[-4,9],[4,14]]){if(dy>h)continue;R(bx+s+dx,by-h+dy,2,2,'#9a6ad0');P(bx+s+dx,by-h+dy,'#c8a0f0');P(bx+s+dx+1,by-h+dy+1,'#f0d040');}}
      for(let k=0;k<Math.min(4,p.r);k++){const y=8+k*5;const d=k%2?5:-5;const x=bx+sw(y)+d;const old=p.stale>=2;const c=old?'#6a4a5a':(p.m<35?'#4a3a4a':'#3a1a4a');
        R(x-1,by-y-1,3,2,'#3a6a2a');R(x-1,by-y+1,3,4,c);R(x-2,by-y+3,5,3,c);R(x-1,by-y+6,3,1,c);P(x-1,by-y+2,old?'#8a7080':'#9a6ab8');P(x-1,by-y+3,old?'#8a7080':'#7a4a98');}
      break;}
    case 'cucumber':{
      if(p.staked){for(const x of [bx-11,bx+11]){R(x,by-44,2,45,'#8a6238');}for(let y=by-42;y<by;y+=5)R(bx-10,y,21,1,'rgba(240,232,210,.55)');for(let x=bx-9;x<bx+11;x+=5)R(x,by-42,1,42,'rgba(240,232,210,.55)');
        const h=Math.min(40,8+a*4);
        for(let y=0;y<h;y++)P(bx+Math.round(Math.sin(y*.22)*4)+sw(y),by-y,'#4a8a2a');
        for(let y=4,n=0;y<h;y+=5,n++){const d=n%2?1:-1;const x=bx+Math.round(Math.sin(y*.22)*4)+sw(y);ell(x+d*5,by-y+droop*.5,4,3,L);P(x+d*4,by-y-2,LL);P(x+d*7,by-y+1,LD);}
        if(a>=4)for(const y of [h-4,h-12,h-20])if(y>4){const x=bx+Math.round(Math.sin(y*.22)*4)+sw(y);R(x+2,by-y,2,2,'#f8d838');}
        for(let k=0;k<Math.min(4,p.r);k++){const y=12+k*8;const x=bx+Math.round(Math.sin(y*.22)*4)+sw(y)+(k%2?-4:4);const len=p.stale?10:7;
          R(x,by-y,2,len,'#2f6a2a');R(x+1,by-y,1,len,'#3f8a3a');P(x,by-y+2,'#8ac860');P(x+1,by-y+5,'#8ac860');P(x,by-y-1,'#f8d838');}
      }else{const L2=Math.min(24,(a-2)*3+3);
        for(let x=-L2;x<=L2;x++)P(bx+x,by-1+Math.round(Math.sin(x*.4)),'#4a8a2a');
        for(let x=-L2+2;x<=L2;x+=5){ell(bx+x,by-4+droop*.5,3,2.5,L);P(bx+x-1,by-6,LL);}
        for(let k=0;k<Math.min(3,p.r);k++){const x=bx-10+k*9;for(let j=0;j<7;j++)P(x+j,by-1+Math.round(Math.sin(j*.5)*1.5),'#2f6a2a');}}
      break;}
    case 'shishito':{
      const h=Math.min(26,6+a*2.4);
      for(let y=0;y<h;y++)P(bx+sw(y),by-y,'#4a8a2a');
      for(let y=3;y<h;y+=3){const d=(y/3)%2?1:-1;const x=bx+sw(y);ell(x+d*4,by-y+droop*.5,3.5,2,L);P(x+d*3,by-y-1,LL);}
      if(a>=5)for(const [dx,dy] of [[3,h-3],[-4,h-8],[4,h-13]])if(dy>2){P(bx+sw(dy)+dx,by-dy,'#ffffff');P(bx+sw(dy)+dx+1,by-dy,'#f0f0e0');}
      for(let k=0;k<Math.min(6,p.r);k++){const y=6+k*3;const d=k%2?3:-3;const x=bx+sw(y)+d;const c=p.stale>=3&&k<2?'#d83a2a':'#6ac040';R(x,by-y,1,5,c);P(x+(d>0?1:-1),by-y+1,c);P(x,by-y-1,'#3a7a22');}
      break;}
    case 'peanut':{
      const h=Math.min(12,2+a*1.1);
      for(const ox of [-5,0,5]){for(let y=0;y<h;y++)P(bx+ox+sw(y),by-y,'#5a9a3a');for(let y=3;y<h;y+=3){const x=bx+ox+sw(y);ell(x-2,by-y+droop*.4,2,1.4,L);ell(x+2,by-y+droop*.4,2,1.4,L);}
        if(a>=7&&a<12)P(bx+ox+sw(h-1),by-h,'#f8d030');
        if(a>=10)for(let k=0;k<2;k++){const x=bx+ox+(k?2:-2);R(x,by-3,1,3,'#d8c8a0');}}
      if(a>=19){for(let k=0;k<3;k++)R(bx-6+k*5,by+1,3,2,'#c8a070');}
      break;}
    case 'pea':{
      const h=Math.min(30,a<8?2+a*.8:8+(a-8)*2.4);
      if(a>=6){R(bx-7,by-30,1,30,'#a8885a');R(bx+7,by-30,1,30,'#a8885a');for(let y=4;y<30;y+=5)R(bx-7,by-y,15,1,'rgba(240,240,230,.55)');}
      for(const ox of [-3,3]){for(let y=0;y<h;y++)P(bx+ox+Math.round(Math.sin(y*.5+ox)*1.5)+sw(y),by-y,'#5aa83a');
        for(let y=3;y<h;y+=3){const x=bx+ox+Math.round(Math.sin(y*.5+ox)*1.5)+sw(y);ell(x+(y%6?2:-2),by-y+droop*.4,2,1.4,L);if(y%9===0)P(x+(y%6?-2:2),by-y-1,'#8ad06a');}
        if(a>=10&&a<14)P(bx+ox+sw(h-2),by-h+2,'#ffffff');
        for(let k=0;k<Math.min(4,p.r);k++){const y=5+k*5;const x=bx+ox+Math.round(Math.sin(y*.5+ox)*1.5)+sw(y)+(k%2?2:-2);R(x,by-y,1,4,p.stale>=3?'#a8b860':'#7ac050');P(x,by-y-1,'#4a8a2a');}}
      break;}
    case 'edamame':{
      const h=Math.min(18,2+(a-1)*1.8);const pod=a>=10?'#c8b860':'#8ac060';
      for(const ox of [-5,0,5]){for(let y=0;y<h;y++)P(bx+ox+Math.round(ox*y*.06)+sw(y),by-y,'#5a9a3a');
        for(let y=4;y<h;y+=4){const x=bx+ox+Math.round(ox*y*.06)+sw(y);ell(x-2,by-y+droop*.5,2,1.6,L);ell(x+2,by-y+droop*.5,2,1.6,L);ell(x,by-y-2,2,1.6,LL);}
        if(a>=6&&a<8)P(bx+ox+sw(h-3),by-h+3,'#b48ae6');
        if(a>=8)for(let y=5;y<h-2;y+=4){const x=bx+ox+Math.round(ox*y*.06)+sw(y)+1;R(x,by-y,1,3+(a>=9?1:0),pod);P(x+1,by-y+1,pod);}}
      break;}
    case 'satsuma':{
      const L2=Math.min(28,3+(a-2)*2.6);const step=p.tsuru?3:5;
      for(let x=-L2;x<=L2;x++)P(bx+x,by-1+Math.round(Math.sin(x*.3+i)*1.4),p.frost?'#6a4a2a':'#7a4a6a');
      for(let x=-L2+1;x<=L2;x+=step){const s=sw(4);ell(bx+x+s*.3,by-4+droop*.5,2.5,2.5,p.tsuru?LD:L);P(bx+x,by-6,LL);P(bx+x,by-2,'#7a4a6a');if(p.tsuru)ell(bx+x+1,by-8,2,2,L);}
      if(a>=12){const r=p.tsuru?1.5:3;ell(bx-3,by+2,r+1,r,'#a83a5a');P(bx-4,by+1,'#d86a8a');ell(bx+6,by+2,r,r*.8,'#a83a5a');}
      break;}
    case 'corn':{
      const h=Math.min(46,a<=1?3:3+(a-1)*3.8);
      for(let y=0;y<h;y++){P(bx+sw(y),by-y,'#5a9a3a');P(bx+1+sw(y),by-y,'#4a8a2a');}
      for(let y=5,n=0;y<h-4;y+=6,n++){const d=n%2?1:-1;for(let j=0;j<10;j++)P(bx+sw(y)+d*(1+j),by-y-Math.round(j*.6-(j*j)*.08)+droop*(j>6?1:0),j>7?LL:L);}
      if(a>=8){const tx=bx+sw(h);for(const dx of [-3,-1,1,3])for(let j=0;j<4;j++)P(tx+dx+(dx>0?j*.3:-j*.3),by-h-j,'#d8c890');
        const ey=by-18;ell(bx+3+sw(18),ey,2,5,'#6aa83a');P(bx+3+sw(18),ey-3,'#8ac860');const sc=a>=12?'#8a5a3a':'#f0e0a8';for(let j=0;j<4;j++)P(bx+4+sw(18)+j*.5,ey-6-j,sc);}
      break;}
    case 'strawberry':{
      const n=Math.min(7,3+a);
      for(let k=0;k<n;k++){const an=-Math.PI*(.1+.8*k/(n-1||1));const r=5+Math.min(4,a*.6);const x=bx+Math.cos(an)*r,y=by-2+Math.sin(an)*r*.7;
        for(let j=0;j<r;j++)P(bx+Math.cos(an)*j,by-2+Math.sin(an)*j*.7,'#4a8a2a');ell(x+sw(4)*.5,y+droop*.5,2.4,2,L);P(x-1,y-1,LL);P(x+2,y+1,LD);}
      for(let k=0;k<(p.runners||0);k++){const d=k%2?1:-1;const L2=12+k*4;for(let j=4;j<L2;j++)P(bx+d*j,by+1-Math.round(Math.sin(j*.3)),'#b85a4a');ell(bx+d*L2,by-1,2,1.5,'#5aa83a');}
      if(season()===0&&a>=6&&a<26)for(const [dx,dy] of [[-4,-6],[3,-8]]){P(bx+dx,by+dy,'#ffffff');P(bx+dx+1,by+dy,'#ffffff');P(bx+dx,by+dy+1,'#ffffff');P(bx+dx+1,by+dy+1,'#f0d040');}
      for(let k=0;k<Math.min(5,p.r);k++){const x=bx-8+k*4,y=by+1;const c=p.stale>=2?'#a8303a':'#e8303a';R(x,y-1,3,2,c);P(x+1,y+1,c);P(x,y-1,'#ffd0d0');P(x+1,y,'#f0d040');P(x+1,y-2,'#3a7a22');}
      break;}
    case 'pumpkin':
    case 'melon':{
      const L2=Math.min(27,3+(a-2)*3.6);
      for(let x=-L2;x<=L2;x++){const y=by-1+Math.round(Math.sin(x*.35+i)*1.4);P(bx+x,y,'#4a8a2a');}
      for(let x=-L2+2;x<=L2;x+=6){const s=sw(6);ell(bx+x+s*.3,by-4+droop*.5,3,3,L);P(bx+x-1,by-6+droop*.5,LL);P(bx+x+2,by-2,LD);P(bx+x,by-4,LD);}
      const fx_=bx+11;
      if(p.flower){const fl=G.reduce?0:(Math.sin(t*3)>0?1:0);for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0],[1,-1],[-1,1]])R(fx_+dx*2,by-6+dy*2,2,2,'#f8e038');R(fx_,by-6,2,2,'#d8a020');ell(fx_-4,by-4,2,1.5,'#7ab040');P(fx_+3,by-10-fl,'#fff8b0');}
      if(p.poll!=null)for(const [ox,sc] of [[0,1],[-24,.85]]){const d=a-p.poll;const rr=Math.min(10,2+d*1.4)*sc,ry=Math.max(1.5,rr*.8);const cx=fx_+ox-3,cy=by-ry+1;
        if(p.crop==='pumpkin'){ell(cx,cy+1,rr+1,ry*.85,'#2f5a3a');for(let x=-Math.floor(rr);x<rr;x+=3)R(cx+x,cy-ry*.6,1,ry*1.4,'#244a2e');for(let k=0;k<6;k++)P(cx-rr+2+((k*5)%(rr*2-2)),cy-2+(k%3),'#8aa86a');P(cx,cy-ry,'#6a5a3a');P(cx,cy-ry-1,'#6a5a3a');}
        else{ell(cx,cy,rr,ry,'#3f8a3a');for(let x=-Math.floor(rr)+1;x<rr;x+=3)for(let y=-Math.floor(ry);y<=ry;y++){const w=rr*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry+.01)));if(Math.abs(x)<w-.5)P(cx+x+((y&1)?0:1)*(Math.abs(y)<ry*.6?0:0),cy+y,'#1f5a22');}
        ell(cx-rr*.4,cy-ry*.4,Math.max(1,rr*.25),Math.max(.5,ry*.2),'#8ac860');}
        if(p.cracked){for(let x=-3;x<=3;x++)P(cx+x,cy-1+(x&1),'#c8302a');}
        const tc=d>=GOURD[p.crop].ready?'#8a6a3a':'#5a9a3a';const tx=cx+rr+1,ty=cy-ry;P(tx,ty,tc);P(tx+1,ty-1,tc);P(tx+2,ty,tc);P(tx+1,ty+1,tc);P(tx,ty+1,tc);}
      break;}
  }
  if(p.aphid){for(let k=0;k<7;k++){const x=bx+(G.reduce?(k-3)*3:Math.round(Math.sin(t*1.3+k*2)*8)),y=by-12-(G.reduce?(k%3)*3:Math.round(Math.cos(t*1.1+k)*5)+(k%3)*3);P(x,y,'#d4f890');P(x+1,y,'#b8e070');}}
}
function drawSel(t){
  if(sel<0)return;const pl=PLOTS[sel];if(!G.reduce&&(t*4|0)%3===0)return;const c='#fff060',o=2;
  for(const [x,y,dx,dy] of [[pl.x-o,pl.y-o,1,1],[pl.x+pl.w+o-1,pl.y-o,-1,1],[pl.x-o,pl.y+pl.h+o-1,1,-1],[pl.x+pl.w+o-1,pl.y+pl.h+o-1,-1,-1]]){
    R(Math.min(x,x+dx*5),y,5,1,c);R(x,Math.min(y,y+dy*5),1,5,c);}
}
function drawWombat(w,t){
  // 横移動は横向き、上へ向かう・作業中は後ろ姿、下へ向かう・待つ・よろこぶは正面
  let pose={},view='front',bob=0;const step=(t*8|0)%2;
  if(w.main){
    const b=w.busy;
    if(b&&b.phase==='walk'){
      if(w.dir==='side'){view='side';pose={walk:true,wp:G.reduce?0:step};}
      else{view=w.dir==='up'?'back':'front';pose=view==='front'?{eye:'open'}:{};bob=G.reduce?0:(step?-1:0);}
    }else if(b&&b.phase==='work'){view='back';pose={};
      const dig=['dig','earth','weed','pull','fert','stake'].includes(b.k)||(b.k||'').startsWith('plant');
      bob=G.reduce?0:(dig?((t*10|0)%2?1:-1):((t*6|0)%2?0:-1));}
    else if(w.happy>0){pose={eye:'happy',blush:true};bob=G.reduce?0:Math.round(Math.abs(Math.sin(t*9))*-3);}
    else pose={eye:Math.sin(t*1.3)>.97?'closed':'open'};
  }else if(w.idle==='nap')pose={eye:'closed',br:Math.sin(t*2)>0?.6:0};
  else pose={eye:Math.sin(t*1.1+2)>.96?'closed':'open',chew:(t*3|0)%4===0};
  const mate=w.main?null:crewMate(w);
  let s=mate?wombatSprite(mate.look,'front',pose):sprite(pose,view);const half=view==='side'?24:20;
  if(w.main&&G.hero.cond==='hurt'&&view==='front'){const k='bd'+JSON.stringify(pose);if(!FSPR.has(k))FSPR.set(k,bandaged(s));s=FSPR.get(k);}
  ctx.save();ctx.translate(Math.round(w.x),Math.round(w.y-28+bob));
  if(view==='side'&&w.face<0){ctx.scale(-1,1);ctx.drawImage(s,-half,0);}else ctx.drawImage(s,-half,0);
  ctx.restore();
  if(w.idle==='nap'&&!G.reduce){const z=(t*.8)%1;P(w.x+12,w.y-26-z*8,'#ffffff');if(z>.5)P(w.x+15,w.y-32-z*6,'#ffffff');}
}
function stepWombat(dt){
  const b=me.busy;if(me.happy>0)me.happy-=dt;
  if(!b)return;
  if(b.phase==='walk'){
    const sp=(G.reduce?160:110)*dt;
    if(!me.path.length){b.phase='work';b.t=0;me.dir='up';return;}
    const [tx,ty]=me.path[0];const dx=tx-me.x,dy=ty-me.y,d=Math.hypot(dx,dy);
    if(Math.abs(dx)>=Math.abs(dy)){me.dir='side';if(Math.abs(dx)>.5)me.face=dx>0?1:-1;}else me.dir=dy<0?'up':'down';
    if(d<=sp){me.x=tx;me.y=ty;me.path.shift();}else{me.x+=dx/d*sp;me.y+=dy/d*sp;}
  }else if(b.phase==='work'){
    if(b.t===0)doAction(b.i,b.k);
    b.t+=dt;
    if(b.t>=(G.reduce?.25:.6)){me.busy=null;if(['pick','dig','poll'].includes(b.k))me.happy=1.2;refresh();}
  }
}

// ---------- 夜の演出 ----------
let night=null;
// 日が かわる あいだ（遺跡から 帰って 夜に なる まで・朝の 知らせを 出す まで）は 1。night と あわせて、できごとを はじめない しるし
let dayHold=0;
// 話・場面・札が 出て いる あいだは 夜を すすめない（場面の 上に「つぎの 日の 朝」が 出ない ように。2026-12-30 持ち主「イベント中に 次の 日の 表示が 出て よく 分からない」）
const sceneOpen=()=>!!document.querySelector('#story,.getc,.obb');
function drawNight(){
  if(!night)return;const k=night.k;ctx.fillStyle='rgba(16,18,48,'+(.82*k).toFixed(3)+')';ctx.fillRect(0,0,W,H);
  if(k>.5){const a=(k-.5)*2;for(let i=0;i<24;i++){const x=(i*71)%W,y=(i*37)%60;if(((i+night.tw)%5)>0)P(x,y,'rgba(255,255,230,'+a.toFixed(2)+')');}
    ell(40,20,6,6,'rgba(255,248,210,'+a.toFixed(2)+')');ell(43,18,5,5,'rgba(16,18,48,'+(.82*k).toFixed(2)+')');}
}

// ---------- メインループ ----------
let last=performance.now(),T=0;
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
  // 畑が 見えていない とき（村・遺跡・見返しの 戦い）は 畑を うごかさない。見返しの あいだ G は 仮の ものに なる
  if(!G||!G.plots||!document.body.classList.contains('farm')){requestAnimationFrame(frame);return;}
  stepWombat(dt);stepParts();
  if(night&&!sceneOpen()){night.t+=dt;const d=G.reduce?.3:1;if(night.t<d)night.k=night.t/d;else if(night.t<d+.5){night.k=1;if(!night.ran){night.ran=1;night.ev=(night.pre||[]).concat(endDay());refresh();}}else if(night.t<d*2+.5)night.k=1-(night.t-d-.5)/d;else{const ev=night.ev;night=null;morning(ev);}if(night)night.tw=(T*3|0);}
  requestAnimationFrame(frame); // 先に つぎを たのむ：絵で エラーが 出ても 夜や 朝が 止まらない ように
  draw(T);
}
function draw(t){
  drawSky(t);
  for(let i=0;i<6;i++)drawPlot(i,t);
  const ents=[];for(let i=0;i<plotN();i++)ents.push(plantEntity(i));
  for(const w of crew)if(w.main||crewMate(w))ents.push({y:w.y,draw:tt=>drawWombat(w,tt)});
  if(MF&&typeof mfCrew==='function')ents.push(...mfCrew());
  // 自分の 畑：いま やると よい 作業（とる・水）を、畑の 上の 小さな 印で 知らせる（まかせ畑の かごと そろえる）
  if(!MF)for(let i=0;i<plotN();i++){const p=G.plots[i];if(!p.crop||p.dead)continue;const A=actions(p);
    const k=A.some(x=>(x.k==='pick'||x.k==='dig')&&x.hint)?'b':A.some(x=>x.k==='water'&&x.hint)?'w':null;if(!k)continue;const pl=PLOTS[i];
    ents.push({y:pl.y+PH+40,draw:t=>{const bx=Math.round(pl.x+pl.w/2-6),by=Math.round(pl.y-12+(G.reduce?0:Math.sin(t/260+i)*2));
      R(bx,by,13,10,'#fff8e0');R(bx+1,by+10,11,1,'#c8a060');R(bx+5,by+11,3,2,'#fff8e0');
      if(k==='b'){R(bx+3,by+4,7,4,'#a8783a');R(bx+3,by+4,7,1,'#c8985a');R(bx+4,by+2,1,2,'#7a5228');R(bx+8,by+2,1,2,'#7a5228');R(bx+4,by+2,5,1,'#7a5228');}
      else{R(bx+6,by+1,1,1,'#3a8ad8');R(bx+5,by+2,3,2,'#3a8ad8');R(bx+4,by+4,5,3,'#3a8ad8');R(bx+5,by+7,3,1,'#3a8ad8');P(bx+5,by+4,'#a8d8ff');}}});}
  ents.sort((a,b)=>a.y-b.y).forEach(e=>e.draw(t));
  drawSel(t);
  if(typeof droughtOn==='function'&&droughtOn()&&!MF){ctx.fillStyle='rgba(210,160,60,.16)';ctx.fillRect(0,0,W,H);} // 日照り：草はらが 黄色く かれて 見える
  if(G.wx==='rain'){for(const d of rain){if(!G.reduce){d.y+=d.s;d.x-=.6;if(d.y>H){d.y=-4;d.x=rnd()*W;}if(d.x<0)d.x+=W;}R(d.x,d.y,1,3,'rgba(210,225,255,.7)');}}
  drawParts();
  // かご
  const bb=basketBump>0?(basketBump--,-1):0;
  R(205,6+bb,14,8,'#a8783a');R(206,7+bb,12,1,'#c8985a');R(204,5+bb,16,1,'#7a5228');R(207,2+bb,1,4,'#7a5228');R(216,2+bb,1,4,'#7a5228');R(207,1+bb,10,1,'#7a5228');
  drawNight();
  drawSide();
}
// 絵の 左右の あまり（画面が 横に 広い とき）：空と 丘は 鏡うつし、畑の 高さからは 端の 色を のばして つなぐ（緑の 帯で 絵が 切れて 見えない ように）
let sideCv=null;
function drawSide(){
  const st=cv.parentNode,s=cv.clientHeight/H||1,n=Math.ceil((st.clientWidth-cv.clientWidth)/2/s);
  if(!(n>=1)||!cv.height){if(sideCv)sideCv.style.display='none';return;}
  if(!sideCv){sideCv=document.createElement('canvas');sideCv.id='fside';st.insertBefore(sideCv,cv);}
  const w=W+n*2,k=Math.min(n,W),hz=62;if(sideCv.width!==w||sideCv.height!==H){sideCv.width=w;sideCv.height=H;}
  sideCv.style.display='';sideCv.style.width=w*s+'px';sideCv.style.height=H*s+'px';
  const x=sideCv.getContext('2d');x.imageSmoothingEnabled=false;
  x.drawImage(cv,0,hz,1,H-hz,0,hz,n,H-hz);x.drawImage(cv,W-1,hz,1,H-hz,W+n,hz,n,H-hz);
  x.save();x.translate(n,0);x.scale(-1,1);x.drawImage(cv,0,0,k,hz,0,0,k,hz);x.restore();
  x.save();x.translate(W+n+k,0);x.scale(-1,1);x.drawImage(cv,W-k,0,k,hz,0,0,k,hz);x.restore();
}

// ---------- 入力 ----------
cv.addEventListener('pointerdown',e=>{
  if(night)return;const r=cv.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
  let hit=-1;PLOTS.forEach((pl,i)=>{if(pl.hide||i>plotN()||(i===plotN()&&curQ().id!=='expand'))return;if(x>=pl.x-4&&x<=pl.x+pl.w+4&&y>=pl.y-14&&y<=pl.y+pl.h+4)hit=i;});
  if(hit>=0){sel=hit===sel?sel:hit;sfx('tap');refresh();}
});
// 収穫の 場面や できばえの 画面が 出る あいだは、後ろの 文に 結果を 先に 出さない（終わってから 出す）
let saidLater=null,harvestQ=[],cutOpen=false;
function say(t){if(VH)return;if(cutOpen||harvestQ.length){saidLater=t;return;}const m=$('fmsg');m.textContent=t;m.classList.remove('pop');void m.offsetWidth;m.classList.add('pop');}

// ---------- 画面の更新 ----------
function iconCanvas(cvs,crop){
  const x=cvs.getContext('2d');x.clearRect(0,0,20,20);x.imageSmoothingEnabled=false;
  const px=(a,b,c)=>{x.fillStyle=c;x.fillRect(a,b,1,1);},rc=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h);};
  switch(crop){
    case 'radish':rc(7,9,6,6,'#d8344a');rc(8,15,4,2,'#d8344a');rc(9,17,2,1,'#f4e8e0');rc(8,10,2,2,'#f06a7a');rc(6,3,2,6,'#4f9a36');rc(12,3,2,6,'#4f9a36');rc(9,2,2,7,'#7cc44e');break;
    case 'potato':rc(5,8,10,7,'#c8a060');rc(4,10,12,3,'#c8a060');rc(6,9,3,2,'#e0c080');px(8,12,'#8a6a3a');px(12,10,'#8a6a3a');px(11,13,'#8a6a3a');break;
    case 'tomato':rc(5,7,10,9,'#e8382a');rc(4,9,12,5,'#e8382a');rc(6,8,3,2,'#ff8a70');rc(8,5,4,2,'#4f9a36');px(10,4,'#357a26');break;
    case 'eggplant':rc(7,8,6,9,'#3a1a4a');rc(6,11,8,5,'#3a1a4a');rc(8,9,2,3,'#8a5aa8');rc(7,5,6,3,'#3a6a2a');px(10,3,'#3a6a2a');break;
    case 'melon':rc(3,6,14,10,'#3f8a3a');rc(2,8,16,6,'#3f8a3a');for(let i=4;i<17;i+=3)rc(i,6,1,10,'#1f5a22');rc(5,7,3,2,'#8ac860');break;
    case 'cucumber':for(let i=0;i<14;i++){rc(4+i,7+Math.round(Math.sin(i*.25)*2),3,5,'#2f6a2a');}rc(5,8,10,1,'#5a9a4a');px(8,10,'#8ac860');px(13,11,'#8ac860');px(17,9,'#f8d838');break;
    case 'shishito':rc(7,4,2,2,'#3a7a22');for(let i=0;i<12;i++)rc(7+Math.round(i*.35),6+i,4-Math.floor(i/5),1,'#6ac040');px(8,7,'#a8e080');break;
    case 'peanut':for(const [x,y] of [[3,7],[10,9]]){rc(x,y,7,4,'#d8b880');rc(x+1,y-1,5,1,'#e8d0a0');rc(x+2,y+1,1,2,'#a8885a');rc(x+5,y+1,1,2,'#a8885a');px(x+3,y+4,'#a8885a');}break;
    case 'pea':for(const [x,y,r] of [[3,6,0],[8,10,1]]){for(let i=0;i<10;i++)rc(x+i,y+Math.round(Math.sin(i*.35)*1.5)+r,3,3,'#7ac050');for(let i=1;i<9;i+=3)px(x+i+1,y+1+r+Math.round(Math.sin((i+1)*.35)*1.5),'#a8e080');}rc(3,5,2,2,'#4a8a2a');break;
    case 'edamame':for(const [x,y] of [[4,10],[10,6],[12,12]]){rc(x,y,6,3,'#8ac060');rc(x+1,y-1,4,1,'#a8d080');px(x+1,y+1,'#5a8a3a');px(x+4,y+1,'#5a8a3a');}rc(9,3,1,6,'#5a9a3a');break;
    case 'satsuma':rc(4,8,12,6,'#a83a5a');rc(3,10,14,3,'#a83a5a');rc(2,11,2,1,'#a83a5a');rc(16,11,2,1,'#a83a5a');rc(5,9,4,1,'#d86a8a');px(9,12,'#7a2a4a');break;
    case 'pumpkin':rc(3,7,14,9,'#2f5a3a');rc(2,9,16,6,'#2f5a3a');for(let i=5;i<16;i+=3)rc(i,7,1,9,'#244a2e');rc(9,4,2,3,'#6a5a3a');px(5,9,'#8aa86a');px(14,12,'#8aa86a');break;
    case 'corn':rc(7,3,6,14,'#f0d040');for(let y=4;y<16;y+=2)rc(8,y,4,1,'#e0b820');rc(5,8,2,10,'#6aa83a');rc(13,8,2,10,'#6aa83a');rc(9,1,2,2,'#c89a60');break;
    case 'strawberry':rc(5,7,10,6,'#e8303a');rc(6,13,8,2,'#e8303a');rc(8,15,4,2,'#e8303a');rc(6,4,8,3,'#3a8a2a');px(9,3,'#3a8a2a');for(const [x,y] of [[7,9],[11,9],[9,11],[7,13],[12,12],[10,15]])px(x,y,'#f8e060');px(6,8,'#ff9aa0');break;
    case 'green':rc(5,8,10,7,'#8aa848');rc(4,10,12,3,'#8aa848');break;
    default:rc(2,12,16,6,'#8a5f3a');rc(2,12,16,1,'#a87a4c');px(6,10,'#5aa83a');px(7,9,'#5aa83a');px(8,10,'#5aa83a');
  }
}
function refresh(){
  const s=season();
  $('hDay').innerHTML=(Math.floor((G.day-1)/YEAR)+1)+'年目 '+SEASONS[s]+' '+dayIn()+'日目';
  $('hWx').innerHTML=WX[G.wx].i+G.temp+'℃ <small>あした '+WX[G.fc].i+G.ftemp+'℃</small>';
  {const n=basketTotal();$('hBasket').textContent=n?n:'';}$('fWal').innerHTML='<span class="gd">💰 '+G.gold+'</span><small>⭐Lv'+G.party[0].lv+'</small>';
  const acts=$('acts');acts.innerHTML='';
  // 兆しへの ひと手間（どの 畑を えらんでいても いちばん 上に。IMPROVE.md 13章）
  {const sg=signToday();if(sg&&!sg.done&&G.hero.cond!=='hurt'&&!G.hero.out){const b=document.createElement('button');b.className='go wide';b.textContent=signLabel(SIGNS[sg.k]);b.disabled=busy()||!!night;b.onclick=signAct;acts.appendChild(b);}}
  if(sel<0){
    $('iName').textContent='畑';$('iStage').textContent='畑を タップして、ようすを 見よう。';$('iChips').innerHTML='';iconCanvas($('icon'),null);
  }else if(sel>=plotN()){
    $('iName').textContent='草はら';$('iStage').textContent='石を どけて たがやせば、畑に なる。';$('iChips').innerHTML='';iconCanvas($('icon'),'green');
    if(curQ().id==='expand'){const b=document.createElement('button');b.textContent='🪨 たがやす';b.className='hint';b.disabled=busy()||!!night;b.onclick=()=>tillPlot(sel);acts.appendChild(b);}
  }else{
    const p=G.plots[sel];
    $('iName').textContent=(sel+1)+'番の 畑'+(p.crop?' ― '+CROPS[p.crop].name:'');
    $('iStage').textContent=stageText(p);
    $('iChips').innerHTML=chips(p).map(([t,c,tp])=>'<span class="chip '+c+'"'+(tp?' data-tip="'+tp+'"':'')+'>'+t+(tp?' ？':'')+'</span>').join('');
    if((p.hist||[]).length)$('iChips').insertAdjacentHTML('beforeend','<span class="chip rec" data-rec>📒 記録</span>');
    $('iChips').querySelectorAll('[data-tip]').forEach(x=>x.onclick=()=>showTip(x.dataset.tip));
    const rb=$('iChips').querySelector('[data-rec]');if(rb)rb.onclick=()=>recordMenu(sel);
    iconCanvas($('icon'),p.crop);
    if(G.hero.cond==='hurt'){acts.innerHTML='<p class="hurtnote">🩹 けがで 休んでいる（あと '+G.hero.rest+'日）。<br>畑しごとは 村で みんなに たのもう。</p>';}
    // いちばん 大事な 作業（とりどきの 収穫）は 緑、いま やると いい 作業は 黄色、抜くは 目立たせず 最後に（IMPROVE.md F2）
    else for(const a of actions(p).sort((x,y)=>(x.k==='pull')-(y.k==='pull'))){const b=document.createElement('button');b.textContent=a.n;
      if(a.sub)b.className='sub';else if(a.hint&&(a.k==='pick'||a.k==='dig'))b.className='go';else if(a.hint)b.className='hint';else if(a.k==='pull')b.className='qt';
      if(TIP_OF[a.k]){const q=document.createElement('i');q.className='q';q.textContent='？';q.onclick=e=>{e.stopPropagation();showTip(TIP_OF[a.k]);};b.appendChild(q);}
      b.disabled=busy()||!!night;b.onclick=()=>onAct(sel,a.k);acts.appendChild(b);}
  }
  $('bNight').disabled=busy()||!!night;
  questCheck();
}
function onAct(i,k){
  if(busy()||night)return;
  if(k==='plant')return seedMenu(i);
  if(k==='facmenu')return facMenu(i);
  if(k==='pull'&&!G.plots[i].dead)return confirmBox('まだ 育っている '+CROPS[G.plots[i].crop].name+'を 抜きますか？','抜く',()=>{goTo(i,'pull');refresh();});
  if(TIP_OF[k]&&!G.learned[TIP_OF[k]])return showTip(TIP_OF[k],()=>{if(busy()||night)return;goTo(i,k);refresh();});
  goTo(i,k);refresh();
}
function goingMsg(i,k){const n=k.startsWith('plant:')?CROPS[k.slice(6).split(':')[0]].name+'を 植えに':({water:'水を やりに',weed:'草を 取りに',pick:'収穫しに',dig:'収穫しに',pull:'抜きに'})[k];if(n)say((i+1)+'番の 畑へ '+n+' いく…');}

// ---------- モーダル ----------
function modal(html,onClose){
  const bg=document.createElement('div');bg.className='modalbg';bg.innerHTML='<div class="modal"><button class="mclose" aria-label="とじる">×</button>'+html+'</div>';document.body.appendChild(bg);
  const close=()=>{bg.remove();if(onClose)onClose();setTimeout(()=>{try{if(document.body.classList.contains('farm')&&!document.querySelector('.modalbg'))questCheck();}catch(e){}},60);};
  // ×は その シートの「もどる・とじる」と 同じ（あとの 処理を そろえる）。なければ ただ 閉じる
  bg.querySelector('.mclose').onclick=()=>{sfx('tap');const n=bg.querySelector('[data-n]');if(n)n.click();else close();};
  bg.addEventListener('click',e=>{if(e.target===bg)close();});
  return {bg,close,q:s=>bg.querySelector(s)};
}
function confirmBox(text,yes,fn){const m=modal('<p class="cfm">'+text+'</p><div class="row"><button data-n>やめる</button><button data-y>'+yes+'</button></div>');m.q('[data-n]').onclick=m.close;m.q('[data-y]').onclick=()=>{m.close();fn();};}
function rotNote(p,k,ok){
  if(!ok)return '';const R=rotRisk(p,k),c=CROPS[k];
  if(R.risk>0)return '<span class="w">連作の おそれ '+riskWord(R.risk)+'：この畑で '+(G.day-R.last.d)+'日前（約'+R.yrs.toFixed(1)+'年前）に '+CROPS[R.last.c].name+'（'+c.fam+'）。あける めやすは '+R.Y+'年。<u data-tip="rot">連作って？</u></span>';
  const same=(p.hist||[]).some(h=>h.f===c.fam);
  if(same&&ROT_NOTE[k])return '<span class="w" style="color:#5a6a3a">前にも '+c.fam+'を 育てた 畑。'+ROT_NOTE[k]+'。</span>';
  if(same&&R.Y)return '<span class="w" style="color:#5a6a3a">前にも '+c.fam+'を 育てたが、'+R.Y+'年 以上 たっている。</span>';
  return '';
}
function recordMenu(i){
  const p=G.plots[i];const H=(p.hist||[]).slice().reverse();
  let h='<h2>📒 '+(i+1)+'番の 畑の 記録</h2><p style="font-size:12px;color:#7a6040">植えた 日・作物・科。連作を さけるのに 使おう。</p><ul>'+H.map(x=>'<li>'+dateLabel(x.d)+'：'+CROPS[x.c].name+'（'+x.f+'）'+(x.dz?' <b style="color:#b03a2a">'+x.dz+'</b>':'')+'</li>').join('')+'</ul><p style="font-size:12px;color:#7a6040">病気が 出た 畑は、土の 中に 病原菌が のこりやすい。</p><div class="row"><button data-tl>あける 年数</button><button data-n>とじる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=m.close;m.q('[data-tl]').onclick=()=>{m.close();rotTable();};
}
function rotTable(){
  const rows=Object.keys(ROT).sort((a,b)=>ROT[b]-ROT[a]).map(k=>'<li>'+CROPS[k].name+'（'+CROPS[k].fam+'）：'+(ROT[k]?ROT[k]+'年':'')+(ROT_NOTE[k]?(ROT[k]?'・':'')+ROT_NOTE[k]:'')+'</li>').join('');
  const m=modal('<h2>連作で あける 年数の めやす</h2><ul>'+rows+'</ul><p style="font-size:12px;color:#7a6040">岡山県の「連作制限」の表を もとに した めやす。カボチャ・トウモロコシは 鈴鹿市の 資料で「連作に 強い」、サツマイモは 茨城県の 資料で 連作すると センチュウの 被害が 出るとされる ことを 参考に した。イチゴは 資料に よって 強い・弱いが ちがう。ゲームの 1年は '+YEAR+'日。</p><div class="row"><button data-n>とじる</button></div>');
  m.q('[data-n]').onclick=m.close;
}
const CARE={radish:['とりおくれに 注意'],potato:['芽かき','土寄せ'],tomato:['支柱','わき芽かき'],eggplant:['水を きらさない'],shishito:['水不足だと 辛く なる'],cucumber:['支柱と ネット','とりわすれに 注意'],
  melon:['授粉','とりどきを 数える'],pumpkin:['授粉'],edamame:['とりどきが 短い'],satsuma:['肥料は ひかえめ'],corn:['2列 以上で 植える'],strawberry:['ランナー切り','秋に 植えて 春に とる'],pea:['冬は 小さな なえで こす','つるを ネットに'],peanut:['花の あと 土を やわらかく','霜の 前に 掘る']};
const waterWord=k=>CROPS[k].water>=1.25?'たっぷり':CROPS[k].water<=.7?'少なめで いい':'ふつう';
function facMenu(i){
  const p=G.plots[i],f=facOf(p);
  let h='<h2>🛠 '+(i+1)+'番の 畑の 設備</h2><p style="font-size:13px;margin-top:-4px">💰 '+G.gold+' ウォン　きょう '+G.temp+'℃ → この畑 '+effTemp(p)+'℃</p>';
  // はずした 設備は その 畑の わきに しまう（f.kept）。つけなおすのは ただ（2026-12-18 持ち主「同じ 畑で 外した ものを 取りつけるのに ウォンが 必要なのは 違和感」）
  for(const k in FAC){const F=FAC[k];const has=!!f[k],kept=!!(f.kept&&f.kept[k]);const bad=(k==='net'&&p.crop&&F.tall.includes(p.crop))||(k==='tube'&&!G.well)||(!kept&&(F.mat||0)>(G.mat||0));
    h+='<div class="fc'+(has?' on':'')+'"><div class="fct">'+F.i+' <b>'+F.n+'</b>'+(has?' <em class="tag">ついている</em>':kept?' <em class="tag">しまってある</em>':' <small>'+F.cost+'ウォン</small>')+'</div><small>'+F.d+'</small>'+
      (F.mat&&!has&&!kept?'<small>ざいりょう（ビニール）'+F.mat+'こ いる・もっている '+(G.mat||0)+'こ'+((G.mat||0)<F.mat?'（村の 店でも 買える）':'')+'</small>':'')+
      (!has&&k==='net'&&p.crop&&F.tall.includes(p.crop)?'<small class="png">いまの 作物（'+CROPS[p.crop].name+'）は 背が 高くて 使えない</small>':'')+
      (!has&&k==='tube'&&!G.well?'<small class="png">遺跡「ふるい 井戸」の ボスを 止めて、水路を つなぐと 使える</small>':'')+
      '<div class="lb">'+(has?'<button data-rm="'+k+'">はずす</button>'+(k==='house'?'<button data-vent>'+(f.open?'窓を しめる':'窓を あける')+'</button>':''):kept?'<button data-buy="'+k+'"'+(bad?' disabled':'')+'>つけなおす（ただ）</button>':'<button data-buy="'+k+'"'+(G.gold<F.cost||bad?' disabled':'')+'>取りつける（'+F.cost+'）</button>')+'</div></div>';}
  h+=once('fac','<p style="font-size:12px;color:#7a6040">設備は 作物を 植えかえても のこる。はずした 設備は この 畑の わきに しまうので、つけなおすのは ただ。</p>')+'<div class="row"><button data-n>とじる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=m.close;
  m.bg.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const k=b.dataset.buy,kept=!!(f.kept&&f.kept[k]);if(kept){delete f.kept[k];}else{if(G.gold<FAC[k].cost||(FAC[k].mat||0)>(G.mat||0))return;G.gold-=FAC[k].cost;G.mat=(G.mat||0)-(FAC[k].mat||0);}f[k]=1;if(k==='house')f.open=G.temp+6>=30?1:0;save();refresh();say(FAC[k].n+(kept?'を つけなおした。':'を 取りつけた。'));se3('buy');m.close();facMenu(i);});
  m.bg.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{const k=b.dataset.rm;f[k]=0;f.kept=f.kept||{};f.kept[k]=1;if(k==='house')f.open=0;say(FAC[k].n+'を はずして、畑の わきに しまった。');save();refresh();m.close();facMenu(i);});
  const v=m.q('[data-vent]');if(v)v.onclick=()=>{f.open=f.open?0:1;save();refresh();m.close();facMenu(i);};
}
function cropCard(k,onPlant){
  const c=CROPS[k],T=TEMP[k],pr=predictText(k,G.day);
  const harvTxt=k==='melon'?'植えて 約5日で 花→授粉から 約6日':k==='pumpkin'?'植えて 約5日で 花→授粉から 約7日':k==='strawberry'?'冬を こして 春に とれる':'適温なら 約'+HARV[k]+'日'+(END_AGE[k]?'で とれはじめ、しばらく とれる':'');
  const row=(a,b)=>'<div class="cr"><span>'+a+'</span><b>'+b+'</b></div>';
  let h='<div class="cch"><canvas width="20" height="20" class="cci"></canvas><div><h2 style="margin:0">'+c.name+'</h2><small>'+c.fam+'・'+c.how+'で 植える</small></div></div>'+
    // 暦（植えどき・気温・とれるまで）は 遺跡の 暦か、自分で 育てて わかる（IMPROVE.md 14章 M1）
    (calKnown(k)?calStrip(k)+'<p class="'+(pr.ok?'pok':'png')+'">'+pr.t+'</p>'+
    row('育つ 気温',T[1]+'〜'+T[2]+'℃（'+T[0]+'℃ 以下で 止まる）')+
    row('霜',TENDER.includes(k)?'弱い（かれる）':k==='potato'||k==='satsuma'||k==='peanut'?'葉や つるが かれる':'強い')+
    row('収穫まで',harvTxt):calUnknown())+
    row('1区画（約1㎡）',PLANTS[k]+'株 → 約'+YIELD[k][0]+unitOf(k))+
    row('水',waterWord(k))+
    row('手入れ',CARE[k].join('・'))+
    row('連作',ROT[k]?ROT[k]+'年 あける':(ROT_NOTE[k]||'気に しなくて いい'))+
    row('保存',SHELF[k]<=2?SHELF[k]+'日（傷みやすい）':SHELF[k]+'日 もつ')+
    row('売ると／食べると','1'+unitOf(k)+' '+PRICE[k]+'ウォン／'+expOf(k)*FOOD_EXP+'けいけん')+
    '<p class="meyasu">※ 日数・気温・とれる 数は めやす（畑の 1日＝本物の 約1週間）</p>'+
    (calKnown(k)?'<p style="font-size:13px">'+c.desc+'</p>':'')+ // 説明にも とれるまでの 日数が ある ので、暦が ない うちは 出さない
    '<div class="row"><button data-n>'+(onPlant?'もどる':'とじる')+'</button>'+(onPlant?'<button data-y class="go">植える</button>':'')+'</div>';
  const m=modal(h);iconCanvas(m.q('.cci'),k);
  m.q('[data-n]').onclick=()=>{m.close();if(onPlant&&onPlant.back)onPlant.back();};
  if(onPlant)m.q('[data-y]').onclick=()=>{m.close();onPlant.go();};
}
function seedMenu(i){
  const p=G.plots[i];
  let h='<h2>'+(i+1)+'番の 畑に 植える</h2><p style="font-size:12px;color:#7a6040;margin-top:-4px">いまは '+dateLabel(G.day)+'・'+G.temp+'℃。<b style="color:#4f8a3a">■</b>植えどき <b style="color:#e89a3a">■</b>とれる時期</p>';
  const have=k=>!!(G.seeds&&G.seeds[k]);
  const win0=k=>calKnown(k)&&inWin(k,G.day);
  const keys=Object.keys(CROPS).filter(have).sort((x,y)=>(win0(y)?1:0)-(win0(x)?1:0));
  const lack=Object.keys(CROPS).filter(k=>!have(k));
  for(const k of keys){const c=CROPS[k];const pr=predictText(k,G.day,p);const win=win0(k);
    h+='<div class="seed sd'+(win?' win':'')+'"><canvas width="20" height="20" data-ic="'+k+'"></canvas><span>'+c.name+'（'+c.how+'）'+(win?'<em class="tag">いまが 植えどき</em>':'')+
      (calKnown(k)?calStrip(k)+'<span class="d '+(pr.ok?'pok':'png')+'">'+pr.t+'</span>':'<span class="d png">📅 植えどき：まだ わからない<br><small style="color:#7a6040;font-weight:normal">遺跡で 暦を 見つけるか、1回 とれると わかる</small></span>')+rotNote(p,k,true)+
      (k==='satsuma'&&p.fert>=2?'<span class="w">たい肥が 入った 畑。つるぼけ するかも。<u data-tip="tsuruboke">つるぼけって？</u></span>':'')+
      '<span class="sdb"><button data-info="'+k+'">ⓘ くわしく</button>'+(canGraft(k)&&rotRisk(p,k).risk>0?'<button class="go" data-kg="'+k+'">つぎ木して 植える</button>':'')+(ownUse(k)>0?'<button class="go" data-ko="'+k+'">🌰 自分の 種で（'+ownGen(k)+'代目）</button>':'')+'<button class="go" data-k="'+k+'">植える</button></span></span></div>';}
  // まだ ない 種は、地図で わかった 遺跡の 名前を そえる（畑の 中に「ほしい」を 置く。IMPROVE.md 14章 M5）
  if(lack.length){const w=lack.map(k=>[k,seedWhere(k)]),kn=w.filter(x=>x[1]),un=w.filter(x=>!x[1]);
    h+='<div class="lack"><b>まだ 種が ない</b>'+kn.map(([k,r])=>'<span><canvas width="20" height="20" data-ic="'+k+'"></canvas>'+CROPS[k].name+'<small>🗺 '+r+'</small></span>').join('')+
      (un.length?'<small class="un">ほかにも '+un.length+'しゅるい。どこかの 遺跡に ねむって いるらしい</small>':'')+'</div>';}
  h+='<div class="row"><button data-n>やめる</button></div>';
  const m=modal(h);bindIcons(m.bg);
  m.q('[data-n]').onclick=m.close;
  m.bg.querySelectorAll('u[data-tip]').forEach(u=>u.onclick=e=>{e.stopPropagation();showTip(u.dataset.tip);});
  const doPlant=k=>{goTo(i,'plant:'+k);goingMsg(i,'plant:'+k);refresh();};
  m.bg.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{m.close();doPlant(b.dataset.k);});
  m.bg.querySelectorAll('[data-kg]').forEach(b=>b.onclick=()=>{m.close();doPlant(b.dataset.kg+':g');});
  m.bg.querySelectorAll('[data-ko]').forEach(b=>b.onclick=()=>{m.close();doPlant(b.dataset.ko+':o');});
  m.bg.querySelectorAll('[data-info]').forEach(b=>b.onclick=()=>{const k=b.dataset.info;m.close();cropCard(k,{go:()=>doPlant(k),back:()=>seedMenu(i)});});
}
function morning(ev){dayHold=1;try{morning0(ev);}finally{dayHold=0;}}
function morning0(ev){
  G.hero.out=0; // 新しい 日。遺跡から 帰った 夜の ぶんは もう すんだ
  sfx('morning');try{stopMusic();playMusic('farm');}catch(e){} // 夜は 曲を しずめ、朝に はじめから
  refresh();
  const s=SEASONS[season()];
  let h='<h2>☀ '+s+' '+dayIn()+'日目の 朝</h2><div class="wxrow"><span>'+WX[G.wx].i+'<b>'+G.temp+'℃</b><small>きょう<br>'+WX[G.wx].n+'</small></span><span>'+WX[G.fc].i+'<b>'+G.ftemp+'℃</b><small>あした<br>'+WX[G.fc].n+'</small></span></div>';
  // 夜の 知らせは 大事な 順に、印を つけて 並べる（IMPROVE.md F6）
  const K=[[/守れた|ぶじ|たまらなかった/,'🛡','good'],[/しおれ|いたん|いたみ|かれた|かれて|かれる|つつかれ|こぼれ|くさって|寒さ|とうが 立ち|花が さいた。根|実が つかない|枯れ|アオムシ|水が たまった|覆いを かけられ|弱って|アブラムシ|割れ|緑に|育ちが わるい|暑すぎ|寒くて|止まって|霜|倒れ|たおれ|かたい|傷ん|きょうまで/,'⚠','bad'],[/とりどき|とれる|大きさに|色づ|実が|赤く/,'🧺','good'],[/遠征|もどった|報告|帰って きた|出かけた/,'🗺','info'],[/経験値|レベル|Lv/,'⭐','info'],[/けが|つかれ|元気に/,'🩹','info']];
  const tag=e=>{for(const [re,i,c] of K)if(re.test(e))return [i,c];return ['・',''];};
  const ord=c=>c==='bad'?0:c==='good'?1:c==='info'?2:3;
  const evs=ev.map(e=>[e,...tag(e)]).sort((a,b)=>ord(a[2])-ord(b[2]));
  // 村人の さそい（1回 押すだけで 遠征）
  const PR=exProposal();
  if(PR)h+='<div class="prop"><canvas width="40" height="40" class="pf"></canvas><div><b>'+PR.who.name+'</b>'+(PR.short?
    '<p>「'+RUINS[PR.ruin].n+'へ 行きたいけど、草弁当を 買う ウォンが たりないんだ。」</p><small>草弁当は 1こ '+BENTO.price+'ウォン。作物を 売ると ウォンに なる</small>':
    '<p>「'+RUINS[PR.ruin].n+'へ 行っても いい？'+(PR.seed?' '+PR.seed+'の 種が あるんだって。':'')+'」</p>'+
    '<small>'+PR.ids.map(id=>vilOf(id).name).join('・')+'で 行く。草弁当 '+PR.bento+'こ（'+PR.bento*BENTO.price+'ウォン・'+PR.days+'日ぶん）</small>'+warnHtml(prepWarn(PR.ids.map(vilOf)))+'<span class="pb"><button data-pn>また こんど</button><button data-pg class="go">行って もらう</button></span>')+'</div></div>';
  h+=fc2Line();
  {const sg=signToday();if(sg){const S=SIGNS[sg.k];h+='<div class="sign"><i>'+S.i+'</i><div><b>'+S.t()+'</b>'+once('sign','<small>畑に いれば「'+signLabel(S)+'」で 防げる。遺跡へ 行くと 防げない。</small>')+'</div></div>';}}
  h+=evs.length?'<div class="evl">'+evs.map(([e,i,c])=>'<div class="ev '+c+'"><i>'+i+'</i><span>'+e+'</span></div>').join('')+'</div>':'<p>畑は しずかな 夜だった。</p>';
  if(G.day>=3)h+=once('mima','<p style="font-size:13px">毎日 畑を 見回っていると、乾きや 虫に すぐ 気づけるので、できばえが 少しずつ よくなる。「足音が いちばんの 肥やし」と いう。<br>遺跡へ 行った 日や、けがで 休んだ 日は 見回れない。</p>');
  // 帰って きた 仲間の 話は、村へ 行かなくても ここから 聞ける
  const un=(G.reports||[]).findIndex(r=>!r.read);
  h+='<div class="row">'+(un>=0?'<button data-r class="go">📜 話を 聞く</button><button data-y>畑へ</button>':'<button data-y class="go">畑へ</button>')+'</div>';
  const m=modal(h);if(un>=0)m.q('[data-r]').onclick=()=>{m.close();openReport(un,0);};
  if(PR){faceIcon(m.q('.prop .pf'),PR.who);
    if(!PR.short){const done=t=>{const p=m.q('.prop');p.querySelectorAll('.pb').forEach(x=>x.remove());p.querySelector('div').insertAdjacentHTML('beforeend','<small class="pok">'+t+'</small>');};
    m.q('[data-pg]').onclick=()=>{sendProposal(PR);sfx('stamp');se3('coin');done('草弁当を 持って 出発した。');};
    m.q('[data-pn]').onclick=()=>{G.flags.propDecl=G.day;save();done('また こんど。');};}}
  m.q('[data-y]').onclick=()=>{m.close();if(G.flags.invite===1){G.flags.invite=2;save();invite();}if(!G.tipWeek){G.tipWeek=1;save();obabaSay(['畑の 1日は、本物の 畑の 約1週間ぶん（めやす）。','春・夏・秋・冬は 13日ずつ（それぞれ 約3か月ぶん）。'],'ヒント');}};
  say(G.wx==='rain'?'雨の 朝。きょうは 水やりが いらないかも。':G.fc==='rain'?'あしたは 雨らしい。水は ひかえめで いいかも。':'さあ、畑の ようすを 見に いこう。');
}
function gauge(v,cls,label){return '<div class="gg"><span>'+label+'</span><div class="ggb"><i class="'+cls+'" style="width:'+Math.round(v*100)+'%"></i></div></div>';}
let BK_SCROLL=0; // かごで 売る・食べる あと、見て いた 場所に もどる
function basketMenu(keep){
  let h='<h2>🧺 かご</h2><div class="wal2"><span class="pw">💰 '+G.gold+' ウォン</span><span class="ex">⭐ '+G.hero.name+' Lv'+G.hero.lv+'</span></div>';
  const lots=G.lots.slice().sort((a,b)=>((SHELF[a.c]||99)-(SHELF[b.c]||99))||(a.d-b.d));
  if(!lots.length)h+='<p>まだ からっぽ。</p>';
  else{h+='<div class="mk">';lots.forEach(l=>{const ix=G.lots.indexOf(l);
    if(l.c==='green'){h+='<div class="mkr"><canvas width="20" height="20" data-ic="green"></canvas><div class="mkt"><b>緑の 芋</b> ×'+l.n+'<br><small>毒が 多いので、食べない・売らない</small><div class="lb"><button data-cp="'+ix+'">🍂 たい肥に する</button></div></div></div>';return;}
    const f=freshOf(l);
    h+='<div class="mkr"><canvas width="20" height="20" data-ic="'+l.c+'" data-rk="'+l.r+'"></canvas><div class="mkt"><b>'+CROPS[l.c].name+'</b>（'+l.r+'）×'+l.n+unitOf(l.c)+'<br><small class="'+(f.bad?'fb':f.good?'fg':'')+'">'+f.label+'</small>'+
      '<div class="lb"><button data-sell="'+ix+'">💰 売る</button><button data-eat="'+ix+'">🍽 食べる</button></div></div></div>';});h+='</div>';}
  const gs=G.today.groups||[];
  h+='<p style="font-size:13px">きょう 食べた なかま：'+(gs.length?gs.join('・'):'まだ なし')+once('bal','<br><small style="color:#7a6040">ちがう なかまを 食べるほど、夜に バランス ボーナス。</small>')+'</p><p style="font-size:13px">たい肥：'+G.compost+'</p>';
  h+='<div class="row"><button data-mk>💰 相場表</button><button data-y>とじる</button></div>';
  const m=modal(h);bindIcons(m.bg);{const md=m.bg.querySelector('.modal');if(md&&keep){md.style.animation='none';md.scrollTop=BK_SCROLL;}}
  const keepS=()=>{const md=m.bg.querySelector('.modal');BK_SCROLL=md?md.scrollTop:0;};
  m.q('[data-y]').onclick=m.close;m.q('[data-mk]').onclick=()=>{m.close();marketMenu();};
  m.bg.querySelectorAll('[data-sell]').forEach(b=>b.onclick=()=>{keepS();m.close();qtySheet(G.lots[+b.dataset.sell],'sell');});
  m.bg.querySelectorAll('[data-eat]').forEach(b=>b.onclick=()=>{keepS();m.close();qtySheet(G.lots[+b.dataset.eat],'eat');});
  m.bg.querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>{const l=G.lots[+b.dataset.cp];G.compost+=Math.max(1,Math.ceil(l.n/10));G.lots.splice(G.lots.indexOf(l),1);save();refresh();keepS();m.close();basketMenu(true);});
}
function qtySheet(l,mode){
  if(!l)return;const sell=mode==='sell',c=l.c,f=freshOf(l);let n=l.n;
  const m=modal('<h2>'+(sell?'💰 売る':'🍽 食べる')+'：'+CROPS[c].name+'（'+l.r+'）</h2><div class="qs"><canvas width="20" height="20" class="qic"></canvas><div><small class="'+(f.bad?'fb':f.good?'fg':'')+'">'+f.label+'</small><br><small>'+(sell?'村の 需要に あわせて 値が きまる':'なかま：'+GROUP[c])+'</small></div></div>'+
    '<div class="qrow"><button data-m>−</button><input type="range" min="1" max="'+l.n+'" value="'+n+'" data-r><button data-p>＋</button></div><div class="qn"></div><div class="qv"></div><div class="qg"></div>'+
    '<div class="row"><button data-n>やめる</button><button data-y class="go"></button></div>');
  iconCanvas(m.q('.qic'),c);
  const up=()=>{m.q('[data-r]').value=n;m.q('.qn').textContent=n+' / '+l.n+unitOf(c);
    if(sell){const Q=sellQuote(l,n);m.q('.qv').innerHTML='<span class="pw">+'+Q.tot+'ウォン</span><br><small>1つ目 '+Q.first+'ウォン → 最後 '+Q.last+'ウォン</small>';
      m.q('.qg').innerHTML=gauge(dem(c),'gd','いまの 需要')+gauge(Q.end,'gd','売った あと');m.q('[data-y]').textContent='売る';}
    else{const Q=eatQuote(l,n);const gs=G.today.groups||[];const newG=!gs.includes(GROUP[c]);
      m.q('.qv').innerHTML='<span class="ex">+'+Q.tot+'けいけん</span>'+(newG?'<br><small class="fg">きょう はじめての「'+GROUP[c]+'」</small>':'');
      m.q('.qg').innerHTML=gauge(app(c),'ga','いまの 食べたい度')+gauge(Q.end,'ga','食べた あと');m.q('[data-y]').textContent='食べる';}};
  m.q('[data-r]').oninput=e=>{n=+e.target.value;up();};
  m.q('[data-m]').onclick=()=>{n=Math.max(1,n-1);up();};m.q('[data-p]').onclick=()=>{n=Math.min(l.n,n+1);up();};
  m.q('[data-n]').onclick=()=>{m.close();basketMenu(true);};
  m.q('[data-y]').onclick=()=>{
    if(sell){const Q=sellQuote(l,n);G.gold+=Q.tot;G.demand[c]=Q.end;say(CROPS[c].name+'を '+n+unitOf(c)+' 売った。+'+Q.tot+'ウォン'+(Q.last<Q.first*.6?'（たくさん 売ったので 安く なった）':''));se3('coin');}
    else{const Q=eatQuote(l,n);const ups=feedAll(Q.tot);if(eaters().some(m=>m.vil)){G.flags.fedSince=1;G.flags.feast=1;} // 村に いる 仲間と 食べた（r0 へ また 行く 合図。expedition.js の autoScout）
     if(ups.length)setTimeout(()=>levelUp(ups),400);G.app[c]=Q.end;G.today.exp+=Q.tot;if(!(G.today.groups||[]).includes(GROUP[c]))G.today.groups.push(GROUP[c]);
      say(CROPS[c].name+'を '+n+unitOf(c)+' 食べた。+'+Q.tot+'けいけん'+(Q.end<.3?'（ちょっと あきてきた）':''));se3('eat');}
    l.n-=n;if(l.n<=0)G.lots.splice(G.lots.indexOf(l),1);save();refresh();m.close();basketMenu(true);};
  up();
}
function help(after){
  const m=modal('<h2>あそびかた</h2><ul>'+
    '<li>畑を タップすると、ようすと できる 作業が 出ます。光って いる ボタンは、いま やると よい 作業です。</li>'+
    '<li>土の 色と 葉の ようすで、かわき具合が わかります。あしたの 天気も 見て 水やりを 決めましょう。</li>'+
    '<li>やることが 終わったら「1日を おえる」。1日が すぎます（実際の 約1週間ぶん）。</li>'+
    '<li>ウォンバットの ごはんは 草。作物は ごちそうで、食べると 経験値に なる。遠征には 草弁当だけを 持たせる。</li><li>とれた 作物は かごから 売る（ウォン）か 食べる（経験値）。同じ 物ばかりだと 安く なったり、効きめが 下がったり します。</li>'+
    '<li>下の「遺跡」で パーティと 遺跡へ。むかしの 人の のこした 種や 知識（レガシー）が 見つかります。</li>'+
    '<li>村では 装備を 買う・スキルを つけかえる・村人に 遺跡へ 行ってもらう（掲示板）などが できます。村人だけの 遠征の 報告は、朝に とどきます。</li>'+
    '<li>同じ 科の 作物を 同じ 畑に つづけて 植えると、育ちが 悪く なる ことが あります（連作）。前に 植えた ものは、畑の「記録」で 見られます。</li>'+
    '<li>記録は、することの 切れ目で 自動で のこります。タイトルの「記録を えらぶ」で、3つまで 分けられます。</li>'+
    '<li>作物が かれても、失うのは 時間だけです。</li></ul>'+
    '<div class="row"><button data-y>とじる</button></div>',after);
  m.q('[data-y]').onclick=m.close;
}
function menu(){
  // メニューは 一覧の 形（アイコン・名前・ひとこと）。場所の 移動は 下の ナビに あるので ここには 置かない
  const it=(k,i,t,d)=>'<button class="mitem" data-'+k+'><i>'+i+'</i><span>'+t+'<small>'+d+'</small></span></button>';
  const m=modal('<h2>メニュー</h2><div class="mlist">'+
    it('pty','⚔','パーティ','遺跡へ 行く 3匹・装備・スキル')+it('tl','📖','作業の ことば','知識の 手順を 見なおす')+it('zk','📗','作物図鑑','とった 作物の 記録')+it('mk','💰','相場と 経験値','売ると いくら・食べると どれだけ')+
    '</div><div class="mlist">'+it('h','❓','あそびかた','')+it('set','⚙','設定','音・文の 速さ・揺れ')+it('ttl','🏠','タイトルへ','記録は のこる')+
    '<a class="mitem" href="../../samples/"><i>←</i><span>ゲーム一覧へ<small>このゲームを 出る（記録は のこる）</small></span></a></div>');
  m.q('[data-h]').onclick=()=>{m.close();help();};
  m.q('[data-pty]').onclick=()=>{m.close();teamMenu();};
  m.q('[data-tl]').onclick=()=>{m.close();tipList();};m.q('[data-zk]').onclick=()=>{m.close();zukanMenu();};m.q('[data-mk]').onclick=()=>{m.close();marketMenu();};
  m.q('[data-set]').onclick=()=>{m.close();settingsMenu();};
  m.q('[data-ttl]').onclick=()=>{m.close();save();const g=load();if(g&&g.intro)location.reload();else showTitle();}; // 読みこみなおす：べつの 記録に、前の 記録の とちゅうの ようすを のこさない
  m.bg.querySelector('a.mitem').onclick=()=>{try{save();}catch(e){}};
}
$('bNight').onclick=()=>{if(busy()||night||cutOpen||harvestQ.length)return;sfx('night');fadeMusic(1.2);sel=sel;night={t:0,k:0,tw:0};refresh();say('おやすみなさい…');};
$('bBasket').onclick=basketMenu;$('bGo').onclick=departMenu;$('bMenu').onclick=menu;

// ---------- 用語の図解 ----------
function tipKit(g){
  const P=(x,y,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),1,1);};
  const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
  const E=(cx,cy,rx,ry,c)=>{if(rx<.5||ry<.5)return;g.fillStyle=c;for(let y=-Math.ceil(ry);y<=Math.ceil(ry);y++){const w=rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry+.01)));if(w<.3)continue;g.fillRect(Math.round(cx-w),Math.round(cy+y),Math.max(1,Math.round(w*2)),1);}};
  const scene=(gy)=>{gy=gy||50;R(0,0,120,80,'#d8eef8');R(0,gy,120,80-gy,'#8a5f3a');R(0,gy,120,1,'#a87a4c');for(let i=0;i<40;i++)P((i*37)%120,gy+2+(i*13)%(78-gy),'#7a5232');};
  const zoom=()=>{R(0,0,120,80,'#eaf4dc');for(let i=0;i<30;i++)P((i*41)%120,(i*29)%80,'#dcebc8');};
  const claw=(x,y)=>{R(x-3,y-16,7,13,'#86613f');R(x-2,y-16,2,13,'#a17a53');R(x-4,y-4,9,3,'#86613f');R(x-4,y-16,1,13,'#2a1a12');R(x+4,y-16,1,13,'#2a1a12');
    for(const dx of [-3,-1,1,3]){P(x+dx,y-1,'#e2d9ca');P(x+dx,y,'#e2d9ca');}};
  const ring=(x,y,r,t)=>{if(!G.reduce&&(t*4|0)%2)return;for(let a=0;a<20;a++){if(a%2)continue;const an=a/20*Math.PI*2;R(x+Math.cos(an)*r,y+Math.sin(an)*r,1,1,'#ff4a3a');}};
  const leafE=(x,y,c)=>{E(x,y,3.5,2.2,c||'#4f9a36');P(x-1,y-1,'#7cc44e');P(x,y-1,'#7cc44e');};
  const mark=(x,y,ok)=>{const c=ok?'#2f9a3a':'#e0342a';if(ok){for(let i=0;i<4;i++){R(x+i,y+i,2,2,c);}for(let i=0;i<8;i++)R(x+3+i,y+3-i,2,2,c);}else{for(let i=0;i<9;i++){R(x+i,y+i,2,2,c);R(x+8-i,y+i,2,2,c);}}};
  return {P,R,E,scene,zoom,claw,ring,leafE,mark};
}
const lerp=(a,b,k)=>a+(b-a)*k;
const TIPS={
  solar:{t:'太陽熱消毒',crop:'連作した 畑',steps:['夏、畑に たっぷり 水を まく。','透明な ビニールで すきまなく おおう。','夏の 日ざしで 土が 熱く なり、土の 中の 病気の もとや センチュウが へる。'],
    draw(g,st,k,t){const K=tipKit(g);K.scene();K.E(100,12,7,7,'#ffd040');
      if(st===0){for(let j=0;j<8;j++){const y=20+((k*60+j*9)%30);K.R(20+j*10,y,1,3,'#6aa8e8');}K.R(10,49,100,2,k>.5?'#5a3a22':'#8a5f3a');}
      else{const w=st===1?Math.min(1,k*1.4)*100:100;g.fillStyle='rgba(220,240,255,.6)';g.fillRect(10,44,w,8);K.R(10,44,w,1,'#ffffff');}
      if(st===2){for(let j=0;j<5;j++){const y=60+Math.sin(t*4+j)*2;K.R(16+j*20,y,6,1,k>.4?'#ff8a3a':'#e8c040');}if(k>.6){for(let j=0;j<4;j++)K.mark(20+j*24,66,false);}
        for(let j=0;j<6;j++)if(!G.reduce&&((t*6|0)+j)%3===0)K.P(20+j*16,40-((t*20+j*7)%10),'#fff2a0');}}},
  mari:{t:'マリーゴールド（対抗植物）',crop:'センチュウの いる 畑',steps:['マリーゴールドを 畑いっぱいに 育てる。','根から 出る ものが、根に こぶを 作る センチュウ（サツマイモ・ラッカセイ）を へらす。','花ごと 土に すきこんで、くさるまで 待ってから 次を 植える。'],
    draw(g,st,k,t){const K=tipKit(g);K.scene();const gr=st===0?k:1;
      for(let j=0;j<6;j++){const x=14+j*18,h=Math.round(16*gr);if(st===2&&k>.4)continue;K.R(x,50-h,1,h,'#3a8a2a');K.leafE(x+3,50-h/2);if(gr>.6){K.E(x,49-h,3,2.4,j%2?'#f0a020':'#e8702a');K.P(x,49-h,'#ffd040');}}
      if(st===1){for(let j=0;j<6;j++){const x=14+j*18;for(let d=0;d<3;d++)K.P(x-2+d*2,54+d*3,'#f6e08a');}for(let j=0;j<4;j++){const x=20+j*24+Math.sin(t*3+j)*2;K.R(x,66,5,1,k>.5?'#a89a8a':'#f4ecd8');}}
      if(st===2){K.claw(lerp(20,100,Math.min(1,k*1.5)),44);for(let j=0;j<Math.floor(k*20);j++)K.P(12+(j*29)%96,54+(j*7)%20,'#e8902a');}}},
  graft:{t:'つぎ木なえ',crop:'トマト・ナス・キュウリ・スイカ',steps:['病気に 強い なかまの なえ（台木）を 根の がわに する。','育てたい なえを 上に つぐ。','根は 病気に 強く、実は いつもの おいしさ。'],
    draw(g,st,k,t){const K=tipKit(g);K.zoom();
      K.R(56,44,4,30,'#6a8a3a');for(let j=0;j<5;j++)K.R(50+j*4,74,1,4,'#c8b890');
      if(st>=1){const y=st===1?lerp(10,26,Math.min(1,k*1.5)):26;K.R(56,y,4,18,'#5aa83a');K.leafE(52,y+4);K.leafE(63,y+2);if(st===2||k>.7){K.R(54,42,8,3,'#e8e0c0');}}
      if(st===2){K.E(70,30,4,4,'#d8382a');if(k>.4)K.mark(80,56,true);}
      if(st===0&&k>.5){K.ring(58,60,10,t);}}},
  negi:{t:'ネギの 混植',crop:'キュウリ・カボチャ・スイカ',steps:['ウリ科の なえを 植える とき、株元に ネギも 植える。','ネギの 根の まわりに すむ 小さな 生き物が、つる割病の もとを おさえる。','ウリと ネギが ならんで 育つ。'],
    draw(g,st,k,t){const K=tipKit(g);K.scene();
      K.R(40,30,2,20,'#3a7a2a');K.leafE(44,34);K.leafE(37,38);K.leafE(45,42);
      if(st>=0){const h=st===0?Math.round(16*k):16;for(let j=0;j<3;j++){K.R(48+j*3,50-h,1,h,'#5ab83a');}}
      if(st>=1){for(let j=0;j<8;j++){const a=j/8*6.28+t;K.P(50+Math.cos(a)*6,58+Math.sin(a)*3,'#f6e08a');}if(st===1&&k>.4)for(let j=0;j<3;j++)K.mark(20+j*30,64,false);}
      if(st===2){K.E(30,46,6,3,'#4a8a2a');K.R(24,46,12,1,'#2a6a1a');if(k>.3)K.mark(90,20,true);}}},

  seed:{t:'種とり',crop:'種で ふえる 作物',steps:['いちばん よく 育った 株を、食べずに 種用に のこす。','実が 熟して かれる まで 待つ。マメは さやが カラカラに なるまで。','種を とって、よく かわかして しまう。また まける。'],
    draw(g,st,k,t){const K=tipKit(g);K.scene();
      K.R(59,30,2,20,'#3a7a2a');K.leafE(63,36);K.leafE(56,40);
      if(st===0){K.E(60,28,6,5,'#d8382a');K.P(58,26,'#ff8a7a');if(k>.5)K.mark(70,16,true);}
      else if(st===1){const c=k<.5?'#c8382a':'#7a4a2a';K.E(60,28,6,5,c);K.R(54,40,12,2,k<.5?'#5aa83a':'#a8844a');for(let j=0;j<3;j++)K.P(56+j*4,22-Math.round(k*3)-j%2,'#e8d8b0');}
      else{K.E(60,28,6,5,'#7a4a2a');const n=Math.floor(k*6);for(let j=0;j<n;j++)K.E(36+j*8,64,2,1.4,'#e8d8a8');K.R(30,68,56,2,'#c8a878');}}},

  thin:{t:'芽かき（めかき）',crop:'ジャガイモ',steps:['たねいもから、芽が 何本も 出てくる。','元気な 芽を 2〜3本 のこして、ほかは 根もとから 抜く。','のこした 芽に 栄養が あつまり、芋が 大きく 育つ。'],
    draw(g,st,k,t){const K=tipKit(g);K.scene();
      if(st===2)[[44,66],[76,64],[60,73]].forEach(([x,y],j)=>{const r=Math.min(5.5,k*8-j);if(r>.8){K.E(x,y,r,r*.75,'#c8a060');K.P(x-1,y-1,'#e0c080');}});
      K.E(60,62,8,5,'#b8905a');K.P(57,60,'#d8b070');K.P(63,63,'#7a5a3a');
      const xs=[48,56,64,72],keep=[56,64];
      xs.forEach((x,ix)=>{const kept=keep.includes(x);let h,off=0;
        if(st===0)h=3+k*9;else if(st===1){h=12;if(!kept){const who=ix===0?0:1;const kk=clamp(k*2-who,0,1);off=kk>.5?(kk-.5)*70:0;if(kk>=.99)return;}}else{if(!kept)return;h=12+k*16;}
        const bx=60+(x-60)*.35;
        for(let y=0;y<h+8;y++){const yy=57-y-off;const xx=bx+(x-bx)*Math.min(1,y/8);K.P(xx,yy,'#5aa83a');}
        const ty=49-h-off;K.leafE(x+3,ty+1);if(h>13)K.leafE(x-3,ty+6);if(h>20)K.leafE(x+3,ty+12);});
      if(st===1){const who=k<.5?0:1;const kk=(k*2)%1;K.claw(who?72:48,49-12-(kk>.5?(kk-.5)*70:0)-(kk<.2?(.2-kk)*60:0));}}},
  earth:{t:'土寄せ（つちよせ）',crop:'ジャガイモ',steps:['芋は 土の 浅いところに できる。土から 出て 日に あたると 緑色に なり、緑の ところには 毒が 多い。','そうならないように、株の 根もとに 土を 寄せて、山に する。','芋は 土の 中で、日に あたらずに 大きく 育つ。'],
    draw(g,st,k,t){const K=tipKit(g);K.scene();
      const mh=st===0?0:st===1?k:1;
      const pots=[[44,49],[77,50],[60,57]];
      const sz=st===0?2+k*3:st===1?3:3+k*3;
      for(const [x,y] of pots){for(let i=0;i<=10;i++)K.P(lerp(60,x,i/10),lerp(53,y,i/10),'#d8c8a0');}
      if(mh>0)K.E(60,50,34*mh+2,11*mh+1,'#7a5232'),K.E(60,49,26*mh+1,8*mh+1,'#8a6440');
      pots.forEach(([x,y],j)=>{const exposed=st===0&&y<=50;const c=exposed&&k>.55?'#8aa848':'#c8a060';K.E(x,y,sz,sz*.75,c);K.P(x-1,y-1,exposed&&k>.55?'#a8c868':'#e0c080');});
      const top=50-11*mh;for(let y=Math.round(top);y>14;y--)K.P(60+Math.round(Math.sin(y*.3)*.6),y,'#4a8a2a');
      for(let y=top-4;y>16;y-=6){K.leafE(55,y);K.leafE(65,y-3);}
      if(st===0&&k>.2){for(let i=0;i<3;i++){const s=((t*20+i*8)%24);for(let j=0;j<4;j++)K.P(14+s+j+i*6,16+s+j,'#f8d838');}K.E(10,10,6,6,'#ffe066');}
      if(st===1){const cx=k<.5?lerp(20,40,k*2):lerp(100,80,(k-.5)*2);K.claw(cx,47);}}},
  stake:{t:'支柱（しちゅう）',crop:'ミニトマト',steps:['ミニトマトは 実が つくと 重くなり、くきが たおれやすい。','そばに 棒（支柱）を たてる。','くきを ひもで ゆるく ゆわえると、まっすぐ 育つ。'],
    draw(g,st,k,t){const K=tipKit(g);K.scene();
      const l=st===0?k:st===1?1:1-k;
      const sx=y=>54+l*(y*y)/55;
      if(st>=1){const dy=st===1?(1-Math.min(1,k*1.4))*-60:0;K.R(66,8+dy,3,44,'#8a6238');K.R(66,8+dy,1,44,'#a87a48');}
      for(let y=0;y<36;y++){K.R(sx(y),50-y,2,1,'#4a8a2a');}
      for(let y=6;y<36;y+=6)K.leafE(sx(y)+((y/6)%2?5:-4),50-y);
      for(const [y,dx] of [[28,-3],[31,3],[25,4]]){K.E(sx(y)+dx,50-y,2,2,'#e8382a');K.P(sx(y)+dx-1,49-y,'#ff9a80');}
      if(st===2){for(const [y,th] of [[14,.25],[26,.6]])if(k>th){const x0=Math.round(sx(y))+2;K.R(x0,50-y,66-x0,1,'#f4ecd8');K.P(65,49-y,'#f4ecd8');K.P(65,51-y,'#f4ecd8');}}}},
  prune:{t:'わき芽かき（わきめかき）',crop:'ミニトマト',steps:['葉の つけ根から 出てくる 芽を「わき芽」と いう。','わき芽は 小さいうちに 手で つみとる。葉は とらない。','栄養が 実に あつまって、おいしい 実が なる。'],
    draw(g,st,k,t){const K=tipKit(g);K.zoom();
      K.R(44,0,4,80,'#4a8a2a');K.R(44,0,1,80,'#6aaa3a');K.R(47,0,1,80,'#3a7a22');
      for(let x=48;x<108;x++){const y=Math.round(48-(x-48)*.3);K.R(x,y,1,2,'#4a8a2a');if(x%9===0){K.E(x+2,y-5,4,2.5,'#4f9a36');K.E(x+2,y+5,4,2.5,'#3f8a2e');}}
      let L=0,off=0;if(st===0)L=k*18;else if(st===1){L=18;if(k>.5)off=(k-.5)*80;}
      if(L>0&&off<60){for(let i=0;i<L;i++){K.R(48+i*.55-off*.3,46-i-off,3,1,'#7ccc4a');}const tx=48+L*.55-off*.3,ty=46-L-off;K.leafE(tx+2,ty);K.leafE(tx-2,ty+4);}
      if(st===0&&k>.4)K.ring(54,36,13,t);
      if(st===1){const y=k<.5?lerp(10,40,Math.min(1,k*2.5)):40-(k-.5)*80;K.claw(58,y);}
      if(st===2){K.P(49,45,'#8a6a3a');const r=2+k*2.5;for(const [x,y] of [[36,66],[40,72],[32,72]]){K.E(x,y,r,r,'#e8382a');K.P(x-1,y-Math.round(r)+1,'#ff9a80');}K.R(38,58,6,1,'#4a8a2a');}}},
  poll:{t:'授粉（じゅふん）',crop:'スイカ',steps:['スイカには 雄花と 雌花が ある。雌花は、花の 下に 小さな 実が ついている。','雄花の 花粉を、雌花の まんなかに つける。朝の うちに やる。','実が 大きく なりはじめる。授粉した 日を 記録しておくと、とりどきが わかる。'],
    draw(g,st,k,t){const K=tipKit(g);K.scene(60);
      for(let x=4;x<116;x++)K.P(x,58+Math.round(Math.sin(x*.2)),'#4a8a2a');
      for(let x=10;x<116;x+=14)K.leafE(x,55);
      const flower=(x,y,s,c)=>{if(s<=0)return;for(let a=0;a<5;a++){const an=a/5*Math.PI*2-Math.PI/2;K.E(x+Math.cos(an)*3.5*s,y+Math.sin(an)*3.5*s,2.4*s,2.4*s,c);}K.E(x,y,1.6*s,1.6*s,'#e0a020');};
      K.R(34,42,1,16,'#4a8a2a');flower(34,38,1,'#f8e038');
      const fs=st===2?1-k:1;const mr=st===2?3+k*9:3;
      K.R(86,46,1,12,'#4a8a2a');
      if(st===2){K.E(86,58-mr*.8,mr,mr*.8,'#3f8a3a');for(let x=-mr+2;x<mr;x+=3)for(let y=-mr*.7;y<mr*.7;y++)K.P(86+x,58-mr*.8+y,'#1f5a22');K.E(86-mr*.4,58-mr*1.1,mr*.25,mr*.15,'#8ac860');}
      else{K.E(86,46,3,2.4,'#5a9a3a');K.P(85,45,'#8ac860');}
      flower(86,st===2?58-mr*1.6-3:39,fs,'#f8e038');
      if(st===0){if((t*1.2|0)%2)K.ring(34,38,8,t);else K.ring(86,46,6,t);}
      if(st===1){const x=lerp(34,86,k),y=38-Math.sin(Math.PI*k)*16;for(let i=0;i<5;i++)K.P(x+(i%3)-1,y+(i>>1),'#ffcc20');K.claw(x,y-3);}
      if(st===2&&k>.3){K.R(100,6,15,14,'#fffaf0');K.R(100,6,15,4,'#e0503a');K.R(103,12,2,5,'#3a2618');K.R(108,12,4,1,'#3a2618');K.R(111,12,1,5,'#3a2618');K.R(108,16,4,1,'#3a2618');}}},
  rot:{t:'連作障害（れんさく しょうがい）',crop:'どの 作物でも（強さは 作物で ちがう）',steps:['同じ なかま（科）の 作物を、同じ 場所で 続けて 育てると…','土の 中に、その なかまに つく 病原菌や センチュウが ふえる。急に しおれる 病気などが 出やすくなる（連作障害）。','作物ごとに、あける 年数の めやすが ある。なかまの ちがう 作物と 順番に 育てて ふせぐ（輪作）。'],
    more:'<button data-rt style="width:100%;margin-top:6px">あける 年数の めやすを 見る</button>',
    draw(g,st,k,t){const K=tipKit(g);K.R(0,0,120,80,'#d8eef8');
      const panel=(x0,lbl,dots)=>{K.R(x0,52,56,28,'#8a5f3a');K.R(x0,52,56,1,'#a87a4c');for(let i=0;i<8;i++)K.P(x0+(i*13)%56,56+(i*7)%20,'#7a5232');for(let i=0;i<dots;i++)K.R(x0+4+(i*17)%48,56+(i*11)%20,2,2,i%2?'#6a3a8a':'#8a4aa8');K.R(x0+2,4,4,4,lbl);};
      const potato=(x,h,wilt)=>{for(let y=0;y<h;y++)K.P(x+Math.round(wilt?y*y/40:Math.sin(y*.3)*.5),52-y,'#4a8a2a');for(let y=4;y<h;y+=5){const xx=x+(wilt?Math.round(y*y/40):0);K.leafE(xx-4,52-y+(wilt?3:0),'#4f9a36');K.leafE(xx+4,50-y+(wilt?3:0),'#4f9a36');}};
      if(st===0){panel(2,'#8a5ab0',0);potato(30,4+k*20,false);K.R(59,0,2,80,'#ffffff');panel(62,'#8a5ab0',0);potato(90,k*10,false);}
      else if(st===1){panel(2,'#8a5ab0',Math.floor(k*10));potato(30,24,false);K.R(59,0,2,80,'#ffffff');panel(62,'#8a5ab0',10+Math.floor(k*10));potato(90,16,k>.4);if(k>.6)K.mark(100,8,false);}
      else{panel(2,'#8a5ab0',4);potato(30,24,false);K.R(59,0,2,80,'#ffffff');panel(62,'#3f8a3a',Math.max(0,8-Math.floor(k*8)));const L=4+k*20;for(let x=-L;x<=L;x++)K.P(90+x,51,'#4a8a2a');for(let x=-L+2;x<=L;x+=6)K.leafE(90+x,48);if(k>.6){K.E(96,47,5,4,'#3f8a3a');for(let x=-3;x<5;x+=2)K.R(96+x,44,1,6,'#1f5a22');}if(k>.5)K.mark(100,8,true);}}},
  fert:{t:'たい肥（たいひ）と 土づくり',crop:'畑',steps:['抜いた 株や 落ち葉を、つんでおく。','ミミズや、目に 見えない 小さな 生き物が 分解して、「たい肥」に なる。','たい肥を 土に まぜると、ふかふかで 栄養の ある 土に なる。'],
    draw(g,st,k,t){const K=tipKit(g);K.scene();
      const ps=st===2?1-k:1;const col=st===0?null:st===1?(k>.5?'#4a3020':'#6a4a2a'):'#4a3020';
      if(ps>.35){const items=st===0?Math.floor(k*8)+1:8;for(let i=0;i<items;i++){const x=30+(i*7)%20-4,y=48-Math.floor(i/3)*4;K.E(x,y,5*ps,2.5*ps,col||(i%2?'#7a9a3a':'#a8844a'));}}
      if(st===1&&k>.2){for(let w=0;w<3;w++){const x=24+w*10,y=56+w*5;for(let i=0;i<6;i++)K.P(x+i,y+Math.round(Math.sin(t*6+i+w)*1),'#e89aa0');}for(let i=0;i<6;i++)if(((t*5|0)+i)%3===0)K.P(26+(i*7)%22,40+(i*5)%10,'#fff2a0');}
      const mix=st===2?k:0;K.R(64,50,52,30,'#8a5f3a');for(let i=0;i<Math.floor(mix*40);i++)K.P(66+(i*17)%48,52+(i*11)%26,'#2e1e10');
      if(st===2){K.claw(lerp(36,80,Math.min(1,k*1.6)),44);if(k>.5){const h=(k-.5)*30;for(let y=0;y<h;y++)K.P(92,50-y,'#5aa83a');K.leafE(95,50-h);K.leafE(89,54-h);}}}},
  bug:{t:'アブラムシ',crop:'いろいろな 作物',steps:['アブラムシは、葉や くきの 汁を 吸う 小さな 虫。どんどん ふえる。','見つけたら、早めに 手で とる。','テントウムシは、アブラムシを 食べてくれる 畑の なかま。'],
    draw(g,st,k,t){const K=tipKit(g);K.zoom();
      for(let i=0;i<80;i++)K.R(10+i*.6,78-i,3,1,'#4a8a2a');
      K.E(70,36,34,15,'#5aa83a');K.E(66,32,26,9,'#6ab84a');for(let x=40;x<104;x++)K.P(x,36+Math.round((x-40)*-.05),'#3f8a2e');
      const n=st===0?Math.floor(3+k*12):st===1?15:0;const sweep=st===1?lerp(110,30,k):999;
      for(let i=0;i<n;i++){const x=46+(i*13)%52,y=30+(i*7)%14;if(x>sweep)continue;K.E(x,y,1.6,1,'#c8f080');K.P(x+1,y,'#5a7a30');}
      if(st===1){K.claw(sweep,30);for(let i=0;i<4;i++)K.P(sweep+4+i*3,40+((t*30+i*7)%30),'#c8f080');}
      if(st===2){const x=lerp(112,72,Math.min(1,k*1.3)),y=33;K.E(x,y,4,3,'#e0302a');K.E(x-4,y,2,2,'#1a1a1a');K.P(x,y-3,'#1a1a1a');for(const [dx,dy] of [[-1,-1],[2,1],[1,-2],[-2,1]])K.P(x+dx,y+dy,'#1a1a1a');K.P(x-1,y-2,'#ff8a80');}}},
};
Object.assign(TIPS,{
  fac:{t:'設備（マルチ・防虫ネット・ハウス）',crop:'畑',steps:['黒い ビニール（マルチ）を うねに かぶせると、草が 生えにくく、土の 水も にげにくい。','細かい あみ（防虫ネット）で おおうと、虫が 入りにくい。','とうめいな ビニールの 小屋（ハウス）の 中は あたたかく、寒い 季節でも 育つ。'],
    draw(g,st,k,t){const K=tipKit(g);K.scene();
      if(st===0){K.R(18,46,84,5,'#9a6e44');K.R(18,46,84,1,'#b88a5a');
        for(let i=0;i<9;i++){const x=22+i*9;if(x<18+84*k)continue;K.R(x,43,1,3,'#5aa83a');K.P(x-1,43,'#7cc44e');K.P(x+1,42,'#7cc44e');}
        const w=84*Math.min(1,k*1.15);K.R(18,44,w,3,'#26262c');K.R(18,44,w,1,'#55555f');
        if(k>.8)for(const x of [36,60,84]){K.R(x-2,44,4,2,'#9a6e44');K.R(x,38,1,6,'#3a7a2a');K.leafE(x+2,38);K.leafE(x-2,40);}
        K.claw(lerp(20,100,Math.min(1,k*1.15)),46);}
      else if(st===1){for(const x of [36,60,84]){K.R(x,40,1,10,'#3a7a2a');K.leafE(x+2,40);K.leafE(x-2,43);}
        const cov=Math.min(1,k*1.4);for(let a=0;a<=40;a++){const an=Math.PI*a/40,x=60-Math.cos(an)*38,y=50-Math.sin(an)*24;K.P(x,y,'#cfd4d8');}
        for(let y=27;y<50;y+=3)for(let x=24;x<96;x+=3){const dx=(x-60)/38,dy=(50-y)/24;if(dx*dx+dy*dy<=1&&x<24+72*cov)K.P(x,y,'#e8ecef');}
        const bx=104-Math.abs(Math.sin(t*2))*10,by=26+Math.sin(t*5)*4;K.R(bx,by,3,2,'#3a6a2a');K.P(bx+1,by-1,'#c8f080');if(cov>=1&&!G.reduce&&Math.sin(t*2)>.9)K.mark(bx-2,by+6,false);}
      else{const T=Math.round(lerp(4,22,Math.min(1,k*1.3)));
        K.R(28,26,64,24,'#e6f4ff');for(let x=28;x<=92;x+=8)K.R(x,26,1,24,'#b8cfe0');K.R(28,26,64,1,'#b8cfe0');
        for(let i=0;i<=32;i++){K.P(28+i,26-i*.45,'#b8cfe0');K.P(92-i,26-i*.45,'#b8cfe0');}
        for(const x of [40,60,80]){const h=4+k*10;K.R(x,50-h,1,h,'#3a7a2a');K.leafE(x+2,50-h);K.leafE(x-2,52-h*.6);}
        K.E(108,12,5,5,'#ffd84a');for(let i=0;i<8;i++){const an=i/8*Math.PI*2+t;K.P(108+Math.cos(an)*8,12+Math.sin(an)*8,'#ffd84a');}
        for(let i=0;i<5;i++)K.P(8+(i*7)%16,10+((t*10+i*9)%30),'#ffffff');
        K.R(98,30,4,18,'#ffffff');K.R(99,48-T*.7,2,T*.7,'#e0342a');K.E(100,49,2.5,2.5,'#e0342a');}}},
  runner:{t:'ランナー',crop:'イチゴ',steps:['イチゴは「ランナー」という 細い つるを のばして、その先に 子株を つくる。','実を 育てたい ときは、ランナーを 根もとで 切る。','栄養が 実に まわって、大きな イチゴに なる。（ふやしたい ときは、子株を 育てる）'],
    draw(g,st,k,t){const K=tipKit(g);K.scene(56);
      const plant=(x,s)=>{for(let a=0;a<5;a++){const an=-Math.PI*(.1+.8*a/4);K.E(x+Math.cos(an)*7*s,52+Math.sin(an)*6*s,3*s,2.2*s,'#4f9a36');}};
      plant(34,1);
      const L=st===0?k*60:st===1?60:0;const cut=st===1&&k>.45;
      if(L>0){const off=cut?(k-.45)*40:0;for(let j=6;j<L;j++)K.P(34+j,55-Math.round(Math.sin(j*.15)*2)+off,'#b85a4a');if(L>50)plant(34+L,.6);}
      if(st===1){K.claw(lerp(70,42,Math.min(1,k*2.2)),50);}
      const bs=st===2?2+k*2.5:2;for(const [dx,dy] of [[-8,54],[-2,56],[6,55]]){K.E(34+dx,dy,bs,bs*1.1,'#e8303a');K.P(34+dx,dy,'#f8e060');K.P(34+dx-1,dy-1,'#ffb0b0');}}},
  tsuruboke:{t:'つるぼけ',crop:'サツマイモ',steps:['サツマイモは、やせた 土でも よく 育つ 作物。','肥料が 多すぎると、葉や つるばかり しげって、芋が 太らない。これを「つるぼけ」と いう。','肥料を ひかえめに すると、土の 中で 芋が 大きく なる。'],
    draw(g,st,k,t){const K=tipKit(g);K.scene();
      const dense=st===1?k:st===0?0:0;const n=st===1?6+Math.floor(k*16):8;
      for(let x=10;x<110;x++)K.P(x,49+Math.round(Math.sin(x*.2)),'#7a4a6a');
      for(let j=0;j<n;j++){const x=12+(j*37)%96,y=46-(j%4)*(st===1?4*dense+2:2);K.E(x,y,3.5,3,j%2?'#3f8a3a':'#2f7a2a');}
      if(st===1&&k>.1){for(let i=0;i<8;i++)K.R(50+(i*7)%22,58+(i*5)%14,2,1,'#e8e0c0');}
      const r=st===0?2+k*2:st===1?2:2+k*5;for(const [x,y] of [[48,62],[66,64],[58,70]]){K.E(x,y,r*1.3,r,'#a83a5a');K.P(x-1,y-1,'#d86a8a');}
      if(st===2&&k>.6)K.mark(100,8,true);if(st===1&&k>.6)K.mark(100,8,false);}},
  wind:{t:'風で 受粉する トウモロコシ',crop:'トウモロコシ',steps:['トウモロコシは、てっぺんの 雄花（穂）と、実の 先の ひげ（雌花）を もつ。','花粉は 風で 飛んで、ひげに つく。ひげ 1本が、つぶ 1つぶに つながっている。','1列に ならべるより、2列 以上で かたまりに して 植えると 花粉が よく とどき、つぶの そろった 実に なる。'],
    draw(g,st,k,t){const K=tipKit(g);K.scene(62);
      const stalk=x=>{K.R(x,14,2,48,'#5a9a3a');for(let y=22,n=0;y<58;y+=8,n++){const d=n%2?1:-1;for(let j=0;j<9;j++)K.P(x+d*(1+j),y-Math.round(j*.5-j*j*.06),'#4f9a36');}for(const dx of [-3,-1,1,3])for(let j=0;j<5;j++)K.P(x+dx+(dx>0?j*.3:-j*.3),13-j,'#d8c890');K.E(x+4,40,2.5,6,'#6aa83a');for(let j=0;j<4;j++)K.P(x+5+j*.5,33-j,'#f0e0a8');};
      for(const x of [30,60,90])stalk(x);
      if(st===0&&(t*1.5|0)%2){K.ring(30,11,7,t);K.ring(35,32,5,t);}
      if(st===1){for(let i=0;i<14;i++){const ph=(k+i/14)%1;const x=30+ph*70+Math.sin(i*3+t*4)*3,y=10+ph*22+Math.sin(i)*4;K.P(x,y,'#f8d838');}for(let j=0;j<6;j++)K.P(8+((t*40+j*20)%100),20+j*6,'#ffffff');}
      if(st===2){for(const x of [30,60,90]){K.E(x+4,40,3,6,'#f0d040');for(let y=35;y<46;y+=2)K.R(x+2,y,5,1,'#e0b820');}if(k>.5)K.mark(100,52,true);}}},
});
const TIP_OF={solar:'solar',mari:'mari',negi:'negi',seedkeep:'seed',runner:'runner',thin:'thin',earth:'earth',stake:'stake',prune:'prune',poll:'poll',fert:'fert',bug:'bug'};
// 知識の 図解（手順つき）。畑の「作業の ことば」と、遺跡で 手に入れた ときの 両方で 同じ ものを 使う（IMPROVE.md K1）
// opt.fresh：手に入れた ばかり（見出しと 効きめを 出す）。opt.done：閉じたら よぶ
function showTip(key,onDo,opt){
  const T=TIPS[key];if(!T){if(opt&&opt.done)opt.done();return;}opt=opt||{};
  if(opt.fresh)se3('know');
  const m=modal((opt.fresh?'<div class="knew">★ 新しい 知識</div>':'')+'<h2>📖 '+T.t+'</h2><div class="tipcrop">'+T.crop+'</div><canvas class="tipcv" width="120" height="80"></canvas><ol class="steps">'+T.steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>'+(T.more||'')+
    (opt.fresh&&KNOW_EFF[key]?'<div class="keff">'+KNOW_EFF[key]+'</div>':'')+
    '<div class="row">'+(onDo?'<button data-n>あとで</button><button data-y class="go">やってみる</button>':opt.fresh?'<button data-n class="go">わかった</button>':'<button data-n>とじる</button>')+'</div>',opt.done);
  const c=m.q('.tipcv'),g=c.getContext('2d');g.imageSmoothingEnabled=false;const lis=m.bg.querySelectorAll('.steps li');
  const DUR=G.reduce?3.2:2.4;let base=performance.now(),off=0;
  lis.forEach((li,ix)=>li.onclick=()=>{off=ix;base=performance.now();});
  const loop=now=>{if(!document.body.contains(c))return;const t=(now-base)/1000;const st=(off+Math.floor(t/DUR))%3;const k=G.reduce?1:(t%DUR)/DUR;
    T.draw(g,st,Math.min(1,k),now/1000);lis.forEach((li,ix)=>li.classList.toggle('on',ix===st));requestAnimationFrame(loop);};
  requestAnimationFrame(loop);
  m.q('[data-n]').onclick=m.close;
  const rt=m.q('[data-rt]');if(rt)rt.onclick=()=>{m.close();rotTable();};
  if(onDo)m.q('[data-y]').onclick=()=>{G.learned[key]=1;save();m.close();onDo();};
  else{G.learned[key]=1;save();}
}
function tipList(){
  const m=modal('<h2>📖 作業の ことば</h2>'+Object.keys(TIPS).map(k=>'<button class="seed" data-t="'+k+'"><span>'+TIPS[k].t+'<span class="d">'+TIPS[k].crop+'</span></span></button>').join('')+'<div class="row"><button data-n>とじる</button></div>');
  m.q('[data-n]').onclick=m.close;m.bg.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{m.close();showTip(b.dataset.t);});
}

// ---------- 収穫の演出 ----------
const FACTS={
  radish:'「二十日大根」とも よばれ、たねまきから 1か月ほどで とれる。',
  potato:'原産地は 南アメリカの アンデス地方。芽や、緑に なった 皮には 毒（ソラニンなど）が 多い。',
  tomato:'トマトの なかま（野生の 種）は、南アメリカの アンデス地方に 生えている。',
  eggplant:'インドの あたりが 原産地と されている。実の ほとんどが 水分。',
  melon:'アフリカが 原産地。実の 約9割が 水分。',
  cucumber:'インドの ヒマラヤ山麓 あたりが 原産地と されている。実の 95%ほどが 水分。',
  shishito:'トウガラシの なかまで、辛くない 品種。それでも ときどき 辛い 実が まじる。',
  edamame:'若い ダイズの 豆。熟して かわくと、おなじみの ダイズに なる。',
  peanut:'南アメリカが 原産地。花の あと、花の 根もと（子房柄）が 土に もぐって、土の 中に 実が なる。だから「落花生」。',
  pea:'中央アジアから 中近東の あたりが 原産地と されている。メンデルが 遺伝の しくみを 調べるのに 使った 豆。',
  satsuma:'中南米が 原産地。ジャガイモとは ちがう なかま（ヒルガオ科）。',
  pumpkin:'アメリカ大陸が 原産地。皮が かたく、まるのまま なら 長く 保存できる。',
  corn:'メキシコの あたりで、野生の 植物から 作られたと 考えられている。ひげ 1本が、つぶ 1つぶに つながっている。',
  strawberry:'表面の つぶつぶが、ほんとうの 実。赤い ところは、花の 土台が ふくらんだもの。',
};
const RANKS={S:{c:'#f2b800',t:'さいこうの できばえ！',ray:['#fff2a0','#ffd84a']},A:{c:'#f06a28',t:'いい できばえ！',ray:['#ffe0b0','#ffb870']},
  B:{c:'#4f9a36',t:'まずまずの できばえ。',ray:['#e8f4c8','#c8e098']},C:{c:'#7a8aa0',t:'つぎは もっと うまく 育てよう。',ray:['#e4e8ee','#c8d0da']}};
function queueHarvest(h){if(VH)return;harvestQ.push(h);setTimeout(nextHarvest,G.reduce?150:200);}
function nextHarvest(){
  if(cutOpen||!harvestQ.length)return;if(document.querySelector('.modalbg')){setTimeout(nextHarvest,400);return;}
  const h=harvestQ.shift();cutOpen=true;
  // まず とる ところを 見せる（src/harvest.js）。動きを 弱める 設定なら とばす
  if(!G.reduce&&!h.shown){h.shown=1;harvestScene(h).then(()=>{cutOpen=false;harvestQ.unshift(h);nextHarvest();});return;}
  const RK=RANKS[h.rank]||RANKS.B;const first=!G.zukan[h.crop];if(first){G.zukan[h.crop]=1;save();}
  const unit=unitOf(h.crop);
  const el=document.createElement('div');el.className='cutin';
  el.innerHTML='<div class="ci-box"><canvas class="ci-cv" width="160" height="112"></canvas>'+
    '<div class="ci-stamp" style="--rc:'+RK.c+'">'+h.rank+'</div>'+
    '<div class="ci-title">'+CROPS[h.crop].name+' ×'+h.n+unit+(h.green?'<small>　緑の 芋 ×'+h.green+'（食べられない）</small>':'')+'</div>'+
    '<div class="ci-sub" style="color:'+RK.c+'">'+RK.t+'</div>'+
    '<div class="ci-val"><span class="pw">ぜんぶ 売ると '+sellQuote({c:h.crop,r:h.rank,d:G.day},h.n).tot+'ウォン</span>　<span class="ex">ぜんぶ 食べると '+eatQuote({c:h.crop,r:h.rank,d:G.day},h.n).tot+'けいけん</span><br><small style="color:#8a7458">'+(SHELF[h.crop]<=2?'傷みやすい。早めに 売るか 食べよう':'保存が きく')+'</small></div>'+
    (h.note?'<div class="ci-note">'+h.note+'</div>':'')+
    (first?'<div class="ci-first"><b>はじめての 収穫！ 作物図鑑に のった</b><br>'+FACTS[h.crop]+'</div>':'')+
    (h.skills&&h.skills.length?'<div class="ci-first ci-sk"><b>✨ スキル 解放：'+h.skills.map(k=>SKILLS[k].name).join('・')+'</b><br><small>村の「なかま」で つけられる</small></div>':'')+
    '<div class="ci-tap">タップで つづける</div></div>';
  document.body.appendChild(el);
  const c=el.querySelector('.ci-cv'),g=c.getContext('2d');g.imageSmoothingEnabled=false;
  const gic=h.green?(()=>{const x=document.createElement('canvas');x.width=20;x.height=20;iconCanvas(x,'green');return x;})():null;
  const wb=sprite({eye:'happy',blush:true},'front');
  const conf=[];for(let i=0;i<(h.rank==='S'?70:h.rank==='A'?45:h.rank==='B'?20:8);i++)conf.push({x:80+(rnd()-.5)*20,y:50,vx:(rnd()-.5)*4,vy:-1.5-rnd()*3,c:[RK.c,'#ffffff',RK.ray[0],'#ff6a8a','#6ac8f0'][i%5],d:rnd()*.4});
  const t0=performance.now();
  sfx('harvest');setTimeout(()=>sfx(h.rank==='S'?'fanfare':h.rank==='C'?'tap':'stamp'),G.reduce?0:560);
  const loop=now=>{if(!document.body.contains(c))return;const t=(now-t0)/1000;
    g.clearRect(0,0,160,112);
    // 光の すじ
    const rot=G.reduce?0:t*.5;g.fillStyle=RK.ray[0];g.fillRect(0,0,160,112);
    g.fillStyle=RK.ray[1];for(let i=0;i<12;i+=2){const a0=rot+i/12*Math.PI*2,a1=rot+(i+1)/12*Math.PI*2;g.beginPath();g.moveTo(80,56);g.lineTo(80+Math.cos(a0)*140,56+Math.sin(a0)*140);g.lineTo(80+Math.cos(a1)*140,56+Math.sin(a1)*140);g.fill();}
    if(h.rank==='S'&&!G.reduce){const hue=(t*120)%360;g.fillStyle='hsla('+hue+',90%,70%,.25)';g.fillRect(0,0,160,112);}
    // 収穫物（できばえで 絵が かわる。S は 金の 光、A は 白い 光）
    const big=PR_BIG[h.crop],m=big?1:Math.min(3,h.n),sc=big?1.8:1.18,ps=produceSprite(h.crop,h.rank,48),sz=48*sc;
    for(let i=m-1;i>=0;i--){const d=G.reduce?1:clamp((t-.12*i)/.4,0,1);const bounce=d<1?Math.sin(d*Math.PI)*-14:0;
      const cx=102+(i-(m-1)/2)*37,cy=lerp(150,(big?54:58)-((i%2)*8),d)+bounce;
      if(h.rank==='S'||h.rank==='A'){const pul=G.reduce?1:.8+.2*Math.sin(t*5+i);const gr=g.createRadialGradient(cx,cy,2,cx,cy,sz*.62);
        gr.addColorStop(0,h.rank==='S'?'rgba(255,226,90,'+(.85*pul)+')':'rgba(255,255,255,'+(.6*pul)+')');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(cx-sz,cy-sz,sz*2,sz*2);}
      g.drawImage(ps,0,0,48,48,Math.round(cx-sz/2),Math.round(cy-sz/2),Math.round(sz),Math.round(sz));
      if(h.rank==='S'&&!G.reduce&&d>=1)for(let k=0;k<4;k++){const an=t*2+k*1.57+i,r=sz*.52,sx=cx+Math.cos(an)*r,sy=cy+Math.sin(an)*r*.8,tw=(Math.sin(t*9+k)+1)/2;
        g.fillStyle='rgba(255,255,255,'+tw+')';g.fillRect(Math.round(sx),Math.round(sy)-2,1,5);g.fillRect(Math.round(sx)-2,Math.round(sy),5,1);}}
    if(gic){const d=G.reduce?1:clamp((t-.5)/.3,0,1);g.globalAlpha=d;g.drawImage(gic,0,0,20,20,126,72,30,30);g.globalAlpha=1;}
    // ウォンバット（正面・よろこび）
    const hop=G.reduce?0:Math.abs(Math.sin(t*7))*-4;g.drawImage(wb,6,Math.round(76+hop),40,32);
    // 紙ふぶき
    if(!G.reduce)for(const p of conf){if(t<p.d)continue;const tt=t-p.d;const x=p.x+p.vx*tt*30,y=p.y+p.vy*tt*30+tt*tt*60;if(y>112)continue;g.fillStyle=p.c;g.fillRect(Math.round(x),Math.round(y),2,(tt*8|0)%2?1:2);}
    requestAnimationFrame(loop);};
  requestAnimationFrame(loop);
  const close=()=>{if(performance.now()-t0<(G.reduce?200:700))return;el.remove();cutOpen=false;refresh();if(!harvestQ.length&&saidLater){const t=saidLater;saidLater=null;say(t);}setTimeout(nextHarvest,100);};
  el.addEventListener('click',close);
}
function marketMenu(){
  const rows=Object.keys(CROPS).map(k=>{const [n,d]=YIELD[k];const pr=PRICE[k],ex=expOf(k)*FOOD_EXP;
    return {k,n,d,pr,ex,pd:Math.round(pr*n/d),ed:Math.round(ex*n/d)};});
  const maxP=Math.max(...rows.map(r=>r.pd)),maxE=Math.max(...rows.map(r=>r.ed));
  let h='<h2>💰 相場と 経験値の めやす</h2><p style="font-size:12px;color:#7a6040;margin-top:0">B ランク・とれたての 値。売値は S ×1.5・A ×1.2・C ×0.6。たくさん 売ると 需要が へって 安く なり、1日に 1/4ずつ もどる。経験値は 食べた 量（エネルギー）で きまり、同じ 物が 続くと「食べたい 度」が へって 下がる。</p>';
  h+='<div class="mk">'+rows.map(r=>'<div class="mkr"><canvas width="20" height="20" data-ic="'+r.k+'" data-rk="B"></canvas><div class="mkt"><b>'+CROPS[r.k].name+'</b> <small>1'+unitOf(r.k)+'（約'+GRAM[r.k]+'g）</small><br>'+
    '<span class="pw">売ると '+r.pr+'ウォン</span>・<span class="ex">食べると '+r.ex+'けいけん</span><br><small>1区画（約1㎡）に '+PLANTS[r.k]+'株 → 約'+r.n+unitOf(r.k)+'／'+r.d+'日</small>'+
    '<small>'+(SHELF[r.k]<=2?'傷みやすい（'+SHELF[r.k]+'日）':'保存が きく（'+SHELF[r.k]+'日）')+'・'+GROUP[r.k]+'・村で 1日 約'+CAP[r.k]+unitOf(r.k)+' 売れる</small>'+gauge(dem(r.k),'gd','いまの 需要')+gauge(app(r.k),'ga','食べたい 度')+
    '<div class="mbar"><i class="bp" style="width:'+(r.pd/maxP*100).toFixed(0)+'%"></i><span>1日あたり '+r.pd+'ウォン</span></div>'+
    '<div class="mbar"><i class="be" style="width:'+(r.ed/maxE*100).toFixed(0)+'%"></i><span>1日あたり '+r.ed+'けいけん</span></div></div></div>').join('')+'</div>';
  h+='<p style="font-size:12px;color:#7a6040">※ 数字は めやす。経験値は「1kcal＝1」。100gあたりの kcal は 食品成分表（八訂）の 値を もとに したが、まだ 資料で 確かめていない。売値は お店の 値段の 感覚から 置いた 仮の 値（1ウォン≒1円）。1区画の 収穫は 試作の 育ち方で 計算した めやす。</p><div class="row"><button data-n>とじる</button></div>';
  const m=modal(h);bindIcons(m.bg);m.q('[data-n]').onclick=m.close;
}
function levelUp(ups){const el=document.createElement('div');el.className='lvup';el.innerHTML='<b>LEVEL UP!</b>'+ups.map(u=>'<span style="display:block">'+u.m.name+' Lv'+u.L+'</span><span class="lvst">'+upLines(u.m).replace(/\n/g,'　')+'</span>').join('')+'<span style="display:block;font-size:12px;opacity:.8">食べた ぶんが、村に いる みんなの 力に なった</span>';document.body.appendChild(el);sfx('fanfare');setTimeout(()=>el.remove(),2200);}
function zukanMenu(){
  let h='<h2>📗 作物図鑑</h2>';
  for(const k in CROPS){const got=G.zukan[k];h+='<div class="seed zk" data-cc="'+k+'"><canvas width="20" height="20" data-ic="'+(got?k:'')+'"'+(got?' data-rk="A"':'')+'></canvas><span>'+(got?CROPS[k].name:'？？？')+'<span class="d">'+(got?CROPS[k].fam+'。'+FACTS[k]:'収穫すると のる。')+'</span></span></div>';}
  h+='<p style="font-size:12px;color:#7a6040">※ 原産地などは めやすです。</p><div class="row"><button data-n>とじる</button></div>';
  const m=modal(h);m.bg.querySelectorAll('[data-cc]').forEach(x=>x.onclick=()=>{m.close();cropCard(x.dataset.cc);});m.bg.querySelectorAll('[data-ic]').forEach(c=>{if(c.dataset.ic)prodIcon(c,c.dataset.ic,c.dataset.rk);else{const x=c.getContext('2d');x.fillStyle='#b8a078';x.fillRect(6,6,8,8);}});m.q('[data-n]').onclick=m.close;
}

