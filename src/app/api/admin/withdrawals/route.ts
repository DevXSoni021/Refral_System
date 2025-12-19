import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/middleware'

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req)
    const withdrawals = await prisma.withdrawal.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json({ withdrawals })
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
}

