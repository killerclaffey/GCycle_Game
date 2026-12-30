# tile pictures: sheet.py out cols w h name...
import sys;from PIL import Image
o,c,w,h=sys.argv[1],*map(int,sys.argv[2:5]);n=sys.argv[5:];W=Image.new('RGB',(c*w,-(-len(n)//c)*h))
for i,k in enumerate(n):W.paste(Image.open(f'shots/{k}.png').convert('RGB').resize((w,h)),((i%c)*w,(i//c)*h))
W.save(f'shots/{o}.png')
