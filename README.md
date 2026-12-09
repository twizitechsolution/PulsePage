# PulsePage — Landing Page Builder & Verified Telegram Tracking for Meta Ads

PulsePage is an independent, full-stack SaaS platform for building mobile-ready landing pages and sending **only verified Telegram join requests** (never empty button clicks) to Meta Conversions API.

## Tech Stack
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons
- **Backend**: Next.js API Route Handlers, Node.js, Zod validation, Session + CSRF authentication, AES-256-GCM token encryption
- **Database**: PostgreSQL + Prisma ORM
- **Background Jobs**: Redis + BullMQ (`src/workers/index.ts`)
- **Payments**: Razorpay Orders & Signature Verification + Manual UPI UTR
- **Deployment**: Docker & Docker Compose (Cloudflare-ready)

## Quick Start (Local Development)
1. Copy `.env.example` to `.env` and configure `DATABASE_URL`, `SESSION_SECRET`, and `ENCRYPTION_KEY`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run database migrations and seed 100 templates + demo/admin accounts:
   ```bash
   npx prisma migrate dev
   npm run db:seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   - Demo User: `demo@pulsepage.io` / `DemoPulse2026!`
   - Admin User: `admin@pulsepage.io` / `AdminPulse2026!`

## Docker Deployment
```bash
cp .env.example .env
# Update secrets, Razorpay keys, and APP_URL in .env
docker compose up -d --build
```
Configure Cloudflare DNS (wildcard `*.yourdomain.com` A/CNAME record + SSL/TLS Full Strict) pointing to your server on port 3000 (behind Nginx/Caddy or Cloudflare Tunnel).

## Running Tests
```bash
npm test
```
