import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/middleware'

function generateCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = 'SE'
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req)

    if (!user.isPremium) {
      return NextResponse.json({ error: 'Premium required' }, { status: 403 })
    }

    let code = generateCode()
    let exists = await prisma.referralCode.findUnique({ where: { code } })
    while (exists) {
      code = generateCode()
      exists = await prisma.referralCode.findUnique({ where: { code } })
    }

    const referralCode = await prisma.referralCode.create({
      data: { code, userId: user.id },
    })

    return NextResponse.json({ code: referralCode })
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}

