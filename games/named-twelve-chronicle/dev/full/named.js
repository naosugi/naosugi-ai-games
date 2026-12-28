// ---- 名指しの仕事（ステゴの4年目。持ち主 2026-12-28「名指しの仕事が良い。フリーランスらしいし」）----
// 1・2年目にステゴが自分で助けた人が、月の始めに1人ずつ、名前で仕事をたのみに来る。引き受けるほど名前が売れて、報酬が上がる
// ねらい：1年目に借金を返せなかった人が、父の剣（金1100）を買いもどしたあと、黒い砂の武器まで届くように。値引きやカンパにはしない
// （買いもどす場面の「おれは、かせいで、払った」と、父の「二回も、払うやつがあるか」が、うそになるため）。ただの金にもしない：体力を15使う
// 借金を返せたステゴにも、同じように来る。ほかの人が助けた人は来ない（ステゴの名前を、知らないから）
const NJ=[['雨もりの家の代金をまけた','雨もり'],['新人の車輪を直した','車輪'],['妹に手紙と金を送った','村の人',9],['ギルドの手数料のまちがいを直した','帳面'],['夜の倉庫で、モサの名前をたずねた','夜番'],['雪の日の旅の人に、宿代を出した','旅の人'],['テラノに、報酬を多くわたした','二人組'],['歌うたいに、危ないと知らせた','灯り'],['鐘を鳴らす男の事を、だまっておいた','鐘の縄'],['肖像画を燃やす火を止めた','水おけ'],['店の落書きを、全部消した','壁'],['一騎打ちで、言葉を取り消さなかった','見張り']],NJHP=15,njPay=s=>100+15*s.nj.d.length;
function njNext(s){const r=recs(),H=[...deeds('S1',r.S1),...deeds('S2',r.S2)];s.nj=s.nj||{d:[],w:[]};const W=k=>s.nj.w.lastIndexOf(k);return NJ.filter(q=>H.includes(q[0])&&!s.nj.d.includes(q[1])&&!(s.m>q[2])).sort((a,b)=>W(a[1])-W(b[1]))[0]} // ことわった人は、いちばん後ろに並び直す。村の人は9月まで（10月に、ステゴが村へ帰って会うため）
async function named(){const s=st;if(s.id!=='Y4'||s.hero!=='S'||s.m<5||s.m>14||s.m===11||s.fl['a'+s.m]||s.fl['j'+s.m]||s.hp<NJHP)return;const q=njNext(s);if(!q)return;
 const B=k=>SCN.E4['ステゴ'].act['0'+k][0],b=B(q[1]),p=njPay(s);
 if(!s.fl.nj){await block({...B('名指し初')});await scene({bg:'guild',bgm:'town',l:[['!','【名指しの仕事】1・2年目に助けた人が、名前でたのみに来る'],['!','引き受けるほど、名前が売れて、報酬が上がる'],['!','引き受けても、今月する事は、いつもどおり選べる']]})}
 await block({...b});const r=await scene({bg:b.bg,bgm:'town',l:[['',`報酬は、金${p}。いつもの仕事とは、べつに出る。`]],ch:()=>({q:'名指しの仕事を、引き受ける？',o:[[`引き受ける（金＋${p}　体力−${NJHP}）`,1],['今月は、ことわる',0]]})});
 s.fl.nj=1;s.fl['j'+s.m]=1;if(r===1){snap();s.gold+=p;s.hp-=NJHP;s.nj.d.push(q[1]);s.log.push([s.m,'名指し']);await block({...B(q[1]+'後')});save();await res(`名指しの仕事　${s.nj.d.length}回目`)}else{s.nj.w.push(q[1]);if(s.nj.w.length>1)await scene({bg:'guild',bgm:'town',l:[['','札を、マイアさんに返した。'],['mai','取っておきますね。……お名前は、直しておきました']]});else await block({...B('名指しことわる')});save()}snap()} // 記録は、場面が全部おわってから
// 初めての札だけ、絵で見せる。字がちがう所に、赤い丸が付く
Y.api.SFX['名指しの札']=async sc=>{const d=document.createElement('div');d.className='njc'+(SOFT?' so':'');d.innerHTML='<div><i></i><small>剣の人</small><p>ス<b>デ<svg viewBox="0 0 40 40"><path d="M22 4C8 3 3 14 5 24s14 14 24 9 9-22 0-27S12 5 8 12"/></svg></b>ゴさんに、<br>おねがいします</p></div>';sc.appendChild(d);snd('ok');setTimeout(()=>d.isConnected&&snd('par'),1100);await Promise.race([Y.api.tap(d),new Promise(r=>setTimeout(r,3400))]);d.remove()};
