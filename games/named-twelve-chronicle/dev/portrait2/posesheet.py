# 戦闘の動きの要になる12コマを、1枚の一覧にする（外の画像生成AIに描き直しをたのむ時のポーズ見本。持ち主 2026-12-27）：python3 posesheet.py toma 出力先.png
# 4列3段・白い背景・文字なし。斬る時の光の帯は外す（ゲームの中で、あとから重ねる）。並び：構え・走る3つ／ふりかぶる・横にふる・ふり下ろす・高くかかげる／守る・受ける・ふらつく・倒れる
import sys
from hibody import *
id,out=sys.argv[1:3];P=poses(id);K=[('idle',0),('run',0),('run',2),('run',3),('atk',1),('atk',2),('atk',3),('ult',1),('grd',0),('hit',0),('stun',0),('down',0)]
CW,CH,Z=(780,690,2) if id=='teB' else (660,580,2);W=Image.new('RGBA',(CW*4,CH*3),(255,255,255,255))
for n,(k,i) in enumerate(K):
    q=dict(P[k][i]);q.pop('trail',None);a=fig(id,q).a;ys,xs=np.where(a[...,3]>0);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;s=Image.fromarray(a[y0:y1,x0:x1]).resize(((x1-x0)*Z,(y1-y0)*Z),Image.NEAREST)
    x=n%4*CW+(CW-s.width)//2;y=n//4*CH+CH-40-s.height;W.alpha_composite(s,(x,y));print(k,i,s.size,'わくの外' if s.width>CW-20 or s.height>CH-60 else '')
W.convert('RGB').save(out);print(W.size)
