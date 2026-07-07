# DL-Stil — Backend

Backend completo pra loja DL-Stil: catálogo de produtos, controle de estoque,
carrinho, checkout com Pix/cartão (simulado) e painel administrativo.
Feito em Node.js + Express, banco de dados em arquivo JSON local — **não
precisa instalar Postgres, MySQL nem nada disso**, é só rodar.

## O que tem aqui

- `server.js` — servidor Express, serve o site e a API
- `routes/` — rotas da API (produtos, carrinho, pedidos, login admin)
- `payments.js` — pagamento (Pix/cartão). Roda **simulado** por padrão
- `db.js` / `seed.js` — banco de dados em `data/db.json` + dados iniciais
- `public/index.html` — o site (adaptado do seu HTML original, agora com
  carrinho funcional puxando dados reais da API)
- `public/app.js` — conecta o site com a API (adicionar ao carrinho, checkout)
- `public/admin.html` + `public/admin.js` — painel administrativo

## Como rodar

```bash
cd dlstil-backend
npm install
cp .env.example .env
npm run seed      # cria os produtos iniciais + usuário admin
npm start
```

Depois abra:

- **Site:** http://localhost:3000/
- **Admin:** http://localhost:3000/admin.html

Login do admin (definido no `.env`, valores padrão):
- E-mail: `admin@dlstil.com`
- Senha: `admin123`

> Troque `ADMIN_EMAIL`/`ADMIN_PASSWORD` no `.env` **antes** de rodar `npm run
> seed` se quiser outro login. Se já rodou o seed, edite/apague
> `data/db.json` e rode de novo.

## Como funciona o fluxo da loja

1. Cada visitante ganha um cookie `cart_id` automaticamente (sem precisar
   criar conta) — é assim que o carrinho é identificado.
2. Ao clicar em "Adicionar à sacola", o item vai pro carrinho no backend.
3. No checkout, o pedido é criado, o **estoque é baixado automaticamente**
   e:
   - Se **Pix**: gera um código Pix de exemplo (modo simulado) e mostra um
     botão "Simular pagamento confirmado" pra você testar o fluxo completo.
   - Se **cartão**: aprova automaticamente (modo simulado).

## Sobre o pagamento (Pix/cartão)

Por padrão, **não há gateway real conectado** — o sistema simula os
pagamentos pra você conseguir testar a loja inteira sem precisar de conta em
banco/gateway nenhum. Isso é controlado em `payments.js`.

Quando quiser aceitar pagamento de verdade, a opção mais simples pro Brasil é
o **Mercado Pago** (tem Pix e cartão prontos):

1. Crie uma conta em https://www.mercadopago.com.br/developers
2. `npm install mercadopago`
3. Coloque seu token em `MERCADOPAGO_ACCESS_TOKEN` no `.env`
4. Edite as funções `createPixPayment` e `createCardPayment` em
   `payments.js` (os pontos exatos já estão marcados com `TODO PRODUÇÃO`)

## Painel admin

No painel dá pra:
- Cadastrar, editar e excluir produtos
- Ajustar **estoque** e preço a qualquer momento (linhas de estoque baixo
  ficam destacadas em vermelho)
- Ativar/desativar produtos (desativado some da loja, mas não é excluído)
- Ver todos os pedidos e atualizar o status (aguardando pagamento, pago,
  enviado, entregue, cancelado)

## Principais rotas da API

| Método | Rota                              | Descrição                          |
|--------|------------------------------------|-------------------------------------|
| GET    | `/api/products`                    | Lista produtos ativos               |
| GET    | `/api/products/:id`                | Detalhe de um produto               |
| POST   | `/api/products`                    | Cria produto (admin)                |
| PUT    | `/api/products/:id`                | Edita produto/estoque (admin)       |
| DELETE | `/api/products/:id`                | Remove produto (admin)              |
| GET    | `/api/cart`                        | Vê o carrinho atual                 |
| POST   | `/api/cart/items`                  | Adiciona item ao carrinho           |
| PUT    | `/api/cart/items/:itemId`          | Altera quantidade                   |
| DELETE | `/api/cart/items/:itemId`          | Remove item                         |
| POST   | `/api/orders/checkout`             | Fecha o pedido                      |
| GET    | `/api/orders/:id`                  | Consulta um pedido                  |
| GET    | `/api/orders`                      | Lista pedidos (admin)               |
| PUT    | `/api/orders/:id/status`           | Atualiza status do pedido (admin)   |
| POST   | `/api/admin/login`                 | Login do admin                      |

## Próximos passos sugeridos

- Trocar o banco JSON por um banco de verdade (SQLite/Postgres) se a loja
  crescer e tiver muitos pedidos simultâneos
- Conectar o Mercado Pago de verdade (veja seção acima)
- Adicionar envio de e-mail de confirmação de pedido
- Hospedar em um serviço como Railway ou Render quando for pra produção
