// Vibrol site builder. No dependencies: run with `node build.mjs`.
//
// - Pages live in src/pages/<slug>.html (index.html = home page).
//   Each page starts with a settings block:  <!--{ "title": "...", "description": "..." }-->
// - The menu comes from src/site.json. Add a line there and the page appears in
//   the header and footer menus. A menu entry with no page file gets a placeholder.
// - BASE=/website-test  : path prefix when hosted in a subfolder (GitHub Pages test)
// - TEST=1              : test build (noindex, test banner, design panel)

import fs from "node:fs";
import path from "node:path";

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const SRC = path.join(ROOT, "src");
const OUT = path.join(ROOT, "dist");
const BASE = (process.env.BASE || "").replace(/\/$/, "");
const TEST = process.env.TEST !== "0";
const site = JSON.parse(fs.readFileSync(path.join(SRC, "site.json"), "utf8"));
const year = new Date().getFullYear();
const version = Date.now().toString(36); // cache-busting for CSS/JS

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const href = (slug) => `${BASE}/${slug ? slug + "/" : ""}`;
const absUrl = (slug) => `${site.url}/${slug ? slug + "/" : ""}`;
const telHref = (n) => "tel:" + n.replace(/[^\d+]/g, "");

// ---- Read pages -------------------------------------------------------------
function walk(dir, base = "") {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(path.join(dir, d.name), base + d.name + "/") : d.name.endsWith(".html") ? [base + d.name] : []
  );
}

function allMenuItems() {
  return [...site.menu.flatMap((m) => [m, ...(m.children || [])]), ...site.footerLinks];
}

function readPages() {
  const dir = path.join(SRC, "pages");
  const pages = {};
  for (const file of walk(dir)) {
    const raw = fs.readFileSync(path.join(dir, file), "utf8");
    const m = raw.match(/^\s*<!--\s*(\{[\s\S]*?\})\s*-->/);
    if (!m) throw new Error(`${file}: missing settings block at top`);
    const meta = JSON.parse(m[1]);
    const slug = file === "index.html" ? "" : file.replace(/(\/index)?\.html$/, "");
    pages[slug] = { ...meta, slug, body: raw.slice(m[0].length) };
  }
  for (const item of allMenuItems()) {
    if (!(item.slug in pages)) {
      pages[item.slug] = {
        slug: item.slug, title: item.label, placeholder: true,
        description: `${item.label} - Vibrol.`,
        body: `<section class="section placeholder"><div class="container section-head">
<h1>${esc(item.label)}</h1><p>This page is being rebuilt for the test version.</p>
<p><a class="read-more" href="{{base}}/">Back to home</a></p></div></section>`,
      };
    }
  }
  return pages;
}

// Breadcrumb trail for nested pages, e.g. industries/marine-and-shipping
function crumbs(p) {
  if (!p.slug || !p.slug.includes("/")) return [];
  const parts = p.slug.split("/");
  const trail = [{ label: "Home", slug: "" }];
  let acc = "";
  for (let i = 0; i < parts.length; i++) {
    acc = acc ? acc + "/" + parts[i] : parts[i];
    const item = allMenuItems().find((m) => m.slug === acc);
    trail.push({ label: i === parts.length - 1 ? (p.crumb || p.title) : (item ? item.label : parts[i]), slug: acc });
  }
  return trail;
}

// ---- Layout pieces ----------------------------------------------------------
const isCurrent = (m, current) => m.slug === current || (m.slug && current.startsWith(m.slug + "/"));

function menuHtml(current) {
  return site.menu.map((m) => {
    const cur = isCurrent(m, current) ? ' aria-current="page"' : "";
    if (!m.children) return `<li><a href="${href(m.slug)}"${cur}>${esc(m.label)}</a></li>`;
    const sub = m.children.map((c) =>
      `<li><a href="${href(c.slug)}"${c.slug === current ? ' aria-current="page"' : ""}>${esc(c.label)}</a></li>`).join("");
    return `<li class="has-sub"><a href="${href(m.slug)}"${cur}>${esc(m.label)}</a>
          <ul class="sub">${sub}</ul></li>`;
  }).join("\n        ");
}

