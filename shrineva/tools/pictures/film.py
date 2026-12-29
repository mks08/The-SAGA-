"""The 50-second walkthrough film of the website and for YouTube: python3 tools/pictures/film.py <folder with the renders> [still]
Made from the website's own pictures (they move by sub-pixel warps), the site photographs and the same distances; the sound is taken from the film that is there already.
  still   -> sixteen test frames in /tmp/film_test.jpg
Writes src/assets/video/shrineva-varanasi-walkthrough.mp4 and its poster pictures. A changed film gets a new name: browsers keep it for a year (WALKTHROUGH_FILM in media.config.ts)."""
import cv2, numpy as np, os, sys, subprocess
from PIL import Image, ImageDraw, ImageFont
S=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))+'/'; IM=S+'src/assets/images/'; W,H,FPS,LEN=1280,720,24,50.; RD=sys.argv[1]+'/'; VID=S+'src/assets/video/'; NAME='shrineva-varanasi-walkthrough'; OUT='/tmp/film/'; FT=OUT+'fonts/'; os.makedirs(FT,exist_ok=True)
OLD=[VID+f for f in sorted(os.listdir(VID)) if f.endswith('.mp4')][0]
sys.path.insert(0,S+'tools/brochure'); from free import free
def ttf(src,name,inst=None):
    p=FT+name
    if not os.path.exists(p):
        from fontTools.ttLib import TTFont; from fontTools.varLib import instancer
        f=TTFont(S+'node_modules/'+src); f=instancer.instantiateVariableFont(f,{'wght':inst}) if inst else f; f.flavor=None; f.save(p)
    return p
VAR='@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2'
SER=ttf('@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2','serif.ttf'); M5=ttf(VAR,'m500.ttf',500); M7=ttf(VAR,'m700.ttf',700)
F=lambda p,s: ImageFont.truetype(p,round(s*2))          # lettering is drawn at 2x and reduced once
load=lambda p: np.asarray(Image.open(p).convert('RGB'))[...,::-1].copy()
ease=lambda t: (lambda t: t*t*(3-2*t))(float(np.clip(t,0,1))); out3=lambda t: 1-(1-float(np.clip(t,0,1)))**3
IV=(255,247,232); INK=(27,23,20); BR=(122,86,20); PAPER=(238,232,219)
def move(im,k,z0,z1,c0,c1):
    """slow push over a picture: zoom z (1 = just covers the frame), centre c in picture fractions"""
    h,w=im.shape[:2]; e=.55*k+.45*ease(k); s=max(W/w,H/h)*(z0+(z1-z0)*e); cx,cy=[(a+(b-a)*e) for a,b in zip(c0,c1)]
    cx=float(np.clip(cx*w,W/2/s,w-W/2/s)); cy=float(np.clip(cy*h,H/2/s,h-H/2/s)); return cv2.warpAffine(im,np.float32([[s,0,W/2-cx*s],[0,s,H/2-cy*s]]),(W,H),flags=cv2.INTER_LINEAR if s>.7 else cv2.INTER_AREA,borderMode=cv2.BORDER_REFLECT)
class Lay:
    """a drawn layer: premultiplied colour and alpha, only the part that holds something"""
    def __init__(s,draw):
        L=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); draw(ImageDraw.Draw(L),L); a=np.asarray(L.resize((W,H),Image.LANCZOS)); ys,xs=np.where(a[...,3]>0); s.y,s.x,y1,x1=(ys.min(),xs.min(),ys.max()+1,xs.max()+1) if len(ys) else (0,0,1,1)
        a=a[s.y:y1,s.x:x1].astype(np.float32); s.a=np.repeat(a[...,3:]/255,3,2); s.c=a[...,2::-1]*s.a
    def on(s,fr,k,dy=0.):
        if k<=.002: return fr
        a,c=s.a,s.c; y=s.y+int(np.floor(dy)); f=dy-np.floor(dy)
        if f>.01: M=np.float32([[1,0,0],[0,1,f]]); a=cv2.warpAffine(a,M,(a.shape[1],a.shape[0])); c=cv2.warpAffine(c,M,(c.shape[1],c.shape[0]))
        y0,y1=max(0,y),min(H,y+a.shape[0]); a,c=a[y0-y:y1-y],c[y0-y:y1-y]; R=fr[y0:y1,s.x:s.x+a.shape[1]]; R[:]=np.clip(R*(1-a*k)+c*k,0,255).astype(np.uint8); return fr
def wrap(d,t,f,w):
    o=[]; l=''
    for x in t.split():
        n=(l+' '+x).strip()
        if d.textlength(n,font=f)>w*2 and l: o.append(l); l=x
        else: l=n
    return o+[l]
