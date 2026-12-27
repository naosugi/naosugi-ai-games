# 同じ月の、よく似ているのに少しだけちがうせりふを、年どうしで並べる：python3 same.py
import json,difflib,os
S=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/scenes.json'))
def L(y,w='*'):
    o=[]
    for m,B in S[y][w].items():
        if m in('t','act'):continue
        for b in B:
            for l in b['l']:
                if isinstance(l,list) and l[0] and l[0][0] not in '*!~' and l[0]!='fx' and len(l[1])>7:o.append((m,l[0],l[1]))
    return o
P=[('T1','*','M1','*'),('S2','*','T2','*'),('S2','*','M2','*'),('T2','*','M2','*'),('I3','テラノ','I3','パラサ'),('I3','テラノ','I3','プテラ'),('I3','プテラ','I3','パラサ')]
n=0
for a,wa,b,wb in P:
    B=L(b,wb)
    for m,s,t in L(a,wa):
        for m2,s2,t2 in B:
            if m==m2 and t!=t2 and difflib.SequenceMatcher(None,t,t2).ratio()>.72 or (m==m2 and t==t2 and s!=s2):print(a+wa,b+wb,m,'|',s,t,'|',s2,t2);n+=1
print('ちがう所',n)
