export const SITE_NAME = 'Learn with Tapan Sabat'
export const SITE_DESCRIPTION =
  'Interactive lessons on data structures and algorithms, coding principles, and system design for software engineers.'
export const SITE_KEYWORDS = [
  'data structures and algorithms',
  'system design',
  'software engineering principles',
  'coding interview preparation',
  'java interview questions',
]
export const SITE_URL = 'http://learnwith.tapansabat.io'

function normalizePath(path?: string) {
  if (!path) return window.location.pathname
  return path.startsWith('/') ? path : `/${path}`
}

export function toAbsoluteUrl(path?: string) {
  return new URL(normalizePath(path), SITE_URL).toString()
}

export function createBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path),
    })),
  }
}

export function createCourseJsonLd(options: {
  name: string
  description: string
  path: string
  lessonTitles: string[]
}) {
  const { name, description, path, lessonTitles } = options

  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name,
    description,
    provider: {
      '@type': 'Person',
      name: 'Tapan Sabat',
    },
    url: toAbsoluteUrl(path),
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'online',
    },
    teaches: lessonTitles,
  }
}

export function createArticleJsonLd(options: {
  headline: string
  description: string
  path: string
  keywords: string[]
}) {
  const { headline, description, path, keywords } = options

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    author: {
      '@type': 'Person',
      name: 'Tapan Sabat',
    },
    publisher: {
      '@type': 'Person',
      name: 'Tapan Sabat',
    },
    url: toAbsoluteUrl(path),
    keywords,
    inLanguage: 'en',
  }
}

export function createCollectionPageJsonLd(options: {
  name: string
  description: string
  path: string
  items: Array<{ name: string; path: string }>
}) {
  const { name, description, path, items } = options

  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: toAbsoluteUrl(path),
    hasPart: items.map((item) => ({
      '@type': 'CreativeWork',
      name: item.name,
      url: toAbsoluteUrl(item.path),
    })),
  }
}
