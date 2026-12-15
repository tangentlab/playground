// The atlas and the game use identical world coordinates, with north at negative Z.
export function drawAtlas(canvas,{height,centers,stages,visited,items,targets,player,yaw,waypoint,lost,limit}){
 const c=canvas.getContext('2d')
 c.clearRect(0,0,1152,768)
 c.save()
 c.translate(576,384)
 c.scale(6,6)
 const dot=(x,z,r,color)=>{
  c.fillStyle=color
  c.beginPath()
  c.arc(x,z,r,0,Math.PI*2)
  c.fill()
 }
 const bg=c.createLinearGradient(-96,0,96,0)
 ;['#603955','#242340','#122c45'].forEach((v,i)=>bg.addColorStop(i/2,v))
 c.fillStyle=bg
 c.fillRect(-96,-64,192,64)
 for(let i=0;i<1400;i++)dot(95*Math.sin(i*7.43),-32+32*Math.sin(i*.971),.06+i%5*.027,'#ffedd185')
 for(let i=0;i<8;i++){
  const x=-80+i*23,z=-32+21*Math.sin(i*12.1)
  c.strokeStyle='#f4dbb234'
  c.lineWidth=.2
  c.beginPath()
  c.ellipse(x,z,11+i,4+i,-.48,0,Math.PI*2)
  c.stroke()
  dot(x,z,2+i*.43,'#dbb09420')
 }
 for(let x=-96;x<96;x+=.4)for(let z=0;z<64;z+=.4){
  const h=height(x,z)
  const water=x>=-32&&x<32&&h<.18
  const shade=23+h*9+(Math.abs(h*5-Math.round(h*5))<.065?5:0)
  c.fillStyle='hsl('+(x< -32?'188 59%':water?'198 64%':x<32?'144 25%':'161 36%')+' '+shade+'%)'
  c.fillRect(x,z,.5,.5)
 }
 c.lineWidth=.14
 c.strokeStyle='#ffe5af38'
 for(let i=-96;i<=96;i+=16){
  c.beginPath()
  c.moveTo(i,-64);c.lineTo(i,64)
  c.moveTo(-96,i);c.lineTo(96,i)
  c.stroke()
 }
 c.strokeStyle='#ffe5af96'
 c.setLineDash([.65,1])
 for(const [x,z] of centers)c.strokeRect(x-32,z-32,64,64)
 c.setLineDash([])
 for(const [i,[x,z]] of centers.entries()){
  c.textAlign='center'
  c.font='4.1px Georgia'
  c.fillStyle='#00131dbb'
  c.fillRect(x-26,z-29,52,7)
  c.fillStyle='#ffebc7'
  c.fillText(stages[i][1],x,z-24)
 }
 if(limit)for(const item of items)if(item.visible&&item!==lost)dot(item.position.x,item.position.z,.45,'#ffdb78')
 for(const enemy of targets)if(enemy.hp>0)dot(enemy.position.x,enemy.position.z,.78,'#ff7865')
 centers.forEach(([x,z],i)=>{
  dot(x,z,2.35,'#ffdfa4')
  dot(x,z,1.94,'#0a1b26')
  if(visited.has(i))dot(x,z,1.14,'#ffdfa4')
 })
 if(lost?.visible){
  c.save()
  c.translate(lost.position.x,lost.position.z)
  c.rotate(Math.PI/4)
  c.fillStyle='#50ffeb'
  c.fillRect(-1.6,-1.6,3.2,3.2)
  c.restore()
 }
 const {x,z}=player.position
 if(waypoint){
  c.strokeStyle='#fff'
  c.lineWidth=.35
  c.setLineDash([1.1,1])
  c.beginPath();c.moveTo(x,z);c.lineTo(waypoint.x,waypoint.z);c.stroke()
  dot(waypoint.x,waypoint.z,1.5,'#fff')
 }
 c.translate(x,z)
 c.rotate(yaw)
 c.fillStyle='#76fff9'
 c.strokeStyle='#051427'
 c.setLineDash([])
 c.lineWidth=.5
 c.beginPath()
 c.moveTo(0,-3.5);c.lineTo(2.25,2.5);c.lineTo(0,1.5);c.lineTo(-2.25,2.5)
 c.closePath();c.stroke();c.fill()
 c.restore()
}
