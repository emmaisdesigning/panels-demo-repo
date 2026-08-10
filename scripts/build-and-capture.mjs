#!/usr/bin/env node
/**
 * Rebuild multi-page Vibe variants on each homepage branch and capture
 * navigable screenshots into panels-capture/ (manifest + PNGs + hotspots).
 *
 * Usage:
 *   PLAYWRIGHT_MODULE=/tmp/panels-capture-tools/node_modules/playwright \
 *     node scripts/build-and-capture.mjs
 */

import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { createRequire } from "node:module"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const REPO = path.resolve(__dirname, "..")
const VIEWPORT = { width: 1280, height: 800 }
const CAPTURE_DIR = "panels-capture"
const require = createRequire(import.meta.url)

const VARIANTS = {
  bold: {
    branch: "emmaisdesigning-homepage-bold",
    label: "Bold",
    fontsImport:
      "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=DM+Sans:wght@400;500;600&display=swap",
    display: '"Fraunces", Georgia, serif',
    ui: '"DM Sans", system-ui, sans-serif',
    root: {
      "--bg": "#0b1220",
      "--bg-accent": "#152238",
      "--ink": "#f4f7ff",
      "--muted": "#a8b3c9",
      "--brand": "#f4f7ff",
      "--accent": "#ff4d6d",
      "--cta-bg": "#ff4d6d",
      "--cta-ink": "#14040a",
      "--nav": "rgba(244,247,255,0.78)",
      "--hero-glow":
        "radial-gradient(ellipse 70% 55% at 70% 10%, rgba(255,77,109,0.28), transparent 60%)",
      "--card": "rgba(255,255,255,0.06)",
      "--card-border": "rgba(255,255,255,0.1)",
    },
  },
  quiet: {
    branch: "emmaisdesigning-homepage-quiet",
    label: "Quiet",
    fontsImport:
      "https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,500;8..60,600&family=Source+Sans+3:wght@400;500;600&display=swap",
    display: '"Source Serif 4", Georgia, serif',
    ui: '"Source Sans 3", system-ui, sans-serif',
    root: {
      "--bg": "#f3f1ec",
      "--bg-accent": "#e8e4db",
      "--ink": "#2a2e33",
      "--muted": "#6a7078",
      "--brand": "#2a2e33",
      "--accent": "#5c6b73",
      "--cta-bg": "#2a2e33",
      "--cta-ink": "#f3f1ec",
      "--nav": "#5a6068",
      "--hero-glow":
        "radial-gradient(ellipse 65% 50% at 80% 0%, rgba(92,107,115,0.12), transparent 55%)",
      "--card": "rgba(42,46,51,0.04)",
      "--card-border": "rgba(42,46,51,0.1)",
    },
  },
  warm: {
    branch: "emmaisdesigning-homepage-warm",
    label: "Warm",
    fontsImport:
      "https://fonts.googleapis.com/css2?family=Libre+Baskerville:wght@400;700&family=Nunito+Sans:wght@400;500;600;700&display=swap",
    display: '"Libre Baskerville", Georgia, serif',
    ui: '"Nunito Sans", system-ui, sans-serif',
    root: {
      "--bg": "#2a1810",
      "--bg-accent": "#3a2216",
      "--ink": "#fff4e8",
      "--muted": "#d4b59a",
      "--brand": "#fff4e8",
      "--accent": "#e8a05c",
      "--cta-bg": "#e8a05c",
      "--cta-ink": "#2a1810",
      "--nav": "rgba(255,244,232,0.75)",
      "--hero-glow":
        "radial-gradient(ellipse 70% 55% at 20% 0%, rgba(232,160,92,0.22), transparent 58%)",
      "--card": "rgba(255,244,232,0.06)",
      "--card-border": "rgba(255,244,232,0.12)",
    },
  },
  cool: {
    branch: "emmaisdesigning-homepage-cool",
    label: "Cool",
    fontsImport:
      "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&display=swap",
    display: '"Space Grotesk", system-ui, sans-serif',
    ui: '"IBM Plex Sans", system-ui, sans-serif',
    root: {
      "--bg": "#0c1c24",
      "--bg-accent": "#123040",
      "--ink": "#e8f4f8",
      "--muted": "#8fb0bd",
      "--brand": "#e8f4f8",
      "--accent": "#3ec9c9",
      "--cta-bg": "#3ec9c9",
      "--cta-ink": "#062018",
      "--nav": "rgba(232,244,248,0.78)",
      "--hero-glow":
        "radial-gradient(ellipse 70% 55% at 85% 15%, rgba(62,201,201,0.2), transparent 58%)",
      "--card": "rgba(232,244,248,0.06)",
      "--card-border": "rgba(232,244,248,0.12)",
    },
  },
  minimal: {
    branch: "emmaisdesigning-homepage-minimal",
    label: "Minimal",
    fontsImport:
      "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap",
    display: '"Instrument Sans", system-ui, sans-serif',
    ui: '"Instrument Sans", system-ui, sans-serif',
    root: {
      "--bg": "#fafafa",
      "--bg-accent": "#f0f0f0",
      "--ink": "#111111",
      "--muted": "#666666",
      "--brand": "#111111",
      "--accent": "#111111",
      "--cta-bg": "#111111",
      "--cta-ink": "#fafafa",
      "--nav": "#555555",
      "--hero-glow": "none",
      "--card": "rgba(0,0,0,0.03)",
      "--card-border": "rgba(0,0,0,0.08)",
    },
  },
}

