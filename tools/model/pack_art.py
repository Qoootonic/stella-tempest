# gen.py が描き出した画像を src/art.js にまとめる（このフォルダで実行）
import base64
u=lambda f:"'data:image/webp;base64,"+base64.b64encode(open(f,'rb').read()).decode()+"'"
old=open('../../src/art.js').read()
s=old[:old.index('const ART_HERO')]+''.join(f"const {n}=["+",".join(u(f'{p}{i}.webp') for i in range(10))+"].map(load);\n" for n,p in(('ART_HERO','h'),('ART_TOP','t')))
open('../../src/art.js','w').write(s)
