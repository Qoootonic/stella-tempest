const $=id=>document.getElementById(id),cv=$('c'),ui=$('ui');
let g=cv.getContext('2d');
function fit(){const w=$('wrap');$('stage').style.transform='scale('+Math.min(w.clientWidth/W,w.clientHeight/H)+')'}
addEventListener('resize',fit);fit();
const KEY='hoshimeguri50';
const fresh=()=>({money:0,bodies:[0],wings:[0],weapons:{0:1},body:0,wing:0,equip:[0],bombs:[2,0,0],bomb:0,bar:1,barLv:0,max:0,pow:0,diff:1,suspend:null,hard:[],nb:[],clear:false});
let S=fresh();try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
// お試しで無料にしていた紅蓮・白夜を、一度だけ未所持に戻す
if(!S.trialEnd){S.bodies=S.bodies.filter(i=>i!==2&&i!==6);if(S.body===2||S.body===6)S.body=0;S.trialEnd=true;save()}
function fixEquip(){const w=WINGS[S.wing];S.equip=S.equip.filter(i=>w.ok.includes(i)&&S.weapons[i]).slice(0,w.slot);
 if(!S.equip.length)S.equip=[Number(Object.keys(S.weapons).find(i=>w.ok.includes(+i))??w.ok[0])];
 if(!S.weapons[S.equip[0]])S.weapons[S.equip[0]]=1}
/* ---------- アイコン ---------- 座標は中心が0、大きさ±13 */
function icon(x,id,col){x.save();x.strokeStyle=x.fillStyle=col;x.lineWidth=2.4;x.lineCap=x.lineJoin='round';
 const line=(...p)=>{x.beginPath();x.moveTo(p[0],p[1]);for(let k=2;k<p.length;k+=2)x.lineTo(p[k],p[k+1]);x.stroke()},
 dot=(a,b,r,c=col)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.fillStyle=col},
 fill=(...p)=>{x.beginPath();x.moveTo(p[0],p[1]);for(let k=2;k<p.length;k+=2)x.lineTo(p[k],p[k+1]);x.closePath();x.fill()},
 head=(a,b,dx)=>line(a-4+dx,b+5,a,b,a+4+dx,b+5);
 if(id==='w0')for(const a of[-6,6]){fill(a,-13,a+3.5,-6,a+3.5,4,a-3.5,4,a-3.5,-6);line(a,8,a,12)}
 else if(id==='w1'){for(const a of[-1,0,1]){line(a*3,11,a*11,-8);dot(a*11.5,-10,3)}}
 else if(id==='w2'){x.globalAlpha=.4;x.fillRect(-7,-13,14,19);x.globalAlpha=1;x.fillRect(-3,-13,6,19);dot(0,8,5.5);dot(0,8,2.5,'#fff')}
 else if(id==='w3'){x.beginPath();x.moveTo(-9,11);x.bezierCurveTo(-17,-4,-2,-2,4,-9);x.stroke();fill(11,-13,7,-2,1,-10);x.beginPath();x.arc(5,6,5,0,TAU);x.stroke();dot(5,6,1.5)}
 else if(id==='w4'){dot(0,-2,8);dot(-2,-4,3,'#fff');for(let k=0;k<8;k++){const a=k*TAU/8;line(Math.cos(a)*10,-2+Math.sin(a)*10,Math.cos(a)*13,-2+Math.sin(a)*13)}}
 else if(id==='w5'){for(const d of[-1,1]){x.beginPath();for(let k=0;k<=24;k++){const b=12-k,a=Math.sin(k/24*TAU)*8*d;k?x.lineTo(a,b):x.moveTo(a,b)}x.stroke()}}
 else if(id==='b0'){const p=[];for(let k=0;k<16;k++){const a=k*TAU/16,r=k%2?6:13;p.push(Math.cos(a)*r,Math.sin(a)*r)}fill(...p);dot(0,0,4,'#fff')}
 else if(id==='b1'){x.fillRect(-8,-13,16,18);x.fillStyle='#fff';x.fillRect(-3,-13,6,18);x.fillStyle=col;fill(-9,4,9,4,4,12,-4,12)}
 else if(id==='b2'){const p=[];for(let k=0;k<10;k++){const a=k*TAU/10-TAU/4,r=k%2?5.5:13;p.push(Math.cos(a)*r,Math.sin(a)*r+1)}fill(...p)}
 else if(id==='bar'){x.beginPath();x.moveTo(0,-12);x.lineTo(11,-8);x.quadraticCurveTo(10,7,0,13);x.quadraticCurveTo(-10,7,-11,-8);x.closePath();x.stroke();x.globalAlpha=.35;x.fill();x.globalAlpha=1;line(-4,0,-1,4,5,-4)}
 else if(id==='pause'){x.fillRect(-7,-9,5,18);x.fillRect(2,-9,5,18)}
 x.restore()}
const BOMBCOL=['#ffb14d','#ff6a6a','#ffe14d'],iconCache={};
function img(id,col){const k=id+col;if(!iconCache[k]){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.translate(32,32);x.scale(2,2);icon(x,id,col);iconCache[k]=c.toDataURL()}
 return `<img src="${iconCache[k]}" alt="" width="28" height="28" style="vertical-align:middle;margin-right:6px">`}
// ショップ用の機体・翼の絵。実際のゲームと同じ描き方を使う
function crop(key,im,sx,sy,sw,sh){if(iconCache[key])return iconCache[key];if(!im.complete)return '';const c=document.createElement('canvas');c.width=sw;c.height=sh;c.getContext('2d').drawImage(im,sx,sy,sw,sh,0,0,sw,sh);return iconCache[key]=c.toDataURL()}
function shipImg(body,wing){return `<img src="${crop('s'+body+'-'+wing,ART_TOP[body],132,wing*156,132,156)}" alt="" width="55" height="65" style="vertical-align:middle;margin-right:10px">`}
// 機体データ：斜めから見た立体図と性能
const ALIAS=['ブルー・ランサー','サンダー・フォーク','クリムゾン・エッジ','エメラルド・フォート','ヴァイオレット・クラウン','スカイ・ダイバー','ホワイト・ナイト','アイアン・ホーク','ゲイル・スティンガー','ドーン・ブレイカー'];
const ABOUT=['軽くて小回りがきく偵察機がもと。装甲は薄いが、扱いやすい。','二股の機首が特徴の強襲機。速さと守りの釣り合いがいい。','刃のような船体の迎撃機。当たり判定が小さく、弾の隙間を抜けられる。','厚い装甲の重戦闘機。判定は大きいが、何度も耐える。','王冠の機首を持つ最新鋭機。判定が小さく、装甲も厚い。','身軽な双胴の試作機。小さめの判定で扱いやすい。','三つの噴射口を持つ白い護衛機。守りが固い。','大砲を背負った重爆撃機。判定は大きいが、とにかく頑丈。','判定が最小の高速機。弾の網をすり抜ける。','旅の最後に手に入る決戦機。速く、硬く、小さい。'];
const hero=(body,wing)=>crop('h'+body+'-'+wing,ART_HERO[body],(wing%2)*560,Math.floor(wing/2)*344,560,344);
function dataCard(){const b=BODIES[S.body],w=WINGS[S.wing];
 const bar=(n,v,c)=>`<div style="display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:1px"><span style="width:52px;color:${c}">${n}</span><span style="flex:1;height:7px;background:#16223c"><span style="display:block;height:7px;width:${Math.round(v*100)}%;background:${c}"></span></span></div>`;
 return `<div style="border:1px solid #2f6fb0;border-radius:8px;padding:8px;background:linear-gradient(#0a1c40,#040814)">
 <p style="margin:0">名称：ST-${String((S.body*10+S.wing)+1).padStart(3,'0')}<br>愛称：<b style="color:${b.c}">${ALIAS[S.body]}</b>（${b.n}・${w.n}）</p>
 <img src="${hero(S.body,S.wing)}" alt="機体の立体図" style="width:100%;display:block">
 ${bar('ATTACK',(w.slot+w.ok.length/2)/6,'#ff5a4d')}${bar('ARMOR',b.hp/6,'#5ddc5d')}${bar('SPEED',w.s/1.45,'#4db8ff')}
 <p class="sm" style="line-height:1.6">${ABOUT[S.body]}<br>主武装：${S.equip.map(i=>WEAPONS[i].n).join('・')}</p></div>`}
/* ---------- 画面 ---------- */
let G=null,mode='menu';
function screen(html,binds){mode='menu';ui.style.display='block';ui.innerHTML=html;ui.scrollTop=0;
 ui.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{Snd.start();const[a,v]=b.dataset.a.split(':');binds[a](v===undefined?v:+v)})}
const btn=(a,t,cls='w',dis)=>`<button class="${cls}" data-a="${a}" ${dis?'disabled':''}>${t}</button>`;
function title(){Snd.stop();G=null;screen(`<h1>ステラテンペスト</h1><p style="text-align:center">50の惑星、50体のボス</p>
 ${S.suspend!==null?btn('resume',`続きから（${S.suspend+1}面）`):''}${btn('sel','ステージ選択')}${btn('shop','格納庫・ショップ')}
 <h2>難易度</h2><div class="g" style="grid-template-columns:1fr 1fr 1fr">${DIFF.map((d,i)=>btn('diff:'+i,d.n,S.diff===i?'on':'')).join('')}</div>
 <p class="money">所持金 ${S.money.toLocaleString()} G</p>
 <p>指でなぞって移動、ショットは自動。光る点だけが当たり判定です。弾をかすると稼げます。<br>PCは矢印キー、Xでボム、Cでバリア、1〜3で武器。</p>
 <p class="sm">iPhoneで音が出ないときは、消音モードを解除してください。</p>${location.protocol==='file:'?'':'<a class="dl" href="https://github.com/Qoootonic/stella-tempest/raw/main/download/StellaTempest.exe" target="_blank" rel="noopener">Windows版（EXE）をダウンロード</a>'}${btn('mute',Snd.mute?'音：切':'音：入')}${btn('reset','データを消して最初から')}`,
 {resume:()=>brief(S.suspend),sel:select,shop:()=>shop(title),diff:i=>{S.diff=i;save();title()},mute:()=>{Snd.toggle();title()},
  reset:()=>screen(`<h2>本当にすべて消しますか？</h2>${btn('yes','消す')}${btn('no','やめる')}`,{yes:()=>{S=fresh();save();title()},no:title})})}
