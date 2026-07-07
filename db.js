// db.js
// Banco de dados simples em arquivo JSON. Ideal para rodar local sem
// precisar instalar/configurar Postgres, MySQL etc. Se um dia o projeto
// crescer, dá pra trocar por um banco de verdade mantendo os mesmos
// métodos (get/save/etc).

const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data', 'db.json');

const DEFAULT_DATA = {
  products: [],
  carts: {},   // { cartId: [ { id, productId, name, price, size, color, qty, image } ] }
  orders: [],
  admins: []
};

function ensureFile() {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DATA, null, 2));
  }
}

function read() {
  ensureFile();
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error('Erro lendo o banco de dados, recriando do zero:', e.message);
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DATA, null, 2));
    return { ...DEFAULT_DATA };
  }
}

function write(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// Pequeno helper para IDs simples e legíveis (não precisamos de UUID em tudo)
function nextId(list) {
  return list.length ? Math.max(...list.map(i => i.id)) + 1 : 1;
}

module.exports = { read, write, nextId, DB_PATH };
