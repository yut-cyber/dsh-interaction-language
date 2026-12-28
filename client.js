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

    const CSS = [
      ".dzi-card{display:flex;flex-direction:column;gap:10px;font-size:13px;color:var(--dsw-alias-label-primary)}",
      ".dzi-title{font-weight:600}",
      ".dzi-row{display:flex;align-items:center;gap:10px}",
      ".dzi-label{flex:1;color:var(--dsw-alias-label-secondary)}",
      ".dzi-input{background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border:0.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-sm);padding:4px 8px;font-size:12px}",
      ".dzi-note{color:var(--dsw-alias-label-tertiary);line-height:1.5}",
      ".dzi-error{color:var(--dsw-alias-state-error-primary);line-height:1.5}",
      ".dzi-btns{display:flex;flex-wrap:wrap;gap:6px}",
      ".dzi-btn{background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border:0.5px solid var(--dsw-alias-border-l4);border-radius:999px;padding:3px 10px;font-size:12px;cursor:pointer}",
      ".dzi-btn[aria-pressed=true]{background:var(--dsw-alias-brand-primary,#4c86c5);color:#fff;border-color:transparent}",
      ".dzi-btn:disabled{opacity:.5;cursor:default}",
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
      title: "中文交互",
      summary: "工具描述、进度与最终回复的语言",
      enabled: "启用",
      language: "全局语言",
      toolDescription: "工具描述通道",
      progress: "进度汇报通道",
      finalReply: "最终回复通道",
      reminder: "防漂移提醒间隔（步，0 关闭）",
      follow: "跟随全局",
      off: "关闭",
      loading: "正在读取配置…",
      unavailable: "配置不可用（宿主未提供设置服务）。",
      readOnly: "当前部署是只读的，无法修改。",
      failed: "写入失败：{message}",
      note: "改完即时生效，无需重启。用户在会话里明确指定的语言优先于这里。",
    };
    const en = {
      title: "Chinese interaction",
      summary: "Language for tool descriptions, progress and final replies",
      enabled: "Enabled",
      language: "Global language",
      toolDescription: "Tool description channel",
      progress: "Progress channel",
      finalReply: "Final reply channel",
      reminder: "Anti-drift reminder interval (steps, 0 = off)",
      follow: "Follow global",
      off: "Off",
      loading: "Reading configuration…",
      unavailable: "Configuration is unavailable (no settings service).",
      readOnly: "This deployment is read-only.",
      failed: "Write failed: {message}",
      note: "Changes apply immediately. A language the user specifies in-session wins.",
    };

    const LANGS = ["zh-CN", "zh-TW", "en", "auto"];
    const encodeChannel = (v) => (v === false ? "off" : v === true || v === undefined ? "follow" : v);
    const decodeChannel = (v) => (v === "off" ? false : v === "follow" ? true : v);

    function Card(props) {
      const t = typeof props.t === "function" ? props.t : (k) => k;
      const form = props.form;
      const state = form === undefined ? undefined : form.state;
      const [failure, setFailure] = React.useState(null);
      const [busy, setBusy] = React.useState(false);

      if (props.view === "summary") return h("span", { className: "dzi-note" }, t("summary"));
      if (state === undefined) return h("div", { className: "dzi-card" }, h("div", { className: "dzi-note" }, t("unavailable")));
      if (state.status === "loading") return h("div", { className: "dzi-card" }, h("div", { className: "dzi-note" }, t("loading")));

      const value = state.value && typeof state.value === "object" ? state.value : {};
      const channels = value.channels && typeof value.channels === "object" ? value.channels : {};
      const writable = state.writable === true && typeof state.revision === "number" && !busy;

      const write = (path, v) => {
        setBusy(true);
        Promise.resolve(form.mutate([{ op: "set", path, value: v }], state.revision))
          .then((ok) => { if (ok === false) setFailure(t("failed", { message: "rejected" })); else setFailure(null); })
          .catch((e) => setFailure(t("failed", { message: e instanceof Error ? e.message : String(e) })))
          .then(() => setBusy(false));
      };

      const langOptions = LANGS.map((l) => h("option", { key: l, value: l }, l));
      const channelRow = (key) =>
        h("div", { className: "dzi-row", key },
          h("span", { className: "dzi-label" }, t(key)),
          h("select", {
            className: "dzi-input",
            disabled: !writable,
            value: encodeChannel(channels[key]),
            onChange: (e) => write(["channels", key], decodeChannel(e.target.value)),
          },
            h("option", { value: "follow" }, t("follow")),
            h("option", { value: "off" }, t("off")),
            langOptions));

      return h("div", { className: "dzi-card" },
        h("span", { className: "dzi-title" }, t("title")),
        failure === null ? null : h("div", { className: "dzi-error" }, failure),
        state.writable === true ? null : h("div", { className: "dzi-note" }, t("readOnly")),
        h("div", { className: "dzi-row" },
          h("span", { className: "dzi-label" }, t("enabled")),
          h("input", {
            type: "checkbox",
            disabled: !writable,
            checked: value.enabled !== false,
            onChange: (e) => write(["enabled"], e.target.checked),
          })),
        h("div", { className: "dzi-row" },
          h("span", { className: "dzi-label" }, t("language")),
          h("select", {
            className: "dzi-input",
            disabled: !writable,
            value: LANGS.includes(value.language) ? value.language : "zh-CN",
            onChange: (e) => write(["language"], e.target.value),
          }, langOptions)),
        channelRow("toolDescription"),
        channelRow("progress"),
        channelRow("finalReply"),
        h("div", { className: "dzi-row" },
          h("span", { className: "dzi-label" }, t("reminder")),
          h("input", {
            className: "dzi-input",
            type: "number",
            min: 0,
            step: 1,
            disabled: !writable,
            defaultValue: Number.isInteger(value.reminderEverySteps) ? value.reminderEverySteps : 20,
            key: String(state.revision),
            onBlur: (e) => {
              const n = Number(e.target.value);
              if (Number.isInteger(n) && n >= 0 && n !== value.reminderEverySteps) write(["reminderEverySteps"], n);
            },
          })),
        h("div", { className: "dzi-note" }, t("note")));
    }

    // /zh 命令卡片：宿主 CommandResult 只有 text，没有按钮字段；按钮靠客户端
    // conversation.chat.commandview 槽（按命令名 keyed 分发）自己渲染，
    // 点击经 remote.commands.execute 回到宿主 /zh handler 修改配置。
    // 只解析本命令自己的结果文本，不读会话内容、不联网。
    let hostCtx = null;
    const LANG_LABEL = { "zh-CN": "简体", "zh-TW": "繁體", en: "English", auto: "跟随用户" };
    function parseZhState(text) {
      if (typeof text !== "string") return null;
      const lang = text.match(/全局语言[= ]\s*(zh-CN|zh-TW|en|auto)/);
      if (!lang) return null;
      const ch = (label) => {
        const m = text.match(new RegExp(label + "[：=]\\s*(跟随全局|关闭|zh-CN|zh-TW|en|auto)"));
        return m ? (m[1] === "跟随全局" ? "follow" : m[1] === "关闭" ? "off" : m[1]) : "follow";
      };
      return {
        enabled: !/已停用|启用=false/.test(text),
        language: lang[1],
        tool: ch("工具描述"), progress: ch("进度(?:汇报)?"), reply: ch("最终回复"),
      };
    }
    function nodeText(node) {
      if (!node || typeof node !== "object") return "";
      const cands = [node.text, node.outcome && node.outcome.text, node.result && node.result.text,
        node.done && node.done.text, node.data && node.data.text];
      return cands.find((v) => typeof v === "string") || "";
    }
    function ZhCommandCard(props) {
      const node = props.node || props.data || {};
      const [overrideText, setOverrideText] = React.useState(null);
      const [busy, setBusy] = React.useState(false);
      const [failure, setFailure] = React.useState(null);
      const state = parseZhState(overrideText || nodeText(node));
      if (!state) return h("div", { className: "dzi-note" }, nodeText(node) || "中文交互");
      const sessionId = props.sessionId || node.sessionId;
      // remote 必须在 exports.inject 里声明，未注入时 ctx.get 可能抛错，
      // 渲染期抛错会被宿主错误边界吞掉，表现为 /zh 回车没反应。故双重防护。
      // 0.4 关联服务键改 ':' 分隔（remote:commands），旧 '.' 写法经兼容桥仍可加载；
      // inject 保留旧写法以同时兼容 0.3，运行时再多路防御式获取。
      let remote = null;
      const tryGet = (key) => { try { return hostCtx && typeof hostCtx.get === "function" ? hostCtx.get(key) : null; } catch { return null; } };
      remote = tryGet("remote") || (hostCtx && hostCtx.remote) || null;
      if (remote && !remote.commands) {
        const cmds = tryGet("remote:commands") || tryGet("remote.commands");
        if (cmds) remote = Object.assign({}, remote, { commands: cmds.execute ? cmds : cmds.commands });
      }
      const canRun = !busy && sessionId && remote && remote.commands && typeof remote.commands.execute === "function";
      const run = (arg) => {
        if (!canRun) return;
        setBusy(true); setFailure(null);
        Promise.resolve(remote.commands.execute(sessionId, "/zh " + arg, []))
          .then((res) => {
            const result = res && res.ok === true ? (res.value && (res.value.result || res.value)) : (res && (res.result || res));
            if (result && typeof result.text === "string") setOverrideText(result.text);
            else setFailure("修改失败，请改用输入 /zh " + arg);
          })
          .catch(() => setFailure("修改失败，请改用输入 /zh " + arg))
          .then(() => setBusy(false));
      };
      const btn = (label, arg, active) => h("button", {
        key: arg, type: "button", className: "dzi-btn", disabled: !canRun,
        "aria-pressed": active === true, onClick: () => run(arg),
      }, label);
      const channelRow = (label, alias, value) =>
        h("div", { className: "dzi-row", key: alias },
          h("span", { className: "dzi-label" }, label),
          h("span", { className: "dzi-btns" },
            btn("跟随", alias + "=follow", value === "follow"),
            btn("关闭", alias + "=off", value === "off"),
            LANGS.map((l) => btn(LANG_LABEL[l], alias + "=" + l, value === l))));
      return h("div", { className: "dzi-card" },
        h("span", { className: "dzi-title" }, "🌐 中文交互 " + (state.enabled ? "✅ 已启用" : "⏸️ 已停用")),
        failure === null ? null : h("div", { className: "dzi-error" }, failure),
        h("div", { className: "dzi-row" },
          h("span", { className: "dzi-label" }, "全局语言"),
          h("span", { className: "dzi-btns" }, LANGS.map((l) => btn(LANG_LABEL[l], l, state.language === l)))),
        channelRow("工具描述", "tool", state.tool),
        channelRow("进度汇报", "progress", state.progress),
        channelRow("最终回复", "reply", state.reply),
        h("div", { className: "dzi-btns" }, btn(state.enabled ? "停用" : "启用", state.enabled ? "off" : "on", false)),
        canRun || busy ? null : h("div", { className: "dzi-note" }, "按钮不可用时可输入 /zh en 等命令修改。"));
    }

    function apply(ctx) {
      hostCtx = ctx;
      injectCss();
      // 任一槽/服务在某个宿主版本缺失或改名时，只降级对应 UI，不拖垮整个客户端半体。
      const guard = (fn) => { try { return fn(); } catch { return undefined; } };
      guard(() => ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-zh-interaction: copy dictionaries"));
      guard(() => ctx.slots.inject("plugins.row.config", () =>
        ctx.slots.register({ name: "plugins.row.config", key: ROW_KEY, locale: NS }, Card)));
      guard(() => ctx.slots.inject("conversation.chat.commandview", () =>
        ctx.slots.register({ name: "conversation.chat.commandview", key: "zh", locale: NS }, (props) => {
          // 卡片渲染抛错不能吞掉命令结果：兜底显示结果文本。
          try { return h(ZhCommandCard, props); }
          catch { return h("div", { className: "dzi-note" }, nodeText(props.node || {}) || "中文交互：输入 /zh en 等命令修改。"); }
        })));
    }

    exports.apply = apply;
    exports.inject = ["slots", "locale", "remote", "remote.commands"]; // 0.4 改冒号键，旧写法经兼容桥加载；勿同时声明 remote:commands，0.3 无此服务会卡加载
    exports.name = NS;
    return module.exports;
  },
});
