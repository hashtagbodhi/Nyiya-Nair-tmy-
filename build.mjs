// Builds the site for Vercel: one HTML file per page, each with its own title,
// description, share preview and structured data, plus the sitemap and robots.txt.
// Page texts live in seo.json. Run locally with: node build.mjs  (output in dist/)
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";

const cfg = JSON.parse(readFileSync("seo.json", "utf8"));
const SITE = (process.env.SITE_URL || cfg.site).replace(/\/$/, "");
const src = readFileSync("index.html", "utf8");
const OUT = "dist";
const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const abs = p => SITE + p;

if (!/<!--seo-->[\s\S]*<!--\/seo-->/.test(src)) throw new Error("index.html is missing the <!--seo--> block");
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const org = {
  "@type": ["Organization", "PlaceOfWorship"], "@id": SITE + "/#centre", name: cfg.name, url: SITE + "/",
  logo: abs("/icon-512.png"), image: abs(cfg.image), email: "nyiyanairatmyacentre@gmail.com", telephone: "+91 73648 53388",
  address: { "@type": "PostalAddress", streetAddress: "Near New STNM Hospital, Sichey", addressLocality: "Gangtok", addressRegion: "Sikkim", addressCountry: "IN" },
  description: cfg.pages[0].description,
};

const PAGES = JSON.stringify(Object.fromEntries(cfg.pages.map(p => [p.path, [p.title, p.description]]))).replace(/</g, "\\u003c");

function head(pg, { noindex = false } = {}) {
  const url = abs(pg.path === "/" ? "/" : pg.path);
  const img = abs(pg.image || cfg.image);
  const graph = [];
  if (pg.path === "/") graph.push(org, { "@type": "WebSite", "@id": SITE + "/#site", url: SITE + "/", name: cfg.name, publisher: { "@id": SITE + "/#centre" }, inLanguage: "en" });
  else {
    const items = [{ name: "Home", path: "/" }];
    if (pg.parent) { const par = cfg.pages.find(p => p.path === pg.parent); items.push({ name: par.crumb, path: par.path }); }
    items.push({ name: pg.crumb, path: pg.path });
    graph.push({ "@type": "BreadcrumbList", itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path === "/" ? "/" : it.path) })) });
  }
  if (pg.article) graph.push({ "@type": "Article", headline: pg.crumb, description: pg.description, image: img, mainEntityOfPage: url, inLanguage: "en",
    author: { "@type": "Organization", name: cfg.name, url: SITE + "/" }, publisher: { "@type": "Organization", name: cfg.name, logo: { "@type": "ImageObject", url: abs("/icon-512.png") } } });
  if (pg.path === "/programs/inauguration") graph.push({ "@type": "Event", name: pg.crumb, description: pg.description, image: img, url,
    startDate: "2026-10-20", endDate: "2026-10-22", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode", eventStatus: "https://schema.org/EventScheduled",
    location: { "@type": "Place", name: cfg.name, address: org.address }, organizer: { "@type": "Organization", name: cfg.name, url: SITE + "/" } });
  const ld = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return `<!--seo-->
<title>${esc(pg.title)}</title>
<meta name="description" content="${esc(pg.description)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="${noindex ? "noindex, follow" : "index, follow, max-image-preview:large"}">
<meta property="og:type" content="${pg.article ? "article" : "website"}">
<meta property="og:site_name" content="${esc(cfg.name)}">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="${esc(pg.title)}">
<meta property="og:description" content="${esc(pg.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:alt" content="${esc(pg.crumb || cfg.name)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(pg.title)}">
<meta name="twitter:description" content="${esc(pg.description)}">
<meta name="twitter:image" content="${img}">
<script type="application/ld+json">${ld}</script>
<script>window.PAGES = ${PAGES};</script>
<!--/seo-->`;
}

function write(file, pg, opts) {
  const html = src.replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, () => head(pg, opts)).replace(/https:\/\/nyiya\.vercel\.app/g, SITE);
  const f = join(OUT, file); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html);
}

for (const pg of cfg.pages) write(pg.path === "/" ? "index.html" : pg.path.slice(1) + ".html", pg);
const home = cfg.pages[0], find = p => cfg.pages.find(x => x.path === p);
write("404.html", { ...home, path: "/", title: "Page not found · " + cfg.name }, { noindex: true });
write("book.html", { ...find("/programs"), title: "Book · " + cfg.name, path: "/programs" }, { noindex: true });

for (const d of ["assets", "promo"]) if (existsSync(d)) cpSync(d, join(OUT, d), { recursive: true });
for (const f of ["favicon.ico", "favicon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "site.webmanifest"]) cpSync(f, join(OUT, f));

const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${cfg.pages.map(p => `  <url><loc>${abs(p.path === "/" ? "/" : p.path)}</loc><lastmod>${today}</lastmod><priority>${p.priority || (p.parent ? "0.6" : "0.8")}</priority></url>`).join("\n")}
</urlset>
`);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /book/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Built ${cfg.pages.length} pages for ${SITE}`);
