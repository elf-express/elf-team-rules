// The plugin's worker: the panel cannot read or write files, so it asks here.
import { install, listBots, loadTemplates, planInstall } from './templates.mjs'

/** @type {import('orca/worker').Activate} */
export default function activate(orca) {
  orca.panels.handle('templates.list', () => ({ templates: loadTemplates(), bots: listBots() }))
  orca.panels.handle('templates.plan', ({ template, bot }) => planInstall(template, bot))
  orca.panels.handle('templates.install', ({ template, bot }) => install(template, bot))
}
