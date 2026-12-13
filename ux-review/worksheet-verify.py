"""Compare Save PDF with Chromium pagination of the isolated print frame."""
import fitz, math, sys
from pathlib import Path
from PIL import Image, ImageChops, ImageStat
root=Path(sys.argv[1])
for count in [1,6,12,24,37,125]:
 for variant in ['Color','Ink']:
  name=f'Hunt-{count}-{variant}'
  a,b=[fitz.open(root/(name+suffix+'.pdf')) for suffix in ('','-browser')]
  assert len(a)==len(b)==math.ceil(count/24),(name,len(a),len(b))
  def render(page):
   assert page.rect==fitz.Rect(0,0,612,792)
   pix=page.get_pixmap()
   return Image.frombytes('RGB',(612,792),pix.samples)
  delta=0
  for i,(p,q) in enumerate(zip(a,b)):
   assert len(p.get_images())==1 and p.get_images()[0][1:4]==(0,1836,2376)
   img,printed=render(p),render(q)
   delta=max(delta,max(ImageStat.Stat(ImageChops.difference(img,printed)).mean))
   for side in [(0,0,612,26),(0,766,612,792),(0,0,26,792),(586,0,612,792)]:
    assert img.crop(side).convert('L').getextrema()[0]>246
   n=min(math.ceil(count/len(a)),count-i*math.ceil(count/len(a)))
   cols=1 if n==1 else 2 if n<=6 else 3 if n<=15 else 4
   w,h=548/cols,620/math.ceil(n/cols)
   for k in range(n):
    offset=(cols-min(cols,n-k//cols*cols))/2
    x,y=32+(k%cols+offset)*w,120+k//cols*h
    pic=img.crop((x+8,y+7,x+w-33,y+h-46)).convert('L')
    assert sum(pic.histogram()[:229])>45,(name,i,k)
  print(name,len(a),round(delta,3),flush=True)
  assert delta<3
