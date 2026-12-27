// 文の点検：長さ、場面の1行目で「いつ・どこ・何をしに」が分かるか、話す人の抜け。node lint.js
Object.assign(global,require('./rule.js'));const {SC,NAME}=require('./story.js');let n=0,bad=0;const no=(...a)=>{bad++;console.log(...a)};
const S1={note:['日付','札','空の箱'],tie:{ank:3,ter:1,tri:1,mos:1,mai:1},fl:{letter:1,warn:1,pawn:1,raid:0,k_tri:1},ev:['song'],m:5,pot:4,gold:30,aid:[['ter',1],['rain',2]]},S2={note:[],tie:{ank:0,ter:0,tri:0,mos:0,mai:0},fl:{},ev:[],m:9,pot:3,gold:40};
for(const k in SC)for(const f of[S1,S2]){const S=SC[k],L=typeof S.l==='function'?S.l(f):S.l,c=S.ch&&S.ch(f);if(!['','mai','ter','*'].includes(L[0][0]))no(k,'場面の始まりに、地の文がない：',L[0][1]);for(const l of[...L,...(S.after?S.after(f):[]),...(c?c.o.flatMap(o=>o[2]):[])]){n++;if(l[1].length>54)no(k,l[1].length+'字',l[1]);if(!['','*','!','~','fx'].includes(l[0])&&l[0][0]!=='@'&&!NAME[l[0]])no(k,'話す人',l[0])}if(c&&c.q.length>70)no(k,'問い',c.q.length)}
console.log(n+'行を点検、気になる所 '+bad);
