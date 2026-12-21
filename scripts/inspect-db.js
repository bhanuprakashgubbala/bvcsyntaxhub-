const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const problems = await prisma.problem.findMany();
  console.log('Problems in DB:', problems.length);
  for (const p of problems) {
    console.log(`[${p.id}] ${p.title} (${p.difficulty}, ${p.points} pts)`);
    console.log('Test cases:', p.testCases);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
