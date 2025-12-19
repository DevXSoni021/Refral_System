'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance
  }
}

interface RazorpayOptions {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  handler: (response: RazorpayResponse) => void
  prefill: { name: string; email: string; contact: string }
  theme: { color: string }
}

interface RazorpayInstance {
  open: () => void
}

interface RazorpayResponse {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

export default function Payment() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState<{ name: string; email: string; phone: string } | null>(null)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/login')
      return
    }
    setUser(JSON.parse(userData))

    // Load Razorpay script
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    document.body.appendChild(script)
  }, [router])

  const handlePayment = async () => {
    setLoading(true)
    try {
      // For demo, simulate payment success
      const token = localStorage.getItem('token')
      
      // Create order
      const orderRes = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ amount: 100 }),
      })

      const orderData = await orderRes.json()

      if (orderData.demo) {
        // Demo mode - directly verify
        const verifyRes = await fetch('/api/payment/verify', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ 
            orderId: orderData.orderId,
            paymentId: 'demo_' + Date.now(),
            demo: true
          }),
        })

        if (verifyRes.ok) {
          const userData = await verifyRes.json()
          localStorage.setItem('user', JSON.stringify(userData.user))
          router.push('/dashboard')
        }
      } else {
        // Real Razorpay
        const options: RazorpayOptions = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
          amount: orderData.amount,
          currency: 'INR',
          name: 'StudyEarn',
          description: 'Premium Access - 1 Year',
          order_id: orderData.orderId,
          handler: async (response: RazorpayResponse) => {
            const verifyRes = await fetch('/api/payment/verify', {
              method: 'POST',
              headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              }),
            })

            if (verifyRes.ok) {
              const userData = await verifyRes.json()
              localStorage.setItem('user', JSON.stringify(userData.user))
              router.push('/dashboard')
            }
          },
          prefill: {
            name: user?.name || '',
            email: user?.email || '',
            contact: user?.phone || '',
          },
          theme: { color: '#6366f1' },
        }

        const razorpay = new window.Razorpay(options)
        razorpay.open()
      }
    } catch (error) {
      console.error('Payment error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="glass-card p-8 w-full max-w-md text-center">
        <Link href="/" className="text-2xl font-bold gradient-text block mb-8">StudyEarn</Link>
        
        <div className="text-6xl mb-4">🎓</div>
        <h2 className="text-2xl font-bold mb-2">Complete Your Payment</h2>
        <p className="text-gray-400 mb-6">Get 1 year premium access to all courses</p>

        <div className="bg-white/5 rounded-xl p-6 mb-6">
          <div className="flex justify-between mb-2">
            <span className="text-gray-400">Plan</span>
            <span>Premium - 1 Year</span>
          </div>
          <div className="flex justify-between mb-2">
            <span className="text-gray-400">Original Price</span>
            <span className="line-through text-gray-500">₹999</span>
          </div>
          <div className="flex justify-between mb-2">
            <span className="text-gray-400">Discount</span>
            <span className="text-green-400">-₹899</span>
          </div>
          <hr className="border-white/10 my-4" />
          <div className="flex justify-between text-xl font-bold">
            <span>Total</span>
            <span className="gradient-text">₹100</span>
          </div>
        </div>

        <button 
          onClick={handlePayment} 
          disabled={loading}
          className="btn-primary w-full text-lg"
        >
          {loading ? 'Processing...' : 'Pay ₹100 Now'}
        </button>

        <p className="text-gray-500 text-sm mt-4">
          Secure payment powered by Razorpay
        </p>
      </div>
    </main>
  )
}

