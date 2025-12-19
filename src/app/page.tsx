'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'

const courses = [
  { id: 1, title: 'NCERT Physics Class 12', category: 'Physics', icon: '⚛️' },
  { id: 2, title: 'NCERT Chemistry Class 12', category: 'Chemistry', icon: '🧪' },
  { id: 3, title: 'NCERT Maths Class 12', category: 'Mathematics', icon: '📐' },
  { id: 4, title: 'NCERT Biology Class 12', category: 'Biology', icon: '🧬' },
  { id: 5, title: 'JEE Main Preparation', category: 'JEE', icon: '🎯' },
  { id: 6, title: 'NEET Preparation', category: 'NEET', icon: '🏥' },
]

const features = [
  { title: 'All Courses Access', desc: 'Get unlimited access to 100+ premium courses', icon: '📚' },
  { title: 'Earn ₹20 Per Referral', desc: 'Refer friends and earn money instantly', icon: '💰' },
  { title: 'Withdraw at ₹500', desc: 'Withdraw your earnings directly to UPI', icon: '🏦' },
  { title: 'NCERT PDFs', desc: 'Download all NCERT books and solutions', icon: '📄' },
]

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('token')
    setIsLoggedIn(!!token)
  }, [])

  return (
    <main className="min-h-screen">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 glass-card border-0 border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold gradient-text">StudyEarn</h1>
          <div className="flex gap-4">
            {isLoggedIn ? (
              <Link href="/dashboard" className="btn-primary">Dashboard</Link>
            ) : (
              <>
                <Link href="/login" className="btn-secondary">Login</Link>
                <Link href="/register" className="btn-primary">Get Started</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-block px-4 py-2 bg-amber-500/20 rounded-full text-amber-300 text-sm mb-6">
            🔥 Limited Time: Get 1 Year Access @ Just ₹100
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="gradient-text">Learn & Earn</span>
            <br />
            <span className="text-white">With Every Referral</span>
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Access premium study materials, NCERT PDFs, and video courses. 
            Earn ₹20 for every friend you refer. Withdraw when you hit ₹500!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="btn-primary text-lg px-8 py-4">
              Start Learning @ ₹100/year →
            </Link>
            <Link href="#courses" className="btn-secondary text-lg px-8 py-4">
              View Courses
            </Link>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-16 max-w-3xl mx-auto">
            <div className="glass-card p-6">
              <div className="text-3xl font-bold text-indigo-400">100+</div>
              <div className="text-gray-400">Courses</div>
            </div>
            <div className="glass-card p-6">
              <div className="text-3xl font-bold text-purple-400">₹20</div>
              <div className="text-gray-400">Per Referral</div>
            </div>
            <div className="glass-card p-6">
              <div className="text-3xl font-bold text-pink-400">10K+</div>
              <div className="text-gray-400">Students</div>
            </div>
          </div>
        </div>
      </section>

      {/* How Referral Works */}
      <section className="py-20 px-4 bg-gradient-to-b from-transparent to-indigo-950/30">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-4 gradient-text">How to Earn Money</h2>
          <p className="text-center text-gray-400 mb-12">Simple steps to start earning with referrals</p>
          
          <div className="grid md:grid-cols-4 gap-6">
            <div className="glass-card p-6 text-center relative">
              <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">1</div>
              <h3 className="font-semibold text-lg mb-2">Register & Pay ₹100</h3>
              <p className="text-gray-400 text-sm">Create your account and get premium access</p>
            </div>
            <div className="glass-card p-6 text-center">
              <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">2</div>
              <h3 className="font-semibold text-lg mb-2">Generate Referral Code</h3>
              <p className="text-gray-400 text-sm">Get unique one-time use referral codes</p>
            </div>
            <div className="glass-card p-6 text-center">
              <div className="w-12 h-12 bg-pink-500 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">3</div>
              <h3 className="font-semibold text-lg mb-2">Share with Friends</h3>
              <p className="text-gray-400 text-sm">Share via WhatsApp, Instagram, or any platform</p>
            </div>
            <div className="glass-card p-6 text-center">
              <div className="w-12 h-12 bg-amber-500 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">4</div>
              <h3 className="font-semibold text-lg mb-2">Earn ₹20 Each</h3>
              <p className="text-gray-400 text-sm">Get ₹20 when they purchase. Withdraw at ₹500!</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12 gradient-text">What You Get</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <div key={i} className="glass-card p-6 hover:scale-105 transition-transform">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Courses Preview */}
      <section id="courses" className="py-20 px-4 bg-gradient-to-b from-transparent to-purple-950/30">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-4 gradient-text">Popular Courses</h2>
          <p className="text-center text-gray-400 mb-12">Access all these courses with just ₹100/year</p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div key={course.id} className="glass-card p-6 hover:scale-105 transition-transform cursor-pointer">
                <div className="text-5xl mb-4">{course.icon}</div>
                <span className="text-xs bg-indigo-500/30 text-indigo-300 px-3 py-1 rounded-full">{course.category}</span>
                <h3 className="font-semibold text-xl mt-3">{course.title}</h3>
                <p className="text-gray-400 text-sm mt-2">Complete course with video lectures & PDFs</p>
                <div className="mt-4 flex items-center gap-2">
                  <span className="text-amber-400">⭐⭐⭐⭐⭐</span>
                  <span className="text-gray-400 text-sm">(4.9)</span>
                </div>
              </div>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link href="/register" className="btn-primary text-lg px-8 py-4">
              Unlock All Courses @ ₹100 →
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12 gradient-text">Simple Pricing</h2>
          
          <div className="glass-card p-8 md:p-12 text-center relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-amber-500 text-black font-bold px-4 py-1 rounded-full text-sm">
              BEST VALUE
            </div>
            <h3 className="text-2xl font-semibold mb-2">Premium Access</h3>
            <div className="text-6xl font-bold my-6">
              <span className="text-gray-400 line-through text-3xl">₹999</span>
              <span className="gradient-text ml-4">₹100</span>
            </div>
            <p className="text-gray-400 mb-8">One Year Full Access</p>
            
            <ul className="text-left max-w-md mx-auto space-y-4 mb-8">
              <li className="flex items-center gap-3">
                <span className="text-green-400">✓</span> Access to 100+ Premium Courses
              </li>
              <li className="flex items-center gap-3">
                <span className="text-green-400">✓</span> All NCERT PDFs & Solutions
              </li>
              <li className="flex items-center gap-3">
                <span className="text-green-400">✓</span> Video Lectures
              </li>
              <li className="flex items-center gap-3">
                <span className="text-green-400">✓</span> Earn ₹20 Per Referral
              </li>
              <li className="flex items-center gap-3">
                <span className="text-green-400">✓</span> Withdraw at ₹500
              </li>
            </ul>
            
            <Link href="/register" className="btn-primary text-lg px-12 py-4 inline-block">
              Get Started Now →
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-white/10">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-2xl font-bold gradient-text mb-4">StudyEarn</h2>
          <p className="text-gray-400 mb-6">Learn Premium Courses & Earn with Referrals</p>
          <div className="flex justify-center gap-6 text-gray-400">
            <Link href="/about" className="hover:text-white">About</Link>
            <Link href="/contact" className="hover:text-white">Contact</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
          </div>
          <p className="text-gray-500 mt-8 text-sm">© 2024 StudyEarn. All rights reserved.</p>
        </div>
      </footer>
    </main>
  )
}

