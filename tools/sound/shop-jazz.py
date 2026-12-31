# "Showroom, Jazz": plays when you stop at a shop on a ride. Everything wraps, so the end runs into the start with no gap.
import numpy as np, wave
SR=44100;BPM=84;B=60/BPM;BARS=16;N=int(round(BARS*4*B*SR));rng=np.random.default_rng(4)
L=np.zeros(N);R=np.zeros(N);SL=np.zeros(N);SR_=np.zeros(N)
f=lambda m:440*2**((m-69)/12)
def sw(b): # swung eighths
    w=int(b//1);x=b-w;return (w+(x*4/3 if x<=.5 else 2/3+(x-.5)*2/3))*B
def add(sig,t,pan,vol,send):
    ix=(int(round(t*SR))+np.arange(len(sig)))%N;s=sig*vol
    for D,g in((L,np.cos((pan+1)*np.pi/4)),(R,np.sin((pan+1)*np.pi/4)),(SL,send),(SR_,send)):np.add.at(D,ix,s*g)
def lp(x,fc):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/(1+(q/fc)**4)**.5,len(x))
def ep(m,d,v):
    n=int((d+.5)*SR);t=np.arange(n)/SR;w=2*np.pi*f(m)
    s=np.sin(w*t+v*1.3*np.exp(-t*2.6)*np.sin(w*t))+.13*np.exp(-t*9)*np.sin(w*14*t)*v
    s=s*np.exp(-t*1.1)*np.minimum(1,t/.004);s*=np.where(t>d,np.exp(-(t-d)*9),1);return s*(1+.16*np.sin(2*np.pi*4.6*t))
def bass(m,d,v):
    n=int((d+.12)*SR);t=np.arange(n)/SR;w=2*np.pi*f(m);s=sum(a*np.sin(w*k*t)*np.exp(-t*(1.4+k*1.3)) for k,a in((1,1),(2,.55),(3,.28),(4,.12)))
    s+=.12*rng.normal(size=n)*np.exp(-t*160);return s*np.minimum(1,t/.006)*np.where(t>d,np.exp(-(t-d)*40),1)*v
def sax(m,d,v,slide=0):
    n=int((d+.12)*SR);t=np.arange(n)/SR;vib=.0055*np.clip((t-.28)/.35,0,1)*np.sin(2*np.pi*5.1*t)
    fr=f(m)*2**((-slide*np.exp(-t*22))/12)*(1+vib);ph=2*np.pi*np.cumsum(fr)/SR
    env=np.minimum(1,t/.045)*(.82+.18*np.sin(np.pi*np.minimum(1,t/max(d,.1))))*np.where(t>d,np.exp(-(t-d)*32),1)
    s=np.zeros(n)
    for k in range(1,15):
        F=f(m)*k;a=k**-1.25*(1+1.5*np.exp(-((F-620)/260)**2)+1.0*np.exp(-((F-1350)/420)**2))*(1/(1+(F/3000)**4))
        s+=a*np.sin(k*ph+k*.7)*env**(1+.13*k)
    br=lp(rng.normal(size=n),3600)*.09*env;return (s*.45+br)*v
def noise(d,lo,hi,dec,att=.002):
    n=int(d*SR);t=np.arange(n)/SR;x=rng.normal(size=n);return (lp(x,hi)-lp(x,lo))*np.exp(-t*dec)*np.minimum(1,t/att)
