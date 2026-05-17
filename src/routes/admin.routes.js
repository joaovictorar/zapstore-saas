import express from 'express';
import { auth } from '../middleware/auth.js';
import { readDB, writeDB, createId } from '../utils/db.js';

const router = express.Router();
router.use(auth);

router.get('/stores', async (req, res) => {
  const db = await readDB();
  res.json(db.stores);
});

router.post('/stores', async (req, res) => {
  const { name, slug, whatsapp, address, logo } = req.body;
  if (!name || !slug || !whatsapp) {
    return res.status(400).json({ error: 'Nome, slug e WhatsApp são obrigatórios.' });
  }

  const db = await readDB();
  if (db.stores.some(s => s.slug === slug)) {
    return res.status(400).json({ error: 'Slug já está em uso.' });
  }

  const store = {
    id: slug,
    name,
    slug,
    whatsapp,
    address: address || '',
    logo: logo || '',
    active: true,
    createdAt: new Date().toISOString()
  };

  db.stores.push(store);
  await writeDB(db);
  res.status(201).json(store);
});

router.patch('/stores/:id', async (req, res) => {
  const db = await readDB();
  const index = db.stores.findIndex(s => s.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Loja não encontrada.' });

  db.stores[index] = { ...db.stores[index], ...req.body, id: db.stores[index].id };
  await writeDB(db);
  res.json(db.stores[index]);
});

router.get('/products', async (req, res) => {
  const db = await readDB();
  const { storeId } = req.query;
  const products = storeId ? db.products.filter(p => p.storeId === storeId) : db.products;
  res.json(products);
});

router.post('/products', async (req, res) => {
  const { storeId, name, category, description, price, image } = req.body;
  if (!storeId || !name || !price) {
    return res.status(400).json({ error: 'Loja, nome e preço são obrigatórios.' });
  }

  const db = await readDB();
  const storeExists = db.stores.some(s => s.id === storeId);
  if (!storeExists) return res.status(404).json({ error: 'Loja não encontrada.' });

  const product = {
    id: createId('prod'),
    storeId,
    name,
    category: category || 'Geral',
    description: description || '',
    price: Number(price),
    image: image || '🦷',
    active: true,
    createdAt: new Date().toISOString()
  };

  db.products.push(product);
  await writeDB(db);
  res.status(201).json(product);
});

router.patch('/products/:id', async (req, res) => {
  const db = await readDB();
  const index = db.products.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Produto não encontrado.' });

  db.products[index] = { ...db.products[index], ...req.body, id: db.products[index].id };
  if (req.body.price !== undefined) db.products[index].price = Number(req.body.price);

  await writeDB(db);
  res.json(db.products[index]);
});

router.delete('/products/:id', async (req, res) => {
  const db = await readDB();
  const exists = db.products.some(p => p.id === req.params.id);
  if (!exists) return res.status(404).json({ error: 'Produto não encontrado.' });

  db.products = db.products.filter(p => p.id !== req.params.id);
  await writeDB(db);
  res.json({ message: 'Produto removido com sucesso.' });
});

export default router;