function header(current) {
  return `<header class="site-header">
  <div class="container header-bar">
    <a class="logo" href="${href("")}" aria-label="Vibrol home">
      <img src="${BASE}/assets/img/brand/vibrol-logo-white.svg" alt="Vibrol - Vibration in Control" width="150" height="46">
    </a>
    <button class="nav-toggle" aria-expanded="false" aria-controls="site-nav">Menu</button>
    <nav class="nav" id="site-nav" aria-label="Main">
      <ul>
        ${menuHtml(current)}
      </ul>
    </nav>
    <a class="btn btn--emergency" href="${telHref(site.phone)}" title="Emergency line"><span class="visually-hidden">Emergency line </span>${esc(site.phone)}</a>
  </div>
</header>`;
}

function footer() {
  const a = site.address;
  return `<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <a class="footer-logo" href="${href("")}"><img src="${BASE}/assets/img/brand/vibrol-logo-white.svg" alt="Vibrol" width="150" height="46" loading="lazy"></a>
        <p>Vibration, noise and shock control since 2015.</p>
        <ul>
          <li>Certified ISO 9001:2015</li>
          <li>Business ID 2699985-2</li>
          <li>VAT FI26999852</li>
        </ul>
      </div>
      <div>
        <h2>Contact</h2>
        <address>
          ${esc(site.legalName)}<br>${esc(a.street)}<br>${esc(a.postcode)} ${esc(a.city)}<br>${esc(a.country)}
        </address>
        <ul style="margin-top:.75em">
          <li><a href="${telHref(site.phone)}">${esc(site.phone)}</a></li>
          <li><a href="mailto:${site.email}">${esc(site.email)}</a></li>
        </ul>
      </div>
      <nav aria-label="Footer">
        <h2>Navigation</h2>
        <ul>
          ${site.menu.map((m) => `<li><a href="${href(m.slug)}">${esc(m.label)}</a></li>`).join("\n          ")}
        </ul>
      </nav>
      <div>
        <h2>Company</h2>
        <ul>
          <li><a href="${site.linkedin}" rel="noopener">LinkedIn</a></li>
          ${site.footerLinks.map((m) => `<li><a href="${href(m.slug)}">${esc(m.label)}</a></li>`).join("\n          ")}
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>&copy; ${year} ${esc(site.legalName)}</span>
      <span>Robust &bull; Affordable &bull; Reliable</span>
    </div>
  </div>
</footer>`;
}

function orgSchema() {
  const a = site.address;
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${site.url}/#organization`,
    name: site.legalName,
    alternateName: site.name,
    url: `${site.url}/`,
    logo: `${site.url}/assets/img/brand/vibrol-logo.svg`,
    foundingDate: "2015",
    telephone: site.phone,
    email: site.email,
    vatID: "FI26999852",
    address: {
      "@type": "PostalAddress",
      streetAddress: a.street, postalCode: a.postcode,
      addressLocality: a.city, addressCountry: a.countryCode,
    },
    sameAs: [site.linkedin],
  };
}

