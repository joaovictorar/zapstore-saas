import './style.css'

const API_URL = 'http://localhost:4000'
let TOKEN = localStorage.getItem('token')

function formatMoney(value) {
  return Number(value).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  })
}

function renderLogin() {
  document.querySelector('#app').innerHTML = `
    <div class="login-page">
      <form id="loginForm" class="login-card">
        <h1>ZapStore</h1>
        <p>Acesse o painel administrativo</p>

        <input id="email" type="email" placeholder="E-mail" required>
        <input id="password" type="password" placeholder="Senha" required>

        <button type="submit">Entrar</button>
      </form>
    </div>
  `

  document.querySelector('#loginForm').addEventListener('submit', async (event) => {
    event.preventDefault()

    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: document.querySelector('#email').value,
        password: document.querySelector('#password').value
      })
    })

    const data = await response.json()

    if (!response.ok) {
      alert(data.error || 'Erro ao fazer login')
      return
    }

    localStorage.setItem('token', data.token)
    location.reload()
  })
}

function renderDashboard() {
  document.querySelector('#app').innerHTML = `
    <div class="layout">
      <aside class="sidebar">
        <div class="logo">
          <h2>ZapStore</h2>
          <span>Admin SaaS</span>
        </div>

        <nav>
          <a href="#">Dashboard</a>
          <a href="#">Produtos</a>
          <a href="#">Pedidos</a>
          <a href="#">Clientes</a>
          <a href="#">Configurações</a>
        </nav>
      </aside>

      <main class="content">
        <header class="topbar">
          <div>
            <h1>Painel Administrativo</h1>
            <p>Gerencie os produtos da sua loja online.</p>
          </div>

          <div class="topbar-actions">
            <button class="new-product" id="openModal">+ Novo Produto</button>
            <button class="logout-btn" id="logoutBtn">Sair</button>
          </div>
        </header>

        <section class="cards">
          <div class="card">
            <span>Total Produtos</span>
            <h2 id="totalProducts">0</h2>
          </div>

          <div class="card">
            <span>Pedidos Hoje</span>
            <h2>18</h2>
          </div>

          <div class="card">
            <span>Clientes</span>
            <h2>126</h2>
          </div>

          <div class="card">
            <span>Conversões</span>
            <h2>87%</h2>
          </div>
        </section>

        <section class="products">
          <div class="products-header">
            <div>
              <h2>Produtos</h2>
              <p>Produtos cadastrados na Dental Slim.</p>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Produto</th>
                <th>Categoria</th>
                <th>Preço</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody id="productsTable"></tbody>
          </table>
        </section>
      </main>
    </div>

    <div class="modal-overlay" id="productModal">
      <div class="modal">
        <div class="modal-header">
          <div>
            <h2 id="modalTitle">Novo Produto</h2>
            <p>Cadastre ou edite um item do catálogo.</p>
          </div>

          <button class="close-modal" id="closeModal">×</button>
        </div>

        <form id="productForm" class="product-form">
          <input type="hidden" id="productId">

          <div class="form-group full">
            <label>Nome do produto</label>
            <input id="name" type="text" placeholder="Ex: Luvas Nitrílicas Azul" required>
          </div>

          <div class="form-group">
            <label>Categoria</label>
            <input id="category" type="text" placeholder="Ex: Descartáveis" required>
          </div>

          <div class="form-group">
            <label>Preço</label>
            <input id="price" type="number" step="0.01" placeholder="Ex: 39.90" required>
          </div>

          <div class="form-group full">
            <label>Descrição</label>
            <textarea id="description" placeholder="Descrição curta do produto"></textarea>
          </div>

          <div class="form-group full">
            <label>Imagem</label>
            <input id="image" type="text" placeholder="URL da imagem ou emoji, ex: 🧤">
          </div>

          <div class="modal-actions">
            <button type="button" class="cancel-btn" id="cancelModal">Cancelar</button>
            <button type="submit" class="save-btn">Salvar Produto</button>
          </div>
        </form>
      </div>
    </div>
  `

  document.querySelector('#openModal').addEventListener('click', openCreateModal)
  document.querySelector('#closeModal').addEventListener('click', closeModal)
  document.querySelector('#cancelModal').addEventListener('click', closeModal)
  document.querySelector('#productForm').addEventListener('submit', saveProduct)
  document.querySelector('#logoutBtn').addEventListener('click', logout)

  document.querySelector('#productModal').addEventListener('click', (event) => {
    if (event.target.id === 'productModal') closeModal()
  })

  loadProducts()
}

function logout() {
  localStorage.removeItem('token')
  location.reload()
}

function openCreateModal() {
  document.querySelector('#modalTitle').textContent = 'Novo Produto'
  document.querySelector('#productForm').reset()
  document.querySelector('#productId').value = ''
  document.querySelector('#productModal').classList.add('active')
}

function openEditModal(product) {
  document.querySelector('#modalTitle').textContent = 'Editar Produto'

  document.querySelector('#productId').value = product.id
  document.querySelector('#name').value = product.name
  document.querySelector('#category').value = product.category
  document.querySelector('#price').value = product.price
  document.querySelector('#description').value = product.description || ''
  document.querySelector('#image').value = product.image || ''

  document.querySelector('#productModal').classList.add('active')
}

function closeModal() {
  document.querySelector('#productModal').classList.remove('active')
  document.querySelector('#productForm').reset()
}

async function loadProducts() {
  const response = await fetch(`${API_URL}/api/stores/dentalslim/products`)
  const products = await response.json()

  document.querySelector('#totalProducts').textContent = products.length

  document.querySelector('#productsTable').innerHTML =
    products.map(product => `
      <tr>
        <td>
          <strong>${product.image || '🦷'} ${product.name}</strong>
          <small>${product.description || 'Sem descrição'}</small>
        </td>
        <td>${product.category}</td>
        <td>${formatMoney(product.price)}</td>
        <td>
          <span class="status">${product.active ? 'Ativo' : 'Inativo'}</span>
        </td>
        <td>
          <button class="edit-btn" onclick='editProduct(${JSON.stringify(product)})'>
            Editar
          </button>

          <button class="delete-btn" onclick="deleteProduct('${product.id}')">
            Excluir
          </button>
        </td>
      </tr>
    `).join('')
}

async function saveProduct(event) {
  event.preventDefault()

  const id = document.querySelector('#productId').value

  const product = {
    storeId: 'dentalslim',
    name: document.querySelector('#name').value,
    category: document.querySelector('#category').value,
    price: Number(document.querySelector('#price').value),
    description: document.querySelector('#description').value,
    image: document.querySelector('#image').value || '🦷',
    active: true
  }

  const url = id
    ? `${API_URL}/api/admin/products/${id}`
    : `${API_URL}/api/admin/products`

  const method = id ? 'PUT' : 'POST'

  const response = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${TOKEN}`
    },
    body: JSON.stringify(product)
  })

  if (!response.ok) {
    const error = await response.json()
    alert(error.error || 'Erro ao salvar produto')
    return
  }

  closeModal()
  loadProducts()
}

window.editProduct = function(product) {
  openEditModal(product)
}

window.deleteProduct = async function(id) {
  const confirmDelete = confirm('Tem certeza que deseja excluir este produto?')

  if (!confirmDelete) return

  const response = await fetch(`${API_URL}/api/admin/products/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${TOKEN}`
    }
  })

  if (!response.ok) {
    alert('Erro ao excluir produto')
    return
  }

  loadProducts()
}

if (!TOKEN) {
  renderLogin()
} else {
  renderDashboard()
}