function select(){let h='<h2>ステージ選択</h2><p class="sm">クリアした次の面まで選べます。<br><span style="color:#ffd84a">黄色の枠</span>はクリア済み、<span style="color:#ff5a6a">赤く光る面</span>はノーボムクリア。</p>';
 for(let s=0;s<10;s++){if(s*5>S.max)break;h+=`<h2>${s+1}. ${SYSTEMS[s]}星系</h2><div class="g5">`;for(let i=s*5;i<s*5+5;i++)h+=btn('go:'+i,(i+1)+(S.hard.includes(i)?'★':''),S.nb.includes(i)?'nobomb':i<S.max||(i===49&&S.clear)?'done':'',i>S.max);h+='</div>'}
 screen(h+btn('back','戻る'),{go:brief,back:title})}
function brief(i){const s=Math.floor(i/5),k=i%5;
 const line=k===0?STORY[s][0]:`${planetName(i)}に接近。${SEASON[i%4]}の${TERRAIN[(i+s)%5]}の上空に、${bossName(i)}の反応。`;
 screen(`<h2>第${i+1}面　惑星${planetName(i)}</h2><p>${SYSTEMS[s]}星系・${SEASON[i%4]}</p><p>${line}</p><p>ボス：<b>${bossName(i)}</b><br>仕掛け：${GIMMICK[gimmickOf(i)]}</p>
 ${btn('go','出撃する')}${btn('shop','格納庫・ショップ')}${btn('back','タイトルへ')}`,{go:()=>begin(i),shop:()=>shop(()=>brief(i)),back:title})}
// 買う前の確認。「買う」を押したときだけ支払う
function ask(what,cost,yes){const m=document.createElement('div');m.className='ask';
 m.innerHTML=`<div><p><b>${what}</b></p><p class="money">${cost.toLocaleString()} G</p><p class="sm">所持金 ${S.money.toLocaleString()} G → ${(S.money-cost).toLocaleString()} G</p><p>買いますか？</p><div class="g">${btn('y','買う','')}${btn('n','買わない','')}</div></div>`;
 ui.appendChild(m);m.querySelector('[data-a="y"]').onclick=()=>{m.remove();yes()};m.querySelector('[data-a="n"]').onclick=()=>m.remove()}
function shop(back,tab=0){const re=()=>{const y=ui.scrollTop;shop(back,tab);ui.scrollTop=y},buy=c=>{if(S.money<c)return false;S.money-=c;Snd.se('buy');return true};fixEquip();
 const wing=WINGS[S.wing];let h=`<p class="money">所持金 ${S.money.toLocaleString()} G</p><p>${BODIES[S.body].n}＋${wing.n}（耐久${BODIES[S.body].hp}・速さ${wing.s}・武器枠${wing.slot}）</p>
 <div class="g" style="grid-template-columns:repeat(4,1fr)">${['本体','翼','武器','道具'].map((t,i)=>btn('tab:'+i,t,tab===i?'on':'')).join('')}</div>`;
 if(tab<2)h+=dataCard();
 if(tab===0)h+=BODIES.map((b,i)=>btn('body:'+i,`${shipImg(i,S.wing)}${b.n}　耐久${b.hp}・判定${b.r}<span class="sm">${S.bodies.includes(i)?(S.body===i?'使用中':'所持'):b.cost+' G'}</span>`,'w'+(S.body===i?' on':''),!S.bodies.includes(i)&&S.money<b.cost)).join('');
 if(tab===1)h+=WINGS.map((b,i)=>btn('wing:'+i,`${shipImg(S.body,i)}${b.n}　速さ${b.s}・枠${b.slot}<span class="sm">積める：${b.ok.map(x=>WEAPONS[x].n).join('・')}　${S.wings.includes(i)?(S.wing===i?'使用中':'所持'):b.cost+' G'}</span>`,'w'+(S.wing===i?' on':''),!S.wings.includes(i)&&S.money<b.cost)).join('');
 if(tab===2)h+=WEAPONS.map((x,i)=>{const lv=S.weapons[i]||0,up=lv?lv*lv*2000+2000:x.cost,can=wing.ok.includes(i);
   return `<p>${img('w'+i,x.c)}<b style="color:${x.c}">${x.n}</b>　${lv?'Lv'+lv:'未購入'}${can?'':'　<span class="sm">今の翼には積めません</span>'}</p><div class="g">${btn('wbuy:'+i,lv>=5?'最大':(lv?'強化 ':'購入 ')+up+'G','',lv>=5||S.money<up)}${btn('eq:'+i,S.equip.includes(i)?'装備中':'装備する',S.equip.includes(i)?'on':'',!lv||!can)}</div>`}).join('');
 if(tab===3){h+='<p class="sm">各9個まで持てます。出撃で使うボムを選んでください。</p>'+BOMBS.map((b,i)=>`<p>${img('b'+i,BOMBCOL[i])}<b>${b.n}</b>　${S.bombs[i]}個<span class="sm">${b.d}</span></p><div class="g">${btn('bb:'+i,'購入 '+b.cost+'G','',S.bombs[i]>=9||S.money<b.cost)}${btn('bs:'+i,S.bomb===i?'使用する':'これを使う',S.bomb===i?'on':'')}</div>`).join('')
   +`<p>${img('bar','#6ff')}<b>バリア</b>　${S.bar}個<span class="sm">Lv${S.barLv+1}：${BAR_HITS[S.barLv]}発まで耐える${S.barLv===4?'・跳ね返す':''}</span></p><div class="g">${btn('br','購入 500G','',S.bar>=9||S.money<500)}${btn('bu',S.barLv>=4?'最大':'強化 '+BAR_UP[S.barLv]+'G','',S.barLv>=4||S.money<BAR_UP[S.barLv])}</div>`}
 screen(h+btn('back','戻る'),{tab:t=>shop(back,t),back,
  body:i=>{const use=()=>{S.body=i;save();re()};if(S.bodies.includes(i))return use();ask(`本体「${BODIES[i].n}」`,BODIES[i].cost,()=>{if(buy(BODIES[i].cost)){S.bodies.push(i);use()}})},
  wing:i=>{const use=()=>{S.wing=i;fixEquip();save();re()};if(S.wings.includes(i))return use();ask(`翼「${WINGS[i].n}」`,WINGS[i].cost,()=>{if(buy(WINGS[i].cost)){S.wings.push(i);use()}})},
  wbuy:i=>{const lv=S.weapons[i]||0,up=lv?lv*lv*2000+2000:WEAPONS[i].cost;if(lv<5)ask(lv?`${WEAPONS[i].n}を Lv${lv+1} に強化`:`武器「${WEAPONS[i].n}」`,up,()=>{if(buy(up))S.weapons[i]=lv+1;save();re()})},
  eq:i=>{const n=WINGS[S.wing].slot;if(S.equip.includes(i)){if(S.equip.length>1)S.equip=S.equip.filter(x=>x!==i)}else{S.equip.push(i);if(S.equip.length>n)S.equip.shift()}save();re()},
  bb:i=>{if(S.bombs[i]<9)ask(`ボム「${BOMBS[i].n}」を1個`,BOMBS[i].cost,()=>{if(buy(BOMBS[i].cost))S.bombs[i]++;save();re()})},bs:i=>{S.bomb=i;save();re()},
  br:()=>{if(S.bar<9)ask('バリアを1個',500,()=>{if(buy(500))S.bar++;save();re()})},bu:()=>{const c=BAR_UP[S.barLv];if(S.barLv<4)ask(`バリアを Lv${S.barLv+2} に強化`,c,()=>{if(buy(c))S.barLv++;save();re()})}})}
/* ---------- ゲーム ---------- */
const gimmickOf=i=>i<3?0:1+((i*7+Math.floor(i/9))%9);
function begin(i){fixEquip();Snd.start();const b=BODIES[S.body];
 G={i,sys:Math.floor(i/5),t:0,x:W/2,y:H-130,hp:b.hp,inv:2,en:[],eb:[],pb:[],fx:[],boss:null,next:2,earn:0,graze:0,w:S.equip[0],cd:0,barrier:0,barT:0,laser:0,god:0,shake:0,end:0,used:0,bombed:0,items:[],pow:S.pow||0,flash:0,warn:0,kills:0,gnd:3,msg:`惑星${planetName(i)}　宇宙空域`,msgT:3,r:rng(i+7)};
 S.suspend=i;save();ui.style.display='none';mode='play';Snd.play(G.sys,false)}
