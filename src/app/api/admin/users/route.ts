import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/middleware'

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req)
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        walletBalance: true,
        isPremium: true,
        createdAt: true,
        _count: { select: { referralsGiven: true } },
      },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json({ users })
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
}

