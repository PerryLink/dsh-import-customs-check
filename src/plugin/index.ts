import path from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import { createTools } from './tools.js'

export const name = 'dsh-import-customs-check'
export const inject = ['tools']

/** Local write root: `$DSH_IMPORT_CUSTOMS_CHECK_HOME`, else `$DSH_HOME/dsh-import-customs-check`. */
export function resolveBaseDir(env: NodeJS.ProcessEnv = process.env): string {
  const override = env.DSH_IMPORT_CUSTOMS_CHECK_HOME?.trim()
  if (override) return override
  const dshHome = env.DSH_HOME?.trim()
  return path.join(dshHome || process.cwd(), 'dsh-import-customs-check')
}

export async function apply(ctx: Context): Promise<void> {
  const registerTools = () => {
    const disposers = createTools({ baseDir: resolveBaseDir() }).map((tool) => ctx.tools.register(tool))
    return () => {
      for (let i = disposers.length - 1; i >= 0; i -= 1) {
        if (typeof disposers[i] === 'function') disposers[i]()
      }
    }
  }
  if (typeof ctx.effect === 'function') ctx.effect(registerTools, 'dsh-import-customs-check: tools')
  else registerTools()
}
