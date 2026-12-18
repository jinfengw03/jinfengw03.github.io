from pathlib import Path
import math,random
ROOT=Path(__file__).parent/'assets'/'figures';ROOT.mkdir(parents=True,exist_ok=True)
INK='#354f47';MUTED='#6c7e72';ACC='#207567';RUST='#b36345';GRID='#dce5d9';BG='#eef2eb';PAPER='#fbfcf8'
def svg(name,body,title,w=720,h=420,bg=BG):
    s=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{title}"><defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="{GRID}" stroke-width=".75"/></pattern><marker id="arr" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="{ACC}"/></marker><marker id="rustarr" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="{RUST}"/></marker></defs><rect width="{w}" height="{h}" fill="{bg}"/>{body}</svg>'''
    (ROOT/f'{name}.svg').write_text(s,encoding='utf-8')
def line(x1,y1,x2,y2,stroke=INK,width=2,extra=''):
    return f'<path d="M{x1} {y1}L{x2} {y2}" fill="none" stroke="{stroke}" stroke-width="{width}" stroke-linecap="round" {extra}/>'
def text(x,y,s,size=14,fill=MUTED,anchor='start',weight=400):
    return f'<text x="{x}" y="{y}" font-family="Arial, sans-serif" font-size="{size}" fill="{fill}" text-anchor="{anchor}" font-weight="{weight}">{s}</text>'
