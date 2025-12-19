import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/middleware'

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req)
    const { amount } = await req.json()

    // Create purchase record
    const purchase = await prisma.purchase.create({
      data: {
        userId: user.id,
        amount,
        planType: 'yearly',
        status: 'pending',
      },
    })

    // For demo mode (no Razorpay configured)
    if (!process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID.includes('your_key')) {
      return NextResponse.json({
        demo: true,
        orderId: purchase.id,
        amount: amount * 100,
      })
    }

    // Real Razorpay integration would go here
    // const Razorpay = require('razorpay')
    // const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET })
    // const order = await razorpay.orders.create({ amount: amount * 100, currency: 'INR' })

    return NextResponse.json({
      demo: true,
      orderId: purchase.id,
      amount: amount * 100,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}

