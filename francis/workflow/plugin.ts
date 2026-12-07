import type { Context } from '@deepseek-ai/cordis'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { planWorkflow } from './planner.mjs'

export const name = 'francis-workflow-planner'
export const inject = ['tools']

export function apply(ctx: Context) {
  ctx.tools.register(defineTool({
    name: 'francis_plan_workflow',
    description: 'Validate a proposed multi-agent workflow and return dependency waves. Advisory only; does not assign or execute work.',
    parameters: {
      stepsJson: { type: 'string', required: true, description: 'JSON array of 1 to 32 steps with id, role, and dependsOn. Roles: research, code, review, summarize, script.' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: value }],
    },
    async execute(args) {
      return JSON.stringify(planWorkflow(args.stepsJson))
    },
  }))
}
