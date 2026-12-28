<p align="center">
  <img src="assets/banner.png" alt="dsh-zh-interaction — Agent 简体中文交互" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/DSH-0.3%20%2F%200.4%20%E5%8F%8C%E7%89%88%E6%9C%AC-4c86c5" alt="DSH 0.3 / 0.4 双版本">
  <img src="https://img.shields.io/badge/version-0.3.7-4c86c5" alt="version 0.3.7">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="License MIT">
  <img src="https://img.shields.io/badge/%E7%B1%BB%E5%9E%8B-DSH%20%E6%8F%92%E4%BB%B6-lightblue" alt="DSH 插件">
</p>

# dsh-zh-interaction

**让 DSH Agent 用简体中文跟你交互** —— 工具调用描述、阶段性进度、最终回复，全程中文；命令、代码和输出原样保留。

给 Agent 的 runtime-context 添加简体中文交互指令：工具调用描述（含 PTC 的 `run_code.description`）、阶段性进度和最终回复。插件不读取用户内容、不联网、不写文件，也不修改 preset、persona 或工具 schema。它不会发起额外的模型请求。

## 效果对比

| 场景 | 未启用 | 启用后 |
| --- | --- | --- |
| 工具调用描述 | `Run node --version to check the version` | `运行 node --version 检查 Node 版本` |
| 阶段性进度 | `Second command done, running the third...` | `第二条命令已完成，正在运行第三条……` |
| 最终回复 | 英文汇报（或中英混排） | 简体中文汇报，命令与输出原样保留 |

> 上表为示意效果；这是提示词软约束，实际表现取决于模型（见「限制」）。

## 兼容版本

- **声明兼容**：DSH `>=0.3.0-rc.3 <0.5.0`（`package.json` 的 `engines.dsh`），覆盖 0.3.0-rc.3 与 0.4.0-rc.1。
- 0.4 的相关变更（Cordis 服务键改冒号、严格 schema 校验）已做防御式适配；0.4 桌面端实测仍建议先在测试 profile 验证配置页与 `/zh` 卡片。

## 安装与卸载

从 GitHub 安装（推荐）：

```sh
dsh plugin --profile web add github:yut-cyber/dsh-zh-interaction
```

卸载：

```sh
dsh plugin --profile web remove dsh-zh-interaction
```

本地开发时也可以链接本地源码目录安装（把路径换成你自己的克隆位置；已链接安装时请保留源码目录，移动后需重新安装）：

```sh
dsh plugin --profile web add "link:/path/to/dsh-zh-interaction"
```

命令由 DSH 更新 `web` profile 的插件登记，使用本机已有的 pnpm。

## 配置

默认简体中文、三个通道全开，不改任何配置即可用。需要切换时，在聊天里输入 `/zh` 弹出按钮卡片点选修改，也可`/zh zh-TW` 改全局语言、`/zh tool=off` 关单通道、`/zh on|off` 启停（命令名只支持小写英文）；或打开 DSH「插件」页 → 本插件那一行 →「配置」，改完即时生效；也可以改 profile 里该行的 `config`（等价写法）：

```yaml
config:
  enabled: true
  # 全局语言：zh-CN（简体中文，默认）/ zh-TW（繁體中文）/ en（English）
  # / auto（跟随用户最近一条消息的主要语言，无法判断时用简体中文）。
  language: zh-CN
  # 三个可见通道的开关：true = 跟随上面的 language；false = 关闭该通道；
  # 也可以单独填 zh-CN / zh-TW / en / auto，只改这一个通道的语言。
  channels:
    toolDescription: true  # 工具调用描述
    progress: true         # 阶段性进度
    finalReply: true       # 最终回复
```

- 用户在当前会话明确指定的语言优先级高于配置：只指定某个通道时只覆盖该通道，未指明范围时适用于全部可见通道，之后改口以最新指定为准。
- 进度汇报带模板：多步骤或长任务按需包含「阶段 / 已完成 / 当前 / 下一步 / 阻塞」五项（已完成只写已确认事实，阻塞没有就省略）；短任务一句话说清，不凑模板。模板字段名随进度通道的语言走。
- 配置写错（未知配置项、未知通道名、语言值不在可选范围内）会直接报错并写明可选值，不会静默失效。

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

## License

[MIT](LICENSE)
