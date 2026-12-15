import assert from 'node:assert/strict'
import {Progression} from './progression.js'
import {Growth} from './growth.js'
import {Scene,Group} from './vendor/three.module.js'

const stats = new Progression()
assert.equal(stats.size,1)
const scene = new Scene()
const player = new Group()
const growth = new Growth(scene,[[0,0]],()=>0,stats.size)
player.add(growth.shell)
const collect = () => growth.gather(player,xp=>stats.earn(xp))
const geode = growth.free.find(o=>o.name==='Geode')
player.position.copy(geode.body.position)
collect()
assert.equal(growth.collected,0)
assert.equal(stats.xp,0)

for(const xp of [10,30,40]){
  const before = stats.size
  stats.earn(xp)
  assert.ok(stats.size>before)
}
const size = stats.size
assert.ok(stats.upgrade('power'))
assert.equal(stats.size,size)
assert.equal(stats.xp,40)
growth.roll(0,0,.1,size)
assert.ok(growth.size>1 && growth.size<size)
growth.roll(0,0,2,size)
collect()
assert.equal(geode.body.parent,growth.shell)
assert.equal(stats.xp,55)
collect()
assert.equal(stats.xp,55)
growth.roll(growth.radius*Math.PI/2,0,0,size)
assert.ok(Math.abs(growth.shell.quaternion.z+Math.SQRT1_2)<1e-6)
const planet = growth.free.find(o=>o.name==='Moon')
player.position.copy(planet.body.position)
collect()
assert.notEqual(planet.body.parent,growth.shell)
stats.earn(500)
growth.roll(0,0,2,stats.size)
collect()
assert.equal(planet.body.parent,growth.shell)
assert.equal(new Progression().size,1)
console.log('Growth, upgrades, rolling and size thresholds passed')
