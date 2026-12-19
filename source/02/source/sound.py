"""Recreate Radio Post's sample library. Python + numpy + ffmpeg with libmp3lame.
All oscillators, resonant bodies, impulses and noise are computed here from scratch.
"""
import json
from pathlib import Path
import re
import subprocess
import numpy as np

BASE = Path(__file__).resolve().parents[1]
OUT = BASE / 'site/assets/audio'
OUT.mkdir(parents=True, exist_ok=True)
SR = 44100
rng = np.random.default_rng(1688074216)
sin, cos, exp, pi = np.sin, np.cos, np.exp, np.pi
TAU = pi*2
peaks = {}


def time(length):
    return np.arange(round(SR*length))/SR


def smooth(x):
    x = np.clip(x, 0, 1)
    return x*x*(3-2*x)


def gate(t, attack=.008, release=.015):
    return smooth(t/attack)*smooth((t[-1]-t)/release)


def envelope(t, points):
    return np.interp(t, *zip(*points))


def pitch(midi):
    return 440*2**((midi-69)/12)


def osc(freq, phase=0):
    return sin(TAU/SR*np.cumsum(freq) + phase)


def filter_signal(signal, low=0, high=21000, slope=4):
    # Smooth spectral rolloffs keep the short noises free from ringing.
    n = len(signal)
    hz = np.fft.rfftfreq(n,1/SR)
    curve = 1/np.sqrt(1+(hz/high)**(2*slope))
    if low:
        curve /= np.sqrt(1+(low/np.maximum(.1,hz))**(2*slope))
    return np.fft.irfft(np.fft.rfft(signal)*curve, n=n)


def noise(t, low=0, high=21000, slope=3):
    signal = filter_signal(rng.normal(0,1,len(t)),low,high,slope)
    return signal/np.std(signal)


def vary(t, speed):
    axis = np.arange(-1, (t[-1]+1)*speed+2)/speed
    return np.interp(t, axis, rng.normal(0,1,len(axis)))


def pan(signal, pos=0):
    theta = (np.clip(pos,-1,1)+1)*pi/4
    return np.array([signal*cos(theta),signal*sin(theta)])


def conv(a,b):
    n = len(a)+len(b)-1
    size = 2**int(np.ceil(np.log2(n)))
    return np.fft.irfft(np.fft.rfft(a,size)*np.fft.rfft(b,size),size)[:len(a)]


def room(signal,length=.76,delay=.02,high=6200,low=150):
    # Independent early reflections followed by a diffuse stereo tail.
    result = np.zeros_like(signal)
    t = time(length+delay)
    for side in range(2):
        tail = noise(t,low,high)*np.exp(-6*t/length)*smooth((t-delay)/.014)
        tail /= np.linalg.norm(tail)
        for i,w in enumerate([.68,.5,-.4,.25,-.26,.16]):
            j = round(SR*(delay+.009*i+rng.uniform(-.003,.003)))
            if 0 <= j < len(tail):
                tail[j] += w
        result[side] = conv(signal[side]*.78+signal[1-side]*.22,tail)
    return result


class Track:
    def __init__(self,seconds):
        self.data = np.zeros((2,round(seconds*SR)))

    def put(self, at, sound, level=1, pos=0):
        sound = pan(sound,pos) if sound.ndim == 1 else sound
        i = round(at*SR)
        end = min(i+sound.shape[1],self.data.shape[1])
        start = max(0,i)
        if start<end:
            self.data[:,start:end] += level*sound[:,start-i:end-i]


def click(f=1120, length=.105):
    t=time(length)
    burst = noise(t,500,11500)*exp(-t*430)
    for harmonic,gain,decay in [(1,.85,97),(1.56,.38,140),(2.4,.26,210),(.34,1.3,80)]:
        burst += sin(TAU*f*harmonic*t)*exp(-t*decay)*gain
    return burst*gate(t,.00035,.008)


def mallet(note, length=.8, tone=1):
    t=time(length)
    f=pitch(note)
    x = sin(TAU*f*t+.32*sin(TAU*2*f*t)*exp(-t*22))*exp(-4.3*t/length)
    for harmonic,amp,decay in [(2.002,.32,12),(3.97,.22,17),(6.72,.13,31)]:
        x += tone*amp*sin(TAU*f*harmonic*t)*exp(-t*decay/length)
    x += noise(t,850,7000)*exp(-t*230)*.15
    return x*gate(t,.002,.046)


