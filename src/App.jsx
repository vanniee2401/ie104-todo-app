import { useEffect, useState } from 'react'
import { track } from './lib/analytics'
import {
  MAX_TITLE_LENGTH,
  countRemaining,
  createTask,
  filterTasks,
  loadTasks,
  removeTask,
  saveTasks,
  toggleTask,
  validateTitle,
} from './lib/todo'

const ERROR_MESSAGES = {
  empty: 'Hãy nhập tên công việc.',
  too_long: `Tên công việc tối đa ${MAX_TITLE_LENGTH} ký tự.`,
}

const FILTERS = [
  { value: 'all', label: 'Tất cả' },
  { value: 'active', label: 'Chưa xong' },
  { value: 'done', label: 'Đã xong' },
]

const isDebug = new URLSearchParams(window.location.search).get('debug') === '1'

function handleTestCrash() {
  throw new Error('Lỗi thử Crashlytics')
}

export default function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [title, setTitle] = useState('')
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => saveTasks(tasks), [tasks])

  function handleAdd(event) {
    event.preventDefault()
    const reason = validateTitle(title)
    setError(reason)
    if (reason) {
      track('task_invalid', { reason })
      return
    }
    const task = createTask(title)
    setTasks([...tasks, task])
    track('add_task', { title_length: task.title.length })
    setTitle('')
  }

  function handleToggle(task) {
    setTasks(toggleTask(tasks, task.id))
    if (!task.done) track('complete_task')
  }

  function handleDelete(task) {
    setTasks(removeTask(tasks, task.id))
    track('delete_task', { was_done: task.done })
  }

  function handleFilter(value) {
    setFilter(value)
    track('change_filter', { filter: value })
  }

  return (
    <main>
      <header>
        <h1>Việc cần làm</h1>
        <p className="count">Còn {countRemaining(tasks)} việc</p>
      </header>

      <form onSubmit={handleAdd} noValidate>
        <label htmlFor="title">Tên công việc</label>
        <div className="row">
          <input
            id="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-invalid={error !== null}
            aria-describedby={error ? 'title-error' : undefined}
            autoComplete="off"
          />
          <button type="submit">Thêm</button>
        </div>
        {error && (
          <p id="title-error" role="alert">
            {ERROR_MESSAGES[error]}
          </p>
        )}
      </form>

      <div className="filters" role="group" aria-label="Lọc công việc">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => handleFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <ul>
        {filterTasks(tasks, filter).map((task) => (
          <li key={task.id}>
            <label>
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => handleToggle(task)}
              />
              <span>{task.title}</span>
            </label>
            <button type="button" onClick={() => handleDelete(task)}>
              Xóa
            </button>
          </li>
        ))}
      </ul>

      {isDebug && (
        <button type="button" onClick={handleTestCrash}>
          Gây lỗi thử
        </button>
      )}
    </main>
  )
}