CH=[([56,60,63,67],41,48),([56,60,62,67],46,41),([55,58,62,65],39,46),([58,62,63,67],36,43),([55,58,60,63],44,51),([53,59,63,67],49,44),([55,58,62,65],39,46),([58,61,64,68],36,43)]
hum=lambda a=.007:rng.normal()*a
for b in range(16):
    c,r,fi=CH[b%8];o=b*4
    for m in c:
        add(ep(m,1.35*B,.8),sw(o)+hum(),-.25,.115,.3)
        add(ep(m,.45*B,.6),sw(o+2.5)+hum(),-.25,.085,.3)
        if b%4==3: add(ep(m,.3*B,.6),sw(o+3.5)+hum(),-.25,.07,.3)
    nx=CH[(b+1)%8][1]
    for q,m,d in((0,r,1.4),(1.5,r,.45),(2,fi,.95),(3,nx+(1 if b%2 else -1),.9)): add(bass(m,d*B,1),sw(o+q)+hum(.004),0,.34,.03)
    for q in range(4):
        add(noise(.42,1500,6500,7,.09),sw(o+q)+hum(.004),.2,.055,.12)
        if q%2: add(noise(.2,1200,7500,26),sw(o+q)+hum(.004),.1,.15,.25); add(noise(.05,5000,12000,90),sw(o+q),-.4,.1,.05)
        add(noise(.6,6500,14000,9),sw(o+q)+hum(.004),.45,.07,.15)
        if q%2: add(noise(.4,6500,14000,12),sw(o+q+.5)+hum(.004),.45,.05,.15)
    t=np.arange(int(.22*SR))/SR;k=np.sin(2*np.pi*(48*t+22*(1-np.exp(-t*38))/38*2))*np.exp(-t*17)
    add(k,sw(o),0,.34,0);add(k,sw(o+2.5),0,.2,0)
# melody: beat, note, length, slide
M=[(1.5,72,.5,0),(2,75,.5,0),(2.5,79,1.4,1),(4,77,.5,0),(4.5,74,.5,0),(5,72,1,0),(6,70,1.6,1),(8,74,2.3,2),(10.5,70,.5,0),(11,67,.8,0),(12.5,70,.5,0),(13,72,.5,0),(13.5,75,2,1),
(16.5,79,.5,0),(17,77,.5,0),(17.5,75,.5,0),(18,72,1.6,0),(20.5,71,.5,0),(21,75,.5,0),(21.5,77,.5,0),(22,79,1.7,1),(24,77,2.4,2),(26.5,74,.5,0),(27,70,.9,0),(29,73,.5,0),(29.5,76,.5,0),(30,80,.9,1),(31,79,.45,0),(31.5,76,.4,0)]
M2=[(32,75,1.4,2),(33.5,72,.45,0),(34,79,1.8,2),(36.5,82,.5,0),(37,80,.5,0),(37.5,79,.5,0),(38,74,1.7,1),(40,79,1.4,1),(41.5,77,.5,0),(42,74,1.9,0),(44.5,75,.5,0),(45,79,.5,0),(45.5,82,2.2,2),
(48.5,84,.5,0),(49,82,.5,0),(49.5,79,.5,0),(50,75,1.8,0),(52.5,75,.5,0),(53,77,.5,0),(53.5,79,.5,0),(54,83,1.7,1),(56,82,2.5,2),(58.5,79,.5,0),(59,77,.9,0),(60.5,76,.5,0),(61,73,.5,0),(61.5,70,.5,0),(62,68,1.6,0),(64,67,3.6,1)]
for b,m,d,s in M+M2: add(sax(m-12,d*B*.96,1,s),sw(b)+hum(.01)+.012,.12,.17,.42)
# reverb
n=int(1.9*SR);t=np.arange(n)/SR
def rv(x):
    ir=lp(rng.normal(size=n),4200)*np.exp(-t*3.6);ir[:int(.018*SR)]=0;ir/=np.sqrt((ir**2).sum());return np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(ir,len(x)),len(x))
L+=rv(SL)*.42;R+=rv(SR_)*.42
S=np.stack([L,R],1);S/=np.abs(S).max();S=np.tanh(S*1.5);S*=.89/np.abs(S).max();p=int(.12*SR);S=np.concatenate([S[-p:],S,S[:int(.3*SR)]])
print('loop',N/SR,'rms',np.sqrt((S**2).mean()),'nan',np.isnan(S).any())
w=wave.open('jazz.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((S*32767).astype('<i2').tobytes());w.close()
