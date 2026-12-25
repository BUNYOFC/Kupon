import bpy,math,random
from mathutils import Vector as V
pi=math.pi
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection;random.seed(3)
def hx(h):
    h=h.lstrip('#');return tuple((lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
def mat(c,r=.35,coat=.5,em=0,sp=None):
    m=bpy.data.materials.new('m');m.use_nodes=True;I=m.node_tree.nodes['Principled BSDF'].inputs
    I['Base Color'].default_value=hx(c);I['Roughness'].default_value=r;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.12
    if sp is not None:I['Specular IOR Level'].default_value=sp
    if em:I['Emission Color'].default_value=hx(c);I['Emission Strength'].default_value=em
    return m
RED=mat('#e8301f');WH=mat('#fff4e2',.4);BL=mat('#1f78c8');NV=mat('#1d3f86');DK=mat('#1b2433',.5,.2);WD=mat('#c98242',.55,.2);WD2=mat('#8f5427',.6,.1);YE=mat('#ffb91f');OR=mat('#ff7a1a');GR=mat('#1f9a62');GL=mat('#ffe08a',.15,1,.8);FO=mat('#ffffff',.6,0,.2);SIL=mat('#eef4f8',.22,.8);FB=mat('#1c62b0',.2,1);NET=mat('#2fb39a',.8,0);GY=mat('#5b7f9a',.3,.7);SAND=mat('#ffdc94',.8,0);PW=mat('#ffffff',.2,1);PB=mat('#0d1420',.1,1);PE=mat('#ffffff',.2,0,1.5)
LY,LW,LO=mat('#ffc02e',.2,1,.5),mat('#fff1cf',.2,1,.5),mat('#ff7a1a',.2,1,.5)
def emp(p=(0,0,0),rot=(0,0,0),z=1,par=None):
    g=bpy.data.objects.new('g',None);C.objects.link(g);g.parent=par;g.location=p;g.rotation_euler=rot;g.scale=(z,)*3;return g
def mesh(v,f,m,par=None,smooth=True,mi=None,mods=()):
    me=bpy.data.meshes.new('n');me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new('n',me);C.objects.link(o);o.parent=par
    for x in(m if isinstance(m,list) else [m]):me.materials.append(x)
    for i,p in enumerate(me.polygons):
        p.use_smooth=smooth
        if mi:p.material_index=mi[i]
    return o
def solid(o,t,off=0,bev=0):
    q=o.modifiers.new('s','SOLIDIFY');q.thickness=t;q.offset=off
    if bev:q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=3
    return o
def last(m,par,sm=True):
    o=bpy.context.object;o.data.materials.append(m);o.parent=par
    if sm:bpy.ops.object.shade_smooth()
    return o
def box(x,y,z,a,b,c,m,bev=.08,par=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=rot);o=bpy.context.object;o.scale=(a,b,c);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.append(m);o.parent=par;q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=5;q.limit_method='NONE';bpy.ops.object.shade_smooth();o.modifiers.new('w','WEIGHTED_NORMAL');return o
def ball(p,r,m,par=None,sc=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28,ring_count=18,radius=r,location=p);o=last(m,par);o.scale=sc;return o
def cyl(p,r,h,m,par=None,rot=(0,0,0),r2=None):
    bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r if r2 is None else r2,depth=h,location=p,rotation=rot,vertices=48);o=last(m,par,False);q=o.modifiers.new('b','BEVEL');q.width=min(.03,h*.2);q.segments=3;q.limit_method='ANGLE';bpy.ops.object.shade_smooth_by_angle();return o
def tor(p,R,r,m,rot=(0,0,0),par=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=p,rotation=rot,major_segments=48,minor_segments=18);return last(m,par)
def tube(pts,r,m,par=None,cyc=False):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=5;c.use_fill_caps=True;s=c.splines.new('NURBS' if len(pts)>4 else 'POLY');s.points.add(len(pts)-1)
    for q,p in zip(s.points,pts):q.co=(*p,1)
    s.use_cyclic_u=cyc
    if len(pts)>4:s.use_endpoint_u=not cyc;s.order_u=3
    o=bpy.data.objects.new('t',c);C.objects.link(o);c.materials.append(m);o.parent=par;return o
def lathe(pr,m,par=None,n=64):
    v=[(r*math.cos(2*pi*i/n),r*math.sin(2*pi*i/n),z) for i in range(n) for r,z in pr];k=len(pr);return mesh(v,[(i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1) for i in range(n) for j in range(k-1)],m,par)
def simidi(p,rot,R,r,par):
    g=emp(p,rot,1,par);v=[];f=[];mi=[];A,B=64,20
    for i in range(A):
        for j in range(B):
            a,b=2*pi*i/A,2*pi*j/B;v.append(((R+r*math.cos(b))*math.cos(a),(R+r*math.cos(b))*math.sin(a),r*math.sin(b)))
    for i in range(A):
        for j in range(B):f.append((i*B+j,((i+1)%A)*B+j,((i+1)%A)*B+(j+1)%B,i*B+(j+1)%B));mi.append((i//8)%2)
    mesh(v,f,[OR,WH],g,mi=mi)
def balik(par,p,rot,z=1,ust=FB,yuzgec=YE):
    g=emp(p,rot,z,par);N,R=40,28;v=[];f=[];mi=[]
    prof=lambda u:(max(0,math.sin(pi*min(1,u**.72)))**.55)*.34+.028*(1-u)
    for i in range(N+1):
        u=i/N;r=prof(u) if u>0 else .05;bend=.34*(u-.5)**2
        for j in range(R):a=2*pi*j/R;v.append((-1+2*u,math.cos(a)*r*.62,math.sin(a)*r-bend))
    for i in range(N):
        for j in range(R):b=(j+1)%R;f.append((i*R+j,(i+1)*R+j,(i+1)*R+b,i*R+b));mi.append(1 if math.sin(2*pi*(j+.5)/R)>.12 else 0)
    mesh(v,f,[SIL,ust],g,mi=mi)
    fin=lambda pp:solid(mesh([(x,0,q) for x,q in pp],[tuple(range(len(pp)))],yuzgec,g),.06,0,.02)
    fin([(-.86,-.07),(-1.12,.18),(-1.42,.36),(-1.3,-.04),(-1.4,-.5),(-1.1,-.32)]);fin([(-.35,.22),(-.38,.52),(-.2,.55),(.22,.3)])
    for sd in(1,-1):
        ball((.62,sd*.165,.045),.125,PW,g,(1,.6,1));ball((.655,sd*.215,.05),.074,PB,g,(1,.6,1));ball((.69,sd*.25,.09),.026,PE,g)
        solid(mesh([(.2,sd*.2,-.05),(-.18,sd*.42,-.12),(-.12,sd*.4,-.26),(.12,sd*.2,-.17)],[(0,1,2,3)],yuzgec,g),.05)
    return g
L=2.15
hb=lambda t:1.12*max(0,1-abs(t)**(2.7 if t<0 else 2.3))**.62
sh=lambda t:.42+(.78 if t>0 else .5)*abs(t)**2.1
ke=lambda t:-.72+.62*abs(t)**3
xx=lambda t,s:L*t*(1+.13*(s-.5)*abs(t))
sec=lambda t,s:(xx(t,s),hb(t)*(s**.42),ke(t)+(sh(t)-ke(t))*s)
def yelken(a,b,c,m,par,sis=.28):
    a,b,c=map(V,(a,b,c));N=16;v=[];f=[];ix={}
    for i in range(N+1):
        for j in range(N+1-i):
            u,w=i/N,j/N;k=1-u-w;p=a*k+b*u+c*w+V((0,-sis*27*k*u*w*.55-sis*.4*(1-max(k,u,w)),0));ix[i,j]=len(v);v.append(tuple(p))
    for i in range(N):
        for j in range(N-i):
            f.append((ix[i,j],ix[i+1,j],ix[i,j+1]))
            if j<N-i-1:f.append((ix[i+1,j],ix[i+1,j+1],ix[i,j+1]))
    return solid(mesh(v,f,m,par),.04)
def tekne(tip=0,p=(0,0,0),h=0,z=1,egim=(-5,-9),kopuk=1,yuk=1):
    root=emp((p[0],p[1],p[2]+.44*z),(math.radians(egim[0]),math.radians(egim[1]),h),z)
    N,M=72,24;v=[];f=[];mi=[];W=2*M+1
    for i in range(N+1):
        for j in range(W):k=(j-M)/M;x,y,q=sec(-1+2*i/N,abs(k));v.append((x,math.copysign(y,k) if k else 0,q))
    for i in range(N):
        for j in range(2*M):a=i*W+j;f.append((a,a+W,a+W+1,a+1));k=abs((j+.5-M)/M);mi.append(1 if k>.74 else(2 if k<.3 else 0))
    c=[[RED,WH,BL],[OR,YE,WD2],[GR,WH,RED],[NV,WH,RED]][tip];solid(mesh(v,f,c,root,mi=mi),.07,-1)
    T=[-.995+1.99*i/60 for i in range(61)]
    for sd in(1,-1):
        tube([(xx(t,1),sd*hb(t),sh(t)+.02) for t in T],.075,WD if tip!=1 else WD2,root);tube([(xx(t,.74),sd*(hb(t)*.74**.42+.012),ke(t)+(sh(t)-ke(t))*.74) for t in T],.032,YE if tip!=1 else RED,root)
    tube([(xx(1,s)+.02,0,ke(1)+(sh(1)-ke(1))*s) for s in(.25,.4,.55,.7,.85,1,1.16)],.085,WD if tip!=1 else WD2,root)
    v=[];f=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(40)]
    for i in range(41):t=-.95+1.9*i/40;q=sh(t)*.55-.02;v+=[(L*t,-hb(t)*.93,q),(L*t,hb(t)*.93,q)]
    mesh(v,f,WD,root)
    def flama(mx,ust,m=RED):
        tube([(mx,0,.2),(mx,0,ust)],.06,WD2,root);ball((mx,0,ust+.05),.1,YE,root);v=[]
        for i in range(25):u=i/24;w=.27*(1-u);y=.13*math.sin(u*6.5)*u**.5;v+=[(mx-.05-u*1.02,y,ust-.29+w-.02*u),(mx-.05-u*1.02,y,ust-.29-w-.02*u)]
        solid(mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(24)],m,root),.045)
    def isik(a,b):
        a,b=V(a),V(b);q=[a.lerp(b,i/12)-V((0,0,.28*math.sin(pi*i/12))) for i in range(13)];tube(q,.016,DK,root)
        for i,m in zip((2,4,6,8,10),(LY,LW,LO,LW,LY)):ball(q[i]-V((0,0,.085)),.085,m,root)
    def ag(cx,n=22,k=1):
        for i in range(n):a=random.random()*6.28;r=random.random()**.5;ball((cx+.36*k*r*math.cos(a),.5*k*r*math.sin(a),.55+.32*k*(1-r)+random.random()*.06),.15,[NET,NET,OR,NET,YE][i%5],root)
    def kabin(cx,g,b,y,m,ct,kz=1.0,pen=GL):
        box(cx,0,.31+y/2,g,b,y,m,.16,root);tz=.31+y;box(cx,0,tz+.06,g+.33,b+.32,.2,WH if ct!=WH else RED,.095,root);box(cx,0,tz+.2,g-.15,b-.13,.14,ct,.065,root);wz=tz-.45*kz
        for sd in(1,-1):
            for dx in(-g*.24,g*.24):box(cx+dx,sd*b/2,wz,g*.34,.07,.5*kz,WH,.03,root);box(cx+dx,sd*(b/2+.035),wz,g*.245,.05,.37*kz,pen,.02,root)
        for dy in(-b*.237,b*.237):box(cx+g/2,dy,wz,.07,b*.37,.5*kz,WH,.03,root);box(cx+g/2+.035,dy,wz,.05,b*.263,.37*kz,pen,.02,root)
        return tz
    def baca(x,q):cyl((x,0,q+.4),.17,.62,DK,root);tor((x,0,q+.69),.17,.05,RED,par=root);tor((x,0,q+.35),.17,.035,YE,par=root)
    if tip==0:
        kabin(-.55,1.35,1.18,1.25,BL,RED);baca(-.9,1.65);simidi((-.55,-.74,.66),(pi/2-.1,0,0),.27,.1,root);flama(.62,2.95);isik((.62,0,2.35),(L*1.02,0,1.35));ag(-1.55)
    if tip==1:
        tube([(.1,0,.1),(.1,0,3.35)],.07,WD2,root);ball((.1,0,3.4),.1,RED,root);tube([(.1,0,.98),(-1.75,0,1.02)],.05,WD2,root);yelken((.0,0,3.2),(.0,0,1.08),(-1.68,0,1.1),WH,root);yelken((.22,0,3.05),(.26,0,1.15),(L*.98,0,1.42),YE,root);ag(-1.45,14,.9);box(.95,0,.55,.7,.75,.3,WD2,.04,root);simidi((-.75,-.98,.42),(pi/2-.1,0,0),.22,.08,root)
    if tip==2:
        n=20;v=[];pr=[(-.62+0,.3)]+[(-.62*math.cos(pi*i/n),.95+.5*math.sin(pi*i/n)) for i in range(n+1)]+[(.62,.3)]
        for x in(-1.25,.25):v+=[(x,a,b) for a,b in pr]
        k=len(pr);solid(mesh(v,[(i,i+1,i+1+k,i+k) for i in range(k-1)]+[tuple(range(k)),tuple(range(2*k-1,k-1,-1))],WD2,root,False),.02,0,.03)
        v=[(x,a*1.13,b+.05) for x in(-1.42,.42) for a,b in pr[1:-1]];k-=2;solid(mesh(v,[(i,i+1,i+1+k,i+k) for i in range(k-1)],WH,root),.1)
        for x in(-.85,-.15):
            for sd in(1,-1):tor((x,sd*.63,.95),.19,.045,YE,(pi/2,0,0),root);cyl((x,sd*.63,.95),.18,.05,GL,root,(pi/2,0,0))
        tor((.27,0,1.0),.2,.045,YE,(0,pi/2,0),root);cyl((.27,0,1.0),.19,.05,GL,root,(0,pi/2,0));flama(.75,2.7,YE);isik((.75,0,2.1),(L*1.02,0,1.35));ag(-1.62,18,.8);ag(1.3,16,.75)
    if tip==3:
        q=kabin(.35,1.2,1.25,1.5,WH,RED,1.0,mat('#7fd6f2',.1,1));kz=q+.27;box(.35,0,kz+.2,.75,.8,.42,NV,.08,root);cyl((.35,0,kz+.75),.035,.7,DK,root);box(.35,0,kz+1.0,.1,.75,.1,WH,.04,root);baca(-.05,q-.1)
        tube([(-1.0,0,.2),(-1.0,0,2.7)],.08,YE,root);tube([(-1.0,0,1.6),(-2.15,0,2.85)],.075,YE,root);tube([(-1.0,0,2.65),(-2.1,0,2.8)],.02,DK,root);tube([(-2.12,0,2.8),(-2.12,0,1.75)],.022,DK,root);tor((-2.12,0,1.62),.13,.05,RED,(pi/2,0,0),root);ag(-1.45,34,1.15);simidi((.35,-.76,.72),(pi/2-.1,0,0),.24,.09,root)
    if yuk and tip==0:
        box(1.16,0,.62,.78,.82,.36,WD2,.04,root)
        for i,(x,y,r) in enumerate([(1.02,-.24,.1),(1.42,-.1,.35),(1.2,.2,.2)]):balik(root,(x,y,.98+.12*i*(i<2)),(0,-1.2+r*.5,r*1.5-.5),.66)
    for sd in(-1,1):
        for t in(-.55,.02,.55):x,y,q=sec(t,.56);tor((x,sd*(y+.17),q),.2,.085,DK,(pi/2+.22*(-sd),0,-sd*1.15*t*abs(t)),root)
    if kopuk:
        cs,sn=math.cos(h),math.sin(h);A=lambda x,y,q,r,sc=(1,1,1):ball((p[0]+z*(x*cs-y*sn),p[1]+z*(x*sn+y*cs),p[2]+dz(p[0]+z*(x*cs-y*sn),p[1]+z*(x*sn+y*cs))+z*q),r*z,FO,None,sc)
        for i in range(150):t=-1+2*i/149;sd=1 if i%2 else -1;A(L*t+random.uniform(-.05,.05),sd*(hb(t)*.93+.1+random.random()*.12)-.03,.02,random.uniform(.07,.16)*(1+.5*max(0,t)),(1,1,.75))
        for i in range(34):a=random.uniform(-1,1);A(L*.93+random.uniform(-.25,.4),a*.65,random.random()*.32*(1-abs(a)),random.uniform(.07,.19))
    return root
