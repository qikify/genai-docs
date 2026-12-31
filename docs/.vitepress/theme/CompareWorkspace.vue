<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import {
  getCompareModel,
  type ComparisonCase,
  type ComparisonColumn,
  type ComparisonImage,
} from '../compare/models'

const props = defineProps<{
  model: string
}>()

const activeModel = computed(() => getCompareModel(props.model))
const dataset = computed(() => activeModel.value.dataset)

const selectedCategory = ref('all')

watch(
  () => props.model,
  () => {
    selectedCategory.value = 'all'
    closeLightbox()
  },
)

const columnMap = computed<Record<string, ComparisonColumn>>(() => {
  const map: Record<string, ComparisonColumn> = {}
  if (!dataset.value) return map
  for (const col of dataset.value.columns) {
    map[col.key] = col
  }
  return map
})

// Order columns as: Original -> Other Provider(s) -> ImagenHub
const orderedColumns = computed<ComparisonColumn[]>(() => {
  const cols = dataset.value?.columns ?? activeModel.value.placeholder?.columns ?? []
  const rank: Record<ComparisonColumn['kind'], number> = {
    original: 0,
    provider: 1,
    imagenhub: 2,
  }
  return [...cols].sort((a, b) => rank[a.kind] - rank[b.kind])
})

interface OrderedCase extends ComparisonCase {
  displayNum: string
  orderedImages: Array<ComparisonImage & { column: ComparisonColumn }>
}

