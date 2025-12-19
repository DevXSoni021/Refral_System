import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/middleware'

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req)
    const { amount, upiId } = await req.json()

    if (user.walletBalance < 500) {
      return NextResponse.json({ error: 'Minimum ₹500 required' }, { status: 400 })
    }

    if (amount > user.walletBalance) {
      return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 })
    }

    // Create withdrawal request
    const withdrawal = await prisma.withdrawal.create({
      data: { userId: user.id, amount, upiId, status: 'pending' },
    })

    // Deduct from wallet
    await prisma.user.update({
      where: { id: user.id },
      data: { walletBalance: { decrement: amount } },
    })

    return NextResponse.json({ withdrawal })
  } catch {
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}