const WAVE_END=96;
const level=()=>G.i/49;
function shootE(x,y,a,sp,c,r=4,ex){if(G.eb.length>700)return;
 // 黄色はコイン専用。敵の弾が黄色〜黄緑になる色相は、ピンク・紫側へずらす
 c=c.replace(/^hsl\(([\d.]+)/,(m,h)=>h>=15&&h<=110?`hsl(${(+h+270)%360}`:m);const d=DIFF[S.diff];G.eb.push(Object.assign({x,y,vx:Math.cos(a)*sp*d.sp,vy:Math.sin(a)*sp*d.sp,c,r,g:false},ex))}
const aim=(x,y)=>Math.atan2(G.y-y,G.x-x);
// 敵：形10×動き5×弾2=100種類
function spawnWave(){const r=G.r,i=G.i,type=(i*2+Math.floor(r()*(4+i/8)))%100,move=Math.floor(type/10)%5,n=3+Math.floor(r()*3+i/15),x0=40+r()*280;
 for(let k=0;k<n;k++){const big=r()<.08+level()*.1;G.en.push({type,shape:type%10,move,pat:type<50?type%5:5+type%5,t:-k*.35,x0:move===4?(k%2?-20:380):x0+(move===2?(k-n/2)*45:0),x:-99,y:-30,
  y0:60+r()*180,hp:(big?30:4)*(1+level()*5),r:big?22:13,big,cd:.8+r()*1.5,hue:(type*37)%360})}}
function moveE(e){const t=e.t,v=70+level()*50;
 if(e.move===0){e.x=e.x0;e.y=-20+t*v}
 else if(e.move===1){e.x=e.x0+Math.sin(t*2.4)*70;e.y=-20+t*v*.8}
 else if(e.move===2){e.x=e.x0;e.y=t<1.5?-20+t*e.y0/1.5:e.y0-20+(t<4?0:(t-4)*140)}
 else if(e.move===3){e.x=e.x0+(t>1.2?(t-1.2)*(e.x0<180?90:-90):0);e.y=-20+Math.min(t,1.2)*150+Math.max(0,t-1.2)*40}
 else{const d=e.x0<0?1:-1;e.x=e.x0+d*t*v*1.2;e.y=e.y0+Math.sin(t*2)*50}}
function fireE(e){const c=`hsl(${e.hue},100%,65%)`,sp=90+level()*90,a=aim(e.x,e.y),p=e.pat,m=1+Math.floor(level()*3);
 const ring=(n,o)=>{for(let k=0;k<n;k++)shootE(e.x,e.y,o+k*TAU/n,sp*.8,c)};
 if(p===0)shootE(e.x,e.y,a,sp,c);
 else if(p===1)for(let k=-m;k<=m;k++)shootE(e.x,e.y,a+k*.22,sp,c);
 else if(p===2)ring(6+m*2,e.t);
 else if(p===3)for(let k=0;k<=m;k++)shootE(e.x,e.y,a,sp*(.8+k*.2),c);
 else if(p===4)for(let k=-1;k<=1;k++)shootE(e.x,e.y,Math.PI/2+k*.4,sp,c,5);
 else if(p===5){shootE(e.x,e.y,a-.12,sp,c);shootE(e.x,e.y,a+.12,sp,c)}
 else if(p===6)ring(4+m,e.t*2);
 else if(p===7)shootE(e.x,e.y,a,sp*.5,c,9);
 else if(p===8)for(let k=0;k<3+m;k++)shootE(e.x,e.y,Math.PI/2+(G.r()-.5)*1.6,sp*(.6+G.r()*.6),c,3);
 else for(let k=0;k<4;k++)shootE(e.x,e.y,k*TAU/4+e.t,sp,c);
 if(e.big)ring(10+m*3,e.t)}
function spawnBoss(){const i=G.i,r=rng(i*31+5),final=i===49,size=final?95:42+i*.7+(i%5===4?14:0);
 const nP=2+(i%3)*2,pods=[];const hp=(550+i*130)*(final?1.6:1);
 for(let k=0;k<nP;k++){const side=k%2?1:-1,row=Math.floor(k/2);pods.push({ox:side*(size*.85+row*8),oy:-10+row*24,hp:hp*.09,r:13+i*.1,dead:false})}
 // ボスごとに違う3つの攻撃
 const a=i%12,b=(a+1+i%5+Math.floor(i/12))%12,c=(b+3+i%7)%12,pats=[a,b,c===a?(c+1)%12:c];
 const pts=[];const n=4+i%5;for(let k=0;k<n;k++)pts.push([ .25+r()*.75,-.75+1.5*k/(n-1)]);
 G.boss={x:W/2,y:-120,t:0,hp,max:hp,size,pods,pats,pts,hue:(i*67)%360,cd:2,spin:0,ph:0,form:1,forms:final?3:(i%10===9?2:1),tx:W/2,gim:gimmickOf(i),time:0};
 G.msg=bossName(i);G.msgT=3;G.warn=2.6;Snd.play(G.sys,true)}
function bossFire(B,dt){B.cd-=dt;B.spin+=dt;if(B.cd>0)return;const i=G.i,d=DIFF[S.diff],L=level(),sp=85+L*85,p=B.pats[B.ph%3],x=B.x,y=B.y,c=`hsl(${(B.hue+p*30)%360},100%,66%)`,c2=`hsl(${(B.hue+180)%360},100%,70%)`;
 let cd=1;const k0=Math.floor(B.spin*10),ring=(n,o,s,col,r=4,ex)=>{for(let k=0;k<n;k++)shootE(x,y,o+k*TAU/n,s,col,r,ex&&Object.assign({},ex))};
 const n=Math.floor(10+L*16+B.form*2);
 switch(p){
  case 0:ring(n,B.spin,sp,c);cd=.8;break;
  case 1:for(let k=0;k<2+Math.floor(L*3);k++)shootE(x,y,B.spin*2.6+k*TAU/(2+Math.floor(L*3)),sp,c);cd=.07;break;
  case 2:for(let k=-3;k<=3;k++)shootE(x,y,aim(x,y)+k*.17,sp*1.15,c,5);cd=.8;break;
  case 3:ring(n/2,B.spin,sp,c);ring(n/2,-B.spin,sp*.65,c2,5);cd=.9;break;
  case 4:for(let k=0;k<3;k++)shootE(G.r()*W,-8,Math.PI/2+(G.r()-.5)*.4,sp*(.5+G.r()*.7),c,3+G.r()*3);cd=.18-L*.07;break;
  case 5:for(const s of[-1,1])for(let k=0;k<4;k++)shootE(x+s*B.size,y,Math.PI/2+s*Math.sin(B.spin*1.5)*.7+(k-1.5)*.14,sp,c);cd=.32;break;
  case 6:ring(n,B.spin,sp*.45,c,4,{acc:45});cd=1.1;break;
  case 7:for(let k=0;k<6;k++)shootE(x,y,aim(x,y),sp*(.7+k*.12),c,4);ring(8,B.spin,sp*.6,c2);cd=1.2;break;
  case 8:ring(n*.7,0,sp*.7,c,4,{curve:(k0%2?1:-1)*.6});cd=.7;break;
  case 9:{const gap=40+G.r()*280;for(let q=8;q<W;q+=22)if(Math.abs(q-gap)>36)shootE(q,0,Math.PI/2,sp*.7,c,6);cd=1.4;break}
  case 10:ring(8,B.spin*.5,sp*.55,c,10);for(let k=-1;k<=1;k++)shootE(x,y,aim(x,y)+k*.1,sp*1.4,c2,3);cd=.9;break;
  case 11:for(let k=0;k<5;k++){const a=B.spin*1.7+k*TAU/5;shootE(x+Math.cos(a)*B.size,y+Math.sin(a)*B.size*.6,a+1.7,sp*.75,c)}cd=.14;break}
 for(const q of B.pods)if(!q.dead&&G.r()<.25*Math.min(1,cd*2))shootE(x+q.ox,y+q.oy,aim(x+q.ox,y+q.oy),sp,c2,4);
 if(B.gim===5&&G.r()<cd*.8)for(const s of[0,W])shootE(s,G.r()*H*.6,s?Math.PI-.2:.2,55,c2,5);
 B.cd=cd/d.rate/(1+(B.form-1)*.15)}
const boom=(x,y,c,n=12,sp=140)=>{for(let k=0;k<n&&G.fx.length<400;k++){const a=Math.random()*TAU,v=Math.random()*sp;G.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.3+Math.random()*.5,c})}};
const earn=v=>{G.earn+=Math.round(v*DIFF[S.diff].pay)};
function hurt(){if(G.inv>0||G.god>0)return false;
 if(G.barrier>0){G.barrier--;G.inv=.25;Snd.se('graze');return true}
 G.hp--;G.pow=Math.max(0,G.pow-1);G.flash=.15;G.inv=2.2;G.shake=.4;Snd.se('hurt');boom(G.x,G.y,'#fff',30,220);
 for(const b of G.eb)if(Math.hypot(b.x-G.x,b.y-G.y)<90)b.dead=true;
 if(G.hp<=0)over();return true}
function over(){S.money+=G.earn;S.pow=0;save();Snd.stop();const i=G.i,e=G.earn;
 screen(`<h1>撃墜された</h1><p>第${i+1}面。稼いだ <span class="money">${e} G</span> は持ち帰れます。</p>${btn('again','もう一度出撃')}${btn('shop','強化する')}${btn('t','タイトルへ')}`,
 {again:()=>begin(i),shop:()=>shop(()=>brief(i)),t:title})}
function win(){const i=G.i,bonus=Math.round((600+i*120)*DIFF[S.diff].pay),total=G.earn+bonus,used=G.used;
 S.money+=total;S.pow=G.pow;S.max=Math.min(49,Math.max(S.max,i+1));S.suspend=i<49?i+1:null;if(S.diff===2&&!S.hard.includes(i))S.hard.push(i);if(i===49)S.clear=true;if(!G.bombed&&!S.nb.includes(i))S.nb.push(i);save();Snd.stop();
 const k=i%5,after=k===4?STORY[Math.floor(i/5)][1]:`${bossName(i)}を撃破。上昇して次の惑星へ向かう。`;
 if(i===49)return ending();
 screen(`<h1>ステージクリア</h1><p>${after}</p><p class="money">獲得 ${total} G（かすり ${G.graze}回）</p>${G.bombed?'':'<p>ノーボム達成！</p>'}${k===4?'<p>チェックポイント到達。次の星系へ。</p>':''}
 ${btn('next','次の惑星へ')}${btn('shop','格納庫・ショップ')}${btn('t','中断してタイトルへ')}`,{next:()=>brief(i+1),shop:()=>shop(()=>brief(i+1)),t:title})}
function ending(){const full=S.hard.length>=50;
 screen(`<h1>THE END</h1><p>${STORY[9][1]}</p><p>オメガは静かに言った。「もう、守らなくていいのですね」</p><p>閉ざされていた50の星に、朝が来る。あなたは輪の外へ、母星へと帰っていく。</p>
 ${S.diff===2?`<h2>特別エピローグ</h2><p>母星の滑走路に、見覚えのある機体が並んでいた。何度もやり直した「これまでのあなた」たちが、翼を振って見送る。</p>${full?'<p>★全50面ハード制覇。真の星渡り★</p>':''}`:'<p class="sm">ハードで最終面をクリアすると、続きがあります。</p>'}
 ${btn('t','タイトルへ')}`,{t:title})}
function bomb(){if(mode!=='play'||S.bombs[S.bomb]<=0||G.laser>0||G.god>0)return;S.bombs[S.bomb]--;G.used++;G.bombed++;save();Snd.se('big');G.shake=.5;G.flash=.22;G.cut=1.1;G.blast={id:S.bomb,t:0,x:G.x,y:G.y};
 if(S.bomb===0){G.eb=[];for(const e of G.en)e.hp-=80;if(G.boss)damage(G.boss.max*.08);G.inv=Math.max(G.inv,1.5);boom(W/2,H/2,'#fff',200,400)}
 else if(S.bomb===1){G.laser=3;G.inv=Math.max(G.inv,3)}else G.god=6}
