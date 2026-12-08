import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import AircraftDetail from '../features/AircraftDetail.jsx'

const aircraft = { id:'AC103', registration:'N103AO', model:'Boeing 787-9', base:'ORD', status:'AOG', utilization:18, nextFlight:'—', route:'Grounded', condition:'Critical', flightHours:28210, cycles:11020, issues:3, technician:'R. Patel', lastInspection:'2026-12-02', openWorkOrders:3 }

describe('AircraftDetail', () => {
  it('requires confirmation before releasing an aircraft', async () => {
    const user = userEvent.setup()
    const release = vi.fn().mockResolvedValue(true)
    render(
      <MemoryRouter initialEntries={['/aircraft/AC103']}>
        <Routes><Route path="/aircraft/:id" element={<AircraftDetail records={[aircraft]} release={release} status="success" />} /></Routes>
      </MemoryRouter>
    )

    await user.click(screen.getByRole('button', { name: 'Release to service' }))
    expect(screen.getByRole('region', { name: 'Release N103AO?' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Confirm release' }))
    expect(release).toHaveBeenCalledWith('AC103')
  })
})
