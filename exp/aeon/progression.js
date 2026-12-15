export class Progression {
  xp = 0
  earned = 0

  // Size follows XP earned this run, independent of the spendable balance.
  get size() {
    return 1 + 9 * this.earned / (700 + this.earned)
  }

  earn(amount) {
    this.xp += amount
    this.earned += amount
  }

  level = 1
  vitality = 100
  stamina = 100
  power = 10

  get cost() {
    return 40 + (this.level - 1) * 20
  }

  upgrade(stat) {
    const bonus = { vitality: 12, stamina: 8, power: 2 }
    if (!Object.hasOwn(bonus, stat) || this.xp < this.cost) return false
    this.xp -= this.cost
    this[stat] += bonus[stat]
    this.level++
    return true
  }
}
