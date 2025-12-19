import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { hashPassword, generateToken } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, phone, referralCode } = await req.json()

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 })
    }

    const hashedPassword = await hashPassword(password)

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone,
      },
    })

    // Handle referral code if provided
    if (referralCode) {
      const code = await prisma.referralCode.findUnique({
        where: { code: referralCode },
        include: { user: true },
      })

      if (code && !code.isUsed) {
        // Mark code as used
        await prisma.referralCode.update({
          where: { id: code.id },
          data: { isUsed: true, usedBy: user.id, usedAt: new Date() },
        })

        // Create referral record (will credit after payment)
        await prisma.referral.create({
          data: {
            referrerId: code.userId,
            referredId: user.id,
            referralCodeId: code.id,
            amount: 20,
            status: 'pending',
          },
        })
      }
    }

    const token = generateToken({ userId: user.id, role: user.role })

    return NextResponse.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isPremium: user.isPremium,
        walletBalance: user.walletBalance,
      },
    })
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 })
  }
}