def text(title,sub,x=72,bottom=84,w=820,big=58,col=IV,top=None):
    def dr(d,L):
        f,g=F(SER,big),F(M5,20); T=wrap(d,title,f,w); U=wrap(d,sub,g,w); lh=big*2*1.04; h=lh*len(T)+26+len(U)*58; y=(top*2 if top is not None else H*2-bottom*2-h)
        for t in T: d.text((x*2,y),t,font=f,fill=col+(255,)); y+=lh
        y+=26
        for t in U: d.text((x*2,y),t,font=g,fill=col+(225,)); y+=58
    return Lay(dr)
def foot(t,col=IV): return Lay(lambda d,L: d.text((W*2-144,H*2-72),t,font=F(M5,13),fill=col+(190,),anchor='rs'))
wm=Image.open(IM+'logo-wordmark.webp').convert('RGBA')
def white(im): a=np.asarray(im).copy(); a[...,:3]=IV; return Image.fromarray(a)
def logo(w,x,y,im,cx=False):
    def dr(d,L): i=im.resize((w*2,round(im.height*w*2/im.width)),Image.LANCZOS); L.alpha_composite(i,(round(x*2-(i.width/2 if cx else 0)),round(y*2)))
    return Lay(dr)
_y=np.linspace(0,1,H)[:,None,None]; VEIL=(np.clip((_y-.45)/.55,0,1)**1.3*.80).astype(np.float32); _x=np.linspace(0,1,W)[None,:,None]; VEIL2=np.clip(VEIL+np.clip(1-_x/.62,0,1)**1.4*.45*np.clip((_y-.2)/.5,0,1),0,.92).astype(np.float32)
VC=np.float32([20,16,15])*np.ones((H,W,3),np.float32); VA=np.repeat(np.repeat(VEIL,W,1),3,2); VA2=np.repeat(VEIL2,3,2) if VEIL2.shape[1]==W else VA
def veil(fr,v=VA): return cv2.add(cv2.multiply(fr.astype(np.float32),1-v),cv2.multiply(VC,v)).astype(np.uint8)
def card(im,w,r=14):
    """a picture with round corners, as a layer source"""
    h=round(im.shape[0]*w/im.shape[1]); i=Image.fromarray(im[...,::-1]).resize((w*2,h*2),Image.LANCZOS).convert('RGBA'); m=Image.new('L',i.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,i.width-1,i.height-1),r*2,fill=255); i.putalpha(m); return i,h
R=lambda n: load(IM+f'renders/{n}.webp'); P=lambda n: load(IM+f'photos/{n}.webp')
hero=load(RD+'N_w_hero_eve.png')
RF='Indicative 3D render, subject to change'

# ── scenes: (start, end, function of seconds since start, length) ────────────────────────────────
def picture(im,title,sub,z,c,first=.35,im2=None,z2=None,c2=None,cut=None,big=58,w=960):
    T=text(title,sub,big=big,w=w); FT_=foot(RF)
    def f(t,n):
        fr=move(im,t/n,*z,*c)
        if im2 is not None and t>cut-.6:
            b=move(im2,(t-cut+.6)/(n-cut+.6),*z2,*c2); k=ease((t-cut+.6)/.6); fr=cv2.addWeighted(fr,1-k,b,k,0) if k<1 else b
        fr=veil(fr); T.on(fr,ease((t-first)/.7),(1-out3((t-first)/.9))*16); FT_.on(fr,ease((t-.6)/.8)); return fr
    return f
def title():
    L=logo(470,66,404,white(wm)); T=text('Commercial and mixed-use spaces','Bada Lalpur, Chandmari, Varanasi, opposite the upcoming Apollo Hospital',big=40,bottom=62); FT_=foot(RF)
    def f(t,n):
        fr=veil(move(hero,t/n,1.13,1.0,(.52,.50),(.5,.53)),VA2); L.on(fr,ease((t-.7)/1.),(1-out3((t-.7)/1.2))*14); T.on(fr,ease((t-1.5)/.9),(1-out3((t-1.5)/1.1))*14); FT_.on(fr,ease((t-1.8)/.8))
        return fr if t>.8 else (fr*(ease(t/.8))).astype(np.uint8)
    return f
