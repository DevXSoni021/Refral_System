import { NextRequest } from 'next/server'
import { verifyToken } from './auth'
import { prisma } from './db'

export async function getUser(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) return null

  const token = authHeader.split(' ')[1]
  const payload = verifyToken(token)
  if (!payload) return null

  const user = await prisma.user.findUnique({ where: { id: payload.userId } })
  return user
}

export async function requireAuth(req: NextRequest) {
  const user = await getUser(req)
  if (!user) throw new Error('Unauthorized')
  return user
}

export async function requireAdmin(req: NextRequest) {
  const user = await requireAuth(req)
  if (user.role !== 'admin') throw new Error('Forbidden')
  return user
}