def kopek(p,rot,z):
    """dikey çıkar: +x burun, -y karın (kameraya)"""
    g=emp(p,rot,z);N,R=60,48;v=[];f=[];mi=[]
    pr=lambda u:.7*math.sin(pi*min(1,(.08+.92*u)**1.25))**.62 if u<1 else .02
    for i in range(N+1):
        u=i/N;r=max(.05,pr(u))
        for j in range(R):a=2*pi*j/R;v.append((-2+4*u,math.cos(a)*r,math.sin(a)*r*.95))
    for i in range(N):
        for j in range(R):
            b=(j+1)%R;f.append((i*R+j,(i+1)*R+j,(i+1)*R+b,i*R+b));a=2*pi*(j+.5)/R;mi.append(1 if math.cos(a)<-.62+.5*max(0,(i/N-.86)*6) else 0)
    mesh(v,f,[GY,SIL],g,mi=mi)
    fin=lambda q,t=.14,c=GY:solid(mesh(q,[tuple(range(len(q)))],c,g,False),t,0,.05)
    fin([(.35,.45,0),(-.1,1.05,0),(-.45,1.35,0),(-.5,.95,0),(-.55,.45,0)])
    for sd in(1,-1):fin([(.25,-.15,sd*.5),(-.25,-.2,sd*1.15),(-.75,-.22,sd*1.5),(-.7,-.2,sd*1.0),(-.45,-.12,sd*.5)])
    # ağız
    m=mat('#7a1026',.5,.3);ball((1.0,-.5,0),.42,m,g,(.92,.36,1.0));ball((.82,-.62,0),.2,mat('#ff6f7d',.4,.5),g,(1,.35,1.1));tor_=[]
    for i in range(18):
        a=2*pi*i/18;x,q=1.0+.39*math.cos(a),.42*math.sin(a);bpy.ops.mesh.primitive_cone_add(radius1=.085,depth=.3,vertices=20,location=(x-.1*math.cos(a),-.7+.13*abs(math.sin(a))**2+.1*max(0,math.cos(a))**2,q-.1*math.sin(a)));o=last(PW,g);o.rotation_mode='QUATERNION';o.rotation_quaternion=V((-math.cos(a),-.22,-math.sin(a))).to_track_quat('Z','Y')
    for sd in(1,-1):
        ball((1.36,-.24,sd*.36),.13,PW,g);ball((1.385,-.33,sd*.385),.075,PB,g);ball((1.42,-.39,sd*.4),.026,PE,g);tube([(1.52,-.37,sd*.2),(1.47,-.33,sd*.47)],.04,DK,g)
        for k in range(3):tube([(.32-.13*k,.7*math.sin(b),sd*.665*math.cos(b)) for b in(-.75,-.5,-.25,0,.2)],.022,DK,g)
    return g
