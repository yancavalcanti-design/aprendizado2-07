// middleware/auth.js
const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'dev-secret-troque-isso';
 
function requireAdmin(req, res, next) {
  const bearer = (req.headers.authorization || '').replace('Bearer ', '');
  const token = req.cookies?.admin_token || bearer;

  if (!token) {
    return res.status(401).json({ error: 'Não autenticado.' });
  }

  try {
    req.admin = jwt.verify(token, SECRET);
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Sessão inválida ou expirada.' });
  }
}

function signAdminToken(admin) {
  return jwt.sign({ id: admin.id, email: admin.email }, SECRET, { expiresIn: '12h' });
}

module.exports = { requireAdmin, signAdminToken, SECRET };
