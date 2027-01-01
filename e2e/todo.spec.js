import { expect, test } from '@playwright/test'

async function addTask(page, title) {
  await page.getByLabel('Tên công việc').fill(title)
  await page.getByRole('button', { name: 'Thêm' }).click()
}

test('thêm rồi hoàn thành một việc', async ({ page }) => {
  await page.goto('/')
  await addTask(page, 'Nộp báo cáo')
  await page.getByRole('checkbox', { name: 'Nộp báo cáo' }).check()
  await expect(page.getByText('Còn 0 việc')).toBeVisible()
})

test('tải lại trang vẫn còn dữ liệu', async ({ page }) => {
  await page.goto('/')
  await addTask(page, 'Mua sữa')
  await addTask(page, 'Nộp báo cáo')
  await page.getByRole('checkbox', { name: 'Nộp báo cáo' }).check()
  await page.reload()
  await expect(page.getByRole('checkbox', { name: 'Mua sữa' })).not.toBeChecked()
  await expect(page.getByRole('checkbox', { name: 'Nộp báo cáo' })).toBeChecked()
  await expect(page.getByText('Còn 1 việc')).toBeVisible()
})

test('thêm, hoàn thành rồi lọc công việc', async ({ page }) => {
  await page.goto('/')
  await addTask(page, 'Mua sữa')
  await addTask(page, 'Nộp báo cáo')
  await page.getByRole('checkbox', { name: 'Mua sữa' }).check()

  await page.getByRole('button', { name: 'Đã xong' }).click()
  await expect(page.getByRole('checkbox')).toHaveCount(1)
  await expect(page.getByRole('checkbox', { name: 'Mua sữa' })).toBeVisible()

  await page.getByRole('button', { name: 'Chưa xong' }).click()
  await expect(page.getByRole('checkbox')).toHaveCount(1)
  await expect(page.getByRole('checkbox', { name: 'Nộp báo cáo' })).toBeVisible()
})

test('tab trình duyệt hiện tiêu đề của trang', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Việc cần làm')
})

test('nút gây lỗi thử chỉ hiện khi có ?debug=1', async ({ page }) => {
  const button = page.getByRole('button', { name: 'Gây lỗi thử' })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Thêm' })).toBeVisible()
  await expect(button).toHaveCount(0)
  await page.goto('/?debug=1')
  await expect(button).toBeVisible()
})

test('dữ liệu đã lưu bị hỏng không làm trắng trang', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('todos', '{hỏng'))
  await page.goto('/')
  await expect(page.getByLabel('Tên công việc')).toBeVisible()
  await expect(page.getByText('Còn 0 việc')).toBeVisible()
})
