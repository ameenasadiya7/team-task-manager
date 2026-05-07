import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL;

  if (!adminEmail) {
    console.log("Set SEED_ADMIN_EMAIL to promote an existing user to ADMIN.");
    return;
  }

  await prisma.user.update({
    where: { email: adminEmail },
    data: { role: "ADMIN" }
  });

  console.log(`Promoted ${adminEmail} to ADMIN.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
