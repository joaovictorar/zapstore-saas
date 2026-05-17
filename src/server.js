import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes.js';
import publicRoutes from './routes/public.routes.js';
import adminRoutes from './routes/admin.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    name: 'ZapStore Backend',
    status: 'online',
    routes: {
      setup: 'POST /api/auth/setup',
      login: 'POST /api/auth/login',
      publicStore: 'GET /api/stores/dentalslim',
      publicProducts: 'GET /api/stores/dentalslim/products',
      adminProducts: 'GET /api/admin/products'
    }
  });
});

app.use('/api/auth', authRoutes);
app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

app.listen(PORT, () => {
  console.log(`Backend rodando em http://localhost:${PORT}`);
});
