// admin.js — lógica do painel admin (login, CRUD de produtos/estoque, pedidos)

const api = (path, options = {}) =>
  fetch('/api' + path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options
  }).then(async r => {
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(body.error || 'Erro na requisição.');
    return body;
  });

const fmt = n => 'R$ ' + Number(n).toFixed(2).replace('.', ',');

const loginBox = document.getElementById('loginBox');
const panel = document.getElementById('panel');
const logoutBtn = document.getElementById('logoutBtn');

// ---------- Login ----------
async function checkSession() {
  try {
    await api('/admin/me');
    showPanel();
  } catch {
    showLogin();
  }
}

function showLogin() {
  loginBox.classList.remove('hidden');
  panel.classList.add('hidden');
  logoutBtn.classList.add('hidden');
}
function showPanel() {
  loginBox.classList.add('hidden');
  panel.classList.remove('hidden');
  logoutBtn.classList.remove('hidden');
  loadProducts();
  loadOrders();
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginErr');
  errEl.textContent = '';
  try {
    await api('/admin/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    showPanel();
  } catch (e) {
    errEl.textContent = e.message;
  }
});

logoutBtn.addEventListener('click', async () => {
  await api('/admin/logout', { method: 'POST' });
  showLogin();
});

// ---------- Tabs ----------
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-products').classList.toggle('hidden', btn.dataset.tab !== 'products');
    document.getElementById('tab-orders').classList.toggle('hidden', btn.dataset.tab !== 'orders');
  });
});

// ---------- Produtos ----------
async function loadProducts() {
  // Endpoint de admin: traz também produtos inativos/sem estoque
  const products = await api('/products/admin/all');

  const tbody = document.getElementById('productsTable');
  tbody.innerHTML = products.map(p => `
    <tr data-id="${p.id}">
      <td><input value="${p.name}" data-field="name" style="width:140px"></td>
      <td><input value="${p.category}" data-field="category" style="width:100px"></td>
      <td><input type="number" step="0.01" value="${p.price}" data-field="price" style="width:80px"></td>
      <td><input type="number" value="${p.stock}" data-field="stock" style="width:70px" class="${p.stock <= 3 ? 'stock-low' : ''}"></td>
      <td><input type="checkbox" data-field="active" ${p.active !== false ? 'checked' : ''}></td>
      <td>
        <button class="btn" data-save>Salvar</button>
        <button class="btn danger" data-del>Excluir</button>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('tr').forEach(row => {
    const id = row.dataset.id;
    row.querySelector('[data-save]').addEventListener('click', async () => {
      const body = {
        name: row.querySelector('[data-field="name"]').value,
        category: row.querySelector('[data-field="category"]').value,
        price: Number(row.querySelector('[data-field="price"]').value),
        stock: Number(row.querySelector('[data-field="stock"]').value),
        active: row.querySelector('[data-field="active"]').checked
      };
      await api(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) });
      loadProducts();
    });
    row.querySelector('[data-del]').addEventListener('click', async () => {
      if (!confirm('Excluir este produto?')) return;
      await api(`/products/${id}`, { method: 'DELETE' });
      loadProducts();
    });
  });
}

document.getElementById('newProductForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  await api('/products', {
    method: 'POST',
    body: JSON.stringify({
      name: f.name.value,
      category: f.category.value,
      price: Number(f.price.value),
      stock: Number(f.stock.value),
      color: f.color.value
    })
  });
  f.reset();
  loadProducts();
});

// ---------- Pedidos ----------
async function loadOrders() {
  const orders = await api('/orders');
  const tbody = document.getElementById('ordersTable');

  if (orders.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6">Nenhum pedido ainda.</td></tr>';
    return;
  }

  tbody.innerHTML = orders.map(o => `
    <tr data-id="${o.id}">
      <td>#${o.id}</td>
      <td>${o.customer.name}<br><small>${o.customer.email}</small></td>
      <td>${fmt(o.total)}</td>
      <td><span class="badge">${o.paymentMethod === 'pix' ? 'Pix' : 'Cartão'}</span></td>
      <td>
        <select data-status>
          ${['aguardando_pagamento', 'pago', 'enviado', 'entregue', 'cancelado']
            .map(s => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </td>
      <td><button class="btn" data-save-status>Atualizar</button></td>
    </tr>
  `).join('');

  tbody.querySelectorAll('tr[data-id]').forEach(row => {
    const id = row.dataset.id;
    row.querySelector('[data-save-status]').addEventListener('click', async () => {
      const status = row.querySelector('[data-status]').value;
      await api(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) });
      loadOrders();
    });
  });
}

checkSession();
