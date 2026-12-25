import sys,base64,cv2,numpy as np
from multiprocessing import Pool
exec(open('lib.py').read())
# 翼の輪郭（ゲームの2D版と同じ形。xは右、yは後ろが正）
W=[[[3,-4],[25,5],[26,13],[3,11]],
 [[3,-7],[14,2],[25,16],[21,19],[13,12],[3,9]],
 [[3,-11],[9,-2],[24,15],[3,15]],
 [[3,4],[24,-11],[27,-6],[16,9],[3,13]],
 [[3,-2],[12,-3],[14,-13],[18,-13],[20,-1],[25,3],[25,13],[18,15],[14,11],[3,11]],
 [[3,-5],[17,-2],[28,-9],[25,3],[30,13],[18,9],[13,15],[3,10]],
 [[3,-8],[22,-4],[27,2],[27,17],[17,17],[14,12],[3,13]],
 [[3,-3],[13,3],[31,19],[18,13],[13,18],[9,11],[3,9]],
 [[3,-6],[14,-4],[25,-16],[22,-4],[33,-5],[23,4],[31,9],[19,10],[23,19],[13,13],[9,20],[3,10]],
 [[3,-9],[11,-8],[18,-20],[19,-7],[35,-13],[27,1],[34,8],[22,9],[29,21],[16,15],[13,23],[3,12]]]
C=lambda *a:a
# main, sub, glow, canopy, nose, engines, fin, width, extra
B=[C((30,120,225),WHITE,(120,230,255),(150,240,255),'needle',1,'single',.85,'canard'),
   C((235,175,20),DARK,(255,240,120),(90,200,255),'fork',2,'twin',1.0,''),
   C((200,24,42),WHITE,GOLD,(70,200,255),'prong',2,'twin',1.0,'canard'),
   C((35,140,80),(190,200,180),(140,255,160),(150,255,220),'blunt',4,'twin',1.4,'pods'),
   C((110,50,185),(240,190,60),(255,210,90),(255,220,110),'crown',3,'single',1.1,'ring'),
   C((20,175,205),WHITE,(160,255,255),(255,150,80),'fork',1,'twin',.9,'pods'),
   C((225,230,240),(70,110,200),(150,190,255),(60,140,255),'triple',3,'single',1.0,''),
   C((45,48,60),(215,60,40),(255,90,60),(255,70,70),'blunt',2,'twin',1.25,'cannon'),
   C((130,200,40),DARK,(230,255,120),(90,220,255),'needle',2,'vee',.8,'canard'),
   C((240,100,30),WHITE,(255,200,90),(120,230,255),'triple',4,'vee',1.15,'ring')]
