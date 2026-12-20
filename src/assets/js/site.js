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
