// app.js — liga o site (index.html) à API do backend.
// Todas as chamadas usam credentials: 'include' pra mandar/receber o
// cookie "cart_id" que identifica a sacola do visitante.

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

// ---------- Elementos ----------
const cartBtn = document.getElementById('cartBtn');
const cartCount = document.getElementById('cartCount');
const overlay = document.getElementById('overlay');
const drawer = document.getElementById('cartDrawer');
const cartBody = document.getElementById('cartBody');
const cartFoot = document.getElementById('cartFoot');
const cartSubtotal = document.getElementById('cartSubtotal');
const closeDrawer = document.getElementById('closeDrawer');
const goCheckout = document.getElementById('goCheckout');
const checkoutModal = document.getElementById('checkoutModal');
const closeCheckout = document.getElementById('closeCheckout');
const checkoutForm = document.getElementById('checkoutForm');
const checkoutMsg = document.getElementById('checkoutMsg');
const pixResult = document.getElementById('pixResult');

// ---------- Sacola: abrir/fechar ----------
function openDrawer() {
  drawer.classList.add('open');
  overlay.classList.add('open');
}
function closeDrawerFn() {
  drawer.classList.remove('open');
  overlay.classList.remove('open');
}
cartBtn.addEventListener('click', () => { openDrawer(); refreshCart(); });
closeDrawer.addEventListener('click', closeDrawerFn);
overlay.addEventListener('click', () => { closeDrawerFn(); closeCheckoutModal(); });

// ---------- Adicionar ao carrinho ----------
document.querySelectorAll('[data-add]').forEach(btn => {
  btn.addEventListener('click', async () => {
    const productId = Number(btn.dataset.add);
    btn.disabled = true;
    const originalText = btn.textContent;
    try {
      await api('/cart/items', { method: 'POST', body: JSON.stringify({ productId, qty: 1 }) });
      btn.textContent = 'Adicionado ✓';
      await refreshCart();
      openDrawer();
    } catch (e) {
      alert(e.message);
    } finally {
      setTimeout(() => { btn.textContent = originalText; btn.disabled = false; }, 1200);
    }
  });
});

// ---------- Renderiza carrinho ----------
async function refreshCart() {
  const cart = await api('/cart');
  cartCount.textContent = cart.count;
  cartCount.style.display = cart.count > 0 ? 'inline-flex' : 'none';

  if (cart.items.length === 0) {
    cartBody.innerHTML = '<p class="empty-cart">Sua sacola está vazia.</p>';
    cartFoot.style.display = 'none';
    return;
  }

  cartBody.innerHTML = cart.items.map(item => `
    <div class="cart-line" data-item="${item.id}">
      <div class="swatch-block" style="background:${item.color || '#E8DCC8'}"></div>
      <div class="cart-line-info">
        <h4>${item.name}</h4>
        <span>${fmt(item.price)} cada</span>
        <div class="cart-line-qty">
          <button data-dec>−</button>
          <span>${item.qty}</span>
          <button data-inc>+</button>
        </div>
        <div class="cart-line-remove" data-remove>Remover</div>
      </div>
    </div>
  `).join('');

  cartFoot.style.display = 'block';
  cartSubtotal.textContent = fmt(cart.subtotal);

  cartBody.querySelectorAll('[data-item]').forEach(line => {
    const itemId = line.dataset.item;
    const item = cart.items.find(i => i.id === itemId);

    line.querySelector('[data-inc]').addEventListener('click', () => updateQty(itemId, item.qty + 1));
    line.querySelector('[data-dec]').addEventListener('click', () => {
      if (item.qty <= 1) removeItem(itemId);
      else updateQty(itemId, item.qty - 1);
    });
    line.querySelector('[data-remove]').addEventListener('click', () => removeItem(itemId));
  });
}

async function updateQty(itemId, qty) {
  try {
    await api(`/cart/items/${itemId}`, { method: 'PUT', body: JSON.stringify({ qty }) });
    refreshCart();
  } catch (e) { alert(e.message); }
}
async function removeItem(itemId) {
  await api(`/cart/items/${itemId}`, { method: 'DELETE' });
  refreshCart();
}

// ---------- Checkout ----------
goCheckout.addEventListener('click', () => {
  closeDrawerFn();
  checkoutMsg.textContent = '';
  pixResult.innerHTML = '';
  checkoutModal.classList.add('open');
  overlay.classList.add('open');
});
function closeCheckoutModal() { checkoutModal.classList.remove('open'); overlay.classList.remove('open'); }
closeCheckout.addEventListener('click', closeCheckoutModal);

checkoutForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  checkoutMsg.textContent = '';
  pixResult.innerHTML = '';

  const payload = {
    customer: {
      name: document.getElementById('ckName').value,
      email: document.getElementById('ckEmail').value,
      phone: document.getElementById('ckPhone').value,
      address: document.getElementById('ckAddress').value
    },
    paymentMethod: checkoutForm.payMethod.value
  };

  try {
    const order = await api('/orders/checkout', { method: 'POST', body: JSON.stringify(payload) });

    if (order.payment?.method === 'pix' && order.status !== 'pago') {
      pixResult.innerHTML = `
        <div class="pix-box">
          <strong>Pedido #${order.id} criado!</strong><br><br>
          Pix "copia e cola" (simulado):<br>${order.payment.pixCode}
          <br><br>
          <button type="button" id="simPay" class="add-btn" style="margin-top:6px;">Simular pagamento confirmado</button>
        </div>`;
      document.getElementById('simPay').addEventListener('click', async () => {
        await api(`/orders/${order.id}/simular-pagamento`, { method: 'POST' });
        pixResult.innerHTML += '<p class="form-msg success">Pagamento confirmado! Pedido pago ✓</p>';
      });
    } else {
      checkoutMsg.className = 'form-msg success';
      checkoutMsg.textContent = `Pedido #${order.id} confirmado e pago! Obrigado pela compra.`;
      checkoutForm.reset();
    }
    refreshCart();
  } catch (err) {
    checkoutMsg.className = 'form-msg error';
    checkoutMsg.textContent = err.message;
  }
});

// ---------- Estado inicial ----------
refreshCart();
