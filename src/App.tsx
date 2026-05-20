import { useState } from 'react'

// Definisi tipe data untuk 1 task
type Task = {
  id: number
  title: string

  // lifecycle dates
  createdAt: string
  dueDate: string
  completedAt?: string

  status: 'todo' | 'doing' | 'done'
}

// Tipe untuk column
type ColumnType = 'todo' | 'doing' | 'done'

function App() {
  // State: daftar semua task
  const [tasks, setTasks] = useState<Task[]>([])

  // State: isi input field
  const [inputValue, setInputValue] = useState('')

  // State: due date
  const [dueDate, setDueDate] = useState('')

  // Format tanggal dd/mm/yyyy
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('id-ID')
  }

  // Format input date yyyy-mm-dd → dd/mm/yyyy
  const formatDueDate = (dateString: string) => {
    if (!dateString) return ''

    const date = new Date(dateString)

    return date.toLocaleDateString('id-ID')
  }

  // Function tambah task
  const addTask = () => {
    // validasi: jangan tambah task kalau input kosong
    if (inputValue.trim() === '') return

    const newTask: Task = {
      // ID unik dari timestamp
      id: Date.now(),

      // isi input menjadi title task
      title: inputValue.trim(),

      // tanggal dibuat otomatis
      createdAt: formatDate(new Date()),

      // deadline dari user
      dueDate: formatDueDate(dueDate),

      // status awal
      status: 'todo',
    }

    // tambah task baru ke array tasks
    setTasks([...tasks, newTask])

    // reset input
    setInputValue('')
    setDueDate('')
  }

  // Fungsi pindahkan task
  const moveTask = (
    taskId: number,
    newStatus: ColumnType
  ) => {
    setTasks(
      tasks.map((task) => {
        if (task.id === taskId) {
          return {
            ...task,
            status: newStatus,

            // otomatis simpan tanggal selesai
            completedAt:
              newStatus === 'done'
                ? formatDate(new Date())
                : undefined,
          }
        }

        return task
      })
    )
  }

  // Fungsi hapus task
  const deleteTask = (taskId: number) => {
    setTasks(
      tasks.filter((task) => task.id !== taskId)
    )
  }

  // Filter task berdasarkan status
  const getTasksByStatus = (
    status: ColumnType
  ) => {
    return tasks.filter(
      (task) => task.status === status
    )
  }

  // Hitung sisa hari deadline
  const getRemainingDays = (
    dueDate: string
  ) => {
    if (!dueDate) return null

    const parts = dueDate.split('/')

    const deadline = new Date(
      Number(parts[2]),
      Number(parts[1]) - 1,
      Number(parts[0])
    )

    const today = new Date()

    const diffTime =
      deadline.getTime() - today.getTime()

    const diffDays = Math.ceil(
      diffTime / (1000 * 60 * 60 * 24)
    )

    return diffDays
  }

  // Cek overdue
  const isOverdue = (task: Task) => {
    if (!task.dueDate) return false

    const remainingDays = getRemainingDays(
      task.dueDate
    )

    return (
      remainingDays !== null &&
      remainingDays < 0 &&
      task.status !== 'done'
    )
  }

  const columns: ColumnType[] = [
    'todo',
    'doing',
    'done',
  ]

  // FIX TYPE ERROR VERCEL
  const columnConfig: Record<
    ColumnType,
    {
      title: string
      emoji: string
      color: string
    }
  > = {
    todo: {
      title: 'Todo',
      emoji: '📝',
      color: 'border-blue-500',
    },
    doing: {
      title: 'Doing',
      emoji: '⚡',
      color: 'border-yellow-500',
    },
    done: {
      title: 'Done',
      emoji: '✅',
      color: 'border-green-500',
    },
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-3xl font-bold text-center mb-8">
        Todo Board
      </h1>

      <p className="text-center text-gray-400 mb-8">
        Tasks: {tasks.length}
      </p>

      {/* Form Input */}
      <div className="max-w-md mx-auto flex flex-col gap-2 mb-8">
        <input
          type="text"
          value={inputValue}
          onChange={(e) =>
            setInputValue(e.target.value)
          }
          onKeyDown={(e) =>
            e.key === 'Enter' && addTask()
          }
          placeholder="Tambah task baru..."
          className="flex-1 px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none focus:border-cyan-500 transition-colors"
        />

        {/* Deadline */}
        <input
          type="date"
          value={dueDate}
          onChange={(e) =>
            setDueDate(e.target.value)
          }
          className="px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none focus:border-cyan-500 transition-colors text-gray-300"
        />

        <button
          onClick={addTask}
          className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 rounded-lg font-semibold transition-colors"
        >
          + Add
        </button>
      </div>

      {/* Statistik */}
      <div className="flex justify-center gap-4 mb-6">
        <div className="bg-blue-500/20 text-blue-400 px-4 py-2 rounded-lg text-sm">
          Todo: {getTasksByStatus('todo').length}
        </div>

        <div className="bg-yellow-500/20 text-yellow-400 px-4 py-2 rounded-lg text-sm">
          Doing: {getTasksByStatus('doing').length}
        </div>

        <div className="bg-green-500/20 text-green-400 px-4 py-2 rounded-lg text-sm">
          Done: {getTasksByStatus('done').length}
        </div>
      </div>

      {/* Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl mx-auto">
        {columns.map((status) => {
          const config = columnConfig[status]

          const columnTasks =
            getTasksByStatus(status)

          return (
            <div
              key={status}
              className={`bg-gray-800/50 rounded-xl p-4 border-t-4 ${config.color} backdrop-blur-sm`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg">
                  {config.emoji} {config.title}
                </h2>

                <span className="bg-gray-700 text-xs px-2 py-1 rounded-full">
                  {columnTasks.length}
                </span>
              </div>

              {/* Cards */}
              <div className="space-y-2 min-h-[100px]">
                {columnTasks.length === 0 ? (
                  <p className="text-gray-600 text-sm text-center py-8">
                    No tasks yet
                  </p>
                ) : (
                  columnTasks.map((task) => {
                    const remainingDays =
                      getRemainingDays(
                        task.dueDate
                      )

                    return (
                      <div
                        key={task.id}
                        className={`rounded-lg p-3 transition-all border ${
                          isOverdue(task)
                            ? 'bg-red-900/20 border-red-500'
                            : 'bg-gray-700/50 border-gray-700 hover:bg-gray-700'
                        }`}
                      >
                        {/* Title */}
                        <p className="text-sm font-medium mb-2">
                          {task.title}
                        </p>

                        {/* Created At */}
                        <p className="text-xs text-gray-400 mb-1">
                          🕒 Created:{' '}
                          {task.createdAt}
                        </p>

                        {/* Deadline */}
                        {task.dueDate && (
                          <p className="text-xs text-cyan-400 mb-1">
                            📅 Deadline:{' '}
                            {task.dueDate}
                          </p>
                        )}

                        {/* Remaining Days */}
                        {task.status !== 'done' &&
                          remainingDays !== null && (
                            <p
                              className={`text-xs mb-2 ${
                                remainingDays < 0
                                  ? 'text-red-400'
                                  : remainingDays <= 2
                                  ? 'text-yellow-400'
                                  : 'text-green-400'
                              }`}
                            >
                              {remainingDays < 0
                                ? `🔴 Overdue ${Math.abs(
                                    remainingDays
                                  )} day(s)`
                                : remainingDays === 0
                                ? '⚠ Deadline today'
                                : `⏳ ${remainingDays} day(s) left`}
                            </p>
                          )}

                        {/* Completed */}
                        {task.status === 'done' &&
                          task.completedAt && (
                            <p className="text-xs text-green-400 mb-2">
                              ✅ Completed:{' '}
                              {task.completedAt}
                            </p>
                          )}

                        {/* Buttons */}
                        <div className="flex gap-1 mt-3">
                          {/* Back */}
                          {status !== 'todo' && (
                            <button
                              onClick={() =>
                                moveTask(
                                  task.id,
                                  status === 'doing'
                                    ? 'todo'
                                    : 'doing'
                                )
                              }
                              className="text-xs px-2 py-1 bg-gray-600 hover:bg-gray-500 rounded transition-colors cursor-pointer"
                            >
                              ← Back
                            </button>
                          )}

                          {/* Next */}
                          {status !== 'done' && (
                            <button
                              onClick={() =>
                                moveTask(
                                  task.id,
                                  status === 'todo'
                                    ? 'doing'
                                    : 'done'
                                )
                              }
                              className="text-xs px-2 py-1 bg-cyan-600 hover:bg-cyan-500 rounded transition-colors cursor-pointer"
                            >
                              Next →
                            </button>
                          )}

                          {/* Delete */}
                          <button
                            onClick={() =>
                              deleteTask(task.id)
                            }
                            className="text-xs px-2 py-1 bg-red-600/50 hover:bg-red-600 rounded transition-colors ml-auto cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default App