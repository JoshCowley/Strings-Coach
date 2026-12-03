import numpy as np,wave,sys,json
sr=48000;rng=np.random.default_rng(3)
def tone(m,dur,cents=0,kind='cello',amp=.15):
    f0=440*2**((m-69)/12)*2**(cents/1200);t=np.arange(int(sr*dur))/sr;B=2e-4 if kind=='guitar' else 5e-5
    vib=0 if kind=='guitar' else .004;w=2*np.pi*5.5;T=t+vib*(1-np.cos(w*t))/w;tilt=.6+rng.random()*.8;s=np.zeros_like(t)
    for h in range(1,25):
        f=h*f0*np.sqrt(1+B*h*h)
        if f>sr*.48:break
        a=h**-tilt*(.5+rng.random())*(.25 if h==1 and m<45 else 1);s+=a*np.sin(2*np.pi*f*T+rng.random()*6.28)
    env=np.minimum(1,t/.03)*np.minimum(1,(dur-t)/.05)
    if kind=='guitar':env*=np.exp(-t*.8)
    return amp*s*env
def take(chords,kind,dur=2.0,gap=.35,lead=1.0):
    out=[np.zeros(int(sr*lead))]
    for c in chords:
        x=sum(tone(m,dur,kind=kind) for m in c);out+= [x,np.zeros(int(sr*gap))]
    y=np.concatenate(out+[np.zeros(sr*2)]);y+=rng.normal(0,.002,len(y));y/=max(1,np.abs(y).max()/0.8);return y
def wav(name,y):
    with wave.open(name,'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((y*32767).astype('<i2').tobytes())
cello=[[53,62],[52,55],[55,62],[43,55],[48,57],[57,64]]
wav('cello_ok.wav',take(cello,'cello'))
bad=[c[:] for c in cello];bad[2]=[55]     # third double stop: top note missing
wav('cello_bad.wav',take(bad,'cello'))
G=[[48,52,55,60,64],[43,47,50,55,59,67],[50,57,62,66],[45,52,57,60,64],[40,47,52,56,59,64],[41,48,53,57,60,65]]
wav('guitar_ok.wav',take(G,'guitar',dur=2.2))
V=[[59,67],[64,67],[64,71],[55,67],[60,69],[69,76]]
wav('violin_ok.wav',take(V,'violin'))
Bs=[[43,50],[45,52],[48,55],[41,50],[43,52]]
wav('bass_ok.wav',take(Bs,'bass'))
