"""消せる「、」だけを消す道具（ウォンバット☆レガシーアドベンチャー用）。
使い方: python3 ten.py dry <ep>   … 変わる文を一覧にする
        python3 ten.py apply <ep> … story.js / anims.js に反映する
ep: 1〜4
ローカルAIと母星AIの台詞（AICOM・問いを含む）は対象にしない（持ち主の決定 2027-01-01）
"""
import json, os, re, subprocess, sys
from janome.tokenizer import Tokenizer

T = Tokenizer()
HIRA = re.compile(r'[ぁ-ゖー]')
KANJI = re.compile(r'[一-龯々]')
KEEP_AFTER = {'でも', 'だから', 'では', 'はい', 'いいえ', 'じゃあ', 'それでも', 'ただ', 'ですが', 'そして', 'つまり', 'なので'}


def run_len(s, i, step):
    n = 0
    while 0 <= i < len(s) and HIRA.match(s[i]):
        n += 1; i += step
    return n


def fix_sentence(sent):
    if '、' not in sent:
        return sent
    toks = list(T.tokenize(sent))
    L = len(sent.replace('、', ''))
    out = []
    pos = 0
    commas = []  # (index in out, info)
    for k, t in enumerate(toks):
        if t.surface == '、':
            prev = toks[k - 1] if k else None
            nxt = toks[k + 1] if k + 1 < len(toks) else None
            commas.append((len(out), prev, nxt, pos))
        out.append(t.surface)
        pos += len(t.surface)
    text = ''.join(out)
    remove = set()
    for idx, prev, nxt, p in commas:
        if prev is None or nxt is None:
            continue
        pp = prev.part_of_speech.split(',')
        # 前の文をつなぐ言葉・よびかけ・返事のあとは残す
        head = ''.join(x.surface for x in toks[:toks.index(prev) + 1]) if False else None
        before = ''.join(out[:idx])
        seg = re.split(r'[、]', before)[-1]
        if seg in KEEP_AFTER or pp[0] in ('接続詞', '感動詞'):
            continue
        # 物をならべる所（名詞、名詞）は残す
        if pp[0] == '名詞' and nxt.part_of_speech.startswith('名詞'):
            continue
        # 漢字どうしがくっつく所は残す
        l, r = (before[-1:] or ''), (nxt.surface[:1] or '')
        if KANJI.match(l) and KANJI.match(r):
            continue
        # ひらがなが長く続く所は残す
        full = text
        ci = len(before)
        if run_len(full, ci - 1, -1) + run_len(full, ci + 1, 1) >= 6:
            continue
        if prev.surface in ('か',) or (pp[0] == '助詞' and pp[1] == '接続助詞' and prev.surface in ('が', 'けど', 'けれど', 'のに', 'ても', 'でも')):
            continue
        cond = False
        if pp[0] == '助詞' and pp[1] in ('格助詞', '係助詞', '副助詞', '連体化', '副助詞／並立助詞／終助詞'):
            cond = True
        if pp[0] == '副詞' and prev.surface in ('たぶん', 'もう', 'まだ', 'また', 'もっと', 'ずっと', 'すこし', '少し'):
            cond = True
        if pp[0] == '助詞' and pp[1] == '接続助詞' and L <= 20:
            cond = True
        if cond:
            remove.add(idx)
    # 長い文は、大きな切れ目を1つ残す
    if L > 30:
        kept = [c for c in commas if c[0] not in remove]
        if not kept:
            cand = sorted(commas, key=lambda c: abs(c[3] - L / 2))
            if cand:
                remove.discard(cand[0][0])
    return ''.join(s for i, s in enumerate(out) if i not in remove)


def fix(text):
    # [[強調]] の印を外して文を直し、印を元の位置に戻す
    marks = []  # (stripped index, mark)
    plain = ''
    k = 0
    while k < len(text):
        if text.startswith('[[', k) or text.startswith(']]', k):
            marks.append((len(plain), text[k:k+2])); k += 2; continue
        plain += text[k]; k += 1
    parts = re.split(r'([。？！?!]+|「|」|『|』)', plain)
    fixed = ''.join(fix_sentence(p) if p and not re.fullmatch(r'([。？！?!]+|「|」|『|』)', p) else p for p in parts)
    # plain → fixed の対応（消えるのは「、」だけ）
    keep = []
    a = b = 0
    while a < len(plain):
        if b < len(fixed) and plain[a] == fixed[b]:
            keep.append(b); a += 1; b += 1
        else:
            keep.append(None); a += 1
    out = list(fixed)
    ins = {}
    for pos, mk in marks:
        # 印の位置：plain の pos 番目の文字の前
        q = next((keep[x] for x in range(pos, len(keep)) if keep[x] is not None), len(fixed))
        ins.setdefault(q, []).append(mk)
    res = ''
    for q in range(len(fixed) + 1):
        for mk in ins.get(q, []):
            res += mk
        if q < len(fixed):
            res += fixed[q]
    return res


def collect(ep):
    js = subprocess.run(['node', '-e', f'''
import("./src/story.js").then(m => {{
  const ep = {json.dumps(ep)}; const S = new Set();
  const walk = v => {{ if (typeof v === 'string') S.add(v); else if (Array.isArray(v)) {{ if (v[0] === 'ai' || v[0] === 'mother') return; v.forEach(walk); }} else if (v && typeof v === 'object') {{ if (v.who === 'ai' || v.who === 'mother') {{ walk(v.bad); return; }} Object.values(v).forEach(walk); }} }};  // ローカルAIの台詞は「、」をそのまま残す
  const E = m.EPISODES[ep];
  walk(E.map(st => {{ const o = {{...st}}; delete o.k; delete o.map; delete o.rounds; delete o.room; delete o.anim; delete o.mode; return o; }}));
  for (const st of E) {{
    for (const r of st.rounds || []) {{
      const R = m.ROUNDS[r];
      // 母星AI自身の見解・結論の証言は、母星AIの台詞として扱う（「、」を残す）
      if (/見解|^母星AI/.test(R.title || '')) {{ const o = {{...R}}; delete o.lines; if (o.add) {{ o.add = {{...o.add}}; delete o.add.lines; delete o.add.line; }} walk(o); }}
      else walk(R);
    }}
    const M = st.map && m.MAPS[st.map];
    if (M) {{ for (const id of Object.values(M.items)) walk(m.ITEMS[id]); if (M.room) walk(m.HOTS[M.room]); }}
  }}
  for (const [id, e] of Object.entries(m.EVID)) if (e.ep === ep) {{ walk(e.desc); walk(m.AICOM[id]); }}
  walk(m.FILES[ep]);
  console.log(JSON.stringify([...S]));
}});'''], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__)))
    return json.loads(js.stdout)


if __name__ == '__main__':
    mode, ep = sys.argv[1], int(sys.argv[2])
    strs = [s for s in collect(ep) if '、' in s]
    import os
    manual = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ten_manual.json'), encoding='utf-8')) if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ten_manual.json')) else {}
    changes = {s: manual.get(s, fix(s)) for s in strs}
    changes = {a: b for a, b in changes.items() if a != b}
    before = sum(s.count('、') for s in strs)
    after = sum(changes.get(s, s).count('、') for s in strs)
    print(f'strings {len(strs)} changed {len(changes)} 「、」 {before} -> {after}')
    if mode == 'dry':
        for a, b in changes.items():
            print('-', a); print('+', b)
    elif mode == 'apply':
        json.dump(changes, open(f'/tmp/ten_ep{ep}.json', 'w'), ensure_ascii=False, indent=1)
