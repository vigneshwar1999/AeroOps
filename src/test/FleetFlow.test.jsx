import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.jsx'
import { fetchAircraft, releaseAircraft } from '../api/simulatedApi.js'

vi.mock('../api/simulatedApi.js', () => ({
  fetchAircraft: vi.fn(),
  releaseAircraft: vi.fn(),
}))

const grounded = {
  id: 'AC103', registration: 'N103AO', model: 'Boeing 787-9', base: 'ORD',
  status: 'AOG', utilization: 18, nextFlight: '—', route: 'Grounded',
  condition: 'Critical', flightHours: 28210, cycles: 11020, issues: 3,
  technician: 'R. Patel', lastInspection: '2026-12-02', openWorkOrders: 3,
}

function renderApp(path = '/') {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
}

beforeEach(() => {
  vi.resetAllMocks()
  fetchAircraft.mockResolvedValue([grounded])
})

describe('fleet workflow', () => {
  it('shows an error and recovers when loading is retried', async () => {
    fetchAircraft.mockRejectedValueOnce(new Error('Network unavailable'))
    const user = userEvent.setup()
    renderApp()

    expect(await screen.findByText('Network unavailable')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findAllByText('N103AO')).not.toHaveLength(0)
  })

  it('updates the aircraft and fleet summary after release', async () => {
    releaseAircraft.mockResolvedValue({
      ...grounded, status: 'In service', condition: 'Healthy', issues: 0,
      openWorkOrders: 0, nextFlight: '—', route: 'Not scheduled',
    })
    const user = userEvent.setup()
    renderApp('/aircraft/AC103')

    await user.click(await screen.findByRole('button', { name: 'Release to service' }))
    expect(screen.getByRole('heading', { name: 'Release N103AO?' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Confirm release' }))
    expect(await screen.findByRole('status')).toHaveTextContent('N103AO released to service')
    expect(screen.getByText('Not scheduled')).toBeInTheDocument()
    expect(screen.getByText('In service')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: '← Fleet overview' }))
    const summary = screen.getByRole('region', { name: 'Fleet summary' })
    expect(within(within(summary).getByText('AOG').closest('article')).getByText('0')).toBeInTheDocument()
    expect(screen.getByText(/0 aircraft/)).toBeInTheDocument()
  })

  it('rolls back a failed release and shows the error on the detail page', async () => {
    releaseAircraft.mockRejectedValue(new Error('Service unavailable'))
    const user = userEvent.setup()
    renderApp('/aircraft/AC103')

    await user.click(await screen.findByRole('button', { name: 'Release to service' }))
    await user.click(screen.getByRole('button', { name: 'Confirm release' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Service unavailable')
    expect(screen.getByText('AOG')).toBeInTheDocument()
    expect(screen.getByText('Grounded')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Release to service' })).toBeInTheDocument()
  })

  it('distinguishes a failed detail load from a missing aircraft', async () => {
    fetchAircraft.mockRejectedValueOnce(new Error('Network unavailable'))
    renderApp('/aircraft/AC103')

    expect(await screen.findByRole('alert')).toHaveTextContent('Network unavailable')
    expect(screen.queryByText('Aircraft not found')).not.toBeInTheDocument()
  })
})
