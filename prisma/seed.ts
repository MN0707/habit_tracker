import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Check if already seeded
  const existing = await prisma.user.findFirst();
  if (existing) {
    console.log("  Database already seeded, skipping.");
    return;
  }

  const demoUser = await prisma.user.create({
    data: {
      name: "Demo User",
      email: "demo@example.com",
      emailVerified: true,
    },
  });

  await prisma.habit.createMany({
    data: [
      { name: "Morning run", userId: demoUser.id },
      { name: "Read for 30 minutes", userId: demoUser.id },
      { name: "Drink 8 glasses of water", userId: demoUser.id },
    ],
  });

  console.log("  ✅ Seeded: 1 user + 3 habits");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
