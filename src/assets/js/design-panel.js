// Design test panel - only included in the test build.
// Try colours, fonts and shapes live. Changes are kept in this browser only.
// "Copy settings" gives the lines to paste into src/assets/css/tokens.css.
(() => {
  const KEY = "vibrol-design-test";
  const root = document.documentElement;

  const FONTS = {
    "Archivo": null,
    "Libre Franklin": null,
    "Inter": "Inter:wght@400..800",
    "IBM Plex Sans": "IBM+Plex+Sans:wght@400;500;600;700",
    "Barlow": "Barlow:wght@400;500;600;700",
    "Barlow Condensed": "Barlow+Condensed:wght@500;600;700",
    "Roboto Condensed": "Roboto+Condensed:wght@400..800",
    "Manrope": "Manrope:wght@400..800",
    "Source Sans 3": "Source+Sans+3:wght@400..800",
  };

  const controls = [
    { key: "--vibrol-blue", label: "Vibrol Blue", type: "color" },
    { key: "--vibrol-red", label: "Vibrol Red", type: "color" },
    { key: "--color-text", label: "Body text", type: "color" },
    { key: "--color-bg-alt", label: "Alt. section background", type: "color" },
    { key: "--font-heading", label: "Heading font", type: "font" },
    { key: "--font-body", label: "Body font", type: "font" },
    { key: "--heading-weight", label: "Heading weight", type: "range", min: 400, max: 900, step: 50 },
    { key: "--heading-width", label: "Heading width (Archivo %)", type: "range", min: 62, max: 125, step: 1, unit: "%" },
    { key: "--curve-reki", label: "ResonanceKiller curve", type: "color" },
    { key: "--heading-case", label: "H1/H2 case", type: "select", options: ["uppercase", "none"] },
    { key: "--radius", label: "Corner radius (px)", type: "range", min: 0, max: 20, step: 1, unit: "px" },
  ];

  const css = getComputedStyle(root);
  const current = (k) => css.getPropertyValue(k).trim();
  const fontName = (v) => v.split(",")[0].replace(/["']/g, "").trim();

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {} };

  const loaded = new Set();
  function loadFont(name) {
    const fam = FONTS[name];
    if (!fam || loaded.has(name)) return;
    loaded.add(name);
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = `https://fonts.googleapis.com/css2?family=${fam}&display=swap`;
    document.head.appendChild(l);
  }
  function apply(k, v) {
    if (k.startsWith("--font")) { loadFont(fontName(v)); }
    root.style.setProperty(k, v);
  }
  Object.entries(saved).forEach(([k, v]) => apply(k, v));

  // ---- UI ----
  const style = document.createElement("style");
  style.textContent = `
  .dp-btn{position:fixed;right:16px;bottom:16px;z-index:999;font:600 14px system-ui,sans-serif;background:#111;color:#fff;border:0;border-radius:999px;padding:10px 16px;cursor:pointer;box-shadow:0 4px 16px rgb(0 0 0/25%)}
  .dp{position:fixed;right:16px;bottom:64px;z-index:999;width:300px;max-height:calc(100vh - 96px);overflow:auto;background:#fff;color:#111;border-radius:10px;box-shadow:0 8px 40px rgb(0 0 0/25%);padding:16px;font:14px/1.4 system-ui,sans-serif;display:none}
  .dp.open{display:block}
  .dp h4{margin:0 0 10px;font:700 15px system-ui,sans-serif;color:#111;text-transform:none;letter-spacing:0}
  .dp label{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:8px 0;font-weight:500}
  .dp input[type=color]{width:44px;height:28px;border:1px solid #ccc;border-radius:4px;padding:0;background:none}
  .dp select{max-width:150px;font:inherit;padding:3px}
  .dp input[type=range]{width:130px}
  .dp .row{display:flex;gap:8px;margin-top:12px}
  .dp .row button{flex:1;font:600 13px system-ui,sans-serif;padding:8px;border-radius:6px;border:1px solid #ccc;background:#f5f5f5;cursor:pointer}
  .dp .row button.main{background:#111;color:#fff;border-color:#111}
  .dp small{display:block;color:#666;margin-top:8px}`;
  document.head.appendChild(style);

  const panel = document.createElement("div");
  panel.className = "dp";
  panel.innerHTML = "<h4>Design test</h4>";
  const inputs = {};

  for (const c of controls) {
    const label = document.createElement("label");
    label.textContent = c.label;
    let el;
    const val = saved[c.key] || current(c.key);
    if (c.type === "color") {
      el = document.createElement("input"); el.type = "color"; el.value = toHex(val);
    } else if (c.type === "font") {
      el = document.createElement("select");
      Object.keys(FONTS).forEach((f) => el.add(new Option(f, f)));
      el.value = fontName(val);
    } else if (c.type === "select") {
      el = document.createElement("select");
      c.options.forEach((o) => el.add(new Option(o, o)));
      el.value = val;
    } else {
      el = document.createElement("input"); el.type = "range";
      Object.assign(el, { min: c.min, max: c.max, step: c.step });
      el.value = parseFloat(val);
    }
    el.addEventListener("input", () => {
      let v = el.value;
      if (c.type === "font") v = `"${v}", "Helvetica Neue", Arial, sans-serif`;
      if (c.unit) v += c.unit;
      saved[c.key] = v; save(); apply(c.key, v);
    });
    inputs[c.key] = el;
    label.appendChild(el);
    panel.appendChild(label);
  }

  const row = document.createElement("div");
  row.className = "row";
  const copy = document.createElement("button");
  copy.className = "main"; copy.textContent = "Copy settings";
  copy.onclick = async () => {
    const lines = Object.entries(saved).map(([k, v]) => `  ${k}: ${v};`).join("\n") || "  /* no changes */";
    try { await navigator.clipboard.writeText(lines); copy.textContent = "Copied"; }
    catch { prompt("Copy these lines:", lines); }
    setTimeout(() => (copy.textContent = "Copy settings"), 1500);
  };
  const reset = document.createElement("button");
  reset.textContent = "Reset";
  reset.onclick = () => { saved = {}; save(); location.reload(); };
  row.append(copy, reset);
  panel.appendChild(row);
  const note = document.createElement("small");
  note.textContent = "Changes stay in this browser only. Send the copied lines to Claude to make them permanent.";
  panel.appendChild(note);

  const btn = document.createElement("button");
  btn.className = "dp-btn"; btn.textContent = "Design";
  btn.onclick = () => panel.classList.toggle("open");
  document.body.append(panel, btn);

  function toHex(v) {
    if (/^#[0-9a-f]{6}$/i.test(v)) return v;
    const d = document.createElement("div"); d.style.color = v; document.body.appendChild(d);
    const m = getComputedStyle(d).color.match(/\d+/g); d.remove();
    return m ? "#" + m.slice(0, 3).map((n) => (+n).toString(16).padStart(2, "0")).join("") : "#000000";
  }
})();
