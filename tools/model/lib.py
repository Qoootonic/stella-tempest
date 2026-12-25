import numpy as np, cv2
T=[];  # (verts 3x3, color, gloss, glow, smoothing normals)
def tri(a,b,c,col,gl=.5,em=0,n=None):
    P=np.array([a,b,c],float)
    if n is None:
        f=np.cross(P[1]-P[0],P[2]-P[0]); L=np.linalg.norm(f)
        if L<1e-9: return
        n=[f/L]*3
    T.append((P,np.array(col,float),gl,em,np.array(n,float)))
def quad(a,b,c,d,col,**k): tri(a,b,c,col,**k); tri(a,c,d,col,**k)
RED=(200,24,42); DARK=(52,56,70); WHITE=(225,230,240); GREY=(130,138,155); GOLD=(255,190,60)
# 座標: x=右, y=前, z=上
def loft(secs,cx=0,cz=0,cols=None,N=8,gl=.6,em=0):
    # secs: (y, 半幅, 上の高さ, 下の深さ)
    rings=[]
    for y,w,hu,hd in secs:
        rings.append([np.array([cx+w*np.cos(t)*(1 if abs(np.cos(t))<.99 else 1),y,cz+(hu if np.sin(t)>=0 else hd)*np.sin(t)]) for t in np.arange(N)*2*np.pi/N])
    for i in range(len(rings)-1):
        for k in range(N):
            a,b,c,d=rings[i][k],rings[i][(k+1)%N],rings[i+1][(k+1)%N],rings[i+1][k]
            col=cols(i,k) if cols else RED
            quad(a,b,c,d,col,gl=gl,em=em)
    for r in (rings[0],rings[-1]):
        m=sum(r)/N
        for k in range(N): tri(m,r[k],r[(k+1)%N],DARK)
def plate(pts,th,col,top=None,taper=.25):
    # 上面の輪郭 [(x,y,z)]。厚みを持たせ、左右に写す
    for s in (1,-1):
        P=[np.array([x*s,y,z]) for x,y,z in pts]; m=sum(P)/len(P)
        U=[p+(m-p)*.07+np.array([0,0,th]) for p in P]; D=[p+np.array([0,0,-th*taper]) for p in P]
        n=len(P)
        for i in range(1,n-1):
            a,b,c=U[0],U[i],U[i+1]
            if np.cross(b-a,c-a)[2]<0: b,c=c,b
            tri(a,b,c,top or col); tri(D[0],D[i+1],D[i],DARK)
        for i in range(n):
            j=(i+1)%n
            quad(P[i],P[j],U[j],U[i],col); quad(D[i],D[j],P[j],P[i],DARK)
def both(f):
    for s in (1,-1): f(s)
def rot(ax,a):
    c,s=np.cos(a),np.sin(a)
    return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax])
