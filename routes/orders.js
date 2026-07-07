// routes/orders.js
const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireAdmin } = require('../middleware/auth');
const payments = require('../payments');

// POST /api/checkout — fecha o pedido a partir do carrinho atual
// body: { customer: { name, email, phone, address }, paymentMethod: 'pix' | 'card' }
router.post('/checkout', async (req, res) => {
  const { customer, paymentMethod } = req.body;

  if (!customer?.name || !customer?.email || !customer?.address) {
    return res.status(400).json({ error: 'Preencha nome, e-mail e endereço.' });
  }
  if (!['pix', 'card'].includes(paymentMethod)) {
    return res.status(400).json({ error: 'paymentMethod deve ser "pix" ou "card".' });
  }

  const data = db.read();
  const items = data.carts[req.cartId] || [];
  if (items.length === 0) {
    return res.status(400).json({ error: 'Carrinho vazio.' });
  }

  // Confere e reserva estoque
  for (const item of items) {
    const product = data.products.find(p => p.id === item.productId);
    if (!product || product.stock < item.qty) {
      return res.status(409).json({
        error: `Estoque insuficiente para "${item.name}".`,
        available: product ? product.stock : 0
      });
    }
  }

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const order = {
    id: db.nextId(data.orders),
    items,
    total,
    customer,
    paymentMethod,
    status: 'aguardando_pagamento',
    createdAt: new Date().toISOString()
  };

  try {
    const payment = paymentMethod === 'pix'
      ? await payments.createPixPayment({ orderId: order.id, amount: total })
      : await payments.createCardPayment({ orderId: order.id, amount: total, card: req.body.card });

    order.payment = payment;
    order.status = payment.status === 'approved' ? 'pago' : 'aguardando_pagamento';

    // Baixa de estoque só acontece de fato quando o pedido é criado
    // (no simulado de Pix ele fica "reservado" até a confirmação).
    for (const item of items) {
      const product = data.products.find(p => p.id === item.productId);
      product.stock -= item.qty;
    }

    data.orders.push(order);
    data.carts[req.cartId] = []; // esvazia o carrinho
    db.write(data);

    res.status(201).json(order);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/orders/:id/simular-pagamento — só existe em modo simulado,
// pra você conseguir testar o Pix "confirmando" manualmente.
router.post('/:id/simular-pagamento', (req, res) => {
  if (!payments.isSimulated) {
    return res.status(400).json({ error: 'Isso só funciona em modo simulado (sem gateway real configurado).' });
  }
  const data = db.read();
  const order = data.orders.find(o => o.id === Number(req.params.id));
  if (!order) return res.status(404).json({ error: 'Pedido não encontrado.' });

  order.status = 'pago';
  if (order.payment) order.payment.status = 'approved';
  db.write(data);
  res.json(order);
});

// GET /api/orders/:id — cliente consulta o próprio pedido
router.get('/:id', (req, res) => {
  const data = db.read();
  const order = data.orders.find(o => o.id === Number(req.params.id));
  if (!order) return res.status(404).json({ error: 'Pedido não encontrado.' });
  res.json(order);
});

// ---------- Admin ----------

// GET /api/orders — lista todos os pedidos
router.get('/', requireAdmin, (req, res) => {
  const data = db.read();
  res.json([...data.orders].reverse());
});

// PUT /api/orders/:id/status — admin atualiza status (ex: "enviado", "cancelado")
router.put('/:id/status', requireAdmin, (req, res) => {
  const { status } = req.body;
  if (!status) return res.status(400).json({ error: 'status é obrigatório.' });

  const data = db.read();
  const order = data.orders.find(o => o.id === Number(req.params.id));
  if (!order) return res.status(404).json({ error: 'Pedido não encontrado.' });

  order.status = status;
  db.write(data);
  res.json(order);
});

module.exports = router;
