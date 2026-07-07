// payments.js
//
// Camada de pagamento. Por padrão roda em MODO SIMULADO: gera um "código Pix"
// de mentira e aprova pagamentos de cartão na hora, só pra você conseguir
// testar o fluxo completo da loja sem precisar de conta em gateway nenhum.
//
// Quando quiser ligar pagamento de verdade, o jeito mais simples pro Brasil
// é o Mercado Pago (Pix + cartão com poucas linhas). Bastaria:
//   1. npm install mercadopago
//   2. Preencher MERCADOPAGO_ACCESS_TOKEN no .env
//   3. Trocar o corpo das funções abaixo pelas chamadas reais da SDK
//      (deixamos os pontos marcados com "TODO PRODUÇÃO" abaixo).

const isSimulated = !process.env.MERCADOPAGO_ACCESS_TOKEN;

function fakePixCode(orderId, amount) {
  // Não é um payload Pix EMV válido de verdade — é só uma string de exemplo
  // pra exibir um "copia e cola" na tela durante os testes.
  const random = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `00020126PIXSIMULADO-${orderId}-${amount.toFixed(2)}-${random}5303986540${amount.toFixed(2)}5802BR6009DLSTIL`;
}

async function createPixPayment({ orderId, amount }) {
  if (isSimulated) {
    return {
      status: 'pending',
      method: 'pix',
      pixCode: fakePixCode(orderId, amount),
      // no modo simulado, disponibilizamos uma rota (POST /api/orders/:id/simular-pagamento)
      // pra "confirmar" o Pix manualmente e ver o pedido virar "pago".
      simulated: true
    };
  }

  // TODO PRODUÇÃO: chamar a API do Mercado Pago aqui, algo como:
  // const mp = new MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN });
  // const payment = await new Payment(mp).create({ body: { transaction_amount: amount, payment_method_id: 'pix', ... } });
  // return { status: payment.status, method: 'pix', pixCode: payment.point_of_interaction.transaction_data.qr_code };
  throw new Error('Integração real de pagamento ainda não configurada.');
}

async function createCardPayment({ orderId, amount, card }) {
  if (isSimulated) {
    // Simula aprovação instantânea (qualquer número de cartão "passa").
    return { status: 'approved', method: 'card', simulated: true };
  }

  // TODO PRODUÇÃO: usar o token de cartão gerado no front (Mercado Pago Bricks/Checkout)
  // e criar o pagamento via SDK, nunca trafegando o número do cartão pelo seu próprio backend.
  throw new Error('Integração real de pagamento ainda não configurada.');
}

module.exports = { isSimulated, createPixPayment, createCardPayment };