def render(W,H,R,scale,center=(.5,.5),ss=3,persp=0.008,gloss=False):
    w,h=W*ss,H*ss
    zb=np.full((h,w),-1e9,np.float32); img=np.zeros((h,w,3),np.float32); al=np.zeros((h,w),np.float32)
    nb=np.zeros((h,w,3),np.float32); glow=np.zeros((h,w,3),np.float32)
    L=np.array([-.5,.35,.8]); L/=np.linalg.norm(L); L2=np.array([.8,-.5,.25]); L2/=np.linalg.norm(L2)
    for P,col,gl,em,N in T:
        V=P@R.T; n=N@R.T; k=1/(1-V[:,2]*persp)
        X=V[:,0]*k*scale*ss+w*center[0]; Y=-V[:,1]*k*scale*ss+h*center[1]
        x0,x1=max(int(X.min()),0),min(int(X.max())+2,w); y0,y1=max(int(Y.min()),0),min(int(Y.max())+2,h)
        den=(Y[1]-Y[2])*(X[0]-X[2])+(X[2]-X[1])*(Y[0]-Y[2])
        if x0>=x1 or y0>=y1 or abs(den)<1e-6: continue
        gx,gy=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5)
        a=((Y[1]-Y[2])*(gx-X[2])+(X[2]-X[1])*(gy-Y[2]))/den; b=((Y[2]-Y[0])*(gx-X[2])+(X[0]-X[2])*(gy-Y[2]))/den; c=1-a-b
        z=a*V[0,2]+b*V[1,2]+c*V[2,2]
        m=(a>=-1e-5)&(b>=-1e-5)&(c>=-1e-5)&(z>zb[y0:y1,x0:x1])
        if not m.any(): continue
        nn=n[0]
        if nn[2]<0: nn=-nn
        # 物体座標で細かいパネル線
        obj=(a[...,None]*P[0]+b[...,None]*P[1]+c[...,None]*P[2])
        line=((np.mod(obj[...,1]+np.abs(obj[...,0])*.35,3.1)<.09)|(np.mod(np.abs(obj[...,0]),2.6)<.07))
        tile=np.sin(np.floor((obj[...,1]+np.abs(obj[...,0])*.35)/3.1)*12.9+np.floor(np.abs(obj[...,0])/2.6)*78.2)
        diff=max(nn@L,0); rim=max(nn@L2,0); hv=L+[0,0,1]; hv=hv/np.linalg.norm(hv)
        spec=max(nn@hv,0)**24*gl
        hi=np.clip(1-np.hypot(gx-w*.38,gy-h*.3)/(w*.8),0,1)
        if gloss and not em:
            pn=a[...,None]*n[0]+b[...,None]*n[1]+c[...,None]*n[2]
            pn/=np.maximum(np.linalg.norm(pn,axis=2,keepdims=True),1e-6); pn[pn[...,2]<0]*=-1
            d=np.clip(pn@L,0,None); s1=np.clip(pn@hv,0,None)**40*gl
            rf=np.clip(1-np.abs(pn[...,1]*1.6+pn[...,0]*.5-.55)*4,0,1)*gl   # 帯状の映り込み
            fr=(1-np.clip(pn[...,2],0,1))**2                                # 縁の反射
            sh=col*((.12+.82*d+.16*(1-fr))*(1-.4*line))[...,None]+np.array([255,90,210])*(fr*np.clip(pn[...,0],0,1))[...,None]*.8+np.array([70,190,255])*(fr*np.clip(-pn[...,0],0,1))[...,None]*.8+255*(s1*.95+rf*.38)[...,None]
        else: sh=col*((.28+.78*diff)*(1+.09*tile)*(1-.45*line)*(.82+.36*hi))[...,None]+np.array([60,120,255])*rim*.45+255*spec*(.5+hi)[...,None]
        if em: sh=np.broadcast_to(col*.6+255*.4*em,sh.shape).copy()
        img[y0:y1,x0:x1][m]=sh[m]; zb[y0:y1,x0:x1][m]=z[m]; al[y0:y1,x0:x1][m]=1; nb[y0:y1,x0:x1][m]=nn
        glow[y0:y1,x0:x1][m]=col*em if em else 0
    # 段差と面の境目に線
    z=np.where(al>0,zb,-60).astype(np.float32)
    edge=np.clip((np.abs(cv2.Laplacian(z,cv2.CV_32F,ksize=3))-2.5)/4,0,1)
    ne=np.clip((np.abs(cv2.Laplacian(nb,cv2.CV_32F)).sum(2)-.5),0,1)
    img*=(1-np.maximum(edge*.7,ne*.3))[...,None]
    bl=cv2.GaussianBlur(glow,(0,0),ss*4)*2.2
    img=np.clip(img+bl,0,255); al=np.clip(al+bl.max(2)/255,0,1)
    pm=cv2.resize(img*al[...,None],(W,H),interpolation=cv2.INTER_AREA); al=cv2.resize(al,(W,H),interpolation=cv2.INTER_AREA)
    rgb=pm/np.maximum(al,1e-3)[...,None]
    return np.dstack([rgb[...,::-1],al*255]).clip(0,255).astype(np.uint8)
