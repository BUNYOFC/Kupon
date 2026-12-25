import bpy,math,sys,random
from mathutils import Vector as V,Euler
SZ,SP,OUT=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection
def hx(h):
    h=h.lstrip('#');return tuple((lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
def mat(n,c,r=.35,coat=.5,em=0,metal=0,sss=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];I=b.inputs
    I['Base Color'].default_value=hx(c);I['Roughness'].default_value=r;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.12;I['Metallic'].default_value=metal
    if sss:I['Subsurface Weight'].default_value=sss;I['Subsurface Radius'].default_value=(.3,.3,.3)
    if em:I['Emission Color'].default_value=hx(c);I['Emission Strength'].default_value=em
    return m
RED=mat('r','#e8301f');WH=mat('w','#fff4e2',.4);BL=mat('b','#1f78c8');DK=mat('d','#1b2433',.5,.2);WD=mat('wd','#c98242',.55,.2);WD2=mat('wd2','#8f5427',.6,.1);YE=mat('y','#ffb91f');OR=mat('o','#ff7a1a');GL=mat('gl','#ffe08a',.15,1,1.1);FO=mat('f','#ffffff',.6,0,.2,0,0);SIL=mat('s','#eef4f8',.22,.8);FB=mat('fb','#1c62b0',.2,1);NET=mat('n','#2fb39a',.8,0)
root=bpy.data.objects.new('tekne',None);C.objects.link(root)
def mesh(n,v,f,m,par=root,smooth=True,mi=None):
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new(n,me);C.objects.link(o);o.parent=par
    for x in(m if isinstance(m,list) else [m]):me.materials.append(x)
    for i,p in enumerate(me.polygons):
        p.use_smooth=smooth
        if mi:p.material_index=mi[i]
    return o
def last(m,par=root,sm=True):
    o=bpy.context.object;o.data.materials.append(m);o.parent=par
    if sm:bpy.ops.object.shade_smooth()
    return o
def box(x,y,z,a,b,c,m,bev=.08,par=root,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=rot);o=bpy.context.object;o.scale=(a,b,c);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.append(m);o.parent=par;q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=5;q.limit_method='NONE';bpy.ops.object.shade_smooth();o.modifiers.new('w','WEIGHTED_NORMAL');return o
def ball(p,r,m,par=root,sc=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,radius=r,location=p);o=last(m,par);o.scale=sc;return o
def tor(p,R,r,m,rot=(0,0,0),par=root):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=p,rotation=rot,major_segments=48,minor_segments=18);return last(m,par)
def tube(pts,r,m,par=root,cyc=False):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=5;c.use_fill_caps=True;s=c.splines.new('NURBS' if len(pts)>4 else 'POLY');s.points.add(len(pts)-1)
    for q,p in zip(s.points,pts):q.co=(*p,1)
    s.use_cyclic_u=cyc
    if len(pts)>4:s.use_endpoint_u=not cyc;s.order_u=3
    o=bpy.data.objects.new('t',c);C.objects.link(o);c.materials.append(m);o.parent=par;return o
# gövde
L=2.15
hb=lambda t:1.12*max(0,1-abs(t)**(2.7 if t<0 else 2.3))**.62
sh=lambda t:.42+(.78 if t>0 else .5)*abs(t)**2.1
ke=lambda t:-.72+.62*abs(t)**3
xx=lambda t,s:L*t*(1+.13*(s-.5)*abs(t))
def sec(t,s,o=0):return(xx(t,s),(hb(t)*(s**.42)+o),ke(t)+(sh(t)-ke(t))*s)
N,M=72,24;v=[];f=[];mi=[]
for i in range(N+1):
    t=-1+2*i/N
    for j in range(2*M+1):
        k=(j-M)/M;x,y,z=sec(t,abs(k));v.append((x,math.copysign(y,k) if k else 0,z))
W=2*M+1
for i in range(N):
    for j in range(2*M):
        a=i*W+j;f.append((a,a+W,a+W+1,a+1));k=abs((j+.5-M)/M);mi.append(1 if k>.74 else (2 if k<.3 else 0))
h=mesh('govde',v,f,[RED,WH,BL],mi=mi);q=h.modifiers.new('s','SOLIDIFY');q.thickness=.07;q.offset=-1
T=[-.995+1.99*i/60 for i in range(61)]
for sd in(1,-1):
    tube([(xx(t,1),sd*hb(t),sh(t)+.02) for t in T],.075,WD)
    tube([(xx(t,.74),sd*(hb(t)*.74**.42+.012),ke(t)+(sh(t)-ke(t))*.74) for t in T],.032,YE)
tube([(xx(1,s)+.02,0,ke(1)+(sh(1)-ke(1))*s) for s in(.25,.4,.55,.7,.85,1,1.16)],.085,WD)
v=[];f=[]
for i in range(41):
    t=-.95+1.9*i/40;z=sh(t)*.55-.02
    v+=[(L*t,-hb(t)*.93,z),(L*t,hb(t)*.93,z)]
for i in range(40):f.append((2*i,2*i+2,2*i+3,2*i+1))
mesh('guverte',v,f,WD)
# kabin
cx=-.55
box(cx,0,.93,1.35,1.18,1.25,BL,.16);box(cx,0,1.62,1.68,1.5,.2,WH,.095);box(cx,0,1.76,1.2,1.05,.14,RED,.065);box(cx,0,.42,1.42,1.25,.18,WH,.06)
for sd in(1,-1):
    for dx in(-.32,.32):
        box(cx+dx,sd*.59,1.1,.46,.07,.5,WH,.03);box(cx+dx,sd*.625,1.1,.33,.05,.37,GL,.02)
for dy in(-.28,.28):box(cx+.675,dy,1.12,.07,.44,.5,WH,.03);box(cx+.71,dy,1.12,.05,.31,.37,GL,.02)
bpy.ops.mesh.primitive_cylinder_add(radius=.17,depth=.62,location=(cx-.35,0,2.05),vertices=48);last(DK);tor((cx-.35,0,2.34),.17,.05,RED);tor((cx-.35,0,2.0),.17,.035,YE)
# can simidi
def simit(p,rot,R=.27):
    g=bpy.data.objects.new('g',None);C.objects.link(g);g.parent=root;g.location=p;g.rotation_euler=rot
    for i in range(8):
        a0=i*math.pi/4+.39;tube([(R*math.cos(a0+k*math.pi/4/5),R*math.sin(a0+k*math.pi/4/5),0) for k in range(6)],.088,[RED,WH][i%2],g)
simit((cx,-.7,.62),(math.pi/2,0,0),.0001) if 0 else None
# direk, flama, halat, ışıklar
mx=.62;tube([(mx,0,.2),(mx,0,2.95)],.06,WD2);ball((mx,0,3.0),.1,YE)
v=[];f=[]
for i in range(25):
    u=i/24;w=.27*(1-u);y=.13*math.sin(u*6.5)*u**.5;v+=[(mx-.05-u*1.02,y,2.66+w-.02*u),(mx-.05-u*1.02,y,2.66-w-.02*u)]
for i in range(24):f.append((2*i,2*i+1,2*i+3,2*i+2))
fl=mesh('flama',v,f,RED);q=fl.modifiers.new('s','SOLIDIFY');q.thickness=.045
P0,P1=V((mx,0,2.35)),V((L*1.02,0,1.35));pts=[P0.lerp(P1,i/12)-V((0,0,.28*math.sin(math.pi*i/12))) for i in range(13)];tube(pts,.016,DK)
for i,m in zip((2,4,6,8,10),(YE,WH,OR,WH,YE)):ball(pts[i]-V((0,0,.085)),.085,mat('l%d'%i,{YE:'#ffc02e',WH:'#fff1cf',OR:'#ff7a1a'}[m],.2,1,.5))
# ön güverte: kasa + balıklar
def balik(par,p,rot,z=1):
    g=bpy.data.objects.new('bal',None);C.objects.link(g);g.parent=par;g.location=p;g.rotation_euler=rot;g.scale=(z,)*3
    N,R=40,28;v=[];f=[];mi=[]
    prof=lambda u:(max(0,math.sin(math.pi*min(1,u**.72)))**.55)*.34+.028*(1-u)+.0
    for i in range(N+1):
        u=i/N;r=prof(u) if u>.0 else .05;bend=.34*(u-.5)**2
        for j in range(R):
            a=2*math.pi*j/R;v.append((-1+2*u,math.cos(a)*r*.62,math.sin(a)*r-bend))
    for i in range(N):
        for j in range(R):
            b=(j+1)%R;f.append((i*R+j,(i+1)*R+j,(i+1)*R+b,i*R+b));a=2*math.pi*(j+.5)/R;mi.append(1 if math.sin(a)>.12 else 0)
    mesh('g',v,f,[SIL,FB],g,mi=mi)
    def fin(pp,m,t=.06):
        o=mesh('fin',[(x,0,zz) for x,zz in pp],[tuple(range(len(pp)))],m,g);q=o.modifiers.new('s','SOLIDIFY');q.thickness=t;q.offset=0;q=o.modifiers.new('b','BEVEL');q.width=.02;q.segments=3
    fin([(-.86,-.07),(-1.12,.18),(-1.42,.36),(-1.3,-.04),(-1.4,-.5),(-1.1,-.32)],YE);fin([(-.35,.22),(-.38,.52),(-.2,.55),(.22,.3)],YE)
    for sd in(1,-1):
        ball((.62,sd*.165,.045),.125,mat('ew','#ffffff',.2,1),g,(1,.6,1));ball((.655,sd*.215,.05),.074,mat('ek','#0d1420',.1,1),g,(1,.6,1));ball((.69,sd*.25,.09),.026,mat('ep','#ffffff',.2,0,1.5),g)
        o=mesh('yz',[(.2,sd*.2,-.05),(-.18,sd*.42,-.12),(-.12,sd*.4,-.26),(.12,sd*.2,-.17)],[(0,1,2,3)],YE,g);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.05
    return g
box(1.16,0,.62,.78,.82,.36,WD2,.04)
for i,(x,y,r) in enumerate([(1.02,-.24,.1),(1.42,-.1,.35),(1.2,.2,.2)]):balik(root,(x,y,.98+.12*i*(i<2)),(0,-1.2+r*.5,r*1.5-.5),.66)
# lastikler, şamandıralar, ağ
for t in(-.55,.02,.55):
    x,y,z=sec(t,.56);tor((x,-y-.17,z),.2,.085,DK,(math.pi/2+.22,0,1.15*t*abs(t)));tube([(x,-hb(t)-.05,sh(t)),(x,-y-.1,z+.17)],.022,WH)
random.seed(3)
for i in range(22):
    a=random.random()*6.28;r=random.random()**.5;ball((-1.55+.36*r*math.cos(a),.5*r*math.sin(a),.55+.32*(1-r)+random.random()*.06),.15,[NET,NET,OR,NET,YE][i%5])
# can simidi kabinin yanında, güvertede
def simidi(p,rot,R,r):
    g=bpy.data.objects.new('g',None);C.objects.link(g);g.parent=root;g.location=p;g.rotation_euler=rot;v=[];f=[];mi=[];A,B=64,20
    for i in range(A):
        for j in range(B):
            a,b=2*math.pi*i/A,2*math.pi*j/B;v.append(((R+r*math.cos(b))*math.cos(a),(R+r*math.cos(b))*math.sin(a),r*math.sin(b)))
    for i in range(A):
        for j in range(B):f.append((i*B+j,((i+1)%A)*B+j,((i+1)%A)*B+(j+1)%B,i*B+(j+1)%B));mi.append((i//8)%2)
    mesh('s',v,f,[OR,WH],g,mi=mi)
simidi((cx+.0,-.74,.66),(math.pi/2-.1,0,0),.27,.1)
root.rotation_euler=(math.radians(-5),math.radians(-9),math.radians(-4));root.location=(0,0,.44)
# deniz
def dz(x,y):
    d=math.hypot(x,y);f=1/(1+(d/9)**3);c=lambda p:1-abs(math.sin(p))**.8*1.0
    return f*(.34*c(.62*x+.34*y+.35+.25*math.sin(y*.9))+.2*c(.5*y-.75*x+1.1+.3*math.sin(x*.8))+.05*math.sin(x*2.7+y*2.1)-.2)
G=420;R=140;v=[];f=[]
for i in range(G+1):
    for j in range(G+1):
        x,y=[math.copysign(abs(2*k/G-1)**3.2,2*k/G-1)*R for k in(i,j)];v.append((x,y,dz(x,y) ))
for i in range(G):
    for j in range(G):a=i*(G+1)+j;f.append((a,a+G+1,a+G+2,a+1))
SEA=mat('deniz','#0fb5bd',.38,.0);nt=SEA.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Specular IOR Level'].default_value=.22;b.inputs['Emission Strength'].default_value=.16;geo=nt.nodes.new('ShaderNodeNewGeometry');sp=nt.nodes.new('ShaderNodeSeparateXYZ');rm=nt.nodes.new('ShaderNodeValToRGB');mp=nt.nodes.new('ShaderNodeMapRange');mp.inputs[1].default_value=-.2;mp.inputs[2].default_value=.26
rm.color_ramp.elements[0].color=hx('#0a7fc2');rm.color_ramp.elements[1].color=hx('#2fe0d2');nt.links.new(geo.outputs['Position'],sp.inputs[0]);nt.links.new(sp.outputs['Z'],mp.inputs[0]);nt.links.new(mp.outputs[0],rm.inputs[0]);nt.links.new(rm.outputs[0],b.inputs['Base Color']);nt.links.new(rm.outputs[0],b.inputs['Emission Color'])
mesh('deniz',v,f,SEA,None)
# köpük
for i in range(150):
    t=-1+2*i/149;sd=1 if i%2 else -1;x=L*t*1.0;y=sd*(hb(t)*.93+.1+random.random()*.12)-.03;ball((x+random.uniform(-.05,.05),y,dz(x,y)+.02),random.uniform(.07,.16)*(1+.5*max(0,t)),FO,None,(1,1,.75))
for i in range(34):
    a=random.uniform(-1,1);x=L*.93+random.uniform(-.25,.4);y=a*.65;ball((x,y,dz(x,y)+random.random()*.32*(1-abs(a))),random.uniform(.07,.19),FO,None)
# zıplayan balık
ks=[o for o in bpy.data.objects if o.type=='MESH' and o.data.materials and o.data.materials[0]==FO]
bpy.ops.object.select_all(action='DESELECT')
for o in ks:o.select_set(True)
bpy.context.view_layer.objects.active=ks[0];bpy.ops.object.join();k=bpy.context.object;q=k.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=.03;q.use_smooth_shade=True;q=k.modifiers.new('s','SMOOTH');q.iterations=7;q.factor=.6
# güneş ve gökyüzü
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);C.objects.link(co);S.camera=co;cam.lens=77;co.location=(5.6,-10.5,2.25);tg=V((.16,-.1,1.48));dr=(tg-co.location);co.rotation_euler=dr.to_track_quat('-Z','Y').to_euler();cam.dof.use_dof=True;cam.dof.focus_distance=dr.length-1;cam.dof.aperture_fstop=2.2
sm=bpy.data.materials.new('gunes');sm.use_nodes=True;n=sm.node_tree;n.nodes.clear();e=n.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=hx('#fffbe0');e.inputs[1].default_value=1.22;ou=n.nodes.new('ShaderNodeOutputMaterial');n.links.new(e.outputs[0],ou.inputs[0])
sd=co.location+dr.normalized()*200+V((0,0,16))+co.matrix_world.to_3x3()@V((0,0,0));bpy.ops.mesh.primitive_circle_add(vertices=128,radius=31,fill_type='NGON',location=sd);g=last(sm,None,False);g.rotation_euler=co.rotation_euler;g.visible_shadow=False;g.visible_diffuse=False;g.visible_glossy=False
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;n=w.node_tree;bg=n.nodes['Background'];tc=n.nodes.new('ShaderNodeTexCoord');s2=n.nodes.new('ShaderNodeSeparateXYZ');r2=n.nodes.new('ShaderNodeValToRGB');E=r2.color_ramp.elements;E[0].position=.0;E[0].color=hx('#ffe27a');E[1].position=.30;E[1].color=hx('#ff5a4d');q=E.new(.1);q.color=hx('#ffa53a');n.links.new(tc.outputs['Generated'],s2.inputs[0]);n.links.new(s2.outputs['Z'],r2.inputs[0]);n.links.new(r2.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1.25
b2=n.nodes.new('ShaderNodeBackground');b2.inputs[0].default_value=hx('#dcefff');b2.inputs[1].default_value=.75;lp=n.nodes.new('ShaderNodeLightPath');mx2=n.nodes.new('ShaderNodeMixShader');n.links.new(lp.outputs['Is Camera Ray'],mx2.inputs[0]);n.links.new(b2.outputs[0],mx2.inputs[1]);n.links.new(bg.outputs[0],mx2.inputs[2]);n.links.new(mx2.outputs[0],n.nodes['World Output'].inputs[0])
ISIK=[]
def alan(p,en,size,c,t=(0,0,1)):
    l=bpy.data.lights.new('a','AREA');l.energy=en;l.size=size;l.color=hx(c)[:3];o=bpy.data.objects.new('a',l);C.objects.link(o);o.location=p;o.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler();SEA.id_data if 0 else None;ISIK.append(o)
alan((3,-7,7),900,3.5,'#fff3e0');alan((8,-3,3),260,4,'#ffe2c0');alan((-5,6,5),1100,3,'#ffb45e');alan((-6,-6,3),200,5,'#9fd8ff')
[setattr(o,'visible_glossy',False) for o in ISIK[:0]];S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=SP;S.cycles.use_denoising=True;S.cycles.max_bounces=6;S.render.resolution_x=S.render.resolution_y=SZ;S.view_settings.view_transform='Standard';S.view_settings.exposure=-.3;S.render.filepath=OUT;S.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