function barrier(){if(mode!=='play'||S.bar<=0||G.barrier>0)return;S.bar--;G.used++;save();G.barrier=BAR_HITS[S.barLv];G.barT=12;Snd.se('buy')}
function damage(d){const B=G.boss;if(!B||B.t<2)return;B.hp-=d}
function fire(){const w=G.w,lv=(S.weapons[w]||1)+G.pow,x=G.x,y=G.y-16,P=(o)=>G.pb.push(Object.assign({x,y,vx:0,vy:-620,d:3,r:3,w},o));let cd=.09;
 if(w===0){for(let k=0;k<lv+1;k++)P({x:x+(k-lv/2)*9,d:2.6})}
 else if(w===1){for(let k=-lv-1;k<=lv+1;k++)P({vx:k*75,vy:-540,d:2});cd=.13}
 else if(w===2){}// レーザーは途切れない光線。当たり判定はbeam()
 else if(w===3){for(let k=0;k<1+lv;k++)P({vx:(k-lv/2)*130,vy:-260,d:4,home:true});cd=.17}
 else if(w===4){P({vy:-380,d:22+lv*10,r:8+lv,splash:40+lv*8});cd=.34}
 else{for(let k=0;k<2;k++)P({d:4+lv*1.3,r:6+lv*1.5,wave:k?1:-1,x0:x,t:0,vy:-480});cd=.12}
 G.cd=cd}
// 光の玉（天帝・白夜・暁）。本体の武器と別に、敵を追う弾を撃つ
const ORBS={4:[15,-8,'#ffd050'],6:[13,-11,'#ffaa40'],9:[14.5,-5,'#ff9640']};
function orbFire(){const o=ORBS[S.body];if(!o)return;const lv=1+G.pow;
 for(const s of[-1,1])G.pb.push({x:G.x+s*o[0],y:G.y+o[1],vx:s*140,vy:-420,d:2+lv*.8,r:3,w:0,home:true});G.ocd=.28-lv*.02}
const beamW=()=>5+((S.weapons[2]||1)+G.pow)*2;
function beam(dt){const h=beamW(),dps=85+((S.weapons[2]||1)+G.pow)*38,x=G.x,top=G.y-18,d=dps*dt;
 for(const e of G.en)if(e.t>0&&e.y<top&&Math.abs(e.x-x)<e.r+h){e.hp-=d;e.flash=.05;if(Math.random()<.3)boom(x,e.y+e.r*.5,'#bdf',1,90)}
 const q=G.boss;if(!q||q.t<=2)return;let hit=null;
 for(const o of q.pods)if(!o.dead&&q.y+o.oy<top&&Math.abs(q.x+o.ox-x)<o.r+h){o.hp-=d;damage(d*.3);hit=q.y+o.oy;if(o.hp<=0){o.dead=true;Snd.se('boom');explode(q.x+o.ox,q.y+o.oy,1.8,'#fa4');earn(80+G.i*8)}}
 if(q.y<top&&Math.abs(q.x-x)<q.size*.7+h){damage(d);hit=q.y+q.size*.4}
 if(hit!==null&&Math.random()<.5)boom(x,hit,'#bdf',2,110)}
function beamDraw(){const h=beamW()*(1+Math.sin(G.t*40)*.12),x=G.x,y=G.y-18;
 const t=tierOf(2),base=['60,90,255','140,70,255','255,60,150'][t];
 for(const[w,c]of[[h*(2.6+t*.5),`rgba(${base},.25)`],[h*1.5,`rgba(${base},.6)`],[h*.8,'rgba(200,225,255,.92)'],[h*.35,'#fff']]){g.fillStyle=c;g.fillRect(x-w/2,0,w,y)}
 g.fillStyle='rgba(255,255,255,.7)';for(let k=0;k<8;k++){const v=y-((G.t*900+k*97)%Math.max(1,y));g.fillRect(x+Math.sin(k*5+G.t*30)*h*.9,v,1.5,18)}
 if(t>=1){g.lineWidth=2;for(const d of[0,Math.PI]){g.strokeStyle='rgba(225,200,255,.9)';g.beginPath();for(let v=y;v>-12;v-=10){const a=x+Math.sin(v*.05+G.t*24+d)*h*1.25;v===y?g.moveTo(a,v):g.lineTo(a,v)}g.stroke()}}
 if(t===2){g.lineWidth=1.5;g.strokeStyle='rgba(255,240,160,.95)';for(const d of[-1,1]){g.beginPath();g.moveTo(x,y);for(let v=y;v>0;v-=30)g.lineTo(x+d*h*(1.2+Math.random()*1.4),v-15);g.stroke()}}
 circ(x,y,h*(1.1+t*.35),`rgba(${base},.8)`);circ(x,y,h*.55,'#fff')}
const keys={};
// 爆発：火球＋衝撃波＋火花＋破片
function explode(x,y,z,c){if(G.fx.length>500)return;
 G.fx.push({k:'fire',x,y,vx:0,vy:0,l:.38,max:.38,R:20*z});G.fx.push({k:'ring',x,y,vx:0,vy:0,l:.3,max:.3,R:34*z,c});
 for(let n=0;n<4*z;n++){const a=Math.random()*TAU,v=20+Math.random()*60*z;G.fx.push({k:'fire',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.3+Math.random()*.25,max:.55,R:7*z})}
 boom(x,y,c,8*z,200);boom(x,y,'#fff2b0',6*z,260)}