AMP=1
def dz(x,y):
    d=math.hypot(x,y);f=1/(1+(d/9)**3)*AMP;c=lambda p:1-abs(math.sin(p))**.8
    return f*(.34*c(.62*x+.34*y+.35+.25*math.sin(y*.9))+.2*c(.5*y-.75*x+1.1+.3*math.sin(x*.8))+.05*math.sin(x*2.7+y*2.1)-.2)
def deniz():
    G,R=420,140;X=[math.copysign(abs(2*k/G-1)**3.2,2*k/G-1)*R for k in range(G+1)];v=[(x,y,dz(x,y)) for x in X for y in X];f=[]
    for i in range(G):
        for j in range(G):a=i*(G+1)+j;f.append((a,a+G+1,a+G+2,a+1))
    m=mat('#0fb5bd',.38,0,.16,.22);n=m.node_tree;b=n.nodes['Principled BSDF'];w=n.nodes.new;ge=w('ShaderNodeNewGeometry');sp=w('ShaderNodeSeparateXYZ');rm=w('ShaderNodeValToRGB');mp=w('ShaderNodeMapRange');mp.inputs[1].default_value=-.2*AMP;mp.inputs[2].default_value=.26*AMP
    rm.color_ramp.elements[0].color=hx('#0a7fc2');rm.color_ramp.elements[1].color=hx('#2fe0d2');K=n.links.new;K(ge.outputs['Position'],sp.inputs[0]);K(sp.outputs['Z'],mp.inputs[0]);K(mp.outputs[0],rm.inputs[0]);K(rm.outputs[0],b.inputs['Base Color']);K(rm.outputs[0],b.inputs['Emission Color']);mesh(v,f,m).name='deniz'
