export const name = 'dsh-zh-interaction'
export const inject = ['systemPrompt'] // commands 用 ctx.inject 等就绪后注册，settings 用 ctx.get 可选获取
// 双版本兼容（0.3.0-rc.3 / 0.4.0-rc.1）：0.4 的破坏性变更中与本插件相关的是
// Cordis 关联服务键 '.'→':'（旧写法经兼容桥仍可加载）与 ctx.on 只收 EventOptions
// （本插件未传第三参）；commands.register / systemPrompt.context / Config schema
// 未见变更。运行时仍做防御式获取，任一可选服务缺失只降级该功能、不拖垮插件。

// 可视化配置：DSH >=0.1.7 起，导出的 Config schema 中标 .volatile() 的字段
// 会被宿主投影到插件配置页自动渲染表单（GPT 假设的 ctx.ui.registerPanel /
// ctx.config 在 0.3.0-rc.3 不存在）。schemastery 可能无法从插件自身位置解析
//（link 安装），故多锚点尝试；全部失败则 Config=undefined，插件仍按
// cordis.patch.yml 的普通 config 工作，只是不出配置表单。
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'

function loadSchemastery() {
  const anchors = [import.meta.url]
  if (process.argv[1]) anchors.push(pathToFileURL(process.argv[1]).href)
  for (const anchor of anchors) {
    try {
      const mod = createRequire(anchor)('@deepseek-ai/schemastery')
      const schema = mod?.default ?? mod
      if (schema && typeof schema.object === 'function' && typeof schema.boolean().volatile === 'function') return schema
    } catch { /* 换下一个锚点 */ }
  }
  return null
}

const Schema = loadSchemastery()
const channelSchema = () => Schema.union([Schema.boolean(), Schema.union(['zh-CN', 'zh-TW', 'en', 'auto'])])
function buildConfigSchema() { try { return Schema.object({
  enabled: Schema.boolean().default(true).description('启用交互语言指令').volatile(),
  language: Schema.union(['zh-CN', 'zh-TW', 'en', 'auto']).default('zh-CN')
    .description('全局语言：zh-CN 简体中文 / zh-TW 繁體中文 / en English / auto 跟随用户').volatile(),
  // 三通道已移除，工具描述/进度/回复统一跟随全局语言。此字段只为兼容旧配置
  // 保留在 schema 里（0.4 严格校验会拒绝 schema 外的键），不标 volatile 故不进
  // 配置表单，读入后直接忽略。
  channels: Schema.object({
    toolDescription: channelSchema().default(true),
    progress: channelSchema().default(true),
    finalReply: channelSchema().default(true),
  }).default({}).description('旧版三通道配置，已废弃并忽略'),
  reminderEverySteps: Schema.number().step(1).min(0).default(20)
    .description('防漂移提醒间隔（步）：每 N 步重发一次语言提醒快照，0 关闭').volatile(),
}) } catch { return undefined } }
export const Config = Schema ? buildConfigSchema() : undefined

// 可选语言：
// - 'zh-CN' 简体中文（默认）
// - 'zh-TW' 繁體中文
// - 'en'    English
// - 'auto'  跟随用户最近一条消息的主要语言，无法判断时用简体中文
const LANGUAGES = ['zh-CN', 'zh-TW', 'en', 'auto']

const LANGUAGE_PHRASE = {
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文',
  en: 'English',
  auto: '与用户最近一条消息相同的主要语言（无法判断时用简体中文）',
}

// 进度汇报模板的字段名随全局语言走；auto 时由模型按所用语言对应翻译。
const PROGRESS_LABELS = {
  'zh-CN': ['阶段', '已完成', '当前', '下一步', '阻塞'],
  'zh-TW': ['階段', '已完成', '目前', '下一步', '阻塞'],
  en: ['Stage', 'Done', 'Current', 'Next', 'Blocked'],
  auto: null,
}

// 恢复默认的目标值，与 cordis.patch.yml 的默认 config 一致。
const DEFAULTS = { enabled: true, language: 'zh-CN', reminderEverySteps: 20 }
// /language 菜单与命令只提供这四档防漂移间隔；配置文件里仍可写任意非负整数。
const REMINDER_CHOICES = [0, 10, 20, 50]

