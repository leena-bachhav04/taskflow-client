import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import TaskModal from '../components/TaskModal'
import { useTasks } from '../hooks/useTasks'
import { formatDate, isOverdue } from '../utils/helpers'
import { api } from '../context/AuthContext'

export default function Tasks({ filter }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [statusFilter, setStatusFilter] = useState(filter || searchParams.get('status') || 'all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('createdAt')
  const [uploadedFiles, setUploadedFiles] = useState([])

  const { tasks, loading, createTask, updateTask, deleteTask, toggleComplete } = useTasks(statusFilter)

  const filteredTasks = tasks.filter(task => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return task.title.toLowerCase().includes(query) ||
             (task.description && task.description.toLowerCase().includes(query))
    }
    return true
  }).sort((a, b) => {
    if (sortBy === 'title') return a.title.localeCompare(b.title)
    if (sortBy === 'dueDate') {
      if (!a.dueDate) return 1
      if (!b.dueDate) return -1
      return new Date(a.dueDate) - new Date(b.dueDate)
    }
    return new Date(b.createdAt) - new Date(a.createdAt)
  })

  const handleCreate = () => {
    setEditingTask(null)
    setUploadedFiles([])
    setModalOpen(true)
  }

  const handleEdit = (task) => {
    setEditingTask(task)
    setUploadedFiles(task.attachments || [])
    setModalOpen(true)
  }

  const handleDelete = async (taskId) => {
    if (confirm('Are you sure you want to delete this task?')) {
      await deleteTask(taskId)
    }
  }

  const handleSubmit = async (taskData) => {
    if (uploadedFiles.length > 0) {
      taskData.attachments = uploadedFiles
    }

    if (editingTask) {
      await updateTask(editingTask._id, taskData)
    } else {
      await createTask(taskData)
    }
    setModalOpen(false)
  }

  const handleFileUpload = async (files) => {
    const formData = new FormData()
    for (const file of files) {
      formData.append('images', file)
    }

    try {
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setUploadedFiles(prev => [...prev, ...res.data])
    } catch (err) {
      console.error('Upload failed:', err)
    }
  }

  const removeFile = (filename) => {
    setUploadedFiles(prev => prev.filter(f => f.filename !== filename))
  }

  return (
    <div>
      <div className="tasks-header">
        <h1>{filter === 'completed' ? 'Completed Tasks' : 'All Tasks'}</h1>

        <div className="tasks-filters">
          <input
            type="text"
            className="search-input"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          {filter !== 'completed' && (
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          )}

          <select
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="createdAt">Newest First</option>
            <option value="dueDate">Due Date</option>
            <option value="title">Title</option>
          </select>

          <button className="btn btn-primary" onClick={handleCreate}>
            + New Task
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-screen">Loading tasks...</div>
      ) : filteredTasks.length === 0 ? (
        <div className="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/>
            <rect x="9" y="3" width="6" height="4" rx="2"/>
            <path d="M12 11v6"/>
            <path d="M9 14h6"/>
          </svg>
          <h3>No tasks found</h3>
          <p>{searchQuery ? 'Try a different search term' : 'Create your first task to get started'}</p>
          {!searchQuery && <button className="btn btn-primary" onClick={handleCreate}>Create Task</button>}
        </div>
      ) : (
        <div className="tasks-list">
          {filteredTasks.map(task => (
            <div key={task._id} className="task-item">
              <div
                className={`task-checkbox ${task.status === 'completed' ? 'checked' : ''}`}
                onClick={() => toggleComplete(task)}
              >
                {task.status === 'completed' && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                )}
              </div>

              <div className="task-content">
                <div className="task-title" style={{ cursor: 'pointer' }} onClick={() => handleEdit(task)}>
                  {task.title}
                </div>

                <div className="task-meta">
                  <span className={`task-badge priority-${task.priority}`}>
                    {task.priority}
                  </span>

                  {task.dueDate && (
                    <span className={`task-badge due-date ${isOverdue(task.dueDate) && task.status !== 'completed' ? 'overdue' : ''}`}>
                      {formatDate(task.dueDate)}
                    </span>
                  )}

                  <span className={`task-badge status-${task.status}`}>
                    {task.status.replace('_', ' ')}
                  </span>
                </div>

                {task.description && (
                  <div className="task-description">{task.description}</div>
                )}

                {task.attachments && task.attachments.length > 0 && (
                  <div className="task-attachments">
                    {task.attachments.map((att, idx) => (
                      <img
                        key={idx}
                        src={`/uploads/${att.filename}`}
                        alt={att.originalName}
                        className="attachment-thumb"
                        onClick={() => window.open(`/uploads/${att.filename}`, '_blank')}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="task-actions">
                <button className="btn-icon" onClick={() => handleEdit(task)} title="Edit">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                </button>
                <button className="btn-icon delete" onClick={() => handleDelete(task._id)} title="Delete">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <TaskModal
          task={editingTask}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSubmit}
          onUpload={handleFileUpload}
          uploadedFiles={uploadedFiles}
          onRemoveFile={removeFile}
        />
      )}
    </div>
  )
}