const PAGES = [
  {
    id: "home",
    title: "Home",
    file: "index.html",
    image: "home.png",
    heading: "Code at the speed of vibe",
    lead: "An AI coding partner that turns rough ideas into working software — stay in flow from first sketch to ship.",
    cta: { href: "product.html", label: "Start vibing →" },
    feature:
      "<strong>Agents · edits · previews</strong> — one canvas for the whole loop.",
    extras: "",
  },
  {
    id: "product",
    title: "Product",
    file: "product.html",
    image: "product.png",
    heading: "Built for the whole loop",
    lead: "Agents that edit, run, and preview — without leaving the canvas you already trust.",
    cta: { href: "pricing.html", label: "See pricing →" },
    feature: "",
    extras: `
      <div class="cards">
        <article class="card"><h2>Agents</h2><p>Long-running helpers that keep context across files and turns.</p></article>
        <article class="card"><h2>Edits</h2><p>Surgical diffs you can accept, tweak, or roll back instantly.</p></article>
        <article class="card"><h2>Previews</h2><p>Live surfaces next to the change — no tab thrash.</p></article>
      </div>`,
  },
  {
    id: "docs",
    title: "Docs",
    file: "docs.html",
    image: "docs.png",
    heading: "Quickstart in minutes",
    lead: "Connect a repo, pick a direction, and ship from the same place you explore.",
    cta: { href: "index.html", label: "Back to home →" },
    feature: "",
    extras: `
      <ol class="steps">
        <li><strong>Install</strong> — drop Vibe into your workspace.</li>
        <li><strong>Point</strong> — connect the repo you already use.</li>
        <li><strong>Ship</strong> — graduate the direction that wins.</li>
      </ol>`,
  },
  {
    id: "pricing",
    title: "Pricing",
    file: "pricing.html",
    image: "pricing.png",
    heading: "Simple plans",
    lead: "Start free. Scale when the team is in flow.",
    cta: { href: "product.html", label: "Explore product →" },
    feature: "",
    extras: `
      <div class="cards">
        <article class="card"><h2>Hobby</h2><p class="price">$0</p><p>Solo experiments and weekend builds.</p></article>
        <article class="card"><h2>Pro</h2><p class="price">$29</p><p>Unlimited agents for daily shipping.</p></article>
        <article class="card"><h2>Team</h2><p class="price">$49</p><p>Shared directions and critique loops.</p></article>
      </div>`,
  },
]

function git(args, opts = {}) {
  return execFileSync("git", ["-C", REPO, ...args], {
    encoding: "utf8",
    ...opts,
  }).trim()
}