def upright(note, length=.6):
    t=time(length)
    theta=TAU*pitch(note)*(t+.0015*(1-exp(-t*45)))
    wave = 1.25*sin(theta)+.71*sin(2*theta)*exp(-t*4)+.31*sin(3*theta)*exp(-t*5)+.16*sin(4*theta)*exp(-t*16)
    pluck = .19*noise(t,270,3700)*exp(-t*59)
    return (wave+pluck)*exp(-t*2.6/length)*gate(t,.005,.08)


def chirp(f1,f2,length,curvature=1):
    t=time(length)
    f = f1+(f2-f1)*(t/length)**curvature+10*sin(TAU*12*t)
    return (osc(f)+.17*osc(2*f)+.055*noise(t,1250,5000))*gate(t,.016,length*.64)


def finish(track, tail=.18):
    a = track.data
    # DC removal, gentle saturation, clean tails.
    a = np.vstack([filter_signal(c,26,18000,2) for c in a])
    a /= np.sqrt(np.mean(a*a))
    a = np.tanh(a*.215)
    return a * gate(time(a.shape[1]/SR),.012,tail)


def reception():
    length=16
    dry, fx=Track(length),Track(length)
    # Hand on the switch, four little stops, then a quick release.
    for at,hz,gain in [(.16,960,.64),(.207,580,.49),(.54,1800,.26),(.65,1460,.25),(.72,1600,.22),(1.42,1740,.27),(1.52,1240,.21),(2.23,1500,.25),(2.81,680,.5),(14.16,670,.45),(14.21,970,.34)]:
        dry.put(at,click(hz),gain)
    # Light maple knocks, a paw tapping in time.
    for at,hz in [(1.04,405),(1.24,540),(2.6,388),(2.73,481),(7.36,370),(7.58,451),(11.34,388),(11.53,516),(14.56,290),(14.77,366),(15.13,460)]:
        dry.put(at,click(hz,.15),.31)
    # A short melodic phrase for a small valve radio. The skeleton is audible in the dry cue.
    tune = [(0,72),(.32,76),(.5,79),(.85,81),(1.43,79),(1.74,76),(2.02,74),(2.34,72),(2.69,69),(3,67),(3.76,67),
            (4,72),(4.31,74),(4.5,76),(4.83,79),(5.47,76),(5.8,74),(6.02,72),(6.34,71),(6.67,74),(7,79),(7.5,81),
            (8,84),(8.32,81),(8.5,79),(8.83,76),(9.3,74),(9.52,76),(9.84,72),(10.46,79),(10.67,84)]
    for j,(beat, note) in enumerate(tune):
        dry.put(3+beat,mallet(note,.82 if j%4==3 else .56),.35 if j%3 else .48)
    # Keep three short passages for the listening table. The prints use the
    # same events as the full animation, with their neighbouring layers muted.
    tuning, tune_passage, birds = Track(3), Track(5), Track(1)
    tuning.put(0,dry.data[:,:3*SR])
    tune_passage.put(0,dry.data[:,3*SR:8*SR])
    # Soft, leafy stereo air under the whole scene.
    t = time(length)
    for p in [-.78,.78]:
        fx.put(0,noise(t,400,3200)*(.027+.009*vary(t,3))*gate(t,.12,.32),1,p)
    # Narrow-band hiss moves across the dial, falling away when it finds the tune.
    t = time(3.1)
    amp=envelope(t,[(0,0),(.14,.9),(.49,.32),(.75,.98),(1.02,.14),(1.36,.78),(1.8,.11),(2.27,.9),(2.6,.38),(2.74,0),(3,0)])
    hiss=noise(t,420,4800)*(.108+.014*vary(t,48))
    drift = 255+envelope(t,[(0,40),(.49,1900),(.8,610),(1.22,30),(1.37,1400),(1.9,30),(2.3,580),(2.8,0)])+vary(t,19)*19
    fx.put(.205,(hiss+.098*osc(drift)+.027*osc(drift*1.98))*amp,1,-.16)
    for _ in range(51):
        fx.put(.25+rng.random()*2.6,click(280+rng.random()*3500),rng.uniform(.018,.056),rng.uniform(-.36,.06))
    for at,midi in [(.84,76),(1.08,74),(1.74,67),(1.95,65),(2.5,71)]:
        fx.put(at,mallet(midi,.32),.24,-.15)
    tuning.put(0,fx.data[:,:3*SR])
    for i,chord in enumerate([[52,55,59,64],[52,57,60,64],[53,57,60,64],[53,59,62,67],[52,55,59,64],[49,55,57,64],[50,53,57,60],[50,53,59,62],[52,55,60,64],[53,57,59,62],[52,55,59,64]]):
        start = 3+i
        for j,note in enumerate(chord):
            for delay, level in [(.32,.088),(.8,.07)]:
                fx.put(start+delay+j*.008,mallet(note,.51,.7),level,-.4+.19*j)
        bass=[36,33,38,31,36,33,38,31,36,31,36][i]
        fx.put(start,upright(bass),.44,-.08)
        fx.put(start+.51,upright(bass+7,.42),.32,-.08)
        for dt in [0,.33,.5,.83]:
            t=time(.22)
            fx.put(start+dt,noise(t,4900,14000)*exp(-t*32)*gate(t,.002),.077 if dt==.5 else .034,.35)
        t=time(.26)
        fx.put(start+.49,noise(t,850,6200)*exp(-t*17)*gate(t,.019),.067,-.38)
    tune_passage.put(0,fx.data[:,3*SR:8*SR])
    # Two birds answer the little tune from either side.
    for start,side in [(6.21,.68),(10.24,-.61),(12.96,.6),(14.61,-.66)]:
        for at,f1,f2,d in [(0,1190,1570,.125),(.16,1570,2050,.16),(.34,1820,1310,.22)]:
            voice=chirp(f1,f2,d,.74)
            fx.put(start+at,voice,.119,side)
            if start==6.21:
                birds.put(.12+at,voice,.119,.35)
    for start in [2.68,7.32,11.38,14.48]:
        for j in range(5):
            t=time(.37)
            note=1700+700*rng.random()
            fx.put(start+j*.034,gate(t,.002)*exp(-t*20)*(sin(TAU*t*note)+.6*sin(TAU*1.49*t*note)),.055,.47)
    for label,excerpt in [('dial',tuning),('tune',tune_passage),('bird',birds)]:
        excerpt.put(0,room(excerpt.data,.43,.016,4500),.09)
        write(finish(excerpt,.22),label)
    wet=Track(length)
    wet.put(0,dry.data,.85)
    wet.put(0,fx.data)
    wet.put(0,room(wet.data,.65,.021,4600),.105)
    return finish(dry),finish(wet)