const filteredCases = computed<OrderedCase[]>(() => {
  if (!dataset.value) return []
  const list =
    selectedCategory.value === 'all'
      ? dataset.value.cases
      : dataset.value.cases.filter((item) => item.cat === selectedCategory.value)

  return list.map((item) => {
    const imgByKey = new Map(item.images.map((img) => [img.key, img]))
    const orderedImages = orderedColumns.value
      .map((column) => {
        const found = imgByKey.get(column.key)
        return found ? { ...found, column } : null
      })
      .filter((entry): entry is ComparisonImage & { column: ComparisonColumn } => entry !== null)

    return {
      ...item,
      displayNum: item.num.replace(/^#/, ''),
      orderedImages,
    }
  })
})

function selectCategory(slug: string) {
  selectedCategory.value = slug
  if (typeof window !== 'undefined' && window.scrollY > 180) {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }
}

/* ---- Lightbox for close inspection ---- */
const lightboxCase = ref<OrderedCase | null>(null)
const lightboxColIdx = ref(0)
const lightboxBackdrop = ref<'checker' | 'light' | 'dark'>('checker')

const lightboxItem = computed(() => {
  if (!lightboxCase.value) return null
  return lightboxCase.value.orderedImages[lightboxColIdx.value] ?? null
})

function openLightbox(item: OrderedCase, colIndex: number) {
  lightboxCase.value = item
  lightboxColIdx.value = colIndex
  if (typeof document !== 'undefined') {
    document.body.style.overflow = 'hidden'
  }
}

function closeLightbox() {
  lightboxCase.value = null
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
}

function stepLightbox(delta: number) {
  if (!lightboxCase.value) return
  const count = lightboxCase.value.orderedImages.length
  lightboxColIdx.value = (lightboxColIdx.value + delta + count) % count
}

function onKeyDown(e: KeyboardEvent) {
  if (!lightboxCase.value) return
  if (e.key === 'Escape') {
    closeLightbox()
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    stepLightbox(1)
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
    stepLightbox(-1)
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  const catParam = new URLSearchParams(window.location.search).get('cat')
  if (catParam && dataset.value?.categories.some((c) => c.slug === catParam)) {
    selectedCategory.value = catParam
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
})
</script>

<template>
  <div class="ih-compare">
    <!-- Populated Comparison View -->
    <template v-if="dataset">
      <div class="ih-toolbar">
        <div class="ih-pills" role="tablist" aria-label="Filter by category">
          <button
            type="button"
            role="tab"
            class="ih-pill"
            :class="{ active: selectedCategory === 'all' }"
            :aria-selected="selectedCategory === 'all'"
            @click="selectCategory('all')"
          >
            <span>All</span>
            <span class="ih-pill-count">{{ dataset.totalCount }}</span>
          </button>
          <button
            v-for="cat in dataset.categories"
            :key="cat.slug"
            type="button"
            role="tab"
            class="ih-pill"
            :class="{ active: selectedCategory === cat.slug }"
            :aria-selected="selectedCategory === cat.slug"
            @click="selectCategory(cat.slug)"
          >
            <span>{{ cat.label }}</span>
            <span class="ih-pill-count">{{ cat.count }}</span>
          </button>
        </div>

        <span class="ih-showing">
          {{ filteredCases.length }} / {{ dataset.totalCount }}
        </span>
      </div>

      <div class="ih-list">
        <section
          v-for="(item, idx) in filteredCases"
          :key="item.id"
          :id="`case-${item.id}`"
          class="ih-card"
          :data-cat="item.cat"
        >
          <header class="ih-card-head">
            <span class="ih-card-num">{{ item.displayNum }}</span>
            <span class="ih-card-cat">{{ item.catLabel }}</span>
            <span class="ih-card-file">{{ item.name }}</span>
          </header>

          <div
            class="ih-grid"
            :style="{ '--ih-cols': item.orderedImages.length }"
          >
            <figure
              v-for="(entry, colIdx) in item.orderedImages"
              :key="entry.key"
              class="ih-col"
            >
              <button
                type="button"
                class="ih-frame"
                :class="{
                  'ih-frame-orig': entry.column.kind === 'original',
                  'ih-frame-checker': entry.column.kind !== 'original',
                }"
                :title="`Inspect ${entry.column.label} — ${item.name}`"
                @click="openLightbox(item, colIdx)"
              >
                <img
                  :src="withBase(entry.src)"
                  :alt="`${entry.column.label} — ${item.name}`"
                  :loading="idx < 6 ? 'eager' : 'lazy'"
                  decoding="async"
                />
              </button>

              <figcaption
                class="ih-caption"
                :class="{ 'is-brand': entry.column.kind === 'imagenhub' }"
              >
                {{ entry.column.label }}
              </figcaption>
            </figure>
          </div>

          <footer v-if="item.source" class="ih-card-source">
            <span class="ih-source-prefix">Original:</span>
            <a
              v-if="item.source.url"
              :href="item.source.url"
              target="_blank"
              rel="noopener noreferrer"
              class="ih-source-link"
            >{{ item.source.label }}</a>
            <span v-else class="ih-source-text">{{ item.source.label }}</span>
            <template v-if="item.source.licenseLabel">
              <span class="ih-source-sep" aria-hidden="true">·</span>
              <a
                v-if="item.source.licenseUrl"
                :href="item.source.licenseUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="ih-source-license"
              >{{ item.source.licenseLabel }}</a>
              <span v-else class="ih-source-license">{{ item.source.licenseLabel }}</span>
            </template>
            <template v-if="item.source.author">
              <span class="ih-source-sep" aria-hidden="true">·</span>
              <span class="ih-source-author">{{ item.source.author }}</span>
            </template>
          </footer>
        </section>
      </div>
    </template>

    <!-- Coming-Soon Placeholder View (Remove Background / future models) -->
    <template v-else>
      <div v-if="activeModel.placeholder?.categories?.length" class="ih-toolbar ih-toolbar-static">
        <div class="ih-pills">
          <span
            v-for="cat in activeModel.placeholder.categories"
            :key="cat"
            class="ih-pill ih-pill-muted"
          >
            {{ cat }}
          </span>
        </div>
        <span class="ih-showing">Coming soon</span>
      </div>

      <section class="ih-card ih-card-preview" aria-label="Comparison layout preview">
        <header class="ih-card-head">
          <span class="ih-card-num">001</span>
          <span class="ih-card-cat">Preview layout</span>
          <span class="ih-card-file">benchmark_sample.jpg</span>
        </header>

        <div
          class="ih-grid"
          :style="{ '--ih-cols': orderedColumns.length }"
        >
          <figure
            v-for="col in orderedColumns"
            :key="col.key"
            class="ih-col"
          >
            <div
              class="ih-frame ih-frame-placeholder"
              :class="{
                'ih-frame-orig': col.kind === 'original',
                'ih-frame-checker': col.kind !== 'original',
              }"
            >
              <div class="ih-placeholder-chip">
                <span class="ih-placeholder-title">
                  {{ col.kind === 'original' ? 'Source image' : 'Pending dataset' }}
                </span>
              </div>
            </div>

            <figcaption
              class="ih-caption"
              :class="{ 'is-brand': col.kind === 'imagenhub' }"
            >
              {{ col.label }}
            </figcaption>
          </figure>
        </div>
      </section>

      <p class="ih-coming-note">
        In the meantime, explore the full
        <a :href="withBase('/compare/face-cutout')">Face Cutout comparison (150 images)</a>.
      </p>
    </template>

    <!-- Lightbox Modal -->
    <Teleport to="body">
      <div
        v-if="lightboxCase && lightboxItem"
        class="ih-lb-overlay"
        role="dialog"
        aria-modal="true"
        :aria-label="`Inspect ${lightboxCase.name}`"
        @click.self="closeLightbox"
      >
        <div class="ih-lb-dialog">
          <div class="ih-lb-header">
            <div class="ih-lb-meta">
              <span class="ih-card-num">{{ lightboxCase.displayNum }}</span>
              <span class="ih-card-cat">{{ lightboxCase.catLabel }}</span>
              <span class="ih-lb-file">{{ lightboxCase.name }}</span>
            </div>

            <div class="ih-lb-controls">
              <div class="ih-lb-segment" role="tablist" aria-label="Switch column">
                <button
                  v-for="(entry, idx) in lightboxCase.orderedImages"
                  :key="entry.key"
                  type="button"
                  role="tab"
                  class="ih-lb-btn"
                  :class="{
                    active: idx === lightboxColIdx,
                    'is-brand': entry.column.kind === 'imagenhub',
                  }"
                  :aria-selected="idx === lightboxColIdx"
                  @click="lightboxColIdx = idx"
                >
                  {{ entry.column.label }}
                </button>
              </div>

              <div
                v-if="lightboxItem.column.kind !== 'original'"
                class="ih-lb-segment"
                aria-label="Preview background"
              >
                <button
                  type="button"
                  class="ih-lb-btn"
                  :class="{ active: lightboxBackdrop === 'checker' }"
                  @click="lightboxBackdrop = 'checker'"
                >Grid</button>
                <button
                  type="button"
                  class="ih-lb-btn"
                  :class="{ active: lightboxBackdrop === 'light' }"
                  @click="lightboxBackdrop = 'light'"
                >Light</button>
                <button
                  type="button"
                  class="ih-lb-btn"
                  :class="{ active: lightboxBackdrop === 'dark' }"
                  @click="lightboxBackdrop = 'dark'"
                >Dark</button>
              </div>

              <button
                type="button"
                class="ih-lb-close"
                aria-label="Close"
                @click="closeLightbox"
              >✕</button>
            </div>
          </div>

          <div
            class="ih-lb-stage"
            :class="[
              lightboxItem.column.kind === 'original'
                ? 'stage-orig'
                : `stage-${lightboxBackdrop}`,
            ]"
          >
            <img
              :src="withBase(lightboxItem.src)"
              :alt="`${lightboxItem.column.label} — ${lightboxCase.name}`"
            />
          </div>

          <div class="ih-lb-footer">
            <span v-if="lightboxCase.source" class="ih-lb-source">
              Original:
              <a
                v-if="lightboxCase.source.url"
                :href="lightboxCase.source.url"
                target="_blank"
                rel="noopener noreferrer"
                class="ih-source-link"
              >{{ lightboxCase.source.label }}</a>
              <span v-else>{{ lightboxCase.source.label }}</span>
              <template v-if="lightboxCase.source.licenseLabel">
                ·
                <a
                  v-if="lightboxCase.source.licenseUrl"
                  :href="lightboxCase.source.licenseUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="ih-source-license"
                >{{ lightboxCase.source.licenseLabel }}</a>
                <span v-else>{{ lightboxCase.source.licenseLabel }}</span>
              </template>
              <template v-if="lightboxCase.source.author">
                · <span class="ih-source-author">{{ lightboxCase.source.author }}</span>
              </template>
            </span>
            <span class="ih-lb-hint">Use ← / → to compare · Esc to close</span>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style>
