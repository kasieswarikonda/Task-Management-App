
import { useState, useEffect, useMemo, useCallback } from 'react'
import axios from 'axios'
import API_URL from './api'
import './App.css'

function Dashboard({ onLogout }) {
  const token = localStorage.getItem('token')

  const [tasks, setTasks] = useState([])
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState('Medium')

  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [sortBy, setSortBy] = useState('newest')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const today = new Date()

  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-')

  const headers = {
    Authorization: `Bearer ${token}`
  }

  // Fetch tasks
  const fetchTasks = useCallback(async () => {
    try {
      const response = await axios.get(
        `${API_URL}/tasks`,
        { headers }
      )

      setTasks(response.data)
      setError('')
    } catch (err) {
      console.error(
        'TASK LOADING ERROR:',
        err.response?.data || err.message
      )

      if (err.response?.status === 401) {
        onLogout()
        return
      }

      setError(
        err.response?.data?.detail ||
        'Unable to load tasks. Please check the backend.'
      )
    } finally {
      setLoading(false)
    }
  }, [token, onLogout])

  // Fetch profile
  const fetchProfile = useCallback(async () => {
    try {
      const response = await axios.get(
        `${API_URL}/me`,
        { headers }
      )

      setUsername(response.data.username)
      setEmail(response.data.email)
    } catch (err) {
      console.error(
        'PROFILE LOADING ERROR:',
        err.response?.data || err.message
      )

      if (err.response?.status === 401) {
        onLogout()
      }
    }
  }, [token, onLogout])

  useEffect(() => {
    fetchTasks()
    fetchProfile()
  }, [fetchTasks, fetchProfile])

  // Reset form
  const resetForm = () => {
    setTitle('')
    setDescription('')
    setDueDate('')
    setPriority('Medium')
    setEditingId(null)
    setShowForm(false)
  }

  // Open add form
  const openAddForm = () => {
    resetForm()
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  // Add or update task
  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (!title.trim()) {
      setError('Please enter a task title.')
      return
    }

    if (dueDate && dueDate < todayString) {
      setError(
        'Past due dates are not allowed. Select today or a future date.'
      )
      return
    }

    const existingTask = tasks.find(
      task => task.id === editingId
    )

    const taskData = {
      title: title.trim(),
      description: description.trim(),
      due_date: dueDate || null,
      priority,
      status: existingTask?.status || 'Pending'
    }

    console.log('SENDING TASK DATA:', taskData)

    setSaving(true)

    try {
      if (editingId) {
        await axios.put(
          `${API_URL}/tasks/${editingId}`,
          taskData,
          { headers }
        )

        setSuccess('Task updated successfully!')
      } else {
        await axios.post(
          `${API_URL}/tasks`,
          taskData,
          { headers }
        )

        setSuccess('Task added successfully!')
      }

      resetForm()
      await fetchTasks()

    } catch (err) {
      console.error(
        'TASK SAVE ERROR:',
        err.response?.data || err.message
      )

      console.error(
        'HTTP STATUS:',
        err.response?.status
      )

      setError(
        err.response?.data?.detail ||
        err.message ||
        'Unable to save task.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Edit task
  const editTask = (task) => {
    setTitle(task.title || '')
    setDescription(task.description || '')
    setDueDate(task.due_date || '')
    setPriority(task.priority || 'Medium')
    setEditingId(task.id)

    setError('')
    setSuccess('')
    setShowForm(true)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // Complete or reopen task
  const toggleStatus = async (task) => {
    setError('')
    setSuccess('')

    const newStatus =
      task.status === 'Completed'
        ? 'Pending'
        : 'Completed'

    try {
      await axios.put(
        `${API_URL}/tasks/${task.id}`,
        { status: newStatus },
        { headers }
      )

      setSuccess(
        newStatus === 'Completed'
          ? 'Task completed successfully!'
          : 'Task reopened successfully!'
      )

      await fetchTasks()
    } catch (err) {
      console.error(
        'TASK UPDATE ERROR:',
        err.response?.data || err.message
      )

      setError(
        err.response?.data?.detail ||
        'Unable to update task.'
      )
    }
  }

  // Delete task
  const deleteTask = async (taskId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await axios.delete(
        `${API_URL}/tasks/${taskId}`,
        { headers }
      )

      setSuccess('Task deleted successfully!')
      await fetchTasks()
    } catch (err) {
      console.error(
        'TASK DELETE ERROR:',
        err.response?.data || err.message
      )

      setError(
        err.response?.data?.detail ||
        'Unable to delete task.'
      )
    }
  }

  // Overdue check
  const isOverdue = (task) => {
    return (
      task.status !== 'Completed' &&
      task.due_date &&
      task.due_date < todayString
    )
  }

  // Statistics
  const totalTasks = tasks.length

  const completedTasks = tasks.filter(
    task => task.status === 'Completed'
  ).length

  const pendingTasks = tasks.filter(
    task => task.status !== 'Completed'
  ).length

  const overdueTasks = tasks.filter(
    task => isOverdue(task)
  ).length

  // Filter and sort tasks
  const filteredTasks = useMemo(() => {
    let result = [...tasks]

    if (search.trim()) {
      const term = search.toLowerCase()

      result = result.filter(task =>
        (task.title || '').toLowerCase().includes(term) ||
        (task.description || '').toLowerCase().includes(term)
      )
    }

    if (filter === 'Pending') {
      result = result.filter(
        task => task.status !== 'Completed'
      )
    } else if (filter === 'Completed') {
      result = result.filter(
        task => task.status === 'Completed'
      )
    } else if (filter === 'Overdue') {
      result = result.filter(isOverdue)
    }

    if (sortBy === 'priority') {
      const order = {
        High: 1,
        Medium: 2,
        Low: 3
      }

      result.sort((a, b) =>
        (order[a.priority] || 2) -
        (order[b.priority] || 2)
      )
    } else if (sortBy === 'dueDate') {
      result.sort((a, b) => {
        if (!a.due_date) return 1
        if (!b.due_date) return -1

        return a.due_date.localeCompare(b.due_date)
      })
    } else {
      result.sort((a, b) => b.id - a.id)
    }

    return result
  }, [tasks, search, filter, sortBy, todayString])

  const filterCounts = {
    All: totalTasks,
    Pending: pendingTasks,
    Completed: completedTasks,
    Overdue: overdueTasks
  }

  return (
    <div className="app">

      {/* Header */}
      <header className="header">

        <div className="brand">
          <div className="brand-icon">✓</div>

          <div>
            <h2>Task Manager</h2>
            <span>Organize your work, achieve your goals</span>
          </div>
        </div>

        <div className="header-right">

          <div className="profile">
            <div className="profile-avatar">
              {username.charAt(0).toUpperCase() || 'U'}
            </div>

            <div className="profile-info">
              <strong>{username || 'User'}</strong>
              <span>{email}</span>
            </div>
          </div>

          <button
            className="logout-button"
            onClick={onLogout}
          >
            Logout
          </button>

        </div>
      </header>

      <main className="dashboard">

        {/* Welcome section */}
        <section className="welcome-section">

          <div>
            <p className="eyebrow">TASK MANAGEMENT</p>

            <h1>Welcome back, {username || 'User'}!</h1>

            <p className="welcome-text">
              Here is an overview of your tasks. Stay organized and productive.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={openAddForm}
          >
            + Add New Task
          </button>

        </section>

        {/* Messages */}
        {error && (
          <div className="alert error-alert">
            {error}
          </div>
        )}

        {success && (
          <div className="alert success-alert">
            {success}
          </div>
        )}

        {/* Statistics */}
        <section className="stats">

          <div className="stat-card total-card">
            <div className="stat-top">
              Total Tasks
              <div className="stat-icon">▤</div>
            </div>
            <h2>{totalTasks}</h2>
            <p>All your tasks</p>
          </div>

          <div className="stat-card pending-card">
            <div className="stat-top">
              Pending
              <div className="stat-icon">◷</div>
            </div>
            <h2>{pendingTasks}</h2>
            <p>Tasks waiting to be done</p>
          </div>

          <div className="stat-card completed-card">
            <div className="stat-top">
              Completed
              <div className="stat-icon">✓</div>
            </div>
            <h2>{completedTasks}</h2>
            <p>Successfully completed</p>
          </div>

          <div className="stat-card overdue-card">
            <div className="stat-top">
              Overdue
              <div className="stat-icon">!</div>
            </div>
            <h2>{overdueTasks}</h2>
            <p>Tasks past their due date</p>
          </div>

        </section>

        {/* Add / Edit form */}
        {showForm && (
          <section className="form-panel">

            <div className="section-heading">
              <div>
                <h2>
                  {editingId ? 'Edit Task' : 'Create New Task'}
                </h2>

                <p className="muted-text">
                  Enter the details of your task below.
                </p>
              </div>

              <button
                className="close-button"
                type="button"
                onClick={resetForm}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="task-form">

                <div className="form-field">
                  <label>Task Title *</label>

                  <input
                    type="text"
                    placeholder="Enter task title"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    maxLength={150}
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Due Date</label>

                  <input
                    type="date"
                    value={dueDate}
                    min={todayString}
                    onChange={e => setDueDate(e.target.value)}
                  />

                  <small className="muted-text">
                    Past dates are not allowed.
                  </small>
                </div>

                <div className="form-field full-field">
                  <label>Description</label>

                  <textarea
                    rows="4"
                    placeholder="Enter task description"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label>Priority</label>

                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value)}
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div className="form-actions full-field">

                  <button
                    className="primary-button"
                    type="submit"
                    disabled={saving}
                  >
                    {saving
                      ? 'Saving...'
                      : editingId
                        ? 'Update Task'
                        : 'Create Task'}
                  </button>

                  <button
                    className="secondary-button"
                    type="button"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>

                </div>

              </div>
            </form>

          </section>
        )}

        {/* Tasks panel */}
        <section className="tasks-panel">

          <div className="section-heading tasks-heading">
            <div>
              <h2>My Tasks</h2>
              <p className="muted-text">
                View and manage all your tasks.
              </p>
            </div>

            <span className="muted-text">
              {filteredTasks.length} tasks
            </span>
          </div>

          {/* Search and sort */}
          <div className="toolbar">

            <input
              className="search-input"
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <div className="sort-control">
              <label>Sort by</label>

              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="dueDate">Due Date</option>
                <option value="priority">Priority</option>
              </select>
            </div>

          </div>

          {/* Filters */}
          <div className="filter-buttons">

            {['All', 'Pending', 'Completed', 'Overdue'].map(item => (
              <button
                key={item}
                type="button"
                className={filter === item ? 'active-filter' : ''}
                onClick={() => setFilter(item)}
              >
                {item}
                <span>{filterCounts[item]}</span>
              </button>
            ))}

          </div>

          {/* Task list */}
          {loading ? (
            <div className="empty-state">
              <p>Loading your tasks...</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✓</div>

              <h3>
                {tasks.length === 0
                  ? 'No tasks yet'
                  : 'No matching tasks'}
              </h3>

              <p>
                {tasks.length === 0
                  ? 'Create your first task and start organizing your work.'
                  : 'Try changing your search or filter.'}
              </p>

              {tasks.length === 0 && (
                <button
                  className="primary-button"
                  onClick={openAddForm}
                >
                  + Create Your First Task
                </button>
              )}
            </div>
          ) : (

            <div className="task-list">

              {filteredTasks.map(task => (

                <article className="task-item" key={task.id}>

                  <div className="task-main">

                    <div className="task-title-row">

                      <h3 className={
                        task.status === 'Completed'
                          ? 'task-done'
                          : ''
                      }>
                        {task.title}
                      </h3>

                      <span className={`priority-badge priority-${(task.priority || 'Medium').toLowerCase()}`}>
                        {task.priority || 'Medium'} Priority
                      </span>

                      {isOverdue(task) ? (
                        <span className="status-badge status-overdue">
                          Overdue
                        </span>
                      ) : (
                        <span className={`status-badge ${
                          task.status === 'Completed'
                            ? 'status-completed'
                            : 'status-pending'
                        }`}>
                          {task.status}
                        </span>
                      )}

                    </div>

                    <p className="task-description">
                      {task.description || 'No description provided.'}
                    </p>

                    <div className="task-meta">

                      <span>
                        <strong>Due date:</strong>{' '}
                        {task.due_date || 'Not set'}
                      </span>

                      <span>
                        <strong>Task ID:</strong> #{task.id}
                      </span>

                    </div>

                  </div>

                  <div className="task-actions">

                    <button
                      className="action-button complete-action"
                      onClick={() => toggleStatus(task)}
                    >
                      {task.status === 'Completed'
                        ? 'Reopen'
                        : 'Complete'}
                    </button>

                    <button
                      className="action-button edit-action"
                      onClick={() => editTask(task)}
                    >
                      Edit
                    </button>

                    <button
                      className="action-button delete-action"
                      onClick={() => deleteTask(task.id)}
                    >
                      Delete
                    </button>

                  </div>

                </article>

              ))}

            </div>
          )}

        </section>

        <footer className="footer">
          Task Manager © 2026 | Stay organized and productive.
        </footer>

      </main>
    </div>
  )
}

export default Dashboard
