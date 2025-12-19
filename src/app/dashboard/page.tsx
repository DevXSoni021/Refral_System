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
  premiumExpiry: string | null
}

interface Course {
  id: string
  title: string
  description: string
  category: string
  thumbnail: string | null
}

interface ReferralCode {
  id: string
  code: string
  isUsed: boolean
  usedAt: string | null
}

interface Referral {
  id: string
  amount: number
  status: string
  createdAt: string
  referred: { name: string; email: string }
}

export default function Dashboard() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [courses, setCourses] = useState<Course[]>([])
  const [referralCodes, setReferralCodes] = useState<ReferralCode[]>([])
  const [referrals, setReferrals] = useState<Referral[]>([])
  const [activeTab, setActiveTab] = useState('courses')
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }
    fetchData()
  }, [router])

  const fetchData = async () => {
    const token = localStorage.getItem('token')
    try {
      const [userRes, coursesRes, referralsRes] = await Promise.all([
        fetch('/api/user/profile', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/courses', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/referrals', { headers: { Authorization: `Bearer ${token}` } }),
      ])

      if (userRes.ok) {
        const userData = await userRes.json()
        setUser(userData.user)
        if (!userData.user.isPremium) {
          router.push('/payment')
        }
      }
      if (coursesRes.ok) {
        const coursesData = await coursesRes.json()
        setCourses(coursesData.courses)
      }
      if (referralsRes.ok) {
        const refData = await referralsRes.json()
        setReferralCodes(refData.codes)
        setReferrals(refData.referrals)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateReferralCode = async () => {
    setGenerating(true)
    const token = localStorage.getItem('token')
    try {
      const res = await fetch('/api/referrals/generate', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        setReferralCodes([data.code, ...referralCodes])
      }
    } catch (error) {
      console.error('Error generating code:', error)
    } finally {
      setGenerating(false)
    }
  }

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    alert('Code copied!')
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/')
  }

  const requestWithdrawal = async () => {
    if (!user || user.walletBalance < 500) {
      alert('Minimum ₹500 required for withdrawal')
      return
    }
    const upiId = prompt('Enter your UPI ID:')
    if (!upiId) return

    const token = localStorage.getItem('token')
    try {
      const res = await fetch('/api/withdrawals', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ amount: user.walletBalance, upiId }),
      })
      if (res.ok) {
        alert('Withdrawal request submitted!')
        fetchData()
      }
    } catch (error) {
      console.error('Error:', error)
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </main>
    )
  }

  return (
    <main className="min-h-screen">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 glass-card border-0 border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold gradient-text">StudyEarn</Link>
          <div className="flex items-center gap-4">
            <span className="text-gray-300">Hi, {user?.name}</span>
            <button onClick={handleLogout} className="btn-secondary text-sm py-2">Logout</button>
          </div>
        </div>
      </nav>

      <div className="pt-24 px-4 max-w-7xl mx-auto">
        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="glass-card p-6">
            <div className="text-gray-400 text-sm mb-1">Wallet Balance</div>
            <div className="text-3xl font-bold gradient-text">₹{user?.walletBalance || 0}</div>
            <button 
              onClick={requestWithdrawal}
              disabled={!user || user.walletBalance < 500}
              className={`mt-4 text-sm px-4 py-2 rounded-lg ${user && user.walletBalance >= 500 ? 'bg-green-500 text-white' : 'bg-gray-600 text-gray-400 cursor-not-allowed'}`}
            >
              {user && user.walletBalance >= 500 ? 'Withdraw Now' : 'Min ₹500 to withdraw'}
            </button>
          </div>
          <div className="glass-card p-6">
            <div className="text-gray-400 text-sm mb-1">Total Referrals</div>
            <div className="text-3xl font-bold text-purple-400">{referrals.length}</div>
            <div className="text-gray-400 text-sm mt-2">₹20 per successful referral</div>
          </div>
          <div className="glass-card p-6">
            <div className="text-gray-400 text-sm mb-1">Premium Status</div>
            <div className="text-3xl font-bold text-green-400">Active</div>
            <div className="text-gray-400 text-sm mt-2">
              Expires: {user?.premiumExpiry ? new Date(user.premiumExpiry).toLocaleDateString() : 'N/A'}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6">
          {['courses', 'referrals', 'earnings'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                activeTab === tab ? 'bg-indigo-500 text-white' : 'bg-white/10 text-gray-400 hover:bg-white/20'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Courses Tab */}
        {activeTab === 'courses' && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div key={course.id} className="glass-card p-6 hover:scale-105 transition-transform cursor-pointer">
                <div className="text-5xl mb-4">📚</div>
                <span className="text-xs bg-indigo-500/30 text-indigo-300 px-3 py-1 rounded-full">{course.category}</span>
                <h3 className="font-semibold text-xl mt-3">{course.title}</h3>
                <p className="text-gray-400 text-sm mt-2">{course.description}</p>
                <button className="btn-primary w-full mt-4 text-sm py-2">View Course</button>
              </div>
            ))}
            {courses.length === 0 && (
              <div className="col-span-3 text-center py-12 text-gray-400">
                No courses available yet. Check back soon!
              </div>
            )}
          </div>
        )}

        {/* Referrals Tab */}
        {activeTab === 'referrals' && (
          <div className="space-y-6">
            <div className="glass-card p-6">
              <h3 className="text-xl font-bold mb-4">Generate Referral Code</h3>
              <p className="text-gray-400 mb-4">
                Each code can only be used once. Generate a new code for each friend you want to refer.
              </p>
              <button onClick={generateReferralCode} disabled={generating} className="btn-primary">
                {generating ? 'Generating...' : 'Generate New Code'}
              </button>
            </div>

            <div className="glass-card p-6">
              <h3 className="text-xl font-bold mb-4">Your Referral Codes</h3>
              {referralCodes.length === 0 ? (
                <p className="text-gray-400">No codes generated yet</p>
              ) : (
                <div className="space-y-3">
                  {referralCodes.map((code) => (
                    <div key={code.id} className="flex items-center justify-between bg-white/5 rounded-lg p-4">
                      <div>
                        <span className="font-mono text-lg">{code.code}</span>
                        <span className={`ml-3 text-sm px-2 py-1 rounded ${code.isUsed ? 'bg-red-500/20 text-red-300' : 'bg-green-500/20 text-green-300'}`}>
                          {code.isUsed ? 'Used' : 'Active'}
                        </span>
                      </div>
                      {!code.isUsed && (
                        <button onClick={() => copyCode(code.code)} className="btn-secondary text-sm py-2">
                          Copy
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-card p-6">
              <h3 className="text-xl font-bold mb-4">Share Message</h3>
              <div className="bg-white/5 rounded-lg p-4 text-gray-300">
                🎓 Hey! I&apos;m learning amazing courses on StudyEarn for just ₹100/year!
                <br /><br />
                Use my referral code and we both benefit! 
                <br /><br />
                👉 Register here: {typeof window !== 'undefined' ? window.location.origin : ''}/register
              </div>
            </div>
          </div>
        )}

        {/* Earnings Tab */}
        {activeTab === 'earnings' && (
          <div className="glass-card p-6">
            <h3 className="text-xl font-bold mb-4">Referral Earnings</h3>
            {referrals.length === 0 ? (
              <p className="text-gray-400">No referral earnings yet. Share your code to start earning!</p>
            ) : (
              <div className="space-y-3">
                {referrals.map((ref) => (
                  <div key={ref.id} className="flex items-center justify-between bg-white/5 rounded-lg p-4">
                    <div>
                      <div className="font-semibold">{ref.referred.name}</div>
                      <div className="text-gray-400 text-sm">{new Date(ref.createdAt).toLocaleDateString()}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-green-400 font-bold">+₹{ref.amount}</div>
                      <div className={`text-sm ${ref.status === 'credited' ? 'text-green-400' : 'text-yellow-400'}`}>
                        {ref.status}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  )
}

