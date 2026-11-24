import { PrismaClient } from '../generated/prisma';
import { ScryptPasswordHasher } from '../src/infra/auth/services/scrypt-password-hasher';

const prisma = new PrismaClient();

// Catálogo e conta de demonstração. Idempotente: rodar de novo não duplica nada.
async function main() {
  const categories = ['Audio', 'Accessories', 'Home Office'];
  for (const name of categories) {
    await prisma.category.upsert({ where: { name }, create: { name }, update: {} });
  }
  const byName = Object.fromEntries((await prisma.category.findMany()).map((c) => [c.name, c.id]));

  const products = [
    {
      name: 'Wireless Headphones',
      price: '899.90',
      promotion: '749.90',
      stock: 25,
      category_id: byName['Audio'],
      description: 'Over-ear headphones with active noise cancelling and 30h battery.',
      photo: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
    },
    {
      name: 'Mechanical Keyboard',
      price: '459.00',
      promotion: null,
      stock: 3,
      category_id: byName['Home Office'],
      description: 'Hot-swappable switches, aluminium frame and USB-C.',
      photo: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=800',
    },
    {
      name: 'USB-C Charger 65W',
      price: '189.90',
      promotion: '159.90',
      stock: null,
      category_id: byName['Accessories'],
      description: 'GaN charger with two USB-C ports and one USB-A port.',
      photo: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800',
    },
  ];
  for (const product of products) {
    const exists = await prisma.products.findFirst({ where: { name: product.name } });
    if (!exists) await prisma.products.create({ data: product });
  }

  const email = 'demo@solidshop.dev';
  await prisma.clients.upsert({
    where: { email },
    create: {
      email,
      full_name: 'Demo Customer',
      display_name: 'Demo',
      password: await new ScryptPasswordHasher().hash('demo12345'),
    },
    update: {},
  });

  console.log(`Seed done: ${products.length} products, demo login ${email} / demo12345`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
