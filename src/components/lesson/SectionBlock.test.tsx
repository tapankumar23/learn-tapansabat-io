import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { SectionBlock } from './SectionBlock'
import type { Section } from '../../data/types'

describe('SectionBlock', () => {
  it('renders section heading', () => {
    const section: Section = { heading: 'Core Concept', body: 'Some explanation.' }
    render(<MemoryRouter><SectionBlock section={section} /></MemoryRouter>)
    expect(screen.getByText('Core Concept')).toBeInTheDocument()
  })
  it('renders code snippet when present', () => {
    const section: Section = {
      heading: 'Template',
      body: 'Use this template.',
      code: { language: 'java', snippet: 'int x = 0;' },
    }
    render(<MemoryRouter><SectionBlock section={section} /></MemoryRouter>)
    expect(screen.getByText(/int x = 0/)).toBeInTheDocument()
  })
})
