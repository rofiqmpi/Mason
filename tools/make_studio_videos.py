#!/usr/bin/env python3
"""Mason Studio tile videos: original hand-drawn cartoon animations.

Every tile is a real animated scene (characters move, water flows, wings
flap) rendered frame-by-frame with PIL — never a zoom/pan of a still.
Output: 480x360, 24fps, 4s seamless loops (phase-based, t in [0,1)).
"""
import math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter

W, H, FPS, DUR = 480, 360, 24, 4
N = FPS * DUR
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "studio-videos-v2")
os.makedirs(OUT, exist_ok=True)
TAU = math.tau

def lerp(a, b, t): return a + (b - a) * t
def mix(c1, c2, t): return tuple(int(lerp(a, b, t)) for a, b in zip(c1, c2))
def grad(w, h, top, bot):
    im = Image.new("RGB", (w, h))
    d = ImageDraw.Draw(im)
    for y in range(h):
        d.line([(0, y), (w, y)], fill=mix(top, bot, y / max(h - 1, 1)))
    return im
def ell(d, cx, cy, rx, ry, **kw): d.ellipse([cx-rx, cy-ry, cx+rx, cy+ry], **kw)
def circ(d, cx, cy, r, **kw): ell(d, cx, cy, r, r, **kw)
def rrect(d, box, r, **kw): d.rounded_rectangle(box, radius=r, **kw)
def poly(d, pts, **kw): d.polygon(pts, **kw)
def line(d, pts, fill, w=3): d.line(pts, fill=fill, width=max(1,int(round(w))), joint="curve")
def star(d, cx, cy, r, fill, rot=0):
    pts = []
    for i in range(10):
        a = rot + i * math.pi / 5 - math.pi / 2
        rr = r if i % 2 == 0 else r * 0.45
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    poly(d, pts, fill=fill)
def cloud(d, cx, cy, s, fill=(255,255,255)):
    for dx, dy, r in [(-30,4,20),(0,-6,27),(30,4,21),(0,7,24)]:
        circ(d, cx+dx*s, cy+dy*s, r*s, fill=fill)
def tree(d, x, y, s, trunk=(110,72,40), leaf=(46,140,70)):
    d.rectangle([x-5*s, y-46*s, x+5*s, y], fill=trunk)
    for dx, dy, r in [(0,-78,34),(-26,-56,24),(26,-56,24)]:
        circ(d, x+dx*s, y+dy*s, r*s, fill=leaf)
def house(d, x, y, s, wall, roof):
    d.rectangle([x-34*s, y-44*s, x+34*s, y], fill=wall)
    poly(d, [(x-42*s,y-44*s),(x,y-78*s),(x+42*s,y-44*s)], fill=roof)
    rrect(d, [x-9*s, y-30*s, x+9*s, y], 6*s, fill=(120,74,42))
    for dx in (-20, 20):
        d.rectangle([x+dx*s-7*s, y-36*s, x+dx*s+7*s, y-22*s], fill=(255,224,130))
def bird(d, x, y, s, flap, col=(40,50,80)):
    w = 12*s*(0.4+0.6*abs(math.sin(flap)))
    line(d, [(x-w, y-6*s*math.sin(flap)), (x, y), (x+w, y-6*s*math.sin(flap))], col, max(2,int(3*s)))
def sparkles(d, t, pts, col=(255,240,170)):
    for i,(x,y) in enumerate(pts):
        ph = (t*2 + i*0.37) % 1
        r = 3 + 6*math.sin(ph*math.pi)
        if r > 3.5: star(d, x, y, r, col, rot=t*TAU+i)

