// The plugin's worker: the panel cannot read or write files or run commands, so it asks here.
import { askForCard, orca as runOrca, revealPicture, shownBots } from './orca.mjs'
import { checkSettings } from './settings.mjs'
import { StalePreview, botsForTemplate, copyPicture, install, loadTemplates, planInstall, pluginVersion } from './templates.mjs'

const templateOf = (id) => {
  const template = loadTemplates().find((entry) => entry.id === id)
  if (!template) {
    throw new Error(`no such template: ${id}`)
  }
  return template
}

/** A bot whose files cannot be checked shows as out of date; its own page then says why. */
const upToDate = (template, folder) => {
  try {
    return planInstall(template, folder).files.every((file) => file.status === 'same')
  } catch {
    return false
  }
}

/**
 * `call` runs an `orca` command, `reveal` opens the file manager, `status` and `targets` read skillshare, `ignores` asks git;
 * tests pass their own.
 */
export function handlers(call, reveal = revealPicture, status, ignores, targets) {
  /** Only a bot of the same role: one role's template in another's bot breaks both. */
  const checked = async (template, folder) => {
    if (!botsForTemplate(templateOf(template), await shownBots(call)).some((bot) => bot.folder === folder)) {
      throw new Error(`${folder} is not a bot for ${template}`)
    }
  }
  return {
    'templates.list': async () => {
      const bots = await shownBots(call)
      const templates = loadTemplates()
      const roles = Object.fromEntries(
        templates.map((template) => [
          template.id,
          botsForTemplate(template, bots).map((bot) => ({
            ...bot,
            upToDate: upToDate(template.id, bot.folder)
          }))
        ])
      )
      return { version: pluginVersion(), templates, bots, roles }
    },
    'templates.plan': async ({ template, bot }) => {
      await checked(template, bot)
      return planInstall(template, bot)
    },
    /** The single apply: only with the token of the preview shown for this bot, and only while it still matches. */
    'templates.install': async ({ template, bot, token }) => {
      await checked(template, bot)
      try {
        // No token is a stale preview too; install still reads the bot first, so a broken bot fails as before.
        return { stale: false, ...install(template, bot, { previewed: typeof token === 'string' ? token : '' }) }
      } catch (error) {
        if (error instanceof StalePreview) {
          return { stale: true, changed: [], backup: null, soulDiffers: false, skipped: [], error: null, recordError: null }
        }
        throw error
      }
    },
    /**
     * Checks each bot again now, so an old list in the panel does not matter. One failure does not stop the rest.
     * Writes skill files only, never SOUL.md, and skips a skill file the bot changed itself: those bots are
     * listed so Eddie can open each one and apply it after its preview.
     */
    'templates.updateAll': async () => {
      const bots = await shownBots(call)
      const updated = []
      const failed = []
      const soulDiffers = []
      const skipped = []
      const unrecorded = []
      for (const template of loadTemplates()) {
        for (const { folder, name } of botsForTemplate(template, bots)) {
          try {
            const result = install(template.id, folder, { soul: false, ownEdits: false })
            if (result.error) {
              failed.push({ folder, name, reason: result.error, written: result.changed, backup: result.backup })
            } else if (result.changed.length > 0) {
              updated.push({ folder, name, backup: result.backup, files: result.changed })
            }
            if (result.recordError) {
              unrecorded.push({ folder, name, reason: result.recordError, files: result.changed })
            }
            if (result.soulDiffers) {
              soulDiffers.push({ folder, name })
            }
            if (result.skipped.length > 0) {
              skipped.push({ folder, name, files: result.skipped })
            }
          } catch (error) {
            failed.push({ folder, name, reason: error instanceof Error ? error.message : String(error), written: [], backup: null })
          }
        }
      }
      return { updated, failed, soulDiffers, skipped, unrecorded }
    },
    'templates.create': async ({ template, asker }) => {
      const bots = await shownBots(call)
      const wanted = templateOf(template)
      if (botsForTemplate(wanted, bots).length > 0) {
        throw new Error(`there is already a bot for ${template}`)
      }
      const asked = bots.find((entry) => entry.folder === asker)
      if (!asked) {
        throw new Error(`no such bot: ${asker}`)
      }
      await askForCard(wanted, asked, call)
      return { asked: asked.name }
    },
    'settings.check': () => checkSettings(call ?? runOrca, status, ignores, targets),
    'templates.picture': async ({ template }) => {
      const path = copyPicture(templateOf(template).id)
      await reveal(path)
      return { path }
    }
  }
}

/** @type {import('orca/worker').Activate} */
export default function activate(orca) {
  for (const [name, handle] of Object.entries(handlers())) {
    orca.panels.handle(name, handle)
  }
}