function update(dt){G.flash-=dt;if(G.cut>0){G.cut-=dt;if(G.cut>.6)dt*=.25}
 if(G.blast){const b=G.blast,n=b.t;b.t+=dt;if(b.id===0&&b.t<1&&Math.floor(n*14)!==Math.floor(b.t*14)){explode(30+Math.random()*300,60+Math.random()*420,1.4+Math.random(),'#fc6');Snd.se('boom')}if(b.t>[1.4,3,6][b.id])G.blast=null}G.warn-=dt;const B=()=>G.boss,d=DIFF[S.diff];G.t+=dt;G.inv-=dt;G.god-=dt;G.laser-=dt;G.msgT-=dt;G.shake-=dt;if(G.barrier>0&&(G.barT-=dt)<=0)G.barrier=0;
 const spd=WINGS[S.wing].s*230*dt;G.x+=((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*spd;G.y+=((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0))*spd;
 if(G.boss){if(G.boss.gim===2)G.x+=Math.sin(G.t*.8)*38*dt;if(G.boss.gim===3){G.x+=Math.sign(G.boss.x-G.x)*18*dt;G.y-=14*dt}}
 G.x=Math.max(8,Math.min(W-8,G.x));G.y=Math.max(30,Math.min(H-12,G.y));
 {const dx=G.x-(G.px??G.x);G.px=G.x;G.bank=(G.bank||0)+(Math.max(-1,Math.min(1,dx/dt/170))-(G.bank||0))*Math.min(1,dt*9)}
 if(G.end>0){G.end-=dt;G.y-=380*dt;if(G.end<=0)win();return}
 if((G.cd-=dt)<=0)fire();
 if((G.ocd=(G.ocd||0)-dt)<=0)orbFire();
 if(G.w===2)beam(dt);
 const phase=G.t<32?0:G.t<64?1:2;if(phase!==G.phase&&!G.boss){if(G.phase!==undefined){G.msg=phase===1?'大気圏に突入':`${TERRAIN[(G.i+G.sys)%5]}の地表へ`;G.msgT=3}G.phase=phase}
 if(G.t<WAVE_END){if(G.t>G.next){spawnWave();G.next=G.t+Math.max(1.3,2.8-level()*1.4)/Math.sqrt(d.rate)}}
 else if(!G.boss&&(!G.en.length||G.t>WAVE_END+6))spawnBoss();
 if(G.t>=64&&G.t<WAVE_END&&(G.gnd-=dt)<=0){G.gnd=Math.max(1.4,3-level()*1.5);const x=30+G.r()*300;G.en.push({ground:true,shape:G.r()<.5?0:1,pat:G.r()<.6?0:1,t:0,x,x0:x,y:-24,hp:8*(1+level()*5),r:16,cd:1,hue:35,big:false,move:0})}
 for(const e of G.en){e.t+=dt;if(e.t<0)continue;e.flash-=dt;if(e.ground)e.y+=60*dt;else moveE(e);if((e.cd-=dt)<=0&&e.y>0&&e.y<H*.6){fireE(e);e.cd=(e.ground?2.4:2-level()*.8)/d.rate}
  if(!e.ground&&Math.hypot(e.x-G.x,e.y-G.y)<e.r*.6)hurt();if(mode!=='play')return}
 const b=G.boss;
 if(b){b.t+=dt;b.time+=dt;
  if(b.t<2)b.y=-120+b.t*125;else{
   if(b.gim===6){if((b.tp=(b.tp||0)+dt)>3){boom(b.x,b.y,'#8cf');b.x=70+G.r()*220;b.tx=b.x;b.tp=0}}
   else{if(Math.abs(b.x-b.tx)<4)b.tx=70+G.r()*220;b.x+=Math.sign(b.tx-b.x)*(25+G.i*.6)*dt}
   b.y=130+Math.sin(b.t*.9)*18;b.ph=Math.floor((b.time%27)/9);bossFire(b,dt*(b.gim===8?1+Math.sin(b.t*1.3)*.5:1))}
  if(Math.hypot(b.x-G.x,b.y-G.y)<b.size*.5)hurt();if(mode!=='play')return;
  if(G.laser>0&&Math.abs(G.x-b.x)<b.size*.6+20)damage((180+G.i*14)*dt)}
 if(G.laser>0){G.eb=G.eb.filter(q=>!(Math.abs(q.x-G.x)<34&&q.y<G.y));for(const e of G.en)if(Math.abs(e.x-G.x)<34&&e.y<G.y)e.hp-=260*dt}
 for(const p of G.pb){
  if(p.home){const t=G.boss||G.en.find(e=>e.y>0&&e.hp>0&&e.y<G.y);if(t){const a=Math.atan2(t.y-p.y,t.x-p.x);p.vx+=(Math.cos(a)*520-p.vx)*dt*7;p.vy+=(Math.sin(a)*520-p.vy)*dt*7}}
  p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.wave){p.t+=dt;p.x=p.x0+Math.sin(p.t*14)*p.wave*38}
  if(p.y<-20||p.x<-20||p.x>W+20||p.y>H+20){p.dead=true;continue}
  for(const e of G.en)if(!p.dead&&e.t>0&&e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<e.r+p.r){if(p.hitE===e)continue;e.hp-=p.d;e.flash=.05;boom(p.x,p.y,'#ffc',2,110);p.hitE=e;if(p.splash){for(const o of G.en)if(o!==e&&Math.hypot(o.x-p.x,o.y-p.y)<p.splash)o.hp-=p.d*.6;boom(p.x,p.y,'#f6d',8)}if(!p.pierce)p.dead=true}
  const q=G.boss;if(q&&!p.dead&&q.t>2){let hit=false;for(const o of q.pods)if(!o.dead&&Math.hypot(q.x+o.ox-p.x,q.y+o.oy-p.y)<o.r+p.r){o.hp-=p.d;hit=true;damage(p.d*.3);if(o.hp<=0){o.dead=true;Snd.se('boom');explode(q.x+o.ox,q.y+o.oy,1.8,'#fa4');earn(80+G.i*8)}break}
   if(!hit&&Math.hypot(q.x-p.x,q.y-p.y)<q.size*.7+p.r){damage(p.d);hit=true}if(hit){p.dead=true;if(Math.random()<.3)boom(p.x,p.y,'#ff8',2,60)}}}
 G.pb=G.pb.filter(p=>!p.dead);
 for(const e of G.en)if(e.hp<=0&&!e.dead){e.dead=true;Snd.se('boom');explode(e.x,e.y,e.big?2.2:1,`hsl(${e.hue},100%,65%)`);earn((e.big?60:10)+G.i);if(e.big)G.shake=.25;G.kills++;
  const drop=(k,x)=>G.items.push({k,x,y:e.y,vx:(Math.random()-.5)*70,vy:-90,t:0});
  if(G.kills%35===12&&G.pow<4)drop('P',e.x);else if(G.kills%55===40)drop('B',e.x);else for(let k=0;k<(e.big?5:G.r()<.4?1:0);k++)drop('c',e.x+(k-2)*6)}
 G.en=G.en.filter(e=>!e.dead&&!(e.t>1&&(e.y>H+40||e.y<-60||e.x<-60||e.x>W+60))&&e.t<14);
 for(const it of G.items){it.t+=dt;const dx=G.x-it.x,dy=G.y-it.y,dist=Math.hypot(dx,dy);
  if(dist<70||G.end>0){it.x+=dx/dist*380*dt;it.y+=dy/dist*380*dt}else{it.x+=it.vx*dt;it.y+=it.vy*dt;it.vy=Math.min(75,it.vy+180*dt);if(it.x<12||it.x>W-12)it.vx*=-1}
  if(dist<18){it.dead=true;if(it.k==='P'){G.pow=Math.min(4,G.pow+1);G.msg='POWER UP';G.msgT=1}else if(it.k==='B'){S.bombs[S.bomb]=Math.min(9,S.bombs[S.bomb]+1);save()}else earn(15+G.i*2);Snd.se(it.k==='c'?'graze':'buy')}}
 G.items=G.items.filter(it=>!it.dead&&it.y<H+20);
 if(b&&b.hp<=0){Snd.se('big');for(let k=0;k<9;k++)explode(b.x+(Math.random()-.5)*b.size*2,b.y+(Math.random()-.5)*b.size*1.6,1.4+Math.random()*1.6,'#fc6');boom(b.x,b.y,'#fc6',120,320);G.flash=.35;G.shake=1;G.eb=[];
  if(b.form<b.forms){b.form++;b.hp=b.max;b.pats=b.pats.map(p=>(p+4)%12);b.time=0;b.t=2;b.cd=2;for(const o of b.pods){o.dead=false;o.hp=b.max*.09}b.size*=.92;G.msg=`第${b.form}形態`;G.msgT=2.5}
  else{earn(400+G.i*60);G.boss=null;G.en=[];G.end=3;G.god=9;G.msg='撃破！ 宇宙へ上昇';G.msgT=3}}
 const R=BODIES[S.body].r;
 for(const q of G.eb){if(q.acc){const v=Math.hypot(q.vx,q.vy),k=(v+q.acc*dt)/v;q.vx*=k;q.vy*=k}
  if(q.curve){const c=Math.cos(q.curve*dt),s=Math.sin(q.curve*dt),vx=q.vx*c-q.vy*s;q.vy=q.vx*s+q.vy*c;q.vx=vx;if((q.age=(q.age||0)+dt)>2)q.curve=0}
  if(G.boss&&G.boss.gim===4){q.vx*=1+dt*.15;q.vy*=1+dt*.15}
  q.x+=q.vx*dt;q.y+=q.vy*dt;
  if(G.boss&&G.boss.gim===9&&!q.bounced&&(q.x<0||q.x>W)){q.vx*=-1;q.bounced=true}
  if(q.x<-20||q.x>W+20||q.y<-30||q.y>H+20){q.dead=true;continue}
  const dist=Math.hypot(q.x-G.x,q.y-G.y);
  if(G.barrier>0&&dist<26+q.r){if(hurt()){q.dead=true;if(S.barLv===4)G.pb.push({x:q.x,y:q.y,vx:0,vy:-600,d:20,r:4,w:0})}}
  else if(dist<R+q.r*.6){if(hurt())q.dead=true;if(mode!=='play')return}
  else if(!q.g&&dist<q.r+16){q.g=true;G.graze++;earn(3+Math.floor(G.i/10));Snd.se('graze')}}
 G.eb=G.eb.filter(q=>!q.dead);
 for(const f of G.fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.l-=dt}G.fx=G.fx.filter(f=>f.l>0)}
/* ---------- 描画 ---------- */
function poly(pts,fill,stroke){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=1.5;g.stroke()}}
const mirror=half=>half.concat(half.slice().reverse().map(p=>[-p[0],p[1]]));
const circ=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
// 左右の面を明暗に塗り分け、傾きで幅を変えて立体に見せる
function solid(half,hi,lo,edge,bank){for(const side of[-1,1]){const k=1-bank*side*.45,p=half.map(q=>[q[0]*side*k,q[1]-q[0]*side*bank*.28]);poly(p,side<0?hi:lo,edge)}}
function grad(x0,x1,a,b){const gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,a);gr.addColorStop(1,b);return gr}
function ship(x,y,body,wing,bank=0){g.save();g.translate(x,y);
 for(const j of[-5,5]){const L=9+Math.random()*8;poly([[j-3,22],[j+3,22],[j,25+L]],'rgba(80,160,255,.75)');poly([[j-1.3,22],[j+1.3,22],[j,23+L*.6]],'#fff')}
 const im=ART_TOP[body];if(im.complete)g.drawImage(im,(bank<-.3?0:bank>.3?2:1)*132,wing*156,132,156,-33,-42,66,78);g.restore()}
// 敵とボスは立体モデルから描き出した画像
function foe(row,col,w,flash){if(!ART_FOE.complete)return;g.drawImage(ART_FOE,col*96,row*96,96,96,-w/2,-w/2,w,w);if(flash){g.globalCompositeOperation='lighter';g.drawImage(ART_FOE,col*96,row*96,96,96,-w/2,-w/2,w,w);g.globalCompositeOperation='source-over'}}
function enemyDraw(e){const r=e.r,hit=e.flash>0,col=Math.round(e.hue/45)%8;g.save();g.translate(e.x,e.y);
 if(e.ground){foe(e.shape===0?5:6,col,44,hit);g.rotate(Math.atan2(G.y-e.y,G.x-e.x));g.fillStyle='#20242e';g.fillRect(3,-3,20,6);g.fillStyle='#aab4c8';g.fillRect(3,-3,20,2);circ(0,0,7,hit?'#fff':'#8f9268');circ(-2,-2,2.5,'#fff2b0');g.restore();return}
 const s=e.shape%5;if(s===3)g.rotate(e.t*1.5);else g.scale(1-Math.abs(Math.sin(e.t*2.4))*(e.move===1||e.move===4?.25:.05),1);
 if(s!==2&&s!==3)for(const x of[-r*.18,r*.18]){const L=r*.4+Math.random()*r*.4;poly([[x-2.5,-r*.8],[x+2.5,-r*.8],[x,-r*.8-L]],'rgba(255,150,60,.85)')}
 foe(s,col,r*3,hit);
 if(s===2){g.rotate(G.t*22);g.strokeStyle='rgba(230,240,255,.55)';g.lineWidth=2.5;g.beginPath();g.moveTo(-r*1.3,0);g.lineTo(r*1.3,0);g.moveTo(0,-r*1.3);g.lineTo(0,r*1.3);g.stroke();circ(0,0,r*.16,'#ddd')}
 g.restore()}
function bossDraw(B){const c=`hsl(${B.hue},90%,62%)`,z=B.size,i=G.i,im=ART_BOSS[Math.floor(i/5)],w=z*3.8;g.save();g.translate(B.x,B.y);
 for(const o of B.pods){g.strokeStyle='#11182a';g.lineWidth=7;g.beginPath();g.moveTo(0,0);g.lineTo(o.ox,o.oy);g.stroke();g.strokeStyle=c;g.lineWidth=1.5;g.stroke()}
 if(im.complete)g.drawImage(im,(i%5)*384,0,384,384,-w/2,-w/2,w,w);
 for(const o of B.pods)if(!o.dead){g.save();g.translate(o.ox,o.oy);foe(6,0,o.r*2.6,false);g.rotate(Math.atan2(G.y-B.y-o.oy,G.x-B.x-o.ox));g.fillStyle='#20242e';g.fillRect(2,-3,o.r+6,6);g.restore();g.save();g.translate(o.ox,o.oy);circ(0,0,4+Math.sin(G.t*8),c);circ(0,0,2,'#fff');g.restore()}
 g.globalCompositeOperation='lighter';circ(0,0,z*.09+Math.sin(G.t*6)*2,`hsla(${B.hue},100%,70%,.7)`);g.restore()}
