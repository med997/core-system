
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.coreUser.findUnique({
    where: { email: 'admin@core.com' },
  });
  console.log('User found:', user);
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
