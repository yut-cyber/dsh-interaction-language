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
  enabled: Schema.boolean().default(true).description('启用中文交互指令').volatile(),
  language: Schema.union(['zh-CN', 'zh-TW', 'en', 'auto']).default('zh-CN')
    .description('全局语言：zh-CN 简体中文 / zh-TW 繁體中文 / en English / auto 跟随用户').volatile(),
  channels: Schema.object({
    toolDescription: channelSchema().default(true).description('工具描述通道：true 跟随全局，false 关闭，或单独填语言'),
    progress: channelSchema().default(true).description('进度汇报通道：true 跟随全局，false 关闭，或单独填语言'),
    finalReply: channelSchema().default(true).description('最终回复通道：true 跟随全局，false 关闭，或单独填语言'),
  }).default({}).volatile(),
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

// 进度汇报模板的字段名随进度通道的语言走；auto 时由模型按所用语言对应翻译。
const PROGRESS_LABELS = {
  'zh-CN': ['阶段', '已完成', '当前', '下一步', '阻塞'],
  'zh-TW': ['階段', '已完成', '目前', '下一步', '阻塞'],
  en: ['Stage', 'Done', 'Current', 'Next', 'Blocked'],
  auto: null,
}

const CHANNELS = ['toolDescription', 'progress', 'finalReply']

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

