import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'
import { track } from './lib/analytics'

vi.mock('./lib/analytics', () => ({ track: vi.fn() }))

beforeEach(() => {
  localStorage.clear()
  track.mockClear()
})
afterEach(cleanup)

async function addTask(user, title) {
  const input = screen.getByLabelText('Tên công việc')
  await user.clear(input)
  await user.click(input)
  if (title) await user.paste(title)
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
}

it('gửi đúng sự kiện và tham số cho từng thao tác', async () => {
  const user = userEvent.setup()
  render(<App />)
  await addTask(user, '  Mua sữa  ')
  await user.click(screen.getByRole('checkbox', { name: 'Mua sữa' }))
  await user.click(screen.getByRole('button', { name: 'Đã xong' }))
  await user.click(screen.getByRole('button', { name: 'Xóa' }))

  expect(track.mock.calls).toEqual([
    ['add_task', { title_length: 7 }],
    ['complete_task'],
    ['change_filter', { filter: 'done' }],
    ['delete_task', { was_done: true }],
  ])
})

it('gửi task_invalid kèm lý do khi tên sai quy tắc', async () => {
  const user = userEvent.setup()
  render(<App />)
  await addTask(user, '')
  await addTask(user, 'a'.repeat(101))

  expect(track.mock.calls).toEqual([
    ['task_invalid', { reason: 'empty' }],
    ['task_invalid', { reason: 'too_long' }],
  ])
})

it('không gửi complete_task khi bỏ đánh dấu hoàn thành', async () => {
  const user = userEvent.setup()
  render(<App />)
  await addTask(user, 'Mua sữa')
  const checkbox = screen.getByRole('checkbox', { name: 'Mua sữa' })
  await user.click(checkbox)
  await user.click(checkbox)

  expect(track.mock.calls.filter(([name]) => name === 'complete_task')).toHaveLength(1)
})
