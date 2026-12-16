// The team's bot templates, laid out like Orca's own: sections, search, and a page per template.
import {
  atom,
  Badge,
  Button,
  Callout,
  Card,
  CodeView,
  Collapsible,
  EmptyState,
  Heading,
  Input,
  KeyValue,
  List,
  ListItem,
  plugin,
  read,
  Row,
  Select,
  Separator,
  set,
  shell,
  Spinner,
  Stack,
  Text
} from 'orca'
import type { IconName } from 'orca'
import type { Bot, Category, PlannedFile, Template } from './protocol'
import { categoryName, shown, words } from './text'

const ICONS: Record<Category, IconName> = {
  coding: 'code',
  releases: 'rocket',
  support: 'flag',
  planning: 'file-text',
  ops: 'wrench',
  personal: 'agent'
}
const CATEGORIES = Object.keys(ICONS) as Category[]
const CONNECTORS: Record<string, string> = { github: 'GitHub', linear: 'Linear', slack: 'Slack', google: 'Google' }

const templates = atom<Template[] | null>(null)
const bots = atom<Bot[]>([])
const query = atom('query', '')
const category = atom<Category | 'all'>('category', 'all')
const openId = atom<string | null>('open', null)
const chosenBot = atom<string>('')
const plan = atom<PlannedFile[] | null>(null)
const result = atom<{ backup: string | null } | null>(null)
const problem = atom<string | null>(null)
const busy = atom(false)

async function run(work: () => Promise<void>): Promise<void> {
  if (read(busy)) {
    return
  }
  set(busy, true)
  set(problem, null)
  try {
    await work()
  } catch (error) {
    set(problem, error instanceof Error ? error.message : String(error))
  } finally {
    set(busy, false)
  }
}

const load = (): Promise<void> =>
  run(async () => {
    const found = await plugin.request('templates.list', {})
    set(templates, found.templates)
    set(bots, found.bots)
  })

/** The bot that looks like this role, when exactly one does; never a guess between two. */
function likelyBot(template: Template): string {
  const names = [template.name, template.translations['zh-Hant'].name]
  const matches = read(bots).filter((bot) => bot.folder === template.id || names.includes(bot.name))
  return matches.length === 1 ? matches[0].folder : ''
}

function open(template: Template | null): void {
  set(openId, template?.id ?? null)
  set(chosenBot, template ? likelyBot(template) : '')
  set(plan, null)
  set(result, null)
  set(problem, null)
}

const preview = (template: Template): Promise<void> =>
  run(async () => {
    set(result, null)
    const { files } = await plugin.request('templates.plan', { template: template.id, bot: read(chosenBot) })
    set(plan, files)
  })

const install = (template: Template): Promise<void> =>
  run(async () => {
    const { backup } = await plugin.request('templates.install', { template: template.id, bot: read(chosenBot) })
    set(plan, null)
    set(result, { backup })
  })

