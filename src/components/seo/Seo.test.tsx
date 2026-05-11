import { render } from '@testing-library/react'
import { Seo } from './Seo'

describe('Seo', () => {
  it('updates title, canonical url, and meta tags', () => {
    const jsonLd = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Learn with Tapan Sabat' }
    const { rerender } = render(
      <Seo
        title="Problem Solving"
        description="Master common DSA patterns."
        keywords={['dsa', 'algorithms']}
        path="/dsa"
        jsonLd={jsonLd}
      />
    )

    expect(document.title).toBe('Problem Solving | Learn with Tapan Sabat')
    expect(document.head.querySelector('meta[name="description"]')).toHaveAttribute('content', 'Master common DSA patterns.')
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute('href', 'http://learnwith.tapansabat.io/dsa')
    expect(document.head.querySelector('script[data-seo-json-ld="true"]')?.textContent).toContain('"@type":"WebSite"')

    rerender(
      <Seo
        title="Coding Principles"
        description="Learn clean code and maintainable design."
        path="/principles"
      />
    )

    expect(document.title).toBe('Coding Principles | Learn with Tapan Sabat')
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute('href', 'http://learnwith.tapansabat.io/principles')
    expect(document.head.querySelector('script[data-seo-json-ld="true"]')).not.toBeInTheDocument()
  })
})
