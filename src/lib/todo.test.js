import { beforeEach, describe, expect, it } from 'vitest'
import {
  countRemaining,
  createTask,
  filterTasks,
  loadTasks,
  removeTask,
  saveTasks,
  toggleTask,
} from './todo'

const tasks = [
  { id: 'a', title: 'Mua sữa', done: false },
  { id: 'b', title: 'Nộp báo cáo', done: true },
]

describe('createTask', () => {
  it('từ chối tên rỗng (0 ký tự)', () => {
    expect(() => createTask('')).toThrow('empty')
  })

  it('từ chối tên chỉ có khoảng trắng', () => {
    expect(() => createTask('   ')).toThrow('empty')
  })

  it('chấp nhận tên đúng 1 ký tự', () => {
    expect(createTask('a').title).toBe('a')
  })

  it('chấp nhận tên đúng 100 ký tự', () => {
    expect(createTask('a'.repeat(100)).title).toHaveLength(100)
  })

  it('từ chối tên 101 ký tự', () => {
    expect(() => createTask('a'.repeat(101))).toThrow('too_long')
  })

  it('bỏ khoảng trắng hai đầu trước khi đếm độ dài', () => {
    expect(createTask(`  ${'a'.repeat(100)}  `).title).toHaveLength(100)
  })

  it('tạo việc chưa hoàn thành, mỗi việc một id riêng', () => {
    const first = createTask('Mua sữa')
    const second = createTask('Mua sữa')
    expect(first.done).toBe(false)
    expect(first.id).not.toBe(second.id)
  })
})

describe('toggleTask', () => {
  it('chỉ đổi trạng thái của đúng việc được chọn', () => {
    expect(toggleTask(tasks, 'a').map((task) => task.done)).toEqual([true, true])
  })

  it('không sửa danh sách ban đầu', () => {
    toggleTask(tasks, 'a')
    expect(tasks[0].done).toBe(false)
  })
})

describe('removeTask', () => {
  it('chỉ xóa đúng việc được chọn', () => {
    expect(removeTask(tasks, 'a')).toEqual([tasks[1]])
  })

  it('giữ nguyên danh sách khi id không tồn tại', () => {
    expect(removeTask(tasks, 'khong-co')).toEqual(tasks)
  })
})

describe('filterTasks', () => {
  it.each([
    ['all', ['a', 'b']],
    ['active', ['a']],
    ['done', ['b']],
  ])('lọc theo %s', (filter, ids) => {
    expect(filterTasks(tasks, filter).map((task) => task.id)).toEqual(ids)
  })
})

describe('countRemaining', () => {
  it('chỉ đếm việc chưa xong', () => {
    expect(countRemaining(tasks)).toBe(1)
    expect(countRemaining([])).toBe(0)
  })
})

describe('lưu trữ', () => {
  beforeEach(() => localStorage.clear())

  it('trả về danh sách rỗng khi chưa lưu gì', () => {
    expect(loadTasks()).toEqual([])
  })

  it('đọc lại đúng danh sách đã lưu vào khóa todos', () => {
    saveTasks(tasks)
    expect(localStorage.getItem('todos')).not.toBeNull()
    expect(loadTasks()).toEqual(tasks)
  })

  it.each(['{hỏng', '', 'null', '{}'])(
    'trả về danh sách rỗng khi dữ liệu đã lưu bị hỏng: %j',
    (saved) => {
      localStorage.setItem('todos', saved)
      expect(loadTasks()).toEqual([])
    },
  )
})
