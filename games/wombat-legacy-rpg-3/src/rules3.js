// ---- この ゲームでの ルールの 上書き（2の core.js を 使いつつ、ちがう ところだけ ここで 変える）----
const SND_KEY='wombatlegacy3_snd';
const SND={on:true,a:null};try{SND.on=localStorage.getItem(SND_KEY)!=='0';}catch(e){}