# ---------------------------------------------------------------- scenes
def s_robot(t):
    im = grad(W,H,(135,206,250),(224,246,255)); d = ImageDraw.Draw(im,'RGBA')
    circ(d, 412, 58, 30, fill=(255,214,64)); circ(d,412,58,42,fill=(255,230,140,90))
    for i in range(3):
        x = ((i*210 + t*70) % 620) - 70
        cloud(d, x, 52+i*30, 0.8, (255,255,255))
    for i in range(4):
        bx = ((i*150 + t*260) % 640) - 80
        bird(d, bx, 70+ (i%3)*26 + 6*math.sin(t*TAU*2+i), 1, t*TAU*6+i)
    ell(d, 90, 392, 300, 120, fill=(96,190,92)); ell(d, 430, 400, 320, 130, fill=(74,172,80))
    house(d, 84, 262, 1.0, (255,238,200), (214,84,66))
    house(d, 398, 250, 0.85, (255,226,214), (90,120,210))
    tree(d, 168, 272, 0.9); tree(d, 330, 282, 1.05); tree(d, 452, 300, 0.8)
    # waterfall with moving streaks
    d.rectangle([222,196,262,316], fill=(120,205,245))
    for i in range(7):
        x = 228 + i*5
        off = (t*180 + i*37) % 120
        line(d, [(x,196+off-40),(x,196+off)], (255,255,255), 3)
    ell(d, 242, 322, 58, 16, fill=(150,220,250))
    for i in range(5):
        ph = (t + i*0.2) % 1
        d.arc([242-14-ph*36, 316-6-ph*10, 242+14+ph*36, 328+ph*10], 0, 360, fill=(255,255,255,180), width=2)
    # robot: bobbing, waving arm, blinking eyes, antenna light
    bob = 7*math.sin(t*TAU*2); cx, cy = 140, 292+bob
    ell(d, cx, 338, 42, 9, fill=(0,0,0,45))
    line(d, [(cx-16,cy+30),(cx-20,cy+46)], (70,80,95), 9); line(d, [(cx+16,cy+30),(cx+20,cy+46)], (70,80,95), 9)
    ell(d, cx-22, cy+48, 13, 6, fill=(50,58,72)); ell(d, cx+22, cy+48, 13, 6, fill=(50,58,72))
    rrect(d, [cx-34,cy-6,cx+34,cy+36], 16, fill=(240,244,248), outline=(90,104,124), width=3)
    circ(d, cx, cy+14, 11, fill=(64,190,230)); circ(d, cx, cy+14, 6, fill=(190,240,255))
    wave = math.sin(t*TAU*4)
    line(d, [(cx+32,cy+4),(cx+58,cy-24+10*wave)], (70,80,95), 10)
    circ(d, cx+60, cy-28+10*wave, 10, fill=(240,244,248), outline=(90,104,124), width=3)
    line(d, [(cx-32,cy+4),(cx-52,cy+22+6*math.sin(t*TAU*2))], (70,80,95), 10)
    circ(d, cx-54, cy+24+6*math.sin(t*TAU*2), 9, fill=(240,244,248), outline=(90,104,124), width=3)
    rrect(d, [cx-36,cy-58,cx+36,cy-8], 20, fill=(248,250,252), outline=(90,104,124), width=3)
    rrect(d, [cx-27,cy-49,cx+27,cy-17], 13, fill=(24,34,52))
    blink = 0.12 if (t*2 % 1) > 0.93 else 1
    ell(d, cx-12, cy-33, 6, 7*blink, fill=(110,230,255)); ell(d, cx+12, cy-33, 6, 7*blink, fill=(110,230,255))
    d.arc([cx-9,cy-30,cx+9,cy-16], 15, 165, fill=(110,230,255), width=3)
    line(d, [(cx,cy-58),(cx,cy-74)], (90,104,124), 4)
    glow = int(160+95*math.sin(t*TAU*4))
    circ(d, cx, cy-79, 7, fill=(255,90,90)); circ(d, cx, cy-79, 12, fill=(255,90,90,glow//3))
    for i in range(14):
        x = 24 + (i*67) % 440; y = 322 + (i*29) % 30
        circ(d, x, y, 4, fill=[(255,110,150),(255,205,60),(170,120,255)][i%3])
    return im

def s_fox(t):
    im = grad(W,H,(16,52,66),(38,110,92)); d = ImageDraw.Draw(im,'RGBA')
    circ(d, 66, 56, 26, fill=(245,240,205)); circ(d, 54, 48, 22, fill=(16,52,66))
    for layer,(col,base,sp) in enumerate([((24,84,74),300,60),((18,66,58),330,120)]):
        for i in range(7):
            x = ((i*96 - t*sp) % 672) - 96
            poly(d, [(x,base),(x+34,base-190-layer*10),(x+68,base)], fill=col)
    d.rectangle([0,306,W,H], fill=(20,76,60))
    for i in range(16):
        x = ((i*47 - t*300) % 560) - 40
        line(d, [(x,332+(i%4)*7),(x+22,332+(i%4)*7)], (70,170,120), 4)
    # fireflies + leaves
    for i in range(18):
        x = (i*83 + 40*math.sin(t*TAU+i)) % W; y = 60 + (i*47) % 220 + 14*math.cos(t*TAU*2+i*2)
        a = int(120+120*math.sin(t*TAU*3+i*1.7))
        circ(d, x, y, 3.4, fill=(255,240,150,max(a,0))); circ(d, x, y, 8, fill=(255,240,150,max(a//4,0)))
    for i in range(10):
        x = ((i*71 - t*190) % 580) - 50; y = 90 + (i*53) % 190 + 18*math.sin(t*TAU*2+i)
        ell(d, x, y, 8, 4, fill=(240,170,60))
    # fox running in place, legs galloping, tail flowing
    cx, cy = 238, 252 + 9*math.sin(t*TAU*4)
    ell(d, 238, 322, 96, 12, fill=(0,0,0,60))
    ph = t*TAU*4
    for (dx,off,front) in [(-52,0,0),(-38,math.pi,0),(46,math.pi,1),(60,0,1)]:
        a = math.sin(ph+off)
        kx, ky = cx+dx+20*a, cy+34
        fx, fy = cx+dx+34*math.sin(ph+off-0.9), cy+62-10*max(0,math.cos(ph+off))
        line(d, [(cx+dx,cy+18),(kx,ky),(fx,fy)], (196,96,36) if front else (170,78,28), 13)
        ell(d, fx+5, fy, 10, 6, fill=(70,44,30))
    tailw = 14*math.sin(ph-1)
    poly(d, [(cx-78,cy-8),(cx-150,cy-34+tailw),(cx-168,cy+2+tailw),(cx-140,cy+22+tailw),(cx-76,cy+20)], fill=(232,116,40))
    poly(d, [(cx-140,cy-22+tailw),(cx-168,cy+2+tailw),(cx-140,cy+22+tailw),(cx-122,cy+2+tailw)], fill=(255,244,226))
    ell(d, cx, cy, 88, 40, fill=(240,128,44))
    ell(d, cx+8, cy+18, 62, 24, fill=(255,238,218))
    hx, hy = cx+92, cy-26+5*math.sin(ph+0.6)
    poly(d, [(hx-20,hy-24),(hx-26,hy-58),(hx+2,hy-34)], fill=(240,128,44))
    poly(d, [(hx+8,hy-30),(hx+16,hy-62),(hx+34,hy-30)], fill=(240,128,44))
    poly(d, [(hx-19,hy-34),(hx-22,hy-52),(hx-4,hy-36)], fill=(90,50,40))
    poly(d, [(hx+14,hy-38),(hx+17,hy-55),(hx+29,hy-34)], fill=(90,50,40))
    ell(d, hx, hy, 40, 34, fill=(246,140,52))
    poly(d, [(hx+22,hy-6),(hx+64,hy+8),(hx+20,hy+24)], fill=(255,238,218))
    circ(d, hx+62, hy+7, 7, fill=(50,34,30))
    circ(d, hx+14, hy-8, 6, fill=(40,26,22)); circ(d, hx+16, hy-10, 2, fill=(255,255,255))
    d.arc([hx+30,hy+4,hx+56,hy+24], 10, 120, fill=(120,60,40), width=3)
    return im

def s_dancer(t):
    im = grad(W,H,(10,16,52),(38,20,80)); d = ImageDraw.Draw(im,'RGBA')
    for i in range(40):
        x,y = (i*97)%W, (i*61)%250
        circ(d, x, y, 1.8, fill=(255,255,255,int(90+120*math.sin(t*TAU*2+i))))
    for i,col in enumerate([(255,210,120),(255,150,200),(140,200,255)]):
        sx = 90+i*150; sway = 70*math.sin(t*TAU+i*2.1)
        poly(d, [(sx,0),(sx+26,0),(240+sway+70,330),(240+sway-70,330)], fill=col+(38,))
    ell(d, 240, 336, 210, 26, fill=(24,20,60)); ell(d, 240, 330, 150, 17, fill=(52,38,104))
    cx, cy = 240, 196 + 16*math.sin(t*TAU*2)
    spin = math.sin(t*TAU)  # body turns side to side
    # flowing dress: layered swirling ribbons
    for k in range(5):
        pts1, pts2 = [], []
        for j in range(21):
            u = j/20
            ang = u*4.2 - t*TAU*2 + k*0.55
            r = 14 + u*(86-k*7)
            x = cx + math.cos(ang)*r*(1+0.25*spin)
            y = cy+26 + u*74 + math.sin(ang)*16
            pts1.append((x,y))
        line(d, pts1, [(228,36,60),(246,72,84),(200,24,52),(255,110,110),(214,44,74)][k], 15-k*2)
    # legs in leap
    la = 0.7*math.sin(t*TAU*2)
    line(d, [(cx-6,cy+52),(cx-44,cy+96+18*la),(cx-78,cy+108+26*la)], (250,205,175), 13)
    line(d, [(cx+8,cy+52),(cx+40,cy+92-14*la),(cx+74,cy+84-30*la)], (250,205,175), 13)
    ell(d, cx-82, cy+110+26*la, 12, 6, fill=(228,36,60)); ell(d, cx+78, cy+82-30*la, 12, 6, fill=(228,36,60))
    # torso + arms raised, hair flying
    line(d, [(cx,cy+58),(cx+8*spin,cy-6)], (228,36,60), 30)
    line(d, [(cx+6*spin,cy+2),(cx-58,cy-44+12*math.sin(t*TAU*2))], (250,205,175), 12)
    line(d, [(cx+8*spin,cy+2),(cx+64,cy-58-10*math.cos(t*TAU*2))], (250,205,175), 12)
    circ(d, cx-60, cy-46+12*math.sin(t*TAU*2), 8, fill=(250,205,175))
    circ(d, cx+66, cy-60-10*math.cos(t*TAU*2), 8, fill=(250,205,175))
    hx, hy = cx+10*spin, cy-30
    for k in range(6):
        pts = [(hx+math.cos(k)*8 - j*13, hy-8+k*4 + 12*math.sin(t*TAU*3 - j*0.8 + k)) for j in range(6)]
        line(d, pts, (70,36,26), 6)
    circ(d, hx, hy, 19, fill=(252,214,182))
    d.arc([hx-19,hy-22,hx+19,hy+8], 180, 360, fill=(70,36,26), width=10)
    circ(d, hx+8*spin+4, hy-2, 3, fill=(50,30,26))
    d.arc([hx+2,hy+2,hx+16,hy+14], 10, 130, fill=(200,80,80), width=3)
    sparkles(d, t, [(90,120),(390,100),(120,260),(370,250),(240,70),(60,200),(430,190)])
    return im

def s_space(t):
    im = grad(W,H,(8,10,38),(30,24,78)); d = ImageDraw.Draw(im,'RGBA')
    for i in range(70):
        x,y = (i*89)%W, (i*57)%H
        r = 1.4+1.6*abs(math.sin(t*TAU*2+i*1.3))
        circ(d, x, y, r, fill=(255,255,255,200))
    # ringed planet + small planet, slow bob
    px, py = 96, 96+8*math.sin(t*TAU)
    d.ellipse([px-78,py-18,px+78,py+18], outline=(240,190,120), width=9)
    circ(d, px, py, 46, fill=(238,150,92))
    for i,yy in enumerate([-24,-6,12,28]):
        d.arc([px-44,py+yy-14,px+44,py+yy+14], 15, 165, fill=(214,110,70), width=7)
    circ(d, px-16, py-14, 10, fill=(250,190,140))
    qx, qy = 404, 268+10*math.cos(t*TAU)
    circ(d, qx, qy, 34, fill=(92,190,220)); ell(d, qx-12,qy-8,16,10,fill=(110,220,160)); ell(d, qx+14,qy+12,13,8,fill=(110,220,160))
    # rocket crossing with flame
    rx = -70 + t*620; ry = 268 - t*150 + 10*math.sin(t*TAU*3)
    flame = 26+12*math.sin(t*TAU*12)
    poly(d, [(rx-34,ry+8),(rx-34-flame,ry+20),(rx-34,ry+30)], fill=(255,170,50))
    poly(d, [(rx-30,ry+14),(rx-30-flame*0.6,ry+20),(rx-30,ry+26)], fill=(255,230,140))
    ell(d, rx, ry+18, 42, 17, fill=(240,244,250))
    poly(d, [(rx+28,ry+4),(rx+58,ry+18),(rx+28,ry+32)], fill=(232,70,70))
    poly(d, [(rx-30,ry+6),(rx-46,ry-12),(rx-14,ry+8)], fill=(232,70,70))
    poly(d, [(rx-30,ry+30),(rx-46,ry+48),(rx-14,ry+28)], fill=(232,70,70))
    circ(d, rx+8, ry+17, 10, fill=(120,210,245), outline=(90,104,124), width=3)
    # astronaut tumbling gently
    cx, cy = 248+16*math.sin(t*TAU), 168+20*math.cos(t*TAU)
    rot = 0.5*math.sin(t*TAU)
    def R(x,y):
        return (cx + x*math.cos(rot)-y*math.sin(rot), cy + x*math.sin(rot)+y*math.cos(rot))
    line(d, [R(-14,34),R(-30,66+10*math.sin(t*TAU*2))], (235,240,248), 17)
    line(d, [R(14,34),R(34,62+10*math.cos(t*TAU*2))], (235,240,248), 17)
    line(d, [R(-26,-6),R(-58,-34+12*math.sin(t*TAU*2))], (235,240,248), 16)
    line(d, [R(26,-6),R(60,-40+12*math.cos(t*TAU*2))], (235,240,248), 16)
    rrect(d, [cx-32,cy-22,cx+32,cy+42], 18, fill=(245,248,252), outline=(150,162,182), width=3)
    rrect(d, [cx-20,cy+2,cx+20,cy+30], 8, fill=(210,222,238))
    for i,col in enumerate([(232,70,70),(70,200,120),(70,140,240)]):
        circ(d, cx-11+i*11, cy+13, 4.4, fill=col)
    hx,hy = R(0,-48)
    circ(d, hx, hy, 30, fill=(245,248,252), outline=(150,162,182), width=3)
    ell(d, hx, hy+2, 21, 18, fill=(28,44,76))
    ell(d, hx-7, hy-5, 8, 5, fill=(170,225,255))
    circ(d, hx-5, hy+4, 3.4, fill=(255,255,255)); circ(d, hx+8, hy+4, 3.4, fill=(255,255,255))
    d.arc([hx-7,hy+4,hx+9,hy+16], 15, 165, fill=(255,255,255), width=3)
    sparkles(d, t, [(180,60),(330,90),(140,300),(420,70)])
    return im

def fish(d, x, y, s, col, flip, wag):
    f = -1 if flip else 1
    poly(d, [(x-f*26*s,y),(x-f*46*s,y-16*s+6*wag),(x-f*46*s,y+16*s+6*wag)], fill=col)
    ell(d, x, y, 30*s, 17*s, fill=col)
    ell(d, x+f*6*s, y+6*s, 20*s, 10*s, fill=(255,255,255,110))
    poly(d, [(x-4*s,y-14*s),(x+8*s,y-26*s),(x+14*s,y-12*s)], fill=col)
    circ(d, x+f*17*s, y-4*s, 4.4*s, fill=(24,34,48)); circ(d, x+f*18.5*s, y-5.5*s, 1.6*s, fill=(255,255,255))
    d.arc([x+f*14*s-7*s,y-2*s,x+f*14*s+7*s,y+10*s], 300 if f>0 else 160, 60 if f>0 else 20, fill=(24,34,48), width=2)
def s_reef(t):
    im = grad(W,H,(24,140,200),(10,70,140)); d = ImageDraw.Draw(im,'RGBA')
    for i in range(5):
        x = 40+i*105+18*math.sin(t*TAU+i)
        poly(d, [(x,0),(x+34,0),(x+86,H),(x+30,H)], fill=(255,255,220,26))
    ell(d, 240, 386, 330, 62, fill=(240,214,150))
    # corals + seaweed swaying
    for i,x in enumerate([36,92,398,446]):
        for k in range(4):
            sway = 12*math.sin(t*TAU*2 + i + k*0.7)
            pts = [(x+k*9, 336-j*22) for j in range(5)]
            pts = [(px+sway*(j/4)**2, py) for j,(px,py) in enumerate(pts)]
            line(d, pts, (34,170,110), 8)
    for (x,col) in [(150,(255,110,140)),(330,(255,150,80)),(240,(190,110,240))]:
        for k in range(5):
            a = -math.pi/2 + (k-2)*0.45 + 0.08*math.sin(t*TAU*2+k)
            ex, ey = x+math.cos(a)*44, 344+math.sin(a)*44
            line(d, [(x,344),(ex,ey)], col, 11); circ(d, ex, ey, 9, fill=col)
    star(d, 196, 332, 17, (255,170,60), rot=0.4); star(d, 300, 340, 13, (255,120,160), rot=1)
    # fish school swimming across (wrap), turtle paddling
    cols = [(255,170,50),(255,110,140),(90,220,200),(255,210,80),(170,140,255)]
    for i in range(6):
        speed = 150 + (i%3)*45
        x = ((i*137 + t*speed*4) % 640) - 80
        y = 74 + (i*41) % 150 + 13*math.sin(t*TAU*3+i*1.8)
        fish(d, x, y, 0.75+(i%3)*0.22, cols[i%5], False, math.sin(t*TAU*8+i))
    x = 560 - ((t*420) % 640); fish(d, x, 128+12*math.cos(t*TAU*3), 1.05, (255,90,90), True, math.sin(t*TAU*8))
    cx, cy = 330+22*math.sin(t*TAU), 238+12*math.cos(t*TAU*2)
    pad = math.sin(t*TAU*4)
    ell(d, cx-46, cy+16+8*pad, 22, 10, fill=(96,190,130)); ell(d, cx+42, cy+18-8*pad, 22, 10, fill=(96,190,130))
    ell(d, cx-40, cy-20-8*pad, 20, 9, fill=(96,190,130)); ell(d, cx+38, cy-22+8*pad, 20, 9, fill=(96,190,130))
    ell(d, cx, cy, 56, 38, fill=(64,160,104)); ell(d, cx, cy-4, 44, 29, fill=(96,190,130))
    for dx,dy in [(-22,-12),(0,-18),(22,-12),(-12,6),(14,6)]:
        ell(d, cx+dx, cy+dy, 13, 10, fill=(64,160,104))
    circ(d, cx+66, cy-8, 17, fill=(140,225,165), outline=(64,160,104), width=3)
    circ(d, cx+72, cy-13, 4, fill=(24,40,32)); d.arc([cx+64,cy-8,cx+80,cy+6], 10, 130, fill=(24,40,32), width=3)
    circ(d, cx+62, cy+2, 5, fill=(255,170,170,160))
    for i in range(22):
        x = (i*67)%W + 8*math.sin(t*TAU*3+i)
        y = H - ((i*53 + t*260) % 380)
        r = 3+(i%4)*2
        d.ellipse([x-r,y-r,x+r,y+r], outline=(220,245,255,190), width=2)
        circ(d, x-r*0.35, y-r*0.35, r*0.28, fill=(255,255,255,200))
    return im

def s_owl(t):
    im = grad(W,H,(26,30,84),(84,52,110)); d = ImageDraw.Draw(im,'RGBA')
    for i in range(50):
        circ(d, (i*97)%W, (i*53)%240, 1.8, fill=(255,255,255,int(100+110*math.sin(t*TAU*2+i))))
    circ(d, 414, 62, 34, fill=(250,240,200)); circ(d, 398, 52, 30, fill=(26,30,84))
    # branch + leaves
    line(d, [(-10,300),(170,268),(330,282),(490,250)], (96,62,38), 20)
    line(d, [(120,274),(80,224)], (96,62,38), 12); line(d, [(360,278),(404,228)], (96,62,38), 12)
    for i in range(16):
        x = 30+(i*61)%430; y = 214+(i*37)%70 + 4*math.sin(t*TAU*2+i)
        ell(d, x, y, 15, 8, fill=(52,150,92))
    # dancing birds on branch
    for i,(bx,col) in enumerate([(92,(90,190,240)),(392,(255,150,90))]):
        by = 252 + 8*abs(math.sin(t*TAU*4+i*2))*-1
        ell(d, bx, by, 24, 19, fill=col); circ(d, bx+16, by-14, 13, fill=col)
        poly(d, [(bx+27,by-16),(bx+40,by-11),(bx+27,by-6)], fill=(255,190,60))
        circ(d, bx+19, by-16, 3.4, fill=(30,30,40))
        flap = 16*math.sin(t*TAU*8+i*3)
        ell(d, bx-6, by-2-flap*0.4, 16, 8, fill=mix(col,(0,0,0),0.18))
        line(d, [(bx-4,by+18),(bx-4,by+30)], (255,190,60), 4); line(d, [(bx+8,by+18),(bx+8,by+30)], (255,190,60), 4)
    # owl with guitar, strumming wing, head bobbing to beat
    cx, cy = 240, 196 + 6*math.sin(t*TAU*4)
    ell(d, cx, cy+18, 56, 66, fill=(150,98,62)); ell(d, cx, cy+34, 38, 46, fill=(246,226,190))
    for r in range(3):
        d.arc([cx-24,cy+16+r*20,cx+24,cy+44+r*20], 20, 160, fill=(210,180,140), width=4)
    poly(d, [(cx-44,cy-52),(cx-30,cy-86),(cx-12,cy-58)], fill=(150,98,62))
    poly(d, [(cx+44,cy-52),(cx+30,cy-86),(cx+12,cy-58)], fill=(150,98,62))
    circ(d, cx-21, cy-38, 20, fill=(255,250,238)); circ(d, cx+21, cy-38, 20, fill=(255,250,238))
    look = 5*math.sin(t*TAU*2)
    circ(d, cx-21+look, cy-38, 9, fill=(40,30,26)); circ(d, cx+21+look, cy-38, 9, fill=(40,30,26))
    circ(d, cx-18+look, cy-41, 3, fill=(255,255,255)); circ(d, cx+24+look, cy-41, 3, fill=(255,255,255))
    poly(d, [(cx-8,cy-22),(cx+8,cy-22),(cx,cy-10)], fill=(255,170,50))
    circ(d, cx-40, cy-18, 9, fill=(255,160,160,150)); circ(d, cx+40, cy-18, 9, fill=(255,160,160,150))
    # guitar angled, strum wing sweeping strings
    gx, gy = cx+34, cy+52
    ell(d, gx, gy, 42, 34, fill=(214,138,64)); ell(d, gx-24, gy-16, 28, 24, fill=(226,156,78))
    circ(d, gx-6, gy-4, 14, fill=(96,56,30))
    line(d, [(gx-18,gy-18),(gx-92,gy-64)], (150,96,52), 15)
    rrect(d, [gx-112,gy-84,gx-84,gy-56], 6, fill=(120,74,40))
    for k in range(3):
        line(d, [(gx-100,gy-72+k*5),(gx+22,gy+12+k*5)], (255,240,210), 2)
    strum = 22*math.sin(t*TAU*8)
    ell(d, gx-2, gy-8+strum*0.55, 30, 13, fill=(128,80,48))
    line(d, [(cx-48,cy+6),(gx-88,gy-58)], (128,80,48), 17)
    line(d, [(cx-16,cy+82),(cx-16,cy+98)], (255,170,50), 6); line(d, [(cx+16,cy+82),(cx+16,cy+98)], (255,170,50), 6)
    # floating music notes
    for i in range(7):
        ph = (t + i/7) % 1
        x = 150 + i*34 + 22*math.sin(ph*TAU*2+i); y = 190 - ph*150
        a = int(255*(1-ph))
        col = [(255,210,90),(255,150,200),(140,220,255)][i%3]+(a,)
        ell(d, x, y, 9, 7, fill=col); line(d, [(x+8,y-2),(x+8,y-30)], col, 4)
        poly(d, [(x+8,y-30),(x+24,y-24),(x+8,y-16)], fill=col)
    return im

def s_dragon(t):
    im = grad(W,H,(150,205,250),(255,226,190)); d = ImageDraw.Draw(im,'RGBA')
    circ(d, 70, 60, 30, fill=(255,216,90))
    for i in range(4):
        x = ((i*180 + t*55) % 640) - 80
        cloud(d, x, 44+i*36, 0.75, (255,255,255))
    islands = [(110,150,1.0),(372,118,0.8),(250,262,1.15)]
    for idx,(ix,iy,s) in enumerate(islands):
        bob = 7*math.sin(t*TAU+idx*2)
        iy += bob
        poly(d, [(ix-88*s,iy),(ix+88*s,iy),(ix+34*s,iy+74*s),(ix-6*s,iy+104*s),(ix-40*s,iy+70*s)], fill=(128,96,74))
        ell(d, ix, iy, 92*s, 22*s, fill=(86,190,96))
        house(d, ix-30*s, iy-8*s, 0.62*s, (255,240,210), (214,84,66))
        tree(d, ix+44*s, iy-6*s, 0.72*s); tree(d, ix+8*s, iy-4*s, 0.5*s)
        # waterfall falling off island
        wx = ix+62*s
        d.rectangle([wx-7*s,iy+8*s,wx+7*s,iy+96*s], fill=(140,215,250,200))
        for k in range(4):
            off = (t*170 + k*43 + idx*29) % 88
            line(d, [(wx-3*s,iy+off*s),(wx-3*s,iy+(off+22)*s)], (255,255,255), 3)
    for i in range(5):
        x = ((i*140 + t*90) % 620) - 70
        cloud(d, x, 318+(i%2)*22, 1.0, (255,255,255))
    # dragon circling, wings flapping, tail undulating
    ang = t*TAU
    cx, cy = 240+118*math.cos(ang), 168+52*math.sin(ang)
    flip = -1 if math.sin(ang) > 0 else 1  # heading flips top/bottom of loop
    flap = math.sin(t*TAU*6)
    for sgn in (-1,1):
        wx, wy = cx+sgn*10, cy-16
        tipx, tipy = cx+sgn*(58+16*flap), cy-66-26*flap
        poly(d, [(wx,wy),(tipx,tipy),(cx+sgn*64,cy-18-12*flap),(cx+sgn*30,cy-6)], fill=(255,170,90) if sgn<0 else (255,190,110))
        line(d, [(wx,wy),(tipx,tipy)], (190,90,50), 5)
    tail = [(cx-flip*(44+j*17), cy+8+13*math.sin(t*TAU*4-j*0.9)) for j in range(5)]
    for j in range(4):
        line(d, [tail[j],tail[j+1]], (84,196,140), 17-j*3)
    poly(d, [tail[-1],(tail[-1][0]-flip*22,tail[-1][1]-13),(tail[-1][0]-flip*22,tail[-1][1]+15)], fill=(255,150,90))
    ell(d, cx, cy, 52, 30, fill=(96,210,150)); ell(d, cx+flip*6, cy+13, 36, 18, fill=(240,250,220))
    for j in range(4):
        sx = cx-flip*(30-j*20)
        poly(d, [(sx-8,cy-26),(sx,cy-44),(sx+8,cy-26)], fill=(255,150,90))
    hx, hy = cx+flip*58, cy-20+5*math.sin(t*TAU*4)
    ell(d, hx, hy, 30, 24, fill=(96,210,150))
    ell(d, hx+flip*22, hy+7, 18, 12, fill=(150,230,180))
    circ(d, hx+flip*34, hy+3, 3.4, fill=(60,90,70))
    if (t*2 % 1) > 0.82:  # little fire puff
        for k in range(4):
            circ(d, hx+flip*(48+k*15), hy+8+6*math.sin(k*2+t*40), 9-k*1.6, fill=(255,150-k*18,50,215))
    circ(d, hx+flip*8, hy-8, 7, fill=(255,255,255)); circ(d, hx+flip*10, hy-8, 4, fill=(36,48,44))
    poly(d, [(hx-flip*16,hy-18),(hx-flip*30,hy-42),(hx-flip*2,hy-26)], fill=(255,224,160))
    poly(d, [(hx-flip*2,hy-24),(hx-flip*8,hy-48),(hx+flip*12,hy-26)], fill=(255,224,160))
    d.arc([hx+flip*8-12,hy+2,hx+flip*8+14,hy+18], 15, 150, fill=(60,110,80), width=3)
    circ(d, hx-flip*4, hy+8, 7, fill=(255,160,160,150))
    line(d, [(cx-flip*22,cy+24),(cx-flip*30,cy+46+7*math.sin(t*TAU*4))], (84,196,140), 13)
    line(d, [(cx+flip*28,cy+24),(cx+flip*38,cy+44+7*math.cos(t*TAU*4))], (84,196,140), 13)
    sparkles(d, t, [(60,210),(430,220),(240,52),(150,320)])
    return im

def s_cat(t):
    im = grad(W,H,(255,238,205),(255,214,170)); d = ImageDraw.Draw(im,'RGBA')
    d.rectangle([0,292,W,H], fill=(214,164,110))
    for i in range(6): line(d, [(0,306+i*11),(W,306+i*11)], (196,146,94), 3)
    # window with rotating sun rays
    rrect(d, [330,34,448,168], 14, fill=(170,225,255), outline=(150,104,64), width=8)
    line(d, [(389,34),(389,168)], (150,104,64), 7); line(d, [(330,101),(448,101)], (150,104,64), 7)
    sx, sy = 366, 70
    for k in range(8):
        a = t*TAU + k*math.pi/4
        line(d, [(sx+24*math.cos(a),sy+24*math.sin(a)),(sx+36*math.cos(a),sy+36*math.sin(a))], (255,196,60), 6)
    circ(d, sx, sy, 21, fill=(255,214,80))
    cloud(d, 420, 138, 0.42)
    # easel + canvas, painting appearing stroke by stroke
    line(d, [(196,120),(160,318)], (140,94,54), 11); line(d, [(268,120),(304,318)], (140,94,54), 11)
    line(d, [(232,104),(232,330)], (140,94,54), 9)
    rrect(d, [150,88,314,252], 8, fill=(255,252,244), outline=(170,130,84), width=5)
    prog = (t*1.15) % 1.25
    # painted landscape reveals with progress
    if prog > 0.05: circ(d, 196, 128, 22, fill=(255,205,70))
    if prog > 0.2: ell(d, 205, 252, 54, 34, fill=(110,205,110))
    if prog > 0.35: ell(d, 276, 254, 40, 30, fill=(84,186,96))
    if prog > 0.5: house(d, 238, 216, 0.72, (255,240,210), (220,80,70))
    if prog > 0.65: tree(d, 180, 224, 0.66)
    if prog > 0.8:
        for i in range(3): bird(d, 258+i*22, 122+(i%2)*14, 0.8, t*TAU*6+i, (70,90,140))
    if prog > 0.92:
        for i in range(8): circ(d, 176+(i*17)%120, 232+(i*11)%16, 4, fill=[(255,110,150),(255,205,60),(170,120,255)][i%3])
    # cat standing, brush arm sweeping the canvas
    cx, cy = 96, 236
    tail = [(cx-34-j*12, cy+52-j*16+10*math.sin(t*TAU*3-j)) for j in range(5)]
    for j in range(4): line(d, [tail[j],tail[j+1]], (246,160,70), 15-j*2)
    ell(d, cx, cy+34, 44, 54, fill=(250,172,84)); ell(d, cx+6, cy+48, 28, 38, fill=(255,240,220))
    ell(d, cx-24, cy+92, 19, 10, fill=(250,172,84)); ell(d, cx+26, cy+92, 19, 10, fill=(250,172,84))
    sweep = math.sin(t*TAU*4)
    pawx, pawy = 196+52*sweep, 158+34*math.cos(t*TAU*4)
    line(d, [(cx+34,cy+18),(pawx,pawy)], (250,172,84), 19)
    line(d, [(pawx,pawy),(pawx+26,pawy-14)], (140,94,54), 7)
    poly(d, [(pawx+26,pawy-14),(pawx+42,pawy-22),(pawx+30,pawy-4)], fill=[(232,70,90),(70,160,240),(90,200,110)][int(t*3)%3])
    circ(d, pawx, pawy, 13, fill=(255,240,220))
    line(d, [(cx-38,cy+20),(cx-58,cy+62+6*math.sin(t*TAU*2))], (250,172,84), 17)
    # palette in other paw
    ell(d, cx-64, cy+72, 30, 22, fill=(196,146,94))
    for i,col in enumerate([(232,70,90),(255,205,60),(70,160,240),(90,200,110),(170,120,255)]):
        circ(d, cx-80+(i%3)*17, cy+64+(i//3)*16, 6.5, fill=col)
    hx, hy = cx+4, cy-38+4*math.sin(t*TAU*4)
    poly(d, [(hx-34,hy-22),(hx-40,hy-62),(hx-10,hy-36)], fill=(250,172,84))
    poly(d, [(hx+34,hy-22),(hx+40,hy-62),(hx+10,hy-36)], fill=(250,172,84))
    poly(d, [(hx-31,hy-32),(hx-35,hy-54),(hx-16,hy-36)], fill=(255,170,190))
    poly(d, [(hx+31,hy-32),(hx+35,hy-54),(hx+16,hy-36)], fill=(255,170,190))
    circ(d, hx, hy, 42, fill=(252,182,96))
    for dx in (-16,0,16): line(d, [(hx+dx,hy-40),(hx+dx,hy-26)], (226,132,52), 6)
    circ(d, hx-15, hy-6, 6.5, fill=(44,36,30)); circ(d, hx+17, hy-6, 6.5, fill=(44,36,30))
    circ(d, hx-13, hy-8, 2.2, fill=(255,255,255)); circ(d, hx+19, hy-8, 2.2, fill=(255,255,255))
    poly(d, [(hx-5,hy+6),(hx+7,hy+6),(hx+1,hy+13)], fill=(240,110,140))
    d.arc([hx-12,hy+8,hx+2,hy+22], 15, 160, fill=(160,90,60), width=3)
    d.arc([hx+1,hy+8,hx+15,hy+22], 20, 165, fill=(160,90,60), width=3)
    for sgn in (-1,1):
        for k in range(3):
            line(d, [(hx+sgn*24,hy+8+k*7),(hx+sgn*52,hy+4+k*9)], (200,160,130), 2.5)
    circ(d, hx-28, hy+12, 8, fill=(255,160,160,150)); circ(d, hx+30, hy+12, 8, fill=(255,160,160,150))
    # paint pots
    for i,col in enumerate([(232,70,90),(70,160,240),(255,205,60)]):
        x = 348+i*44
        rrect(d, [x,292,x+34,330], 6, fill=(245,245,245), outline=(170,150,130), width=3)
        ell(d, x+17, 296, 15, 6, fill=col)
    return im

SCENES = [
    ("robot-village", "World", s_robot),
    ("fox-forest", "Video", s_fox),
    ("dancer", "Video", s_dancer),
    ("astronaut", "3D", s_space),
    ("reef", "Image", s_reef),
    ("owl-music", "Audio", s_owl),
    ("dragon-islands", "World", s_dragon),
    ("cat-painter", "Image", s_cat),
]

def render(name, fn):
    frames = []
    for i in range(N):
        frames.append(fn(i / N).convert("RGB"))
    mp4 = os.path.join(OUT, name + ".mp4")
    p = subprocess.Popen(
        ["ffmpeg","-y","-v","error","-f","rawvideo","-pix_fmt","rgb24",
         "-s",f"{W}x{H}","-r",str(FPS),"-i","-","-an","-c:v","libx264",
         "-vf","scale=432:324","-pix_fmt","yuv420p","-crf","30","-preset","slow",
         "-movflags","+faststart", mp4],
        stdin=subprocess.PIPE)
    for fr in frames: p.stdin.write(fr.tobytes())
    p.stdin.close(); p.wait()
    assert p.returncode == 0, name
    frames[6].save(os.path.join(OUT, name + ".webp"), quality=82)
    # egui sprite sheet: 32 frames (8fps), 240x180 each, 8x4 grid
    sheet = Image.new("RGB", (240*8, 180*4))
    for k in range(32):
        sheet.paste(frames[k*3].resize((240,180)), ((k%8)*240, (k//8)*180))
    sheet.save(os.path.join(OUT, name + "-sprite.jpg"), quality=72)
    # proof strip: 4 frames across the loop
    strip = Image.new("RGB", (240*4, 180))
    for k,idx in enumerate([0,24,48,72]):
        strip.paste(frames[idx].resize((240,180)), (k*240,0))
    strip.save(os.path.join(OUT, name + "-strip.jpg"), quality=85)
    print(name, os.path.getsize(mp4), os.path.getsize(os.path.join(OUT,name+"-sprite.jpg")))

if __name__ == "__main__":
    only = sys.argv[1:] or None
    for name, label, fn in SCENES:
        if only and name not in only: continue
        render(name, fn)
