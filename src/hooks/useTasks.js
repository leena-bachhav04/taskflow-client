import { useState, useEffect } from 'react'
import { api } from '../context/AuthContext'

export function useTasks(filterStatus) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchTasks = async (status) => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (status && status !== 'all') params.append('status', status)
      const res = await api.get(`/tasks?${params}`)
      setTasks(res.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch tasks')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks(filterStatus)
  }, [filterStatus])

  const createTask = async (taskData) => {
    const res = await api.post('/tasks', taskData)
    setTasks(prev => [res.data, ...prev])
    return res.data
  }

  const updateTask = async (id, updates) => {
    const res = await api.put(`/tasks/${id}`, updates)
    setTasks(prev => prev.map(t => t._id === id ? res.data : t))
    return res.data
  }

  const deleteTask = async (id) => {
    await api.delete(`/tasks/${id}`)
    setTasks(prev => prev.filter(t => t._id !== id))
  }

  const toggleComplete = async (task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed'
    const updates = { status: newStatus }
    if (newStatus === 'completed') {
      updates.completedAt = new Date()
    }
    return updateTask(task._id, updates)
  }

  return { tasks, loading, error, createTask, updateTask, deleteTask, toggleComplete, refetch: () => fetchTasks(filterStatus) }
}