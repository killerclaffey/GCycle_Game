# "Showroom, Turntable": original lounge groove loop. Everything wraps, so the end runs into the start with no gap.
import numpy as np, wave
SR=44100;BPM=106;B=60/BPM;BARS=24;N=int(round(BARS*4*B*SR));rng=np.random.default_rng(23)
D=np.zeros((2,N));W=np.zeros((2,N))
f=lambda m:440*2**((m-69)/12)
def add(sig,t,pan,vol,send):
    i=int(round(t*SR));ix=(i+np.arange(len(sig)))%N
    a,b=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)
    np.add.at(D[0],ix,sig*vol*a);np.add.at(D[1],ix,sig*vol*b);np.add.at(W[0],ix,sig*vol*send*a);np.add.at(W[1],ix,sig*vol*send*b)
def filt(x,lo,hi):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);g=1/np.sqrt(1+(q/hi)**4)
    if lo:g=g*(q/lo)**2/np.sqrt(1+(q/lo)**4)
    return np.fft.irfft(X*g,len(x))
def ep(m,d,v):
    n=int((d+.6)*SR);t=np.arange(n)/SR;s=0
    for det in(-.05,.05):
        w=2*np.pi*f(m+det);s=s+np.sin(w*t+v*.95*np.exp(-t*2)*np.sin(w*t))
    s=s*.5+.07*v*np.exp(-t*10)*np.sin(2*np.pi*f(m)*14*t)
    return s*np.exp(-t*.75)*np.minimum(1,t/.006)*np.where(t>d,np.exp(-(t-d)*7),1)*(1+.2*np.sin(2*np.pi*3.8*t))
def bass(m,d,v=1,slide=0):
    n=int((d+.1)*SR);t=np.arange(n)/SR;fr=f(m)*2**(-slide*np.exp(-t*16)/12);ph=2*np.pi*np.cumsum(fr)/SR
    s=sum(a*np.sin(k*ph)*np.exp(-t*(.7+k*.9)) for k,a in((1,1),(2,.6),(3,.3),(4,.14),(5,.07)))
    return s*np.minimum(1,t/.008)*np.where(t>d,np.exp(-(t-d)*45),1)*v
def sax(m,d,v=1,slide=0):
    n=int((d+.2)*SR);t=np.arange(n)/SR;vib=.0065*np.clip((t-.35)/.5,0,1)*np.sin(2*np.pi*4.7*t)
    fr=f(m)*2**(-slide*np.exp(-t*13)/12)*(1+vib);ph=2*np.pi*np.cumsum(fr)/SR
    env=np.minimum(1,t/.07)**.8*(.75+.25*np.sin(np.pi*np.minimum(1,t/d)))*np.where(t>d,np.exp(-(t-d)*18),1);s=np.zeros(n)
    for k in range(1,13):
        F=f(m)*k;a=k**-1.35*(1+1.6*np.exp(-((F-560)/240)**2)+.8*np.exp(-((F-1250)/400)**2))/(1+(F/2500)**4)
        s+=a*np.sin(k*ph+k*.7)*env**(1+.16*k)
    return (s*.45+filt(rng.normal(size=n),500,3200)*.13*env)*v
def gtr(m,d,v=1):
    n=int(d*SR);t=np.arange(n)/SR;w=2*np.pi*f(m);s=sum(np.sin(w*k*t)*k**-1.5*np.sin(k*np.pi*.22)*np.exp(-t*(1.8+k*.9)) for k in range(1,12))
    return s*np.minimum(1,t/.002)*np.minimum(1,(d-t)/.03)*v
def nz(d,lo,hi,dec,att=.002):
    n=int(d*SR);t=np.arange(n)/SR;return filt(rng.normal(size=n),lo,hi)*np.exp(-t*dec)*np.minimum(1,t/att)*np.minimum(1,(d-t)/.02)
def conga(fq,dec,slap=0):
    t=np.arange(int(.4*SR))/SR;return np.sin(2*np.pi*(fq*t+fq*.18*(1-np.exp(-t*45))/45))*np.exp(-t*dec)+slap*nz(.4,1500,6000,70)[:len(t)]
