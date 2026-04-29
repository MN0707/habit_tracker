#!/bin/sh
set -e

echo "⏳ Pushing database schema..."
npx prisma db push --accept-data-loss

echo "🌱 Seeding database..."
npx prisma db seed 2>/dev/null || echo "  (seed already applied or skipped)"

echo "🚀 Starting Next.js dev server..."
exec npm run dev
