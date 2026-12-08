import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import Dashboard from '../features/Dashboard.jsx'

const records = [
  { id:'AC101', registration:'N101AO', model:'Airbus A320neo', base:'JFK', status:'In service', utilization:92, nextFlight:'16:25', route:'JFK → BOS' },
  { id:'AC103', registration:'N103AO', model:'Boeing 787-9', base:'ORD', status:'AOG', utilization:18, nextFlight:'—', route:'Grounded' },
]

describe('Dashboard', () => {
  it('filters the fleet by search text', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><Dashboard records={records} status="success" error="" reload={vi.fn()} /></MemoryRouter>)

    await user.type(screen.getByPlaceholderText(/Search tail number/i), 'N103')

    expect(screen.getAllByText('N103AO').length).toBeGreaterThan(0)
    expect(screen.queryAllByText('N101AO')).toHaveLength(0)
  })

  it('shows an empty state and can clear filters', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><Dashboard records={records} status="success" error="" reload={vi.fn()} /></MemoryRouter>)

    await user.type(screen.getByPlaceholderText(/Search tail number/i), 'not-an-aircraft')

    expect(screen.getByText('No aircraft match')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getAllByText('N101AO').length).toBeGreaterThan(0)
  })

  it('clears incompatible filters when reviewing grounded aircraft', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><Dashboard records={records} status="success" error="" reload={vi.fn()} /></MemoryRouter>)

    await user.type(screen.getByRole('textbox', { name: 'Search fleet' }), 'N101')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Base' }), 'JFK')
    await user.click(screen.getByRole('button', { name: /Review AOG fleet/ }))

    expect(screen.getByRole('combobox', { name: 'Status' })).toHaveValue('AOG')
    expect(screen.getAllByText('N103AO').length).toBeGreaterThan(0)
    expect(screen.queryAllByText('N101AO')).toHaveLength(0)
  })
})
