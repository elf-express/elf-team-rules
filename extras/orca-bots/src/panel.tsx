// The team's bot templates, laid out like Orca's own: sections, search, and a page per template.
import {
  atom,
  Badge,
  Box,
  Button,
  Callout,
  Card,
  CodeView,
  Collapsible,
  EmptyState,
  Heading,
  Image,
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
import type { Bot, Category, InstallResult, Plan as Preview, PlannedFile, RoleBot, SettingProblem, SettingsReport, Template, UpdateResult } from './protocol'
import { categoryName, shown, words } from './text'

const CATEGORIES: Category[] = ['coding', 'releases', 'support', 'planning', 'ops', 'personal']
const CONNECTORS: Record<string, string> = { github: 'GitHub', linear: 'Linear', slack: 'Slack', google: 'Google' }

const templates = atom<Template[] | null>(null)
const version = atom('')
const bots = atom<Bot[]>([])
const roles = atom<Record<string, RoleBot[]>>({})
const query = atom('query', '')
const category = atom<Category | 'all'>('category', 'all')
const openId = atom<string | null>('open', null)
const chosenBot = atom<string>('')
const asker = atom<string>('')
const asked = atom(false)
const picture = atom<string>('')
/** The preview on show, bound to the bot and template it was made for. */
const plan = atom<Preview | null>(null)
const result = atom<InstallResult | null>(null)
const updates = atom<UpdateResult | null>(null)
const settings = atom<SettingsReport | null>(null)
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

async function fetchAll(): Promise<void> {
  const found = await plugin.request('templates.list', {})
  set(version, found.version)
  set(templates, found.templates)
  set(bots, found.bots)
  set(roles, found.roles)
}

const pictureOf = (template: Template): string => `assets/bots/${template.id}.jpg`
const roleBots = (template: Template): RoleBot[] => read(roles)[template.id] ?? []
/** The one bot of this role, else the one picked among several. */
const target = (template: Template): RoleBot | undefined => {
  const found = roleBots(template)
  return found.length === 1 ? found[0] : found.find((bot) => bot.folder === read(chosenBot))
}

const load = (): Promise<void> => run(fetchAll)

const refresh = (): Promise<void> =>
  run(async () => {
    set(plan, null)
    set(asked, false)
    await fetchAll()
  })

function open(template: Template | null): void {
  set(openId, template?.id ?? null)
  set(chosenBot, '')
  set(asked, false)
  set(picture, '')
  set(plan, null)
  set(result, null)
  set(updates, null)
  set(problem, null)
}

const preview = (template: Template, bot: RoleBot): Promise<void> =>
  run(async () => {
    set(result, null)
    const { files, token } = await plugin.request('templates.plan', { template: template.id, bot: bot.folder })
    // Another bot or template may have been chosen while this was on its way: then it is not shown.
    if (read(openId) === template.id && target(template)?.folder === bot.folder) {
      set(plan, { template: template.id, bot: bot.folder, files, token })
    }
  })

/** Writes exactly what `shownPlan` showed for this bot; the worker refuses when anything changed since. */
const install = (template: Template, bot: RoleBot, shownPlan: Preview): Promise<void> =>
  run(async () => {
    set(plan, null)
    if (shownPlan.template !== template.id || shownPlan.bot !== bot.folder) {
      set(problem, words().previewStale)
      return
    }
    const done = await plugin.request('templates.install', { template: template.id, bot: bot.folder, token: shownPlan.token })
    if (done.stale) {
      set(problem, words().previewStale)
    } else {
      set(result, done)
    }
    await fetchAll()
  })

const updateAll = (): Promise<void> =>
  run(async () => {
    set(updates, null)
    set(updates, await plugin.request('templates.updateAll', {}))
    await fetchAll()
  })

/** The bot that shows the card: the picked one, else the first. */
const cardBot = (): string =>
  read(asker) || read(bots)[0]?.folder || ''

const create = (template: Template): Promise<void> =>
  run(async () => {
    await plugin.request('templates.create', { template: template.id, asker: cardBot() })
    set(asked, true)
  })

const checkSettings = (): Promise<void> =>
  run(async () => {
    set(settings, null)
    set(settings, await plugin.request('settings.check', {}))
  })

const showPicture = (template: Template): Promise<void> =>
  run(async () => {
    set(picture, (await plugin.request('templates.picture', { template: template.id })).path)
  })

/** Not called by the English name: handovers look bots up by it, exactly (Eddie, 2026-12-20). */
const misnamed = (template: Template, bot: RoleBot): boolean => bot.name.trim() !== template.name

function Status({ template }: { template: Template }) {
  const t = words()
  const found = roleBots(template)
  if (found.length === 0) {
    return <Badge>{t.missing}</Badge>
  }
  if (found.some((bot) => misnamed(template, bot))) {
    return <Badge tone="warning">{t.renameBadge}</Badge>
  }
  return found.every((bot) => bot.upToDate) ? (
    <Badge tone="success">{t.ready}</Badge>
  ) : (
    <Badge tone="warning">{t.outdated}</Badge>
  )
}

function Problem() {
  const message = read(problem)
  return message ? (
    <Callout tone="danger" title={words().failed}>
      <Text>{message}</Text>
    </Callout>
  ) : null
}

function Updates() {
  const t = words()
  const done = read(updates)
  if (!done) {
    return null
  }
  const { updated, failed, soulDiffers, skipped, unrecorded } = done
  return (
    <Stack gap="xs">
      {updated.length > 0 ? (
        <Callout tone="success" title={t.updatedAll(updated.length)}>
          {updated.map((bot) => (
            <Stack key={bot.folder} gap="xs">
              <Text>{`${bot.name}: ${bot.files.join(', ')}`}</Text>
              {bot.backup ? <Text muted size="xs">{`${t.backup} ${bot.backup}`}</Text> : null}
            </Stack>
          ))}
        </Callout>
      ) : null}
      {skipped.length > 0 ? (
        <Callout tone="warning" title={t.skippedFiles(skipped.reduce((sum, bot) => sum + bot.files.length, 0))}>
          <Text muted size="xs">{t.skippedHelp}</Text>
          {skipped.map((bot) => (
            <Text key={bot.folder}>{`${bot.name}: ${bot.files.join(', ')}`}</Text>
          ))}
        </Callout>
      ) : null}
      {soulDiffers.length > 0 ? (
        <Callout tone="warning" title={t.soulDiffers(soulDiffers.length)}>
          <Text muted size="xs">{t.soulDiffersHelp}</Text>
          {soulDiffers.map((bot) => (
            <Text key={bot.folder}>{bot.name}</Text>
          ))}
        </Callout>
      ) : null}
      {failed.length > 0 ? (
        <Callout tone="danger" title={`${t.notUpdated} (${failed.length})`}>
          {failed.map((bot) => (
            <Stack key={bot.folder} gap="xs">
              <Text>{`${bot.name}: ${bot.reason}`}</Text>
              {bot.written.length > 0 ? <Text>{t.alreadyWritten(bot.written)}</Text> : null}
              {bot.backup ? <Text muted size="xs">{`${t.backup} ${bot.backup}`}</Text> : null}
            </Stack>
          ))}
        </Callout>
      ) : null}
      {unrecorded.length > 0 ? (
        <Callout tone="warning" title={t.unrecorded(unrecorded.length)}>
          <Text muted size="xs">{t.recordNotSaved}</Text>
          {unrecorded.map((bot) => (
            <Text key={bot.folder}>{`${bot.name}: ${bot.reason}`}</Text>
          ))}
        </Callout>
      ) : null}
      {updated.length + failed.length + soulDiffers.length + skipped.length + unrecorded.length === 0 ? (
        <Text tone="success">{t.nothingToUpdate}</Text>
      ) : null}
    </Stack>
  )
}

function settingText(found: SettingProblem): string {
  const t = words()
  const message =
    found.kind === 'orca-not-ignored'
      ? t.orcaNotIgnored
      : found.kind === 'worktree-location'
      ? `${t.worktreeLocation(found.found)}${found.waits === 'ignore' ? t.locationWaits : found.waits === 'unchecked' ? t.locationUnchecked : ''}`
      : found.kind === 'cleanup-on'
        ? t.cleanupOn(found.found)
        : found.kind === 'shared-node-modules'
          ? t.sharedNodeModules(found.found)
          : found.kind === 'target-naming'
            ? t.targetNaming(found.found)
            : t.agentsSource(found.found)
  return found.project ? t.settingOf(found.project, message) : message
}

/** What the last settings check found. A tool that could not be asked is shown, never counted as right. */
function Settings() {
  const t = words()
  const report = read(settings)
  if (!report) {
    return null
  }
  const { checked, problems, unchecked } = report
  return (
    <Stack gap="xs">
      {problems.length > 0 ? (
        <Callout tone="warning" title={`${t.settingsWrong} (${problems.length})`}>
          <Stack gap="xs">
            {problems.map((found) => (
              <Stack key={`${found.kind}:${found.project}:${found.found}`} gap="xs">
                <Text>{settingText(found)}</Text>
                {found.fix ? <CodeView code={found.fix} language={found.shell ?? 'bash'} label={t.settingFix} wrap /> : null}
              </Stack>
            ))}
          </Stack>
        </Callout>
      ) : null}
      {unchecked.length > 0 ? (
        <Callout tone="danger" title={`${t.settingsUnchecked} (${unchecked.length})`}>
          {unchecked.map((line) => (
            <Text key={line}>{line}</Text>
          ))}
        </Callout>
      ) : null}
      {problems.length + unchecked.length === 0 ? <Text tone="success">{t.settingsRight(checked)}</Text> : null}
    </Stack>
  )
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
      <Row justify="between">
        <Heading level={2}>{t.title}</Heading>
        <Text muted size="xs">{`v${read(version)}`}</Text>
      </Row>
      <Row gap="xs" align="center">
        <Box grow minWidth={0}>
          <Input
            label={t.search}
            labelHidden
            type="search"
            placeholder={t.search}
            value={read(query)}
            onChange={(value) => set(query, value)}
          />
        </Box>
        <Button icon="refresh" tooltip={t.updateAllHelp} disabled={read(busy)} onPress={updateAll}>
          {t.updateAll}
        </Button>
        <Button variant="outline" icon="settings" tooltip={t.checkSettingsHelp} disabled={read(busy)} onPress={checkSettings}>
          {t.checkSettings}
        </Button>
      </Row>
      <Updates />
      <Settings />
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
                <ListItem key={template.id} onPress={() => open(template)}>
                  <Row gap="sm" align="center">
                    <Image src={pictureOf(template)} alt="" size="xs" rounded />
                    <Stack gap="xs">
                      <Row gap="xs" align="center">
                        <Text weight="medium">{shown(template).name}</Text>
                        <Status template={template} />
                      </Row>
                      <Text muted size="xs">{shown(template).line}</Text>
                    </Stack>
                  </Row>
                </ListItem>
              ))}
            </List>
          </Stack>
        )
      })}
    </Stack>
  )
}