.ih-compare,
.ih-lb-overlay {
  --ih-checker-a: #ffffff;
  --ih-checker-b: #efefef;
}

.dark .ih-compare,
.dark .ih-lb-overlay {
  --ih-checker-a: #1a1a1a;
  --ih-checker-b: #252525;
}
</style>

<style scoped>
.ih-compare {
  margin-top: 24px;
  font-family: var(--vp-font-family-base);
}

/* ---- Category Filter Bar ---- */
.ih-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 16px;
  margin: 0 -4px 20px;
  padding: 12px 4px;
  background: var(--vp-c-bg);
  border-bottom: 1px solid var(--vp-c-divider);
}

@media (min-width: 960px) {
  .ih-toolbar {
    position: sticky;
    top: var(--vp-nav-height, 64px);
    z-index: 15;
    background: color-mix(in srgb, var(--vp-c-bg) 90%, transparent);
    backdrop-filter: blur(12px);
  }
}

.ih-toolbar-static {
  position: static;
  background: var(--vp-c-bg);
  backdrop-filter: none;
}

.ih-pills {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.ih-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-base);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.3;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
}

.ih-pill:hover {
  border-color: var(--vp-c-border);
  color: var(--vp-c-text-1);
}

.ih-pill.active {
  background: var(--vp-button-brand-bg);
  border-color: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
}

