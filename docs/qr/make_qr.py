import segno, io
from PIL import Image, ImageDraw, ImageFont, ImageFilter
URL='https://kagaz-qalam-dawaat.netlify.app'
OUT='/home/user/Zerojobupdate/docs/qr/'
LOGO='/home/user/Zerojobupdate/kathakaar/img/logo-emblem.jpg'
NAVY=(15,26,58); GOLD=(212,169,74); PARCH=(244,234,211)
q=segno.make(URL,error='h',micro=False)
q.save(OUT+'qr-plain.png',scale=24,border=4)            # black on white, safest for printing
q.save(OUT+'qr-plain.svg',scale=10,border=4)
def qr_img(scale=24,dark=NAVY,light=PARCH):
    b=io.BytesIO(); q.save(b,kind='png',scale=scale,border=4,dark='#%02x%02x%02x'%dark,light='#%02x%02x%02x'%light); b.seek(0); return Image.open(b).convert('RGB')
def with_logo(im):
    w=im.width; s=int(w*0.22)
    lg=Image.open(LOGO).convert('RGB'); m=min(lg.size); lg=lg.crop(((lg.width-m)//2,(lg.height-m)//2,(lg.width+m)//2,(lg.height+m)//2)).resize((s,s),Image.LANCZOS)
    mask=Image.new('L',(s,s),0); ImageDraw.Draw(mask).ellipse((0,0,s-1,s-1),fill=255)
    pad=int(s*0.12); ring=Image.new('RGB',(s+2*pad,s+2*pad),PARCH); rm=Image.new('L',ring.size,0); ImageDraw.Draw(rm).ellipse((0,0,ring.width-1,ring.height-1),fill=255)
    ImageDraw.Draw(ring).ellipse((pad//3,pad//3,ring.width-1-pad//3,ring.height-1-pad//3),outline=GOLD,width=max(4,pad//4))
    c=(w-ring.width)//2; im.paste(ring,(c,c),rm); im.paste(lg,(c+pad,c+pad),mask); return im
brand=with_logo(qr_img()); brand.save(OUT+'qr-brand.png')
# poster 1080x1350, en + hi
F='/home/user/Zerojobupdate/kathakaar/fonts/'
import glob
def font(pat,size):
    fs=sorted(glob.glob(F+pat)); return ImageFont.truetype(fs[0],size) if fs else ImageFont.load_default()
