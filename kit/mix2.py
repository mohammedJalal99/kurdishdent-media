# usage: python3 mix2.py config.json  -> writes mix.wav
import sys, json, subprocess, numpy as np, wave
sys.path.insert(0,'/home/claude/kit'); import music
C=json.load(open(sys.argv[1])); SR=48000; D=C['dur']; N=int(D*SR)
def load(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).reshape(-1,2).copy()
V=load(C['voice']); vo=np.zeros((N,2),np.float32)
for a0,a1,at in C['segs']:
    seg=V[int(a0*SR):int(a1*SR)].copy(); f=int(0.03*SR); seg[:f]*=np.linspace(0,1,f)[:,None]; seg[-f:]*=np.linspace(1,0,f)[:,None]
    i=int(at*SR); j=min(N,i+len(seg)); vo[i:j]+=seg[:j-i]
music.make(D,C.get('seed',3),'music.wav'); M=load('music.wav'); M=np.pad(M,((0,max(0,N-len(M))),(0,0)))[:N]
env=np.abs(vo).max(1); win=int(0.3*SR); k=np.convolve(env,np.ones(win)/win,'same'); act=(k>0.01).astype(np.float32)
g=np.convolve(act,np.ones(int(0.4*SR))/int(0.4*SR),'same'); duck=0.30-0.17*np.clip(g,0,1)
fade=np.ones(N); fi=int(1.0*SR); fade[:fi]=np.linspace(0,1,fi); fo=int(2.5*SR); fade[-fo:]=np.linspace(1,0,fo)
out=M*(duck*fade*C.get('mgain',1.0))[:,None]+vo
fx={}
def sfx(name,at,gain=0.5):
    if name not in fx: fx[name]=load(f'/home/claude/kit/sfx/{name}.wav')
    s=fx[name]; i=int(at*SR); j=min(N,i+len(s)); 
    if i<N: out[i:j]+=s[:j-i]*gain
sfx('shimmer-medium-sparkle',0.3,0.35)
for a in C['scenes'][1:-1]: sfx('swish-medium',max(0,a-0.15),0.45); sfx('whoosh-fast-soft',a+0.25,0.3)
for a in C.get('pops',[]): sfx('pop-small-in',a,0.45)
for a in C.get('bubbles',[]): sfx('pop-small-bubble',a,0.5)
for a in C.get('impacts',[]): sfx('impact-light-firm',a,0.5)
for a in C.get('shimmers',[]): sfx('shimmer-short-sparkle',a,0.4)
end=C['scenes'][-1]; sfx('sting-bright-short',end+0.5,0.5); sfx('shimmer-medium-sparkle',end+1.2,0.35)
pk=np.abs(out).max(); out=out/max(1,pk/0.97)
w=wave.open('mix.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close(); print('ok',pk)
