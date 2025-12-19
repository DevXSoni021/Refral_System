import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/middleware'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin(req)
    const { id } = await params
    const { status } = await req.json()

    const withdrawal = await prisma.withdrawal.update({
      where: { id },
      data: { status },
    })

    // If rejected, refund the amount
    if (status === 'rejected') {
      await prisma.user.update({
        where: { id: withdrawal.userId },
        data: { walletBalance: { increment: withdrawal.amount } },
      })
    }

    return NextResponse.json({ withdrawal })
  } catch {
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}

