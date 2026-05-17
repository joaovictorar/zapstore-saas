import express from 'express';
import { readDB } from '../utils/db.js';

const router = express.Router();

router.get('/stores/:slug', async (req, res) => {
  const db = await readDB();
  const store = db.stores.find(s => s.slug === req.params.slug && s.active);
  if (!store) return res.status(404).json({ error: 'Loja não encontrada.' });
  res.json(store);
});

router.get('/stores/:slug/products', async (req, res) => {
  const db = await readDB();
  const store = db.stores.find(s => s.slug === req.params.slug && s.active);
  if (!store) return res.status(404).json({ error: 'Loja não encontrada.' });

  const products = db.products.filter(p => p.storeId === store.id && p.active);
  res.json(products);
});

export default router;
