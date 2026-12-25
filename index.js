export const name = 'dsh-zh-interaction'
export const inject = ['systemPrompt']

const instruction = [
  '1. 工具调用的 `description`（含 PTC 的 `run_code.description`）用简体中文，简短说明正在做什么。',
  '2. 阶段性进度用简体中文，说明已确认的事实、当前结论和下一步；不要只说 `Good`、`OK`、`Wait` 等空话。',
  '3. 最终回复用简体中文；代码、命令、路径、日志、报错和技术术语保留原文。内部思考语言不限。',
  '',
  '长任务异步化：',
  '1. 预计运行超过 5 分钟的命令（如训练、批量推理、下载）一律用 `nohup` 或 `setsid` 后台运行，并将标准输出和错误输出重定向到日志。禁止前台等待，禁止用 `sleep` 循环轮询状态。',
  '2. 启动后立即结束本轮；结束前向用户汇报：实际运行的命令、PID、日志文件路径、预计完成时间。训练耗时按总 epoch × 单 epoch 时长估算；没有可靠依据就直说无法估算。',
  '3. 此后不要主动查询或汇报。只有用户询问进度时，才查一次日志尾部，汇报当前进度（如 epoch、loss）和预计剩余时间；无法估算就直说。',
  '4. 长任务在后台运行期间，照常继续对话和执行其他任务；不要因后台任务正在运行而拒绝或等待。',
].join('\n')

export function apply(ctx, { enabled = true } = {}) {
  if (typeof enabled !== 'boolean') {
    throw new TypeError(`${name}: config.enabled 必须是布尔值`)
  }
  if (!enabled) return

  // context() 把注册绑定到当前插件的 Cordis 生命周期，卸载时自动撤销。
  ctx.systemPrompt.context({ name, order: 300, text: instruction })
}