def kick():
    t=np.arange(int(.32*SR))/SR;return np.sin(2*np.pi*(46*t+2.2*(1-np.exp(-t*36))))*np.exp(-t*11)
def rim():
    t=np.arange(int(.09*SR))/SR;return (np.sin(2*np.pi*1720*t)+.6*np.sin(2*np.pi*820*t))*np.exp(-t*75)

def vib(m,d,v=1):
    n=int(d*SR);t=np.arange(n)/SR;w=2*np.pi*f(m);s=np.sin(w*t)*np.exp(-t*1.7)+.28*np.sin(4*w*t)*np.exp(-t*6)+.07*np.sin(10*w*t)*np.exp(-t*22)
    return s*np.minimum(1,t/.002)*(1+.28*np.sin(2*np.pi*5.4*t))*np.minimum(1,(d-t)/.12)*v
def pad(m,d):
    n=int((d+1.2)*SR);t=np.arange(n)/SR;s=0
    for det in(-.09,0,.08):
        w=2*np.pi*f(m+det);s=s+sum(np.sin(k*w*t+det*40*k)*k**-1.7 for k in range(1,7))
    return s/3*np.minimum(1,t/.7)*np.where(t>d,np.exp(-(t-d)*3.2),1)*(1+.12*np.sin(2*np.pi*.4*t))
def snare():
    t=np.arange(int(.24*SR))/SR;return .55*np.sin(2*np.pi*(188*t+1.2*(1-np.exp(-t*60))))*np.exp(-t*24)+nz(.24,1400,8500,20)
def pluck(m,d,v=1):   # round electric bass with a bit of finger snap
    x=bass(m,d,v);n=len(x);t=np.arange(n)/SR;return x*(1+.7*np.exp(-t*20))+.16*np.sin(2*np.pi*f(m)*7*t)*np.exp(-t*60)*v
h=lambda a=.004:rng.normal()*a
# same key, brighter and more forward: Gm9 C13 | Fmaj9 Bbmaj9 | Ebmaj9 Am7b5 | D7#9 (two chords per pair of bars)
CH=[([58,62,65,69],43),([58,62,64,69],36),([57,60,64,67],41),([57,60,62,65],34),([55,58,62,65],39),([55,60,63,67],45),([54,60,65,69],38),([54,60,63,69],38)]
for b in range(BARS):
    c,r=CH[b%8];o=b*4;nr=CH[(b+1)%8][1];brk=12<=b<16;full=not brk
    for m in(c[0]+12,c[1]+12,c[3]): add(pad(m,4*B),o*B,.0,.035 if full else .055,.7)
    for q,d,v in((0,.7,.8),(.75,.2,.55),(1.75,.5,.75),(2.5,.2,.5),(3.25,.45,.7)):
        for i,m in enumerate(c): add(ep(m,d*B,v),(o+q)*B+i*.004+abs(h()),-.35,.085*v/.75,.35)
    oct=r+12
    for q,m,d,v in((0,r,.6,1),(.75,r,.18,.7),(1,oct,.22,.75),(1.5,r+7,.3,.8),(2.25,r,.4,.95),(2.75,oct,.18,.7),(3,r+10 if c[1]-r not in(16,23,19) else r+7,.3,.75),(3.5,nr-1,.35,.85)):
        add(pluck(m,d*B,v),(o+q)*B,0,.27,.03)
    if full:
        for q,v in((0,.4),(1.75,.2),(2.5,.34)):add(kick(),(o+q)*B,0,v,0)
        for q in(1,3):add(snare(),(o+q)*B,.04,.15,.35)
        for q in(1.75,2.25,3.75):add(snare(),(o+q)*B+h(.002),.04,.024,.2)
    else:
        add(kick(),o*B,0,.3,0)
        for q in(1,2.5,3):add(rim(),(o+q)*B,.1,.11,.5)
    for k in range(16):
        add(nz(.07,7000,14000,65),(o+k/4)*B+h(.0015)+(.012 if k%2 else 0),.35,.085*(1,.4,.7,.5)[k%4],.06)
    for q in(.5,2.5):add(nz(.24,6500,13000,13),(o+q)*B,.35,.05,.1)
    for q,fq,sl in((.75,275,.3),(1.5,205,0),(2.75,275,.3),(3.5,205,0),(3.75,205,0)):add(conga(fq,15,sl),(o+q)*B+h(.003),-.5,.065,.25)
    if b%8==7:
        for k,q in enumerate((3,3.25,3.5,3.75)):add(snare(),(o+q)*B,.04,.05+.025*k,.3)
