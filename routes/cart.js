// routes/cart.js
const express = require('express');
const router = express.Router();
const db = require('../db');
const { v4: uuidv4 } = require('uuid');

function getCartItems(data, cartId) {
  return data.carts[cartId] || [];
}

function cartSummary(items) {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  return { items, subtotal, count: items.reduce((n, i) => n + i.qty, 0) };
}

// GET /api/cart — retorna o carrinho atual
router.get('/', (req, res) => {
  const data = db.read();
  const items = getCartItems(data, req.cartId);
  res.json(cartSummary(items));
});

// POST /api/cart/items — adiciona um item { productId, qty, size, color }
router.post('/items', (req, res) => {
  const { productId, qty = 1, size = null, color = null } = req.body;
  if (!productId) return res.status(400).json({ error: 'productId é obrigatório.' });

  const data = db.read();
  const product = data.products.find(p => p.id === Number(productId));
  if (!product) return res.status(404).json({ error: 'Produto não encontrado.' });

  if (!data.carts[req.cartId]) data.carts[req.cartId] = [];
  const items = data.carts[req.cartId];

  // se já existe o mesmo produto/tamanho/cor no carrinho, só soma a quantidade
  let line = items.find(i => i.productId === product.id && i.size === size && i.color === color);

  const currentQtyInCart = line ? line.qty : 0;
  if (product.stock < currentQtyInCart + Number(qty)) {
    return res.status(409).json({ error: 'Estoque insuficiente.', available: product.stock });
  }

  if (line) {
    line.qty += Number(qty);
  } else {
    line = {
      id: uuidv4(),
      productId: product.id,
      name: product.name,
      price: product.price,
      color,
      size,
      qty: Number(qty)
    };
    items.push(line);
  }

  db.write(data);
  res.status(201).json(cartSummary(items));
});

// PUT /api/cart/items/:itemId — altera quantidade
router.put('/items/:itemId', (req, res) => {
  const { qty } = req.body;
  if (qty == null || qty < 1) return res.status(400).json({ error: 'qty deve ser >= 1.' });

  const data = db.read();
  const items = getCartItems(data, req.cartId);
  const line = items.find(i => i.id === req.params.itemId);
  if (!line) return res.status(404).json({ error: 'Item não encontrado no carrinho.' });

  const product = data.products.find(p => p.id === line.productId);
  if (product && product.stock < qty) {
    return res.status(409).json({ error: 'Estoque insuficiente.', available: product.stock });
  }

  line.qty = Number(qty);
  db.write(data);
  res.json(cartSummary(items));
});

// DELETE /api/cart/items/:itemId — remove item
router.delete('/items/:itemId', (req, res) => {
  const data = db.read();
  const items = getCartItems(data, req.cartId);
  data.carts[req.cartId] = items.filter(i => i.id !== req.params.itemId);
  db.write(data);
  res.json(cartSummary(data.carts[req.cartId]));
});

module.exports = router;
