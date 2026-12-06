/* Reconcile an existing catalogue to one visible custom polo T-shirt.
   Does not delete old products/orders or change the existing polo price/MOQ. */
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local', quiet: true });
dotenv.config({ path: '.env', quiet: true });

(async () => {
  const { db, pool } = await import('../src/db/index.ts');
  const { categories, varieties, products } = await import('../src/db/schema.ts');
  const { eq, and, ne } = require('drizzle-orm');
  try {
    const category = (await db.select().from(categories).where(eq(categories.slug, 'tshirts')).limit(1))[0];
    if (!category) throw new Error('T-Shirts category missing — load /api/catalog first.');
    const canonical = (await db.select().from(products).where(and(eq(products.categoryId, category.id), eq(products.slug, 'polo-white-pique'))).limit(1))[0];
    if (!canonical) throw new Error('Existing polo product missing — the fresh catalogue seeds it automatically.');
    const variety = (await db.select().from(varieties).where(eq(varieties.id, canonical.varietyId)).limit(1))[0];
    if (!variety || variety.categoryId !== category.id) throw new Error('Polo variety does not belong to T-Shirts.');
    const description = 'Our custom logo polo: choose your colour and size, upload your logo, and preview it on the front or back. Polo fabric and print details are shown in the product specifications.';
    await db.transaction(async (tx) => {
      await tx.update(categories).set({ tagline: 'Your logo, one signature polo', description: 'One custom logo polo T-shirt with a collared neckline, button placket and live colour and artwork preview. Minimum order: 2 pieces.' }).where(eq(categories.id, category.id));
      await tx.update(varieties).set({ name: 'Polo T-Shirt', description: 'Collared polo, custom logo' }).where(eq(varieties.id, variety.id));
      await tx.update(products).set({ active: false, featured: false }).where(and(eq(products.categoryId, category.id), ne(products.id, canonical.id)));
      await tx.update(products).set({ name: 'Custom Logo Polo T-Shirt', description, active: true, featured: true, badge: 'CUSTOMIZE', colors: ['#E96D9E', '#FFFFFF', '#0F0F0F', '#1E3A5F', '#7A8B6F'], images: ['/images/polo-front-cut.png', '/images/polo-back-cut.png'] }).where(eq(products.id, canonical.id));
    });
    const active = await db.select().from(products).where(and(eq(products.categoryId, category.id), eq(products.active, true)));
    console.log('Polo synced. Visible T-shirts:', active.length, '| product id:', canonical.id, '| price unchanged:', canonical.basePrice, '| MOQ unchanged:', canonical.moq);
    if (active.length !== 1) throw new Error('Expected exactly one visible T-shirt.');
  } finally { await pool.end(); }
})().catch((err) => { console.error(err); process.exitCode = 1; });
