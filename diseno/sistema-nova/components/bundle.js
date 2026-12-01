/* @ds-bundle: {"format":4,"namespace":"Nova","components":[{"name":"Button"},{"name":"Input"},{"name":"Badge"},{"name":"Card"},{"name":"Switch"},{"name":"Tabs"},{"name":"Alert"},{"name":"Navbar"}]} */
(function () {
  var React = window.React, h = React.createElement;
  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(" "); }
  function omit(o, keys) { var r = {}; for (var k in o) if (keys.indexOf(k) < 0) r[k] = o[k]; return r; }

  function Button(p) {
    var variant = p.variant || "primary", size = p.size || "md";
    var rest = omit(p, ["variant", "size", "arrow", "className", "children"]);
    return h("button", Object.assign({ type: "button" }, rest, {
      className: cx("nv-btn", "nv-btn-" + variant, size !== "md" && "nv-btn-" + size, p.className)
    }), p.children, p.arrow ? h("span", { className: "nv-btn-arrow", "aria-hidden": true }, "→") : null);
  }

  var uid = 0;
  function Input(p) {
    var idRef = React.useRef(p.id || "nv-in-" + (++uid)), id = idRef.current;
    var rest = omit(p, ["label", "hint", "error", "className", "id"]);
    var msg = p.error || p.hint;
    return h("div", { className: cx("nv-field", p.error && "nv-field-invalid", p.className) },
      p.label ? h("label", { className: "nv-label", htmlFor: id }, p.label) : null,
      h("input", Object.assign({ className: "nv-input", id: id, "aria-invalid": p.error ? true : undefined, "aria-describedby": msg ? id + "-msg" : undefined }, rest)),
      msg ? h("span", { className: "nv-hint", id: id + "-msg" }, p.error ? "✕ " + p.error : p.hint) : null);
  }

  function Badge(p) {
    var tone = p.tone || "neutral";
    return h("span", { className: cx("nv-badge", tone !== "neutral" && "nv-badge-" + tone, p.className) },
      p.dot ? h("span", { className: "nv-badge-dot", "aria-hidden": true }) : null, p.children);
  }

  function Card(p) {
    var rest = omit(p, ["eyebrow", "title", "footer", "interactive", "className", "children"]);
    return h("div", Object.assign({}, rest, { className: cx("nv-card", p.interactive && "nv-card-interactive", p.className) }),
      p.eyebrow ? h("span", { className: "nv-eyebrow" }, p.eyebrow) : null,
      p.title ? h("h3", { className: "nv-card-title" }, p.title) : null,
      p.children ? h("div", { className: "nv-card-body" }, p.children) : null,
      p.footer ? h("div", { className: "nv-card-footer" }, p.footer) : null);
  }

  function Switch(p) {
    var ctrl = p.checked !== undefined;
    var st = React.useState(!!p.defaultChecked), on = ctrl ? p.checked : st[0];
    function toggle() { if (p.disabled) return; if (!ctrl) st[1](!on); if (p.onChange) p.onChange(!on); }
    return h("label", { className: "nv-switch-wrap" },
      h("button", { type: "button", role: "switch", "aria-checked": on, disabled: p.disabled, className: "nv-switch", onClick: toggle }),
      p.label ? h("span", null, p.label) : null);
  }

  function Tabs(p) {
    var items = p.items || [];
    var ctrl = p.value !== undefined;
    var st = React.useState(p.defaultValue || (items[0] && items[0].value)), val = ctrl ? p.value : st[0];
    return h("div", { className: "nv-tabs", role: "tablist", "aria-label": p.label },
      items.map(function (it) {
        return h("button", { key: it.value, type: "button", role: "tab", className: "nv-tab", "aria-selected": it.value === val,
          onClick: function () { if (!ctrl) st[1](it.value); if (p.onChange) p.onChange(it.value); } }, it.label);
      }));
  }

  var ICON = { info: "i", success: "✓", warning: "!", danger: "✕" };
  function Alert(p) {
    var tone = p.tone || "info";
    return h("div", { className: cx("nv-alert", tone !== "info" && "nv-alert-" + tone, p.className), role: tone === "danger" ? "alert" : "status" },
      h("span", { className: "nv-alert-icon", "aria-hidden": true }, "[" + ICON[tone] + "]"),
      p.title ? h("span", { className: "nv-alert-title" }, p.title) : null,
      p.children ? h("span", { className: "nv-alert-body" }, p.children) : null);
  }

  function Navbar(p) {
    var links = p.links || [];
    return h("nav", { className: "nv-nav", "aria-label": "Principal" },
      h("a", { className: "nv-wordmark", href: p.href || "#" }, h("span", null, p.brand || "nova"), p.product ? h("span", { className: "nv-wordmark-sub" }, p.product) : null),
      h("div", { className: "nv-navlinks" }, links.map(function (l) {
        return h("a", { key: l.label, className: "nv-navlink", href: l.href || "#", "aria-current": l.active ? "page" : undefined }, l.label);
      })),
      p.actions ? h("div", { className: "nv-nav-actions" }, p.actions) : null);
  }

  window.Nova = Object.assign(window.Nova || {}, { Button: Button, Input: Input, Badge: Badge, Card: Card, Switch: Switch, Tabs: Tabs, Alert: Alert, Navbar: Navbar });
})();
