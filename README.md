# Referral System - StudyEarn Platform

A referral-based study platform built with Next.js, TypeScript, Prisma, and PostgreSQL. Students can access premium courses and earn money by referring friends.

## Features

### For Students
- 🎓 Access to 100+ premium courses
- 📚 NCERT PDFs and video lectures
- 💰 Earn ₹20 per successful referral
- 💳 Wallet system - withdraw when balance reaches ₹500
- 🔐 Unique one-time referral codes

### For Admins
- 📊 Complete dashboard with analytics
- 📝 Add/remove courses
- 👥 Manage users and access
- 💵 Approve/reject withdrawal requests
- 📈 Track referrals and earnings

## Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL (Neon)
- **ORM**: Prisma
- **Authentication**: JWT
- **Payment**: Razorpay (demo mode)

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database (or use Neon)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/DevXSoni021/Refral_System.git
cd Refral_System
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env.local` file:
```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your-secret-key"
RAZORPAY_KEY_ID="your_razorpay_key"
RAZORPAY_KEY_SECRET="your_razorpay_secret"
NEXT_PUBLIC_RAZORPAY_KEY_ID="your_razorpay_key"
```

4. Set up the database:
```bash
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Default Admin Credentials

- Email: `admin@studyearn.com`
- Password: `admin123`

## Project Structure

```
study-referral/
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Seed script
├── src/
│   ├── app/
│   │   ├── api/           # API routes
│   │   ├── admin/         # Admin dashboard
│   │   ├── dashboard/     # User dashboard
│   │   ├── login/         # Login page
│   │   ├── register/      # Registration page
│   │   └── payment/       # Payment page
│   ├── lib/
│   │   ├── auth.ts        # Authentication utilities
│   │   ├── db.ts          # Prisma client
│   │   └── middleware.ts  # Auth middleware
│   └── components/        # React components
└── public/                # Static assets
```

## How Referral System Works

1. User registers and pays ₹100 for 1-year premium access
2. User generates a unique referral code (one-time use)
3. User shares code with friends via WhatsApp, Facebook, etc.
4. Friend registers using the referral code
5. Friend pays ₹100
6. Original user gets ₹20 credited to wallet
7. User can withdraw when wallet reaches ₹500

## Payment Integration

Currently configured for demo mode. To enable real payments:
1. Get Razorpay API keys from [Razorpay Dashboard](https://dashboard.razorpay.com)
2. Update `.env.local` with your keys
3. Update payment verification logic in `/api/payment/verify`

## Database Schema

- **User**: User accounts with wallet balance and premium status
- **Course**: Available courses
- **ReferralCode**: Generated referral codes (one-time use)
- **Referral**: Referral transactions
- **Purchase**: Payment records
- **Withdrawal**: Withdrawal requests
- **CourseAccess**: User course access records

## License

MIT License

## Author

DevXSoni021

