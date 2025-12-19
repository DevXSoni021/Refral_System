import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/middleware'

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req)

    const [totalUsers, premiumUsers, totalReferrals, purchases] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isPremium: true } }),
      prisma.referral.count(),
      prisma.purchase.aggregate({
        where: { status: 'completed' },
        _sum: { amount: true },
      }),
    ])

    return NextResponse.json({
      totalUsers,
      premiumUsers,
      totalReferrals,
      totalEarnings: purchases._sum.amount || 0,
    })
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
}

