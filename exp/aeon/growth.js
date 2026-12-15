import * as T from './vendor/three.module.js'

// Radius is measured in world units. Objects slightly smaller than the
// membrane can stick to it. Larger ones remain in place until a return trip.
const types = [
  ['Pearl', .23, 5, 0xffe6ae],
  ['Crystal', .52, 10, 0xa5edff],
  ['Geode', .86, 15, 0xaf85ef],
  ['Crown coral', 1.28, 20, 0xff886d],
  ['Moon', 1.85, 25, 0xc1bb98],
  ['Ring world', 2.65, 30, 0xffb468]
]

export class Growth {
  shell = new T.Group()
  free = []
  collected = 0
  axis = new T.Vector3()
  constructor(scene, centers, height, initialScale){
    this.size = initialScale
    const crystal = new T.OctahedronGeometry()
    const stone = new T.IcosahedronGeometry(1, 1)
    const globe = new T.SphereGeometry(1, 20, 14)
    const band = new T.TorusGeometry(1.36, .045, 6, 40)
    const gold = new T.MeshBasicMaterial({color:0xffdc9e})
    const materials = types.map(([, , ,color])=>new T.MeshStandardMaterial({
      color, emissive:color, emissiveIntensity:.28, roughness:.36, flatShading:true
    }))
    const place = (x,z,index)=>{
      const [name,radius,xp] = types[index]
      const shape = [globe,crystal,stone,crystal,stone,globe][index]
      const body = new T.Mesh(shape,materials[index])
      body.scale.setScalar(radius)
      body.position.set(x,height(x,z)+Math.max(.95,radius),z)
      if(index===3){
        for(const side of [-1,1]){
          const branch = new T.Mesh(crystal,materials[index])
          branch.position.set(.55*side,.4,0)
          branch.scale.set(.28,.86,.28)
          branch.rotation.z=-side*.45
          body.add(branch)
        }
      }
      if(index===5 || index===2){
        const ring = new T.Mesh(band,gold)
        ring.rotation.x=1.15
        body.add(ring)
      }
      scene.add(body)
      this.free.push({body,radius,xp,name})
    }
    for(const [x,z] of centers){
      // A trail leading away from each gate teaches the size thresholds.
      place(x+.36,z-3,0)
      place(x-.45,z-7,1)
      place(x+.42,z-12,2)
      for(let i=0;i<38;i++){
        const a=i*2.4, d=8+21*Math.sqrt(i/38)
        const dx=Math.sin(a)*d,dz=Math.cos(a)*d
        if(Math.abs(dx)<4 && dz<0)continue
        const tier=z<0 ? 2+i%4 : i%5
        place(x+dx,z+dz,tier)
      }
    }
  }

  get radius(){return .69*this.size}

  roll(dx,dz,dt,target){
    this.size=T.MathUtils.damp(this.size,target,5,dt)
    const distance=Math.hypot(dx,dz)
    if(distance){
      this.axis.set(dz,0,-dx).normalize()
      this.shell.rotateOnWorldAxis(this.axis,distance/this.radius)
    }
    // Keep each fragment's original size as the growing shell overtakes it.
    for(const child of this.shell.children){
      child.position.setLength(this.radius*.91)
    }
  }

  attach(body,player){
    const offset=body.position.clone().sub(player.position)
    if(offset.lengthSq()<.01)offset.set(0,1,0)
    offset.applyQuaternion(this.shell.quaternion.clone().invert())
    body.position.copy(offset.setLength(this.radius*.91))
    this.shell.add(body)
    this.collected++
  }

  gather(player,reward){
    for(let i=this.free.length-1;i>=0;i--){
      const {body,radius,xp,name}=this.free[i]
      const d=Math.hypot(body.position.x-player.position.x,body.position.z-player.position.z)
      body.visible=d<48
      if(radius>this.radius*.85 || d>this.radius+radius+.25)continue
      this.free.splice(i,1)
      this.attach(body,player)
      reward(xp,name)
    }
  }
}
