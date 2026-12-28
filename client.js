/**
 * dsh-zh-interaction 浏览器半体：插件页 → 本插件行 →「配置」表单。
 *
 * 宿主只把 Config 里 .volatile() 字段投影成表单数据，不会自动画页面；
 * 「配置」按钮出现的条件是这里向 plugins.row.config 注册 key =
 * `dsh-zh-interaction#dsh-zh-interaction`（包名#行id）。
 * 读写只走宿主给的 form.state / form.mutate，不联网、不开路由、不读会话内容。
 */
window.__ModuleLoader__.load({
  id: "dsh-zh-interaction",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
    const React = require("react");
    const h = React.createElement;
    const NS = "dsh-zh-interaction";
    const ROW_KEY = "dsh-zh-interaction#dsh-zh-interaction";

    // 工具感列表：首屏直接是设置项，无装饰横幅。浅蓝强调 + 强对比文字，
    // 底色/边框走宿主变量适配深浅主题，强调色固定浅蓝（不用深蓝）。
    const CSS = [
      ".dzi-card{--dzi-accent:#1f7fd6;--dzi-accent-strong:#0b5cad;--dzi-accent-soft:rgba(86,165,245,.16);--dzi-border:var(--dsw-alias-border-l4,rgba(86,165,245,.35));display:flex;flex-direction:column;font-size:13px;color:var(--dsw-alias-label-primary);border:1px solid var(--dzi-border);border-radius:12px;overflow:hidden;background:var(--dsw-alias-bg-layer-2,transparent)}",
      ".dzi-cmd{gap:10px;padding:14px}",
      ".dzi-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;background:var(--dzi-accent-soft)}",
      ".dzi-title{font-size:14px;font-weight:700;line-height:1.35}",
      ".dzi-subtitle{margin-top:2px;font-size:12px;line-height:1.45;color:var(--dsw-alias-label-secondary)}",
      ".dzi-pill{flex:none;padding:3px 10px;border:1px solid var(--dzi-accent);border-radius:999px;background:var(--dsw-alias-bg-layer-2,#fff);color:var(--dzi-accent-strong);font-size:12px;font-weight:600;white-space:nowrap}",
      ".dzi-pill[data-on=false]{border-color:var(--dzi-border);color:var(--dsw-alias-label-secondary)}",
      ".dzi-list{display:flex;flex-direction:column}",
      ".dzi-item{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px 16px;padding:12px 14px;border-top:1px solid var(--dzi-border)}",
      ".dzi-item:first-child{border-top:0}",
      ".dzi-text{flex:1 1 180px;min-width:0}",
      ".dzi-name{font-weight:600;line-height:1.4}",
      ".dzi-desc{margin-top:2px;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-secondary)}",
      ".dzi-row{display:flex;align-items:center;gap:10px}",
      ".dzi-label{flex:1;color:var(--dsw-alias-label-secondary)}",
      ".dzi-seg{display:inline-flex;flex-wrap:wrap;gap:2px;padding:3px;border:1px solid var(--dzi-border);border-radius:9px;background:var(--dzi-accent-soft)}",
      ".dzi-seg button{border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-primary);padding:5px 11px;font-size:12px;line-height:1.3;cursor:pointer}",
      ".dzi-seg button:hover:not(:disabled){background:rgba(86,165,245,.22)}",
      ".dzi-seg button[aria-pressed=true]{background:var(--dzi-accent);color:#fff;font-weight:600;box-shadow:0 1px 3px rgba(31,127,214,.45)}",
      ".dzi-seg button:disabled{opacity:.5;cursor:default}",
      ".dzi-switch{position:relative;flex:none;width:42px;height:24px;padding:0;border:1px solid var(--dzi-border);border-radius:999px;background:var(--dsw-alias-bg-layer-3,rgba(128,128,128,.25));cursor:pointer;transition:background .15s}",
      ".dzi-switch span{position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .15s}",
      ".dzi-switch[aria-checked=true]{background:var(--dzi-accent);border-color:var(--dzi-accent)}",
      ".dzi-switch[aria-checked=true] span{transform:translateX(18px)}",
      ".dzi-switch:disabled{opacity:.5;cursor:default}",
      ".dzi-foot{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px 16px;padding:10px 14px;border-top:1px solid var(--dzi-border)}",
      ".dzi-note{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5}",
      ".dzi-error{padding:10px 14px;background:rgba(220,60,60,.1);color:var(--dsw-alias-state-error-primary,#c0392b);font-size:12px;line-height:1.5}",
      ".dzi-alert{padding:10px 14px;background:var(--dzi-accent-soft);color:var(--dsw-alias-label-primary);font-size:12px;line-height:1.5}",
      ".dzi-btns{display:flex;flex-wrap:wrap;gap:6px}",
      ".dzi-btn{background:transparent;color:var(--dzi-accent-strong);border:1px solid var(--dzi-accent);border-radius:8px;padding:5px 12px;font-size:12px;font-weight:600;cursor:pointer}",
      ".dzi-btn:hover:not(:disabled){background:var(--dzi-accent-soft)}",
      ".dzi-btn[aria-pressed=true]{background:var(--dzi-accent);color:#fff}",
      ".dzi-btn:disabled{opacity:.5;cursor:default}",
      ".dzi-card button:focus-visible{outline:2px solid var(--dzi-accent);outline-offset:2px}",
    ].join("");
    let cssInjected = false;
    function injectCss() {
      if (cssInjected || typeof document === "undefined") return;
      cssInjected = true;
      const style = document.createElement("style");
      style.setAttribute("data-dsh-zh-interaction", "");
      style.textContent = CSS;
      document.head.appendChild(style);
    }

    const zh = {
      title: "交互语言",
      summary: "总开关与全局语言（工具描述、进度、回复统一跟随）",
      enabled: "启用交互语言",
      enabledDesc: "关闭后不再注入语言要求",
      language: "全局语言",
      languageDesc: "工具描述、进度与回复统一使用",
      reminder: "防漂移提醒",
      reminderDesc: "长会话中每隔 N 步重申语言要求",
      reminderOff: "关闭",
      reminderEvery: "每 {n} 步",
      current: "当前",
      on: "已启用",
      off: "已停用",
      reset: "恢复默认",
      resetConfirm: "确认恢复默认？将恢复为启用、简体中文、防漂移每 20 步。",
      resetYes: "确认恢复默认",
      cancel: "取消",
      loading: "正在读取配置…",
      unavailable: "配置不可用（宿主未提供设置服务）。",
      readOnly: "当前部署是只读的，无法修改。",
      failed: "写入失败：{message}",
      note: "改完即时生效，无需重启。用户在会话里明确指定的语言优先于这里。",
    };
    const en = {
      title: "Interaction Language",
      summary: "Master switch and global language for all visible output",
      enabled: "Enable interaction language",
      enabledDesc: "When off, no language instruction is injected",
      language: "Global language",
      languageDesc: "Used for tool descriptions, progress, and replies",
      reminder: "Anti-drift reminder",
      reminderDesc: "Restate the language requirement every N steps",
      reminderOff: "Off",
      reminderEvery: "Every {n} steps",
      current: "current",
      on: "Enabled",
      off: "Disabled",
      reset: "Restore defaults",
      resetConfirm: "Restore defaults? Enabled, Simplified Chinese, reminder every 20 steps.",
      resetYes: "Restore defaults",
      cancel: "Cancel",
      loading: "Reading configuration…",
      unavailable: "Configuration is unavailable (no settings service).",
      readOnly: "This deployment is read-only.",
      failed: "Write failed: {message}",
      note: "Changes apply immediately. A language the user specifies in-session wins.",
    };

    const LANGS = ["zh-CN", "zh-TW", "en", "ja", "ko", "es", "fr", "de", "pt", "ru", "auto"];
    const REMINDERS = [0, 10, 20, 50]; // 菜单/配置页只提供这四档；配置文件可写任意非负整数
    const DEFAULTS = { enabled: true, language: "zh-CN", reminderEverySteps: 20 };
    const LANG_NAME = { "zh-CN": "简体中文", "zh-TW": "繁體中文", en: "English", ja: "日本語", ko: "한국어", es: "Español", fr: "Français", de: "Deutsch", pt: "Português", ru: "Русский", auto: "跟随用户" };
    // 当前值标注统一格式：✓ 前缀 +（当前）后缀，不标（默认）。
    function mark(label, active, word) {
      return active ? "✓ " + label + "（" + (word || "当前") + "）" : label;
    }
    // popup 打开时宿主不给当前值：优先向设置服务读本插件自己的配置，
    // 读不到时用最近一次从配置页/命令卡片/菜单选择得知的状态（初值即默认配置）。
    let lastKnown = { ...DEFAULTS };
    function rememberState(patch) {
      if (!patch || typeof patch !== "object") return;
      if (typeof patch.enabled === "boolean") lastKnown.enabled = patch.enabled;
      if (LANGS.includes(patch.language)) lastKnown.language = patch.language;
      const r = patch.reminderEverySteps !== undefined ? patch.reminderEverySteps : patch.reminder;
      if (Number.isInteger(r) && r >= 0) lastKnown.reminderEverySteps = r;
    }
    function normalizeState(cand, depth) {
      if (!cand || typeof cand !== "object" || (depth || 0) > 4) return null;
      if (typeof cand.enabled === "boolean" || LANGS.includes(cand.language) || Number.isInteger(cand.reminderEverySteps)) {
        const out = {};
        if (typeof cand.enabled === "boolean") out.enabled = cand.enabled;
        if (LANGS.includes(cand.language)) out.language = cand.language;
        if (Number.isInteger(cand.reminderEverySteps)) out.reminderEverySteps = cand.reminderEverySteps;
        return out;
      }
      for (const key of ["value", "state", "descriptor", "form", NS, ROW_KEY]) {
        const found = normalizeState(cand[key], (depth || 0) + 1);
        if (found) return found;
      }
      return null;
    }
    // Cordis ctx 是代理：未在 inject 声明的服务，ctx.get 和直接属性访问
    // ctx[key] 都会抛 "cannot get property ... without inject"（0.4 桌面端
    // 实测菜单崩溃）。所有服务获取必须走这里，两种读法都包 try/catch；
    // 也不把 settingsScope 等猜测服务加进 exports.inject——0.3 若无此服务，
    // fiber 会 pending 永不激活。读不到就降级用 lastKnown，菜单不能崩。
    function safeService(key) {
      try {
        if (hostCtx && typeof hostCtx.get === "function") {
          const v = hostCtx.get(key);
          if (v) return v;
        }
      } catch { /* 未声明/未就绪，换直接属性读法 */ }
      try { return (hostCtx && hostCtx[key]) || null; } catch { return null; }
    }
    async function readCurrentState() {
      try {
      for (const key of ["settingsScope", "configForms", "settings"]) {
        const svc = safeService(key);
        if (!svc || typeof svc !== "object") continue;
        const direct = normalizeState(svc.value !== undefined ? svc : null);
        if (direct) { rememberState(direct); return lastKnown; }
        for (const method of ["get", "descriptor", "read"]) {
          if (typeof svc[method] !== "function") continue;
          for (const arg of [NS, ROW_KEY]) {
            try {
              const found = normalizeState(await svc[method](arg));
              if (found) { rememberState(found); return lastKnown; }
            } catch { /* 换下一种读法 */ }
          }
        }
      }
      } catch { /* 读当前值失败只降级标注，绝不让菜单崩 */ }
      return lastKnown;
    }

    function Card(props) {
      const t = typeof props.t === "function" ? props.t : (k) => k;
      const form = props.form;
      const state = form === undefined ? undefined : form.state;
      const [failure, setFailure] = React.useState(null);
      const [busy, setBusy] = React.useState(false);
      const [confirmReset, setConfirmReset] = React.useState(false);

      if (props.view === "summary") return h("span", { className: "dzi-note" }, t("summary"));
      if (state === undefined) return h("div", { className: "dzi-card dzi-cmd" }, h("div", { className: "dzi-note" }, t("unavailable")));
      if (state.status === "loading") return h("div", { className: "dzi-card dzi-cmd" }, h("div", { className: "dzi-note" }, t("loading")));

      // 旧配置里的 channels 直接忽略：三通道已移除，统一跟随全局语言。
      const value = state.value && typeof state.value === "object" ? state.value : {};
      const writable = state.writable === true && typeof state.revision === "number" && !busy;
      const reminder = Number.isInteger(value.reminderEverySteps) ? value.reminderEverySteps : DEFAULTS.reminderEverySteps;
      // 配置文件写了四档之外的间隔时，把当前值也列出来，避免下拉显示与实际不符。
      const reminderChoices = REMINDERS.includes(reminder) ? REMINDERS : [...REMINDERS, reminder].sort((a, b) => a - b);
      const currentLanguage = LANGS.includes(value.language) ? value.language : DEFAULTS.language;
      rememberState({ enabled: value.enabled !== false, language: currentLanguage, reminderEverySteps: reminder });

      const writeOps = (ops) => {
        setBusy(true);
        Promise.resolve(form.mutate(ops, state.revision))
          .then((ok) => { if (ok === false) setFailure(t("failed", { message: "rejected" })); else setFailure(null); })
          .catch((e) => setFailure(t("failed", { message: e instanceof Error ? e.message : String(e) })))
          .then(() => { setBusy(false); setConfirmReset(false); });
      };
      const write = (path, v) => writeOps([{ op: "set", path, value: v }]);

      const enabled = value.enabled !== false;
      // 分段选择：选项首屏全可见、当前项浅蓝实心 + ✓（当前），不用下拉藏选项。
      const seg = (options, current, onPick) => h("div", { className: "dzi-seg", role: "group" },
        options.map(([v, label]) => h("button", {
          key: String(v), type: "button", disabled: !writable,
          "aria-pressed": v === current, onClick: () => { if (v !== current) onPick(v); },
        }, mark(label, v === current, t("current")))));
      const item = (name, desc, control) => h("div", { className: "dzi-item" },
        h("div", { className: "dzi-text" },
          h("div", { className: "dzi-name" }, name),
          h("div", { className: "dzi-desc" }, desc)),
        control);

      return h("div", { className: "dzi-card" },
        h("div", { className: "dzi-head" },
          h("div", null,
            h("div", { className: "dzi-title" }, t("title")),
            h("div", { className: "dzi-subtitle" }, t("summary"))),
          h("span", { className: "dzi-pill", "data-on": String(enabled) },
            "✓ " + t("current") + "：" + t(enabled ? "on" : "off") + " · " + LANG_NAME[currentLanguage])),
        failure === null ? null : h("div", { className: "dzi-error" }, failure),
        state.writable === true ? null : h("div", { className: "dzi-alert" }, t("readOnly")),
        h("div", { className: "dzi-list" },
          item(t("enabled"), t("enabledDesc"),
            h("button", {
              type: "button", className: "dzi-switch", role: "switch",
              "aria-checked": enabled, "aria-label": t("enabled"), disabled: !writable,
              onClick: () => write(["enabled"], !enabled),
            }, h("span", null))),
          item(t("language"), t("languageDesc"),
            seg(LANGS.map((l) => [l, LANG_NAME[l]]), currentLanguage, (v) => write(["language"], v))),
          item(t("reminder"), t("reminderDesc"),
            seg(reminderChoices.map((n) => [n, n === 0 ? t("reminderOff") : t("reminderEvery", { n })]),
              reminder, (v) => write(["reminderEverySteps"], v)))),
        // 恢复默认二次确认：先点「恢复默认」出确认行，再点确认才写入三项默认值。
        h("div", { className: "dzi-foot" },
          h("div", { className: "dzi-note" }, confirmReset ? t("resetConfirm") : t("note")),
          confirmReset
            ? h("span", { className: "dzi-btns" },
                h("button", {
                  type: "button", className: "dzi-btn", disabled: !writable,
                  onClick: () => writeOps([
                    { op: "set", path: ["enabled"], value: DEFAULTS.enabled },
                    { op: "set", path: ["language"], value: DEFAULTS.language },
                    { op: "set", path: ["reminderEverySteps"], value: DEFAULTS.reminderEverySteps },
                  ]),
                }, t("resetYes")),
                h("button", {
                  type: "button", className: "dzi-btn", disabled: busy,
                  onClick: () => setConfirmReset(false),
                }, t("cancel")))
            : h("button", {
                type: "button", className: "dzi-btn", disabled: !writable,
                onClick: () => setConfirmReset(true),
              }, t("reset"))));
    }

    // /language 命令卡片（/zh 别名同卡）：宿主 CommandResult 只有 text，没有按钮字段；按钮靠客户端
    // conversation.chat.commandview 槽（按命令名 keyed 分发）自己渲染，
    // 点击经 remote.commands.execute 回到宿主 /language handler 修改配置。
    // 只解析本命令自己的结果文本，不读会话内容、不联网。
    let hostCtx = null;
    const LANG_LABEL = { "zh-CN": "简体", "zh-TW": "繁體", en: "English", ja: "日本語", ko: "한국어", es: "Español", fr: "Français", de: "Deutsch", pt: "Português", ru: "Русский", auto: "跟随用户" };
    function parseLanguageState(text) {
      if (typeof text !== "string") return null;
      const lang = text.match(/全局语言[= ]\s*(zh-CN|zh-TW|en|ja|ko|es|fr|de|pt|ru|auto)/);
      if (!lang) return null;
      const rem = text.match(/防漂移提醒：(已关闭|每\s*(\d+)\s*步)/);
      return {
        enabled: !/已停用|启用=false/.test(text),
        language: lang[1],
        reminder: rem ? (rem[1] === "已关闭" ? 0 : Number(rem[2])) : DEFAULTS.reminderEverySteps,
        // 宿主对裸 reset 只回确认提示；卡片据此出确认/取消按钮（二次确认）。
        pendingReset: /⚠️ 确认恢复默认/.test(text),
        // 经旧名 /zh 调用时宿主在结果前加迁移提示，卡片里也明示一次。
        migrated: /已迁移至 \/language/.test(text),
      };
    }
    function nodeText(node) {
      if (!node || typeof node !== "object") return "";
      const cands = [node.text, node.outcome && node.outcome.text, node.result && node.result.text,
        node.done && node.done.text, node.data && node.data.text];
      return cands.find((v) => typeof v === "string") || "";
    }
    function LanguageCommandCard(props) {
      const node = props.node || props.data || {};
      const [overrideText, setOverrideText] = React.useState(null);
      const [busy, setBusy] = React.useState(false);
      const [failure, setFailure] = React.useState(null);
      const state = parseLanguageState(overrideText || nodeText(node));
      if (!state) return h("div", { className: "dzi-note" }, nodeText(node) || "交互语言");
      const sessionId = props.sessionId || node.sessionId;
      // remote 必须在 exports.inject 里声明，未注入时 ctx.get 可能抛错，
      // 渲染期抛错会被宿主错误边界吞掉，表现为命令回车没反应。故双重防护。
      // 0.4 关联服务键改 ':' 分隔（remote:commands），旧 '.' 写法经兼容桥仍可加载；
      // inject 保留旧写法以同时兼容 0.3，运行时再多路防御式获取。
      let remote = safeService("remote");
      if (remote && !remote.commands) {
        const cmds = safeService("remote:commands") || safeService("remote.commands");
        if (cmds) remote = Object.assign({}, remote, { commands: cmds.execute ? cmds : cmds.commands });
      }
      const canRun = !busy && sessionId && remote && remote.commands && typeof remote.commands.execute === "function";
      const run = (arg) => {
        if (!canRun) return;
        setBusy(true); setFailure(null);
        Promise.resolve(remote.commands.execute(sessionId, "/language " + arg, []))
          .then((res) => {
            const result = res && res.ok === true ? (res.value && (res.value.result || res.value)) : (res && (res.result || res));
            if (result && typeof result.text === "string") setOverrideText(result.text);
            else setFailure("修改失败，请改用输入 /language " + arg);
          })
          .catch(() => setFailure("修改失败，请改用输入 /language " + arg))
          .then(() => setBusy(false));
      };
      rememberState(state);
      const btn = (label, arg, active) => h("button", {
        key: arg, type: "button", className: "dzi-btn", disabled: !canRun,
        "aria-pressed": active === true, onClick: () => run(arg),
      }, mark(label, active === true));
      const reminderBtn = (n) => btn(n === 0 ? "关闭" : "每 " + n + " 步", "reminder=" + n, state.reminder === n);
      const migratedNote = state.migrated
        ? h("div", { className: "dzi-note" }, "ℹ️ /zh 已迁移至 /language，下次请用 /language。")
        : null;
      if (state.pendingReset) {
        return h("div", { className: "dzi-card dzi-cmd" },
          h("span", { className: "dzi-title" }, "⚠️ 确认恢复默认？"),
          migratedNote,
          failure === null ? null : h("div", { className: "dzi-error" }, failure),
          h("div", { className: "dzi-note" }, "将恢复为启用、简体中文、防漂移每 20 步，当前设置会被覆盖。"),
          h("div", { className: "dzi-btns" },
            btn("确认恢复默认", "reset confirm", false),
            btn("取消", "status", false)),
          canRun || busy ? null : h("div", { className: "dzi-note" }, "按钮不可用时可输入 /language reset confirm 确认，/language status 取消。"));
      }
      return h("div", { className: "dzi-card dzi-cmd" },
        h("span", { className: "dzi-title" }, "🌐 交互语言 " + (state.enabled ? "✅ 已启用" : "⏸️ 已停用")),
        migratedNote,
        failure === null ? null : h("div", { className: "dzi-error" }, failure),
        h("div", { className: "dzi-row" },
          h("span", { className: "dzi-label" }, "全局语言"),
          h("span", { className: "dzi-btns" }, LANGS.map((l) => btn(LANG_LABEL[l], l, state.language === l)))),
        h("div", { className: "dzi-row" },
          h("span", { className: "dzi-label" }, "防漂移提醒"),
          h("span", { className: "dzi-btns" }, REMINDERS.map(reminderBtn))),
        h("div", { className: "dzi-btns" },
          btn("启用交互语言", "on", state.enabled),
          btn("停用交互语言", "off", !state.enabled),
          btn("恢复默认", "reset", false)),
        canRun || busy ? null : h("div", { className: "dzi-note" }, "按钮不可用时可输入 /language en、/language reminder=10 等命令修改。"));
    }

    // 真错误边界：try/catch 包 createElement 抓不到渲染期抛错，而宿主 keyed
    // 槽的条目一崩就 abdicate 成空锚点、连 GenericCommandCard fallback 都不出
    //（0.4 桌面端实测命令回车消失）。边界内崩溃改为显示结果文本。
    class LanguageCardBoundary extends React.Component {
      constructor(props) { super(props); this.state = { failed: false }; }
      static getDerivedStateFromError() { return { failed: true }; }
      componentDidCatch() {}
      render() {
        if (this.state.failed) {
          return h("div", { className: "dzi-note" },
            nodeText(this.props.node || {}) || "交互语言：输入 /language en 等命令修改。");
        }
        return h(LanguageCommandCard, this.props);
      }
    }

    function remoteCommands() {
      const remote = safeService("remote");
      if (remote && remote.commands && typeof remote.commands.execute === "function") return remote.commands;
      const cmds = safeService("remote:commands") || safeService("remote.commands");
      if (cmds && typeof cmds.execute === "function") return cmds;
      if (cmds && cmds.commands && typeof cmds.commands.execute === "function") return cmds.commands;
      return null;
    }

    function apply(ctx) {
      hostCtx = ctx;
      injectCss();
      // 任一槽/服务在某个宿主版本缺失或改名时，只降级对应 UI，不拖垮整个客户端半体。
      const guard = (fn) => { try { return fn(); } catch { return undefined; } };
      // 与已验证插件 dsh-mcp-ctl 同构：exports.inject 只声明 remote 两项，
      // slots/locale 用 ctx.inject 等就绪，避免 fiber 因可选服务 pending 而永不激活。
      guard(() => ctx.inject(["slots", "locale"], (scope) => {
        guard(() => scope.effect(() => scope.locale.register(NS, { zh, en }), "dsh-zh-interaction: copy dictionaries"));
        guard(() => scope.slots.inject("plugins.row.config", () =>
          scope.slots.register({ name: "plugins.row.config", key: ROW_KEY, locale: NS }, Card)));
        // key 必须是命令名（宿主按 command.name 分发），不是插件名；
        // /language 与旧名 /zh 都注册同一张卡。 不声明 locale：卡片不用 t，
        // 少一个渲染期装配失败点。
        guard(() => scope.slots.inject("conversation.chat.commandview", () => {
          scope.slots.register({ name: "conversation.chat.commandview", key: "language" }, LanguageCardBoundary);
          scope.slots.register({ name: "conversation.chat.commandview", key: "zh" }, LanguageCardBoundary);
        }));
      }));
      // 0.4 的 commandUi.decorate：裸 /language（及旧名 /zh）回车直接弹选项，不依赖 transcript 卡片
      //（新会话里命令节点可能不在当前视图）。0.3 无此服务时子 fiber pending，无副作用。
      guard(() => ctx.inject(["commandUi"], (scope) => {
        if (!scope.commandUi || typeof scope.commandUi.decorate !== "function") return;
        // SelectOption.group 是 { name, label }（dsh-client-commands 类型定义）；
        // 恢复默认带原生 confirmation 风险门，确认后才 onSelect 发 reset confirm。
        const opt = (id, label, group, extra) => Object.assign({ id, label, group: { name: group, label: group } }, extra);
        const popupSpec = (placeholder) => ({
          available: () => true,
          ui: {
            kind: "popupSelect",
            searchLabels: () => ({ placeholder, empty: "无匹配选项", noResults: "无匹配选项" }),
            options: async () => {
              const cur = await readCurrentState();
              const curOpt = (id, label, group, active, extra) =>
                opt(id, mark(label, active), group, active ? { ...extra, active: true } : extra);
              return [
              curOpt("zh-CN", "全局语言：简体中文", "全局语言", cur.language === "zh-CN"),
              curOpt("zh-TW", "全局语言：繁體中文", "全局语言", cur.language === "zh-TW"),
              curOpt("en", "全局语言：English", "全局语言", cur.language === "en"),
              curOpt("ja", "全局语言：日本語", "全局语言", cur.language === "ja"),
              curOpt("ko", "全局语言：한국어", "全局语言", cur.language === "ko"),
              curOpt("es", "全局语言：Español", "全局语言", cur.language === "es"),
              curOpt("fr", "全局语言：Français", "全局语言", cur.language === "fr"),
              curOpt("de", "全局语言：Deutsch", "全局语言", cur.language === "de"),
              curOpt("pt", "全局语言：Português", "全局语言", cur.language === "pt"),
              curOpt("ru", "全局语言：Русский", "全局语言", cur.language === "ru"),
              curOpt("auto", "全局语言：跟随用户", "全局语言", cur.language === "auto"),
              curOpt("on", "启用交互语言", "开关", cur.enabled),
              curOpt("off", "停用交互语言", "开关", !cur.enabled),
              curOpt("reminder=0", "防漂移提醒：关闭", "防漂移提醒", cur.reminderEverySteps === 0),
              curOpt("reminder=10", "防漂移提醒：每 10 步", "防漂移提醒", cur.reminderEverySteps === 10),
              curOpt("reminder=20", "防漂移提醒：每 20 步", "防漂移提醒", cur.reminderEverySteps === 20),
              curOpt("reminder=50", "防漂移提醒：每 50 步", "防漂移提醒", cur.reminderEverySteps === 50),
              opt("reset confirm", "恢复默认设置", "恢复默认", {
                detail: "启用 · 简体中文 · 防漂移每 20 步",
                confirmation: {
                  title: "恢复默认设置？",
                  description: "将恢复为启用、简体中文、防漂移每 20 步，当前设置会被覆盖。",
                  acknowledgeLabel: "我知道当前设置会被覆盖",
                  cancelLabel: "取消",
                  confirmLabel: "恢复默认",
                },
              }),
              ];
            },
            onSelect: async (option, session) => {
              const cmds = remoteCommands();
              const sessionId = session && (session.sessionId || session.id);
              let parsed = null;
              if (cmds && sessionId) {
                const res = await cmds.execute(sessionId, "/language " + option.id, []);
                const result = res && res.ok === true ? (res.value && (res.value.result || res.value)) : (res && (res.result || res));
                parsed = result && typeof result.text === "string" ? parseLanguageState(result.text) : null;
              }
              // 记下新状态，下次打开菜单 ✓（当前）跟得上；拿不到结果文本时按所选项推算。
              if (parsed) rememberState(parsed);
              else if (LANGS.includes(option.id)) rememberState({ language: option.id });
              else if (option.id === "on" || option.id === "off") rememberState({ enabled: option.id === "on" });
              else if (option.id.startsWith("reminder=")) rememberState({ reminderEverySteps: Number(option.id.slice(9)) });
              else if (option.id === "reset confirm") rememberState({ ...DEFAULTS });
            },
          },
        });
        guard(() => scope.effect(() => scope.commandUi.decorate(
          { name: "language", ...popupSpec("选择交互语言设置") }),
          "dsh-zh-interaction: /language popup"));
        // 旧名 /zh 同样弹菜单，占位文案提示迁移；点选后走 /language 执行。
        guard(() => scope.effect(() => scope.commandUi.decorate(
          { name: "zh", ...popupSpec("已迁移至 /language · 选择交互语言设置") }),
          "dsh-zh-interaction: /zh alias popup"));
      }));
    }

    exports.apply = apply;
    exports.inject = ["remote", "remote.commands"]; // 0.4 改冒号键，旧写法经兼容桥加载；勿同时声明 remote:commands，0.3 无此服务会卡加载
    exports.name = NS;
    return module.exports;
  },
});