function page(p) {
  const title = p.slug === "" ? p.title : p.title + site.titleSuffix;
  const canonical = absUrl(p.slug);
  const schema = [orgSchema()];
  if (p.slug === "") schema.push({ "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: `${site.url}/`, publisher: { "@id": `${site.url}/#organization` } });
  if (p.schema) schema.push(...[].concat(p.schema));
  const trail = crumbs(p);
  if (trail.length) schema.push({
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: trail.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: absUrl(c.slug) })),
  });
  const crumbHtml = trail.length ? `<nav class="crumbs container" aria-label="Breadcrumb"><ol>${trail.map((c, i) =>
    i === trail.length - 1 ? `<li aria-current="page">${esc(c.label)}</li>` : `<li><a href="${href(c.slug)}">${esc(c.label)}</a></li>`).join("")}</ol></nav>` : "";
  let body = p.body.replaceAll("{{base}}", BASE);
  // Breadcrumbs sit inside the blue hero band when the page has one
  let crumbsOutside = crumbHtml;
  const heroAt = body.search(/<section class="hero[ "]/);
  if (crumbHtml && heroAt !== -1) {
    const c = body.indexOf('<div class="container">', heroAt);
    if (c !== -1) {
      const at = c + '<div class="container">'.length;
      body = body.slice(0, at) + "\n    " + crumbHtml.replace('class="crumbs container"', 'class="crumbs"') + body.slice(at);
      crumbsOutside = "";
    }
  }
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(p.description)}">
${TEST || p.noindex ? '<meta name="robots" content="noindex, nofollow">' : ""}
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:url" content="${canonical}">
${p.image ? `<meta property="og:image" content="${site.url}${p.image}">` : ""}
<meta name="theme-color" content="#00305B">
<link rel="icon" href="${BASE}/assets/img/brand/favicon.svg" type="image/svg+xml">
<link rel="icon" href="${BASE}/assets/img/brand/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="${BASE}/assets/img/brand/apple-touch-icon.png">
<link rel="preload" href="${BASE}/assets/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${BASE}/assets/fonts/libre-franklin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${BASE}/assets/css/tokens.css?v=${version}">
<link rel="stylesheet" href="${BASE}/assets/css/site.css?v=${version}">
<script type="application/ld+json">${JSON.stringify(schema.length === 1 ? schema[0] : schema)}</script>
</head>
<body>
<a class="skip-link" href="#main">Skip to main content</a>
${TEST ? '<div class="test-banner">Test version - not the live Vibrol website</div>' : ""}
${header(p.slug)}
<main id="main">
${crumbsOutside}
${body.trim()}
</main>
${footer()}
<script src="${BASE}/assets/js/site.js?v=${version}" defer></script>
${TEST ? `<script src="${BASE}/assets/js/design-panel.js?v=${version}" defer></script>` : ""}
</body>
</html>
`;
}

// ---- Extra files for search engines and AI crawlers --------------------------
function sitemap(pages) {
  const urls = Object.values(pages).filter((p) => !p.placeholder && !p.noindex)
    .map((p) => `  <url><loc>${absUrl(p.slug)}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
function robots() {
  return TEST ? "User-agent: *\nDisallow: /\n" : `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`;
}
function llms(pages) {
  const list = Object.values(pages).filter((p) => !p.placeholder && !p.noindex)
    .map((p) => `- [${p.title}](${absUrl(p.slug)}): ${p.description}`).join("\n");
  return `# ${site.legalName}\n\n> Finnish engineering company (founded 2015, Tuusula) providing vibration, noise and shock control: the patented ResonanceKiller broadband mass damper, wire rope isolators, tailored isolation solutions, and worldwide measurement, analysis and shock testing services. ISO 9001:2015 certified.\n\n## Pages\n\n${list}\n\n## Contact\n\n- Phone: ${site.phone}\n- Email: ${site.email}\n- Address: ${site.address.street}, ${site.address.postcode} ${site.address.city}, ${site.address.country}\n`;
}

// ---- Build ------------------------------------------------------------------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(path.join(SRC, "assets"), path.join(OUT, "assets"), { recursive: true });
if (fs.existsSync(path.join(SRC, "static"))) fs.cpSync(path.join(SRC, "static"), OUT, { recursive: true });

const pages = readPages();
for (const p of Object.values(pages)) {
  const dir = path.join(OUT, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), page(p));
}
fs.writeFileSync(path.join(OUT, "sitemap.xml"), sitemap(pages));
fs.writeFileSync(path.join(OUT, "robots.txt"), robots());
fs.writeFileSync(path.join(OUT, "llms.txt"), llms(pages));
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
fs.writeFileSync(path.join(OUT, "404.html"), page({
  slug: "404", title: "Page not found", description: "Page not found.", noindex: true,
  body: `<section class="section placeholder"><div class="container section-head"><h1>Page not found</h1><p>The page you were looking for does not exist.</p><p><a class="read-more" href="{{base}}/">Go to the home page</a></p></div></section>`,
}));

console.log(`Built ${Object.keys(pages).length} pages to dist/ (BASE="${BASE}", TEST=${TEST})`);
