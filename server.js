// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

const { identifyCart } = require('./middleware/cart');
const productsRouter = require('./routes/products');
const cartRouter = require('./routes/cart');
const ordersRouter = require('./routes/orders');
const authRouter = require('./routes/auth');

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// Serve o site (index.html) e o painel admin (admin.html) como arquivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Rotas da API
app.use('/api/products', productsRouter);
app.use('/api/cart', identifyCart, cartRouter);
app.use('/api/orders', identifyCart, ordersRouter);
app.use('/api/admin', authRouter);

app.get('/api/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🛍️  DL-Stil backend rodando em http://localhost:${PORT}`);
  console.log(`   Site:  http://localhost:${PORT}/`);
  console.log(`   Admin: http://localhost:${PORT}/admin.html\n`);
});
