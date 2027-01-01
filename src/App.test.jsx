import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it } from 'vitest'
import App from './App'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

async function addTask(user, title) {
  await user.type(screen.getByLabelText('Tên công việc'), title)
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
}

it('thêm việc mới và cập nhật bộ đếm', async () => {
  const user = userEvent.setup()
  render(<App />)
  await addTask(user, 'Mua sữa')
  expect(screen.getByText('Mua sữa')).toBeInTheDocument()
  expect(screen.getByText('Còn 1 việc')).toBeInTheDocument()
})

it('báo lỗi và không thêm khi tên chỉ có khoảng trắng', async () => {
  const user = userEvent.setup()
  render(<App />)
  await addTask(user, '   ')
  expect(screen.getByRole('alert')).toHaveTextContent('Hãy nhập tên công việc.')
  expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
})

it('báo lỗi và không thêm khi tên dài 101 ký tự', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.click(screen.getByLabelText('Tên công việc'))
  await user.paste('a'.repeat(101))
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  expect(screen.getByRole('alert')).toHaveTextContent('tối đa 100 ký tự')
  expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
})

it('đánh dấu hoàn thành làm giảm số việc còn lại', async () => {
  const user = userEvent.setup()
  render(<App />)
  await addTask(user, 'Mua sữa')
  await user.click(screen.getByRole('checkbox', { name: 'Mua sữa' }))
  expect(screen.getByText('Còn 0 việc')).toBeInTheDocument()
})

it('xóa đúng việc được chọn', async () => {
  const user = userEvent.setup()
  render(<App />)
  await addTask(user, 'Mua sữa')
  await addTask(user, 'Nộp báo cáo')
  await user.click(screen.getAllByRole('button', { name: 'Xóa' })[0])
  expect(screen.queryByText('Mua sữa')).not.toBeInTheDocument()
  expect(screen.getByText('Nộp báo cáo')).toBeInTheDocument()
})

it('lọc danh sách nhưng vẫn đếm trên toàn bộ công việc', async () => {
  const user = userEvent.setup()
  render(<App />)
  await addTask(user, 'Mua sữa')
  await addTask(user, 'Nộp báo cáo')
  await user.click(screen.getByRole('checkbox', { name: 'Mua sữa' }))

  await user.click(screen.getByRole('button', { name: 'Đã xong' }))
  expect(screen.getByText('Mua sữa')).toBeInTheDocument()
  expect(screen.queryByText('Nộp báo cáo')).not.toBeInTheDocument()
  expect(screen.getByText('Còn 1 việc')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Chưa xong' }))
  expect(screen.queryByText('Mua sữa')).not.toBeInTheDocument()
  expect(screen.getByText('Nộp báo cáo')).toBeInTheDocument()
})
