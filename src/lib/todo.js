import { recordError } from 'firebase/crashlytics'
import { crashlytics } from './firebase'

export const MAX_TITLE_LENGTH = 100
const STORAGE_KEY = 'todos'

// Trả về mã lỗi của tên công việc, hoặc null nếu hợp lệ
export function validateTitle(title) {
  const length = title.trim().length
  if (length === 0) return 'empty'
  if (length > MAX_TITLE_LENGTH) return 'too_long'
  return null
}

export function createTask(title) {
  const reason = validateTitle(title)
  if (reason) throw new Error(`Tên công việc không hợp lệ: ${reason}`)
  return { id: crypto.randomUUID(), title: title.trim(), done: false }
}

export function toggleTask(tasks, id) {
  return tasks.map((task) =>
    task.id === id ? { ...task, done: !task.done } : task,
  )
}

export function removeTask(tasks, id) {
  return tasks.filter((task) => task.id !== id)
}

// filter: 'all' | 'active' | 'done'
export function filterTasks(tasks, filter) {
  if (filter === 'active') return tasks.filter((task) => !task.done)
  if (filter === 'done') return tasks.filter((task) => task.done)
  return tasks
}

export function countRemaining(tasks) {
  return tasks.filter((task) => !task.done).length
}

export function loadTasks() {
  try {
    const tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(tasks)) throw new TypeError('todos không phải là danh sách')
    return tasks
  } catch (error) {
    // Lỗi đã bắt: trang vẫn chạy, nhưng vẫn báo về Crashlytics để biết nó xảy ra
    if (crashlytics) recordError(crashlytics, error)
    return []
  }
}

export function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
}
