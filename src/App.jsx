import { useEffect, useState } from 'react'
import {
  MAX_TITLE_LENGTH,
  countRemaining,
  createTask,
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

export default function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [title, setTitle] = useState('')
  const [error, setError] = useState(null)

  useEffect(() => saveTasks(tasks), [tasks])

  function handleAdd(event) {
    event.preventDefault()
    const reason = validateTitle(title)
    setError(reason)
    if (reason) return
    setTasks([...tasks, createTask(title)])
    setTitle('')
  }

  function handleToggle(task) {
    setTasks(toggleTask(tasks, task.id))
  }

  function handleDelete(task) {
    setTasks(removeTask(tasks, task.id))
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

      <ul>
        {tasks.map((task) => (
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
    </main>
  )
}
