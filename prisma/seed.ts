import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@studyearn.com' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@studyearn.com',
      password: adminPassword,
      role: 'admin',
      isPremium: true,
      premiumExpiry: new Date('2030-12-31'),
    },
  })

  console.log('Created admin:', admin.email)

  // Create sample courses
  const courses = [
    { title: 'NCERT Physics Class 12', description: 'Complete physics course with video lectures and PDFs', category: 'Physics' },
    { title: 'NCERT Chemistry Class 12', description: 'Organic, Inorganic & Physical Chemistry', category: 'Chemistry' },
    { title: 'NCERT Mathematics Class 12', description: 'Calculus, Algebra, Vectors and more', category: 'Mathematics' },
    { title: 'NCERT Biology Class 12', description: 'Complete biology with diagrams', category: 'Biology' },
    { title: 'JEE Main Crash Course', description: 'Fast-track preparation for JEE Main', category: 'JEE' },
    { title: 'NEET Preparation', description: 'Biology focused preparation for NEET', category: 'NEET' },
  ]

  for (const course of courses) {
    await prisma.course.upsert({
      where: { id: course.title.toLowerCase().replace(/ /g, '-') },
      update: {},
      create: {
        ...course,
        id: course.title.toLowerCase().replace(/ /g, '-'),
      },
    })
  }

  console.log('Created sample courses')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