def bell(f,duration):
    t=time(duration)
    x=0
    for relative,level,decay in [(1,1,1.38),(.504,.27,1.7),(1.188,.4,2.45),(1.49,.43,2.3),(1.995,.5,2.63),(2.66,.23,2.42),(3.92,.22,3),(5.21,.125,4.8),(7.98,.15,10)]:
        x += level*exp(-t*decay)*(sin(TAU*f*relative*t)+.63*sin(TAU*(f*relative+1.3)*t))
    return x*gate(t,.0016,.14)


def harbour():
    length=20
    hull,fx=Track(length), Track(length)
    t=time(length)
    # Motor and hull resonances.
    engine=26.4+vary(t,.72)*.7+sin(t*4)*.17
    amp=(1+.3*sin(t*12)+vary(t,15)*.24)*gate(t,.48,2.8)
    motor = sum(osc(engine*i)*v for i,v in [(2,.32),(3,.49),(4,.20),(5,.18),(6,.07),(9,.044),(12,.032)])
    hull.put(0, (motor+.25*noise(t,37,180))*amp,.22)
    for at,n in [(1,694),(1.78,695),(12.95,696)]:
        hull.put(at,bell(n,3.8),.25)
        hull.put(at-.03,click(910),.27)
    # A bow wave with many moving, independently coloured splashes.
    for p in [-.92,.92]:
        slow=vary(t,.9)
        foam=gate(t,.5,.68)*(.6+.17*slow+.08*vary(t,5))
        swell=envelope(t,[(0,.6),(3,.32),(8,.56),(11,.4),(13,1.5),(15,1.1),(18,.67),(20,.32)])
        fx.put(0, (noise(t,420,4000)*.13+noise(t,55,380)*.34)*foam*swell,1,p)
        fx.put(0,noise(t,180,940)*(.021+.009*vary(t,.61))*gate(t,.63,1.32),1,p)
    for _ in range(190):
        at=rng.uniform(.05,19.6)
        s=rng.uniform(.06,.49)
        t=time(s)
        splosh=exp(-t*5/s)*gate(t,s*.13,s*.34)
        foam=noise(t,370+rng.random()*700,1450+rng.random()*5200)
        fx.put(at,(foam+.44*osc((220+790*rng.random())*(1+2.1*t/s)))*splosh,rng.uniform(.035,.15),rng.uniform(-.96,.96))
    # Air rushing through a pair of detuned brass reeds.
    for i,(start,dur) in enumerate([(3.42,4.7),(8.5,2.63)]):
        t=time(dur)
        rise=(1-.068*exp(-7*t)-.012*t/dur+.0022*vary(t,5))
        wind=(.91+.053*vary(t,11))*gate(t,.36,.48)
        horn=0
        for j,(freq,v) in enumerate([(87.31,.98),(130.87,.67),(174.85,.28)]):
            f0=freq*rise
            for k,(wt,d) in enumerate([(.62,1),(.33,2),(.21,3),(.107,4),(.055,5),(.048,7),(.025,8)]):
                horn+=osc(f0*d, k*.24+j*.92)*v*wt
        fx.put(start,(horn+.059*noise(t,340,3200))*wind,.68-.06*i,np.linspace(-.54+.51*i,.06+.33*i,len(t)))
    # Chains take the strain, then release.
    for group in [.31,2.3,11.6,15.85,16.63,17.4]:
        for j in range(6):
            at=group+j*.038+rng.uniform(0,.024)
            fx.put(at,click(rng.uniform(470,1820)),.096,-.37)
            fx.put(at,bell(rng.uniform(820,1360),.28),rng.uniform(.011,.031),-.43)
    for start in [11.1,16.48]:
        t=time(.82)
        fx.put(start,gate(t,.29,.42)*(.62*osc(155+vary(t,16)*27+88*sin(5*t))+.78*noise(t,270,920)),.079,.57)
    wet=Track(length)
    wet.put(0,hull.data,.87)
    wet.put(0,room(hull.data,2,.056,3100),.24)
    wet.put(0,room(fx.data,4.35,.118,2300,90),.26)
    wet.put(0,fx.data)
    return finish(hull,.82),finish(wet,.75)


