<p align="center">
  <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.md">简体中文</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.en.md">English</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ja.md">日本語</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ko.md">한국어</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.es.md">Español</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.fr.md">Français</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.de.md">Deutsch</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.pt.md">Português</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ru.md">Русский</a>

</p>

<p align="center">
  <img src="assets/banner.webp" alt="dsh-interaction-language — Interaction Language" width="100%">
</p>

![Keep your agent speaking your language](assets/promo.png)

<p align="center">
  <img src="https://img.shields.io/badge/DSH-0.3%20%2F%200.4%20%E5%8F%8C%E7%89%88%E6%9C%AC-4c86c5" alt="DSH 0.3 / 0.4 dual-version support">
  <img src="https://img.shields.io/badge/version-0.3.14-4c86c5" alt="version 0.3.14">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="License MIT">
  <img src="https://img.shields.io/badge/%E7%B1%BB%E5%9E%8B-DSH%20%E6%8F%92%E4%BB%B6-lightblue" alt="DSH plugin">
</p>

# Interaction Language (dsh-interaction-language)

**Make the DSH Agent's tool activity and reports use the language you choose** — 简体中文 / 繁體中文 / English / 日本語 / 한국어 / Español / Français / Deutsch / Português / Русский / follow the user (Simplified Chinese by default). DSH users are all over the world, so the interaction language is not limited to Chinese — zh is the starting point, not the ceiling. To be upfront: progress updates and final replies already tend to follow the user's language (ask in Chinese, and it will most likely answer in Chinese); that is not the plugin's doing. The plugin adds three things the model does not do reliably by default: it unifies tool-call descriptions into the selected language, explains errors in the selected language (cause / impact / next step), and standardizes delivery reports for multi-step tasks (status / changed files / verification results / remaining items). Commands, code, and output are kept as-is.

It adds interaction-language and reporting instructions to the Agent's runtime-context: tool-call descriptions (including PTC's `run_code.description`), error explanations, and delivery reports, and it also pins down the language and format of progress updates and final replies (to prevent drift on long tasks). The plugin does not read user content, access the network, or write files, and it does not modify presets, personas, or tool schemas. It does not trigger any extra model requests.

## Before and after

| Scenario | Not enabled (model default) | Enabled |
| --- | --- | --- |
| Tool-call description | `Run node --version to check the version` (often in English) | `运行 node --version 检查 Node 版本` (with Simplified Chinese selected) |
| When an error occurs | May paste only the original English error | Keeps the key original text + an explanation in the selected language: cause / impact / next step |
| Multi-step delivery | Reports are ad hoc; whether anything was verified is often unclear | Status first, then changed files, verification results, and remaining items as needed |
| Progress updates / final reply | Already follow the user's language | Same language, but the language and format are pinned down, so long tasks are less likely to drift |

> The table above is illustrative; this is a soft prompt-level constraint, and actual behavior depends on the model (see "Limitations"). The screenshots below are a real before/after comparison of the same task with and without the plugin.

### Tool descriptions

| Before installing the plugin | After installing the plugin |
| --- | --- |
| <img src="assets/before-1-tool.png" width="420" alt="Before installing the plugin: tool description in English"> | <img src="assets/after-1-tool.png" width="420" alt="After installing the plugin: tool description in Chinese"> |

### Error explanations

| Before installing the plugin | After installing the plugin |
| --- | --- |
| <img src="assets/before-2-error.png" width="420" alt="Before installing the plugin: error explanation"> | <img src="assets/after-2-error.png" width="420" alt="After installing the plugin: error explanation in Chinese"> |

### Delivery reports

| Before installing the plugin | After installing the plugin |
| --- | --- |
| <img src="assets/before-3-report.png" width="420" alt="Before installing the plugin: delivery report"> | <img src="assets/after-3-report.png" width="420" alt="After installing the plugin: delivery report"> |

## Compatible versions

- **Declared compatibility**: DSH `>=0.3.0-rc.3 <0.5.0` (`engines.dsh` in `package.json`), covering 0.3.0-rc.3 and 0.4.0-rc.1.
- The relevant 0.4 changes (Cordis service keys switching to colons, strict schema validation) have been handled defensively; on the 0.4 desktop app, it is still recommended to first verify the settings page and the `/language` card in a test profile.

## Installation and uninstallation

Install from GitHub (recommended):

```sh
dsh plugin --profile web add github:yut-cyber/dsh-interaction-language
```

