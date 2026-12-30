# Corbin's Kart Clash - cuts the painted trackside pictures down to the small files the game loads from tex/.
# Run:  python3 -I tools/cut_trackside.py <folder with the downloaded PNGs> tex
# The folder holds banner.png, boards.png, signs.png, crowd.png, sky-day/-sunset/-snow/-space.png, quilt.png, itembox.png.
# The game finds the results through the KC.TS list in js/util.js; a picture that is not there simply is not used.
import sys
from PIL import Image
import numpy as np
D=sys.argv[1].rstrip('/')+'/'; O=sys.argv[2].rstrip('/')+'/'
def save(im,n,q=80,**k): im.save(O+n,'WEBP',quality=q,method=6,**k)
# banner
im=Image.open(D+'banner.png').convert('RGB'); W,H=im.size
save(im.crop((0,int(H*0.065),W,int(H*0.735))).resize((1024,208),Image.LANCZOS),'banner.webp',82)
# boards: 4x2, bbox of non-background in each cell
im=Image.open(D+'boards.png').convert('RGB'); W,H=im.size; a=np.asarray(im).astype(int); bg=a[4,4]
mask=(np.abs(a-bg).sum(2)>60)
at=Image.new('RGB',(1024,320))
for r in range(2):
    for c in range(4):
        x0,x1,y0,y1=c*W//4,(c+1)*W//4,r*H//2,(r+1)*H//2
        m=mask[y0:y1,x0:x1]; ys=np.where(m.sum(1)>m.shape[1]*0.3)[0]; xs=np.where(m.sum(0)>m.shape[0]*0.25)[0]
        box=(x0+xs[0],y0+ys[0],x0+xs[-1]+1,y0+ys[-1]+1); print('board',r,c,box,(box[2]-box[0])/(box[3]-box[1]))
        at.paste(im.crop(box).resize((256,160),Image.LANCZOS),(c*256,r*160))
save(at,'boards.webp',80)
# signs
im=Image.open(D+'signs.png').convert('RGB'); W,H=im.size
save(im.resize((768,384),Image.LANCZOS),'signs.webp',80)
# crowd
im=Image.open(D+'crowd.png').convert('RGBA')
save(im.resize((1024,340),Image.LANCZOS),'crowd.webp',78)
for n in ['day','sunset','snow','space']:
    save(Image.open(D+'sky-'+n+'.png').convert('RGB').resize((1024,512),Image.LANCZOS),'sky2-'+n+'.webp',76)
save(Image.open(D+'quilt.png').convert('RGBA').resize((256,256),Image.LANCZOS),'quilt.webp',82)
save(Image.open(D+'itembox.png').convert('RGB').resize((256,256),Image.LANCZOS),'itembox.webp',84)
