import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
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
    .replace(/&#39;/g, "'")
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

function parseComparisonHtml(html, modelSlug, assetsDir) {
  const titleMatch = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1].trim()) : modelSlug

  const categories = []
  const tabRegex = /<button[^>]*class="[^"]*\bcat-tab\b[^"]*"[^>]*data-cat="([^"]+)"[^>]*>([\s\S]*?)<\/button>/gi
  let tabMatch
  while ((tabMatch = tabRegex.exec(html)) !== null) {
    const slug = tabMatch[1].trim()
    if (slug === 'all') continue
    const rawLabel = decodeHtmlEntities(tabMatch[2].replace(/<[^>]+>/g, '').trim())
    const label = rawLabel.replace(/\s*\(\d+\)\s*$/, '').trim()
    categories.push({ slug, label })
  }

  rmSync(assetsDir, { recursive: true, force: true })
  mkdirSync(assetsDir, { recursive: true })

  const sectionRegex = /<section\s+class="case"\s+data-cat="([^"]+)">([\s\S]*?)<\/section>/gi
  const figureRegex = /<figure\s+class="([^"]*)"><figcaption>([\s\S]*?)<\/figcaption><div\s+class="([^"]*)"><img[^>]*src="data:(image\/[^;]+);base64,([A-Za-z0-9+/=]+)"[^>]*><\/div><\/figure>/gi

  const columnsMeta = []
  const cases = []
  const categoryOrder = new Map(categories.map((c, idx) => [c.slug, { ...c, count: 0, order: idx }]))

  let secMatch
  let index = 0
  while ((secMatch = sectionRegex.exec(html)) !== null) {
    index++
    const catSlug = secMatch[1].trim()
    const body = secMatch[2]

    const numMatch = body.match(/<span\s+class="num">([\s\S]*?)<\/span>/i)
    const catLabelMatch = body.match(/<span\s+class="pill-cat">([\s\S]*?)<\/span>/i)
    const nameMatch = body.match(/<span\s+class="name">([\s\S]*?)<\/span>/i)

    const num = numMatch ? decodeHtmlEntities(numMatch[1].trim()) : `#${String(index).padStart(3, '0')}`
    const catLabel = catLabelMatch ? decodeHtmlEntities(catLabelMatch[1].trim()) : catSlug
    const name = nameMatch ? decodeHtmlEntities(nameMatch[1].trim()) : `sample-${index}`
    const filePrefix = String(index).padStart(3, '0')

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

    cases.push({
      id: filePrefix,
      num,
      cat: catSlug,
      catLabel,
      name,
      images,
    })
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

const [, , inputArg, modelSlugArg] = process.argv

if (!inputArg || !modelSlugArg) {
  console.error('Usage: node scripts/import-comparison.mjs <input.html> <model-slug>')
  process.exit(1)
}

const inputPath = resolve(process.cwd(), inputArg)
const modelSlug = slugify(modelSlugArg)
const assetsDir = resolve(repoRoot, 'docs/public/compare-assets', modelSlug)
const dataPath = resolve(repoRoot, 'docs/.vitepress/compare/data', `${modelSlug}.json`)

const html = readFileSync(inputPath, 'utf8')
const dataset = parseComparisonHtml(html, modelSlug, assetsDir)

mkdirSync(dirname(dataPath), { recursive: true })
writeFileSync(dataPath, `${JSON.stringify(dataset, null, 2)}\n`, 'utf8')

console.log(
  `Imported "${dataset.title}" (${dataset.totalCount} cases, ${dataset.columns.length} columns) → ${dataPath}`
)
