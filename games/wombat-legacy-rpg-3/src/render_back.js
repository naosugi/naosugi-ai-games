function renderBack(o){
  const G=mkGrid(FW,FH),{g,pt,S,SE,E}=G;
  const cx=20, bry=10.6, brx=14, bcy=27.5-bry;
  // 体：背中は上が明るく、下（おしり）が暗い
  const bsh=(x,y)=>{const r=(y+.5-(bcy-bry))/(2*bry);return r<.2?(frost(x,y,r)?'f':'l'):r>.78?'d':(frost(x,y,r)?'f':'b');};
  E(cx,bcy,brx,bry,2,bsh);
  // 頭：体の上にのっかる。顔は見えない
  const hcy=bcy-5.4,hrx=9.8,hry=7.6;
  E(cx,hcy,hrx,hry,3,(x,y,dy)=>dy<-.45?(frost(x,y,0)?'f':'l'):dy>.55?'d':'b');
  // 耳：後ろから見ると、ふちが濃い
  for(const sd of [-1,1]){ const ex=cx+sd*7,ey=hcy-6.6; E(ex,ey,2.2,2.6,4,(x,y,dy)=>dy<-.3?'d':'b'); }
  fuzz(G,[2,3],bcy+4);
  // 首まわりの毛の境目
  for(let x=cx-7;x<=cx+7;x++){ const y=Math.round(hcy+hry-1.2+Math.abs(x-cx)*.12); S(x,y,'d',3); }
  // 背中の毛の流れ（すこし白っぽい）
  for(const [dx,dy] of [[-4,-2],[3,-1],[-1,2],[5,3],[-6,3]]) S(cx+dx,bcy+dy,'f',2);
  G.g=g;
  const fin=outline(G);
  const P=(x,y,c)=>{x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<FW&&y<FH)fin[y*FW+x]=c;};
  // 小さなしっぽ
  P(cx-1,bcy+bry-2,'d');P(cx,bcy+bry-2,'d');P(cx-1,bcy+bry-1,'m');P(cx,bcy+bry-1,'m');
  // 後ろあしの裏
  for(const sd of [-1,1]){ const px=cx+sd*7;
    for(let y=26;y<=28;y++)for(let x=Math.floor(px-2);x<=Math.floor(px+1);x++)P(x,y,y===28?'o':'d');
    P(px-1,27,'p');P(px,27,'p'); }
  return {W:FW,H:FH,ax:FAX,img:fin};
}