# vibes lead with an echo, sax answers
V=[(0,.5,81,.5),(0,1,77,.5),(0,1.75,74,.75),(0,2.75,76,1.2),(1,.5,74,.5),(1,1.5,69,2),(2,.5,79,.5),(2,1,76,.5),(2,1.75,72,.75),(2,2.75,74,1.2),(3,.75,72,.5),(3,1.5,69,2),
(4,.5,77,.5),(4,1,74,.5),(4,1.75,70,.75),(4,2.75,72,1.2),(5,.5,75,.5),(5,1.5,72,1.8),(6,.5,69,.5),(6,1,72,.5),(6,1.5,77,.5),(6,2.25,78,1.6),(7,.75,75,.5),(7,1.5,74,2),
(12,.5,86,1.5),(12,2.5,84,1.2),(13,.5,81,1),(13,2,82,1.5),(14,.5,79,1.5),(14,2.5,77,1.2),(15,.5,75,1),(15,1.5,74,.5),(15,2,72,.5),(15,2.5,69,1.2),
(16,.5,81,.5),(16,1,77,.5),(16,1.75,74,.75),(16,2.75,76,1.2),(18,.5,79,.5),(18,1,76,.5),(18,1.75,72,.75),(18,2.75,74,1.2),(20,.5,77,.5),(20,1,74,.5),(20,1.75,70,.75),(20,2.75,72,1.2),(22,.5,69,.5),(22,1,72,.5),(22,1.5,77,.5),(22,2.25,78,1.6)]
for b,q,m,d in V:
    x=vib(m,max(1.2,d*B+.7));t0=(b*4+q)*B+h(.003);add(x,t0,.3,.13,.4);add(x,t0+.75*B,-.5,.036,.6);add(x,t0+1.5*B,.6,.015,.7)
X=[(8,0,74,2.2,2),(8,2.5,77,.45,0),(8,3,76,.9,0),(9,0,74,.7,0),(9,.75,72,.4,0),(9,1.25,69,2,1),(10,.5,72,.45,0),(10,1,76,1.7,2),(10,3,74,.8,0),(11,0,72,.7,0),(11,.75,69,.4,0),(11,1.25,65,2,1),
(17,1.5,74,.45,0),(17,2,76,1.6,2),(19,1.5,72,.45,0),(19,2,74,1.6,2),(21,1.5,70,.45,0),(21,2,72,1.6,2),(23,.75,75,.45,0),(23,1.25,74,.45,0),(23,1.75,72,.45,0),(23,2.25,69,1.5,1)]
for b,q,m,d,s in X:add(sax(m-12 if b>=16 else m-12,d*B*.95,1,s),(b*4+q)*B+.01,-.05,.17,.5)
n=int(2.6*SR);t=np.arange(n)/SR
for ch in(0,1):
    ir=filt(rng.normal(size=n),180,3800)*np.exp(-t*2.6);ir[:int(.025*SR)]=0;ir/=np.sqrt((ir**2).sum())
    D[ch]+=.5*np.fft.irfft(np.fft.rfft(W[ch])*np.fft.rfft(ir,N),N)
S=D.T;S=S/np.abs(S).max();S=np.tanh(S*1.5);S*=.88/np.abs(S).max()
def out(p,x):
    w=wave.open(p,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
out('loop3.wav',S);out('twice3.wav',np.concatenate([S,S]))
print('loop s',N/SR,'nan',np.isnan(S).any(),'rms by 4 bars',[round(float(np.sqrt((x**2).mean())),3) for x in np.array_split(S,6)])
print('jump at seam',np.abs(S[0]-S[-1]).max(),'typical',np.abs(np.diff(S,axis=0)).mean(),'max',np.abs(np.diff(S,axis=0)).max())