const stars=Array.from({length:90},(_,k)=>{const r=rng(k+1);return[r()*W,r()*H,r()*1.6+.3]});
// 奥行き：画面の上ほど遠い。x,yは地面の座標、hは高さ
const depth=y=>.42+.78*Math.max(0,y)/H;
const pr=(x,y,h=0)=>{const k=depth(y);return[W/2+(x-W/2)*k*1.25,y-h*k]};
// 重い下地は1回だけ描いて使い回す（星雲・地面の模様）
const layers={};
function layer(kind,hue,seed){const key=kind+hue+'-'+seed;if(layers[key])return layers[key];
 const c=document.createElement('canvas');c.width=480;c.height=960;const x=c.getContext('2d'),r=rng(seed*17+hue);
 const blob=(px,py,R,col,a)=>{for(const dy of[-960,0,960]){const gr=x.createRadialGradient(px,py+dy,0,px,py+dy,R);gr.addColorStop(0,`hsla(${col},${a})`);gr.addColorStop(1,`hsla(${col},0)`);x.fillStyle=gr;x.fillRect(px-R,py+dy-R,R*2,R*2)}};
 if(kind==='space'){for(let k=0;k<26;k++){const t=r();blob(t*480+(r()-.5)*160,(1-t)*960+(r()-.5)*200,50+r()*130,`${(hue+[0,80,170][k%3])%360},95%,55%`,.3)}
  for(let k=0;k<700;k++){const t=r(),near=k<400;x.fillStyle=`hsla(${(hue+r()*120)%360},70%,${70+r()*25}%,${.25+r()*.55})`;x.fillRect(near?t*480+(r()-.5)*130:r()*480,near?(1-t)*960+(r()-.5)*150:r()*960,r()<.04?2.5:1,r()<.04?2.5:1)}}
 else{for(let k=0;k<60;k++)blob(r()*480,r()*960,30+r()*90,`${(hue+(r()-.5)*110+360)%360},80%,${28+r()*22}%`,.7);
  for(let k=0;k<2200;k++){x.fillStyle=`hsla(${hue},40%,${25+r()*30}%,.35)`;x.fillRect(r()*480,r()*960,2,2)}}
 return layers[key]=c}
function scroll(img,speed,alpha=1){const y=(G.t*speed)%960;g.globalAlpha=alpha;g.drawImage(img,-60,y-960);g.drawImage(img,-60,y);g.globalAlpha=1}
function spaceDecor(hue,cam){const t=G.t,i=G.i;scroll(layer('space',hue,G.sys),14);
 const r=rng(i*29+11);
 // 宇宙ステーション
 {const y=((t*26+r()*900)%1100)-200,x=40+r()*90;g.save();g.translate(x,y);g.rotate(t*.12);g.strokeStyle=`hsl(${hue},35%,34%)`;g.lineWidth=5;g.beginPath();g.arc(0,0,44,0,TAU);g.stroke();g.lineWidth=2;for(let k=0;k<6;k++){g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(k*TAU/6)*44,Math.sin(k*TAU/6)*44);g.stroke();circ(Math.cos(k*TAU/6+.5)*44,Math.sin(k*TAU/6+.5)*44,1.8,(Math.floor(t*2)+k)%3?'#fc6':'#fff')}circ(0,0,13,`hsl(${hue},30%,24%)`);g.restore();g.lineWidth=1}
 // 小惑星
 for(let k=0;k<12;k++){const z=.4+r()*1.1,x=r()*W,y=((r()*900+t*z*48)%760)-60,R=(5+r()*13)*z;g.save();g.translate(x-cam*z*.5,y);g.rotate(t*(r()-.5));const p=[];for(let q=0;q<8;q++){const m=R*(.7+r()*.4);p.push([Math.cos(q*TAU/8)*m,Math.sin(q*TAU/8)*m])}
  poly(p,`hsl(${hue},16%,${9+z*7}%)`,`hsl(${hue},22%,${20+z*7}%)`);circ(-R*.25,-R*.2,R*.22,'rgba(0,0,0,.35)');g.restore()}
 // 遠くを行く艦隊
 g.fillStyle=`hsl(${hue},30%,30%)`;for(let k=0;k<5;k++){const x=280+((k%2)*2-1)*k*9,y=((t*9+k*14)%800)-80;g.fillRect(x,y,4,16);circ(x+2,y-1,1.6,'#6cf')}}
function groundDecor(hue,terr){const t=G.t;scroll(layer('ground',hue,G.i%5),60);
 // 川・道路と、流れる灯り
 for(const[base,amp,water]of[[-10,46,terr!==3&&terr!==2],[330,34,false]]){const at=y=>base+120+Math.sin((y-t*60)*.012)*amp;const pts=[];for(let y=-20;y<=H+20;y+=30)pts.push([at(y),y]);
  g.beginPath();pts.forEach(([x,y],k)=>k?g.lineTo(...pr(x,y)):g.moveTo(...pr(x,y)));g.strokeStyle=water?'rgba(50,140,220,.35)':'rgba(120,130,160,.28)';g.lineWidth=water?26:13;g.stroke();g.lineWidth=1;
  for(let k=0;k<9;k++){const y=(k*83+t*(water?75:150))%(H+40)-20,[a,b]=pr(at(y)+(k%2?3:-3),y);circ(a,b,2*depth(y),water?'rgba(150,220,255,.55)':'rgba(255,190,90,.75)')}}
 // 細かい建物・岩と灯り
 const r=rng(G.i*41+9);for(let k=0;k<90;k++){const x=r()*600-120,y=((r()*900+t*60)%860)-120,sz=4+r()*9,[a,b]=pr(x,y),d=depth(y);g.fillStyle=`hsl(${(hue+k%5*22)%360},60%,${20+r()*20}%)`;g.fillRect(a,b-sz*d,sz*d,sz*d);if(k%4===0){g.fillStyle=k%8?'rgba(255,200,100,.7)':'rgba(120,220,255,.7)';g.fillRect(a+2,b-sz*d+2,2,2)}}}
function background(){const i=G.i,t=G.t,terr=(i+G.sys)%5,ph=G.end>0?0:t<32?0:t<64?1:2,cam=(G.x-W/2)*.08,hue=ph===2?([208,95,28,275,150][terr]+G.sys*5)%360:(G.sys*36+(i%5)*9+200)%360;
 const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#02030a');sky.addColorStop(1,ph?`hsl(${hue},75%,24%)`:'#10143a');g.fillStyle=sky;g.fillRect(0,0,W,H);
 g.save();g.translate(-cam,0);
 if(ph===0)spaceDecor(hue,cam);else if(ph===1)scroll(layer('space',hue,G.sys),8,.45);else groundDecor(hue,terr);
 if(ph<2)for(const s of stars){const y=(s[1]+t*s[2]*s[2]*55)%H;g.fillStyle=s[2]>1.3?'#cfe':'#567';g.fillRect(s[0]-cam*s[2]*.4,y,s[2]*.8,ph?s[2]*7:s[2]*1.6)}
 if(ph===0){const R=70+t*7,x=W*.72,y=-R*.35+t*7,gr=g.createRadialGradient(x-R*.35,y+R*.35,R*.1,x,y,R);gr.addColorStop(0,`hsl(${hue},85%,50%)`);gr.addColorStop(.7,`hsl(${(hue+40)%360},75%,24%)`);gr.addColorStop(1,'#03040c');circ(x,y,R,gr);
  g.strokeStyle=`hsla(${hue},90%,70%,.35)`;g.lineWidth=3;g.beginPath();g.arc(x,y,R,0,TAU);g.stroke();g.lineWidth=1;g.beginPath();g.ellipse(x,y,R*1.5,R*.32,-.35,0,TAU);g.stroke()}
 if(ph===1){for(let k=0;k<16;k++){const sp=40+(k%4)*35,y=(k*97+t*sp)%(H+200)-100,d=depth(y);g.fillStyle=`hsla(${(hue+k*14)%360},70%,${60+(k%4)*8}%,.14)`;const[x]=pr((k*131)%W,y);for(let q=0;q<3;q++){g.beginPath();g.ellipse(x+(q-1)*40*d,y-(q%2)*14*d,62*d,24*d,0,0,TAU);g.fill()}}}
 if(ph===2){const off=t*60,line=`hsl(${hue},85%,45%)`;
  g.strokeStyle=`hsla(${hue},70%,45%,.16)`;g.lineWidth=1;
  for(let x=-240;x<=600;x+=60){g.beginPath();g.moveTo(...pr(x,0));g.lineTo(...pr(x,H));g.stroke()}
  for(let k=0;k<14;k++){const y=(k*50+off)%700;g.beginPath();g.moveTo(...pr(-240,y));g.lineTo(...pr(600,y));g.stroke()}
  const r=rng(i*13+3),objs=[];for(let k=0;k<44;k++)objs.push({x:r()*560-100,y:((r()*1400+off)%860)-120,s:18+r()*34,h:25+r()*75,c:Math.floor(r()*4)*(terr===3?45:14)});
  objs.sort((a,b)=>a.y-b.y);
  for(const o of objs){const{x,y,s,h}=o,d=depth(y),P=(dx,dy,z)=>pr(x+dx,y+dy,z),face=(l,pts)=>poly(pts,`hsl(${(hue+o.c)%360},62%,${l*1.35+7}%)`,line);
   if(terr===3){const sx=x<W/2?s/2:-s/2,top=h*1.3;
    face(8,[P(sx,-s/2,0),P(sx,s/2,0),P(sx,s/2,top),P(sx,-s/2,top)]);
    face(12,[P(-s/2,s/2,0),P(s/2,s/2,0),P(s/2,s/2,top),P(-s/2,s/2,top)]);
    face(18,[P(-s/2,-s/2,top),P(s/2,-s/2,top),P(s/2,s/2,top),P(-s/2,s/2,top)]);
    g.fillStyle='rgba(255,205,100,.55)';for(let q=1;q<4;q++){const[a,b]=P(-s*.28+(q%2)*s*.35,s/2,top*q/4);g.fillRect(a,b,3*d,3*d)}}
   else if(terr===1||terr===2){const top=terr===1?h*1.2:h*.4,w=terr===2?s*1.6:s;
    face(9,[P(-w,0,0),P(0,s*.6,0),P(0,0,top)]);face(15,[P(0,s*.6,0),P(w,0,0),P(0,0,top)]);
    if(terr===1&&top>75)face(34,[P(-w*.25,0,top*.75),P(0,s*.15,top*.75),P(w*.25,0,top*.75),P(0,0,top)])}
   else if(terr===4){const[a,b]=P(0,0,0),[cx,cy]=P(0,0,h*.55);g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.ellipse(a+9*d,b,s*.6*d,s*.25*d,0,0,TAU);g.fill();
    g.strokeStyle=line;g.lineWidth=3*d;g.beginPath();g.moveTo(a,b);g.lineTo(cx,cy);g.stroke();g.lineWidth=1;circ(cx,cy,s*.5*d,`hsl(${(hue+o.c)%360},65%,24%)`);circ(cx-4*d,cy-4*d,s*.3*d,`hsl(${(hue+o.c)%360},70%,34%)`)}
   else{const[a,b]=P(0,Math.sin(t*2+x)*6,0);g.strokeStyle=`hsla(${hue},80%,60%,${.12+d*.14})`;g.lineWidth=2*d;g.beginPath();g.moveTo(a-s*d,b);g.quadraticCurveTo(a,b-11*d,a+s*d,b);g.stroke()}}
  const fog=g.createLinearGradient(0,0,0,H*.5);fog.addColorStop(0,`hsla(${hue},70%,14%,.85)`);fog.addColorStop(1,`hsla(${hue},70%,14%,0)`);g.fillStyle=fog;g.fillRect(-40,0,W+80,H*.5)}
 // 季節（手前ほど大きく速い）
 if(ph){const se=i%4,col=['rgba(255,150,200,.45)','rgba(120,220,255,.4)','rgba(255,130,40,.45)','rgba(230,240,255,.5)'][se];
  if(se===1){for(let k=0;k<3;k++){const u=(t*.5+k*.33)%1,cx=(k*137+Math.floor(t*.5+k*.33)*83)%W,cy=120+k*140;g.globalAlpha=1-u;for(let q=0;q<12;q++)circ(cx+Math.cos(q*TAU/12)*u*60,cy+Math.sin(q*TAU/12)*u*60,1.5,col)}g.globalAlpha=1}
  else for(let k=0;k<26;k++){const z=1+(k%3)*.6,x=((k*83+Math.sin(t+k)*30)%W+W)%W,y=(k*151+t*(35+z*40))%H;g.fillStyle=col;g.beginPath();g.ellipse(x,y,(se===3?1.3:2.4)*z,1.2*z,se===3?0:t*2+k,0,TAU);g.fill()}}
 g.restore()}