.ih-pill-count {
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  font-weight: 500;
  opacity: 0.65;
}

.ih-pill.active .ih-pill-count {
  opacity: 0.78;
}

.ih-pill-muted {
  cursor: default;
  color: var(--vp-c-text-3);
  background: var(--vp-c-bg-alt);
}

.ih-pill-muted:hover {
  border-color: var(--vp-c-divider);
  color: var(--vp-c-text-3);
}

.ih-showing {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-3);
  font-variant-numeric: tabular-nums;
}

/* ---- Comparison Cards ---- */
.ih-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.ih-card {
  scroll-margin-top: 140px;
  padding: 18px 20px 16px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  transition: border-color 0.2s ease;
}

.ih-card:hover {
  border-color: var(--vp-c-border);
}

.ih-card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 14px;
}

.ih-card-num {
  font-family: var(--vp-font-family-mono);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--vp-c-text-1);
  font-variant-numeric: tabular-nums;
}

.ih-card-cat {
  font-size: 14px;
  font-weight: 400;
  color: var(--vp-c-text-2);
}

.ih-card-file {
  margin-left: auto;
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  color: var(--vp-c-text-3);
  word-break: break-all;
}

@media (max-width: 640px) {
  .ih-card-file {
    margin-left: 0;
    width: 100%;
  }
}

.ih-grid {
  display: grid;
  grid-template-columns: repeat(var(--ih-cols, 3), minmax(0, 1fr));
  gap: 14px;
}

.ih-col {
  margin: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.ih-frame {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 1 / 1;
  padding: 0;
  border: none;
  border-radius: 10px;
  overflow: hidden;
  cursor: zoom-in;
  transition: opacity 0.15s ease;
}

.ih-frame:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.ih-frame-orig {
  background: var(--vp-c-bg-soft);
}

.ih-frame-checker {
  background-color: var(--ih-checker-a);
  background-image:
    linear-gradient(45deg, var(--ih-checker-b) 25%, transparent 25%),
    linear-gradient(-45deg, var(--ih-checker-b) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, var(--ih-checker-b) 75%),
    linear-gradient(-45deg, transparent 75%, var(--ih-checker-b) 75%);
  background-size: 20px 20px;
  background-position: 0 0, 0 10px, 10px -10px, -10px 0;
}

.ih-frame img {
  position: absolute;
  inset: 8px;
  display: block;
  width: calc(100% - 16px);
  height: calc(100% - 16px);
  max-width: none;
  object-fit: contain;
  object-position: center;
  margin: 0;
  border-radius: 6px;
}

.ih-caption {
  margin-top: 10px;
  text-align: center;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--vp-c-text-2);
}

