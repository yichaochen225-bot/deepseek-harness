// Deterministic advisory workflow planner. No runtime or execution authority.
const id = value => typeof value === 'string' && /^[a-z][a-z0-9_-]{0,63}$/.test(value)
const roles = new Set(['research', 'code', 'review', 'summarize', 'script'])

export function planWorkflow(input) {
  if (typeof input !== 'string' || Buffer.byteLength(input) > 32768) throw new Error('Expected bounded JSON string')
  const steps = JSON.parse(input)
  if (!Array.isArray(steps) || steps.length < 1 || steps.length > 32) throw new Error('Expected 1..32 steps')
  const graph = new Map()
  for (const step of steps) {
    if (!step || typeof step !== 'object' || Array.isArray(step) ||
        Object.keys(step).sort().join(',') !== 'dependsOn,id,role' ||
        !id(step.id) || graph.has(step.id) || !roles.has(step.role) ||
        !Array.isArray(step.dependsOn) || step.dependsOn.length > 32 ||
        !step.dependsOn.every(id) || new Set(step.dependsOn).size !== step.dependsOn.length) {
      throw new Error('Invalid step or duplicate id')
    }
    graph.set(step.id, step.dependsOn)
  }
  for (const deps of graph.values()) {
    if (deps.some(dep => !graph.has(dep))) throw new Error('Missing dependency')
  }
  const done = new Set(), waves = []
  while (done.size < graph.size) {
    const wave = [...graph.keys()].filter(key => !done.has(key) && graph.get(key).every(dep => done.has(dep)))
    if (!wave.length) throw new Error('Dependency cycle')
    waves.push(wave)
    for (const key of wave) done.add(key)
  }
  return { mode: 'advisory_only', executionAuthority: false, waves }
}
