import faceCutoutData from './data/face-cutout.json'

export type ColumnKind = 'original' | 'imagenhub' | 'provider'

export interface ComparisonColumn {
  key: string
  label: string
  kind: ColumnKind
}

export interface ComparisonCategory {
  slug: string
  label: string
  count: number
}

export interface ComparisonImage {
  key: string
  src: string
}

export interface ComparisonCase {
  id: string
  num: string
  cat: string
  catLabel: string
  name: string
  images: ComparisonImage[]
}

export interface ComparisonDataset {
  slug: string
  title: string
  totalCount: number
  columns: ComparisonColumn[]
  categories: ComparisonCategory[]
  cases: ComparisonCase[]
}

export interface CompareModelEntry {
  slug: string
  name: string
  route: string
  subtitle: string
  status: 'ready' | 'coming-soon'
  dataset: ComparisonDataset | null
  placeholder?: {
    title: string
    description: string
    categories: string[]
    columns: ComparisonColumn[]
  }
}

export const COMPARE_MODELS: CompareModelEntry[] = [
  {
    slug: 'face-cutout',
    name: 'Face Cutout',
    route: '/compare/face-cutout',
    subtitle: 'ImagenHub vs Cutout Pro',
    status: 'ready',
    dataset: faceCutoutData as ComparisonDataset,
  },
  {
    slug: 'remove-background',
    name: 'Remove Background',
    route: '/compare/remove-background',
    subtitle: 'ImagenHub vs Other Providers',
    status: 'coming-soon',
    dataset: null,
    placeholder: {
      title: 'Remove Background Comparison',
      description:
        'Side-by-side visual benchmark comparing ImagenHub Remove Background against other providers will be published here soon.',
      categories: ['Portrait', 'Product', 'Animal & Fur', 'Complex Edges'],
      columns: [
        { key: 'orig', label: 'Original', kind: 'original' },
        { key: 'ih', label: 'ImagenHub', kind: 'imagenhub' },
        { key: 'provider', label: 'Other Providers', kind: 'provider' },
      ],
    },
  },
]

export function getCompareModel(slug: string): CompareModelEntry {
  return COMPARE_MODELS.find((m) => m.slug === slug) ?? COMPARE_MODELS[0]
}
