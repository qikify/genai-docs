import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(__dirname, '..')

function decodeHtmlEntities(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/gi, "'")
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function extensionFromMime(mime) {
  switch (mime.toLowerCase()) {
    case 'image/webp':
      return 'webp'
    case 'image/png':
      return 'png'
    case 'image/jpeg':
    case 'image/jpg':
      return 'jpg'
    case 'image/avif':
      return 'avif'
    default:
      return 'bin'
  }
}

export function formatLicenseLabel(url) {
  if (!url) return null
  const lower = url.toLowerCase()
  if (lower.includes('publicdomain/zero/1.0')) return 'CC0 1.0'
  if (lower.includes('flickr.com/commons/usage')) return 'Flickr Commons'
  const ccMatch = lower.match(/creativecommons\.org\/licenses\/([a-z-]+)\/([0-9.]+)/)
  if (ccMatch) {
    return `CC ${ccMatch[1].toUpperCase()} ${ccMatch[2]}`
  }
  return 'License'
}

export function formatSourceRecord(raw) {
  if (!raw) return null
  const rawLabel = (raw.original_label || raw.source_dataset || '').trim()
  const label = rawLabel.replace(/^Original\s*[—–-]\s*/i, '').trim() || raw.source_dataset || 'Unknown'
  const licenseUrl = raw.license_url || null
  return {
    dataset: raw.source_dataset || label,
    label,
    url: raw.source_url || null,
    licenseLabel: formatLicenseLabel(licenseUrl),
    licenseUrl,
    author: raw.author || null,
  }
}

function parseInlineSourceNote(sectionHtml) {
  const noteMatch = sectionHtml.match(/<div\s+class="src-note">([\s\S]*?)<\/div>/i)
  if (!noteMatch) return null
  const inner = noteMatch[1].trim()

  const links = []
  const linkRegex = /<a\s+[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi
  let m
  while ((m = linkRegex.exec(inner)) !== null) {
    links.push({
      href: decodeHtmlEntities(m[1].trim()),
      text: decodeHtmlEntities(m[2].replace(/<[^>]+>/g, '').trim()),
    })
  }

  const primary = links[0] ?? null
  const licenseLink = links[1] ?? null

  const parenMatch = inner.match(/\(([^()]*?(?:<a[\s\S]*?<\/a>)?[^()]*)\)\s*$/i)
  let licenseLabel = licenseLink ? licenseLink.text : null
  let licenseUrl = licenseLink ? licenseLink.href : null
  let author = null

  if (parenMatch) {
    const plainParen = decodeHtmlEntities(parenMatch[1].replace(/<[^>]+>/g, '').trim())
    const parts = plainParen.split('·').map((p) => p.trim()).filter(Boolean)
    if (!licenseLabel && parts[0]) {
      licenseLabel = parts[0]
    }
    if (parts.length > 1) {
      author = parts.slice(1).join(' · ')
    }
  }

  if (author) {
    author = author.replace(/^Unknown authorUnknown author$/i, 'Unknown author').trim()
  }

  if (licenseLabel === 'CC0' && licenseUrl?.includes('zero/1.0')) {
    licenseLabel = 'CC0 1.0'
  }

  const fallbackText = decodeHtmlEntities(inner.replace(/<[^>]+>/g, '').replace(/^Source:\s*/i, '').trim())
  const label = primary?.text || fallbackText
  const dataset = label.split(/\s*[—–-]\s*/)[0]?.trim() || label

  return {
    dataset,
    label,
    url: primary?.href || null,
    licenseLabel,
    licenseUrl,
    author,
  }
}

function loadSourceLookup(sourcesPath) {
  if (!sourcesPath || !existsSync(sourcesPath)) return null
  const parsed = JSON.parse(readFileSync(sourcesPath, 'utf8'))
  return parsed.by_filename || null
}

function parseComparisonHtmlFiles(htmlInputs, modelSlug, assetsDir, sourceByFilename) {
  rmSync(assetsDir, { recursive: true, force: true })
  mkdirSync(assetsDir, { recursive: true })

  let title = modelSlug
  const columnsMeta = []
  const cases = []
  const categoryOrder = new Map()

  const tabRegex = /<button[^>]*class="[^"]*\bcat-tab\b[^"]*"[^>]*data-cat="([^"]+)"[^>]*>([\s\S]*?)<\/button>/gi
  const sectionRegex = /<section\s+class="case"\s+data-cat="([^"]+)">([\s\S]*?)<\/section>/gi
  const figureRegex = /<figure\s+class="([^"]*)"><figcaption>([\s\S]*?)<\/figcaption><div\s+class="([^"]*)"><img[^>]*src="data:(image\/[^;]+);base64,([A-Za-z0-9+/=]+)"[^>]*><\/div>[\s\S]*?<\/figure>/gi

  let index = 0

  for (let fileIdx = 0; fileIdx < htmlInputs.length; fileIdx++) {
    const html = htmlInputs[fileIdx]

    if (fileIdx === 0) {
      const titleMatch = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)
      if (titleMatch) title = decodeHtmlEntities(titleMatch[1].trim())
    }

    tabRegex.lastIndex = 0
    let tabMatch
    while ((tabMatch = tabRegex.exec(html)) !== null) {
      const slug = tabMatch[1].trim()
      if (slug === 'all' || categoryOrder.has(slug)) continue
      const rawLabel = decodeHtmlEntities(tabMatch[2].replace(/<[^>]+>/g, '').trim())
      const label = rawLabel.replace(/\s*\(\d+\)\s*$/, '').trim()
      categoryOrder.set(slug, { slug, label, count: 0, order: categoryOrder.size })
    }

    sectionRegex.lastIndex = 0
    let secMatch
    while ((secMatch = sectionRegex.exec(html)) !== null) {
      index++
      const catSlug = secMatch[1].trim()
      const body = secMatch[2]

      const catLabelMatch = body.match(/<span\s+class="pill-cat">([\s\S]*?)<\/span>/i)
      const nameMatch = body.match(/<span\s+class="name">([\s\S]*?)<\/span>/i)

      const filePrefix = String(index).padStart(3, '0')
      const num = `#${filePrefix}`
      const catLabel = catLabelMatch ? decodeHtmlEntities(catLabelMatch[1].trim()) : catSlug
      const name = nameMatch ? decodeHtmlEntities(nameMatch[1].trim()) : `sample-${index}`

      if (!categoryOrder.has(catSlug)) {
        categoryOrder.set(catSlug, {
          slug: catSlug,
          label: catLabel,
          count: 0,
          order: categoryOrder.size,
        })
      }
      categoryOrder.get(catSlug).count += 1

      const images = []
      figureRegex.lastIndex = 0
      let figMatch
      let colIdx = 0
      while ((figMatch = figureRegex.exec(body)) !== null) {
        const figClass = figMatch[1].trim()
        const label = decodeHtmlEntities(figMatch[2].trim())
        const frameClass = figMatch[3].trim()
        const mime = figMatch[4].trim()
        const base64Data = figMatch[5]

        const colKey = slugify(figClass.replace(/^col-/, '') || label || `col-${colIdx + 1}`)
        const ext = extensionFromMime(mime)
        const filename = `${filePrefix}-${colKey}.${ext}`
        const outPath = resolve(assetsDir, filename)

        writeFileSync(outPath, Buffer.from(base64Data, 'base64'))

        if (index === 1) {
          columnsMeta.push({
            key: colKey,
            label,
            kind: /\bcol-ih\b/.test(figClass)
              ? 'imagenhub'
              : /\bcol-orig\b/.test(figClass) || /\bframe-orig\b/.test(frameClass)
                ? 'original'
                : 'provider',
          })
        }

        images.push({
          key: colKey,
          src: `/compare-assets/${modelSlug}/${filename}`,
        })
        colIdx++
      }

      const source =
        parseInlineSourceNote(body) ??
        (sourceByFilename ? formatSourceRecord(sourceByFilename[name]) : null)

      cases.push({
        id: filePrefix,
        num,
        cat: catSlug,
        catLabel,
        name,
        ...(source ? { source } : {}),
        images,
      })
    }
  }

  const finalCategories = Array.from(categoryOrder.values())
    .sort((a, b) => a.order - b.order)
    .map(({ slug, label, count }) => ({ slug, label, count }))

  return {
    slug: modelSlug,
    title,
    totalCount: cases.length,
    columns: columnsMeta,
    categories: finalCategories,
    cases,
  }
}

