import { BUSINESS_ID } from "../src/lib/business.js";
import { prisma } from "../src/lib/prisma.js";

// Categorias iniciais; rodar de novo não duplica.
const names = ["Eletrônicos", "Escritório", "Limpeza"];

for (const name of names) {
  await prisma.category.upsert({
    where: { name },
    update: {},
    create: { name, businessId: BUSINESS_ID },
  });
}

console.log(`Categorias prontas: ${names.join(", ")}`);
await prisma.$disconnect();