function sharedCss(variant) {
  const rootLines = Object.entries(variant.root)
    .map(([k, v]) => `      ${k}: ${v};`)
    .join("\n")
  return `
    @import url("${variant.fontsImport}");
    :root {
${rootLines}
    }
    * { box-sizing: border-box; margin: 0; }
    html, body { height: 100%; }
    body {
      font-family: ${variant.ui};
      color: var(--ink);
      background:
        var(--hero-glow),
        linear-gradient(180deg, var(--bg-accent) 0%, var(--bg) 55%);
      min-height: 100%;
      display: flex;
      flex-direction: column;
      animation: fadeIn 0.7s ease both;
    }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
    header {
      padding: 1.35rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      animation: rise 0.65s 0.05s ease both;
    }
    .brand {
      font-family: ${variant.display};
      font-size: 1.35rem;
      font-weight: 700;
      letter-spacing: -0.03em;
      color: var(--brand);
      text-decoration: none;
    }
    nav { display: flex; gap: 1.35rem; font-size: 0.9rem; color: var(--nav); }
    nav a { color: inherit; text-decoration: none; }
    nav a.is-active { color: var(--accent); font-weight: 600; }
    main {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 2rem 2rem 3.5rem;
      max-width: 920px;
    }
    h1 {
      font-family: ${variant.display};
      font-size: clamp(2.2rem, 6vw, 3.6rem);
      line-height: 1.05;
      letter-spacing: -0.035em;
      font-weight: 700;
      margin-bottom: 1rem;
      animation: rise 0.75s 0.15s ease both;
    }
    p.lead {
      font-size: 1.08rem;
      line-height: 1.55;
      max-width: 34rem;
      color: var(--muted);
      margin-bottom: 1.75rem;
      animation: rise 0.75s 0.28s ease both;
    }
    a.cta {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      background: var(--cta-bg);
      color: var(--cta-ink);
      font-weight: 600;
      padding: 0.85rem 1.3rem;
      border-radius: 6px;
      font-size: 0.95rem;
      font-family: inherit;
      text-decoration: none;
      width: fit-content;
      animation: rise 0.75s 0.4s ease both;
    }
    .feature {
      margin-top: 2.25rem;
      font-size: 0.88rem;
      color: var(--muted);
      letter-spacing: 0.01em;
      animation: rise 0.75s 0.5s ease both;
    }
    .feature strong { color: var(--ink); font-weight: 600; }
    .cards {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1rem;
      margin-top: 1.5rem;
      animation: rise 0.75s 0.45s ease both;
    }
    .card {
      background: var(--card);
      border: 1px solid var(--card-border);
      border-radius: 10px;
      padding: 1.1rem 1.15rem;
    }
    .card h2 {
      font-family: ${variant.display};
      font-size: 1.05rem;
      margin-bottom: 0.45rem;
    }
    .card p { color: var(--muted); font-size: 0.92rem; line-height: 1.45; }
    .card .price {
      color: var(--ink);
      font-size: 1.6rem;
      font-weight: 700;
      margin: 0.35rem 0 0.5rem;
    }
    .steps {
      margin-top: 1.25rem;
      padding-left: 1.2rem;
      color: var(--muted);
      display: grid;
      gap: 0.65rem;
      animation: rise 0.75s 0.45s ease both;
    }
    .steps strong { color: var(--ink); }
    @media (max-width: 800px) {
      .cards { grid-template-columns: 1fr; }
      header { padding: 1rem 1.25rem; }
      main { padding: 1.5rem 1.25rem 2.5rem; }
    }
  `
}

