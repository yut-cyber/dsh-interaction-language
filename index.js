export const name = 'dsh-zh-interaction'
export const inject = ['systemPrompt']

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

export function apply(ctx, config = {}) {
  if (config === null || typeof config !== 'object' || Array.isArray(config)) {
    throw new TypeError(`${name}: config 必须是对象`)
  }
  const { enabled = true, language, channels, ...unknown } = config
  const unknownKeys = Object.keys(unknown)
  if (unknownKeys.length > 0) {
    throw new TypeError(
      `${name}: 未知配置项 ${unknownKeys.map((key) => `config.${key}`).join('、')}（可选：enabled / language / channels）`,
    )
  }
  if (typeof enabled !== 'boolean') {
    throw new TypeError(`${name}: config.enabled 必须是布尔值`)
  }
  if (!enabled) return

  const instruction = buildInstruction(resolveChannels({ language, channels }))

  // context() 把注册绑定到当前插件的 Cordis 生命周期，卸载时自动撤销。
  ctx.systemPrompt.context({ name, order: 300, text: instruction })
}