function Plan({ template, bot, shownPlan }: { template: Template; bot: RoleBot; shownPlan: Preview }) {
  const t = words()
  const files: PlannedFile[] = shownPlan.files
  if (files.every((file) => file.status === 'same')) {
    return <Text tone="success">{t.upToDate}</Text>
  }
  const soul = files.find((file) => file.path === 'SOUL.md')
  return (
    <Stack gap="sm">
      <Text>{t.confirm}</Text>
      <KeyValue
        items={files.map((file) => ({ label: file.path, value: file.edited ? t.replaceEdited : t[file.status] }))}
      />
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
      {files
        .filter((file) => file.path !== 'SOUL.md' && file.status !== 'same')
        .map((file) => (
          <Stack key={file.path} gap="xs">
            {file.status === 'replace' ? (
              <Collapsible title={t.fileNow(file.path)}>
                <CodeView code={file.current ?? ''} language="markdown" label={t.fileNow(file.path)} wrap maxHeight="md" />
              </Collapsible>
            ) : null}
            <Collapsible title={t.fileAfter(file.path)}>
              <CodeView code={file.next} language="markdown" label={t.fileAfter(file.path)} wrap maxHeight="md" />
            </Collapsible>
          </Stack>
        ))}
      <Row gap="xs">
        <Button disabled={read(busy)} onPress={() => install(template, bot, shownPlan)}>
          {t.install}
        </Button>
        <Button variant="ghost" onPress={() => set(plan, null)}>
          {t.cancel}
        </Button>
      </Row>
    </Stack>
  )
}

