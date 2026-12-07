import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Admin, replyFor, type AdminApi } from './Admin'
import type { DashboardUser } from '../lib/dashboard/firebase'

const owner: DashboardUser = { uid: 'o', email: 'owner@example.com', displayName: 'K', getIdToken: async () => 't' }
const report = { id: 'm1', fromAddress: 'noreply@blockerflow.net', fromName: '', subject: 'Wrong block report: App: Chrome', text: 'x@example.com reports a wrong block.\nTheir note: hand', dateMs: 1, status: 'drafted', replyId: 'r1', draftReason: '', attachments: [], messageId: '<a@b>' }
const mail = {
  inbox: [report], brief: 'brief text', syncedAtMs: 1, nextSendAtMs: 2,
  outbox: [{ id: 'r1', to: 'x@example.com', subject: 'Re: Your Blockerflow report', body: 'Hi,\n\nThanks.', inReplyTo: null, status: 'scheduled', sendAtMs: Date.parse('2026-12-08T07:00:00Z'), sentAtMs: null, by: 'gemini', reason: 'wrong block', error: '', sourceIds: ['m1'] }],
}

describe('Admin mail', () => {
  it('shows the Gemini draft and saves an edit', async () => {
    const adminApi = vi.fn(async (_u: unknown, b: Record<string, unknown>) => (b.op === 'mailList' ? mail : { ok: true })) as unknown as AdminApi['adminApi']
    const api: AdminApi = { watchUser: (cb) => { cb(owner); return () => {} }, signIn: async () => {}, signOut: async () => {}, adminApi }
    render(<MemoryRouter initialEntries={['/admin?tab=mail']}><Admin api={api} /></MemoryRouter>)
    const box = await screen.findByLabelText('Message')
    expect(box).toHaveValue('Hi,\n\nThanks.')
    fireEvent.change(box, { target: { value: 'Hi,\n\nThanks a lot.' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save & schedule' }))
    await waitFor(() => expect(adminApi).toHaveBeenCalledWith(owner, expect.objectContaining({ op: 'mailSave', id: 'r1', body: 'Hi,\n\nThanks a lot.', status: 'scheduled' })))
  })

  it('answers a report-button mail to the reporter, a direct mail in its thread', () => {
    expect(replyFor(report).to).toBe('x@example.com')
    expect(replyFor({ ...report, fromAddress: 'p@example.com', subject: 'Help' })).toEqual({ to: 'p@example.com', subject: 'Re: Help', inReplyTo: '<a@b>' })
  })
})