const LONG_TASK_INSTRUCTION = [
  '长任务异步化：',
  '1. 预计运行超过 5 分钟的命令（如训练、批量推理、下载）一律用 `nohup` 或 `setsid` 后台运行，并将标准输出和错误输出重定向到日志。禁止前台等待，禁止用 `sleep` 循环轮询状态。',
  '2. 启动后立即结束本轮；结束前向用户汇报：实际运行的命令、PID、日志文件路径、预计完成时间。训练耗时按总 epoch × 单 epoch 时长估算；没有可靠依据就直说无法估算。',
  '3. 此后不要主动查询或汇报。只有用户询问进度时，才查一次日志尾部，汇报当前进度（如 epoch、loss）和预计剩余时间；无法估算就直说。',
  '4. 长任务在后台运行期间，照常继续对话和执行其他任务；不要因后台任务正在运行而拒绝或等待。',
]

function assertLanguage(value, field) {
  if (!LANGUAGES.includes(value)) {
    throw new TypeError(
      `${name}: config.${field} 必须是 ${LANGUAGES.join(' / ')} 之一，收到 ${JSON.stringify(value)}`,
    )
  }
}

function progressInstruction(language) {
  const labels = PROGRESS_LABELS[language]
  const labelText = labels
    ? labels.map((label) => `「${label}」`).join('')
    : '与所用语言对应的「阶段 / 已完成 / 当前 / 下一步 / 阻塞」（如 Stage / Done / Current / Next / Blocked）'
  return [
    `阶段性进度用${LANGUAGE_PHRASE[language]}，不要只说 \`Good\`、\`OK\`、\`Wait\` 等空话，也不要重复上一条已经说过的内容。`,
    `   多步骤或长任务的进度汇报按需包含${labelText}五项：阶段说明现在处于哪一步；已完成只写已确认的事实和结果，不要把未验证的说成已完成；当前写正在做什么；下一步写接下来要做什么；阻塞仅在有阻塞、风险或需要用户决定时写，没有就省略该项。`,
    '   短任务一句话说清即可，不要为了凑模板把五项全列出来。',
  ]
}

// 工具描述、进度汇报、最终回复统一用全局语言，不再分通道设置；
// 固定进度格式（阶段/已完成/当前/下一步/阻塞）保留，字段名随全局语言走。
function buildInstruction(language) {
  const lines = [
    // 用户在当前会话明确指定的语言优先级最高，覆盖下面的配置。
    '语言优先级：用户在当前会话明确指定的语言高于以下配置；用户之后改口的，以最新指定为准。',
  ]

  const rules = [
    [
      `工具调用的 \`description\`（含 PTC 的 \`run_code.description\`）用${LANGUAGE_PHRASE[language]}，简短说明正在做什么；命令本身不要翻译或改写。`,
    ],
    progressInstruction(language),
    [
      `最终回复用${LANGUAGE_PHRASE[language]}；代码、命令、路径、日志、报错和技术术语保留原文，术语首次出现且可能有歧义时可加对照译名，但不要逐词翻译。内部思考语言不限。`,
    ],
  ]

  rules.forEach((rule, index) => {
    rule.forEach((line, lineIndex) => {
      lines.push(lineIndex === 0 ? `${index + 1}. ${line}` : line)
    })
  })

  lines.push('', ...LONG_TASK_INSTRUCTION)
  return lines.join('\n')
}

// volatile 字段在 apply 里收到的是引用（.get() 取值）；无 schema 时是普通值。
function unwrap(value) {
  return value && typeof value === 'object' && typeof value.get === 'function' ? value.get() : value
}