// ボムの演出
function blastDraw(){const b=G.blast;if(!b)return;const t=b.t;g.save();g.globalCompositeOperation='lighter';g.lineCap='round';
 if(b.id===0){ // 全消し：光の柱が放射し、衝撃波が三重に広がる
  const u=Math.min(1,t/1.2);g.translate(b.x,b.y);
  for(let k=0;k<16;k++){const a=k*TAU/16+t*.8,w=.07*(1-u);poly([[0,0],[Math.cos(a-w)*800,Math.sin(a-w)*800],[Math.cos(a+w)*800,Math.sin(a+w)*800]],`rgba(255,200,90,${.4*(1-u)})`)}
  for(let k=0;k<3;k++){const v=Math.max(0,Math.min(1,t*1.3-k*.16));if(!v||v>=1)continue;for(const[w,c]of[[34,'255,90,30'],[16,'255,190,60'],[5,'255,255,230']]){g.strokeStyle=`rgba(${c},${1-v})`;g.lineWidth=w*(1-v*.5);g.beginPath();g.arc(0,0,v*620,0,TAU);g.stroke()}}
  if(t<.5){const R=40+t*220,gr=g.createRadialGradient(0,0,0,0,0,R);gr.addColorStop(0,`rgba(255,255,255,${1-t*2})`);gr.addColorStop(1,'rgba(255,120,30,0)');circ(0,0,R,gr)}}
 else if(b.id===1){ // 極太砲：渦を巻く光の奔流と稲妻
  const x=G.x,y=G.y-30,open=Math.min(1,t*4)*Math.min(1,Math.max(0,(3-t)*3)),w=40*open*(1+Math.sin(t*45)*.08);
  for(const[m,c]of[[2.6,'rgba(120,20,60,.35)'],[1.7,'rgba(255,50,90,.5)'],[1.05,'rgba(255,150,90,.85)'],[.55,'#fff']]){g.fillStyle=c;g.fillRect(x-w*m,0,w*m*2,y)}
  g.lineWidth=3;for(const d of[0,Math.PI]){g.strokeStyle='rgba(255,230,140,.85)';g.beginPath();for(let v=y;v>-20;v-=12){const px=x+Math.sin(v*.045+t*22+d)*w*1.35;v===y?g.moveTo(px,v):g.lineTo(px,v)}g.stroke()}
  g.strokeStyle='rgba(190,220,255,.9)';g.lineWidth=1.5;for(const side of[-1,1]){g.beginPath();g.moveTo(x,y);for(let v=y;v>0;v-=34)g.lineTo(x+side*w*(1.1+Math.random()*1.2),v-17);g.stroke()}
  for(let k=0;k<3;k++){const v=(t*2.4+k/3)%1;g.strokeStyle=`rgba(255,200,160,${1-v})`;g.lineWidth=3;g.beginPath();g.ellipse(x,y-v*y,w*(1.3+v),9,0,0,TAU);g.stroke()}
  circ(x,y,w*.9,'rgba(255,140,110,.8)');circ(x,y,w*.45,'#fff')}
 else{ // 無敵：金色の光の翼と魔法陣
  const fade=Math.min(1,(6-t)*1.5),open=Math.min(1,t*3);g.globalAlpha=fade;g.translate(G.x,G.y);
  for(const side of[-1,1])for(let k=0;k<6;k++){const a=-.15-k*.24+Math.sin(t*6-k*.4)*.09,L=(92-k*9)*open;poly([[side*10,4],[side*(10+Math.cos(a)*L),4+Math.sin(a)*L],[side*(10+Math.cos(a-.2)*L*.55),4+Math.sin(a-.2)*L*.55]],`rgba(255,${210-k*14},${90+k*12},.6)`)}
  g.strokeStyle='rgba(255,220,110,.85)';g.lineWidth=1.5;for(let k=0;k<2;k++){const R=(34+k*11)*open,r=t*(k?-2.4:3);g.beginPath();g.arc(0,0,R,0,TAU);g.stroke();g.beginPath();for(let q=0;q<=3;q++){const a=r+q*TAU/3;q?g.lineTo(Math.cos(a)*R,Math.sin(a)*R):g.moveTo(Math.cos(a)*R,Math.sin(a)*R)}g.stroke()}
  if(Math.random()<.7&&G.fx.length<400)G.fx.push({x:G.x+(Math.random()-.5)*50,y:G.y+10,vx:(Math.random()-.5)*40,vy:160,l:.4,c:'#ffd45a'})}
 g.restore()}
// 発動の瞬間：機体が画面を横切るカットイン
function cutin(){if(!(G.cut>0))return;const u=1.1-G.cut,inn=Math.min(1,u*7),out=Math.max(0,(.28-G.cut)/.28),col=BOMBCOL[G.blast?G.blast.id:S.bomb],id=G.blast?G.blast.id:S.bomb;
 g.save();g.globalAlpha=1-out;g.translate(0,150);g.transform(1,-.12,0,1,0,22);
 g.fillStyle='rgba(3,5,18,.88)';g.fillRect(0,-52*inn,W,104*inn);g.fillStyle=col;g.fillRect(0,-52*inn-4,W,4);g.fillRect(0,52*inn,W,4);
 g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;for(let k=0;k<14;k++){const x=((k*67-u*1500)%520+520)%520-80,y=-44+k*6.7;g.beginPath();g.moveTo(x,y);g.lineTo(x+60,y);g.stroke()}
 const im=ART_HERO[S.body],sx=(S.wing%2)*560,sy=Math.floor(S.wing/2)*344;if(im.complete)g.drawImage(im,sx,sy,560,344,-200+inn*200+u*34+out*260,-70,228,140);
 g.textAlign='right';g.font='italic 900 30px system-ui';g.lineWidth=5;g.strokeStyle='#000';const name=BOMBS[id].n,tx=W-14+(1-inn)*200;g.strokeText(name,tx,14);g.fillStyle=col;g.fillText(name,tx,14);
 g.restore()}
const tierOf=w=>{const lv=(S.weapons[w]||1)+G.pow;return lv>=5?2:lv>=3?1:0};
const SHOTCOL=[['#35d8ff','#3f8bff','#ff9a2a'],['#ffd23a','#ff9a1f','#ff5a3a'],[],['#59ff7a','#2ee6b0','#d8ff4a'],['#ff5ad0','#c84dff','#ff5a5a'],['#ff9a4d','#ff6a2a','#ffd23a']],shots={};
function shotImg(w,t){const k=w+'-'+t;if(shots[k])return shots[k];const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),col=SHOTCOL[w][t];x.translate(48,40);
 const glow=(cx,cy,rx,ry,color,a=1)=>{x.save();x.translate(cx,cy);x.scale(rx,ry);const gr=x.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,color);gr.addColorStop(.45,color+'aa');gr.addColorStop(1,color+'00');x.globalAlpha=a;x.fillStyle=gr;x.fillRect(-1,-1,2,2);x.restore()},
 shape=(color,...p)=>{x.fillStyle=color;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill()};
 if(w===4||w===5){const R=30;glow(0,0,R+t*6,R+t*6,col);
  if(w===4){x.strokeStyle=col;x.lineWidth=2.5;for(let q=0;q<t*5+3;q++){const a=q*TAU/(t*5+3);x.beginPath();x.moveTo(Math.cos(a)*14,Math.sin(a)*14);x.lineTo(Math.cos(a+.25)*26,Math.sin(a+.25)*26);x.lineTo(Math.cos(a-.1)*(34+t*5),Math.sin(a-.1)*(34+t*5));x.stroke()}glow(0,0,16,16,'#ffffff')}
  else{for(let q=0;q<=t;q++){x.strokeStyle=q?col:'#ffffff';x.lineWidth=7-q*2;x.beginPath();x.arc(0,8+q*11,24+q*4,Math.PI*1.12,Math.PI*1.88);x.stroke()}}}
 else{glow(0,8,13+t*6,34+t*6,col);
  if(t>=1){shape(col+'cc',-6,6,-17-t*3,24,-4,16);shape(col+'cc',6,6,17+t*3,24,4,16)}
  if(t===2){glow(0,30,12,24,'#ff5a1a');glow(0,26,6,18,'#ffe27a')}
  if(w===3){shape(col,0,-30,10,-6,6,18,-6,18,-10,-6);shape('#ffffff',0,-22,4,-6,0,10,-4,-6)}
  else{shape(col,0,-34,7+t,-8,5,22,-5,22,-7-t,-8);shape('#ffffff',0,-28,3.5,-8,2,16,-2,16,-3.5,-8)}}
 return shots[k]=c}