def path(d,stroke=INK,width=2,fill='none',extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'
def circ(x,y,r,fill=PAPER,stroke=INK,width=2): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{width}"/>'
def rect(x,y,w,h,fill=PAPER,stroke=INK,width=2,rx=3):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{width}"/>'
def grid():return '<rect width="100%" height="100%" fill="url(#grid)"/>'
def b2(cx=360,cy=200,scale=1):
    # Axonometric quadruped silhouette; not a dimensioned model.
    p='<g transform="translate(%s %s) scale(%s)">'%(cx,cy,scale)
    p+=path('M-187 -23 L-147 -50 L120 -50 L177 -19 L139 14 L-149 15Z',INK,2.4,'#d2ded3')
    p+=path('M-187 -23 L-149 15 L139 14 L177 -19 L177 25 L139 53 L-150 53 L-187 23Z',INK,2.5,'#aabfb1')
    p+=path('M-149 15L139 14L139 53L-150 53Z',INK,2.2,'#e2e9df')
    p+=rect(-103,-38,179,16,'#e9f0e8',INK,1.3,3)
    p+=path('M-187 -16L-213 -6L-213 23L-187 23',INK,2,'#8da79a')+rect(-207,0,16,12,'#4e7067',INK,1,2)
    p+=rect(-130,20,230,16,'#cfddd2',INK,1,3)
    # Far legs first, then near legs, each link outlined.
    for x,y,d in [(-122,-2,-1),(128,0,1),(-153,45,-1),(134,45,1)]:
        far=y==0 or y==-2; st='#6f897a' if far else INK; fill='#bdcfc0' if far else '#e1e8df'
        midx=x+d*35; midy=y+68; footx=x-d*12; footy=y+133
        p+=path(f'M{x} {y}L{midx} {midy}L{footx} {footy}',st,18)
        p+=path(f'M{x} {y}L{midx} {midy}L{footx} {footy}',fill,12)
        p+=circ(x,y,14,fill,st,2)+circ(midx,midy,10,fill,st,2)
        p+=rect(footx-13,footy-3,27,9,'#587266',st,1,2)
    p+=rect(-25,-67,47,13,'#91a99b',INK,1.6,2)+rect(-19,-79,35,12,'#d0dfd1',INK,1.6,2)
    p+='</g>';return p
# robot sketches, distinct from result plots
s=grid()+line(100,352,620,352,'#aabaae',1)+b2(360,178,1.15)
s+=line(105,83,222,83,ACC,1.3)+line(222,83,337,92,ACC,1.3)+text(105,73,'LiDAR / perception',15,ACC)+text(606,388,'Platform schematic',12,MUTED,'end')
svg('robot-b2',s,'Illustrative Unitree B2 platform schematic')
# hero no extraneous labels: show three silhouettes in lineup
s=grid()+line(47,315,673,315,'#b6c5b8',1.2)
s+=b2(143,177,.48)
# custom mobile arm sketch
def arm(cx,cy,scale=1):
    s=f'<g transform="translate({cx} {cy}) scale({scale})">'
    s+=rect(-67,73,134,25,'#b8cbbd',INK,2.4,5)+rect(-55,89,27,24,INK,INK,1,4)+rect(28,89,27,24,INK,INK,1,4)
    s+=rect(-32,43,64,30,'#d5e1d6',INK,2,2)
    points=[(0,43),(-19,-18),(37,-69),(76,-39),(93,-5)]
    d='M'+' L'.join(f'{x} {y}' for x,y in points)
    s+=path(d,INK,22)+path(d,'#c3d4c5',16)
    for x,y in points[:-1]:s+=circ(x,y,10,'#eaf0e8',INK,2)
    s+=path('M93 -5L105 11L96 23M105 11L115 19',INK,6)
    s+='</g>';return s
def manip(cx,cy,scale=1):
    s=f'<g transform="translate({cx} {cy}) scale({scale})">'
    s+=rect(-64,72,130,25,'#c1d3c5',INK,2,3)+rect(-32,54,64,20,'#d7e2d8',INK,2,2)
    pts=[(0,54),(-30,3),(-5,-62),(62,-94),(96,-66),(106,-30)]
    d='M'+' L'.join(f'{x} {y}' for x,y in pts)
    s+=path(d,INK,21)+path(d,'#d6e1d6',15)
    for x,y in pts[:-1]:s+=circ(x,y,11,'#f2f6ef',INK,2)
    s+=path('M106 -30L119 -18M119 -18L128 -35M119 -18L138 -12',INK,5)
    s+='</g>';return s
s+=arm(357,210,.85)+manip(566,210,.85)
for x,name in [(143,'Quadruped'),(357,'Mobile manipulation'),(566,'Robot arm')]:s+=text(x,342,name,13,INK,'middle')
svg('platforms',s,'Schematic silhouettes of three robotic platforms',720,390)
s=grid()+line(85,350,645,350,'#aabaae',1)+arm(325,205,1.32)+rect(490,282,75,67,'#d7bb94','#6e796a',1.6,1)+path('M490 282L530 259L604 259L565 282Z','#6e796a',1.5,'#e6d4b8')+path('M565 282L604 259L604 326L565 349Z','#6e796a',1.5,'#bca886')+line(440,100,558,100,ACC,1.4)+line(440,100,422,155,ACC,1.4)+text(560,104,'End effector',15,ACC)+text(602,389,'Platform schematic',12,MUTED,'end')
svg('robot-rm',s,'Illustrative mobile manipulator and object')
s=grid()+line(90,351,630,351,'#aabaae',1)+manip(305,224,1.65)+rect(515,286,95,64,'#c7d8cc',INK,1.5,3)+text(607,388,'Generic arm schematic',12,MUTED,'end')
svg('robot-arm',s,'Generic industrial manipulation platform schematic')
# Human-following overhead explanatory diagram.
s=grid();s+=rect(82,52,556,314,'#f7f9f4','#c6d4c7',1.5,3)
s+=rect(120,77,80,70,'#c2cfc2','#91a797',1.5,2)+rect(444,277,160,64,'#c2cfc2','#91a797',1.5,2)
s+=path('M203 292L435 92L540 240Z','none',0,'#dbe8d8')
s+=path('M203 292L435 92M203 292L540 240',ACC,1.3,'none','stroke-dasharray="5 6"')
s+=path('M210 294C254 242 275 180 360 179S425 158 464 125',ACC,3,'none','stroke-dasharray="8 6" marker-end="url(#arr)"')
for x,y in [(330,290),(496,225),(366,100)]:s+=circ(x,y,15,'#dce4da','#829585',1.5)+circ(x,y,4,'#8a9a8b','#8a9a8b',1)
s+=circ(464,125,20,'#e6c6b1',RUST,2.2)+circ(464,125,6,RUST,RUST,1)+circ(464,125,39,'none',RUST,1)
s+=rect(179,275,48,36,'#9fbfb0',INK,2,7)+rect(193,283,17,19,INK,INK,1,3)
s+=text(157,328,'Robot',14,INK)+text(489,119,'Target',14,RUST)+text(270,343,'Other pedestrians',13,MUTED)
s+=text(82,397,'Following under occlusion and pedestrian motion',14,INK)
svg('human-following',s,'Conceptual human following scene')
# skybridge occlusion top view
s=grid()+rect(76,145,568,155,'#dce4df','#a8bbad',1,1)+rect(291,39,144,341,'#dce4df','#a8bbad',1,1)
s+=line(76,222,644,222,'#ffffff',2,'stroke-dasharray="14 12"')+line(363,39,363,380,'#fff',2,'stroke-dasharray="14 12"')
s+=rect(81,45,183,79,'#b7c8bb','#829889',1.5,1)+rect(453,45,183,79,'#b7c8bb','#829889',1.5,1)+rect(81,322,183,61,'#b7c8bb','#829889',1.5,1)
s+=path('M182 181L283 148L283 46L406 147L407 300L182 220Z','none',0,'#b9d9c9')
s+=path('M390 260L440 302L628 307L500 147L435 140Z','none',0,'#c7ddd1')
s+=rect(145,169,67,33,'#438779',INK,1.6,5)+rect(375,242,33,64,'#438779',INK,1.6,5)+rect(327,91,34,58,'#d4a68a',RUST,1.6,5)
s+=circ(399,190,20,'#f4f7f1',ACC,2)+path('M384 175L414 205M414 175L384 205',ACC,2.5)+''.join(circ(399+dx,190+dy,5,'#e2ebe1',ACC,1) for dx,dy in [(15,15),(-15,-15),(15,-15),(-15,15)])
s+=line(391,190,215,187,ACC,1.6,'stroke-dasharray="5 6" marker-end="url(#arr)"')+line(399,213,393,240,ACC,1.6,'stroke-dasharray="5 6" marker-end="url(#arr)"')
s+=text(423,186,'UAV',14,ACC)+text(147,159,'Vehicle A',13,INK)+text(420,275,'Vehicle B',13,INK)+text(306,75,'Occluded actor',13,RUST)
s+=text(81,408,'Complementary ground and aerial observations',14,INK)
svg('skybridge',s,'Conceptual aerial-ground visibility scene')
# attached geometry diagram, top view
s=grid();s+=rect(54,57,282,306,'#f8faf6','#cbd8cb',1.3,3)+rect(384,57,282,306,'#f8faf6','#cbd8cb',1.3,3)
for cx,title in [(195,'Assumed geometry'),(525,'Offset contact')]:
    s+=text(cx,87,title,16,INK,'middle',600)+rect(cx-94,120,188,202,'none','#8fa79a',1.5,2)+rect(cx-52,170,104,104,'none','#7c9787',1.7,1)+circ(cx,222,12,'#e5ece2',ACC,2)+line(cx-10,222,cx+10,222,ACC,1)+line(cx,212,cx,232,ACC,1)
s+=rect(525-52+37,170,104,104,'#d6b89e',RUST,2,1)+circ(525,222,12,'#e8eee5',ACC,2)+line(525,288,562,288,RUST,2,'marker-end="url(#rustarr)"')+text(544,308,'Offset',13,RUST,'middle')
s+=text(195,343,'Nominal object pose',12,MUTED,'middle')+text(525,343,'Update the collision model',12,MUTED,'middle')
s+=text(55,398,'Grasped object geometry in the tool frame',14,INK)
svg('robomaster',s,'Schematic of nominal and off-center suction grasp geometry')
# dynamic timing plot not data: trajectories labeled, conceptual
s=grid()+rect(68,55,584,305,'#f8faf6','#cbd8cb',1.3,3)+line(116,310,612,310,INK,1.6,'marker-end="url(#arr)"')+line(116,310,116,96,INK,1.6,'marker-end="url(#arr)"')
s+=rect(395,83,91,226,'#dfebe0','none',0,0)
s+=path('M129 257C205 241 226 135 311 160S386 237 448 192S526 114 600 128',RUST,3,'none')+path('M129 280C225 280 294 279 330 259S390 192 441 194',ACC,3,'none','stroke-dasharray="7 6"')+circ(441,194,6,ACC,ACC,1)
s+=text(488,116,'Object motion',14,RUST)+text(258,263,'Robot motion',14,ACC)+text(440,77,'Grasp window',13,ACC,'middle')+text(609,332,'Time',13,MUTED,'end')+text(109,91,'Position',13,MUTED,'end')+text(68,394,'Illustrative trajectories, not measured data',13,MUTED)
svg('dynamic',s,'Conceptual motion and action timing plot')
# VLA data loop
s=grid();xs=[48,269,490];labels=['Demonstrations','Policy training','Robot evaluation'];sub=['Observations + actions','Post-training','Physical execution']
for i,x in enumerate(xs):
    s+=rect(x,90,182,220,'#f8faf6','#9fb3a4',1.7,4)+text(x+91,122,labels[i],16,INK,'middle',600)+text(x+91,287,sub[i],12,MUTED,'middle')
s+=rect(80,151,118,82,'#d5e2d6','#8ba395',1.3,3)+path('M93 212L119 177L140 195L173 161',ACC,2.5)+circ(173,161,5,RUST,RUST,1)
for x,y in [(302,164),(302,204),(350,144),(350,184),(350,224),(409,164),(409,204)]:s+=circ(x,y,9,'#c9ddd0',ACC,1.5)
for y in [164,204]:
    for yy in [144,184,224]:s+=line(311,y,341,yy,'#8ca798',1)
for yy in [144,184,224]:
    for y in [164,204]:s+=line(359,yy,400,y,'#8ca798',1)
s+=manip(566,184,.48)+line(230,199,268,199,ACC,1.8,'marker-end="url(#arr)"')+line(451,199,489,199,ACC,1.8,'marker-end="url(#arr)"')
s+=path('M582 322L582 352L139 352L139 323',ACC,1.7,'none','stroke-dasharray="5 6" marker-end="url(#arr)"')+text(360,381,'Evaluation informs subsequent data collection',13,INK,'middle')
svg('vla',s,'Conceptual robot data training and evaluation workflow')
# LiDAR sync: stylized true timeline mechanics not real measured times
s=grid()+rect(50,55,620,310,'#f8faf6','#cbd8cb',1.3,3)
for yy,lab in [(127,'Video'),(228,'LiDAR')]:s+=text(70,yy-14,lab,15,INK)+line(142,yy,628,yy,INK,1.6,'marker-end="url(#arr)"')
for xx in range(165,625,48):s+=line(xx,116,xx,138,ACC,3)+rect(xx-8,83,16,20,'#bfd5c6',ACC,1.1,1)
for xx in [178,244,303,368,434,501,563,619]:s+=line(xx,217,xx,239,RUST,3)+circ(xx,256,4,'#d6b99f',RUST,1)
for x1,x2 in [(165,178),(213,244),(309,303),(357,368),(453,434),(501,501),(549,563),(597,619)]:s+=line(x1,144,x2,211,'#8fa89a',1.4,'stroke-dasharray="4 4"')
s+=text(360,308,'Nearest timestamp matching within tolerance',14,INK,'middle')+text(50,397,'Schematic sensor streams',13,MUTED)
svg('lidar',s,'Illustration of timestamp matching for video and LiDAR')
