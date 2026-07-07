// routes/products.js
const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireAdmin } = require('../middleware/auth');

// ---------- Rotas públicas ----------

// GET /api/products  — lista o catálogo (com filtros simples)
router.get('/', (req, res) => {
  const { category, search } = req.query;
  const data = db.read();

  let products = data.products.filter(p => p.active !== false);

  if (category) {
    products = products.filter(p => p.category.toLowerCase() === String(category).toLowerCase());
  }
  if (search) {
    const q = String(search).toLowerCase();
    products = products.filter(p =>
      p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
  }

  res.json(products.map(withAvailability));
});

// GET /api/products/:id — detalhe de um produto
router.get('/:id', (req, res) => {
  const data = db.read();
  const product = data.products.find(p => p.id === Number(req.params.id));
  if (!product) return res.status(404).json({ error: 'Produto não encontrado.' });
  res.json(withAvailability(product));
});

function withAvailability(p) {
  return { ...p, inStock: p.stock > 0 };
}

// ---------- Rotas de admin (protegidas) ----------

// GET /api/products/admin/all — lista TODOS os produtos (inclusive inativos/sem estoque)
router.get('/admin/all', requireAdmin, (req, res) => {
  const data = db.read();
  res.json(data.products);
});

// POST /api/products — cria produto
router.post('/', requireAdmin, (req, res) => {
  const { name, description, price, category, color, colors, stock } = req.body;

  if (!name || price == null || stock == null) {
    return res.status(400).json({ error: 'Campos obrigatórios: name, price, stock.' });
  }

  const data = db.read();
  const product = {
    id: db.nextId(data.products),
    name,
    description: description || '',
    price: Number(price),
    category: category || 'Geral',
    color: color || '#E8DCC8',
    colors: Array.isArray(colors) ? colors : [],
    stock: Number(stock),
    active: true
  };

  data.products.push(product);
  db.write(data);
  res.status(201).json(product);
});

// PUT /api/products/:id — edita produto (inclui ajustar estoque, preço, etc.)
router.put('/:id', requireAdmin, (req, res) => {
  const data = db.read();
  const idx = data.products.findIndex(p => p.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Produto não encontrado.' });

  const allowed = ['name', 'description', 'price', 'category', 'color', 'colors', 'stock', 'active'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) data.products[idx][key] = req.body[key];
  }

  db.write(data);
  res.json(data.products[idx]);
});

// DELETE /api/products/:id
router.delete('/:id', requireAdmin, (req, res) => {
  const data = db.read();
  const before = data.products.length;
  data.products = data.products.filter(p => p.id !== Number(req.params.id));
  if (data.products.length === before) {
    return res.status(404).json({ error: 'Produto não encontrado.' });
  }
  db.write(data);
  res.json({ ok: true });
});

module.exports = router;
