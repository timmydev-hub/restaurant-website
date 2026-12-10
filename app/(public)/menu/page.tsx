import { prisma } from '@/prisma/config';
import MenuClient from './MenuClient';

export const dynamic = 'force-dynamic';

export default async function MenuPage() {
  const [rawProducts, rawCategories] = await Promise.all([
    prisma.product.findMany({ include: { category: true }, orderBy: { createdAt: 'desc' } }),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
  ]);

  const categories = rawCategories.map(c => ({
    id: c.id, name: c.name, description: c.description ?? undefined,
    createdAt: c.createdAt.toISOString(), updatedAt: c.updatedAt.toISOString(),
  }));

  const products = rawProducts.map(p => ({
    id: p.id, name: p.name,
    description: p.description ?? undefined,
    price: Number(p.price),
    imageUrl: p.imageUrl ?? undefined,
    categoryId: p.categoryId,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    category: p.category ? {
      id: p.category.id, name: p.category.name,
      description: p.category.description ?? undefined,
      createdAt: p.category.createdAt.toISOString(),
      updatedAt: p.category.updatedAt.toISOString(),
    } : undefined,
  }));

  return <MenuClient initialProducts={products} categories={categories} />;
}
