import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *;import lib
ad,k,sp,out=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4];P=(int(1080*k),int(1350*k));font=lambda:bpy.data.fonts.load(os.path.dirname(os.path.abspath(__file__))+'/PaytoneOne.ttf')
if ad=='1':
    tekne(0,h=math.radians(-4));deniz();bitir((5.6,-10.5,2.25),(.16,-.1,2.0),64,out,P,sp,(31,16))
if ad=='2':
    lib.AMP=.45;deniz();R=3.3;n=44;pts=[]
    for i in range(n):
        a=2*pi*i/n+.2;x,y=R*math.cos(a),R*math.sin(a)*1.0;pts.append((x,y,dz(x,y)+.1));ball((x,y,dz(x,y)+.12),.19,[RED,WH][i%2])
    tube(pts,.06,WH,cyc=True);a=math.radians(62);tekne(0,(R*math.cos(a),R*math.sin(a),.0),a+pi/2+.35,.8,(0,-4),yuk=0)
    for i,(x,y,d) in enumerate([(-1.5,.9,.1),(-.1,1.1,-.1),(-1.9,-.3,0),(-.45,-.1,.15),(1.2,.1,-.1),(-1.2,-1.4,.1),(.35,-1.3,-.08),(1.7,-1.0,.1),(.0,-2.3,.05)]):balik(None,(x,y,dz(x,y)+.2),(0,-.12,d+.15),.62)
    bitir((1.5,-11.5,11.5),(.05,.1,.2),66,out,P,sp,None,olcek=1.25,fst=0)
if ad[0]=='t':
    i=int(ad[1]);tekne(i,h=math.radians(-6));deniz();g=[('#ffe89a','#ffb52e','#ff8a1f'),('#c9f7ee','#59d8cb','#19a9ae'),('#ffe3d2','#ff9f86','#f0605a'),('#e2ddff','#a99cf0','#6f63d6')][i];bitir((5.4,-11.6,2.5),(-.02,-.1,1.5),66,out,(int(960*k),int(860*k)),sp,None,g)
if ad in('4','7'):
    kopek((.5,2.6,1.7),(0,-pi/2+.12,-.22),1.9);sicra(.5,2.6,110,1.45,.3,.5);tekne(0,(-.35,-1.5,0),math.radians(-4),.62,(-6,-12));deniz()
    if ad=='7':bitir((2.0,-13,2.4),(.15,1,3.1),66,out,P,sp,(40,22),olcek=1.2)
    else:bitir((2.0,-13,2.4),(.15,1,2.75),54,out,(int(1080*k),int(1920*k)),sp,(48,26),olcek=1.2)
if ad=='5':
    lib.AMP=.8;deniz();ball((0,0,-.25),2.3,SAND,None,(1.1,.8,.32));sicra(0,0,0);[ball((2.6*math.cos(a/70*2*pi),1.95*math.sin(a/70*2*pi),dz(2.6*math.cos(a/70*2*pi),1.95*math.sin(a/70*2*pi))+.05),random.uniform(.09,.17),FO) for a in range(70)]
    tube([(0,0,0),(0,0,5.75)],.16,WD2);ball((0,0,5.85),.2,YE);F=font()
    for i,(t,c) in enumerate(zip(['SİNOP','TRABZON','RİZE','İSTANBUL','ÇANAKKALE','İZMİR','BODRUM','ANTALYA'],[YE,WH,GR,RED,WH,YE,BL,OR])):
        s=1 if i%2==0 else -1;g=emp((s*.32,-.2,5.35-i*.61),(random.uniform(-.02,.02),s*random.uniform(-.06,.05),s*.06));w=1.32;q=[(-s*w,-.25),(s*(w-.1),-.25),(s*(w+.28),0),(s*(w-.1),.25),(-s*w,.25)];solid(mesh([(x,0,z) for x,z in q],[(0,1,2,3,4)],c,g,False),.14,0,.035)
        cu=bpy.data.curves.new('x','FONT');cu.body=t;cu.font=F;cu.size=.41;cu.extrude=.003;cu.space_character=1.1;cu.align_x='CENTER';cu.align_y='CENTER';o=bpy.data.objects.new('x',cu);C.objects.link(o);o.parent=g;o.location=(0,-.09,.0);o.rotation_euler=(pi/2,0,0);cu.materials.append(DK if c in(YE,WH,OR) else WH)
        for x in(-s*.0-1.17,1.17):ball((x,-.08,.0),.028,DK,g)
    simidi((-.95,-.95,.62),(pi/2-.45,0,.2),.34,.12,None);balik(None,(1.15,-1.1,.62),(.1,-.12,.4),.5);tekne(0,(-5.6,13,0),.15,1.1,(0,-5))
    bitir((.8,-13.5,3.0),(0,0,3.5),59,out,P,sp,(30,18,26),olcek=1.25)
