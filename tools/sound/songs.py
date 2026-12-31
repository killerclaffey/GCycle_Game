# Instruments, and the first round of menu and garage loops. The ones in the game come from country.py.
import numpy as np, wave, sys
SR=44100
class Song:
    def __init__(s,bpm,bars,seed=5,swing=0):
        s.B=60/bpm;s.bars=bars;s.N=int(round(bars*4*s.B*SR));s.D=np.zeros((2,s.N));s.W=np.zeros((2,s.N));s.r=np.random.default_rng(seed);s.sw=swing;s.duck=[]
    def at(s,beat):   # swing moves every other sixteenth later
        k=round(beat*4);return (beat+(s.sw/4 if abs(beat*4-k)<.01 and k%2 else 0))*s.B
    def add(s,x,beat,pan,vol,send=0,j=.003):
        t=s.at(beat)+s.r.normal()*j;i=int(round(t*SR))%s.N;a,b=np.cos((pan+1)*np.pi/4)*vol,np.sin((pan+1)*np.pi/4)*vol;p=0
        while p<len(x):
            n=min(len(x)-p,s.N-i);q=x[p:p+n]
            for c,g in((0,a),(1,b)):
                s.D[c,i:i+n]+=q*g;
                if send:s.W[c,i:i+n]+=q*g*send
            p+=n;i=0
    def noise(s,n):return s.r.normal(size=n)
f=lambda m:440*2**((m-69)/12)
def filt(x,lo,hi,N=None):
    X=np.fft.rfft(x,N);q=np.fft.rfftfreq(N or len(x),1/SR);g=1/np.sqrt(1+(q/hi)**4)
    if lo:g=g*(q/lo)**2/np.sqrt(1+(q/lo)**4)
    return np.fft.irfft(X*g,N or len(x))
T=lambda d:np.arange(int(d*SR))/SR
def env(t,d,a,rel):return np.minimum(1,t/a)*np.where(t>d,np.exp(-(t-d)*rel),1)
def ep(m,d,v=1):
    t=T(d+.6);x=0
    for det in(-.05,.05):
        w=2*np.pi*f(m+det);x=x+np.sin(w*t+v*.95*np.exp(-t*2)*np.sin(w*t))
    return (x*.5+.07*v*np.exp(-t*10)*np.sin(2*np.pi*f(m)*14*t))*np.exp(-t*.75)*env(t,d,.006,7)*(1+.18*np.sin(2*np.pi*4*t))*v
def piano(m,d,v=1):
    t=T(d+.5);x=0;F=f(m)
    for k in range(1,12):
        h=k*np.sqrt(1+.0004*k*k);x=x+np.sin(2*np.pi*F*h*t+k)*k**-1.25*np.exp(-t*(.9+.45*k*F/300))*(1 if F*h<9000 else 0)
    return x*env(t,d,.003,9)*v*.6
def bass(m,d,v=1,slide=0,snap=0):
    t=T(d+.1);ph=2*np.pi*np.cumsum(f(m)*2**(-slide*np.exp(-t*16)/12))/SR
    x=sum(a*np.sin(k*ph)*np.exp(-t*(.7+k*.9)) for k,a in((1,1),(2,.6),(3,.32),(4,.18),(5,.1),(6,.06)))
    if snap:x=x*(1+.8*np.exp(-t*22))+snap*np.sin(7*ph)*np.exp(-t*55)+snap*.7*np.sin(11*ph)*np.exp(-t*80)
    return x*env(t,d,.006,45)*v
def sub(m,d,v=1):
    t=T(d+.15);w=2*np.pi*f(m)*t;return np.tanh(1.6*(np.sin(w)+.25*np.sin(2*w)))*env(t,d,.02,25)*v*.8
def pad(m,d,bright=1.7,att=.6):
    t=T(d+1.1);x=0
    for det in(-.1,0,.09):
        w=2*np.pi*f(m+det);x=x+sum(np.sin(k*w*t+det*40*k)*k**-bright for k in range(1,9) if f(m)*k<9000)
    return x/3*env(t,d,att,3.2)*(1+.1*np.sin(2*np.pi*.4*t))
def lead(m,d,v=1,slide=0,b=1.25):
    t=T(d+.25);vb=.006*np.clip((t-.25)/.4,0,1)*np.sin(2*np.pi*5.3*t);ph=2*np.pi*np.cumsum(f(m)*2**(-slide*np.exp(-t*18)/12)*(1+vb))/SR
    e=env(t,d,.02,14);x=sum(np.sin(k*ph)*k**-b*e**(1+.12*k) for k in range(1,14) if f(m)*k<8000 and k%2) + .5*sum(np.sin(k*ph*1.003)*k**-(b+.3)*e**(1+.12*k) for k in range(1,10) if f(m)*k<8000)
    return x*.5*v
