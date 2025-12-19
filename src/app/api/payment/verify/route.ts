import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/middleware'

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req)
    const { orderId, paymentId } = await req.json()

    // Update purchase
    await prisma.purchase.update({
      where: { id: orderId },
      data: { status: 'completed', paymentId },
    })

    // Set premium expiry to 1 year from now
    const premiumExpiry = new Date()
    premiumExpiry.setFullYear(premiumExpiry.getFullYear() + 1)

    // Update user to premium
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { isPremium: true, premiumExpiry },
    })

    // Credit referral bonus if exists
    const pendingReferral = await prisma.referral.findFirst({
      where: { referredId: user.id, status: 'pending' },
    })

    if (pendingReferral) {
      // Credit referrer
      await prisma.user.update({
        where: { id: pendingReferral.referrerId },
        data: { walletBalance: { increment: 20 } },
      })

      // Update referral status
      await prisma.referral.update({
        where: { id: pendingReferral.id },
        data: { status: 'credited' },
      })
    }

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        isPremium: updatedUser.isPremium,
        walletBalance: updatedUser.walletBalance,
        premiumExpiry: updatedUser.premiumExpiry,
      },
    })
  } catch (error) {
    console.error('Payment verify error:', error)
    return NextResponse.json({ error: 'Payment verification failed' }, { status: 500 })
  }
}

