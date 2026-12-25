import base64,colorsys,cv2,numpy as np
from multiprocessing import Pool
exec(open('lib.py').read())
def hsl(h,s,l): return tuple(int(v*255) for v in colorsys.hls_to_rgb(h/360,l,s))
def face_down():  # 機首を画面の下へ
    F=np.array([1,-1,1.])
    T[:]=[(P*F,c,g,e,N*F) for P,c,g,e,N in T]
def ball(cx,cy,cz,rx,ry,rz,col,N=12,em=0,gl=.8):
    ts=np.linspace(-np.pi/2,np.pi/2,7)
    loft([(cy+ry*np.sin(t),max(rx*np.cos(t),.05),max(rz*np.cos(t),.05),max(rz*np.cos(t),.05)*.6) for t in ts],cx=cx,cz=cz,cols=lambda i,k:col,N=N,em=em,gl=gl)
def limb(a,b,r0,r1,col,N=6):
    a,b=np.array(a,float),np.array(b,float);d=(b-a)/np.linalg.norm(b-a)
    u=np.cross(d,[0,0,1] if abs(d[2])<.99 else [1,0,0]);u/=np.linalg.norm(u);v=np.cross(u,d)
    for k in range(N):
        t0,t1=2*np.pi*k/N,2*np.pi*(k+1)/N
        p=lambda c,r,t:c+(u*np.cos(t)+v*np.sin(t))*r
        quad(p(a,r0,t0),p(a,r0,t1),p(b,r1,t1),p(b,r1,t0),col)
def enemy(s,h):
    T.clear();main=hsl(h,.7,.45);hi=hsl(h,.35,.72);glow=hsl(h,1,.65);dk=(40,44,58)
    body=lambda i,k: hi if k in(1,2) and i==1 else (dk if k>=6 else main)
    if s==0:
        loft([(-9,2,1.2,1),(0,2.6,1.8,1),(8,1,.8,.6),(13,.1,.1,.1)],cols=body,N=10)
        plate([(2,3,0),(13,-6,0),(13,-9,0),(2,-6,0)],.6,main);plate([(3,0,.7),(9,-5,.5),(4,-4,.7)],.3,hi)
    if s==1:
        loft([(-11,2,1.4,1.2),(-2,3.6,2.4,1.6),(7,3,2,1.4),(12,.6,.5,.4)],cols=body,N=10)
        plate([(3,4,0),(17,0,0),(17,-5,0),(3,-4,0)],.8,main);both(lambda k:loft([(-6,1.2,1.2,1.2),(3,1.5,1.5,1.5),(5,.5,.5,.5)],cx=k*9,cz=-.3,cols=lambda i,q:hi if i else dk,N=8))
    if s==2:
        loft([(-4,2,2,1.4),(3,4,3,2),(9,2.4,1.8,1.4),(11,.5,.5,.5)],cols=body,N=10);loft([(-14,.5,.5,.5),(-4,1.1,1,1)],cols=lambda i,q:main,N=6)
        both(lambda k:loft([(-2,.9,.9,.9),(6,.9,.9,.9)],cx=k*5.5,cz=-1,cols=lambda i,q:dk,N=8));plate([(2,2,0),(6,1,0),(6,-1,0),(2,-2,0)],.4,hi)
    if s==3:
        ball(0,0,0,11,11,2.6,main,N=18);ball(0,0,2,5,5,2.6,hi,N=14)
        for k in range(6): ball(np.cos(k*np.pi/3)*8,np.sin(k*np.pi/3)*8,1.9,1.1,1.1,.9,glow,N=8,em=.8)
    if s==4:
        both(lambda k:loft([(-11,1.4,1.2,1),(-2,2,1.6,1),(9,1,.8,.6),(14,.1,.1,.1)],cx=k*5.5,cols=body,N=8))
        plate([(0,2,0),(5,1,0),(5,-5,0),(0,-4,0)],.7,hi);plate([(6,0,0),(12,-5,0),(12,-7,0),(6,-6,0)],.5,main);ball(0,0,1,2.4,4,1.8,dk)
    if s<3 or s==4:
        ball(0,4 if s!=4 else 1,2.2 if s!=4 else 2.6,1.3,3,1.2,(255,215,140),em=.35)
        both(lambda k:loft([(-10.5,.7,.7,.7),(-9.8,.8,.8,.8)],cx=k*(1.4 if s!=4 else 5.5),cz=0,cols=lambda i,q:(255,150,60),N=8,em=1))
    if s==5: # 戦車の車体
        for k in(-1,1):
            loft([(-12,2.4,1.8,1),(12,2.4,1.8,1)],cx=k*9,cols=lambda i,q:dk,N=8)
            for y in range(-10,12,4): loft([(y,2.7,2.1,1),(y+1,2.7,2.1,1)],cx=k*9,cols=lambda i,q:(110,116,130),N=8)
        loft([(-10,6,2,1),(0,7,3,1),(11,5,1.5,1)],cols=lambda i,q:(130,132,90),N=8)
    if s==6: # 砲台
        ball(0,0,0,13,13,2,(120,130,150),N=8);ball(0,0,1.5,9,9,2.4,(70,80,100),N=8)
        for k in range(4): ball(np.cos(k*np.pi/2+.78)*11,np.sin(k*np.pi/2+.78)*11,1.5,1.3,1.3,1,(255,90,60),em=.9,N=8)
    if s<5: face_down()