const quote = (value: string): string => `'${value.replaceAll("'", `'\\''`)}'`

/** Orca makes a bot only from its own dialog or from this card, so the panel offers the command. */
function createCommand(template: Template): string {
  return [
    'orca bot create --offer',
    `--name ${quote(shown(template).name)}`,
    `--purpose ${quote(template.line)}`,
    ...(template.basedOn ? [`--template ${template.basedOn}`] : []),
    `--watches ${quote(template.watches)}`,
    `--does ${quote(template.does)}`,
    `--reports ${quote(template.reports)}`
  ].join(' ')
}

function Problem() {
  const message = read(problem)
  return message ? (
    <Callout tone="danger" title={words().failed}>
      <Text>{message}</Text>
    </Callout>
  ) : null
}

function Catalog({ all }: { all: Template[] }) {
  const t = words()
  const wanted = read(query).trim().toLowerCase()
  const only = read(category)
  const used = CATEGORIES.filter((entry) => all.some((template) => template.category === entry))
  const kept = all.filter((template) => {
    const zh = template.translations['zh-Hant']
    const text = [template.name, template.line, zh.name, zh.line, ...template.skills].join(' ').toLowerCase()
    return (only === 'all' || template.category === only) && text.includes(wanted)
  })
  return (
    <Stack gap="md">
      <Heading level={2}>{t.title}</Heading>
      <Input
        label={t.search}
        labelHidden
        type="search"
        placeholder={t.search}
        value={read(query)}
        onChange={(value) => set(query, value)}
      />
      <Row gap="xs" wrap>
        {(['all', ...used] as const).map((entry) => (
          <Button
            key={entry}
            size="xs"
            variant={only === entry ? 'solid' : 'outline'}
            onPress={() => set(category, entry)}
          >
            {entry === 'all' ? t.all : categoryName(entry)}
          </Button>
        ))}
      </Row>
      {kept.length === 0 ? <EmptyState title={t.noMatch} icon="search" /> : null}
      {used.map((entry) => {
        const inside = kept.filter((template) => template.category === entry)
        return inside.length === 0 ? null : (
          <Stack key={entry} gap="xs">
            <Heading level={3}>{categoryName(entry)}</Heading>
            <List label={categoryName(entry)}>
              {inside.map((template) => (
                <ListItem
                  key={template.id}
                  title={shown(template).name}
                  description={shown(template).line}
                  icon={ICONS[entry]}
                  onPress={() => open(template)}
                />
              ))}
            </List>
          </Stack>
        )
      })}
    </Stack>
  )
}

function Plan({ template, files }: { template: Template; files: PlannedFile[] }) {
  const t = words()
  if (files.every((file) => file.status === 'same')) {
    return <Text tone="success">{t.upToDate}</Text>
  }
  const soul = files.find((file) => file.path === 'SOUL.md')
  return (
    <Stack gap="sm">
      <Text>{t.confirm}</Text>
      <KeyValue items={files.map((file) => ({ label: file.path, value: t[file.status] }))} />
      {soul?.status === 'replace' ? (
        <Collapsible title={t.currentSoul}>
          <CodeView code={soul.current ?? ''} language="markdown" label={t.currentSoul} wrap maxHeight="md" />
        </Collapsible>
      ) : null}
      {soul ? (
        <Collapsible title={t.nextSoul}>
          <CodeView code={soul.next} language="markdown" label={t.nextSoul} wrap maxHeight="md" />
        </Collapsible>
      ) : null}
      <Row gap="xs">
        <Button disabled={read(busy)} onPress={() => install(template)}>
          {t.install}
        </Button>
        <Button variant="ghost" onPress={() => set(plan, null)}>
          {t.cancel}
        </Button>
      </Row>
    </Stack>
  )
}

function Detail({ template }: { template: Template }) {
  const t = words()
  const text = shown(template)
  const files = read(plan)
  const done = read(result)
  const { shareUrl } = template
  return (
    <Stack gap="md">
      <Row>
        <Button variant="ghost" size="xs" onPress={() => open(null)}>
          {t.back}
        </Button>
      </Row>
      <Stack gap="xs">
        <Heading level={2}>{text.name}</Heading>
        <Text muted size="xs">{`${categoryName(template.category)} · ${t.team}`}</Text>
        <Text>{text.line}</Text>
      </Stack>
      {shareUrl ? (
        <Button variant="outline" icon="link" onPress={() => shell.openExternal(shareUrl)}>
          {t.openLink}
        </Button>
      ) : null}
      <Card title={`${text.name} · ${t.inItsChat}`}>
        <Stack gap="xs">
          {text.example.map((line) => (
            <Text key={line}>{line}</Text>
          ))}
        </Stack>
      </Card>
      <Stack gap="xs">
        <Heading level={3}>{t.firstChat}</Heading>
        <Text>{text.firstChat}</Text>
      </Stack>
      <KeyValue
        items={[
          { label: t.watches, value: text.watches },
          { label: t.does, value: text.does },
          { label: t.reports, value: text.reports }
        ]}
      />
      <Stack gap="xs">
        <Heading level={3}>{t.comesWith}</Heading>
        <List label={t.comesWith}>
          {text.schedules.map((schedule) => (
            <ListItem
              key={schedule.when}
              icon="calendar"
              title={schedule.when}
              description={`${schedule.what} · ${t.off}`}
            />
          ))}
          {template.connectors.map((name) => (
            <ListItem key={name} icon="plug" title={CONNECTORS[name] ?? name} description={t.connect} />
          ))}
          {template.skills.map((skill) => (
            <ListItem key={skill} icon="book" title={skill} description={t.ability} />
          ))}
        </List>
      </Stack>
      <Separator />
      <Collapsible title={t.create} defaultOpen={read(bots).length === 0}>
        <Stack gap="xs">
          <Text muted size="xs">
            {t.createHelp}
          </Text>
          <CodeView code={createCommand(template)} language="bash" label={t.create} wrap />
        </Stack>
      </Collapsible>
      <Stack gap="sm">
        <Row justify="between">
          <Heading level={3}>{t.use}</Heading>
          <Button variant="ghost" size="xs" icon="refresh" onPress={load}>
            {t.refresh}
          </Button>
        </Row>
        {read(bots).length === 0 ? <Text muted>{t.noBot}</Text> : null}
        <Select
          label={t.bot}
          placeholder={t.bot}
          value={read(chosenBot)}
          options={read(bots).map((bot) => ({ value: bot.folder, label: `${bot.name} (${bot.folder})` }))}
          onChange={(value) => {
            set(chosenBot, value)
            set(plan, null)
            set(result, null)
          }}
        />
        {files ? (
          <Plan template={template} files={files} />
        ) : (
          <Button disabled={!read(chosenBot) || read(busy)} onPress={() => preview(template)}>
            {t.preview}
          </Button>
        )}
        {done ? <Badge tone="success">{t.installed}</Badge> : null}
        {done?.backup ? <Text muted size="xs">{`${t.backup} ${done.backup}`}</Text> : null}
      </Stack>
    </Stack>
  )
}

export function setup(): void {
  void load()
}

export default function Panel() {
  const all = read(templates)
  const current = all?.find((template) => template.id === read(openId))
  return (
    <Stack gap="md">
      {all === null && !read(problem) ? <Spinner label={words().loading} /> : null}
      {all === null ? null : current ? <Detail template={current} /> : <Catalog all={all} />}
      <Problem />
    </Stack>
  )
}