def orbit():
    length=12
    dry, fx = Track(length), Track(length)
    # Three pitches from a station signature.
    notes=[(0,62),(.38,69),(.75,78),(1.875,62),(2.25,69),(2.625,78),
           (3.75,66),(4.125,71),(4.5,81),(5.625,66),(6,71),(6.375,81),
           (7.5,62),(7.875,69),(8.25,78),(9,74),(9.375,81),(9.75,90)]
    for i,(at,n) in enumerate(notes):
        d=.65 if i%3!=2 else 1.61
        t=time(d)
        hz=pitch(n)
        ph=TAU*hz*t
        sound=sin(ph+exp(-8*t)*1.9*sin(2*ph))+.21*sin(2*ph+.24*sin(TAU*t*7))+.1*sin(ph*3.001)
        ping=(sound*exp(-3*t/d)+.23*noise(t,2650,9000)*exp(-t*100))*gate(t,.004,.1)
        dry.put(.18+at,ping,.42)
        for e in range(1,5):
            fx.put(.18+at+.1875*e,ping,.3*.58**e,(1 if e%2 else -1)*.73)
    # The radio carrier bends into a warm chord.
    for j,(at,bass,chord) in enumerate([(0,38,[54,57,61,64]),(1.875,35,[54,59,62,66]),(3.75,31,[55,59,62,66]),(5.625,33,[55,59,61,64]),(7.5,38,[54,57,62,64]),(9,38,[54,57,62,66])]):
        for k,n in enumerate(chord):
            t=time(2.16)
            f=pitch(n)
            swell=gate(t,.26,.88)
            fx.put(at,(osc(f+sin(6*t+k))+.23*osc(2*f+sin(7*t))+.17*osc(3*f+cos(t*5)))*swell,.078,(-1)**k*.5)
        t=time(1.87)
        bassline=osc(pitch(bass)*(1+.94*exp(-53*t)))
        fx.put(at+.145,gate(t,.006,.65)*np.tanh(1.5*bassline)*exp(-t*1.5),.59)
        for i in range(4):
            t=time(.32)
            fx.put(at+.184+.375*i,noise(t,5800,13400)*exp(-t*28)*gate(t,.003),.054,(-1)**i*.42)
        for i in range(3 if j<5 else 1):
            t=time(.36)
            drum=osc(63+117*exp(-t*38))*exp(-t*10)
            fx.put(at+.18+i*.75,gate(t,.001)*(drum+.14*noise(t,430,5000)*exp(-t*98)),.41)
    for start,dur in [(.07,1.47),(2.81,.99),(4.73,1.48),(6.6,1.43),(8.37,.8),(9.65,2.13)]:
        t=time(dur)
        sweep=noise(t,600,5600)*.18+osc(142*2**(3.3*t/dur)+6*sin(t*32))
        fx.put(start,(sweep*gate(t,dur*.53,dur*.46)),.129,-cos(pi*t/dur))
        for j,n in enumerate([74,78,81,86,90]):
            fx.put(start+.086*j,mallet(n,.49,.44),.076,.87-.42*j)
    wet=Track(length)
    wet.put(0,dry.data)
    wet.put(0,room(dry.data,1.21,.016,7800),.2)
    wet.put(0,fx.data)
    wet.put(0,room(fx.data,1.72,.051,5900),.087)
    return finish(dry),finish(wet,.81)