def shell(c,rad,col,N=20,M=10,gl=1.0,yaw=0.0,taper=0.0,em=0):
    # つやのある丸い装甲。taper>0で前をとがらせる
    c=np.array(c,float);rx,ry,rz=rad;cs,sn=np.cos(yaw),np.sin(yaw);Rz=np.array([[cs,-sn,0],[sn,cs,0],[0,0,1]])
    def v(i,k):
        t=-np.pi/2+np.pi*i/M;p=2*np.pi*k/N
        u=np.array([np.cos(t)*np.cos(p),np.sin(t),np.cos(t)*np.sin(p)])
        sq=np.sign(u)*np.abs(u)**.85
        q=sq*[rx,ry,rz]
        if taper: q[0]*=1-taper*max(u[1],0);q[2]*=1-taper*max(u[1],0)*.7
        n=u/[rx,ry,rz];n/=np.linalg.norm(n)
        return c+Rz@q,Rz@n
    for i in range(M):
        for k in range(N):
            A,B,C,D=v(i,k),v(i,k+1),v(i+1,k+1),v(i+1,k)
            for t in((A,B,C),(A,C,D)):
                tri(t[0][0],t[1][0],t[2][0],col,gl=gl,em=em,n=[t[0][1],t[1][1],t[2][1]])
