// Inspect just the two decisive turns. No DOM or external packages.
// Coordinates and the numeric checks below are independent of the UI preview.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { advance, fig, replay, signal, wet } from '../final/rules.mjs'

const routes = JSON.parse(readFileSync(new URL('routes.json', import.meta.url), 'utf8'))
const eq = assert.deepStrictEqual
const actions = name => routes[name].actions
function pivot(tag, size) {
  const left = actions(tag + '-a'), right = actions(tag + '-b')
  eq(left.slice(0, size), right.slice(0, size))
  assert.notDeepEqual(left[size], right[size])
  // Any actions after the decision but before either ending must be identical.
  const common = Math.min(left.length, right.length)
  eq(left.slice(size + 1, common), right.slice(size + 1, common))
  const {state} = replay(left.slice(0, size))
  eq(state.site, 'house')
  eq(state.enemies.filter(u => u.hp).map(u => u.id), ['ray'])
  eq(fig(state, 'ray').armor, 0)
  eq(wet(state, 1), true)
  return state
}
function row(s) {
  const ray = fig(s, 'ray')
  return [s.round, s.sparks, ray.hp, s.party.map(x => x.hp).join('/'), s.phase]
}
function route(tag, checkpoint, origin, want, flag) {
  const unchanged = JSON.stringify(origin)
  const steps = actions(tag).slice(checkpoint)
  eq(steps.length, want.length)
  let current = origin
  for (const [i, a] of steps.entries()) {
    current = advance(current, a).state
    const n = checkpoint + i + 1
    eq(row(current), want[i], tag + ' at decision ' + n)
    const ray = fig(current,'ray')
    if (!i && flag) {
      eq(ray.shift, true)
      eq(wet(current, 1), false)
      eq(ray.stopped, flag === 'stopped')
      const next = signal(current, ray)
      if (flag === 'stopped') eq(next, null)
      else {
        eq(next.label, '逆潮')
        eq(next.rows, [0,1,2])
        eq(next.points, [10,10,10])
      }
    }
    if (i === 0 || i === steps.length - 1 || n === 50) {
      console.log(tag, n, a.join('/'), 'R sparks foe crew outcome', ...row(current))
    }
  }
  eq(JSON.stringify(origin), unchanged)
  eq(current, replay(actions(tag)).state)
}
const s = pivot('hinge', 46)
eq(row(s), [5,3,46,'5/6/2','fight'])
eq(fig(s,'ray').shift, false)
console.log('COMMON 46', ...row(s))
route('hinge-a', 46, s, [
  [5,0,34,'5/6/2','fight'], [5,1,26,'5/6/2','fight'], [5,2,21,'5/6/2','fight'],
  [6,2,21,'5/6/2','fight'], [6,3,12,'5/6/2','fight'], [6,0,0,'5/6/2','won']
], 'stopped')
route('hinge-b', 46, s, [
  [5,1,25,'5/6/2','fight'], [5,2,17,'5/6/2','fight'],
  [5,3,12,'5/6/2','fight'], [5,3,12,'0/0/0','lost']
], 'surge')
const r = pivot('storm', 57)
eq(row(r), [8,3,10,'0/4/0','fight'])
console.log('COMMON 57', ...row(r))
route('storm-a', 57, r, [[8,1,0,'0/4/0','won']])
route('storm-b', 57, r, [[8,4,1,'0/4/0','fight'], [8,4,1,'0/0/0','lost']])
console.log('FORK PASS 2 shared starts / 4 endings / 13 decisions')