def build(bi,wi):
    T.clear()
    main,sub,gc,canopy,nose,neng,fin,wd,extra=B[bi]
    body=lambda i,k: sub if k in(1,2) and i in(1,3) else (DARK if k>=6 else main)
    PR=[[(-10,1.5,1.2,.9),(-5,2.4,1.8,1.2),(1,2.1,1.9,1.2),(7,1.3,1.3,.9),(10,.8,.8,.6)],
        [(-9,2.6,1.1,.9),(-4,4.0,1.5,1.2),(1,3.4,1.5,1.1),(5,2.0,1.2,.9),(9,1.0,.8,.6)],
        [(-10,2.2,1.4,1),(-5,3.0,2.1,1.3),(0,2.4,2.1,1.3),(6,1.8,1.5,1),(10,1.0,.8,.6)],
        [(-10,3.6,1.9,1.4),(-6,4.6,2.6,1.7),(2,4.3,2.6,1.7),(6,3.0,1.8,1.2),(9,1.8,1.1,.8)],
        [(-10,2.0,1.4,1),(-6,3.6,2.3,1.3),(-1,2.4,2.4,1.4),(3,3.0,1.8,1.1),(9,1.0,.9,.6)],
        [(-9,1.3,1.2,1),(-4,2.0,1.6,1.1),(2,1.7,1.7,1.1),(8,1.1,1.1,.8),(11,.6,.6,.5)],
        [(-11,1.8,1.3,1),(-4,2.4,1.9,1.2),(3,2.0,1.9,1.2),(8,1.4,1.4,.9),(11,.8,.8,.6)],
        [(-10,3.0,1.6,1.4),(-7,3.8,2.2,1.7),(3,3.6,2.2,1.7),(5,2.6,1.6,1.2),(9,2.0,1.1,.9)],
        [(-9,1.1,1,.8),(-4,1.8,1.6,1),(2,1.5,1.6,1),(7,1.0,1.1,.8),(10,.7,.7,.5)],
        [(-10,2.4,1.5,1.1),(-4,3.8,2.2,1.3),(1,2.6,2,1.2),(5,2.2,1.5,1),(9,1.0,.9,.6)]]
    loft(PR[bi],cols=body,N=12)
    cone=lambda cx,y0,y1,r,cz=-.1: loft([(y0,r,r*.7,r*.6),((y0+y1)/2,r*.8,r*.55,r*.45),(y1,.05,.05,.05)],cx=cx,cz=cz,cols=lambda i,k: sub if i==1 and k<5 else (DARK if k>=5 else main))
    if nose=='needle': loft([(7,1.1*wd,.9,.7),(13,.55,.45,.35),(21,.05,.05,.05)],cols=lambda i,k: sub if i else main,N=10)
    if nose=='fork': both(lambda s:cone(s*2.1,2,19,1.2))
    if nose=='prong': both(lambda s:cone(s*3.4,-3,21,1.45))
    if nose=='blunt':
        loft([(7,2.2*wd,1.3,1),(12,1.8*wd,1,.8),(14,.8,.5,.4)],cols=lambda i,k: sub if k in(1,2,3) else main,N=8)
        both(lambda s:loft([(10,.3,.3,.3),(18,.22,.22,.22)],cx=s*1.6,cz=-.4,cols=lambda i,k:GREY,N=6))
    if nose=='triple': cone(0,6,21,1.1); both(lambda s:cone(s*3.6,-2,13,1.0))
    if nose=='crown':
        cone(0,6,19,1.2); both(lambda s:(cone(s*3.2,0,15,.9,.3),cone(s*5.4,-3,9,.7,.6)))
    loft([(-.5,.4,.4,.1),(2,1.15,1.35,.2),(5,.85,1.0,.2),(8,.12,.15,.1)],cz=1.45,cols=lambda i,k:canopy,N=10,gl=1.4)
    both(lambda s: loft([(-6,.28,.22,.1),(3,.2,.18,.1)],cx=s*2.3*wd,cz=1.25,cols=lambda i,k:gc,N=6,em=.8))
    w=[(x*.62*(1 if x>3 else wd), -y*.62, 0) for x,y in W[wi]]
    plate(w,.7,main)
    m=np.mean(w,axis=0)
    plate([tuple(m+(np.array(p)-m)*.48+np.array([0,0,.75])) for p in w],.3,sub)
    tip=max(w,key=lambda p:p[0]); tx,ty=tip[0],tip[1]
    if wi>=1:
        px=min(10.5,tx*.62)
        both(lambda s: loft([(-6,.4,.4,.4),(-2,.65,.65,.65),(3,.4,.4,.4),(5,.1,.1,.1)],cx=s*px,cz=-.2,cols=lambda i,k:GREY if i<2 else gc,N=8))
    if wi>=4: both(lambda s: loft([(ty-6,.45,.45,.45),(ty,.65,.65,.65),(ty+6,.12,.12,.12)],cx=s*tx,cz=0,cols=lambda i,k:DARK if i==0 else sub,N=8))
    if wi>=8: both(lambda s: loft([(ty+5,.3,.3,.3),(ty+7.5,.5,.5,.5),(ty+9,.05,.05,.05)],cx=s*tx,cz=0,cols=lambda i,k:gc,N=8,em=.9))
    gear(bi,wi,main,sub,gc,w,tx,ty)
    def engine(x,r,z=-.1):
        loft([(-13.5,.8*r,.8*r,.8*r),(-11,1.15*r,1.15*r,1.15*r),(-5,1.05*r,1*r,.9*r),(-2,.45*r,.45*r,.45*r)],cx=x,cz=z,cols=lambda i,k:DARK if i==0 else (sub if i==1 and k in(1,2) else main),N=10)
        loft([(-14,.6*r,.6*r,.6*r),(-13.4,.65*r,.65*r,.65*r)],cx=x,cz=z,cols=lambda i,k:(120,210,255),N=10,em=1)
    if neng==1: engine(0,1.7)
    if neng==2: engine(-4.2,1.5); engine(4.2,1.5)
    if neng==3: engine(0,1.5,.4); engine(-4.4,1.1); engine(4.4,1.1)
    if neng==4:
        for x in(-6,-2.8,2.8,6): engine(x,1.1)
    def vfin(x0,x1,h):
        p=[np.array(v,float) for v in [(x0,-5,1.3),(x1,-11.5,h),(x1,-13.8,h),(x0,-11,1.3)]]
        off=np.array([.35,0,0])
        quad(*[q+off for q in p],main); quad(*[q-off for q in p][::-1],main)
        for i in range(4): quad(p[i]-off,p[(i+1)%4]-off,p[(i+1)%4]+off,p[i]+off,sub)
    if fin=='single': vfin(0,0,6.4)
    if fin=='twin': both(lambda s:vfin(s*2.4,s*5.2,5.6))
    if fin=='vee': both(lambda s:vfin(s*2,s*8,4.2))
    if extra=='canard': plate([(1.6,8,0),(6.2,4.6,0),(6,3.2,0),(3.4,4.6,0),(1.6,5,0)],.3,sub)
    if extra=='pods': both(lambda s: loft([(-8,.7,.7,.7),(-4,1.2,1.1,1.1),(4,.9,.8,.8),(7,.1,.1,.1)],cx=s*6.4,cz=-.6,cols=lambda i,k:sub if i==1 else main,N=8))
    if extra=='cannon': both(lambda s:(loft([(-7,1.1,1,1),(2,1.1,1,1),(3,.6,.6,.6)],cx=s*4.6,cz=1,cols=lambda i,k:GREY,N=8),loft([(3,.45,.45,.45),(16,.4,.4,.4)],cx=s*4.6,cz=1,cols=lambda i,k:DARK,N=8)))
    if extra=='ring':
        R=lambda a,r,z:np.array([np.cos(a)*r,-7+np.sin(a)*r*.55,z])
        for k in range(28):
            a,b=k*np.pi/14,(k+1)*np.pi/14
            quad(R(a,7.6,2.6),R(b,7.6,2.6),R(b,6.5,2.6),R(a,6.5,2.6),gc,em=.7)
