'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface User {
  id: string
  name: string
  email: string
  walletBalance: number
  isPremium: boolean
  createdAt: string
  _count: { referralsGiven: number }
}

interface Course {
  id: string
  title: string
  description: string
  category: string
  isActive: boolean
}

interface Withdrawal {
  id: string
  amount: number
  status: string
  upiId: string
  createdAt: string
  user: { name: string; email: string }
}

interface Stats {
  totalUsers: number
  premiumUsers: number
  totalReferrals: number
  totalEarnings: number
}

export default function AdminDashboard() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('overview')
  const [users, setUsers] = useState<User[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([])
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, premiumUsers: 0, totalReferrals: 0, totalEarnings: 0 })
  const [loading, setLoading] = useState(true)
  const [newCourse, setNewCourse] = useState({ title: '', description: '', category: '', videoUrl: '', pdfUrl: '' })

  useEffect(() => {
    const token = localStorage.getItem('token')
    const user = localStorage.getItem('user')
    if (!token || !user) {
      router.push('/login')
      return
    }
    const userData = JSON.parse(user)
    if (userData.role !== 'admin') {
      router.push('/dashboard')
      return
    }
    fetchData()
  }, [router])

  const fetchData = async () => {
    const token = localStorage.getItem('token')
    try {
      const [usersRes, coursesRes, withdrawalsRes, statsRes] = await Promise.all([
        fetch('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/courses', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/withdrawals', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/stats', { headers: { Authorization: `Bearer ${token}` } }),
      ])

      if (usersRes.ok) setUsers(await usersRes.json().then(d => d.users))
      if (coursesRes.ok) setCourses(await coursesRes.json().then(d => d.courses))
      if (withdrawalsRes.ok) setWithdrawals(await withdrawalsRes.json().then(d => d.withdrawals))
      if (statsRes.ok) setStats(await statsRes.json())
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const addCourse = async (e: React.FormEvent) => {
    e.preventDefault()
    const token = localStorage.getItem('token')
    try {
      const res = await fetch('/api/admin/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newCourse),
      })
      if (res.ok) {
        const data = await res.json()
        setCourses([data.course, ...courses])
        setNewCourse({ title: '', description: '', category: '', videoUrl: '', pdfUrl: '' })
      }
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const toggleCourse = async (courseId: string, isActive: boolean) => {
    const token = localStorage.getItem('token')
    try {
      await fetch(`/api/admin/courses/${courseId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isActive: !isActive }),
      })
      setCourses(courses.map(c => c.id === courseId ? { ...c, isActive: !isActive } : c))
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const updateWithdrawal = async (id: string, status: string) => {
    const token = localStorage.getItem('token')
    try {
      await fetch(`/api/admin/withdrawals/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      })
      setWithdrawals(withdrawals.map(w => w.id === id ? { ...w, status } : w))
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/')
  }

  if (loading) {
    return <main className="min-h-screen flex items-center justify-center"><div>Loading...</div></main>
  }

  return (
    <main className="min-h-screen">
      <nav className="fixed top-0 w-full z-50 glass-card border-0 border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold gradient-text">StudyEarn Admin</Link>
          <button onClick={handleLogout} className="btn-secondary text-sm py-2">Logout</button>
        </div>
      </nav>

      <div className="pt-24 px-4 max-w-7xl mx-auto">
        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="glass-card p-6">
            <div className="text-gray-400 text-sm">Total Users</div>
            <div className="text-3xl font-bold text-indigo-400">{stats.totalUsers}</div>
          </div>
          <div className="glass-card p-6">
            <div className="text-gray-400 text-sm">Premium Users</div>
            <div className="text-3xl font-bold text-green-400">{stats.premiumUsers}</div>
          </div>
          <div className="glass-card p-6">
            <div className="text-gray-400 text-sm">Total Referrals</div>
            <div className="text-3xl font-bold text-purple-400">{stats.totalReferrals}</div>
          </div>
          <div className="glass-card p-6">
            <div className="text-gray-400 text-sm">Total Revenue</div>
            <div className="text-3xl font-bold text-amber-400">₹{stats.totalEarnings}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 overflow-x-auto">
          {['overview', 'courses', 'users', 'withdrawals'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 rounded-xl font-semibold whitespace-nowrap ${
                activeTab === tab ? 'bg-indigo-500 text-white' : 'bg-white/10 text-gray-400'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Overview */}
        {activeTab === 'overview' && (
          <div className="glass-card p-6">
            <h3 className="text-xl font-bold mb-4">Recent Activity</h3>
            <p className="text-gray-400">Welcome to admin dashboard. Use tabs to manage courses, users and withdrawals.</p>
          </div>
        )}

        {/* Courses */}
        {activeTab === 'courses' && (
          <div className="space-y-6">
            <div className="glass-card p-6">
              <h3 className="text-xl font-bold mb-4">Add New Course</h3>
              <form onSubmit={addCourse} className="grid md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Course Title"
                  value={newCourse.title}
                  onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                  className="bg-white/10 border border-white/20 rounded-xl px-4 py-3"
                  required
                />
                <input
                  type="text"
                  placeholder="Category"
                  value={newCourse.category}
                  onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}
                  className="bg-white/10 border border-white/20 rounded-xl px-4 py-3"
                  required
                />
                <input
                  type="text"
                  placeholder="Video URL (optional)"
                  value={newCourse.videoUrl}
                  onChange={(e) => setNewCourse({ ...newCourse, videoUrl: e.target.value })}
                  className="bg-white/10 border border-white/20 rounded-xl px-4 py-3"
                />
                <input
                  type="text"
                  placeholder="PDF URL (optional)"
                  value={newCourse.pdfUrl}
                  onChange={(e) => setNewCourse({ ...newCourse, pdfUrl: e.target.value })}
                  className="bg-white/10 border border-white/20 rounded-xl px-4 py-3"
                />
                <textarea
                  placeholder="Description"
                  value={newCourse.description}
                  onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                  className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 md:col-span-2"
                  required
                />
                <button type="submit" className="btn-primary md:col-span-2">Add Course</button>
              </form>
            </div>

            <div className="glass-card p-6">
              <h3 className="text-xl font-bold mb-4">All Courses ({courses.length})</h3>
              <div className="space-y-3">
                {courses.map((course) => (
                  <div key={course.id} className="flex items-center justify-between bg-white/5 rounded-lg p-4">
                    <div>
                      <div className="font-semibold">{course.title}</div>
                      <div className="text-gray-400 text-sm">{course.category}</div>
                    </div>
                    <button
                      onClick={() => toggleCourse(course.id, course.isActive)}
                      className={`px-4 py-2 rounded-lg ${course.isActive ? 'bg-green-500' : 'bg-red-500'}`}
                    >
                      {course.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Users */}
        {activeTab === 'users' && (
          <div className="glass-card p-6">
            <h3 className="text-xl font-bold mb-4">All Users ({users.length})</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-gray-400 border-b border-white/10">
                    <th className="pb-3">Name</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3">Premium</th>
                    <th className="pb-3">Wallet</th>
                    <th className="pb-3">Referrals</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-white/5">
                      <td className="py-3">{user.name}</td>
                      <td className="py-3 text-gray-400">{user.email}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded text-sm ${user.isPremium ? 'bg-green-500/20 text-green-300' : 'bg-gray-500/20 text-gray-300'}`}>
                          {user.isPremium ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="py-3">₹{user.walletBalance}</td>
                      <td className="py-3">{user._count?.referralsGiven || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Withdrawals */}
        {activeTab === 'withdrawals' && (
          <div className="glass-card p-6">
            <h3 className="text-xl font-bold mb-4">Withdrawal Requests</h3>
            <div className="space-y-3">
              {withdrawals.map((w) => (
                <div key={w.id} className="flex items-center justify-between bg-white/5 rounded-lg p-4">
                  <div>
                    <div className="font-semibold">{w.user.name}</div>
                    <div className="text-gray-400 text-sm">{w.user.email} • UPI: {w.upiId}</div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xl font-bold">₹{w.amount}</span>
                    {w.status === 'pending' ? (
                      <div className="flex gap-2">
                        <button onClick={() => updateWithdrawal(w.id, 'approved')} className="bg-green-500 px-4 py-2 rounded-lg">Approve</button>
                        <button onClick={() => updateWithdrawal(w.id, 'rejected')} className="bg-red-500 px-4 py-2 rounded-lg">Reject</button>
                      </div>
                    ) : (
                      <span className={`px-3 py-1 rounded ${w.status === 'approved' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                        {w.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {withdrawals.length === 0 && <p className="text-gray-400">No withdrawal requests</p>}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

