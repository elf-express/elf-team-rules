// The panel and worker contract; worker/main.mjs answers these requests.
export type Category = 'coding' | 'releases' | 'support' | 'planning' | 'ops' | 'personal'

export type TemplateText = {
  name: string
  line: string
  firstChat: string
  watches: string
  does: string
  reports: string
  example: [string, string]
}

export type Template = TemplateText & {
  id: string
  /** The id of the Orca template to create the bot from; null when Orca has none for this role. */
  basedOn: string | null
  category: Category
  connectors: string[]
  schedules: { id: string; when: string; what: string; rrule: string }[]
  skills: string[]
  /** The link Orca made when the owner shared the bot; null until then. */
  shareUrl: string | null
  translations: {
    'zh-Hant': TemplateText & { schedules?: Record<string, { when: string; what: string }> }
  }
}

export type Bot = { folder: string; name: string }
export type PlannedFile = {
  path: string
  status: 'add' | 'same' | 'replace'
  current: string | null
  next: string
}

type Choice = { template: string; bot: string }

declare module 'orca' {
  interface PluginRequests {
    'templates.list': { input: Record<string, never>; output: { templates: Template[]; bots: Bot[] } }
    'templates.plan': { input: Choice; output: { files: PlannedFile[] } }
    'templates.install': { input: Choice; output: { changed: string[]; backup: string | null } }
  }
}