const args = process.argv.slice(2)
let sourcesArg = null
const inputArgs = []
let modelSlugArg = null

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--sources') {
    sourcesArg = args[++i]
  } else if (args[i] === '--model') {
    modelSlugArg = args[++i]
  } else {
    inputArgs.push(args[i])
  }
}

// Backwards-compatible positional syntax: <input.html> <model-slug>
if (!modelSlugArg && inputArgs.length >= 2 && !inputArgs[inputArgs.length - 1].endsWith('.html')) {
  modelSlugArg = inputArgs.pop()
}

if (inputArgs.length === 0 || !modelSlugArg) {
  console.error(
    'Usage: node scripts/import-comparison.mjs <input1.html> [input2.html ...] <model-slug> [--sources <sources.json>]'
  )
  process.exit(1)
}

const modelSlug = slugify(modelSlugArg)
const assetsDir = resolve(repoRoot, 'docs/public/compare-assets', modelSlug)
const dataPath = resolve(repoRoot, 'docs/.vitepress/compare/data', `${modelSlug}.json`)
const defaultSourcesPath = resolve(repoRoot, 'chosen_image_sources.json')
const sourcesPath = sourcesArg ? resolve(process.cwd(), sourcesArg) : defaultSourcesPath
const sourceByFilename = loadSourceLookup(sourcesPath)

const htmlInputs = inputArgs.map((arg) => readFileSync(resolve(process.cwd(), arg), 'utf8'))
const dataset = parseComparisonHtmlFiles(htmlInputs, modelSlug, assetsDir, sourceByFilename)

mkdirSync(dirname(dataPath), { recursive: true })
writeFileSync(dataPath, `${JSON.stringify(dataset, null, 2)}\n`, 'utf8')

const withSource = dataset.cases.filter((c) => c.source).length
console.log(
  `Imported "${dataset.title}" from ${htmlInputs.length} file(s) (${dataset.totalCount} cases, ${dataset.categories.length} categories, ${withSource} with source) → ${dataPath}`
)
