import { useEffect } from 'react'
import { SITE_KEYWORDS, SITE_NAME, toAbsoluteUrl } from './seoUtils'

type SeoType = 'website' | 'article'

interface SeoProps {
  title: string
  description: string
  keywords?: string[]
  type?: SeoType
  path?: string
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>
}

function upsertMeta(selector: string, attributes: Record<string, string>, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector)
  if (!element) {
    element = document.createElement('meta')
    Object.entries(attributes).forEach(([key, value]) => element?.setAttribute(key, value))
    document.head.appendChild(element)
  }

  element.setAttribute('content', content)
}

function upsertLink(selector: string, attributes: Record<string, string>) {
  let element = document.head.querySelector<HTMLLinkElement>(selector)
  if (!element) {
    element = document.createElement('link')
    document.head.appendChild(element)
  }

  Object.entries(attributes).forEach(([key, value]) => element?.setAttribute(key, value))
}

export function Seo({
  title,
  description,
  keywords = [],
  type = 'website',
  path,
  jsonLd,
}: SeoProps) {
  useEffect(() => {
    const pageTitle = title === SITE_NAME ? SITE_NAME : `${title} | ${SITE_NAME}`
    const canonicalUrl = toAbsoluteUrl(path)
    const keywordContent = [...SITE_KEYWORDS, ...keywords].join(', ')

    document.title = pageTitle

    upsertMeta('meta[name="description"]', { name: 'description' }, description)
    upsertMeta('meta[name="keywords"]', { name: 'keywords' }, keywordContent)
    upsertMeta('meta[name="robots"]', { name: 'robots' }, 'index, follow')
    upsertMeta('meta[name="author"]', { name: 'author' }, 'Tapan Sabat')
    upsertMeta('meta[property="og:type"]', { property: 'og:type' }, type)
    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name' }, SITE_NAME)
    upsertMeta('meta[property="og:title"]', { property: 'og:title' }, pageTitle)
    upsertMeta('meta[property="og:description"]', { property: 'og:description' }, description)
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl)
    upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card' }, 'summary_large_image')
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, pageTitle)
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, description)
    upsertLink('link[rel="canonical"]', { rel: 'canonical', href: canonicalUrl })

    const existingScript = document.head.querySelector<HTMLScriptElement>('script[data-seo-json-ld="true"]')
    if (jsonLd) {
      const script = existingScript ?? document.createElement('script')
      script.type = 'application/ld+json'
      script.dataset.seoJsonLd = 'true'
      script.textContent = JSON.stringify(jsonLd)

      if (!existingScript) {
        document.head.appendChild(script)
      }
    } else if (existingScript) {
      existingScript.remove()
    }
  }, [description, jsonLd, keywords, path, title, type])

  return null
}
