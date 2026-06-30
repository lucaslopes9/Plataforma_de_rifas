<template>
  <div class="dashboard-container">
    <header class="admin-header">
      <div class="header-left">
        <div class="profile-card">
          <div class="avatar">HM</div>
          <div class="profile-info">
            <span class="welcome-text">Painel Administrativo</span>
            <h2 class="user-name">Helio Marques</h2>
          </div>
        </div>
      </div>

      <div class="header-right">
        <div class="stats-trigger" @click="scrollToLista" title="Ver Rifas Criadas">
          <div class="icon-wrapper">
            <span class="icon">📊</span>
            <span class="badge-count" v-if="rifasCriadas.length > 0">{{ rifasCriadas.length }}</span>
          </div>
        </div>

        <div class="status-indicator">
          <span class="pulse-dot"></span>
          Sistema Ativo
        </div>
        
        <button @click="handleLogout" class="btn-logout">Sair</button>
      </div>
    </header>

    <main class="dashboard-content">
      <button class="fab-button" @click="isModalOpen = true" title="Cadastrar Nova Rifa">
        <span class="plus-icon">+</span>
      </button>

      <div v-if="isModalOpen" class="modal-overlay" @click.self="isModalOpen = false">
        <div class="modal-card">
          <div class="modal-header">
            <div class="header-title-group">
              <span class="header-emoji">🎁</span>
              <div>
                <h3>Nova Rifa</h3>
                <p>Preencha os dados para a nova campanha</p>
              </div>
            </div>
            <button @click="isModalOpen = false" class="close-btn">&times;</button>
          </div>

          <form @submit.prevent="handleSaveProduct" class="modal-form">
            <div class="form-section">
              <div class="form-group">
                <label>Nome do Produto</label>
                <input v-model="newProduct.nome" type="text" placeholder="Ex: iPhone 15 Pro Max" required />
              </div>

              <div class="form-grid">
                <div class="form-group">
                  <label>Preço da Cota</label>
                  <div class="input-with-prefix">
                    <span class="prefix">R$</span>
                    <input v-model="newProduct.preco" type="number" step="0.01" placeholder="0,00" required />
                  </div>
                </div>
                <div class="form-group">
                  <label>Total de Números</label>
                  <input v-model="newProduct.total_numeros" type="number" placeholder="Ex: 1000" required />
                </div>
              </div>

              <div class="form-group">
                <label>Data e Hora do Sorteio</label>
                <input v-model="newProduct.data_sorteio" type="datetime-local" required />
              </div>

              <div class="form-group">
                <label>Imagem de Capa</label>
                <div class="custom-file-upload" :class="{ 'file-selected': newProduct.foto }">
                  <input type="file" @change="handleFileUpload" accept="image/*" id="file-input" />
                  <label for="file-input" class="file-dropzone">
                    <span class="upload-icon">{{ newProduct.foto ? '✅' : '📸' }}</span>
                    <span class="upload-text">
                      {{ newProduct.foto ? newProduct.foto.name : 'Clique para selecionar a imagem' }}
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div class="modal-actions">
              <button type="button" @click="isModalOpen = false" class="btn-secondary">Cancelar</button>
              <button type="submit" class="btn-primary" :disabled="isSaving">
                <span v-if="!isSaving">Publicar Rifa</span>
                <span v-else class="spinner"></span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

// --- ESTADOS REATIVOS ---
const isModalOpen = ref(false);
const isSaving = ref(false);
const rifasCriadas = ref([]);

const newProduct = reactive({
  nome: '',
  preco: '',
  total_numeros: '',
  data_sorteio: '',
  foto: null
});

// --- FUNÇÕES ---
const scrollToLista = () => {
  const elemento = document.querySelector('.rifas-grid');
  if (elemento) elemento.scrollIntoView({ behavior: 'smooth' });
};

const carregarRifas = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/rifas'); 
    const data = await response.json();
    rifasCriadas.value = data;
  } catch (error) {
    console.error("Erro ao carregar rifas:", error);
  }
};

onMounted(carregarRifas);

const handleFileUpload = (event) => {
  newProduct.foto = event.target.files[0];
};

const handleLogout = () => {
  localStorage.clear();
  router.push('/login-admin'); 
};