/** No bot of this role yet: ask for Orca's own card. */
function Create({ template }: { template: Template }) {
  const t = words()
  if (read(bots).length === 0) {
    return <Text muted>{t.noBot}</Text>
  }
  return (
    <Stack gap="sm">
      <Text>{t.noneYet}</Text>
      <Text muted size="xs">{t.createHelp}</Text>
      <Select
        label={t.asker}
        value={cardBot()}
        options={read(bots).map((bot) => ({ value: bot.folder, label: bot.name }))}
        onChange={(value) => set(asker, value)}
      />
      {read(asked) ? (
        <Callout tone="success">
          <Text>{t.asked}</Text>
        </Callout>
      ) : (
        <Button disabled={read(busy)} onPress={() => create(template)}>
          {t.create}
        </Button>
      )}
    </Stack>
  )
}

/** A bot of this role exists: put the template in that one, and no other. */
function Use({ template }: { template: Template }) {
  const t = words()
  const found = roleBots(template)
  const bot = target(template)
  const shownPlan = read(plan)
  const done = read(result)
  return (
    <Stack gap="sm">
      {found.length > 1 ? (
        <Select
          label={t.several}
          value={read(chosenBot)}
          options={found.map((entry) => ({ value: entry.folder, label: `${entry.name} (${entry.folder})` }))}
          onChange={(value) => {
            set(chosenBot, value)
            set(plan, null)
            set(result, null)
          }}
        />
      ) : (
        <Text>{found[0].name}</Text>
      )}
      {found.some((entry) => misnamed(template, entry)) ? (
        <Callout tone="warning">
          <Text>{`${t.renameHelp}「${template.name}」${t.renameTail}`}</Text>
        </Callout>
      ) : null}
      {bot && shownPlan && shownPlan.template === template.id && shownPlan.bot === bot.folder ? (
        <Plan template={template} bot={bot} shownPlan={shownPlan} />
      ) : bot?.upToDate ? (
        <Text tone="success">{t.upToDate}</Text>
      ) : (
        <Button disabled={!bot || read(busy)} onPress={() => bot && preview(template, bot)}>
          {t.preview}
        </Button>
      )}
      {done && !done.error ? <Badge tone="success">{t.installed}</Badge> : null}
      {done?.error ? (
        <Callout tone="danger" title={t.partlyWritten}>
          <Text>{done.error}</Text>
          <Text>{done.changed.length > 0 ? t.alreadyWritten(done.changed) : t.nothingWritten}</Text>
        </Callout>
      ) : null}
      {done?.recordError ? (
        <Callout tone="warning" title={t.unrecorded(1)}>
          <Text>{t.recordNotSaved}</Text>
          <Text muted size="xs">{done.recordError}</Text>
        </Callout>
      ) : null}
      {done?.backup ? <Text muted size="xs">{`${t.backup} ${done.backup}`}</Text> : null}
      <Stack gap="xs">
        <Text muted size="xs">{t.pictureHelp}</Text>
        <Row>
          <Button variant="outline" size="xs" disabled={read(busy)} onPress={() => showPicture(template)}>
            {t.picture}
          </Button>
        </Row>
        {read(picture) ? <Text muted size="xs">{read(picture)}</Text> : null}
      </Stack>
    </Stack>
  )
}

