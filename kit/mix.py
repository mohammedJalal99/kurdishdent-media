import sys, subprocess, numpy as np
sys.path.insert(0,'/home/claude/kit'); import music
SR=48000; D=66.5
def load(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).reshape(-1,2).copy()
music.make(D,11,'music.wav'); M=load('music.wav')[:int(D*SR)]
V=load('voice.mp3'); N=int(D*SR)
out=np.zeros((N,2),np.float32)
M=np.pad(M,((0,max(0,N-len(M))),(0,0)))[:N]
# duck music under voice
env=np.abs(V).max(1); win=int(0.3*SR); k=np.convolve(env,np.ones(win)/win,'same'); act=np.pad((k>0.01).astype(np.float32),(0,max(0,N-len(k))))[:N]
g=np.convolve(act,np.ones(int(0.4*SR))/int(0.4*SR),'same'); duck=0.30-0.17*np.clip(g,0,1)
fade=np.ones(N); fi=int(1.0*SR); fade[:fi]=np.linspace(0,1,fi); fo=int(2.5*SR); fade[-fo:]=np.linspace(1,0,fo)
out+=M*(duck*fade)[:,None]
out[:len(V)]+=V[:N]*1.0
A=[0,5.2,16.0,25.05,34.06,41.77,49.66,60.71,D]; S=[0,6,14,22,30,38,46,55,60.5]
def inv(t):
    for i in range(8):
        if t<S[i+1] or i==7: return A[i]+(t-S[i])*(A[i+1]-A[i])/(S[i+1]-S[i])
fx={}
def sfx(name,at,gain=0.5):
    if name not in fx: fx[name]=load(f'/home/claude/kit/sfx/{name}.wav')
    s=fx[name]; i=int(at*SR); j=min(N,i+len(s)); out[i:j]+=s[:j-i]*gain
for a in A[1:8]: sfx('swish-medium',max(0,a-0.15),0.45); sfx('whoosh-fast-soft',a+0.25,0.3)
sfx('shimmer-medium-sparkle',0.3,0.35)
for t in [7.0,7.7,8.4,9.1,9.8,10.5,15.2,16.0,23,32,39,49]: sfx('pop-small-in',inv(t),0.45)
sfx('pop-medium-in',inv(23.2),0.4); sfx('pop-medium-in',inv(30.8),0.4)
for i in range(4): sfx('pop-small-bubble',inv(48.6+i*1.5),0.5)
sfx('impact-light-firm',A[5]+0.1,0.5); sfx('shimmer-short-sparkle',inv(47.4),0.4)
sfx('sting-bright-short',A[7]+0.5,0.5); sfx('shimmer-medium-sparkle',A[7]+1.2,0.35)
pk=np.abs(out).max(); out=out/max(1,pk/0.97)
import wave
w=wave.open('mix.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
print('ok',pk)