const handleSaveProduct = async () => {
  if (!newProduct.foto) {
    alert("Por favor, selecione uma foto!");
    return;
  }

  isSaving.value = true;
  const formData = new FormData();
  formData.append('nome', newProduct.nome);
  formData.append('preco', newProduct.preco);
  formData.append('total_numbers', newProduct.total_numeros);
  formData.append('data_sorteio', newProduct.data_sorteio);
  formData.append('image', newProduct.foto);

  try {
    const response = await fetch('http://localhost:3000/api/rifas', {
      method: 'POST',
      body: formData,
    });

    if (response.ok) {
      alert("Rifa publicada com sucesso!");
      await carregarRifas(); 
      isModalOpen.value = false;
      Object.assign(newProduct, { nome: '', preco: '', total_numeros: '', data_sorteio: '', foto: null });
    } else {
      throw new Error('Falha ao salvar');
    }
  } catch (error) {
    console.error("Erro:", error);
    alert("Erro ao conectar com o servidor.");
  } finally {
    isSaving.value = false;
  }
};
</script>

<style scoped>
/* Importação da Google Fonts */
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&display=swap');

/* Reset para garantir que a fonte seja aplicada em botões, inputs e textos */
* {
  font-family: 'Plus Jakarta Sans', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Variáveis de Design */
:root {
  --primary: #4f46e5;
  --primary-dark: #4338ca;
  --accent: #22c55e;
  --bg-main: #f8fafc;
  --text-dark: #0f172a;
  --text-light: #64748b;
  --radius-lg: 16px;
  --radius-md: 12px;
  --shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}

.dashboard-container {
  min-height: 100vh;
  background-color: #f8fafc;
}

/* Header */
.admin-header {
  display: flex;
  height: 80px;
  background-color: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #e2e8f0;
  padding: 0 2rem;
  position: sticky;
  top: 0;
  z-index: 100;
  justify-content: space-between;
}

.header-left, .header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.profile-card {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar {
  width: 42px;
  height: 42px;
  background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
  color: white;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
}

.welcome-text {
  font-size: 0.7rem;
  color: #64748b;
  text-transform: uppercase;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.user-name {
  font-size: 1rem;
  color: #0f172a;
  margin: 0;
  line-height: 1.2;
  font-weight: 700;
}

/* Status e Badges */
.status-indicator {
  background: #f1f5f9;
  padding: 6px 14px;
  border-radius: 100px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #475569;
  display: flex;
  align-items: center;
  gap: 8px;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  background-color: #22c55e;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7); }
  70% { box-shadow: 0 0 0 10px rgba(34, 197, 94, 0); }
  100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
}

/* Modal UI */
.modal-overlay {
  background: rgba(15, 23, 42, 0.4);
  backdrop-filter: blur(6px);
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-card {
  background: white;
  width: 100%;
  max-width: 520px;
  border-radius: 20px;
  box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.modal-header {
  padding: 1.5rem;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  justify-content: space-between;
}

.header-title-group h3 { 
  margin: 0; 
  font-size: 1.25rem; 
  font-weight: 700;
}

.header-title-group p { 
  margin: 4px 0 0; 
  color: #64748b; 
  font-size: 0.85rem; 
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group {
  margin-bottom: 1.25rem;
}

label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 6px;
  color: #334155;
}

input {
  width: 100%;
  padding: 12px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.95rem;
  transition: all 0.2s;
  /* Garante que o input herde a Plus Jakarta Sans */
  font-family: inherit; 
}

input:focus {
  outline: none;
  border-color: #4f46e5;
  box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1);
}

/* Upload Estilizado */
.custom-file-upload {
  border: 2px dashed #cbd5e1;
  border-radius: 12px;
  transition: all 0.2s;
  background: #f8fafc;
}

.custom-file-upload.file-selected {
  border-color: #22c55e;
  background: #f0fdf4;
}

.file-dropzone {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  cursor: pointer;
}

#file-input { display: none; }

/* Botões */
.btn-primary {
  background: #4f46e5;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}

.btn-primary:hover { 
  background: #4338ca; 
  transform: translateY(-1px); 
}

.fab-button {
  position: fixed;
  bottom: 30px;
  right: 30px;
  width: 64px;
  height: 64px;
  border-radius: 20px;
  background: #4f46e5;
  color: white;
  border: none;
  font-size: 28px;
  box-shadow: 0 10px 25px rgba(79, 70, 229, 0.4);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.fab-button:hover {
  transform: scale(1.1) rotate(90deg);
}

.btn-logout {
  background: #fff;
  border: 1.5px solid #fee2e2;
  color: #ef4444;
  padding: 8px 18px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
}

.btn-logout:hover { background: #fef2f2; }

.btn-secondary {
  background: transparent;
  border: 1px solid #e2e8f0;
  padding: 12px 24px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  color: #64748b;
  font-family: inherit;
}
</style>