import React, { useEffect, useMemo, useState } from 'react'

const API_BASE = 'http://localhost:8000/api'

function useQuery() {
  return useMemo(() => new URLSearchParams(window.location.search), [])
}

function DepartmentPicker() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    async function run() {
      try {
        setLoading(true)
        const res = await fetch(`${API_BASE}/departments`)
        const data = await res.json()
        if (!res.ok) throw new Error('Failed to load departments')
        setDepartments(Array.isArray(data) ? data : [])
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    run()
  }, [])

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6 md:p-8 flex items-center justify-center">
      <div className="w-full max-w-5xl">
        {/* Simple Header */}
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-2">Queue Display</h1>
          <p className="text-base sm:text-lg text-gray-600">Select a department to view the queue</p>
        </div>

        {error && (
          <div className="mb-8 bg-red-100 border border-red-400 text-red-700 rounded-lg p-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="inline-block mb-4">
                <div className="w-10 h-10 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
              </div>
              <p className="text-gray-600">Loading departments...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {departments.map((d, index) => {
              return (
                <a
                  key={d.id}
                  href={`/?departmentId=${d.id}`}
                  className="bg-white border border-gray-300 rounded-lg p-6 hover:shadow-lg transition-shadow duration-200 cursor-pointer"
                >
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">{d.name}</h3>
                  <p className="text-sm text-gray-600">Click to view queue</p>
                </a>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default function App() {
  const query = useQuery()
  const departmentId = query.get('departmentId')
  const [department, setDepartment] = useState(null)
  const [currentlyServing, setCurrentlyServing] = useState(null)
  const [waitingList, setWaitingList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updateTime, setUpdateTime] = useState(new Date())

  async function fetchData() {
    try {
      setError('')
      if (!loading) setLoading(true)
      // Department info
      const deptRes = await fetch(`${API_BASE}/departments/${departmentId}`)
      const dept = await deptRes.json()
      if (!deptRes.ok) throw new Error(dept?.message || 'Failed to load department')
      setDepartment(dept)

      // Currently serving
      const servingRes = await fetch(`${API_BASE}/queue/currently-serving`)
      const serving = await servingRes.json()
      const match = Array.isArray(serving) ? serving.find(s => String(s.department_id) === String(departmentId)) : null
      setCurrentlyServing(match?.queue_number || null)

      // Waiting list for today
      const queueRes = await fetch(`${API_BASE}/queue/status/${departmentId}`)
      const queue = await queueRes.json()
      if (!queueRes.ok) throw new Error('Failed to load queue status')
      setWaitingList(Array.isArray(queue) ? queue : [])
      setUpdateTime(new Date())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!departmentId) return
    fetchData()
    const id = setInterval(fetchData, 5000)
    return () => clearInterval(id)
  }, [departmentId])

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setUpdateTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  if (!departmentId) return <DepartmentPicker />

  const getStatusColor = (status) => {
    switch((status || '').toLowerCase()) {
      case 'pending': return 'bg-blue-100 text-blue-800'
      case 'serving': return 'bg-green-100 text-green-800'
      case 'completed': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden p-3 sm:p-4 md:p-6">
      <div className="flex-1 max-w-7xl mx-auto w-full flex flex-col">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 pb-3 sm:pb-4 border-b border-gray-300 gap-2 sm:gap-0">
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 truncate">{department?.name || 'Department'}</h1>
            <p className="text-xs sm:text-sm text-gray-600 flex items-center gap-2 mt-1">
              <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse flex-shrink-0"></span>
              <span className="truncate">City Hall Queue Display System</span>
            </p>
          </div>
          <div className="text-left sm:text-right flex-shrink-0">
            <div className="text-xs text-gray-600 mb-1">Last Updated</div>
            <div className="text-lg sm:text-xl font-bold text-gray-800 font-mono">{updateTime.toLocaleTimeString()}</div>
          </div>
        </div>

        {error && (
          <div className="mb-4 bg-red-100 border border-red-400 text-red-700 rounded-lg p-3 flex items-center gap-2">
            <span>⚠️</span>
            <span className="text-sm">{error}</span>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 min-h-0">
          {/* Left: Now Serving */}
          <div className="lg:col-span-2 bg-white border border-gray-300 rounded-lg p-4 sm:p-6 flex flex-col justify-center">
            <div className="text-gray-600 text-xs sm:text-sm font-semibold mb-2 sm:mb-3 uppercase tracking-wide flex items-center gap-2">
              <span className="inline-block w-2 h-2 bg-yellow-500 rounded-full animate-pulse flex-shrink-0"></span>
              Now Serving
            </div>

            <div className="text-center">
              <div className={`inline-block text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold px-4 sm:px-6 md:px-8 py-3 sm:py-4 rounded-lg transition-all ${
                currentlyServing
                  ? 'bg-yellow-400 text-gray-900 shadow-md'
                  : 'bg-gray-200 text-gray-500'
              }`}>
                {currentlyServing || '--'}
              </div>
            </div>

            {!currentlyServing && (
              <div className="text-center text-gray-600 text-xs sm:text-sm mt-4">No customers being served</div>
            )}
          </div>

          {/* Right: Quick Stats */}
          <div className="space-y-2 sm:space-y-3 flex flex-col">
            <div className="bg-blue-600 text-white rounded-lg p-3 sm:p-4 flex-1 flex flex-col justify-center min-h-[80px] sm:min-h-[100px]">
              <div className="text-xs text-blue-100 font-semibold mb-1">WAITING</div>
              <div className="text-2xl sm:text-3xl font-bold">{waitingList.length}</div>
            </div>

            <div className="bg-green-600 text-white rounded-lg p-3 sm:p-4 flex-1 flex flex-col justify-center min-h-[80px] sm:min-h-[100px]">
              <div className="text-xs text-green-100 font-semibold mb-1">NEXT</div>
              <div className="text-lg sm:text-xl md:text-2xl font-bold font-mono">{waitingList.length > 0 ? waitingList[0].full_queue_number || waitingList[0].queue_number : '--'}</div>
            </div>

            <div className="bg-gray-300 text-gray-900 rounded-lg p-3 sm:p-4 flex-1 flex flex-col justify-center min-h-[80px] sm:min-h-[100px]">
              <div className="text-xs text-gray-700 font-semibold mb-1">STATUS</div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse flex-shrink-0"></div>
                <span className="font-semibold text-sm sm:text-base">Online</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom: Queue List */}
        <div className="mt-3 sm:mt-4 bg-white border border-gray-300 rounded-lg p-3 sm:p-4">
          <h2 className="text-xs sm:text-sm font-bold text-gray-800 mb-2 sm:mb-3">Today's Queue</h2>
          {waitingList.length === 0 ? (
            <div className="text-center py-4 sm:py-6 text-gray-600 text-xs sm:text-sm">
              All customers have been served!
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-1 sm:gap-2 max-h-24 sm:max-h-32 overflow-y-auto">
              {waitingList.map((item) => (
                <div
                  key={item.id}
                  className="bg-blue-100 border border-blue-300 rounded p-1 sm:p-2 text-center hover:shadow-md transition-shadow touch-manipulation min-h-[44px] flex flex-col justify-center"
                >
                  <div className="text-sm sm:text-base md:text-lg font-bold text-blue-700">
                    {item.full_queue_number || item.queue_number}
                  </div>
                  <div className="text-xs text-gray-600 truncate">{item.transaction_name}</div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
