# dsh-zh-interaction

给 Agent 的 runtime-context 添加简体中文交互指令：工具调用描述（含 PTC 的 `run_code.description`）、阶段性进度和最终回复。插件不读取用户内容、不联网、不写文件，也不修改 preset、persona 或工具 schema。它不会发起额外的模型请求。仅声明兼容 DSH `0.3.0-rc.3`。

## 安装与卸载

```sh
COREPACK_ENABLE_NETWORK=0 COREPACK_DEFAULT_TO_LATEST=0 \
  npm_config_offline=true npm_config_ignore_scripts=true \
  dsh plugin --profile web add "link:/data/tianyu/dsh-zh-interaction"
COREPACK_ENABLE_NETWORK=0 COREPACK_DEFAULT_TO_LATEST=0 \
  npm_config_offline=true npm_config_ignore_scripts=true \
  dsh plugin --profile web remove dsh-zh-interaction
```

命令由 DSH 更新 `web` profile 的插件登记，使用本机已有的 pnpm；缺少本地缓存时离线命令可能失败。若移动源码目录，安装时改用新的绝对路径；已链接安装时保留源码目录。

## 关闭注入

在「插件」的「已安装插件」中找到「Agent 简体中文交互」，关闭启用开关。也可以把插件自身的 `cordis.patch.yml` 中 `config.enabled` 改为 `false`，重新加载插件或重启 Web 服务；此时插件仍显示启用，但不注入指令。恢复为 `true` 可重新开启注入。不需要修改任何 preset。

## 自测

1. 安装后在「插件」中确认已启用。若 DSH 提示重启或命令行安装未热加载，重启现有 Web 服务并刷新页面。新建会话时，在 Agent 预设中选择「标准模式」。
2. 发送以下不指定回答语言的任务：

   > Run `node --version`, `node -p 'process.platform'`, and `node -p 'process.arch'` in order, one tool call per command. Wait for each result before making the next call; do not batch them. After the second result, send a standalone progress update before the third call. Then report all three results without modifying any files.

3. 检查工具卡片中来自 `description` 的文字、进度汇报和最终回复是否为简体中文；命令和输出应原样保留。另开「PTC 模式」会话重跑，要求每条命令单独一次 `run_code`，检查外层调用行的描述。没看到「PTC 模式」时，可在「通用设置」打开「显示代码工作视图」。
4. 关闭注入后开新会话复测。模型可能本来就会用中文，所以输出语言本身不能证明开关是否生效。

## 限制

这是提示词软约束，不改变没有 `description` 字段的工具，也不翻译 DSH 固定标题。禁用了可选 runtime-context 的作用域（例如内置「聊天模式」）不接收本指令。长任务中模型仍可能漂移；可在当前任务中重申要求，或将来另行评估改用每轮首步的 `agent/pre-step` 提醒。卸载后不再注入，但不会改写历史会话记录。