paper=np.full((H,W,3),PAPER[::-1],np.uint8)
def floors():
    im,im1=[np.asarray(free(RD+f'P_{k}_iso_day.png',None,1200,paper=PAPER))[...,::-1].copy() for k in ('all','1')]; T=text('Open floors of about 3,500 sq ft.','Floors 1, 2 and 3 are the same: one open floor each, with a glass front on the road.',w=430,big=56,col=INK,top=226); FT_=foot('Indicative 3D view, subject to change',INK)
    bg=im[4:24,4:24].reshape(-1,3).mean(0)
    def f(t,n):
        fr=np.full((H,W,3),bg,np.uint8); k=ease((t-1.5)/.8); s=(H*1.0)/im.shape[0]*(1.02+.05*ease(t/n)); M=np.float32([[s,0,W-90-im.shape[1]*s/2-300],[0,s,H/2-im.shape[0]*s*.5]]); a=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE); b=cv2.warpAffine(im1,M,(W,H),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
        fr=cv2.addWeighted(a,1-k,b,k,0); T.on(fr,ease((t-.3)/.7),(1-out3((t-.3)/.9))*16); FT_.on(fr,ease((t-.6)/.8)); return fr
    return f
def site():
    a,ha=card(P('shrineva-varanasi-site-front'),446); b,hb=card(P('shrineva-varanasi-site-floor-to-road'),446); T=text('The concrete structure is complete.','Real photographs from the site: the ground level and three upper floors.',w=380,big=52,col=INK,top=232); FT_=foot('Site photographs, November 2026',INK)
    A=Lay(lambda d,L: L.alpha_composite(a,(492*2,92*2))); B=Lay(lambda d,L: L.alpha_composite(b,(764*2,338*2)))
    def f(t,n):
        fr=paper.copy(); A.on(fr,ease((t-.25)/.7),(1-out3((t-.25)/1.))*22-t*1.6); B.on(fr,ease((t-.55)/.7),(1-out3((t-.55)/1.))*22+t*1.6-6); T.on(fr,ease((t-.3)/.7),(1-out3((t-.3)/.9))*16); FT_.on(fr,ease((t-.8)/.8)); return fr
    return f
NEAR=[('50 m','Apollo Hospital','Upcoming, under construction, opposite the plot',0),('100 m','NIFT Varanasi','The campus, near the plot',1.95),('330 m','Varanasi Trade Centre','Along the road',4.05),('1 km','Ring Road, NH 135B','By road',6.0)]
def near():
    X=[150,370,590,850,1130]; Y=560; ph=[P('shrineva-varanasi-site-towards-apollo'),P('shrineva-varanasi-site-towards-nift'),None,None]; C=[]
    for i,(d_,n,s,t0) in enumerate(NEAR):
        def dr(d,L,i=i,d_=d_,n=n,s=s):
            x=72; w=520
            if ph[i] is not None: c,h=card(ph[i][:round(ph[i].shape[1]*.60)],600); L.alpha_composite(c,(608*2,(480-h)//2*2+30)); 
            d.text((x*2,112*2),d_,font=F(SER,150),fill=INK+(255,)); d.text((x*2+4,298*2),n,font=F(SER,44),fill=BR+(255,)); d.text((x*2+4,362*2),s,font=F(M5,20),fill=INK+(225,))
        C.append(Lay(dr))
    TI=[Lay(lambda d,L,i=i: (d.ellipse((X[i]*2-13,Y*2-13,X[i]*2+13,Y*2+13),fill=(BR if i else INK)+(255,)),d.text((X[i]*2,(Y+26)*2),'SHRINEVA' if i==0 else NEAR[i-1][0],font=F(SER,24),fill=INK+(255,),anchor='ma'),d.text((X[i]*2,(Y+58)*2),'The plot' if i==0 else ['Apollo Hospital','NIFT','Trade Centre','Ring Road'][i-1],font=F(M5,14),fill=INK+(215,),anchor='ma'))) for i in range(5)]
    FT_=foot('Schematic, not to scale. Distances are approximate.',INK)
    def f(t,n):
        fr=paper.copy(); T0=[.1]+[x[3]+.25 for x in NEAR]; xe=X[0]
        for i in range(1,5): xe+= (X[i]-X[i-1])*ease((t-T0[i]+.25)/.8)
        cv2.line(fr,(X[0],Y),(X[4],Y),(200,206,214),2,cv2.LINE_AA); cv2.line(fr,(X[0]*16,Y*16),(round(xe*16),Y*16),BR[::-1],3,cv2.LINE_AA,4)
        for i in range(5): TI[i].on(fr,ease((t-T0[i])/.6))
        for i in range(4):
            a=T0[i+1]; b=T0[i+2]-.1 if i<3 else 99; k=ease((t-a)/.5)*(1-ease((t-b)/.4)); C[i].on(fr,k,(1-out3((t-a)/.8))*14)
        FT_.on(fr,ease((t-.6)/.8)); return fr
    return f
def end():
    L=logo(520,W/2,196,wm,True)
    def dr(d,L_): d.text((W,372*2),'Commercial space for rent & lease in Bada Lalpur, Chandmari, Varanasi',font=F(SER,38),fill=INK+(255,),anchor='ma'); d.text((W,440*2),'+91 81140 80609',font=F(M7,24),fill=INK+(255,),anchor='ma'); d.text((W,480*2),'shrineva.in     leasing@shrineva.in',font=F(M5,20),fill=INK+(230,),anchor='ma')
    T=Lay(dr)
    def f(t,n): fr=paper.copy(); L.on(fr,ease((t-.2)/.8),(1-out3((t-.2)/1.))*12); T.on(fr,ease((t-.6)/.8),(1-out3((t-.6)/1.))*12); return fr if t<n-.45 else (fr*(1-.0*ease((t-n+.45)/.45))).astype(np.uint8)
    return f
SC=[(0,6.2,title()),
 (6.2,11.4,picture(R('shrineva-front-day'),'About 50 ft of frontage on a 24 m wide road.','A north-facing plot on the main road in Bada Lalpur, Chandmari, Varanasi.',(1.0,1.10),((.5,.44),(.5,.5)))),
 (11.4,16.,picture(R('shrineva-street-wall'),'A brick street wall and its own walking entrance.','A metal gate for cars. Round bronze bars and a tall lamp on each side for those who walk in.',(1.0,1.08),((.5,.5),(.47,.55)),im2=R('shrineva-entrance-lights'),z2=(1.12,1.0),c2=((.42,.5),(.5,.5)),cut=2.3)),
 (16.,20.6,picture(R('parking'),'Covered parking for 12+ cars.','On the ground level, behind the gate.',(1.10,1.0),((.5,.5),(.5,.5)))),
 (20.6,25.2,picture(R('east-walk'),'A covered walk along the east side.','Planted and lit, straight to the lift lobby.',(1.0,1.14),((.5,.5),(.52,.47)))),
 (25.2,29.6,picture(R('lift-lobby'),'One lift and stair core serves every floor.','With a fire exit on every level.',(1.0,1.07),((.5,.5),(.5,.48)),im2=R('stairs'),z2=(1.0,1.08),c2=((.5,.5),(.5,.45)),cut=2.4)),
 (29.6,33.8,floors()),(33.8,37.8,site()),(37.8,46.5,near()),(46.5,LEN,end())]
XF=.5
def frame(t):
    for i,(a,b,f) in enumerate(SC):
        if a<=t<b or i==len(SC)-1:
            fr=f(t-a+(XF if i else 0),b-a+XF)
            if i and t-a<XF: p=SC[i-1]; g=p[2](t-p[0]+(XF if i-1 else 0),p[1]-p[0]+XF); k=ease((t-a)/XF); fr=cv2.addWeighted(g,1-k,fr,k,0)
            return fr
if __name__=='__main__':
    if 'still' in sys.argv:
        TT=[1.2,4.8,9,12.6,15.4,18.5,23,26.8,29,31,32.8,36,38.9,41,43.4,49]; I=[cv2.resize(frame(t),(640,360),interpolation=cv2.INTER_AREA) for t in TT]; cv2.imwrite('/tmp/film_test.jpg',np.vstack([np.hstack(I[i:i+4]) for i in range(0,16,4)]),[1,88]); print('stills'); sys.exit()
    tmp=OUT+'film.mp4'; p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',OLD,'-map','0:v','-map','1:a','-c:v','libx264','-preset','slower','-crf','25.5','-maxrate','1000k','-bufsize','3000k','-pix_fmt','yuv420p','-movflags','+faststart','-c:a','copy','-shortest','-metadata','title=SHRINEVA Varanasi: walkthrough','-metadata','artist=SHRINEVA',tmp],stdin=subprocess.PIPE)
    for i in range(int(LEN*FPS)): p.stdin.write(cv2.cvtColor(frame(i/FPS),cv2.COLOR_BGR2RGB).tobytes())
    p.stdin.close(); assert p.wait()==0; [os.remove(VID+f) for f in os.listdir(VID)]; os.replace(tmp,VID+NAME+'.mp4')
    im=Image.fromarray(frame(4.9)[...,::-1])
    for w,x in ((960,''),(720,'-md'),(480,'-sm')): im.resize((w,round(w*9/16)),Image.LANCZOS).save(f'{IM}{NAME}-poster{x}.webp','WEBP',quality=80,method=6)
    print('film done',os.path.getsize(VID+NAME+'.mp4')//1024,'KB')
