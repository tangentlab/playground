import * as T from './vendor/three.module.js'
const $=s=>document.querySelector(s), V=T.Vector3, {sin,cos,random:r,PI}=Math, tau=PI*2
const renderer=new T.WebGLRenderer({antialias:true}), camera=new T.PerspectiveCamera(58,1,.05,500)
document.body.prepend(renderer.domElement)
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight
 camera.updateProjectionMatrix()
}
onresize=resize
resize()
const stages=[
 ['Amoeba','The Sunken Vale',8,0x036171,0x72faff],
 ['Tidewalker','Mirror Lake',10,0x91babb,0xffcb86],
 ['Forest Titan','Elderwood',12,0x52786a,0xafffaa],
 ['World Serpent','The Outer Drift',14,0x131631,0x88bbff],
 ['Living Galaxy','Sea of Eternity',16,0x200e33,0xeaaaff],
 ['God of Dawn','First Light',0,0x452640,0xffde92]]
let active=false,scene,player,orb,light,wave,dust,level=Math.max(0,Math.min(5,(Number(new URLSearchParams(location.search).get("epoch"))|0)-1)),time=0,yaw=0,hp=100,energy=100,score=0,
 attack=0,dodge=0,hurt=0,message=0,lost,targets,items,space,limit,color
const clockTime={value:0},keys={},direction=new V(),dash=new V()
function mesh(parent,g,m,x=0,y=0,z=0){
 const o=new T.Mesh(g,m)
 parent.add(o)
 o.position.set(x,y,z)
 return o
}
const sphere=new T.SphereGeometry(1,32,24)
const basic=color=>new T.MeshBasicMaterial({color})
const lit=color=>new T.MeshStandardMaterial({color,roughness:.65})
function ball(parent,m,size,...pos){
 const o=mesh(parent,sphere,m,...pos)
 o.scale.setScalar(size)
 return o
}
function texture(size,paint){
 const c=document.createElement('canvas')
 c.width=c.height=size
 paint(c.getContext('2d'),size)
 return new T.CanvasTexture(c)
}
const halo=texture(128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 ;[1,.55,.21,.08,0].forEach((a,i)=>g.addColorStop([0,.09,.24,.52,1][i],'rgba(255,255,255,'+a+')'))
 c.fillStyle=g
 c.fillRect(0,0,128,128)
})
function glow(parent,color,size,x=0,y=0,z=0){
 const s=new T.Sprite(new T.SpriteMaterial({map:halo,color,fog:false,blending:T.AdditiveBlending,depthWrite:false}))
 s.scale.setScalar(size)
 parent.add(s)
 s.position.set(x,y,z)
 return s
}
function height(x,z){
 if(space)return -1
 return .43*sin(x*.53+z*.25)+.32*cos(z*.71)+.18*sin(x*1.2-z*.6)+.09*cos(x*2+z)
}
function sky(){
 const sun=[0xcffffa,0xffefd1,0xffda93,0x97c5ff,0xf6baff,0xffce7d][level]
 const mat=new T.ShaderMaterial({
 side:T.BackSide,uniforms:{fogTint:{value:scene.background},sun:{value:new T.Color(sun)},strength:{value:space?.18:1}},
 vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 v;uniform vec3 fogTint,sun;uniform float strength;
 void main(){
 vec3 d=normalize(v);
 float a=length(d-normalize(vec3(.28,.26,-1.)));
 float u=(d.x-.28)/(.18+abs(.26-d.y));
 float rays=.5+.22*sin(27.*u)+.16*sin(45.*u)+.12*sin(93.*u);
 vec3 c=fogTint*(.4+max(0.,d.y))+sun*(exp(-a*4.)*(.32+rays*.29)*strength+exp(-a*13.)+1.-smoothstep(.05,.055,a));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`})
 mesh(scene,new T.SphereGeometry(210,48,32),mat)
 const key=new T.DirectionalLight(sun,3)
 key.position.set(6,9,-8)
 scene.add(key,new T.HemisphereLight(level?0xfff1de:0x90ffff,0x253247,1.45))
}
function scatter(g,m,n,transform){
 // Fade obstructing scenery between the camera and the creature.
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   float clearance=length(vViewPosition.xy-vec2(0.,1.));
   if(vViewPosition.z<5.7 && clearance<1.6 && vViewPosition.y<2.1) discard;
  `)
 }
 const batch=new T.InstancedMesh(g,m,n),o=new T.Object3D()
 for(let i=0;i<n;i++){
  const a=r()*tau,d=4+r()*61,x=d*sin(a),z=d*cos(a)
  o.position.set(x,height(x,z),z)
  o.rotation.set(0,a,0)
  transform(o,i,x,z)
  o.updateMatrix()
  batch.setMatrixAt(i,o.matrix)
 }
 scene.add(batch)
}
function landscape(){
 const ground=new T.PlaneGeometry(150,150,360,360).rotateX(-PI/2)
 const p=ground.attributes.position,colors=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),h=height(x,z)
  p.setY(i,h+r()*.06)
  const c=new T.Color(level?0x566039:0x326663).multiplyScalar(.6+r()*.45+.3*sin(x*2+sin(z*3)))
  colors.push(c.r,c.g,c.b)
 }
 ground.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 ground.computeVertexNormals()
 const floor=new T.MeshStandardMaterial({vertexColors:true})
 if(!level)floor.onBeforeCompile=shader=>{
  shader.uniforms.clockTime=clockTime
  shader.vertexShader='varying vec3 bed;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n bed=position;')
  shader.fragmentShader='varying vec3 bed; uniform float clockTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 q=bed.xz*3.;
   for(int i=0;i<3;i++)q+=.65*sin(q.yx*1.31+clockTime*.45+float(i));
   float l=abs(sin(q.x)+cos(q.y));
   diffuseColor.rgb*=.55+.55*sin(bed.x+bed.z*.4)+1.7*exp(-l*5.);
  `)
 }
 mesh(scene,ground,floor)
 scatter(new T.DodecahedronGeometry(1,1),lit(level?0x424944:0x20464b),1700,(o,i,x,z)=>{
  const s=i<130&&Math.abs(x)>5?1+r()*3:r()**3*.65
  o.scale.set(s,s*(.45+r()),s*.9)
  o.rotation.z=r()
 })
 const blade=new T.PlaneGeometry(1,1,1,9).translate(0,.5,0),b=blade.attributes.position
 for(let i=0;i<b.count;i++){
  const y=b.getY(i)
  b.setX(i,b.getX(i)*sin(PI*y)+sin(y*6)*.34+y*y)
 }
 for(const tint of level?[0x789036,0x335127]:[0x238577,0x185452]){
  const m=lit(tint)
  m.side=T.DoubleSide
  scatter(blade,m,14000,(o,i,x,z)=>{
   const h=(.12+r()**2*(level?.8:3))*Math.max(.18,sin(x*.8)+cos(z*.7))
   o.scale.set(.06+h*.12,Math.abs(x)<4&&Math.abs(z)<14?h*.19:h,1)
   o.rotation.y=r()*tau
  })
 }
 if(level){
  mesh(scene,new T.PlaneGeometry(150,150).rotateX(-PI/2),new T.MeshPhongMaterial({color:0x358c99,transparent:true,opacity:.78,shininess:90}),0,level===1?.18:-.65)
  const trunks=[],leaves=[]
  for(let i=0;i<540;i++){
   const x=r()*120-60,z=r()*120-60,h=level===2?3+r()*6:6+r()*16
   if(Math.hypot(x,z)<6||level===1&&height(x,z)<.35)continue
   trunks.push([x,h/2-1,z,h])
   for(let j=0;j<4;j++)leaves.push([x+r()*4-2,h-2+r()*3,z+r()*4-2,(level===2?1:2)+r()*2])
  }
  for(const [arr,g,m] of [[trunks,new T.CylinderGeometry(.13,.49,1,9),lit(0x46322a)],[leaves,new T.IcosahedronGeometry(1,1),lit(0x42632b)]]){
   scatter(g,m,arr.length,(o,i)=>{
    const [x,y,z,h]=arr[i]
    o.position.set(x,y,z)
    o.scale.set(...(arr===trunks?[1,h,1]:[h,h*.66,h]))
   })
  }
 }
}
function ring(parent,radius,tint,width=.015){
 return mesh(parent,new T.TorusGeometry(radius,width,8,100),basic(tint))
}
function galaxy(parent,size){
 const coords=[],colors=[]
 for(let i=0;i<5000;i++){
  const d=r(),a=i%3*tau/3+d*6+r()*.6
  coords.push(size*d*sin(a),size*(r()-.5)*.1,size*d*cos(a))
  colors.push(1-d*.6,.7-d*.4,.5+d*.5)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 parent.add(new T.Points(g,new T.PointsMaterial({vertexColors:true,size:size*.018,blending:T.AdditiveBlending,transparent:true,depthWrite:false})))
}
function cosmos(){
 const bands=texture(512,(ctx,n)=>{
  for(let y=0;y<n;y++){
   const v=155+40*sin(y*.11)+26*sin(y*.36)+32*r()
   ctx.fillStyle='rgb('+v+','+v+','+v+')'
   ctx.fillRect(0,y,n,1)
  }
 })
 scene.userData.bands=bands
 for(let i=0;i<35;i++){
  const a=r()*tau,s=level>3?.29+r()*.65:2+r()*8
  const planet=ball(scene,lit(new T.Color().setHSL(r(),.44,.55)),s,55*sin(a),r()*64-32,55*cos(a))
  planet.material.map=bands
  planet.rotation.z=a
  if(level>3){
   planet.material=basic(0xffdfae)
   galaxy(planet,level===5?4:8)
   glow(planet,0xffbd73,7)
  }
  else if(i%2)ring(planet,1.58,0xffdaaa,.046).rotation.x=1.24
 }
}
function creature(){
 player=new T.Group()
 scene.add(player)
 orb=new T.Group()
 player.add(orb)
 const skin=new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{t:{value:0},tint:{value:new T.Color(color)}},
 vertexShader:`uniform float t;varying float rim;varying float f;
 void main(){vec3 p=position;
 f=sin(p.x*6.+t)*cos(p.y*5.-t)*sin(p.z*6.+t);
 vec4 v=modelViewMatrix*vec4(p*(1.+.16*f),1.);
 rim=1.-max(0.,dot(normalMatrix*normal,normalize(-v.xyz)));
 gl_Position=projectionMatrix*v;}`,
 fragmentShader:`uniform vec3 tint;varying float rim;varying float f;
 void main(){gl_FragColor=vec4(tint*(.55+.45*f+pow(rim,2.)*2.),.29+rim*.74);
 #include <colorspace_fragment>
 }`})
 ball(orb,basic(0xfff9cb),.21)
 glow(orb,color,2.9)
 for(let i=0;i<52;i++)ball(orb,basic(color),.012+r()*.04,...new V().randomDirection().multiplyScalar(.55*r()))
 orb.skin=ball(orb,skin,.69)
 if(level===4){
  galaxy(orb,2.2)
  orb.skin.scale.setScalar(.38)
 }
 if(level===5)for(let i=0;i<5;i++)ring(orb,1+i*.22,color).rotation.y=i*.64
 if(level===2){
  for(const side of [-1,1]){
   for(let i=0;i<6;i++){
    const branch=mesh(orb,new T.ConeGeometry(.09,1.3-i*.12,9),lit(0xb89961),side*(.44+i*.15),.7+i*.11,0)
    branch.rotation.z=side*(i===5?-.95:.23)
   }
  }
 }
 if(level===1||level===2){
  for(const sign of [-1,1])for(let i=0;i<6;i++){
   const wing=ball(orb,skin,.5,sign*(.85+i*.09),.14,i*.18)
   wing.scale.set(1.18-i*.09,.08,.22)
   wing.rotation.z=sign*(.48-i*.08)
  }
 }
 for(let i=0;i<15;i++){
  const a=i*tau/15,pts=[]
  for(let j=0;j<15;j++){
   const u=j/14,d=.46+u*.15
   pts.push(new V(d*sin(a)+.14*sin(u*6+a),d*cos(a)-u*.45,u*(1+r()*.04)*(level===3?5:1.6)))
  }
  mesh(orb,new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.011,5),basic(color))
 }
 light=new T.PointLight(color,7,5)
 player.add(light)
 wave=ring(player,1,color,.025)
 wave.rotation.x=PI/2
}
function position(o,x,z){
 o.position.set(x,height(x,z)+1.45,z)
}
function pickup(x,z,value=1){
 const o=new T.Group()
 scene.add(o)
 position(o,x,z)
 const tint=value>1?0x82fffd:0xff9915
 mesh(o,new T.OctahedronGeometry(.14),new T.MeshBasicMaterial({color:0xffdf82,fog:false})).scale.y=1.7
 glow(o,tint,2.6)
 if(value>1)ring(o,.42,tint)
 o.value=value
 items.push(o)
 return o
}
function hunter(x,z){
 const o=new T.Group()
 scene.add(o)
 position(o,x,z)
 ball(o,lit(0x6a1422),.82)
 const spike=new T.ConeGeometry(.15,.86,7),m=lit(0xc22c24)
 for(let j=0;j<44;j++){
  const v=new V().randomDirection()
  mesh(o,spike,m,...v.clone().multiplyScalar(.99)).quaternion.setFromUnitVectors(new V(0,1,0),v)
 }
 o.flare=glow(o,0xff3018,3.7,0,0,1.08)
 ball(o,basic(0xffb174),.24,0,0,.8)
 o.hp=3
 o.cool=0
 targets.push(o)
}
function say(s){$('#toast').textContent=s;message=2.6}
function load(){
 scene?.userData.bands?.dispose()
 if(scene)scene.traverse(o=>{
  if(o.geometry&&o.geometry!==sphere)o.geometry.dispose()
  o.material?.dispose()
  if(o.isInstancedMesh)o.dispose()
 })
 const [name,place,needed,fog,tint]=stages[level]
 space=level>=3
 limit=needed
 color=tint
 scene=new T.Scene()
 scene.background=new T.Color(fog)
 scene.fog=new T.FogExp2(fog,space?.009:level?.047:.067)
 sky()
 if(space)cosmos()
 else landscape()
 const points=[]
 for(let i=0;i<11000;i++)points.push(r()*120-60,r()*(space?120:18)-(space?60:1),r()*120-60)
 dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)),new T.PointsMaterial({color:0xfff5ce,size:space?.13:.083,map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 scene.add(dust)
 creature()
 position(player,0,0)
 items=[]
 targets=[]
 lost=null
 active=false
 score=yaw=attack=dodge=hurt=0
 energy=hp=100
 if(limit){
  pickup(-2,-4)
  pickup(1.5,-7)
  pickup(0,-5)
  hunter(4,-10)
  hunter(-7,-15)
  for(let i=0;i<84;i++){
   const a=r()*tau,d=10+r()*32
   if(i%4===0&&d>13)hunter(d*cos(a),d*sin(a))
   else pickup(d*cos(a),d*sin(a))
  }
 }
 $('#form').textContent=name
 $('#place').textContent=place
 $('#age').textContent='Epoch　'+['I','II','III','IV','V','VI'][level]+'　 ───　 ◇'
 $('#goal').textContent=limit?'Gather '+limit+' essence to evolve':'Pulse to create stars　·　R to restart'
 $('aside').style.color=limit?'ivory':'gold'
}
const menu=$('dialog')
function pause(){
 if(menu.open)menu.close()
 else{menu.showModal();for(const k in keys)keys[k]=false}
}
$('#pause').onclick=$('#resume').onclick=pause
onkeydown=e=>{
 if(e.code==='Escape'){e.preventDefault();if(!e.repeat)pause();return}
 if(menu.open)return
 if(e.code==="Space")e.preventDefault()
 keys[e.code]=true
 if(e.code==='Space'&&!dodge&&energy>=25){
  dodge=.34
  dash.copy(direction)
  if(!dash.lengthSq())dash.set(sin(yaw),0,-cos(yaw))
  energy-=25
 }
 if(e.code==='KeyR'&&!limit){level=0;load()}
 if(e.code==='KeyF')pulse()
}
onkeyup=e=>keys[e.code]=false
let start
renderer.domElement.onpointerdown=e=>{start=e.clientX;renderer.domElement.setPointerCapture(e.pointerId)}
onpointermove=e=>{if(start!=null&&!menu.open)yaw+=e.movementX*.005}
onpointerup=e=>{
 if(start!=null&&Math.abs(e.clientX-start)<5)pulse()
 start=null
}
function distance(o){
 return Math.hypot(o.position.x-player.position.x,o.position.z-player.position.z)
}
function pulse(){
 active=true
 if(menu.open||attack||energy<21)return
 energy-=21
 attack=.45
 if(!limit){
  const star=ball(scene,basic(0xfff5ca),.22)
  star.position.copy(player.position).add(new V(sin(yaw)*6,r()*4-2,-cos(yaw)*6))
  glow(star,0xffbb66,5)
  items.push(star)
  if(items.length>60){
   const oldest=items.shift()
   scene.remove(oldest)
   oldest.traverse(o=>o.material.dispose())
  }
 }
 for(const o of targets){
  if(!o.visible||distance(o)>4.6)continue
  o.scale.setScalar(.68)
  if(--o.hp===0){
   o.visible=false
   score+=3
   hp=Math.min(100,hp+18)
  }
 }
}
function update(dt){
 time+=dt
 clockTime.value=time
 if((message-=dt)<0)$('#toast').textContent=''
 const down=k=>keys[k]?1:0
 yaw+=(down('ArrowRight')-down('ArrowLeft'))*dt*2
 direction.set(down('KeyD')-down('KeyA'),0,down('KeyS')-down('KeyW')).normalize().applyAxisAngle(new V(0,1,0),-yaw)
 if(direction.lengthSq()||dodge)active=true
 const p=player.position
 p.addScaledVector(dodge?dash:direction,dt*(dodge?16:5.5))
 p.y=0
 p.clampLength(0,46)
 p.y=height(p.x,p.z)+1.45+.09*sin(time*2)
 orb.rotation.set(0,-yaw,.15*sin(time*2))
 orb.skin.material.uniforms.t.value=time*1.4
 orb.scale.setScalar((1+score*.034)*(dodge?.77:1))
 wave.visible=attack>0
 wave.scale.setScalar(4.7-attack*9)
 light.color.set(hurt?0xff251a:color)
 light.intensity=7+attack*35
 attack=Math.max(0,attack-dt)
 dodge=Math.max(0,dodge-dt)
 hurt=Math.max(0,hurt-dt)
 if(!attack&&!dodge)energy=Math.min(100,energy+dt*23)
 if(limit)for(const o of items){
  if(!o.visible)continue
  o.rotation.y+=dt
  o.position.y=height(o.position.x,o.position.z)+1.45+.23*sin(time*2+o.id)
  if(distance(o)<1.35){
   score+=o.value
   o.visible=false
   if(o===lost){lost=null;say('Essence restored')}
  }
 }
 for(const o of targets){
  if(!o.visible)continue
  if(!active){o.lookAt(p);continue}
  const d=distance(o)
  o.cool-=dt
  o.scale.lerp(new V(1,1,1),dt*6)
  o.lookAt(p)
  if(o.wind>0){
   o.wind-=dt
   o.flare.scale.setScalar(6+2*sin(time*26))
   if(o.wind<=0){
    o.flare.scale.setScalar(3.7)
    o.cool=1.3
    if(d<3.2&&!dodge&&!hurt){hp-=26;hurt=.62;say('−26　Vitality')}
   }
  }else if(d<2.6&&o.cool<=0)o.wind=.83
  else if(d<12&&d>1.65){
   o.position.lerp(p,dt*(2.1+level*.3)/d)
   o.position.y=height(o.position.x,o.position.z)+1.45
  }
 }
 if(hp<=0){
  if(lost)lost.visible=false
  lost=score?pickup(p.x,p.z,score):null
  score=0
  hp=energy=100
  position(player,0,0)
  active=false
  hurt=2
  for(let i=0;i<limit;i++){const a=r()*tau;pickup(18*cos(a),18*sin(a))}
  say(lost?'Reborn · Recover your essence':'Reborn')
 }
 if(limit&&score>=limit){
  level++
  load()
  say('Ascended　◇　'+stages[level][0])
  return
 }
 dust.rotation.y=time*.008
 camera.position.copy(p).add(new V(-sin(yaw)*6,2.12,cos(yaw)*6))
 camera.lookAt(p.x,p.y+1.02,p.z)
 $('#hp').style.width=hp+'%'
 $('#energy').style.width=energy+'%'
 $('#count').textContent=limit?score+' / '+limit:'∞'
 const n=Math.round(yaw*4/PI)
 $('#compass').innerHTML=[-1,0,1].map(i=>'<span>'+['N','NE','E','SE','S','SW','W','NW'][((n+i)%8+8)%8]+'</span>').join('·')
}
load()
let last=performance.now()
renderer.setAnimationLoop(now=>{
 if(!menu.open){
  update(Math.min(.05,(now-last)/1000))
  renderer.render(scene,camera)
 }
 last=now
})