function Detail({ template }: { template: Template }) {
  const t = words()
  const text = shown(template)
  const { shareUrl } = template
  return (
    <Stack gap="md">
      <Row>
        <Button variant="ghost" size="xs" onPress={() => open(null)}>
          {t.back}
        </Button>
      </Row>
      <Row gap="md" align="center">
        <Image src={pictureOf(template)} alt={text.name} size="sm" rounded />
        <Stack gap="xs">
          <Row gap="xs" align="center">
            <Heading level={2}>{text.name}</Heading>
            <Status template={template} />
          </Row>
          <Text muted size="xs">{`${categoryName(template.category)} · ${t.team} · v${read(version)}`}</Text>
        </Stack>
      </Row>
      <Text>{text.line}</Text>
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
          {(template.teamSkills ?? []).map((skill) => (
            <ListItem key={`team:${skill}`} icon="book" title={skill} description={t.teamSkill} />
          ))}
        </List>
      </Stack>
      <Separator />
      <Row justify="between">
        <Heading level={3}>{t.yourBot}</Heading>
        <Button variant="ghost" size="xs" icon="refresh" disabled={read(busy)} onPress={refresh}>
          {t.refresh}
        </Button>
      </Row>
      {roleBots(template).length === 0 ? <Create template={template} /> : <Use template={template} />}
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
