h=open('index.html').read()
assert len(h)>1000
for f in ['art.js','foes.js','data.js','bgm.js','audio.js','game.js']:
    h=h.replace('<script src="%s"></script>'%f,'<script>\n'+open(f).read()+'</script>\n')
open('../index.html','w').write(h)