function readConfig(config) {
  if (config === null || typeof config !== 'object' || Array.isArray(config)) {
    throw new TypeError(`${name}: config 必须是对象`)
  }
  // channels 是旧版三通道配置：兼容读入、直接忽略，不校验其内容，
  // 旧 profile 升级后不会因它报错，也不会再影响输出语言。
  const { enabled = true, language = 'zh-CN', channels: _legacyChannels, reminderEverySteps = 20, ...unknown } = config
  const unknownKeys = Object.keys(unknown)
  if (unknownKeys.length > 0) {
    throw new TypeError(
      `${name}: 未知配置项 ${unknownKeys.map((key) => `config.${key}`).join('、')}（可选：enabled / language / reminderEverySteps；channels 为旧版配置，已忽略）`,
    )
  }
  const resolvedEnabled = unwrap(enabled)
  if (typeof resolvedEnabled !== 'boolean') {
    throw new TypeError(`${name}: config.enabled 必须是布尔值`)
  }
  const resolvedLanguage = unwrap(language) ?? 'zh-CN'
  assertLanguage(resolvedLanguage, 'language')
  const every = unwrap(reminderEverySteps)
  if (!Number.isInteger(every) || every < 0) {
    throw new TypeError(`${name}: config.reminderEverySteps 必须是非负整数`)
  }
  return {
    enabled: resolvedEnabled,
    language: resolvedLanguage,
    reminderEverySteps: every,
  }
}

function safeGet(ctx, key) {
  try { return ctx.get(key) } catch { return null }
}