def spike(a,b,r,col): limb(a,b,r,.05,col,N=8)
def boss(i):
    T.clear();r=np.random.RandomState(i*31+5);fam=i%10;tier=i//10
    h=[262,335,205,28,230,288,352,140,12,250][(fam+tier*3)%10]
    main=hsl(h,.78,.34);main2=hsl((h+38)%360,.85,.5);silver=hsl(h,.22,.76);black=(30,28,44);metal=(150,156,178)
    red=(255,45,70);glow=hsl((h+170)%360,1,.62);gold=(255,196,70);trim=[red,gold,(60,230,255),(120,255,140),(255,90,220)][tier]
    both=lambda f:(f(1),f(-1))
    def joint(x,y,z,R): shell((x,y,z),(R,R,R*.9),black,N=14,M=8);shell((x,y,z+R*.6),(R*.55,R*.55,R*.5),metal,N=10,M=6)
    def head(y,z,w=1.0,beak=False):
        shell((0,y-6,z-1),(5*w,7,4),black)                       # 首
        shell((0,y+2,z+2),(7.5*w,9,5),main,taper=.55)            # 頭部装甲
        shell((0,y,z+5.5),(4*w,7,2.6),silver,taper=.6)
        both(lambda s:(shell((s*4.6*w,y+6,z+4.6),(2.2,3.2,1.6),black,yaw=-s*.35),
                       shell((s*4.6*w,y+6.6,z+5.8),(1.0,1.9,.9),red,em=.85,yaw=-s*.35,N=10,M=6)))
        if beak: spike((0,y+8,z+3),(0,y+20,z+1),3.6,gold)
        else:
            shell((0,y+10,z-1),(4.2*w,6,2.2),silver,taper=.5)     # あご
            both(lambda s:[spike((s*(3.6-k*.8)*w,y+9+k*2.4,z+1),(s*(4.6-k*.8)*w,y+11+k*2.4,z+1),.8,(240,240,250)) for k in range(3)])
        horn=[(9,-7),(12,-2),(6,-14),(13,-10),(8,4)][tier]
        both(lambda s:(limb((s*5*w,y,z+4),(s*horn[0],y+horn[1],z+8),1.8,1.1,silver,N=8),spike((s*horn[0],y+horn[1],z+8),(s*(horn[0]+2),y+horn[1]-7,z+10),1.1,trim)))
    def torso(rx,ry,rz):
        shell((0,0,0),(rx*.8,ry,rz*.7),black)
        shell((0,6,2),(rx,ry*.55,rz),main)
        shell((0,-ry*.5,1.5),(rx*.82,ry*.45,rz*.85),main)
        shell((0,1,rz+1),(rx*.45,ry*.6,3),silver,taper=.35)
        both(lambda s:(shell((s*rx*.62,-4,rz*.75),(rx*.26,ry*.55,2.6),main2,yaw=s*.18),
                       limb((s*rx*.4,ry*.35,rz+2.6),(s*rx*.75,-ry*.4,rz+1),.7,.7,trim,N=8)))
    def pauldron(x,y,z,R):
        both(lambda s:(joint(s*(x-R*.7),y,z-2,R*.55),shell((s*x,y,z),(R,R*1.25,R*.7),main,yaw=s*.25),
                       shell((s*(x+.6),y+1,z+R*.55),(R*.55,R*.7,R*.35),silver,yaw=s*.25),
                       shell((s*(x+.6),y+1,z+R*.86),(R*.24,R*.3,R*.2),glow,em=.8,N=10,M=6),
                       spike((s*(x+R*.7),y-2,z),(s*(x+R*1.55),y-8,z),R*.3,silver)))
    def cannon(x,y,z,l=13):
        both(lambda s:(shell((s*x,y,z),(3,5,3),black),limb((s*x,y+2,z+.5),(s*x,y+l,z+.5),1.5,1.3,metal,N=10),
                       limb((s*x,y+l-3,z+.5),(s*x,y+l-1,z+.5),2,2,black,N=10),shell((s*x,y+l+.5,z+.5),(1,.8,1),glow,em=1,N=8,M=6)))
    def thrusters(y,n):
        for k in range(n):
            x=4+k*6
            both(lambda s:(limb((s*x,y+9,1),(s*x,y,1),2.2,3,metal,N=12),limb((s*x,y+4,1),(s*x,y+2.6,1),3.3,3.3,black,N=12),
                           shell((s*x,y-.4,1),(2.1,1.4,2.1),(110,205,255),em=1,N=10,M=6),spike((s*x,y-.5,1),(s*x,y-7-k,1),1.6,(180,230,255))))
    def claw(x,y,z,R):
        both(lambda s:(joint(s*(x-9),y-8,z,3.4),limb((s*(x-14),y-12,z-1),(s*x,y-2,z),2.4,2.8,black,N=10),
                       shell((s*x,y+1,z+1),(R,R*1.3,R*.75),main,yaw=s*.2),shell((s*x,y,z+R*.6),(R*.5,R*.8,R*.35),silver,yaw=s*.2),
                       limb((s*(x+R*.55),y+R*.7,z),(s*(x+R*.5),y+R*1.9,z),R*.38,R*.28,silver),spike((s*(x+R*.5),y+R*1.9,z),(s*(x-R*.1),y+R*2.5,z),R*.28,trim),
                       limb((s*(x-R*.55),y+R*.7,z),(s*(x-R*.6),y+R*1.6,z),R*.3,R*.22,silver),spike((s*(x-R*.6),y+R*1.6,z),(s*(x-R*.1),y+R*2.3,z),R*.22,trim)))
    def blade(x,y,z,l,wd,ang,col,tip):
        both(lambda s:(shell((s*(x+np.cos(ang)*l/2),y+np.sin(ang)*l/2,z),(wd,l/2,1.3),col,yaw=s*(ang-np.pi/2),taper=.8),
                       shell((s*(x+np.cos(ang)*l*.45),y+np.sin(ang)*l*.45,z+1.2),(wd*.32,l*.3,.7),tip,yaw=s*(ang-np.pi/2),taper=.8)))
    v=r.uniform(.9,1.1)
    if fam==0: # 蛇
        for k in range(8,0,-1):
            x=np.sin(k*.85)*11;y=16-k*6.4;R=9-k*.55
            joint(x,y+3.2,-1,R*.6);shell((x,y,1),(R,R*.62,R*.6),main if k%2 else main2);shell((x,y,1+R*.55),(R*.45,R*.5,1.6),silver)
            for s in(-1,1): spike((x+s*R*.8,y,1),(x+s*(R+5),y-4,1),1.4,trim)
        head(18,3,1.25);cannon(14,8,0,12)
        both(lambda s:(limb((s*5,14,0),(s*13,18,0),2,1.6,black),spike((s*13,18,0),(s*8,31,0),1.6,silver)))
    if fam in(1,9): # 鷲・鴉
        for k in range(5): blade(8,2-k*5,-1-k*.5,(33-k*3)*v,3.6,(.12 if fam==1 else -.35)-k*.17,main if k%2==0 else main2,silver)
        torso(10,17,7);pauldron(11,6,5,6);thrusters(-28,2);head(19,4,1.0,True);cannon(17,0,3,11)
        for x in(-5,0,5): spike((x*.7,-16,1),(x*2.2,-37,0),2.6,main2)
    if fam in(2,8): # 蟹・蠍
        for k in range(3): both(lambda s:(limb((s*12,2-k*8,0),(s*27,-k*10,2),2.6,2,black),joint(s*27,-k*10,2,2.6),spike((s*27,-k*10,2),(s*38,-7-k*11,-2),2,silver)))
        torso(15*v,16,8);claw(28,12,2,7.5 if fam==2 else 6);thrusters(-24,2);head(15,3,1.1);cannon(9,9,6,11)
        if fam==8:
            p=np.array((0,-17,4.))
            for k in range(5):
                q=np.array((np.sin(k*.6)*7,-20-k*4.2+k*k*1.1,7+k*3.2));limb(p,q,2,1.8,black);shell(tuple(q),(4.4-k*.45,4.4-k*.45,3.2),main);p=q
            spike(p,p+(0,11,-1),2.6,trim);shell(tuple(p),(2.4,2.4,2.4),glow,em=.9,N=10,M=6)
    if fam==3: # 獅子
        for k in range(14):
            a=np.pi*(.5+(k+.5)*2/14);col=main2 if k%2 else gold
            x,y=np.cos(a),np.sin(a);shell((x*15,8+y*15,0),(3.4,10*v,2),col,yaw=a-np.pi/2,taper=.85)
        torso(13,19,8);pauldron(19,-8,3,6.5);thrusters(-27,2);head(11,7,1.5);cannon(13,14,1,12);claw(20,16,-1,4.6)
    if fam==4: # 鯨
        blade(12,4,-2,28*v,7,-.45,main2,silver);blade(3,-24,0,17,4,-1.05,main,trim)
        torso(17,24,10);thrusters(-31,3);head(22,0,1.7)
        for k in range(4): both(lambda s:(shell((s*12,14-k*8,8),(2.4,2.4,1.6),black),shell((s*12,14-k*8,9.4),(1.4,1.4,1),glow,em=.9,N=10,M=6)))
        cannon(21,-2,2,14)
    if fam==5: # 蜘蛛
        for s in(-1,1):
            for k in range(4):
                y=12-k*9;knee=(s*27,y+8-k*3,11);foot=(s*39,y+14-k*9,-3)
                limb((s*9,y*.5,2),knee,2.6,2,black);limb(knee,foot,2,1.2,silver);joint(*knee,3);shell((s*19,(y*.5+knee[1])/2,8),(3,5,2),main,yaw=s*1.2);spike(foot,(foot[0]+s*3,foot[1]+5,-5),1.2,trim)
        shell((0,-14,3),(13*v,15,9),main);shell((0,-14,10),(6,11,3),silver,taper=.5)
        for k in range(3): limb((-9+k,-8-k*5,11),(9-k,-8-k*5,11),.8,.8,trim,N=8)
        torso(9,11,6);head(13,4,1.1);cannon(10,7,5,10)
        for x,y in((-3,9),(3,9),(-7,7),(7,7)): shell((x,y,10),(1.3,1.3,1.1),red,em=1,N=10,M=6)
    if fam==6: # 龍
        for s in(-1,1):
            el=(s*24,8,6);limb((s*8,0,5),el,2.4,1.8,black);joint(*el,2.6)
            for k,(tx,ty) in enumerate([(42,20),(43,3),(36,-15),(22,-27)]):
                limb(el,(s*tx,ty,3),1.5,.4,silver);shell((s*(tx+24)/2,(ty+8)/2-4,1),(4.6,np.hypot(tx-24,ty-8)*.55,.9),main if k%2 else main2,yaw=-s*np.arctan2(tx-24,ty-8),taper=.6)
        torso(10,18,7);pauldron(10,5,6,4.6);head(20,7,1.3)
        p=np.array((0,-19,1.))
        for k in range(4): q=np.array((np.sin(k*1.4)*7,-26-k*5,1));limb(p,q,2,1.6,black);shell(tuple(q),(4.6-k*.8,3.6,3-k*.4),main);p=q
        spike(p,p+(0,-9,0),2.4,trim);cannon(16,2,2,11)
    if fam==7: # 亀
        for s in(-1,1):
            for y in(13,-18): limb((s*12,y,-1),(s*27,y+4,0),4.6,3.6,black);shell((s*27,y+5,1),(6,7,4),silver,yaw=-s*.4);[spike((s*(27+q*3),y+10,0),(s*(28+q*4),y+17,-1),1.4,trim) for q in(-1,0,1)]
        shell((0,-3,0),(23*v,25,7),black);shell((0,-3,3),(21*v,23,11),main)
        shell((0,-3,13),(9,10,3),silver)
        for k in range(6):
            a=k*np.pi/3+np.pi/6;x,y=np.cos(a)*14,-3+np.sin(a)*15
            shell((x,y,10.5),(5.6,6,3.4),main2,N=6,M=6);spike((x*1.45,-3+(y+3)*1.45,5),(x*1.9,-3+(y+3)*1.9,4),2.2,trim)
        head(26,2,1.1);thrusters(-33,2);cannon(10,6,13,13)
    # 胸の中核
    cz={4:13,7:17,5:11}.get(fam,11)
    cy=-3 if fam==7 else (-2 if fam!=5 else -2)
    shell((0,cy,cz-1),(5.6,5.6,2.4),black);shell((0,cy,cz+.6),(3.6,3.6,2.6),glow,em=.75)
    for k in range(16):
        a,b=k*np.pi/8,(k+1)*np.pi/8;limb((np.cos(a)*6,cy+np.sin(a)*6,cz+.6),(np.cos(b)*6,cy+np.sin(b)*6,cz+.6),1,1,gold if tier>=3 else metal,N=8)
    if i==49:
        for k in range(48):
            a,b=k*np.pi/24,(k+1)*np.pi/24;limb((np.cos(a)*41,np.sin(a)*41,-4),(np.cos(b)*41,np.sin(b)*41,-4),2.4,2.4,gold,N=10)
            if k%4==0: shell((np.cos(a)*41,np.sin(a)*41,0),(3.2,3.2,3),red,em=.9,N=10,M=6)
        blade(14,-6,-6,34,5,.75,(245,245,255),gold)
    face_down()
