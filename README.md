# ZapStore Backend — SaaS para lojas venderem pelo WhatsApp

Backend pronto em Node.js + Express para transformar o site da Dental Slim em um SaaS multi-loja.

## Como rodar

```bash
npm install
cp .env.example .env
npm run dev
```

Depois abra:

```txt
http://localhost:4000
```

## Criar admin inicial

Faça uma requisição POST:

```txt
http://localhost:4000/api/auth/setup
```

Admin padrão no `.env.example`:

```txt
admin@zapstore.com
123456
```

## Login

POST `/api/auth/login`

```json
{
  "email": "admin@zapstore.com",
  "password": "123456"
}
```

Copie o `token` retornado e use no header:

```txt
Authorization: Bearer SEU_TOKEN
```

## Rotas públicas

Buscar dados da loja:

```txt
GET /api/stores/dentalslim
```

Buscar produtos da loja:

```txt
GET /api/stores/dentalslim/products
```

## Rotas admin

Listar lojas:

```txt
GET /api/admin/stores
```

Criar loja:

```txt
POST /api/admin/stores
```

Criar produto:

```txt
POST /api/admin/products
```

Editar produto:

```txt
PATCH /api/admin/products/:id
```

Excluir produto:

```txt
DELETE /api/admin/products/:id
```

## Integração no site

Troque o array fixo de produtos por:

```js
const API = 'http://localhost:4000/api';
const STORE = 'dentalslim';

async function loadProducts() {
  const res = await fetch(`${API}/stores/${STORE}/products`);
  const products = await res.json();
  renderProducts(products);
}

loadProducts();
```

## Próximo passo recomendado

Criar painel admin visual com:
- login
- cadastro de produtos
- edição de preços
- ativar/desativar produtos
