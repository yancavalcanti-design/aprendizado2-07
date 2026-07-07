// seed.js
// Popula o banco com os produtos que já existiam no site estático
// e cria o usuário admin. Rode com: npm run seed

require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');

const products = [
  {
    name: 'Vestido Aurora',
    description: 'Corte viés, estampa floral exclusiva',
    price: 389,
    category: 'Vestidos',
    colors: ['#A08060', '#D4B896'],
    color: '#E8D4CC',
    stock: 12,
    active: true
  },
  {
    name: 'Conjunto Cítrico',
    description: 'Blazer + shorts em linho leve',
    price: 459,
    category: 'Conjuntos',
    colors: ['#D4B896', '#8B7355'],
    color: '#E8DCC8',
    stock: 8,
    active: true
  },
  {
    name: 'Blazer Violeta',
    description: 'Alfaiataria estruturada, forro em cetim',
    price: 329,
    category: 'Blazers',
    colors: ['#8B7355', '#5D4E37'],
    color: '#DCD4C8',
    stock: 15,
    active: true
  },
  {
    name: 'Vestido Trópico',
    description: 'Amarração frontal, tecido fluido',
    price: 419,
    category: 'Vestidos',
    colors: ['#5D4E37', '#A08060'],
    color: '#E0DCD4',
    stock: 10,
    active: true
  },
  {
    name: 'Saia Girassol',
    description: 'Plissada, cintura alta',
    price: 259,
    category: 'Saias',
    colors: ['#D4B896', '#C4A98B'],
    color: '#E8DCC8',
    stock: 20,
    active: true
  },
  {
    name: 'Body Segunda Pele',
    description: 'Modelagem justa, tecido com elastano',
    price: 179,
    category: 'Acessórios',
    colors: ['#5D4E37', '#8B7355'],
    color: '#DCD4C8',
    stock: 0,
    active: true
  }
];

const data = db.read();

if (data.products.length === 0) {
  data.products = products.map((p, i) => ({ id: i + 1, ...p }));
  console.log(`✔ ${data.products.length} produtos inseridos.`);
} else {
  console.log('… produtos já existem, pulando.');
}

const adminEmail = process.env.ADMIN_EMAIL || 'admin@dlstil.com';
const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

if (!data.admins.find(a => a.email === adminEmail)) {
  data.admins.push({
    id: db.nextId(data.admins),
    email: adminEmail,
    passwordHash: bcrypt.hashSync(adminPassword, 10)
  });
  console.log(`✔ Admin criado: ${adminEmail} / senha: ${adminPassword}`);
} else {
  console.log('… admin já existe, pulando.');
}

db.write(data);
console.log('Seed concluído.');