def e_job(a):
    s,h=a;enemy(s,h*45);return render(96,96,rot('x',.3 if s<5 else -.25),2.7,(.5,.5),ss=3,persp=.006)
def b_job(i):
    boss(i);return render(384,384,rot('x',.42),4.1,(.5,.5),ss=2,persp=.003,gloss=True)
if __name__=='__main__':
    u=lambda a,q=85:'data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',a,[cv2.IMWRITE_WEBP_QUALITY,q])[1]).decode()
    with Pool(2) as p:
        es=p.map(e_job,[(s,h) for s in range(7) for h in range(8)]);bs=p.map(b_job,range(50),chunksize=1)
    ea=np.vstack([np.hstack(es[s*8:s*8+8]) for s in range(7)])
    groups=[np.hstack(bs[k:k+5]) for k in range(0,50,5)]
    open('../../src/foes.js','w').write("const ART_FOE=load('%s');\nconst ART_BOSS=[%s].map(load);\n"%(u(ea,90),','.join("'%s'"%u(g,82) for g in groups)))
    def on(a):
        al=a[...,3:]/255;return (a[...,:3]*al+np.array((40,18,8))*(1-al)).astype(np.uint8)
    cv2.imwrite('sheet.png',np.vstack([cv2.resize(on(ea),(1536,1344))]+[cv2.resize(on(np.hstack(bs[k:k+10])),(1536,154)) for k in range(0,50,10)]))