function hud(){g.textAlign='left';g.font='bold 12px system-ui';g.fillStyle='#fff';g.fillText(`${G.i+1}面  所持金 ${(S.money+(G.end>0||mode==='play'?G.earn:0)).toLocaleString()} G`,8,18);
 g.fillStyle='#ff6a8a';g.fillText('♥'.repeat(Math.max(0,G.hp)),8,35);if(G.pow){g.fillStyle='#ffb14d';g.fillText('POWER '+'▮'.repeat(G.pow),8,78)}
 if(G.boss){g.fillStyle='#333';g.fillRect(50,42,260,6);g.fillStyle='#ff4d8d';g.fillRect(50,42,260*Math.max(0,G.boss.hp/G.boss.max),6);g.textAlign='center';g.fillStyle='#fff';g.fillText(bossName(G.i)+(G.boss.forms>1?` ${G.boss.form}/${G.boss.forms}`:''),180,62)}
 else{g.fillStyle='#335';g.fillRect(190,11,105,4);g.fillStyle='#6ff';g.fillRect(190,11,105*Math.min(1,G.t/WAVE_END),4)}
 for(const b of buttons()){g.globalAlpha=b.dim?.35:.9;circ(b.x,b.y,24,b.on?'#4a1848':'#0d1830');g.strokeStyle=b.c;g.lineWidth=b.on?3:1.5;g.beginPath();g.arc(b.x,b.y,24,0,TAU);g.stroke();
  g.save();g.translate(b.x,b.y-(b.sub!==undefined?4:0));const z=b.sub!==undefined?.9:1.1;g.scale(z,z);icon(g,b.icon,b.c);g.restore();
  if(b.sub!==undefined){g.textAlign='center';g.fillStyle='#fff';g.font='bold 11px system-ui';g.fillText(b.sub,b.x,b.y+19)}g.globalAlpha=1}
 if(G.msgT>0){g.textAlign='center';g.font='bold 18px system-ui';g.fillStyle='#fff';g.fillText(G.msg,180,250)}}
function buttons(){const a=S.equip.map((w,k)=>({id:'w'+w,x:W-32-(S.equip.length-1-k)*54,y:H-34,icon:'w'+w,c:WEAPONS[w].c,on:G.w===w}));
 a.push({id:'bomb',x:32,y:H-34,icon:'b'+S.bomb,sub:S.bombs[S.bomb],c:BOMBCOL[S.bomb],dim:!S.bombs[S.bomb]},{id:'bar',x:86,y:H-34,icon:'bar',sub:G.barrier>0?'残'+G.barrier:S.bar,c:'#6ff',dim:!S.bar&&!G.barrier},{id:'pause',x:W-28,y:28,icon:'pause',c:'#ccd'});return a}
function draw(){g.setTransform(2,0,0,2,0,0);if(!G){g.fillStyle='#03040c';g.fillRect(0,0,W,H);return}
 g.save();if(G.shake>0)g.translate((Math.random()-.5)*9*G.shake*2,(Math.random()-.5)*9*G.shake*2);
 background();
 // 地表では影を落として高さを出す
 if(G.t>=64&&G.end<=0){g.fillStyle='rgba(0,0,0,.45)';const sh=(x,y,r)=>{g.beginPath();g.ellipse(x+22,y+34,r,r*.55,0,0,TAU);g.fill()};sh(G.x,G.y,15);for(const e of G.en)if(e.t>0)sh(e.x,e.y,e.r*.8);if(G.boss)sh(G.boss.x+10,G.boss.y+22,G.boss.size*.85)}
 for(const e of G.en)if(e.t>0)enemyDraw(e);
 if(G.boss){bossDraw(G.boss);if(G.boss.gim===7){g.globalAlpha=.25;for(const s of[-90,90]){g.save();g.translate(s,0);bossDraw(G.boss);g.restore()}g.globalAlpha=1}}
 g.globalCompositeOperation='lighter';
 if(G.laser>0){g.fillStyle='rgba(120,180,255,.5)';g.fillRect(G.x-30,0,60,G.y);g.fillStyle='rgba(255,255,255,.8)';g.fillRect(G.x-9,0,18,G.y)}
 if(G.w===2&&G.end<=0)beamDraw();
 for(const p of G.pb){const t=tierOf(p.w),z=p.w===4?p.r*3.4:p.w===5?p.r*4.2:24+t*6;g.globalAlpha=p.w===4||p.w===5?.9:.8;
  g.save();g.translate(p.x,p.y);if(p.w===0||p.w===1||p.w===3)g.rotate(Math.atan2(p.vx,-p.vy));g.drawImage(shotImg(p.w===2?0:p.w,t),-z/2,-z*.42,z,z);g.restore()}
 g.globalAlpha=1;for(const f of G.fx){
  if(f.k==='fire'){const u=1-f.l/f.max,R=f.R*(.4+u);g.globalAlpha=Math.max(0,1-u);circ(f.x,f.y,R,'#c8340a');circ(f.x,f.y,R*.68,'#ff9a1f');circ(f.x,f.y,R*.34,'#fff3c0')}
  else if(f.k==='ring'){const u=1-f.l/f.max;g.globalAlpha=1-u;g.strokeStyle=f.c;g.lineWidth=5*(1-u)+1;g.beginPath();g.arc(f.x,f.y,f.R*(.2+u),0,TAU);g.stroke()}
  else{g.globalAlpha=Math.min(1,f.l*2);g.strokeStyle=f.c;g.lineWidth=2;g.beginPath();g.moveTo(f.x,f.y);g.lineTo(f.x-f.vx*.045,f.y-f.vy*.045);g.stroke()}}
 g.globalAlpha=1;
 // 自機の銃口の光
 if(G.end<=0&&G.w!==2)circ(G.x,G.y-24,4+Math.random()*4,'rgba(255,230,150,.7)');
 g.globalCompositeOperation='source-over';
 if(G.boss&&G.boss.gim===1&&G.boss.t>2){const gr=g.createRadialGradient(G.x,G.y,70,G.x,G.y,260);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.85)');g.fillStyle=gr;g.fillRect(0,0,W,H)}
 for(const it of G.items){g.save();g.translate(it.x,it.y);const w=Math.abs(Math.cos(it.t*5))*.8+.2;
  if(it.k==='c'){g.scale(Math.max(.25,Math.abs(w)),1);circ(0,0,10,'#7a4d00');circ(0,0,8.8,'#ffd84a');circ(0,0,6.6,'#e8a400');g.fillStyle='#fff6c0';g.font='bold 11px system-ui';g.textAlign='center';g.fillText('G',0,4)}
  else{const col=it.k==='P'?'#ff4d4d':'#4dff8a';circ(0,0,12+Math.sin(it.t*8)*1.5,'rgba(255,255,255,.35)');circ(0,0,10,col);g.fillStyle='#fff';g.font='bold 14px system-ui';g.textAlign='center';g.fillText(it.k,0,5)}g.restore()}
 blastDraw();
 if(!(G.inv>0&&Math.floor(G.t*16)%2))ship(G.x,G.y,S.body,S.wing,G.bank||0);
 {const o=ORBS[S.body];if(o){const k=Math.sin(G.t*9);for(const d of[-1,1]){g.globalAlpha=.35;circ(G.x+d*o[0],G.y+o[1],5+k,o[2]);g.globalAlpha=1;circ(G.x+d*o[0],G.y+o[1],2,'#fff')}}}
 if(G.barrier>0||G.god>0&&G.end<=0){g.strokeStyle=G.god>0?'#ffd45a':'#6ff';g.lineWidth=2;g.beginPath();g.arc(G.x,G.y,26+Math.sin(G.t*9)*2,0,TAU);g.stroke()}
 for(const q of G.eb){circ(q.x,q.y,q.r+2.8,'rgba(0,0,0,.75)');circ(q.x,q.y,q.r+1.5,q.c);circ(q.x,q.y,q.r*.55,'#fff')}
 circ(G.x,G.y,BODIES[S.body].r+2.5,'#ff2d7a');circ(G.x,G.y,BODIES[S.body].r,'#fff');
 g.restore();
 if(G.flash>0){g.fillStyle=`rgba(255,240,210,${Math.min(.7,G.flash*2)})`;g.fillRect(0,0,W,H)}
 if(G.warn>0&&Math.floor(G.warn*5)%2){g.fillStyle='rgba(220,0,30,.45)';g.fillRect(0,190,W,44);g.fillStyle='#ffd400';for(const y of[186,234])for(let x=-20;x<W;x+=24)poly([[x,y],[x+12,y],[x+6,y+5],[x-6,y+5]],'#ffd400');g.fillStyle='#fff';g.textAlign='center';g.font='bold 30px system-ui';g.fillText('WARNING',180,222)}
 cutin();hud()}
/* ---------- 入力 ---------- */
let drag=null;
const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};
function press(id){if(id==='bomb')bomb();else if(id==='bar')barrier();else if(id==='pause')pause();else G.w=+id.slice(1)}
cv.addEventListener('pointerdown',e=>{e.preventDefault();Snd.start();if(mode!=='play')return;const p=pos(e),b=buttons().find(b=>Math.hypot(b.x-p.x,b.y-p.y)<28);
 if(b)press(b.id);else if(!drag)drag={id:e.pointerId,...p}});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||mode!=='play')return;const p=pos(e),k=1.25*WINGS[S.wing].s;G.x+=(p.x-drag.x)*k;G.y+=(p.y-drag.y)*k;drag.x=p.x;drag.y=p.y;G.x=Math.max(8,Math.min(W-8,G.x));G.y=Math.max(30,Math.min(H-12,G.y))});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(drag&&e.pointerId===drag.id)drag=null});
addEventListener('keydown',e=>{keys[e.key]=true;if(mode!=='play')return;if(e.key==='x')bomb();if(e.key==='c')barrier();if(e.key==='Escape')pause();const n=+e.key;if(n&&S.equip[n-1]!==undefined)G.w=S.equip[n-1];if(e.key.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>keys[e.key]=false);
function pause(){if(mode!=='play')return;for(const k in keys)keys[k]=false;drag=null;
 screen(`<h1>一時停止</h1>${btn('r','再開する')}${btn('q','中断してタイトルへ')}<p class="sm">中断すると、次はこの面の最初から「続きから」で遊べます。</p>`,{r:()=>{ui.style.display='none';mode='play'},q:()=>{S.money+=G.earn;save();title()}})}
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();Snd.ac&&Snd.ac.suspend()}});
let last=0;
function loop(ts){const dt=Math.min(.033,(ts-last)/1000||0);last=ts;if(mode==='play'){update(dt);draw()}requestAnimationFrame(loop)}
window.__game={get G(){return G},get S(){return S},get mode(){return mode},begin,update,draw,shop,title};
title();draw();requestAnimationFrame(loop);
