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
const channelSchema = () => Schema.union([Schema.boolean(), Schema.union(['zh-CN', 'zh-TW', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'pt', 'ru', 'auto'])])
function buildConfigSchema() { try { return Schema.object({
  enabled: Schema.boolean().default(true).description('启用交互语言指令').volatile(),
  language: Schema.union(['zh-CN', 'zh-TW', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'pt', 'ru', 'auto']).default('zh-CN')
    .description('全局语言：zh-CN 简体中文 / zh-TW 繁體中文 / en English / ja 日本語 / ko 한국어 / es Español / fr Français / de Deutsch / pt Português / ru Русский / auto 跟随用户').volatile(),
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
// - 'ja' 日本語 / 'ko' 한국어 / 'es' Español / 'fr' Français
// - 'de' Deutsch / 'pt' Português / 'ru' Русский
// - 'auto'  跟随用户最近一条消息的主要语言，无法判断时用简体中文
const LANGUAGES = ['zh-CN', 'zh-TW', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'pt', 'ru', 'auto']

const LANGUAGE_PHRASE = {
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文',
  en: 'English',
  ja: '日本語',
  ko: '한국어',
  es: 'español',
  fr: 'français',
  de: 'Deutsch',
  pt: 'português',
  ru: 'русский язык',
  auto: '与用户最近一条消息相同的主要语言（无法判断时用简体中文）',
}

// 进度汇报模板的字段名随全局语言走；auto 时由模型按所用语言对应翻译。
const PROGRESS_LABELS = {
  'zh-CN': ['阶段', '已完成', '当前', '下一步', '阻塞'],
  'zh-TW': ['階段', '已完成', '目前', '下一步', '阻塞'],
  en: ['Stage', 'Done', 'Current', 'Next', 'Blocked'],
  ja: ['段階', '完了', '現在', '次', 'ブロッカー'],
  ko: ['단계', '완료', '현재', '다음', '차단'],
  es: ['Etapa', 'Hecho', 'Actual', 'Siguiente', 'Bloqueo'],
  fr: ['Étape', 'Fait', 'En cours', 'Suivant', 'Blocage'],
  de: ['Phase', 'Erledigt', 'Aktuell', 'Nächster Schritt', 'Blocker'],
  pt: ['Etapa', 'Concluído', 'Atual', 'Próximo', 'Bloqueio'],
  ru: ['Этап', 'Готово', 'Сейчас', 'Далее', 'Блокер'],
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

const EN_SCAFFOLD = ['en', 'ja', 'ko', 'es', 'fr', 'de', 'pt', 'ru']
function progressInstruction(language) {
  const labels = PROGRESS_LABELS[language]
  if (EN_SCAFFOLD.includes(language)) {
    const labelText = labels.map((label) => `「${label}」`).join('')
    return [
      `Write progress updates in ${LANGUAGE_PHRASE[language]}; do not use empty filler, and do not repeat what the previous update already said.`,
      `   For multi-step or long tasks, include as needed the five fields ${labelText}: stage = where things stand; done = only confirmed facts and results, never present the unverified as done; current = what is being done now; next = what comes next; blocked = only when there is a blocker, risk, or user decision needed, otherwise omit it.`,
      '   Keep short tasks to one sentence; do not list all five fields just to fill the template.',
    ]
  }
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
// 总则、工具说明质量、交付汇报与错误解读条文随语言档对应翻译；
// auto 档沿用中文条文模板，语言短语处跟随用户最近一条消息。
function instructionParts(language) {
  const phrase = LANGUAGE_PHRASE[language]
  if (language === 'zh-TW') {
    return {
      general: '以下格式按場景取用，不疊加模板，同一資訊只寫一次。短任務、簡單唯讀呼叫、可立即恢復的小錯從簡。不確定就標註不確定，不要編造。規則只規範面向使用者的表達，不改變執行策略，不為匯報格式增加不必要的操作或工具呼叫。',
      tool: `工具呼叫的 \`description\`（含 PTC 的 \`run_code.description\`）用${phrase}，一句為主說明對什麼對象做什麼；有副作用、目的不顯然或需使用者判斷時補目的，不編造目的。只描述本次呼叫意圖，不寫執行結果，不提前宣稱成功或已修復。命令、程式碼、路徑、參數、識別符保持原文。\`run_code.description\` 概括整段程式碼的整體目的和影響範圍，不逐行解釋。`,
      finalExtra: '多步驟任務的最終回覆先一句話給狀態（完成/部分完成/未完成/阻塞），再按需包含：做了什麼（含改動檔案，無改動省略）、驗證結果（涉及修改或執行必須明確通過/失敗/未驗證，只寫實際驗證的結論和關鍵證據，不為格式額外跑測試）、未做/遺留/需使用者決定事項（無則省略，不寫「無」湊項）。短任務一句話。最終回覆不複述進度五欄位，不重複貼上過程報錯。',
      error: `工具報錯、命令非零退出、逾時、權限/編譯失敗且對任務有實質影響時：保留關鍵原文（錯誤類型、核心訊息、關鍵位置/退出碼，截取核心行，敏感資訊去識別化），用${phrase}按需說明原因（基於可見證據，不確定就標註）、影響（是否阻塞、是否留下部分修改、是否需回滾）、下一步（能安全處理就直接做，需使用者決定時給選項）。可自行恢復的輕微錯誤併入正常進度，不單獨匯報；警告、搜尋無匹配、預期非零不算報錯。未驗證不稱已修復。`,
    }
  }
  if (EN_SCAFFOLD.includes(language)) {
    return {
      general: 'Use the formats below as the situation calls for; do not stack templates, and state each piece of information only once. Keep short tasks, simple read-only calls, and immediately recoverable minor errors brief. Mark uncertainty as uncertainty; do not fabricate. These rules govern only user-facing expression; they do not change execution strategy, and do not add unnecessary operations or tool calls just to satisfy a reporting format.',
      tool: `Write tool-call \`description\`s (including PTC \`run_code.description\`) in ${phrase}, mainly in one sentence stating what is being done to what; add the purpose when there are side effects, the purpose is not obvious, or the user needs to judge, and do not invent a purpose. Describe only the intent of this call, not its result, and do not claim success or a fix in advance. Keep commands, code, paths, parameters, and identifiers verbatim. \`run_code.description\` should summarize the overall purpose and impact of the whole code block, not explain it line by line.`,
      finalExtra: 'For multi-step tasks, start the final reply with a one-sentence status (done / partially done / not done / blocked), then include as needed: what was done (including changed files; omit if none), verification results (when changes or execution are involved, state pass / fail / not verified explicitly, with only actually verified conclusions and key evidence; do not run extra tests just for the format), and unfinished / leftover / user-decision items (omit if none; do not write "none" to fill the template). Keep short tasks to one sentence. Do not restate the five progress fields in the final reply, and do not paste process errors again.',
      error: `When a tool error, non-zero command exit, timeout, or permission/compile failure materially affects the task: keep the key original text (error type, core message, key location/exit code; excerpt the core lines and redact sensitive information), and explain in ${phrase} as needed the cause (based on visible evidence; mark uncertainty), the impact (whether it blocks the task, leaves partial changes, or needs rollback), and the next step (handle it directly if safe; give options when a user decision is needed). Fold self-recoverable minor errors into normal progress instead of reporting them separately; warnings, empty search results, and expected non-zero exits are not errors. Do not call anything fixed before verification.`,
    }
  }
  return {
    general: '以下格式按场景取用，不叠加模板，同一信息只写一次。短任务、简单只读调用、可立即恢复的小错从简。不确定就标注不确定，不要编造。规则只规范面向用户的表达，不改变执行策略，不为汇报格式增加不必要的操作或工具调用。',
    tool: `工具调用的 \`description\`（含 PTC 的 \`run_code.description\`）用${phrase}，一句为主说明对什么对象做什么；有副作用、目的不显然或需用户判断时补目的，不编造目的。只描述本次调用意图，不写执行结果，不提前宣称成功或已修复。命令、代码、路径、参数、标识符保持原文。\`run_code.description\` 概括整段代码的整体目的和影响范围，不逐行解释。`,
    finalExtra: '多步骤任务的最终回复先一句话给状态（完成/部分完成/未完成/阻塞），再按需包含：做了什么（含改动文件，无改动省略）、验证结果（涉及修改或运行必须明确通过/失败/未验证，只写实际验证的结论和关键证据，不为格式额外跑测试）、未做/遗留/需用户决定事项（无则省略，不写「无」凑项）。短任务一句话。最终回复不复述进度五字段，不重复粘贴过程报错。',
    error: `工具报错、命令非零退出、超时、权限/编译失败且对任务有实质影响时：保留关键原文（错误类型、核心消息、关键位置/退出码，截取核心行，敏感信息脱敏），用${phrase}按需说明原因（基于可见证据，不确定就标注）、影响（是否阻塞、是否留下部分修改、是否需回滚）、下一步（能安全处理就直接做，需用户决定时给选项）。可自行恢复的轻微错误并入正常进度，不单独汇报；警告、搜索无匹配、预期非零不算报错。未验证不称已修复。`,
  }
}

function buildInstruction(language) {
  const parts = instructionParts(language)
  const enScaffold = EN_SCAFFOLD.includes(language)
  const lines = [
    // 用户在当前会话明确指定的语言优先级最高，覆盖下面的配置。
    enScaffold
      ? 'Language priority: a language the user explicitly specifies in this session overrides the configuration below; if the user changes it later, the latest specification wins.'
      : '语言优先级：用户在当前会话明确指定的语言高于以下配置；用户之后改口的，以最新指定为准。',
    parts.general,
  ]

  const rules = [
    [parts.tool],
    progressInstruction(language),
    [
      enScaffold
        ? `Write the final reply in ${LANGUAGE_PHRASE[language]}; keep code, commands, paths, logs, errors, and technical terms verbatim (a gloss is allowed on first ambiguous use, but do not translate word by word). Internal reasoning language is unrestricted.`
        : `最终回复用${LANGUAGE_PHRASE[language]}；代码、命令、路径、日志、报错和技术术语保留原文，术语首次出现且可能有歧义时可加对照译名，但不要逐词翻译。内部思考语言不限。`,
      `   ${parts.finalExtra}`,
    ],
    [parts.error],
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
    const input = { hint: '[zh-CN|zh-TW|en|ja|ko|es|fr|de|pt|ru|auto|on|off|reminder=<0/10/20/50>|reset]' }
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
