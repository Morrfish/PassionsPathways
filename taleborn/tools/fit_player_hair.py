"""Make every player hair style sit on the head (owner 2026-12-03: "the hair builds do not all fit on the head properly").

The hair layers were drawn separately from the bald body base, so on some styles (spiky, ponytail,
twin buns, and the backs of long/braids on the walk sheet) the top of the bald head showed through
above or between the hair. For each hair layer, in the big pose and in every walk frame, this fills
any bit of scalp that peeks out above the hair with the hair's own mid tone, and edges it with the
hair's dark outline, so the hair covers the crown. The files stay grey, so hair colors still tint.

Run once; a marker in each PNG makes running it again do nothing:

    python3 tools/fit_player_hair.py
"""
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage
P=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'player', 'PLY-')
MARK='taleborn-hairfit'
from PIL import PngImagePlugin
def fix(hair_img, body, eyes, cells):
    """cells: list of (x0,y0,w,h,eyerow) ; returns new hair array and mask of filled"""
    H=hair_img.copy(); filled=np.zeros(H.shape[:2],bool)
    for (x0,y0,w,h,er) in cells:
        hb=H[y0:y0+h,x0:x0+w]; bb=body[y0:y0+h,x0:x0+w]
        ha=hb[...,3]>=128; ba=bb[...,3]>=40
        edge=ba & ~ndimage.binary_erosion(ba,iterations=max(2,w//64))
        hp=hb[:er][hb[:er,:,3]>=250][:,:3].astype(float)
        if not len(hp): continue
        lum=hp.mean(1); o=np.argsort(lum)
        mid=hp[o[int(len(o)*0.40)]]; dark=hp[o[int(len(o)*0.04)]]
        for x in range(w):
            col=np.nonzero(ha[:er,x])[0]
            if not len(col): continue
            top=col[0]; bottom=col.max()
            # sample interior hair a few px below top
            src=mid
            for y in range(0,bottom):
                if ba[y,x] and not ha[y,x] and y<er:
                    # only if hair exists below this pixel in this column (scalp peeking above hair)
                    if not ha[y:er,x].any(): continue
                    c = dark if edge[y,x] else src
                    c=np.round(c).astype(np.uint8)
                    hb[y,x,:3]=c[:3]; hb[y,x,3]=max(bb[y,x,3],hb[y,x,3]) if edge[y,x] else 255
                    filled[y0+y,x0+x]=True
    return H,filled
def run(hid, write=False):
    out={}
    for sfx in ['-W_pose.png','-W.png']:
        src=Image.open(P+'HAIR-'+hid+sfx)
        if src.info.get(MARK):
            continue
        hair=np.array(src.convert('RGBA'))
        body=np.array(Image.open(P+'BODY-01'+sfx).convert('RGBA'))
        eyes=np.array(Image.open(P+'EYES-01'+sfx).convert('RGBA'))
        if sfx=='-W_pose.png':
            ys=np.nonzero(eyes[...,3].any(1))[0]; cells=[(0,0,512,768,ys.min()+6)]
        else:
            cells=[]
            for c in range(3):
                d=eyes[0:192,c*128:(c+1)*128,3]; er=np.nonzero(d.any(1))[0].min()+3
                for r in range(3):
                    e=eyes[r*192:(r+1)*192,c*128:(c+1)*128,3]
                    rr=np.nonzero(e.any(1))[0]
                    cells.append((c*128,r*192,128,192,(rr.min()+3) if len(rr) else er))
        H,f=fix(hair,body,eyes,cells)
        out[sfx]=(H,f)
        if write:
            info=PngImagePlugin.PngInfo(); info.add_text(MARK,'1')
            Image.fromarray(H).save(P+'HAIR-'+hid+sfx, pnginfo=info, optimize=True)
    return out
if __name__=='__main__':
    for h in sys.argv[1:] or ['01','02','03','04','05','06','07','08']:
        o=run(h,True)
        print(h,{k:int(v[1].sum()) for k,v in o.items()})