def ffmpeg(track, args):
    raw=np.ascontiguousarray(track.T,dtype='<f4').tobytes()
    cmd=['ffmpeg','-hide_banner','-loglevel','info','-nostats','-f','f32le','-ar',str(SR),'-ac','2','-i','-'] + args
    return subprocess.run(cmd,input=raw,stdout=subprocess.PIPE,stderr=subprocess.PIPE,check=True).stderr.decode()


def write(track, name):
    report=ffmpeg(track,['-af','ebur128=peak=true','-f','null','-'])
    lu=float(re.findall(r'I:\s+([-+.0-9]+) LUFS',report)[-1])
    tp=float(re.findall(r'Peak:\s+([-+.0-9]+) dBFS',report)[-1])
    gain=min(-16.8-lu,-1.8-tp)
    track = track*10**(gain/20)
    print(f'{name:25} {len(track[0])/SR:.1f}s    {lu+gain:5.1f} LUFS   {tp+gain:+.1f} dBTP')
    ffmpeg(track,['-map_metadata','-1','-c:a','libmp3lame','-q:a','2','-y',str(OUT/(name+'.mp3'))])
    rms=np.array([np.sqrt(np.mean(seg**2)) for seg in np.array_split(track,320,axis=1)])
    peaks[name]=np.clip(np.rint(100*(rms/np.percentile(rms,99))**.7),3,100).astype(int).tolist()
    return track


if __name__ == '__main__':
    reel=Track(30)
    for label, creator, start, offset, amount in [
        ('good-reception',reception,0,0,10.4),
        ('night-ferry',harbour,9.56,.63,10.8),
        ('pocket-orbit',orbit,19.55,1.55,10.45)
    ]:
        a,b=creator()
        write(a,label+'-before')
        mixed=write(b,label)
        cue=mixed[:,round(offset*SR):round((offset+amount)*SR)]
        reel.put(start,cue*gate(time(amount),.025 if start==0 else .61,.76))
    write(reel.data,'showreel')
    (BASE/'source/peaks.json').write_text(json.dumps(peaks,separators=(',',':'))+'\n')
