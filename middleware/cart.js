// middleware/cart.js
// Identifica o carrinho do visitante por meio de um cookie "cart_id".
// Não exige login: qualquer pessoa navegando já tem um carrinho.

const { v4: uuidv4 } = require('uuid');

function identifyCart(req, res, next) {
  let cartId = req.cookies?.cart_id;

  if (!cartId) {
    cartId = uuidv4();
    res.cookie('cart_id', cartId, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 30 // 30 dias
    });
  }

  req.cartId = cartId;
  next();
}

module.exports = { identifyCart };