.ih-caption.is-brand {
  color: var(--vp-c-brand-1);
  font-weight: 700;
}

.ih-card-source {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid color-mix(in srgb, var(--vp-c-divider) 65%, transparent);
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--vp-c-text-3);
}

.ih-source-prefix {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.ih-source-text {
  color: var(--vp-c-text-2);
}

.ih-source-link,
.ih-source-license {
  color: var(--vp-c-text-2) !important;
  text-decoration: none !important;
  border-bottom: 1px solid transparent;
  transition: color 0.15s ease, border-color 0.15s ease;
}

.ih-source-link:hover,
.ih-source-license:hover {
  color: var(--vp-c-text-1) !important;
  border-bottom-color: var(--vp-c-default-1);
}

.ih-source-sep {
  opacity: 0.6;
}

.ih-source-license {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  color: var(--vp-c-text-3) !important;
}

.ih-source-author {
  color: var(--vp-c-text-3);
}

@media (max-width: 768px) {
  .ih-card {
    padding: 14px 14px 12px;
  }

  .ih-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }

  .ih-frame {
    aspect-ratio: auto;
    height: 280px;
  }
}

/* ---- Placeholder (Remove Background) ---- */
.ih-card-preview {
  border-style: dashed;
}

.ih-frame-placeholder {
  display: grid;
  place-items: center;
  cursor: default;
}

.ih-placeholder-chip {
  padding: 6px 12px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--vp-c-bg) 88%, transparent);
  border: 1px solid var(--vp-c-divider);
}

.ih-placeholder-title {
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}

.ih-coming-note {
  margin-top: 16px;
  font-size: 14px;
  color: var(--vp-c-text-2);
}

/* ---- Lightbox Modal ---- */
.ih-lb-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(10, 10, 12, 0.78);
  backdrop-filter: blur(6px);
  font-family: var(--vp-font-family-base);
}

.ih-lb-dialog {
  width: min(1160px, 100%);
  max-height: calc(100vh - 40px);
  display: flex;
  flex-direction: column;
  border-radius: 14px;
  overflow: hidden;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.4);
}

.ih-lb-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 16px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-alt);
}

.ih-lb-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
}

.ih-lb-file {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.ih-lb-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.ih-lb-segment {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
}

.ih-lb-btn {
  padding: 5px 10px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background-color 0.12s ease, color 0.12s ease;
}

.ih-lb-btn:hover {
  color: var(--vp-c-text-1);
}

.ih-lb-btn.active {
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

.ih-lb-btn.active.is-brand {
  color: var(--vp-c-brand-1);
  font-weight: 700;
}

.ih-lb-close {
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 13px;
  cursor: pointer;
}

.ih-lb-close:hover {
  color: var(--vp-c-text-1);
  border-color: var(--vp-c-border);
}

.ih-lb-stage {
  flex: 1;
  min-height: 0;
  display: grid;
  place-items: center;
  padding: 20px;
  overflow: auto;
}

.ih-lb-stage.stage-checker {
  background-color: var(--ih-checker-a);
  background-image:
    linear-gradient(45deg, var(--ih-checker-b) 25%, transparent 25%),
    linear-gradient(-45deg, var(--ih-checker-b) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, var(--ih-checker-b) 75%),
    linear-gradient(-45deg, transparent 75%, var(--ih-checker-b) 75%);
  background-size: 20px 20px;
  background-position: 0 0, 0 10px, 10px -10px, -10px 0;
}

.ih-lb-stage.stage-light {
  background: #ffffff;
}

.ih-lb-stage.stage-dark {
  background: #121212;
}

.ih-lb-stage.stage-orig {
  background: var(--vp-c-bg-soft);
}

.ih-lb-stage img {
  max-width: 100%;
  max-height: calc(100vh - 200px);
  object-fit: contain;
  display: block;
}

.ih-lb-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  padding: 9px 16px;
  border-top: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-alt);
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}

.ih-lb-source {
  font-family: var(--vp-font-family-base);
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.ih-lb-hint {
  margin-left: auto;
}
</style>