Uninstall:

```sh
dsh plugin --profile web remove dsh-zh-interaction
```

For local development, you can also install by linking a local source directory (replace the path with your own clone location; if installed via a link, keep the source directory around — moving it requires reinstalling):

```sh
dsh plugin --profile web add "link:/path/to/dsh-zh-interaction"
```

The command has DSH update the plugin registration in the `web` profile, using the pnpm already installed on your machine.

## Configuration

Enabled by default, Simplified Chinese, anti-drift reminder every 20 steps — it works without changing any settings. There are only three settings: the master switch, the global language, and the anti-drift reminder interval. Tool descriptions, progress reports, and final replies all follow the global language; there are no longer per-channel settings (the old `channels` config is ignored).

When you need to change something, pick any of these four ways:

- **`/language` menu**: type `/language` in the chat to open a menu and click to select (the current value is marked with ✓ (current); global language, enable/disable interaction language, anti-drift every 0/10/20/50 steps, restore defaults — restoring defaults asks for confirmation)
- **`/language` command**: `/language zh-TW` changes the global language, `/language reminder=10` changes the anti-drift interval, `/language on|off` enables/disables, `/language reset` restores defaults (confirmation required; the command name only supports lowercase English). The old name `/zh` is kept as a compatibility alias and will prompt that it has migrated to `/language` when called
- **Plugin page**: open the DSH "Plugins" page → this plugin's row → "Configure"; changes take effect immediately
- **yaml config**: edit the `config` on that row in the profile (equivalent form):

```yaml
config:
  enabled: true
  # Global language: zh-CN (简体中文, default) / zh-TW (繁體中文) / en (English)
  # / ja (日本語) / ko (한국어) / es (Español) / fr (Français) / de (Deutsch)
  # / pt (Português) / ru (Русский)
  # / auto (follow the main language of the user's most recent message;
  # fall back to Simplified Chinese when it cannot be determined).
  language: zh-CN
  # Anti-drift reminder interval (steps): resend the language reminder
  # every N steps; 0 turns it off.
  reminderEverySteps: 20
```

- A language explicitly specified by the user in the current session takes precedence over the config; if they change their mind later, the latest specification wins.
- Progress reports have a fixed format: for multi-step or long tasks, include as needed the five items "Stage / Completed / Current / Next step / Blockers" (Completed only lists confirmed facts; omit Blockers if there are none); short tasks are covered in one sentence without forcing the template. Template field names follow the global language and need no separate setting.
- A miswritten config (unknown config keys, or a language value outside the allowed range) produces a direct error listing the allowed values instead of failing silently; the old `channels` config is the exception — it is ignored for compatibility.

## Disabling injection

Find "Interaction Language" under "Installed plugins" in "Plugins" and turn off its enable switch. Alternatively, set `config.enabled` to `false` in the plugin's own `cordis.patch.yml`, then reload the plugin or restart the Web service; in that state the plugin still shows as enabled but does not inject instructions. Setting it back to `true` re-enables injection. No preset needs to be modified.

## Self-test

1. After installing, confirm the plugin is enabled in "Plugins". If DSH prompts for a restart or the command-line install did not hot-load, restart the existing Web service and refresh the page. When starting a new session, select "Standard mode" in the Agent presets.
2. Send the following task, which does not specify a reply language:

   > Run `node --version`, `node -p 'process.platform'`, and `node -p 'process.arch'` in order, one tool call per command. Wait for each result before making the next call; do not batch them. After the second result, send a standalone progress update before the third call. Then report all three results without modifying any files.

3. Check that the text from `description` in the tool cards, the progress update, and the final reply are in Simplified Chinese; commands and output should be kept as-is. Open another session in "PTC mode" and rerun, requiring one `run_code` per command, and check the description on the outer call row. If you don't see "PTC mode", turn on "Show code work view" in "General settings".
4. Disable injection, open a new session, and retest. The model may already use Chinese on its own, so the output language alone cannot prove whether the switch took effect.

## Limitations

This is a soft prompt-level constraint; it does not change tools that have no `description` field, nor does it translate DSH's fixed headings. Scopes that disable the optional runtime-context (such as the built-in "Chat mode") do not receive these instructions. On long tasks the model may still drift; you can restate the requirement within the current task, or separately evaluate switching to an `agent/pre-step` reminder at the first step of each turn in the future. After uninstalling, nothing more is injected, but historical session records are not rewritten.

## License

[MIT](LICENSE)
