import sys,math,random
sys.path.insert(0,'/home/claude/cafe3d'); sys.argv=[sys.argv[0]]+sys.argv[1:]
import bpy, scene as S
from mathutils import Vector
F=S.F; G=S.G; M=S.M
out,w,h,spp,mode=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
R=random.Random(5)
def leaf(m,x,y,z,s):
    a=R.random()*6.283; t=(R.random()-.5)*2.2; ca,sa=math.cos(a),math.sin(a); ct,st=math.cos(t),math.sin(t)
    p=(ca*s,sa*s,R.uniform(-.3,.3)*s); q=(-sa*ct*s*.55,ca*ct*s*.55,st*s*.55); i=len(m.v)
    for f,g in((-1,0),(0,-1),(1,0),(0,1)): m.v.append((x+f*p[0]+g*q[0],y+f*p[1]+g*q[1],z+f*p[2]+g*q[2]))
    m.f.append((i,i+1,i+2,i+3))
def cloud(m,u,v,z,r,n,s,sz=.75):
    for _ in range(n):
        while 1:
            a,b,c=R.uniform(-1,1),R.uniform(-1,1),R.uniform(-1,1); d=math.sqrt(a*a+b*b+c*c)
            if .05<d<1: break
        k=(d**.35)/d*r
        leaf(m,(u+a*k)*F,-(v+b*k)*F,(z+c*k*sz)*F,s*F*R.uniform(.7,1.3))
def limb(m,p,q,r0,r1):
    P,Q=Vector(p),Vector(q); d=(Q-P).normalized(); e=d.orthogonal().normalized(); f=d.cross(e); i=len(m.v); n=8
    for c,r in((P,r0),(Q,r1)):
        for k in range(n):
            a=6.2832*k/n; w_=c+(e*math.cos(a)+f*math.sin(a))*r; m.v.append((w_.x*F,-w_.y*F,w_.z*F))
    for k in range(n): m.f.append((i+k,i+(k+1)%n,i+n+(k+1)%n,i+n+k))
def tree(u,v,h=26,r=9,trunk=.9):
    far=h>=60; m=M('canopy1' if R.random()<.5 else 'canopy2'); top=(u+R.uniform(-1,1),v,h*.42)
    if far: h*=.62; r*=.8; top=(u,v,h*.4)
    limb(M('trunk'),(u,v,-.3),top,trunk,trunk*.7)
    for k in range(7 if not far else 5):
        a=6.283*k/7+R.random(); d=r*R.uniform(.25,.75); c=(u+d*math.cos(a),v+d*math.sin(a),h*R.uniform(.58,.92))
        if not far: limb(M('trunk'),top,c,trunk*.45,trunk*.1)
        cloud(m,*c,r*R.uniform(.4,.58),900 if not far else 220,.62 if not far else 1.9)
def shrub(m,pts,z,n_per_ft=.7,r=.9):
    for(u0,v0,u1,v1)in pts:
        d=math.hypot(u1-u0,v1-v0); n=max(2,int(d*1.3))
        for k in range(n):
            t=(k+R.random()*.8)/n; rr=r*R.uniform(.8,1.3); cloud(m,u0+(u1-u0)*t,v0+(v1-v0)*t,z+rr*.8,rr,130,.22,.9)
S.tree=tree; S.shrub_line=shrub
P0=G.PLOT['v0']-87.0
bm=S.build_materials
def mats(night):
    mt=bm(night)
    mt['neigh']=S.noisy('neighA',(.62,.60,.56),(.55,.53,.49),rough=.95,scale=5.,bump=.1)
    mt['neigh2']=S.noisy('neighB',(.70,.67,.61),(.62,.59,.54),rough=.95,scale=4.,bump=.1)
    for k,c1,c2 in(('leaf',(.035,.10,.02),(.12,.23,.045)),('leaf2',(.05,.13,.03),(.17,.27,.06))): mt[k]=S.noisy(k+'N',c1,c2,rough=.55,scale=3.)
    mt['emit_led']=S.emissive('ledN',(1.,.74,.42),9. if mode!='day' else 3.)
    mt['dirt']=S.noisy('dirtN',(.13,.10,.07),(.19,.15,.10),rough=1.,scale=20.,bump=.3)
    mt['walnut']=S.principled('finN',(.16,.095,.05),.5)
    return mt
S.build_materials=mats
oc,ob=S.Mesh.cyl,S.Mesh.box
def cyl(self,u,v,z0,z1,r,n=28,r2=None):
    if self.name=='leaf' and n==10: return cloud(self,u,v,z0+1.3,2.1,420,.3,.8)
    return oc(self,u,v,z0,z1,r,n,r2)
