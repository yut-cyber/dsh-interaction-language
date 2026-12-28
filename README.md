<p align="center">
  <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.md">简体中文</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.en.md">English</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ja.md">日本語</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ko.md">한국어</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.es.md">Español</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.fr.md">Français</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.de.md">Deutsch</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.pt.md">Português</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ru.md">Русский</a>

</p>

<p align="center">
  <img src="assets/banner.webp" alt="dsh-interaction-language — 交互语言" width="100%">
</p>

![Keep your agent speaking your language](assets/promo.png)

<p align="center">
  <img src="https://img.shields.io/badge/DSH-0.3%20%2F%200.4%20%E5%8F%8C%E7%89%88%E6%9C%AC-4c86c5" alt="DSH 0.3 / 0.4 双版本">
  <img src="https://img.shields.io/badge/version-0.3.14-4c86c5" alt="version 0.3.14">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="License MIT">
  <img src="https://img.shields.io/badge/%E7%B1%BB%E5%9E%8B-DSH%20%E6%8F%92%E4%BB%B6-lightblue" alt="DSH 插件">
</p>

# 交互语言（dsh-interaction-language）

**让 DSH Agent 的工具过程和汇报用你选的语言** —— 简体中文 / 繁體中文 / English / 日本語 / 한국어 / Español / Français / Deutsch / Português / Русский / 跟随用户（默认简体中文）。DSH 用户遍布全球，交互语言不止中文——zh 是起点，不是上限。说明在先：阶段汇报和最终回复本来就会跟随用户语言（你用中文问，它多半用中文答），这不是插件的功劳。插件的增量是三件模型默认做不稳的事：工具调用说明统一成所选语言、报错时给出中文解读（原因/影响/下一步）、多步骤任务交付时规范汇报（状态/改动文件/验证结果/遗留事项）。命令、代码和输出原样保留。

给 Agent 的 runtime-context 添加交互语言与汇报规范指令：工具调用描述（含 PTC 的 `run_code.description`）、错误解读、交付汇报，并把阶段进度与最终回复的语言和格式一并钉住（防长任务漂移）。插件不读取用户内容、不联网、不写文件，也不修改 preset、persona 或工具 schema。它不会发起额外的模型请求。

## 效果对比

| 场景 | 未启用（模型默认） | 启用后 |
| --- | --- | --- |
| 工具调用描述 | `Run node --version to check the version`（常为英文） | `运行 node --version 检查 Node 版本` |
| 报错时 | 可能只贴英文报错原文 | 保留关键原文 + 中文解读：原因 / 影响 / 下一步 |
| 多步骤交付 | 汇报随意，验证与否常说不清 | 先给状态，再按需列改动文件、验证结果、遗留事项 |
| 阶段进度 / 最终回复 | 本来就跟随用户语言，多为中文 | 同样中文，但语言与格式被钉住，长任务不易漂移 |

> 上表为示意效果；这是提示词软约束，实际表现取决于模型（见「限制」）。下方截图为同一任务装插件前/后的真实对照。

### 工具说明

| 装插件前 | 装插件后 |
| --- | --- |
| <img src="assets/before-1-tool.png" width="420" alt="装插件前：工具说明为英文"> | <img src="assets/after-1-tool.png" width="420" alt="装插件后：工具说明为中文"> |

### 错误解读

| 装插件前 | 装插件后 |
| --- | --- |
| <img src="assets/before-2-error.png" width="420" alt="装插件前：报错解读"> | <img src="assets/after-2-error.png" width="420" alt="装插件后：中文错误解读"> |

### 交付汇报

| 装插件前 | 装插件后 |
| --- | --- |
| <img src="assets/before-3-report.png" width="420" alt="装插件前：交付汇报"> | <img src="assets/after-3-report.png" width="420" alt="装插件后：交付汇报"> |

## 兼容版本

- **声明兼容**：DSH `>=0.3.0-rc.3 <0.5.0`（`package.json` 的 `engines.dsh`），覆盖 0.3.0-rc.3 与 0.4.0-rc.1。
- 0.4 的相关变更（Cordis 服务键改冒号、严格 schema 校验）已做防御式适配；0.4 桌面端实测仍建议先在测试 profile 验证配置页与 `/language` 卡片。

## 安装与卸载

从 GitHub 安装（推荐）：

```sh
dsh plugin --profile web add github:yut-cyber/dsh-interaction-language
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

默认启用、简体中文、防漂移每 20 步，不改任何配置即可用。设置只有三项：总开关、全局语言、防漂移提醒间隔。工具描述、进度汇报与最终回复统一跟随全局语言，不再分通道设置（旧版 `channels` 配置会被忽略）。

需要切换时，四种方式任选其一：

- **`/language` 菜单**：在聊天里输入 `/language` 弹出菜单点选（当前值带 ✓（当前）标注；全局语言、启停交互语言、防漂移 0/10/20/50 步、恢复默认，恢复默认有二次确认）
- **`/language` 命令**：`/language zh-TW` 改全局语言、`/language reminder=10` 改防漂移间隔、`/language on|off` 启停、`/language reset` 恢复默认（需再确认，命令名只支持小写英文）。旧名 `/zh` 保留为兼容别名，调用时会提示已迁移至 `/language`
- **插件页**：打开 DSH「插件」页 → 本插件那一行 →「配置」，改完即时生效
- **yaml 配置**：改 profile 里该行的 `config`（等价写法）：

```yaml
config:
  enabled: true
  # 全局语言：zh-CN（简体中文，默认）/ zh-TW（繁體中文）/ en（English）
  # / ja（日本語）/ ko（한국어）/ es（Español）/ fr（Français）/ de（Deutsch）
  # / pt（Português）/ ru（Русский）
  # / auto（跟随用户最近一条消息的主要语言，无法判断时用简体中文）。
  language: zh-CN
  # 防漂移提醒间隔（步）：每 N 步重发一次语言提醒，0 关闭。
  reminderEverySteps: 20
```

- 用户在当前会话明确指定的语言优先级高于配置，之后改口以最新指定为准。
- 进度汇报带固定格式：多步骤或长任务按需包含「阶段 / 已完成 / 当前 / 下一步 / 阻塞」五项（已完成只写已确认事实，阻塞没有就省略）；短任务一句话说清，不凑模板。模板字段名随全局语言走，不用单独设置。
- 配置写错（未知配置项、语言值不在可选范围内）会直接报错并写明可选值，不会静默失效；旧版 `channels` 配置除外，它会被兼容忽略。

## 关闭注入

在「插件」的「已安装插件」中找到「交互语言」，关闭启用开关。也可以把插件自身的 `cordis.patch.yml` 中 `config.enabled` 改为 `false`，重新加载插件或重启 Web 服务；此时插件仍显示启用，但不注入指令。恢复为 `true` 可重新开启注入。不需要修改任何 preset。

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
