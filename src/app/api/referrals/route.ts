import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/middleware'

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req)

    const codes = await prisma.referralCode.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    })

    const referrals = await prisma.referral.findMany({
      where: { referrerId: user.id },
      include: { referred: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ codes, referrals })
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}