def flute(m,d,v=1,slide=0):
    t=T(d+.2);vb=.0045*np.clip((t-.2)/.4,0,1)*np.sin(2*np.pi*5*t);ph=2*np.pi*np.cumsum(f(m)*2**(-slide*np.exp(-t*20)/12)*(1+vb))/SR
    e=env(t,d,.05,16);n=filt(np.random.default_rng(int(m*100+d*50)).normal(size=len(t)),f(m)*.8,f(m)*3)
    return (np.sin(ph)+.32*np.sin(2*ph)*e+.12*np.sin(3*ph)*e+.03*np.sin(4*ph)+.09*n*(1+2*np.exp(-t*25)))*e*(1+.1*np.sin(2*np.pi*5*t))*v
def nylon(m,d,v=1):
    t=T(d+.05);w=2*np.pi*f(m);x=sum(np.sin(w*k*t)*k**-1.45*np.sin(k*np.pi*.22)*np.exp(-t*(1.6+k*.9)) for k in range(1,13))
    return x*np.minimum(1,t/.002)*np.minimum(1,np.maximum(0,(d+.05-t))/.04)*v
def twang(m,d,v=1,bend=0,dr=2.2):   # electric guitar, a little overdriven. bend: starts this many semitones flat
    t=T(d+.15);vb=.007*np.clip((t-.3)/.4,0,1)*np.sin(2*np.pi*5.6*t);ph=2*np.pi*np.cumsum(f(m)*2**(-bend*np.exp(-(t/.11)**2)/12)*(1+vb))/SR
    x=sum(np.sin(k*ph)*k**-1.15*np.sin(k*np.pi*.17)*np.exp(-t*(.8+k*.35)) for k in range(1,16) if f(m)*k<7000)
    return filt(np.tanh(x*dr),120,3600)*env(t,d,.003,22)*v*.7
def organ(m,d,v=1):
    t=T(d+.06);w=2*np.pi*f(m)*t;l=1+.012*np.sin(2*np.pi*6.4*t)
    return sum(a*np.sin(k*w*1+.35*np.sin(2*np.pi*6.4*t)) for k,a in((.5,.6),(1,1),(1.5,.55),(2,.45),(3,.2),(4,.14)))*l*env(t,d,.006,60)*v*.4
def brass(m,d,v=1):
    t=T(d+.12);ph=2*np.pi*np.cumsum(f(m)*(1-.03*np.exp(-t*40)))/SR;e=env(t,d,.018,26);return sum(np.sin(k*ph+k)*k**-1.05*e**(1+.22*k) for k in range(1,16) if f(m)*k<7500)*v*.55
def bell(m,d,v=1):
    t=T(d);w=2*np.pi*f(m);return (np.sin(w*t+1.4*np.exp(-t*5)*np.sin(3.5*w*t))*np.exp(-t*2.4)+.2*np.sin(2*w*t)*np.exp(-t*4))*np.minimum(1,t/.002)*np.minimum(1,(d-t)/.1)*v
def nz(s,d,lo,hi,dec,att=.002):
    t=T(d);return filt(s.noise(len(t)),lo,hi)*np.exp(-t*dec)*np.minimum(1,t/att)*np.minimum(1,(d-t)/.02)
def kick(p=46,dep=2.2,dec=11):
    t=T(.32);return np.sin(2*np.pi*(p*t+dep*(1-np.exp(-t*36))))*np.exp(-t*dec)*np.minimum(1,(.32-t)/.03)+.25*np.exp(-t*400)
def snare(s,p=188,hi=8500,dec=20,body=.55):
    t=T(.26);return body*np.sin(2*np.pi*(p*t+1.2*(1-np.exp(-t*60))))*np.exp(-t*24)+nz(s,.26,1400,hi,dec)
def clap(s):
    x=np.zeros(int(.3*SR))
    for d in(0,.011,.022):
        n=nz(s,.25-d,900,6500,26 if d>.02 else 160);x[int(d*SR):int(d*SR)+len(n)]+=n
    return x
def rim():
    t=T(.09);return(np.sin(2*np.pi*1720*t)+.6*np.sin(2*np.pi*820*t))*np.exp(-t*75)
def ting(p,dec=16):   # a dropped wrench
    t=T(.5);return sum(a*np.sin(2*np.pi*p*r*t)*np.exp(-t*dec*(1+i*.5)) for i,(r,a) in enumerate(((1,1),(2.76,.6),(5.4,.35),(8.93,.18))))*np.minimum(1,(.5-t)/.05)
def ratchet(s,n,rate):
    x=np.zeros(int((n/rate+.05)*SR))
    for i in range(n):
        c=nz(s,.02,1800,6000,260)*(.7+.3*(i%2));k=int(i/rate*SR);x[k:k+len(c)]+=c
    return x