def box(self,u0,v0,z0,u1,v1,z1):
    if v0 in(-13.8,-13.85,-13.82): u0-=8.6; u1-=8.6
    return ob(self,u0,v0,z0,u1,v1,z1)
S.Mesh.cyl=cyl; S.Mesh.box=box
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
mt=S.build('EXIST',False)
for t in((62,-7,27,9),(88,-6,30,10),(116,-5,28,9)): tree(*t)
for k in range(46):
    a=R.uniform(.05,3.1); q=R.uniform(230,430); tree(20+q*math.cos(a),60+q*math.sin(a),R.uniform(60,74),R.uniform(20,30))
for k in range(26): cloud(M('leaf'),-130+k*13.5+R.uniform(-3,3),P0+39.5,1.4,R.uniform(1.2,1.9),260,.28,.8)
# hide the round road shrubs and swap for leafy planting on the median
P=G.PLOT; ry1=P['v0']-8; ry0=ry1-79
m=M('leaf'); 
fr=-5.0; ZR=G.Z_ROOF
E1=S.emissive('ceil',(1.,.74,.46),22.); 
class X: pass
ceil=S.Mesh('ceilN'); back=S.Mesh('backN')
for(z0,z1)in((G.Z_L1,G.Z_L2),(G.Z_L2,G.Z_L3),(G.Z_L3,ZR)):
    for k in range(6): ceil.box(4+k*5.2,-2,z1-1.05,4.35+k*5.2,30,z1-1.0)
    back.box(1,33,z0,31.5,33.4,z1-.5)
S.finalize(mt,False,'EXIST')
ceil.build(E1); back.build(S.wood('bk',(.30,.18,.10),(.20,.11,.06),.5))
def text(s,u,v,z,size,mat,spacing=1.0,align='CENTER'):
    c=bpy.data.curves.new(s,'FONT'); c.body=s; c.font=bpy.data.fonts.load('/home/claude/v2/hero/corm.ttf',check_existing=True); c.size=size*F; c.extrude=.12*F; c.align_x=align; c.align_y='CENTER'; c.space_character=spacing
    o=bpy.data.objects.new(s,c); o.location=(u*F,-v*F,z*F); o.rotation_euler=(math.pi/2,0,math.pi); sc.collection.objects.link(o); c.materials.append(mat); return o
gold=S.emissive('gold',(1.,.70,.33),5. if mode!='day' else 1.6)
text('SHRINEVA',18.5,fr-.35,ZR+3.0,4.3,gold,1.25)
text('SHRINEVA',18.5,fr-.62,G.Z_L1-1.75,2.5,gold,1.35)
for i,s in enumerate(('SHRINEVA','','Third floor','Second floor','First floor','Parking')):
    if s: text(s,2.8,-13.95,13.4-i*1.75,.62 if i else .72,gold,1.05)
def area(u,v,z,sx,sy,p,col=(1.,.58,.28)):
    S.add_area(u,v,z,sx,sy,p,col)
for(z0,z1)in((G.Z_L1,G.Z_L2),(G.Z_L2,G.Z_L3),(G.Z_L3,ZR)): area(16,12,z1-1.3,26,28,3200 if mode!='day' else 300)
area(18,20,G.Z_L1-.8,30,50,1500 if mode!='day' else 250)
el,rot,st={'dusk':(3.6,292,.72),'low':(6,300,.45),'day':(24,318,.40)}[mode]
S.setup_world(False,el,rot,st)
cam=bpy.data.cameras.new('c'); cam.sensor_width=36; cam.clip_end=2e5; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
V={'wide':((-46,-112,7.5),(24,0,7.5),31,.115),'front':((18.5,-118,6.5),(18.5,0,6.5),31,.15),'gate':((40,-46,6),(17,0,6.0),21,.13),'sq':((-44,-108,7.0),(23,0,7.0),43,.225)}[sys.argv[6]]
loc,tgt,cam.lens,cam.shift_y=V; co.location=(loc[0]*F,-loc[1]*F,loc[2]*F)
d=Vector((tgt[0]*F,-tgt[1]*F,tgt[2]*F))-Vector(co.location); d.z*=.35 if 0 else 1; co.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
r=sc.render; r.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=spp; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6; c.transparent_max_bounces=12; c.sample_clamp_indirect=6; c.caustics_reflective=False; c.caustics_refractive=False
r.resolution_x,r.resolution_y=w,h; r.film_transparent=False; r.threads_mode='AUTO'
sc.view_settings.view_transform='AgX'; 
try: sc.view_settings.look='AgX - Medium High Contrast'
except Exception as e: print(e)
sc.view_settings.exposure=float(sys.argv[7]) if len(sys.argv)>7 else 0
r.filepath=out; bpy.ops.render.render(write_still=True)
