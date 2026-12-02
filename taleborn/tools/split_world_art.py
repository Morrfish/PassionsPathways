"""Split WORLD_ART_PROMPTS.md into world_art_parts/ (the intro, then one file per '## N.' section) for the Drive upload.
Usage: python3 tools/split_world_art.py WORLD_ART_PROMPTS.md world_art_parts"""
import re,sys,os
src,out=sys.argv[1],sys.argv[2]
L=open(src).read().split('\n')
idx=[i for i,l in enumerate(L) if re.match(r'^## \d+\. ',l)]
def w(name,lines): open(os.path.join(out,name),'w').write('\n'.join(lines)+'\n')
parts=[('WORLD_ART_00_Start_here.md',L[:idx[0]])]
for k,i in enumerate(idx):
    j=idx[k+1] if k+1<len(idx) else len(L)
    t=L[i][3:]
    sl=re.sub(r'[^A-Za-z0-9]+','_',t)[:45]
    parts.append((f'WORLD_ART_{k+5:02d}_{sl}.md',L[i:j]))
for n,l in parts: w(n,l); print(n)
