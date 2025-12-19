import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/middleware'

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req)
    const courses = await prisma.course.findMany({ orderBy: { createdAt: 'desc' } })
    return NextResponse.json({ courses })
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin(req)
    const { title, description, category, videoUrl, pdfUrl } = await req.json()

    const course = await prisma.course.create({
      data: { title, description, category, videoUrl, pdfUrl },
    })

    return NextResponse.json({ course })
  } catch {
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}