if ad=='6':
    for sd,c in((-1,'#ff5747'),(1,'#ffc02e')):mesh([(0+sd*.0-.35,12,0),(sd*30,12,0),(sd*30,-12,0),(.35,-12,0)],[(0,1,2,3) if sd<0 else (3,2,1,0)],mat(c,.6,0))
    g=emp((-1.75,.55,0));lathe([(0,.05),(1.3,.05),(1.62,.5),(1.72,.52),(1.4,0),(0,0)],mat('#2b3546',.3,.8),g);lathe([(0,.13),(1.36,.13)],mat('#ffcf5e',.15,1),g);tube([(-.35,-1.55,.42),(-.8,-3.5,.62)],.17,WD2,g);ball((-.8,-3.5,.62),.17,WD2,g)
    for i in range(4):balik(g,(.02,-.78+i*.52,.3),(pi/2,0,.06*(-1)**i),.78)
    for i in range(16):a=i*2.4;r=1.25*((i+.5)/16)**.5;ball((r*math.cos(a),r*math.sin(a),.13),.05,LY,g,(1,1,.5))
    h=emp((1.8,.55,0));box(0,0,.25,2.75,2.75,.5,DK,.12,h);box(0,0,.42,2.45,2.45,.3,mat('#4a1a14',.9,0),.05,h)
    for i in range(70):ball((random.uniform(-1.15,1.15),random.uniform(-1.15,1.15),.52),random.uniform(.1,.17),[mat('#ff5a1a',.6,0,2.2),mat('#3a3335',.9,0),mat('#ff8a2a',.6,0,1.8)][i%3],h)
    for i in range(11):x=-1.2+.24*i;tube([(x,-1.3,.82),(x,1.3,.82)],.032,mat('#c9d3dc',.25,1),h)
    for y in(-1.3,1.3):tube([(-1.3,y,.82),(1.3,y,.82)],.045,mat('#c9d3dc',.25,1),h)
    P2=mat('#173a78',.2,1)
    for i in range(3):balik(h,(.05,-.82+i*.82,1.02),(pi/2,0,.05*(-1)**i),.98,P2)
    lim=mat('#fff07a',.3,.6);
    for x,y,r in((-.35,-2.2,.3),(.55,-2.75,.0)):cyl((x+.0,y,.12),.5,.2,mat('#ffd91f',.4,.6),None);cyl((x,y,.2),.42,.08,lim)
    bitir((0,-9.5,11.5),(0,-.35,.2),76,out,P,sp,None,olcek=1.25,fst=0,isikk=.85)

if ad in('on','arka'):
    if ad=='on':
        tekne(0,h=math.radians(-4));deniz();bpy.data.objects['deniz'].is_holdout=True;S.render.film_transparent=True;S.render.image_settings.color_mode='RGBA'
    else:deniz()
    bitir((5.6,-10.5,2.25),(.16,-.1,1.42),55,out,(864,864),sp,None if ad=='on' else (31,16),fst=0)
if ad=='magaza': # Google Play öne çıkan görsel, sol yarı başlık için boş
    kopek((.5,2.6,1.7),(0,-pi/2+.12,-.22),1.9);sicra(.5,2.6,110,1.45,.3,.5);tekne(0,(-.35,-1.5,0),math.radians(-4),.62,(-6,-12));deniz()
    bitir((1.0,-15,2.6),(-3.0,1,2.75),41,out,(int(1024*k),int(500*k)),sp,(30,17,38),olcek=1.2)
