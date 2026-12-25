# 全20曲（星系ごとの道中曲とボス曲）を、実楽器の音源(SoundFont)で鳴らしてMP3にする
import numpy as np, tinysoundfont as tsf, subprocess, base64, random
from multiprocessing import Pool
SR=32000; SF='/usr/share/sounds/sf2/TimGM6mb.sf2'
MIN=[0,2,3,5,7,8,10]
# 音階上の度数で書いた進行（8小節）
PROG=[[0,5,2,6,0,5,3,4],[0,6,5,6,0,6,3,4],[0,3,6,2,5,3,4,4],[0,0,5,6,3,3,4,4],[5,6,0,0,5,6,4,4],
      [0,2,3,4,5,2,6,6],[0,5,6,0,3,5,4,4],[0,4,5,3,0,4,5,6]]
LEAD=[56,80,73,30,81,40,61,29,11,66]
def deg(root,d):  return root+12*(d//7)+MIN[d%7]
def compose(sys_,boss):
    r=random.Random(1000+sys_*2+boss)
    bpm=(168 if boss else 134)+r.randrange(0,5)*4
    root=38+[0,2,4,5,7,1,3,6,2,4][sys_]+(1 if boss else 0)
    A=PROG[(sys_+boss*3)%8]; B=PROG[(sys_+3+boss*2)%8]
    prog=A+B
    beat=60/bpm; bar=beat*4; L=bar*16
    ev=[]  # (時刻, 長さ, ch, 音, 強さ)
    def n(t,d,ch,key,vel): ev.append((t,d,ch,key,max(1,min(127,int(vel+r.randrange(-6,7))))))
    D=9
    # 2小節の動機を作って、繰り返しながら変化させる
    def motif():
        rh=r.choice([[0,1.5,2,3,4,5.5,6,7],[0,.5,1,2,3,4,5,6],[0,1,1.5,2.5,4,5,5.5,6.5],[0,2,2.5,3,4,6,6.5,7],[0,.75,1.5,2,4,4.75,5.5,6]])
        p=r.choice([0,2,4]); out=[]
        for k,x in enumerate(rh):
            nx=rh[k+1] if k+1<len(rh) else 8
            out.append((x,nx-x,p)); p+=r.choice([-2,-1,1,1,2,-1,3 if p<3 else -3]); p=max(-2,min(9,p))
        return out
    M=[motif(),motif(),motif()]
    order=[0,1,0,2,2,1,0,2]  # 2小節ずつ
    for h,mi in enumerate(order):
        for x,d,p in M[mi]:
            t=h*2*bar+x*beat
            ch_root=prog[h*2+(1 if x>=4 else 0)]
            if x%2==0:  # 強拍は和音の音に寄せる
                p=min((ch_root+k+o for k in(0,2,4) for o in(-7,0,7)),key=lambda q:abs(q-p))
            key=deg(root+24,p)
            n(t,d*beat*.92,0,key,102)
            if h>=4: n(t,d*beat*.9,1,key-12 if h<6 else deg(root+24,p-2),76)
    for i,c in enumerate(prog):
        t=i*bar; base=deg(root,c)
        chord=[deg(root+12,c+k) for k in(0,2,4)]
        for k in chord: n(t,bar*.98,2,k+(0 if k>=root+12 else 12),62 if i<8 else 74)     # 弦
        if boss and i>=8:
            for k in chord: n(t,bar*.95,6,k+12,70)                                      # 合唱
        # ベース
        for s in range(8):
            key=base+(12 if (s%2 and boss) or s in(3,6) else 0)
            n(t+s*beat/2,beat*.42,3,key,108 if s%2==0 else 92)
        # ギターの刻み
        pat=[0,.5,1.5,2,2.5,3.5] if not boss else [0,.25,.5,1,1.5,1.75,2,2.5,3,3.25,3.5]
        for x in pat: n(t+x*beat,beat*(.22 if boss else .4),4,base+12,82); n(t+x*beat,beat*(.22 if boss else .4),4,base+19,76)
        # 分散和音
        if i>=4:
            seq=[0,1,2,3,2,1,2,3] if sys_%2 else [0,2,1,3,0,2,1,3]
            for s in range(16 if i>=8 else 8):
                st=beat/4 if i>=8 else beat/2
                tones=chord+[chord[0]+12]
                n(t+s*st,st*.9,5,tones[seq[s%8]]+12,54)
        # 金管の合いの手
        if i%2==1 or (boss and i>=8):
            for x in([2.5,3,3.5] if i%4==3 else [0,1.5]):
                for k in chord: n(t+x*beat,beat*.35,7,k+12,84)
        if boss and i%2==0: n(t,beat*.8,8,base,112); n(t+beat*2.5,beat*.5,8,base,90)    # ティンパニ
        # ドラム
        fill=i%4==3
        if i%4==0: n(t,beat*2,D,49,100)
        for s in range(16):
            x=s/4
            if s in((0,6,8,10) if not boss else (0,2,6,8,10,11,14)) and not(fill and s>=12): n(t+x*beat,.2,D,36,115)
            if s in(4,12) and not(fill and s==12): n(t+x*beat,.2,D,38,108)
            if s%2==0 and not(fill and s>=8): n(t+x*beat,.1,D,46 if s==14 else (51 if i>=8 else 42),80 if s%4==0 else 58)
        if fill:
            for k,(key) in enumerate([38,38,48,48,45,45,43,41]): n(t+(2+k/4)*beat,.2,D,key,84+k*4)
    return ev,L
def render(sys_,boss):
    ev,L=compose(sys_,boss)
    s=tsf.Synth(samplerate=SR,gain=-9); f=s.sfload(SF)
    lead=LEAD[sys_] if not boss else [30,61,81,30,56,29,30,81,61,30][sys_]
    inst={0:(lead,64,112),1:(61 if sys_%3 else 48,40,88),2:(48,64,86),3:(38 if sys_%2 else 34,64,112),4:(29 if boss else 28,36,80),
          5:([46,11,88,0,98,8,46,99,11,88][sys_],94,78),6:(52,64,92),7:(61,78,92),8:(47,58,112)}
    for ch,(p,pan,vol) in inst.items():
        s.program_select(ch,f,0,p); s.control_change(ch,10,pan); s.control_change(ch,7,vol)
    s.program_select(9,f,128,0,True); s.control_change(9,7,112)
    msgs=[]
    for off in(0,L):                       # 2周鳴らして2周目を切り出す（余韻がつながる）
        for t,d,ch,k,v in ev:
            msgs.append((int((t+off)*SR),1,ch,k,v)); msgs.append((int((t+off+d)*SR)-8,0,ch,k,0))
    msgs.sort(key=lambda m:(m[0],m[1]))
    N=int(round(L*SR)); out=np.zeros((N*2,2),np.float32); pos=0
    def gen(to):
        nonlocal pos
        to=min(to,2*N)
        if to>pos: out[pos:to]=np.frombuffer(s.generate(to-pos),np.float32).reshape(-1,2); pos=to
    for at,on,ch,k,v in msgs:
        gen(at)
        if on: s.noteon(ch,k,v)
        else: s.noteoff(ch,k)
    gen(2*N)
    # ホールの残響
    rg=np.random.RandomState(3); n=int(SR*1.4)
    ir=rg.randn(n,2)*np.exp(-np.arange(n)/SR*4.6)[:,None]; ir[:int(SR*.02)]=0
    m=out.shape[0]+n; wet=np.stack([np.fft.irfft(np.fft.rfft(out[:,c],m)*np.fft.rfft(ir[:,c],m),m)[:out.shape[0]] for c in(0,1)],1)
    wet*=np.sqrt((out**2).mean())/max(np.sqrt((wet**2).mean()),1e-9)
    mix=(out+wet*.28)[N:]
    mix=np.tanh(mix/np.percentile(np.abs(mix),99.3)*1.0)*.88
    w=SR//2; mix=np.vstack([mix[-w:],mix,mix[:w]]).astype(np.float32)   # 前後に0.5秒ずつ足して、切れ目なく繰り返す
    mp3=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','64k','-f','mp3','-'],input=mix.tobytes(),capture_output=True,check=True).stdout
    return mp3,N/SR
def job(k):
    mp3,L=render(k//2,k%2); open(f'bgm{k:02d}.mp3','wb').write(mp3); return len(mp3),L
if __name__=='__main__':
    with Pool(2) as p: res=p.map(job,range(20),chunksize=1)
    b=["'"+base64.b64encode(open(f'bgm{k:02d}.mp3','rb').read()).decode()+"'" for k in range(20)]
    open('../../src/bgm.js','w').write('const BGM_LEN=[%s];\nconst BGM=[%s];\n'%(','.join('%.6f'%l for _,l in res),','.join(b)))
    print(sum(a for a,_ in res),[round(l,1) for _,l in res])
