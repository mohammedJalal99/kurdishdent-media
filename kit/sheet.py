import sys
from PIL import Image
d,ts,o=sys.argv[1],sys.argv[2].split(','),sys.argv[3]
ims=[Image.open(f'{d}/f_{float(t)}.jpg').resize((360,640)) for t in ts]
n=len(ims); cols=min(4,n); rows=(n+cols-1)//cols
c=Image.new('RGB',(370*cols,650*rows),'#111')
for i,im in enumerate(ims): c.paste(im,((i%cols)*370+5,(i//cols)*650+5))
c.save(o,quality=88)
