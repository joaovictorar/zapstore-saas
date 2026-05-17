import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { readDB, writeDB, createId } from '../utils/db.js';

const router = express.Router();

router.post('/setup', async (req, res) => {
  const db = await readDB();

  if (db.users.length > 0) {
    return res.status(400).json({ error: 'Admin já foi criado.' });
  }

  const email = process.env.ADMIN_EMAIL || req.body.email;
  const password = process.env.ADMIN_PASSWORD || req.body.password;

  if (!email || !password) {
    return res.status(400).json({ error: 'Informe email e senha.' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: createId('user'),
    name: 'Administrador',
    email,
    passwordHash,
    role: 'admin',
    createdAt: new Date().toISOString()
  };

  db.users.push(user);
  await writeDB(db);

  return res.json({ message: 'Admin criado com sucesso.', email });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const db = await readDB();
  const user = db.users.find(u => u.email === email);

  if (!user) return res.status(401).json({ error: 'E-mail ou senha inválidos.' });

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(401).json({ error: 'E-mail ou senha inválidos.' });

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

export default router;