function renderPage(variant, page) {
  const nav = [
    { id: "product", href: "product.html", label: "Product" },
    { id: "docs", href: "docs.html", label: "Docs" },
    { id: "pricing", href: "pricing.html", label: "Pricing" },
  ]
    .map(
      (item) =>
        `<a href="${item.href}"${item.id === page.id ? ' class="is-active"' : ""}>${item.label}</a>`,
    )
    .join("\n      ")

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Vibe — ${variant.label}${page.id === "home" ? "" : ` · ${page.title}`}</title>
  <style>
${sharedCss(variant)}
  </style>
</head>
<body>
  <header>
    <a class="brand" href="index.html">Vibe</a>
    <nav>
      ${nav}
    </nav>
  </header>
  <main>
    <h1>${page.heading}</h1>
    <p class="lead">${page.lead}</p>
    <a class="cta" href="${page.cta.href}">${page.cta.label}</a>
    ${page.feature ? `<p class="feature">${page.feature}</p>` : ""}
    ${page.extras}
  </main>
</body>
</html>
`
}

function loadPlaywright() {
  const candidates = [
    process.env.PLAYWRIGHT_MODULE,
    "/tmp/panels-capture-tools/node_modules/playwright",
    path.resolve(REPO, "node_modules/playwright"),
  ].filter(Boolean)

  for (const candidate of candidates) {
    try {
      const pw = require(candidate)
      if (pw?.chromium) return pw
    } catch {
      // try next
    }
  }
  throw new Error(
    "Playwright not found. Install into /tmp/panels-capture-tools first.",
  )
}

function fileToPageId(href) {
  const base = path.basename(href.split("#")[0] || "")
  const page = PAGES.find((p) => p.file === base)
  return page?.id ?? null
}

async function captureBranch(playwright, workDir, commit) {
  const outDir = path.join(workDir, CAPTURE_DIR)
  fs.mkdirSync(outDir, { recursive: true })

  const browser = await playwright.chromium.launch({ headless: true })
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
  })
  const page = await context.newPage()
  const manifestPages = []

  for (const meta of PAGES) {
    const fileUrl = pathToFileURL(path.join(workDir, meta.file)).href
    await page.goto(fileUrl, { waitUntil: "networkidle", timeout: 60000 })
    await page.waitForTimeout(500)

    const imagePath = path.join(outDir, meta.image)
    await page.screenshot({ path: imagePath, type: "png", fullPage: false })

    const hotspots = await page.evaluate(
      ({ vw, vh }) => {
        const links = [...document.querySelectorAll("a[href]")]
        const boxes = []
        for (const a of links) {
          const href = a.getAttribute("href") || ""
          if (!href || href.startsWith("#") || href.startsWith("http")) continue
          const r = a.getBoundingClientRect()
          if (r.width < 4 || r.height < 4) continue
          if (r.bottom < 0 || r.right < 0 || r.top > vh || r.left > vw) continue
          boxes.push({
            href,
            x: Math.max(0, r.x) / vw,
            y: Math.max(0, r.y) / vh,
            w: Math.min(r.width, vw - Math.max(0, r.x)) / vw,
            h: Math.min(r.height, vh - Math.max(0, r.y)) / vh,
          })
        }
        return boxes
      },
      { vw: VIEWPORT.width, vh: VIEWPORT.height },
    )

    const mapped = []
    for (const box of hotspots) {
      const targetPageId = fileToPageId(box.href)
      if (!targetPageId || targetPageId === meta.id) continue
      mapped.push({
        x: Number(box.x.toFixed(4)),
        y: Number(box.y.toFixed(4)),
        w: Number(box.w.toFixed(4)),
        h: Number(box.h.toFixed(4)),
        targetPageId,
      })
    }

    manifestPages.push({
      id: meta.id,
      title: meta.title,
      file: meta.file,
      image: meta.image,
      hotspots: mapped,
    })
  }

  await browser.close()

  const manifest = {
    version: 1,
    entryPageId: "home",
    viewport: VIEWPORT,
    commit,
    capturedAt: new Date().toISOString(),
    pages: manifestPages,
  }
  fs.writeFileSync(
    path.join(outDir, "manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
  )
  return manifest
}

function writePages(workDir, variant) {
  for (const page of PAGES) {
    fs.writeFileSync(path.join(workDir, page.file), renderPage(variant, page))
  }
}

async function main() {
  const playwright = loadPlaywright()
  const original = git(["branch", "--show-current"]) || "main"

  console.log("Building + capturing variants…")

  for (const variant of Object.values(VARIANTS)) {
    const only = (process.env.ONLY_BRANCHES || '').split(',').map(s => s.trim()).filter(Boolean)
    if (only.length && !only.includes(variant.branch)) continue
    console.log(`\n→ ${variant.branch}`)
    git(["checkout", variant.branch])
    fs.rmSync(path.join(REPO, CAPTURE_DIR), { recursive: true, force: true })

    writePages(REPO, variant)
    const tipBefore = git(["rev-parse", "HEAD"])
    const manifest = await captureBranch(playwright, REPO, tipBefore)

    git([
      "add",
      "index.html",
      "product.html",
      "docs.html",
      "pricing.html",
      CAPTURE_DIR,
    ])
    const status = git(["status", "--porcelain"])
    if (!status) {
      console.log("  (no changes)")
      continue
    }
    git([
      "commit",
      "-m",
      `Add multi-page Vibe ${variant.label} + navigable screenshot capture.`,
    ])
    const tip = git(["rev-parse", "HEAD"])
    const manifestPath = path.join(REPO, CAPTURE_DIR, "manifest.json")
    const m = JSON.parse(fs.readFileSync(manifestPath, "utf8"))
    m.commit = tip
    fs.writeFileSync(manifestPath, `${JSON.stringify(m, null, 2)}\n`)
    git(["add", `${CAPTURE_DIR}/manifest.json`])
    if (git(["status", "--porcelain"])) {
      git(["commit", "--amend", "--no-edit"])
    }
    console.log(
      `  captured ${manifest.pages.length} pages @ ${git(["rev-parse", "--short", "HEAD"])}`,
    )
  }

  // Keep scripts on main for docs
  git(["checkout", "main"])
  const scriptSrc = path.join(REPO, "scripts", "build-and-capture.mjs")
  // scripts may not exist on main checkout — rewrite from this file's source via re-checkout
  // After checkout main, scripts/ is gone unless committed on main. Commit script on main separately below.
  if (!fs.existsSync(path.join(REPO, "scripts"))) {
    fs.mkdirSync(path.join(REPO, "scripts"), { recursive: true })
  }
  // Re-copy from bold branch tip
  const scriptBlob = git([
    "show",
    "emmaisdesigning-homepage-bold:scripts/build-and-capture.mjs",
  ])
  fs.writeFileSync(scriptSrc, scriptBlob)
  git(["add", "scripts/build-and-capture.mjs"])
  if (git(["status", "--porcelain"])) {
    git([
      "commit",
      "-m",
      "Add capture script for regenerating navigable screenshots.",
    ])
  }

  if (original !== "main") {
    try {
      git(["checkout", original])
    } catch {
      git(["checkout", "main"])
    }
  }

  console.log("\nDone. Push with: git push origin --all")
}

main().catch((err) => {
  console.error(err)
  try {
    git(["checkout", "main"])
  } catch {
    // ignore
  }
  process.exit(1)
})
