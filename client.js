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

    function apply(ctx) {
      injectCss();
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-zh-interaction: copy dictionaries");
      ctx.slots.inject("plugins.row.config", () =>
        ctx.slots.register({ name: "plugins.row.config", key: ROW_KEY, locale: NS }, Card));
    }

    exports.apply = apply;
    exports.inject = ["slots", "locale"];
    exports.name = NS;
    return module.exports;
  },
});
