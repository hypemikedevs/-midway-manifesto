"""Render additive stadium overlay. Requires Pillow, numpy and FFmpeg."""
import subprocess
import numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageChops
rng=np.random.default_rng(85)
bursts=[]
for offset,x,y in [(0,355,110),(1.1,691,84),(1.52,590,150),(3.4,440,95),(4.65,795,125)]:
    v=rng.normal(size=(180,3))
    v=v/np.linalg.norm(v,axis=1)[:,None]*rng.uniform(70,155,(180,1))
    bursts.append((offset,x,y,v,rng.uniform(.75,1.75,180)))
with subprocess.Popen('ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s 960x320 -r 24 -i - -c:v libx264 -crf 22 -movflags +faststart -pix_fmt yuv420p art/lights.mp4'.split(),stdin=subprocess.PIPE) as proc:
    for frame in range(144):
        img=Image.new('RGB',(960,320))
        draw=ImageDraw.Draw(img)
        for offset,x,y,v,life in bursts:
            age=(frame/24-offset)%6
            if age>1.8:continue
            def project(t):
                points=v*(1-np.exp(-1.44*t))
                points[:,1]+=38*t*t
                return points[:,:2]/(1+points[:,2:]/410)+[x,y]
            for a,b,k in zip(project(age),project(max(0,age-.065)),life):
                if age<k:
                    power=min(1,(k-age)*2)
                    draw.line([tuple(a),tuple(b)],tuple(int(l*power) for l in (255,165,85)))
        proc.stdin.write(ImageChops.add(img,img.filter(ImageFilter.GaussianBlur(3))).tobytes())