def sicra(x,y,n=40,r=.6,k=.12,h=.3):
    for i in range(n):
        a=random.random()*6.28;q=r*(.75+.35*random.random());X,Y=x+q*math.cos(a),y+q*math.sin(a);ball((X,Y,dz(X,Y)+random.random()*h),random.uniform(.5,1.2)*k,FO)
    for i in range(n//3):a=random.random()*6.28;q=r*random.uniform(.9,1.6);ball((x+q*math.cos(a),y+q*math.sin(a),h+random.random()*h*3),random.uniform(.2,.5)*k,FO)
def kopukbirlestir(vs=.03):
    ks=[o for o in bpy.data.objects if o.type=='MESH' and o.data.materials and o.data.materials[0]==FO]
    if not ks:return
    bpy.ops.object.select_all(action='DESELECT')
    for o in ks:o.select_set(True)
    bpy.context.view_layer.objects.active=ks[0];bpy.ops.object.join();k=bpy.context.object;q=k.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=vs;q.use_smooth_shade=True;q=k.modifiers.new('s','SMOOTH');q.iterations=7;q.factor=.6
def bitir(cam,hedef,lens,out,sz,sp,gunes=(31,18),gok=('#ffe27a','#ffa53a','#ff5a4d'),olcek=1,isikk=1,fst=2.2,vs=.03):
    kopukbirlestir(vs);c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);C.objects.link(co);S.camera=co;c.lens=lens;c.sensor_fit='HORIZONTAL';co.location=cam;dr=V(hedef)-V(cam);co.rotation_euler=dr.to_track_quat('-Z','Y').to_euler();c.dof.use_dof=fst>0;c.dof.focus_distance=dr.length-1*olcek;c.dof.aperture_fstop=fst or 8;c.clip_end=900
    if gunes:
        e=bpy.data.materials.new('g');e.use_nodes=True;n=e.node_tree;n.nodes.clear();q=n.nodes.new('ShaderNodeEmission');q.inputs[0].default_value=hx('#fffbe0');q.inputs[1].default_value=1.22;ou=n.nodes.new('ShaderNodeOutputMaterial');n.links.new(q.outputs[0],ou.inputs[0])
        d=V((dr.x,dr.y,0)).normalized();side=V((d.y,-d.x,0));bpy.ops.mesh.primitive_circle_add(vertices=128,radius=gunes[0],fill_type='NGON',location=V((cam[0],cam[1],0))+d*200+side*(gunes[2] if len(gunes)>2 else 0)+V((0,0,gunes[1])));g=last(e,None,False);g.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
        for a in('shadow','diffuse','glossy'):setattr(g,'visible_'+a,False)
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;n=w.node_tree;N=n.nodes.new;K=n.links.new;bg=n.nodes['Background'];tc=N('ShaderNodeTexCoord');s2=N('ShaderNodeSeparateXYZ');r2=N('ShaderNodeValToRGB');E=r2.color_ramp.elements;E[0].position=0;E[0].color=hx(gok[0]);E[1].position=.34;E[1].color=hx(gok[2]);q=E.new(.12);q.color=hx(gok[1]);K(tc.outputs['Generated'],s2.inputs[0]);K(s2.outputs['Z'],r2.inputs[0]);K(r2.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1.25
    b2=N('ShaderNodeBackground');b2.inputs[0].default_value=hx('#dcefff');b2.inputs[1].default_value=.75;lp=N('ShaderNodeLightPath');mx=N('ShaderNodeMixShader');K(lp.outputs['Is Camera Ray'],mx.inputs[0]);K(b2.outputs[0],mx.inputs[1]);K(bg.outputs[0],mx.inputs[2]);K(mx.outputs[0],n.nodes['World Output'].inputs[0])
    for p,en,size,cc in(((3,-7,7),900,3.5,'#fff3e0'),((8,-3,3),260,4,'#ffe2c0'),((-5,6,5),1100,3,'#ffb45e'),((-6,-6,3),200,5,'#9fd8ff')):
        l=bpy.data.lights.new('a','AREA');l.energy=en*olcek**2*isikk;l.size=size*olcek;l.color=hx(cc)[:3];o=bpy.data.objects.new('a',l);C.objects.link(o);o.location=V(p)*olcek;o.rotation_euler=(V((0,0,1))-V(p)*olcek).to_track_quat('-Z','Y').to_euler()
        if cc=='#ffb45e' and 'deniz' in bpy.data.objects:
            q=bpy.data.collections.new('ll')
            for x in list(C.objects):
                if x.name!='deniz' and x.type in('MESH','CURVE','FONT'):q.objects.link(x)
            o.light_linking.receiver_collection=q
    S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=sp;S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.render.resolution_x,S.render.resolution_y=sz;S.view_settings.view_transform='Standard';S.view_settings.exposure=-.3;S.render.filepath=out;bpy.ops.render.render(write_still=True)
