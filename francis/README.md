# Francis AI Nexus — opt-in native Harness extension

Upstream base: DeepSeek Harness 0.2.3-alpha.4, da0d9842537f4ce472691d53ad9467eaa5a0b0a8. The upstream branch and old master/dev remain untouched. This prototype follows the official local plugin overlay tutorial:
https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.3-alpha.4/docs/user/develop/basic/index.md
and the tool registration tutorial in basic/tool.md.

## Scope and authority

DeepSeek remains the only runtime, session owner, tool registry, and subagent dispatcher. No second Agent Loop or SQLite scheduler. The first Francis tool validates a bounded workflow DAG and returns dependency waves. A script role is only a label; no subprocess, assignment, provider request, file read, permission grant, or network action is performed. The native tool is an opt-in prototype, not auto-mounted in the base profile. No dependencies, lockfile, core, or CI changes. The public fork contains only new generic code, no private FAN data.

## Run from source (after reviewing upstream dependencies)

The upstream root requires Node ^24.22.3 or >=26.13.1 and pnpm 11.28.5. Follow the upstream build instructions in a disposable checkout with no production credentials. Create a local overlay outside tracked source with an absolute path to francis/workflow/plugin.ts, using the official format:

    - insert:
        - id: francis-workflow
          name: '/absolute/path/to/deepseek-harness/francis/workflow/plugin.ts'

On Windows use the real absolute path with forward slashes. Then run:

    pnpm dsh web --patch /absolute/path/to/francis-overlay.yml

Ask the model to use francis_plan_workflow with a research step, a code step depending on research, and a review step depending on code. Expect advisory_only, executionAuthority false, and dependency waves. Verify actual tool registration and unload, not just startup. Package resolution and native mounting still need verification.

## Evidence

Executed in isolated Linux Node v22.16.0: node --test planner.test.mjs — 7 passed, no failures. Tested planner and test Git blob hashes: 8a93f6db9d76dff6b0c9ed9b2f392ecc5b639e9c and a5abbc84feaaa0f72514dae13e9cdd287f0f6b87. This proves pure planner behavior only on Node 22; upstream native tool mounting, typecheck, build, supported Node version, actual model invocation, Windows and Trust-First acceptance NOT RUN. No release readiness claimed.

Next: verify actual overlay and native subagent provider contract, then implement operator-controlled delegation via existing scoped registry; preserve independent review and UNKNOWN reconciliation, and route web AI only through authorized connectors. Do not duplicate the Agent Loop. Rollback: remove the local overlay or revert additive commit.