export function apply(ctx, config = {}) {
  readConfig(config) // 加载期先校验，非法配置尽早报错

  // 防漂移：systemPrompt.context 的 text 回调每次组装都会执行，文本变化时
  // 宿主把新快照追加到近期历史（压缩后也会重发）。每 reminderEverySteps 步
  // 让提醒序号 +1 使文本变化，等于在长会话里周期性把语言指令拉回近处；
  // 不用 agent/pre-step 注入消息——那会作为 user/message 永久落盘污染历史。
  let stepCount = 0
  const override = {} // /language 命令的会话级覆盖（持久化失败时兜底）
  try {
    if (typeof ctx.on === 'function') {
      ctx.on('agent/pre-step', async (payload, next) => {
        stepCount += 1
        return typeof next === 'function' ? next() : undefined
      })
    }
  } catch { /* 防漂移计数不可用时静默降级，语言指令本身不受影响 */ }

  const systemPrompt = ctx.systemPrompt ?? (typeof ctx.get === 'function' ? safeGet(ctx, 'systemPrompt') : null)
  if (systemPrompt && typeof systemPrompt.context === 'function') systemPrompt.context({
    name,
    order: 300,
    text: () => {
      const current = { ...readConfig(config), ...override }
      if (!current.enabled) return ''
      const instruction = buildInstruction(current.language)
      const every = current.reminderEverySteps
      if (!every || stepCount < every) return instruction
      const epoch = Math.floor(stepCount / every)
      return `${instruction}\n\n（长会话语言提醒 #${epoch}：继续按以上语言配置输出，不要漂移回英文。）`
    },
  })

  // 聊天命令 /language（旧名 /zh 保留为兼容别名，调用时提示迁移；
  // 宿主 CommandDefinition 无 hidden/alias 字段，别名仍会出现在命令列表，
  // 靠 description 标注旧名）。只管总开关、全局语言、防漂移间隔与恢复默认；
  // 写入走宿主 settings 服务持久化，不可用时退化为本次运行内的覆盖。
  // 不读会话内容、不联网、不进模型历史。
  // 不能在 apply 里直接 ctx.get('commands')：strict 模式只返回已 active 的
  // 服务，apply 时 commands 可能还没就绪，拿到 undefined 就静默漏注册，
  // 表现为命令发送啥也没有（0.4 桌面端实测）。用 ctx.inject 等它就绪；
  // 无 commands 的 headless 组合里子 fiber 一直 pending，不影响语言指令。
  let commandsRegistered = false
  const registerCommands = (commands) => {
    if (commandsRegistered || !commands || typeof commands.register !== 'function') return
    const current = () => ({ ...readConfig(config), ...override })
    const describe = () => {
      const c = current()
      return [
        `🌐 交互语言 ${c.enabled ? '✅ 已启用' : '⏸️ 已停用'} · 全局语言 ${c.language}`,
        `· 防漂移提醒：${c.reminderEverySteps ? `每 ${c.reminderEverySteps} 步` : '已关闭'}`,
        '点下方按钮即可修改；也可输入 /language en、/language reminder=10、/language off、/language reset。',
      ].join('\n')
    }
    // 应用 patch：先写会话覆盖保证即时生效，再尽力持久化。
    const applyPatch = async (patch) => {
      Object.assign(override, patch)
      let persisted = false
      try {
        const settings = (typeof ctx.get === 'function' ? safeGet(ctx, 'settings') : null) ?? ctx.settings
        if (settings && typeof settings.update === 'function') {
          await settings.update(name, patch)
          persisted = true
        }
      } catch { /* 持久化失败保留会话覆盖 */ }
      return persisted
    }
    const runCommand = async (arg) => {
      if (!arg || arg === 'status') return { kind: 'success', text: describe() }
      // 恢复默认二次确认：裸 reset 只出确认提示，reset confirm 才真正执行。
      // 菜单侧另有 popupSelect 原生 confirmation，确认后直接发 reset confirm。
      if (arg === 'reset') {
        return { kind: 'success', text: `⚠️ 确认恢复默认？将恢复为启用、简体中文、防漂移每 ${DEFAULTS.reminderEverySteps} 步，当前设置会被覆盖。点「确认恢复默认」，或输入 /language reset confirm；取消请输入 /language status。\n${describe()}` }
      }
      if (arg === 'reset confirm') {
        const persisted = await applyPatch({ ...DEFAULTS })
        stepCount = 0
        return { kind: 'success', text: `已恢复默认${persisted ? '并保存' : '（本次运行有效，未能持久化）'}。\n${describe()}` }
      }
      // 旧版三通道参数：明确告知已移除，而不是笼统报参数错误。
      if (/^(tool|progress|reply)=/.test(arg)) {
        return { kind: 'error', text: `三通道设置已移除，工具描述、进度汇报与最终回复统一跟随全局语言。\n${describe()}` }
      }
      const patch = {}
      if (LANGUAGES.includes(arg)) patch.language = arg
      else if (arg === 'on' || arg === 'off') patch.enabled = arg === 'on'
      else {
        const m = arg.match(/^reminder=(\d+)$/)
        if (!m || !REMINDER_CHOICES.includes(Number(m[1]))) {
          return { kind: 'error', text: `不认识的参数：${arg}（防漂移间隔只支持 reminder=${REMINDER_CHOICES.join('|')}）\n${describe()}` }
        }
        patch.reminderEverySteps = Number(m[1])
      }
      const persisted = await applyPatch(patch)
      return { kind: 'success', text: `已更新${persisted ? '并保存' : '（本次运行有效，未能持久化）'}。\n${describe()}` }
    }
    const input = { hint: '[zh-CN|zh-TW|en|auto|on|off|reminder=<0/10/20/50>|reset]' }
    // 不设 recordInput:false——那会让 command/run 不记录 args，
    // 客户端 commandview 卡片槽拿不到节点投影，命令回车看似没反应。
    // args 只是语言设置参数，无隐私内容。
    // /language 是通用名，可能与宿主/其他插件撞名：两条命令独立注册，
    // 一条失败不拖垮另一条；迁移提示只在 /language 确实注册成功时才出，
    // 免得把用户指到别人家的 /language。
    let languageOk = false
    try {
      commands.register({
        name: 'language',
        description: '交互语言设置：总开关、全局语言、防漂移提醒、恢复默认',
        input,
        handler: async ({ rawInput }) => runCommand((rawInput ?? '').trim()),
      })
      languageOk = true
    } catch { /* 撞名或接口变更时仍保留 /zh 别名 */ }
    let aliasOk = false
    try {
      commands.register({
        name: 'zh',
        description: '（旧名，已迁移至 /language）交互语言设置：总开关、全局语言、防漂移提醒、恢复默认',
        input,
        handler: async ({ rawInput }) => {
          const result = await runCommand((rawInput ?? '').trim())
          return languageOk
            ? { ...result, text: `ℹ️ /zh 已迁移至 /language，下次请用 /language。\n${result.text}` }
            : result
        },
      })
      aliasOk = true
    } catch { /* 别名注册失败不影响 /language */ }
    commandsRegistered = languageOk || aliasOk
  }
  try {
    if (typeof ctx.inject === 'function') ctx.inject(['commands'], (childCtx) => registerCommands(childCtx.commands))
    else registerCommands((typeof ctx.get === 'function' ? safeGet(ctx, 'commands') : null) ?? ctx.commands)
  } catch { /* commands 不可用时只降级命令 */ }
}
