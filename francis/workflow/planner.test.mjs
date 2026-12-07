import test from 'node:test'
import assert from 'node:assert/strict'
import { planWorkflow } from './planner.mjs'

const step = (id, role = 'code', dependsOn = []) => ({ id, role, dependsOn })
const plan = steps => planWorkflow(JSON.stringify(steps))
test('parallel research then code and review', () => {
  assert.deepEqual(plan([step('a', 'research'), step('b', 'research'), step('c', 'code', ['a', 'b']), step('d', 'review', ['c'])]),
    { mode: 'advisory_only', executionAuthority: false, waves: [['a', 'b'], ['c'], ['d']] })
})
test('script role is a label, never an executable command', () => {
  assert.equal(plan([step('verify', 'script')]).executionAuthority, false)
  assert.throws(() => plan([{ ...step('verify', 'script'), command: 'anything' }]))
})
test('reject cycles', () => {
  assert.throws(() => plan([step('a', 'code', ['b']), step('b', 'code', ['a'])]))
  assert.throws(() => plan([step('a', 'code', ['a'])]))
})
test('reject missing dependencies', () => assert.throws(() => plan([step('a', 'code', ['missing'])])))
test('reject duplicate ids and edges', () => {
  assert.throws(() => plan([step('a'), step('a')]))
  assert.throws(() => plan([step('a'), step('b', 'review', ['a', 'a'])]))
})
test('reject invalid role and malformed input', () => {
  assert.throws(() => plan([step('a', 'execute')]))
  assert.throws(() => plan([null]))
  assert.throws(() => planWorkflow('{'))
})
test('bound input size and step count', () => {
  assert.throws(() => planWorkflow(' '.repeat(32769)))
  assert.throws(() => plan(Array.from({ length: 33 }, (_, i) => step('a' + i))))
})
