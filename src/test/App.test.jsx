import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from '../App'

describe('GenTap Application', () => {
  it('renders the application without crashing', () => {
    render(<App />)

    expect(document.body).toBeInTheDocument()
  })

  it('renders the main application container', () => {
    render(<App />)

    expect(
      document.querySelector('.page-shell')
    ).toBeInTheDocument()
  })

  it('does not display an uncaught rendering error', () => {
    expect(() => render(<App />)).not.toThrow()
  })
})