// 把 config 归一化为每个通道的最终语言（null 表示该通道关闭）。
// 通道值：true = 跟随全局 language；false = 关闭；
//         'zh-CN' / 'zh-TW' / 'en' / 'auto' = 该通道单独指定语言。
function resolveChannels({ language = 'zh-CN', channels = {} } = {}) {
  assertLanguage(language, 'language')

  if (channels === null || typeof channels !== 'object' || Array.isArray(channels)) {
    throw new TypeError(`${name}: config.channels 必须是对象`)
  }
  for (const key of Object.keys(channels)) {
    if (!CHANNELS.includes(key)) {
      throw new TypeError(
        `${name}: config.channels.${key} 不是已知通道（可选：${CHANNELS.join(' / ')}）`,
      )
    }
  }

  const resolved = {}
  for (const channel of CHANNELS) {
    const value = channels[channel] ?? true
    if (value === true) {
      resolved[channel] = language
    } else if (value === false) {
      resolved[channel] = null
    } else {
      assertLanguage(value, `channels.${channel}`)
      resolved[channel] = value
    }
  }
  return resolved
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

function buildInstruction(resolved) {
  const lines = [
    // 用户在当前会话明确指定的语言优先级最高，覆盖下面的配置。
    '语言优先级：用户在当前会话明确指定的语言高于以下配置；用户只指定某个通道时只覆盖该通道，未指明范围时适用于全部可见通道；用户之后改口的，以最新指定为准。',
  ]

  const rules = []
  if (resolved.toolDescription) {
    rules.push([
      `工具调用的 \`description\`（含 PTC 的 \`run_code.description\`）用${LANGUAGE_PHRASE[resolved.toolDescription]}，简短说明正在做什么；命令本身不要翻译或改写。`,
    ])
  }
  if (resolved.progress) {
    rules.push(progressInstruction(resolved.progress))
  }
  if (resolved.finalReply) {
    rules.push([
      `最终回复用${LANGUAGE_PHRASE[resolved.finalReply]}；代码、命令、路径、日志、报错和技术术语保留原文，术语首次出现且可能有歧义时可加对照译名，但不要逐词翻译。内部思考语言不限。`,
    ])
  }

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
  const { enabled = true, language, channels, reminderEverySteps = 20, ...unknown } = config
  const unknownKeys = Object.keys(unknown)
  if (unknownKeys.length > 0) {
    throw new TypeError(
      `${name}: 未知配置项 ${unknownKeys.map((key) => `config.${key}`).join('、')}（可选：enabled / language / channels / reminderEverySteps）`,
    )
  }
  const resolvedEnabled = unwrap(enabled)
  if (typeof resolvedEnabled !== 'boolean') {
    throw new TypeError(`${name}: config.enabled 必须是布尔值`)
  }
  const every = unwrap(reminderEverySteps)
  if (!Number.isInteger(every) || every < 0) {
    throw new TypeError(`${name}: config.reminderEverySteps 必须是非负整数`)
  }
  return {
    enabled: resolvedEnabled,
    language: unwrap(language),
    channels: unwrap(channels),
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
  const override = {} // /zh 命令的会话级覆盖（持久化失败时兜底）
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
      const current = { ...readConfig(config), ...override, channels: { ...(readConfig(config).channels ?? {}), ...(override.channels ?? {}) } }
      if (!current.enabled) return ''
      const instruction = buildInstruction(resolveChannels(current))
      const every = current.reminderEverySteps
      if (!every || stepCount < every) return instruction
      const epoch = Math.floor(stepCount / every)
      return `${instruction}\n\n（长会话语言提醒 #${epoch}：继续按以上语言配置输出，不要漂移回英文。）`
    },
  })

  // 聊天命令 /zh（命令名只允许小写字母数字_-，中文名注册不了）。
  // 查看/修改 language 与 channels；写入走宿主 settings 服务持久化，
  // 不可用时退化为本次运行内的覆盖。不读会话内容、不联网、不进模型历史。
  // 不能在 apply 里直接 ctx.get('commands')：strict 模式只返回已 active 的
  // 服务，apply 时 commands 可能还没就绪，拿到 undefined 就静默漏注册，
  // 表现为 /zh 发送啥也没有（0.4 桌面端实测）。用 ctx.inject 等它就绪；
  // 无 commands 的 headless 组合里子 fiber 一直 pending，不影响语言指令。
  let zhRegistered = false
  const registerZh = (commands) => {
  if (!zhRegistered && commands && typeof commands.register === 'function') {
    zhRegistered = true
    const CHANNEL_ALIAS = { tool: 'toolDescription', progress: 'progress', reply: 'finalReply' }
    const describe = () => {
      const c = { ...readConfig(config), ...override }
      const ch = { ...(readConfig(config).channels ?? {}), ...(override.channels ?? {}) }
      const fmt = (v) => v === false ? '关闭' : v === true || v === undefined ? '跟随全局' : v
      return [
        `🌐 中文交互 ${c.enabled ? '✅ 已启用' : '⏸️ 已停用'} · 全局语言 ${c.language ?? 'zh-CN'}`,
        `· 工具描述：${fmt(ch.toolDescription)}`,
        `· 进度汇报：${fmt(ch.progress)}`,
        `· 最终回复：${fmt(ch.finalReply)}`,
        '点下方按钮即可修改；也可输入 /zh en、/zh tool=off、/zh off。',
      ].join('\n')
    }
    try { commands.register({
      name: 'zh',
      description: '中文交互设置：查看/修改语言与通道',
      input: { hint: '[zh-CN|zh-TW|en|auto|on|off|tool=off …]' },
      // 不设 recordInput:false——那会让 command/run 不记录 args，
      // 客户端 commandview 卡片槽拿不到节点投影，/zh 回车看似没反应。
      // args 只是语言设置参数，无隐私内容。
      handler: async ({ rawInput }) => {
        const arg = (rawInput ?? '').trim()
        if (!arg || arg === 'status') return { kind: 'success', text: describe() }
        const patch = {}
        if (LANGUAGES.includes(arg)) patch.language = arg
        else if (arg === 'on' || arg === 'off') patch.enabled = arg === 'on'
        else {
          const m = arg.match(/^(tool|progress|reply)=(off|follow|zh-CN|zh-TW|en|auto)$/)
          if (!m) return { kind: 'error', text: `不认识的参数：${arg}\n${describe()}` }
          patch.channels = { [CHANNEL_ALIAS[m[1]]]: m[2] === 'off' ? false : m[2] === 'follow' ? true : m[2] }
        }
        Object.assign(override, patch)
        if (patch.channels) override.channels = { ...(override.channels ?? {}), ...patch.channels }
        let persisted = false
        try {
          const settings = (typeof ctx.get === 'function' ? safeGet(ctx, 'settings') : null) ?? ctx.settings
          if (settings && typeof settings.update === 'function') {
            await settings.update(name, patch)
            persisted = true
          }
        } catch { /* 持久化失败保留会话覆盖 */ }
        return { kind: 'success', text: `已更新${persisted ? '并保存' : '（本次运行有效，未能持久化）'}。\n${describe()}` }
      },
    }) } catch { zhRegistered = false /* /zh 注册失败（如宿主命令接口变更）不影响语言指令 */ }
  }
  }
  try {
    if (typeof ctx.inject === 'function') ctx.inject(['commands'], (childCtx) => registerZh(childCtx.commands))
    else registerZh((typeof ctx.get === 'function' ? safeGet(ctx, 'commands') : null) ?? ctx.commands)
  } catch { /* commands 不可用时只降级 /zh */ }
}