def finish(s,name,rev=2.6,wet=.45,drive=1.4,room=(180,4200),master=None):
    n=int(2.4*SR);t=np.arange(n)/SR
    for c in(0,1):
        ir=filt(s.noise(n),*room)*np.exp(-t*rev);ir[:int(.02*SR)]=0;ir/=np.sqrt((ir**2).sum());s.D[c]+=wet*np.fft.irfft(np.fft.rfft(s.W[c])*np.fft.rfft(ir,s.N),s.N)
    if master:s.D=master(s.D)
    # trim low rumble and even out, all in a circle so the seam stays clean
    X=np.fft.rfft(s.D,axis=1);q=np.fft.rfftfreq(s.N,1/SR);X*=(q/28)**2/np.sqrt(1+(q/28)**4);S=np.fft.irfft(X,s.N,axis=1).T
    S=S/np.sqrt((S**2).mean())*.16;S=np.tanh(S*drive)/drive;S*=min(.9/np.abs(S).max(),.17/np.sqrt((S**2).mean()));
    w=wave.open(name+'.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((S*32767).astype('<i2').tobytes());w.close()
    print(name,round(s.N/SR,3),'s peak',round(np.abs(S).max(),2),'rms',[round(float(np.sqrt((x**2).mean())),3) for x in np.array_split(S,8)],'seam',round(float(np.abs(S[0]-S[-1]).max()),4))
# ---------- menu 1: Coast Road. Bright city pop with slap bass and brass
def coast():
    s=Song(110,24,7);B=s.B
    A=[([61,64,68,71],45),([61,64,66,69],47),([59,63,66,71],44),([59,63,64,68],49),([57,61,64,68],42),([57,61,64,69],47),([59,63,66,68],40),([56,62,66,71],40)]
    M=[([57,61,64,68],42),([59,63,66,71],44),([61,64,68,71],45),([61,64,67,70],46),([59,63,66,71],44),([59,65,68,71],49),([57,61,64,68],42),([57,61,64,69],47)]
    C=A+M+A
    for b,(c,r) in enumerate(C):
        o=b*4;mid=8<=b<16;nx=C[(b+1)%24][1]
        for i,m in enumerate(c):s.add(pad(m+12,4*B,1.6),o,(-.5,.5,-.2,.3)[i],.03 if not mid else .042,.6)
        for q,d,v in((0,.45,.85),(.75,.2,.6),(1.5,.4,.75),(2.5,.2,.6),(3,.2,.45),(3.5,.4,.75)):
            for m in c:s.add(ep(m,d*B,v),o+q,-.3,.075,.25)
        for q,m,d,v in((0,r,.45,1),(.75,r+12,.14,.8),(1,r,.2,.55),(1.5,r+7,.3,.85),(1.75,r+12,.14,.75),(2,r,.35,.95),(2.75,r+12,.14,.85),(3,r+7,.25,.7),(3.5,nx-1 if nx!=r else r+7,.3,.85)):s.add(bass(m,d*B,v,0,.28),o+q,0,.27)
        for q in(0,1.75,2) if not mid else (0,2.5):s.add(kick(50),o+q,0,.42)
        for q in(1,3):s.add(snare(s),o+q,.03,.13,.4);s.add(clap(s),o+q,-.05,.05,.4)
        for k in range(16):s.add(nz(s,.06,7500,14500,75),o+k/4,.3,.075*(1,.35,.75,.45)[k%4],.05)
        for q in(.5,1.5,2.5,3.5):s.add(nz(s,.2,6500,13000,15),o+q,.3,.035,.1)
        if b in(1,5,17,21,7,15,23):
            for q,d in((2.5,.18),(3.25,.4)):
                for m in(c[0]+12,c[2]+12,c[3]+12):s.add(brass(m,d*B),o+q,.35,.035,.45)
        if b%8==7:
            for k,q in enumerate((3,3.25,3.5,3.75)):s.add(snare(s),o+q,(-.2,0,.1,.2)[k],.05+.02*k,.3)
    L=[(0,.5,73,.4),(0,1,76,.4),(0,1.5,80,1.7),(0,3.5,78,.45),(1,0,78,.9),(1,1,76,.45),(1,1.5,73,.45),(1,2,71,1.4),(2,.5,71,.4),(2,1,75,.4),(2,1.5,78,1.3),(2,3,75,.7),(3,0,76,1.4),(3,1.5,75,.45),(3,2,73,1.5),
       (4,.5,69,.4),(4,1,73,.4),(4,1.5,76,.45),(4,2,80,1.4),(4,3.5,81,.45),(5,0,81,.7),(5,.75,80,.7),(5,1.5,78,1.8),(5,3.5,76,.45),(6,0,78,.7),(6,.75,76,.7),(6,1.5,71,2.2)]
    for b,q,m,d in L:
        for o in(0,16):s.add(lead(m,d*B,1,1),(b+o)*4+q,.08,.075,.5);s.add(lead(m,d*B,.5),(b+o)*4+q+.75,-.5,.018,.5)
        s.add(bell(m+12,1.2),(b+16)*4+q,.45,.03,.6)
    for b,q,m,d in[(8,0,73,2.6),(8,3,76,.9),(9,0,75,2.6),(9,3,78,.9),(10,0,76,2.6),(10,3,80,.9),(11,0,79,1.8),(11,2,76,1.8),(12,0,78,1.4),(12,1.5,75,2.2),(13,0,77,1.4),(13,1.5,80,2.2),(14,0,81,2.4),(14,2.5,80,1.3),(15,0,78,3)]:s.add(flute(m,d*B,1,1),b*4+q,-.1,.085,.6);s.add(flute(m-12,d*B,1,1),b*4+q,.2,.03,.6)
    finish(s,'menu-coast-road')
# ---------- menu 2: Morning Map. Easy bossa: nylon guitar, flute, brushes
def morning():
    s=Song(98,24,11);B=s.B
    A=[([59,62,66,69],43),([57,61,64,69],42),([55,59,62,66],40),([54,57,61,64],38),([59,62,66,69],43),([55,59,64,66],37),([57,61,62,66],35),([56,59,62,66],40)]
    A2=A[:6]+[([55,59,62,66],40),([55,59,62,66],45)]
    M=[([57,62,65,69],46),([57,62,64,70],36),([55,60,64,67],45),([57,60,64,65],38),([58,62,65,69],43),([58,62,64,69],36),([57,60,64,67],41),([55,59,62,64],45)]
    C=A+M+A2
    for b,(c,r) in enumerate(C):
        o=b*4;mid=8<=b<16
        for i,m in enumerate(c):s.add(pad(m+(12 if i<2 else 0),4*B,2.1,.9),o,(-.4,.4,-.2,.2)[i],.032 if mid else .02,.7)
        for q,d in((0,.6),(1,.3),(1.5,.7),(2.5,.6),(3.5,.6)) if b%2==0 else ((.5,.6),(1.5,.7),(2.5,.3),(3,.6)):
            for i,m in enumerate(c):s.add(nylon(m,d*B+.12,.9),o+q+i*.008,-.35,.115,.3)
        for q,m,d in((0,r,1.3),(1.5,r,.4),(2,r+7,1.3),(3.5,r+7,.4)):s.add(bass(m,d*B,1),o+q,.02,.3)
        s.add(kick(44,1.6,13),o,0,.22);s.add(kick(44,1.6,13),o+2,0,.18)
        for q in((0,.75,1.5,2.5,3.25) if b%2==0 else (.5,1.25,2,3)):s.add(rim(),o+q,.3,.05,.45)
        for k in range(8):s.add(nz(s,.12,3500,11000,26,.02),o+k/2,.4,.045*(1,.6)[k%2],.15)
        for k in range(16):s.add(nz(s,.05,6000,13000,90),o+k/4,-.45,.02*(1,.5,.8,.5)[k%4],.1)
    L=[(0,.5,74,.9),(0,1.5,78,.45),(0,2,81,1.8),(1,0,80,.9),(1,1,76,.45),(1,1.5,73,2),(2,.5,71,.9),(2,1.5,74,.45),(2,2,78,1.8),(3,0,76,.9),(3,1,73,.45),(3,1.5,69,2),(4,.5,74,.9),(4,1.5,78,.45),(4,2,83,1.8),(5,0,81,.9),(5,1,79,.45),(5,1.5,76,1.2),(5,3,78,.9),(6,0,78,2.4),(7,1,74,.45),(7,1.5,76,.45),(7,2,78,1.4)]
    for b,q,m,d in L:
        s.add(flute(m,d*B,1,1),b*4+q,.12,.12,.5)
        if b<6:s.add(ep(m,d*B,.9),(b+16)*4+q,.15,.13,.45);s.add(flute(m+0,d*B,.8,1),(b+16)*4+q,.3,.05,.6)
    for b,q,m,d in[(22,0,78,1.4),(22,1.5,76,.45),(22,2,74,1.5),(23,0,73,.9),(23,1,74,.45),(23,1.5,76,1.8)]:s.add(flute(m,d*B,1,1),b*4+q,.12,.12,.5)
    for b,q,m,d in[(8,.5,77,.4),(8,1,81,1.6),(8,3,79,.8),(9,0,76,2.6),(10,.5,76,.4),(10,1,79,1.6),(10,3,77,.8),(11,0,74,2.6),(12,.5,74,.4),(12,1,77,1.6),(12,3,76,.8),(13,0,74,1.4),(13,1.5,72,1.6),(14,0,69,.7),(14,.75,72,.7),(14,1.5,76,2),(15,0,74,1.4),(15,1.5,73,2)]:s.add(nylon(m,d*B+.5,1),b*4+q,.1,.3,.5);s.add(bell(m+12,1.4,.7),b*4+q,-.3,.02,.7)
    finish(s,'menu-morning-map',2.2,.5)
# ---------- menu 3: Night Shift. Smooth drum and bass, the way racing game menus used to sound
def night():
    s=Song(170,40,13);B=s.B
    P=[([60,64,67,71],45),([57,60,64,67],41),([55,59,64,67],36),([57,59,62,66],43),([57,60,65,67],38),([57,60,64,71],41),([55,59,62,64],40),([55,59,62,67],43)]
    for h in range(20):
        c,r=P[h%8] if h<16 else [([57,60,64,67],41),([59,62,67,69],43),([60,64,67,71],45),([59,62,64,68],40)][h-16];o=h*8;brk=8<=h<12
        for i,m in enumerate(c):s.add(pad(m,8*B,1.65,1),o,(-.6,.6,-.3,.3)[i],.055,.7);s.add(pad(m+12,8*B,2,1.4),o,(.5,-.5,.2,-.2)[i],.018,.8)
        for k,q in enumerate((0,.75,1.5,3,3.75,4.5,5.5,6.5)):s.add(ep(c[(k*3)%4]+12*(k%3==1),.7*B,.8),o+q,(-.4,.4)[k%2],.085,.55)
        for q,m,d in((0,r-0,2.6),(3,r,.8),(4.5,r+7 if r<41 else r-5,1.2),(6,r,1.7)):s.add(sub(m if m>=33 else m+12,d*B),o+q,0,.27)
        for bar in(0,4):
            e=o+bar
            if not brk:
                for q in(0,2.5) if bar==0 else (0,1.75,2.5):s.add(kick(52,2,13),e+q,0,.42)
                for q in(1,3):s.add(snare(s,205,9500,19,.6),e+q,.02,.2,.25)
                for q,v in((1.75,.05),(2.25,.045),(3.75,.055)):s.add(snare(s,215,7000,30,.3),e+q,.05,v,.2)
            else:
                s.add(kick(52,2,13),e,0,.3);s.add(rim(),e+1.5,.2,.07,.6);s.add(rim(),e+3,-.2,.07,.6)
            for k in range(8):s.add(nz(s,.06,7000,14500,60 if k%2 else 38),e+k/2,.25,.07*(1,.65)[k%2]*(.6 if brk else 1),.08)
            if not brk:
                for q in(.75,2.75):s.add(nz(s,.05,8000,15000,80),e+q,-.25,.03,.05)
    L=[(0,2,76,1.8),(0,4,79,.9),(0,5,83,2.8),(1,1,81,1.8),(1,3,79,.9),(1,4,76,3.5),(2,2,74,1.8),(2,4,76,.9),(2,5,79,2.8),(3,1,78,1.8),(3,3,74,.9),(3,4,71,3.5),(4,2,72,1.8),(4,4,76,.9),(4,5,81,2.8),(5,1,79,1.8),(5,3,76,.9),(5,4,72,3.5),(6,2,74,1.4),(6,3.5,79,1.4),(6,5,78,2.6),(7,1,74,1.8),(7,3,71,4)]
    for h,q,m,d in L:
        s.add(piano(m,d*B,1),h*8+q,.1,.13,.65);s.add(piano(m,d*B,.6),h*8+q+1.5,-.5,.04,.7)
        s.add(lead(m-12,d*B,.8,2,1.6),(h+(12 if h>=0 and h<4 else 100 if h>5 else 12))*8+q if h<4 else h*8+q,-.05,.05 if h<4 else 0,.7)
    for h,q,m,d in[(8,0,88,1),(8,3,83,1),(8,6,79,1),(9,1,84,1),(9,4,79,1),(9,6,76,1),(10,0,86,1),(10,3,83,1),(10,6,79,1),(11,1,86,1),(11,4,81,1),(11,6,78,1),(16,1,81,2.5),(16,4,84,3),(17,0,83,2.5),(17,4,79,3),(18,1,83,2.5),(18,4,86,3),(19,0,80,3),(19,4,76,3)]:s.add(bell(m,2.2),h*8+q,.3,.075,.8)
    finish(s,'menu-night-shift',1.9,.55,1.5)
# ---------- garage 1: Shop Radio. Dusty and slow, out of a small speaker on the bench
def radio():
    s=Song(82,16,17,.34);B=s.B
    C=[([60,64,65,69],38),([59,64,65,69],43),([59,62,64,67],36),([61,65,67,71],45)]*2+[([57,60,64,65],41),([56,60,62,65],41),([55,59,62,64],40),([55,61,64,70],45),([60,64,65,69],38),([59,63,65,69],43),([59,62,64,67],36),([59,61,65,67],45)]
    for b,(c,r) in enumerate(C):
        o=b*4
        for q,d,v in((0,1.2,.9),(1.75,.5,.6),(2.5,1.1,.75)):
            for i,m in enumerate(c):s.add(ep(m,d*B,v),o+q+i*.012,-.15,.12,.25,.005)
        nx=C[(b+1)%16][1]
        for q,m,d,v in((0,r,1.2,1),(1.5,r+7,.35,.7),(1.75,r+12,.2,.6),(2.5,r,.7,.9),(3.5,nx+(1 if nx<r else -1),.4,.75)):s.add(bass(m,d*B,v,.6),o+q,.05,.36)
        for q,v in((0,.5),(1.75,.25),(2.5,.42)):s.add(kick(50,2,12),o+q,0,v,0,.006)
        for q in(1,3):s.add(snare(s,175,5000,22,.7),o+q+.02,.05,.24,.2,.004)
        if b%2:s.add(snare(s,175,4000,30,.3),o+3.75,.05,.07,.2)
        for k in range(8):s.add(nz(s,.08,5000,11000,45),o+k/2,.25,.06*(1,.55)[k%2],.05,.006)
        s.add(nz(s,.25,5000,10000,14),o+3.5,.25,.04)
    G=[(0,.5,77,.35),(0,.75,76,.2),(0,1,72,.8),(0,2.25,69,.4),(0,2.75,72,1),(1,1,74,.35),(1,1.5,76,.35),(1,2,71,1.4),(2,.5,76,.35),(2,.75,74,.2),(2,1,71,.8),(2,2.25,67,.4),(2,2.75,69,1),(3,1,70,.35),(3,1.5,73,.35),(3,2,76,.4),(3,2.5,79,1),
       (8,.5,76,.4),(8,1,79,.4),(8,1.5,81,1.6),(9,.5,80,.4),(9,1,77,.4),(9,1.5,74,1.6),(10,.5,74,.4),(10,1,76,.4),(10,1.5,79,1.4),(11,.5,78,.4),(11,1,76,.4),(11,1.5,73,1.4),(12,0,72,.4),(12,.5,76,.4),(12,1,77,1.8),(13,.5,75,.4),(13,1,74,.4),(13,1.5,71,1.5),(14,.5,71,.4),(14,1,74,.4),(14,1.5,76,1.8)]
    for b,q,m,d in G:s.add(nylon(m,d*B+.25,1),b*4+q,.25,.34,.35,.008)
    for b,q,m,d in[(4,.5,69,1.2),(4,2,72,1.5),(5,.5,71,1.2),(5,2,69,1.5),(6,.5,67,1.2),(6,2,71,1.5),(7,.5,70,1.2),(7,2,73,1.5)]:s.add(flute(m,d*B,1,1.5),b*4+q,-.25,.1,.5)
    for q in(27.5,59.5):s.add(ting(1650),q,.5,.03,.4)
    def small(D):
        n=D.shape[1];q=np.fft.rfftfreq(n,1/SR);X=np.fft.rfft(D,axis=1);X*=(.25+.75*(q/170)**2/(1+(q/170)**2))/np.sqrt(1+(q/5200)**6)*(1+.5*np.exp(-((q-1100)/700)**2));Y=np.fft.irfft(X,n,axis=1);Y=np.tanh(Y*1.5)/1.5
        m=Y.mean(0);Y=.65*Y+.35*m   # nearly mono, like the radio it is
        t=np.arange(n)/n*2*np.pi;pos=(np.arange(n)+SR*.0009*(np.sin(t*24)+.5*np.sin(t*61)))%n;i=pos.astype(int);fr=pos-i;Y=Y[:,i]*(1-fr)+Y[:,(i+1)%n]*fr
        lv=np.sqrt((Y**2).mean());cr=np.zeros(n);k=s.r.integers(0,n-60,int(n/SR*7));
        for a in k:cr[a:a+30]+=np.exp(-np.arange(30)/6)*s.r.uniform(-.5,.5)
        return Y+lv*(filt(cr,700,6000)*1.1+filt(s.noise(n),400,6000)*.028)
    finish(s,'garage-shop-radio',3.2,.35,1.5,(200,3500),small)
# ---------- garage 2: Lost the Ten Millimeter. A blues shuffle where the wrenches keep time
def ten():
    s=Song(104,24,19);B=s.B;sh=2/3
    R=[45,50,45,45,50,50,45,42,47,52,45,52]*2;Q={45:[61,64,67,71],50:[60,64,66,69],52:[62,64,68,71],42:[61,64,66,70],47:[60,62,66,69]}
    for b,r in enumerate(R):
        o=b*4;c=Q[r];nx=R[(b+1)%24];stop=b in(0,1,2) and 0
        W=[r,r+4 if r not in(42,47) else r+(4 if r==42 else 3),r+7,(nx+1 if nx<r+7 else nx-1)] if b%2==0 else [r+12 if r<47 else r,r+10 if r<47 else r+3,r+7,nx-1 if nx>38 else nx+1]
        for q,m in enumerate(W):s.add(bass(m,.85*B,1 if q%2==0 else .85,.3),o+q,0,.32)
        if b%4==3:s.add(bass(W[3],.2*B,.6),o+3+sh,0,.25)
        for q in(sh,1+sh,2+sh,3+sh):
            for m in c:s.add(organ(m,.2*B,.9),o+q,-.35,.055,.3)
        if b>=12:
            for m in c[1:]:s.add(organ(m+12,3.6*B,.5),o,-.35,.02,.5)
        s.add(kick(50,2,12),o,0,.4);s.add(kick(50,2,12),o+2,0,.34);
        if b%2:s.add(kick(50,2,12),o+2+sh,0,.2)
        for q in(1,3):s.add(snare(s,190,6000,24,.5),o+q,.05,.13,.25);s.add(ting((1480,1870)[q//2],13),o+q,.45,.075,.4)
        for q in range(4):
            s.add(nz(s,.12,5000,12000,24),o+q,.3,.06,.1);s.add(nz(s,.07,5000,12000,50),o+q+sh,.3,.05,.1)
        if b%4==1:s.add(ratchet(s,9,26),o+3,-.5,.17,.25)
        if b in(11,23):
            for k,(q,p) in enumerate(((2,1100),(2+sh,1320),(3,1650),(3+sh,2200))):s.add(ting(p,10),o+q,(-.5,.5)[k%2],.08,.5)
    a=.33
    L=[(0,0,76,.5,1),(0,sh,79,.3,0),(0,1,81,1.3,1),(0,2+sh,79,.3,0),(0,3,76,.9,0),(1,sh,74,.3,0),(1,1,76,.3,0),(1,1+sh,72,.3,0),(1,2,69,1.6,0),(2,sh,73,.3,1),(2,1,76,.6,0),(2,2,69,1.6,0),(3,1,67,.3,0),(3,1+sh,69,1.5,0),
       (4,0,74,.5,1),(4,sh,78,.3,0),(4,1,81,1.3,0),(4,2+sh,79,.3,0),(4,3,78,.9,0),(5,sh,76,.3,0),(5,1,74,.3,0),(5,1+sh,72,.3,0),(5,2,69,1.6,0),(6,sh,73,.3,1),(6,1,76,1.2,0),(6,3,79,.8,1),(7,0,78,.6,0),(7,1,76,.6,0),(7,2,73,1.4,0),
       (8,0,74,.6,0),(8,1,78,.6,0),(8,2,81,1.5,1),(9,0,80,.6,0),(9,1,76,.6,0),(9,2,74,1.5,0),(10,0,73,.6,1),(10,sh,76,.3,0),(10,1,81,2.4,2),
       (12,0,81,1.3,2),(12,1+sh,79,.3,0),(12,2,76,.6,0),(12,3,79,.8,1),(13,0,81,.6,0),(13,1,78,.6,0),(13,2,74,1.5,0),(14,sh,76,.3,0),(14,1,79,.3,0),(14,1+sh,76,.3,0),(14,2,73,1.5,1),(15,1,72,.3,1),(15,1+sh,69,1.8,0),
       (16,0,86,1.3,2),(16,1+sh,84,.3,0),(16,2,81,1.5,0),(17,sh,78,.3,0),(17,1,81,.3,0),(17,1+sh,78,.3,0),(17,2,74,1.5,0),(18,0,76,.6,1),(18,1,79,.6,0),(18,2,81,1.6,0),(19,0,82,.6,0),(19,1,78,.6,0),(19,2,76,1.5,0),
       (20,0,78,.6,0),(20,1,81,.6,0),(20,2,83,1.5,1),(21,0,80,.6,0),(21,1,76,.6,0),(21,2,74,1.5,0),(22,0,73,.6,1),(22,sh,76,.3,0),(22,1,69,2.2,0)]
    for b,q,m,d,bd in L:s.add(twang(m-12,d*B*.95,1,bd),b*4+q,.18,.17,.4,.004)
    finish(s,'garage-lost-the-ten',2.8,.32,1.6)

# ---------- menu 4: Main Street. Sunny and a bit daft: bouncing piano, whistling, ukulele, handclaps, a bike bell
def whistle(m,d,v=1,slide=1.5):
    t=T(d+.12);vb=.008*np.clip((t-.15)/.3,0,1)*np.sin(2*np.pi*5.8*t);ph=2*np.pi*np.cumsum(f(m)*2**(-slide*np.exp(-t*28)/12)*(1+vb))/SR
    n=filt(np.random.default_rng(int(m*90+d*70)).normal(size=len(t)),f(m)*.9,f(m)*1.6);return (np.sin(ph)+.05*np.sin(2*ph)+.07*n)*env(t,d,.035,30)*v
def street():
    s=Song(116,24,23,.22);B=s.B
    A=[([57,60,65,69],41),([57,60,62,66],38),([58,62,65,67],43),([58,60,64,67],36),([57,60,65,69],41),([57,60,63,65],41),([58,62,65,70],46),([58,61,64,67],36)]
    A2=A[:4]+[([57,60,65,69],41),([57,60,62,66],38),([58,62,65,67],43),([58,60,64,67],36)]
    M=[([58,62,65,69],46),([58,61,64,67],46),([57,60,64,65],45),([57,60,62,66],38),([58,62,65,67],43),([59,62,65,67],43),([58,60,65,67],36),([58,60,64,67],36)]
    C=A+M+A2
    for b,(c,r) in enumerate(C):
        o=b*4;mid=8<=b<16;fi=r+7 if r<43 else r-5
        for q,m,d in((0,r,.55),(1.5,r,.2),(2,fi,.55),(3,fi if b%2 else r,.3),(3.5,C[(b+1)%24][1]-1,.3)):s.add(bass(m,d*B,1,.4,.1),o+q,0,.33)
        for q in(1,3):
            for m in c:s.add(piano(m,.22*B,.9),o+q,-.25,.13,.25)
        for q in(.5,1.75,2.5):
            for m in c[1:]:s.add(piano(m,.15*B,.6),o+q,-.25,.09,.25)
        for q in((0,.5,.75,1.25,1.5,2,2.5,2.75,3.25,3.5)):
            up=q in(.5,1.5,2.5,3.5)
            for i,m in enumerate(c[::-1] if up else c):s.add(nylon(m+12,.28*B,.8),o+q+i*.018,.45,.075 if not mid else .1,.2)
        for q in((0,2,2.75) if not mid else (0,2)):s.add(kick(52,2,14),o+q,0,.38)
        for q in(1,3):s.add(clap(s),o+q,.05,.13,.4);s.add(snare(s,200,7000,28,.35),o+q,0,.08,.2)
        for k in range(16):s.add(nz(s,.05,5500,13000,80,.008),o+k/4,.35,.05*(1,.4,.75,.4)[k%4],.08)
        if mid:
            for i,m in enumerate(c[1:]):s.add(pad(m+12,4*B,1.9,.3),o,(-.5,.5,0)[i],.03,.6)
        if b%8==7:
            for q in(2,2.25):s.add(bell(95,.9),o+q,.4,.06,.6);s.add(bell(100,.9),o+q,.4,.035,.6)
        if b in(3,19):
            for q,d in((2.5,.2),(3,.2),(3.5,.35)):
                for m in(c[1]+12,c[2]+12,c[3]+12):s.add(brass(m,d*B),o+q,-.35,.035,.4)
    L=[(0,0,81,.45),(0,.5,84,.45),(0,1,84,.9),(0,2.5,81,.45),(0,3,79,.45),(0,3.5,77,.45),(1,0,78,.9),(1,1,81,.45),(1,1.5,74,1.6),(2,0,79,.45),(2,.5,82,.45),(2,1,82,.9),(2,2.5,79,.45),(2,3,77,.45),(2,3.5,74,.45),(3,0,76,.45),(3,.5,79,.45),(3,1,72,1.2),
       (4,0,81,.45),(4,.5,84,.45),(4,1,84,.9),(4,2.5,81,.45),(4,3,79,.45),(4,3.5,77,.45),(5,0,75,.9),(5,1,77,.45),(5,1.5,81,1.6),(6,0,82,.7),(6,.75,81,.25),(6,1,79,.45),(6,1.5,77,.45),(6,2,74,1.2),(7,0,76,.45),(7,.5,79,.45),(7,1,77,.45),(7,1.5,76,.4)]
    for b,q,m,d in L:
        s.add(whistle(m,d*B*.9),b*4+q,.05,.13,.45)
        if b<4:s.add(whistle(m,d*B*.9),(b+16)*4+q,-.1,.11,.45);s.add(whistle(m-(5 if m in(84,81,79) else 4) if m!=78 else 74,d*B*.9),(b+16)*4+q,.3,.05,.45)
    for b,q,m,d in[(20,0,81,.45),(20,.5,84,.45),(20,1,84,.9),(20,2.5,86,.45),(20,3,84,.45),(20,3.5,81,.45),(21,0,78,.9),(21,1,81,.45),(21,1.5,84,1.6),(22,0,82,.7),(22,.75,81,.25),(22,1,79,.45),(22,1.5,77,.45),(22,2,79,1.2),(23,0,76,.45),(23,.5,79,.45),(23,1,77,1.1)]:s.add(whistle(m,d*B*.9),b*4+q,.05,.13,.45)
    for b,q,m,d in[(8,0,74,1.4),(8,1.5,77,.45),(8,2,81,1.6),(9,0,79,1.4),(9,1.5,76,.45),(9,2,73,1.6),(10,0,76,.9),(10,1,77,.45),(10,1.5,79,.45),(10,2,72,1.6),(11,0,74,.9),(11,1,72,.45),(11,1.5,69,2),(12,0,70,1.4),(12,1.5,74,.45),(12,2,79,1.6),(13,0,77,1.4),(13,1.5,74,.45),(13,2,71,1.6),(14,0,72,.45),(14,.5,74,.45),(14,1,77,1.8),(15,0,76,.45),(15,.5,77,.45),(15,1,79,1.6)]:
        s.add(piano(m,d*B,1),b*4+q,.15,.24,.4);s.add(piano(m+12,d*B,.7),b*4+q,.15,.14,.4)
    finish(s,'menu-main-street',3,.35)
globals()[sys.argv[1]]()
