import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Navbar } from './Navbar'

describe('Navbar', () => {
  it('renders track links', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>)
    expect(screen.getByText('DSA')).toBeInTheDocument()
    expect(screen.getByText('Principles')).toBeInTheDocument()
    expect(screen.getByText('System Design')).toBeInTheDocument()
  })
  it('renders the site logo', () => {
    render(<MemoryRouter><Navbar /></MemoryRouter>)
    expect(screen.getByText('Learn')).toBeInTheDocument()
  })
})
