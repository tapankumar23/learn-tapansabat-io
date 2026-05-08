import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Home } from './Home'

describe('Home', () => {
  it('renders all three track cards', () => {
    render(<MemoryRouter><Home /></MemoryRouter>)
    const main = screen.getByRole('main')
    expect(within(main).getByText('Problem Solving')).toBeInTheDocument()
    expect(within(main).getByText('Coding Principles')).toBeInTheDocument()
    expect(within(main).getByText('System Design')).toBeInTheDocument()
  })
})
