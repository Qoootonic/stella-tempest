// 効果音はWeb Audioで合成。BGMは星系ごとに道中曲とボス曲（計20曲）
const Snd={ac:null,out:null,song:null,mute:false,
 start(){if(!this.ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const a=this.ac=new A();
   const comp=a.createDynamicsCompressor();comp.connect(a.destination);this.out=a.createGain();this.out.gain.value=this.mute?0:.5;this.out.connect(comp);
   const n=a.createBuffer(1,a.sampleRate*.5,a.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.noise=n;} if(this.ac.state!=='running')this.ac.resume()},
 toggle(){this.mute=!this.mute;if(this.out)this.out.gain.value=this.mute?0:.5},
 tone(t,f,dur,type,vol,slide,det){const a=this.ac,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(det)o.detune.value=det;
  if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(this.out);o.start(t);o.stop(t+dur+.02)},
 hit(t,dur,freq,vol,type){const a=this.ac,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=this.noise;f.type=type||'highpass';f.frequency.value=freq;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(this.out);s.start(t);s.stop(t+dur)},
 // BGMは実楽器の音源で作ったMP3（bgm.js）。0.5秒の位置から曲の長さぶんを繰り返す
 src:null,cache:new Map(),want:-1,
 halt(){if(this.src){try{this.src.stop()}catch(e){}this.src=null}},
 play(sys,boss){const k=sys*2+(boss?1:0);this.halt();this.want=k;const a=this.ac;if(!a)return;
  const go=buf=>{if(this.want!==k)return;this.halt();const s=a.createBufferSource(),g=a.createGain();s.buffer=buf;s.loop=true;s.loopStart=.5;s.loopEnd=.5+BGM_LEN[k];g.gain.value=.85;s.connect(g);g.connect(this.out);s.start(0,.5);this.src=s;this.song=k};
  if(this.cache.has(k))return go(this.cache.get(k));
  const bin=atob(BGM[k]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  a.decodeAudioData(u.buffer,buf=>{this.cache.set(k,buf);if(this.cache.size>3)this.cache.delete(this.cache.keys().next().value);go(buf)},()=>{})},
 stop(){this.want=-1;this.song=null;this.halt()},
 last:{},
 se(k){const a=this.ac;if(!a||a.state!=='running')return;const t=a.currentTime;if(t-(this.last[k]||0)<.06)return;this.last[k]=t;
  if(k==='boom'){this.hit(t,.3,900,.35,'lowpass');this.tone(t,120,.25,'sine',.35,30)}
  if(k==='big'){this.hit(t,.9,600,.8,'lowpass');this.tone(t,90,.8,'sine',.7,25)}
  if(k==='graze')this.tone(t,2400,.04,'sine',.08);
  if(k==='hurt'){this.tone(t,500,.35,'sawtooth',.3,60)}
  if(k==='buy'){this.tone(t,880,.09,'square',.15);this.tone(t+.08,1320,.15,'square',.15)}}};
