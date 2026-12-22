/* 動物ドット絵（48x48・右向き）。データ込みでこのファイルだけで使える。24x24 版(animals.js)と同じ使い方
 *   drawAnimal(ctx, id, x, y, scale=1, flip=false)    … canvas に描く（flip=true で左向き）
 *   animalCanvas(id, scale=1, flip=false)            … 描いた canvas を返す
 *   animalDataURL(id, scale=1, flip=false)           … PNG の dataURL を返す（<img src> 用）
 *   drawAnimalAnim(ctx, id, x, y, scale, t, mode, flip, opt)  … 動かして描く(t はミリ秒)
 *     mode: 'walk'(はずんで足が動く) 'swim'(体がくねる) 'fly'(はばたく) 'sway'(風でゆれる) 'pulse'(ふくらむ) 'idle'(まばたきだけ)
 *     opt.blink=false で まばたきしない。opt.phase で 動きを ずらす
 *   ANIMAL_SPRITES.sprites[id] = {name, pal:[色...], rows:[48文字×48行], eyes:[[x,y]...]}
 * 表示するときは CSS で image-rendering: pixelated; を付けるとくっきりする */
(function(root){
const ANIMAL_SPRITES=/*DATA*/;
const KEYS='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
function drawAnimal(ctx,id,x,y,scale,flip){
  const s=ANIMAL_SPRITES.sprites[id]; if(!s) return false; scale=scale||1; x=x||0; y=y||0;
  const n=ANIMAL_SPRITES.size;
  for(let r=0;r<n;r++){ const row=s.rows[r];
    for(let q=0;q<n;q++){ const ch=row[q]; if(ch==='.') continue;
      ctx.fillStyle=s.pal[KEYS.indexOf(ch)];
      ctx.fillRect(x+(flip?(n-1-q):q)*scale, y+r*scale, scale, scale); } }
  return true;
}
function animalCanvas(id,scale,flip){
  scale=scale||1; const n=ANIMAL_SPRITES.size;
  const c=(typeof document!=='undefined')?document.createElement('canvas'):null; if(!c) return null;
  c.width=c.height=n*scale; drawAnimal(c.getContext('2d'),id,0,0,scale,flip); return c;
}
const _cache={};
function animalDataURL(id,scale,flip){
  const k=id+'|'+(scale||1)+'|'+(flip?1:0);
  if(!_cache[k]){ const c=animalCanvas(id,scale,flip); _cache[k]=c?c.toDataURL('image/png'):''; }
  return _cache[k];
}
// 動かして 描く: 1倍の 絵を 帯に 切って ずらす(ドットの まま 動く)
const _base={};
function _baseCanvas(id){ if(!_base[id]){ _base[id]=animalCanvas(id,1,false); } return _base[id]; }
function drawAnimalAnim(ctx,id,x,y,scale,t,mode,flip,opt){
  const s=ANIMAL_SPRITES.sprites[id]; if(!s) return false; opt=opt||{}; scale=scale||1;
  const src=_baseCanvas(id); if(!src) return drawAnimal(ctx,id,x,y,scale,flip);
  const n=ANIMAL_SPRITES.size, ph=(opt.phase||0), T=t+ph*1000;
  // 絵ごとに 動かし方の 指定(motion)が あれば そちらを 使う(足の ない 体・枝や 岩ごとの 絵 など)。opt.raw で 無視
  if(s.motion && !opt.raw) mode=s.motion;
  let bob=0;
  ctx.save(); ctx.imageSmoothingEnabled=false;
  if(flip){ ctx.translate(x+n*scale,y); ctx.scale(-1,1); x=0; y=0; }
  const D=(sx,sy,sw,sh,dx,dy,dw,dh)=>ctx.drawImage(src,sx,sy,sw,sh,x+dx*scale,y+dy*scale,(dw==null?sw:dw)*scale,(dh==null?sh:dh)*scale);
  if(mode==='walk'){
    // 体が はずみ、下の 4分の1(足)は 左右に 交互に ずれる
    const k=Math.floor(T/160)%4, leg=[0,1,0,-1][k], cut=Math.round(n*.74); bob=(k%2)?-1:0;
    D(0,cut,n,n-cut,0,cut+bob);   // 足を ずらしたときの すきまを うめる
    D(0,cut,n/2,n-cut,leg,cut+bob); D(n/2,cut,n/2,n-cut,n/2-leg,cut+bob);
    D(0,0,n,cut,0,bob);
  } else if(mode==='swim'||mode==='wave'){
    // 縦の 帯ごとに 上下に くねらせる(しっぽの ほうが 大きく)
    for(let q=0;q<n;q+=2){ const amp=1.5*(1-q/n)+.3, dy=Math.round(Math.sin(T/260-q*.18)*amp); D(q,0,2,n,q,dy); }
  } else if(mode==='fly'){
    // 上半分を 縦に のばしたり ちぢめたり(はばたき)
    const up=Math.floor(T/120)%2, mid=Math.round(n*.5), h=up?mid:Math.round(mid*.7);
    D(0,0,n,mid,0,mid-h,n,h); D(0,mid,n,n-mid,0,mid);
  } else if(mode==='sway'){
    // 横の 帯ごとに、上ほど 大きく 左右に ゆれる
    for(let r=0;r<n;r+=2){ const dx=Math.round(Math.sin(T/700)*2*(1-r/n)); D(0,r,n,2,dx,r); }
  } else if(mode==='pulse'){
    // 足もとを 中心に ふくらむ
    const k=1+Math.sin(T/500)*.05, w=n*k, h=n*(2-k);
    D(0,0,n,n,(n-w)/2,n-h,w,h);
  } else if(mode==='crawl'){
    // 体を 前後に のばしたり ちぢめたり(はうように)
    const k=Math.sin(T/300)*.04, w=n*(1+k); D(0,0,n,n,(n-w)/2,0,w,n);
  } else if(mode==='bob'||mode==='hover'){
    // ふわふわ 上下(hover は 大きく ゆっくり)
    bob=Math.round(Math.sin(T/(mode==='hover'?420:700))*(mode==='hover'?2:1)); D(0,0,n,n,0,bob);
  } else D(0,0,n,n,0,0);
  // まばたき(4〜6秒に 1回、0.15秒)
  if(opt.blink!==false && s.eyes && s.eyes.length && mode!=='sway' && mode!=='pulse' && mode!=='crawl'){
    const cyc=4200+((id.length*977)%1800), tt=(T%cyc);
    if(tt<150){ s.eyes.forEach(([ex,ey])=>{ const r=s.rows[ey-1]||s.rows[ey]; const ch=r[ex]; const col=ch&&ch!=='.'?s.pal[KEYS.indexOf(ch)]:'#2B2220';
      ctx.fillStyle=col; ctx.fillRect(x+ex*scale,y+(ey+bob)*scale,2*scale,2*scale); }); }
  }
  ctx.restore(); return true;
}
const api={ANIMAL_SPRITES,drawAnimal,animalCanvas,animalDataURL,drawAnimalAnim};
if(typeof module!=='undefined'&&module.exports) module.exports=api; else Object.assign(root,api);
})(typeof window!=='undefined'?window:globalThis);
