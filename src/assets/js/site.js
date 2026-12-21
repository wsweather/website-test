// Mobile menu toggle
(() => {
  const btn = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!btn || !nav) return;
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) { nav.classList.remove("is-open"); btn.setAttribute("aria-expanded", "false"); }
  });
})();

// Graph tabs (ResonanceKiller results comparison)
document.querySelectorAll("[data-graphs]").forEach((box) => {
  const tabs = [...box.querySelectorAll('[role="tab"]')];
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus(); }
    });
  });
});

// Wire rope isolator collection filter
document.querySelectorAll("[data-iso-filter]").forEach((bar) => {
  const grid = bar.parentElement.querySelector("[data-iso-grid]");
  const count = bar.parentElement.querySelector("[data-iso-count]");
  bar.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-filter]");
    if (!btn) return;
    bar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === btn));
    let n = 0;
    grid.querySelectorAll(".iso-card").forEach((c) => {
      const show = btn.dataset.filter === "all" || c.dataset.wire === btn.dataset.filter;
      c.hidden = !show; if (show) n++;
    });
    count.textContent = n;
  });
});

// ResonanceKiller results: one vector curve that morphs between measured results
document.querySelectorAll("[data-results]").forEach((box) => {
  const data = JSON.parse(box.querySelector("[data-results-data]").textContent);
  const fig = box.querySelector(".results-plot");
  const line = fig.querySelector(".rp-line"), area = fig.querySelector(".rp-area");
  const peak = fig.querySelector(".rp-peak"), peakLabel = fig.querySelector(".rp-peak-label"), peakLine = fig.querySelector(".rp-peak-line");
  const capPeak = fig.querySelector("[data-peak]"), capHz = fig.querySelector("[data-peakhz]"), cap = fig.querySelector("[data-caption]");
  const tabs = [...box.querySelectorAll('[role="tab"]')];
  const X0 = 60, X1 = 880, YB = 340, YT = 30, YMAX = 0.8;
  const X = (h) => X0 + ((h - 10) / 90) * (X1 - X0);
  const Y = (v) => YB - (Math.min(v, YMAX) / YMAX) * (YB - YT);
  const captions = { none: "Original vibration levels.", conv: "With a conventional tuned mass damper.", reki: "With ResonanceKiller." };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = data.none.slice(), anim = null;

  const pathOf = (vals) => "M" + data.hz.map((h, i) => X(h).toFixed(1) + " " + Y(vals[i]).toFixed(1)).join(" L");
  const peakOf = (vals) => { let i = 0; vals.forEach((v, j) => { if (v > vals[i]) i = j; }); return { v: vals[i], h: data.hz[i] }; };
  function draw(vals) {
    const d = pathOf(vals);
    line.setAttribute("d", d);
    area.setAttribute("d", d + ` L${X1} ${YB} L${X0} ${YB} Z`);
    const p = peakOf(vals), px = X(p.h), py = Y(p.v);
    peak.querySelector("circle").setAttribute("cx", px); peak.querySelector("circle").setAttribute("cy", py);
    peakLine.setAttribute("x1", px); peakLine.setAttribute("x2", px); peakLine.setAttribute("y1", py + 6); peakLine.setAttribute("y2", YB);
    peakLabel.setAttribute("x", Math.min(Math.max(px, X0 + 40), X1 - 40)); peakLabel.setAttribute("y", py - 14);
    peakLabel.textContent = p.v.toFixed(2) + " G";
    capPeak.textContent = p.v.toFixed(2) + " G"; capHz.textContent = Math.round(p.h) + " Hz";
  }
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function go(key) {
    const from = current.slice(), to = data[key];
    fig.dataset.state = key; cap.textContent = captions[key];
    cancelAnimationFrame(anim);
    if (reduce) { current = to.slice(); draw(current); return; }
    const t0 = performance.now(), dur = 900;
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur), k = ease(t);
      current = from.map((v, i) => v + (to[i] - v) * k);
      draw(current);
      if (t < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => { t.setAttribute("aria-selected", t === tab); t.tabIndex = t === tab ? 0 : -1; });
      go(tab.dataset.key);
    });
    tab.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.click(); n.focus(); }
    });
  });
  draw(current);
});