def gear(bi,wi,main,sub,gc,w,tx,ty):
    def missile(x,y,z,l=8,r=.55,tipc=(235,70,60)):
        loft([(y-l/2,r*.7,r*.7,r*.7),(y-l/2+1,r,r,r),(y+l/2-2,r,r,r),(y+l/2,.05,.05,.05)],cx=x,cz=z,cols=lambda i,k:tipc if i==2 else WHITE,N=8)
        for d in(-1,1): tri((x,y-l/2,z),(x+d*1.3,y-l/2-.6,z),(x,y-l/2+2,z),GREY)
    def intake(x,y,r,l=7):
        loft([(y-l,r*.6,r*.6,r*.6),(y-2,r,r,r),(y,r*1.05,r*.95,r*.95)],cx=x,cz=.2,cols=lambda i,k:sub if i==1 and k in(1,2,3,4) else main,N=10)
        loft([(y,r*.72,r*.65,r*.65),(y+.25,r*.7,r*.62,r*.62)],cx=x,cz=.2,cols=lambda i,k:(14,16,24),N=10)
    def tail(x,span,y=-10,c=None): plate([(x,y+2.4,.2),(x+span,y-1.8,.2),(x+span,y-3.6,.2),(x,y-2.4,.2)],.35,c or main)
    def gun(x,y0,y1,z=-.3,r=.3):
        loft([(y0,r*2,r*2,r*2),(y0+3,r*2,r*2,r*2)],cx=x,cz=z,cols=lambda i,k:GREY,N=8)
        loft([(y0+3,r,r,r),(y1,r*.8,r*.8,r*.8)],cx=x,cz=z,cols=lambda i,k:DARK,N=6)
    def orb(x,y,z,r,c):
        loft([(y-r,.05,.05,.05),(y-r*.6,r*.8,r*.8,r*.8),(y,r,r,r),(y+r*.6,r*.8,r*.8,r*.8),(y+r,.05,.05,.05)],cx=x,cz=z,cols=lambda i,k:c,N=10,em=.55)
    # 翼の赤白の帯と翼端灯
    P=[np.array(p,float) for p in w]; m=sum(P)/len(P)
    for f,c in ((.86,sub),(.74,gc)):
        a,b=m+(P[1]-m)*f,m+(P[2]-m)*f; a2,b2=m+(P[1]-m)*(f-.07),m+(P[2]-m)*(f-.07)
        for sg in(1,-1):
            M=lambda p:np.array([p[0]*sg,p[1],1.05])
            q=[M(a),M(b),M(b2),M(a2)]
            if sg<0: q=q[::-1]
            quad(*q,c,em=.25 if c is gc else 0)
    px=min(tx*.55,13)
    if bi==0: both(lambda s:(intake(s*3.0,3,1.1),missile(s*px,-2,-1.4),tail(1.8,5.5,c=sub)))
    if bi==1:
        both(lambda s:(intake(s*3.6,2,1.5,9),gun(s*6.2,-2,13),tail(2.6,5,c=sub)))
        loft([(8,.5,.5,.3),(13,.05,.05,.05)],cz=-.2,cols=lambda i,k:gc,N=6,em=.9)
    if bi==2:
        both(lambda s:(intake(s*3.2,4,1.35),missile(s*px,-2,-1.4),missile(s*(px+3),-4,-1.3,6.5,.45),tail(3,6.5)))
        both(lambda s:plate([(2,9,0),(3.9,4,0),(2,3,0)],.4,GOLD) if s>0 else None)
    if bi==3:
        both(lambda s:(intake(s*5.0,3,1.9,9),gun(s*2.2,6,19,-.8,.5),gun(s*9,-4,8,-.5,.4),missile(s*px,-3,-1.8,9,.8,(240,190,60)),tail(4,6,c=sub)))
    if bi==4:
        both(lambda s:(plate([(1.8,8,.2),(8,13,.2),(5,5,.2),(2,3,.2)],.4,GOLD) if s>0 else None,orb(s*11,6,.5,1.7,(255,205,80)),tail(2,7,c=GOLD)))
        orb(0,-6,2.6,1.2,(230,120,255))
    if bi==5:
        both(lambda s:(intake(s*2.6,1,1.0),missile(s*px,-1,-1.3,10,.45,(20,175,205)),tail(1.4,4.5)))
        gun(0,9,20,-.6,.35)
    if bi==6:
        both(lambda s:(intake(s*3.1,0,1.15,9),orb(s*9.5,8,0,1.5,(255,170,60)),tail(2.2,6,-11,sub),gun(s*2.2,4,14,-.6)))
    if bi==7:
        both(lambda s:(intake(s*4.2,1,1.4),gun(s*8,-3,9,-.4,.55),missile(s*px,-4,-1.8,7,.9),missile(s*(px+3.4),-5,-1.7,6,.7),tail(3.4,5,c=sub)))
    if bi==8:
        both(lambda s:(intake(s*2.3,2,.9),missile(s*px,0,-1.2,7,.4,(60,60,70)),tail(1.3,4)))
        both(lambda s:plate([(1.4,13,0),(6,8,0),(1.6,9,0)],.3,(235,245,120)) if s>0 else None)
    if bi==9:
        both(lambda s:(intake(s*4.0,2,1.3),orb(s*10.5,4,.3,1.3,(255,150,60)),gun(s*5.6,0,12),tail(2.6,7,c=sub)))
    # 操縦席の枠とアンテナ
    loft([(3.4,1.22,1.42,.2),(3.9,1.16,1.38,.2)],cz=1.47,cols=lambda i,k:DARK,N=10)
    loft([(-4,.12,1.6,.1),(-2.5,.08,.5,.1)],cz=1.8,cols=lambda i,k:GREY,N=4)
def one(bi):
    heroes=[];tops=[]
    for wi in range(10):
        build(bi,wi)
        heroes.append(render(560,344,rot('x',-.98)@rot('z',2.2),11,(.5,.5),ss=2))
        tops.append(np.hstack([render(132,156,rot('x',-.28)@rot('y',r),2.75,(.5,.53),ss=3,persp=.006) for r in(-.55,0,.55)]))
    ok=[cv2.imwrite(f'h{bi}.webp',np.vstack([np.hstack(heroes[i:i+2]) for i in range(0,10,2)]),[cv2.IMWRITE_WEBP_QUALITY,82]),
        cv2.imwrite(f't{bi}.webp',np.vstack(tops),[cv2.IMWRITE_WEBP_QUALITY,90])]
    return bi,ok
if __name__=='__main__':
    with Pool(2) as p: print(p.map(one,[int(a) for a in sys.argv[1:]] or range(10),chunksize=1))
