<template>
  <section class="sorteios-container">
    <header class="main-header">
      <div class="header-container">
        <div class="header-left">
          <h1 class="logo-title">HelioSorteios</h1>
        </div>

        <div class="header-right">
          <div class="profile-area" v-if="usuario">
            <div class="profile-wrapper">
              <div class="history-icon" @click="abrirHistorico" title="Minhas Rifas">
                <span class="icon">🎟️</span>
                <span v-if="comprasRealizadas.length > 0" class="badge-count">
                  {{ comprasRealizadas.length }}
                </span>
              </div>

              <div class="profile-info" @click.stop="toggleMenu">
                <span class="user-name">{{ usuario.nome }}</span>
                <div class="photo-circle-mockup">
                  <span>{{ iniciais }}</span>
                </div>
              </div>
            </div>

            <transition name="fade">
              <div v-if="menuAberto" class="profile-dropdown">
                <div class="dropdown-item user-details">
                  <small>Logado como:</small>
                  <strong>{{ usuario.email }}</strong>
                </div>
                <hr />
                <button class="dropdown-item logout-btn" @click="fazerLogout">
                  <span class="icon">🚪</span> Sair do Portal
                </button>
              </div>
            </transition>
          </div>
        </div>
      </div>
    </header>

    <div class="content-header" style="margin-top: 20px;">
      <h1>Sorteios Disponíveis</h1>
      <p class="subtitle">Escolha um prêmio e tente a sua sorte!</p>
    </div>

    <div class="sorteios-grid">
      <div v-for="rifa in rifas" :key="rifa.id" class="card-sorteio">
        <div class="card-image">
          <div class="image-overlay">
            <span class="badge-price">Kz {{ rifa.preco_rifa }}</span>
          </div>
          <img v-if="rifa.foto_produto" :src="`http://localhost:3000/uploads/${rifa.foto_produto}`" class="rifa-img" />
          <div v-else class="placeholder-img"><span class="icon">🎁</span></div>
        </div>
        <div class="card-body">
          <h3 class="prize-title">{{ rifa.nome }}</h3>
          <div class="progress-container">
            <div class="progress-bar">
              <div class="progress-fill" :style="{ width: ((rifa.total_numeros - rifa.numeros_disponiveis) / rifa.total_numeros * 100) + '%' }"></div>
            </div>
            <span class="progress-text">{{ Math.round(((rifa.total_numeros - rifa.numeros_disponiveis) / rifa.total_numeros) * 100) }}% vendido</span>
          </div>
          <button @click="abrirModalSorteio(rifa)" class="btn-escolher">Escolher Números</button>
        </div> 
      </div>
    </div>

    <transition name="fade">
      <div v-if="modalAberto" class="modal-overlay" @click.self="fecharModal">
        <div class="modal-content">
          <button class="close-btn" @click="fecharModal">&times;</button>
          <h3>Boa sorte! 🍀</h3>
          <input type="number" v-model="numeroSorte" placeholder="Digite seu número" class="input-sorte" />
          <button @click="enviarReserva" class="btn-confirmar">Confirmar Reserva</button>
        </div>
      </div>
    </transition>

    <transition name="fade">
      <div v-if="modalCompraAberto" class="modal-overlay" @click.self="fecharModalCompra">
        <div class="modal-content checkout-modal">
          <button class="close-btn" @click="fecharModalCompra">&times;</button>
          <h3>Finalizar Pagamento 📱</h3>
          
          <div class="resumo-compra">
            <strong>{{ sorteioSelecionado?.nome }}</strong>
            <p>Número: <span class="highlight">{{ numeroSorte }}</span></p>
            <div class="total-valor">Total: Kz {{ sorteioSelecionado?.preco_rifa }}</div>
          </div>

          <div class="mcx-input-group">
            <label class="input-label">Telefone Multicaixa Express</label>
            <input 
              type="tel" 
              v-model="telefoneMCX" 
              placeholder="9XXXXXXXX" 
              maxlength="9"
              @input="telefoneMCX = telefoneMCX.replace(/\D/g, '')"
              class="mcx-input"
              required
            />
            <small class="helper-text">Você receberá uma notificação no app MCX para confirmar.</small>
          </div>

          <button 
            @click="finalizarCompra" 
            class="btn-pagar" 
            :disabled="processandoPagamento"
          >
            <span v-if="processandoPagamento">Processando... ⏳</span>
            <span v-else>Pagar com Multicaixa Express 💳</span>
          </button>
        </div>
      </div>
    </transition>

    <transition name="fade">
      <div v-if="modalHistoricoAberto" class="modal-overlay" @click.self="modalHistoricoAberto = false">
        <div class="modal-content history-modal">
          <button class="close-btn" @click="modalHistoricoAberto = false">&times;</button>
          <h3>Meus Bilhetes 🎟️</h3>
          <hr class="modal-divider" />
          
          <div v-if="comprasRealizadas.length === 0" class="empty-history">
            <p>Nenhum bilhete encontrado.</p>
          </div>

          <div v-else class="history-list">
            <div v-for="compra in comprasRealizadas" :key="compra.id" class="ticket-item-style">
              <div>
                <strong class="ticket-name">{{ compra.nome }}</strong><br>
                <small class="ticket-date">{{ compra.data }}</small>
              </div>
              <div class="status-container">
                <span :class="['status-label', compra.status]">{{ compra.status }}</span>
                <div class="ticket-badge">{{ compra.numero }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const telefoneMCX = ref("");

// Dados de usuário e estados (Conexão com Banco preservada)
const usuario = ref({ id: 1, nome: 'João Silva', email: 'joao@email.com' }); 
const menuAberto = ref(false);
const iniciais = computed(() => usuario.value?.nome.charAt(0).toUpperCase() || 'U');

const rifas = ref([]);
const comprasRealizadas = ref([]);
const modalAberto = ref(false);
const modalCompraAberto = ref(false);
const modalHistoricoAberto = ref(false);
const processandoPagamento = ref(false);
const sorteioSelecionado = ref(null);
const numeroSorte = ref("");

const toggleMenu = (event) => {
  event.stopPropagation(); 
  menuAberto.value = !menuAberto.value;
};

const fazerLogout = () => {
  localStorage.removeItem('user_token'); 
  usuario.value = null;
  menuAberto.value = false;
  router.push('/'); 
};

// --- Chamadas de API (Fecth preservado conforme original) ---
const carregarRifas = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/rifas');
    const data = await response.json();
    rifas.value = data;
  } catch (error) { console.error("Erro ao carregar rifas:", error); }
};

const carregarHistoricoDoBanco = async () => {
  if(!usuario.value) return;
  try {
    const response = await fetch(`http://localhost:3000/api/minhas-reservas/${usuario.value.id}`);
    if (!response.ok) throw new Error();
    const data = await response.json();
    
    comprasRealizadas.value = data.map(item => ({
      id: item.id,
      nome: item.nome_sorteio,
      numero: item.numero_escolhido,
      data: new Date(item.data_reserva).toLocaleDateString('pt-AO'),
      status: item.status
    }));
  } catch (error) { console.error("Erro no histórico:", error); }
};

onMounted(() => {
  carregarRifas();
  carregarHistoricoDoBanco();
  window.addEventListener('click', () => { menuAberto.value = false; });
});

const abrirModalSorteio = (rifa) => { sorteioSelecionado.value = rifa; modalAberto.value = true; };
const fecharModal = () => { modalAberto.value = false; numeroSorte.value = ""; };
const enviarReserva = () => { modalAberto.value = false; modalCompraAberto.value = true; };

const finalizarCompra = async () => {
  if (!numeroSorte.value || !sorteioSelecionado.value || !telefoneMCX.value) {
    alert("Preencha todos os campos."); return;
  }
  processandoPagamento.value = true;
  try {
    const dadosParaSalvar = {
      usuario_id: usuario.value.id,
      sorteio_id: sorteioSelecionado.value.id,
      numero_escolhido: numeroSorte.value,
      valor_pago: sorteioSelecionado.value.preco_rifa,
      telefone_mcx: telefoneMCX.value,
      status: 'pendente'
    };
    const response = await fetch('http://localhost:3000/api/reservar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dadosParaSalvar)
    });
    if (!response.ok) throw new Error('Erro no servidor');
    alert("Solicitação enviada! Verifique o app MCX.");
    await carregarHistoricoDoBanco();
    modalCompraAberto.value = false;
    numeroSorte.value = "";
    telefoneMCX.value = "";
  } catch (error) { alert("Erro ao pagar. Tente novamente."); }
  finally { processandoPagamento.value = false; }
};

const abrirHistorico = () => { modalHistoricoAberto.value = true; };
const fecharModalCompra = () => modalCompraAberto.value = false;
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');

* {
  font-family: 'Plus Jakarta Sans', sans-serif;
  -webkit-font-smoothing: antialiased;
}

.sorteios-container { max-width: 1200px; margin: 0 auto; padding: 2rem 1rem; }

/* LOGO E HEADER */
.main-header { border-bottom: 1px solid #f1f5f9; padding-bottom: 1rem; margin-bottom: 2rem; }
.header-container { display: flex; justify-content: space-between; align-items: center; }
.logo-title { 
  font-weight: 800; 
  letter-spacing: -1px;
  background: linear-gradient(135deg, #4f46e5 0%, #00d1ff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* PERFIL */
.photo-circle-mockup { 
  width: 38px; height: 38px; 
  background: #4f46e5; 
  color: white; border-radius: 12px; 
  display: flex; align-items: center; justify-content: center; font-weight: 700; 
}

/* CARDS CONECTADOS AO BANCO */
.sorteios-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 2rem; margin-top: 2rem; }
.card-sorteio { 
  background: white; border-radius: 24px; overflow: hidden; 
  border: 1px solid #f1f5f9; 
  box-shadow: 0 4px 20px rgba(79, 70, 229, 0.05);
  transition: all 0.3s ease;
}
.card-sorteio:hover { transform: translateY(-8px); box-shadow: 0 20px 40px rgba(79, 70, 229, 0.1); }

.rifa-img { width: 100%; height: 200px; object-fit: cover; }

.badge-price { 
  position: absolute; top: 12px; left: 12px; 
  background: #00d1ff; /* Ciano Neon */
  color: #0f172a; 
  padding: 6px 14px; border-radius: 10px; font-weight: 800; font-size: 0.85rem; 
}

/* BARRA DE PROGRESSO INDIGO */
.progress-bar { background: #f1f5f9; height: 10px; border-radius: 10px; overflow: hidden; margin: 10px 0; }
.progress-fill { background: linear-gradient(90deg, #4f46e5, #00d1ff); height: 100%; transition: width 0.5s ease; }

/* BOTÕES */
.btn-escolher { 
  width: 100%; background: #4f46e5; color: white; border: none; 
  padding: 14px; border-radius: 14px; font-weight: 700; cursor: pointer; 
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.2); transition: 0.2s;
}
.btn-escolher:hover { background: #4338ca; transform: scale(1.02); }

/* MODAIS */
.modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; z-index: 2000; }
.modal-content { background: white; padding: 2.5rem; border-radius: 28px; max-width: 420px; width: 90%; position: relative; }

.input-sorte, .mcx-input { 
  width: 100%; padding: 14px; margin: 15px 0; border-radius: 12px; 
  border: 2px solid #e2e8f0; font-size: 1rem; outline: none; box-sizing: border-box;
}
.input-sorte:focus, .mcx-input:focus { border-color: #4f46e5; }

.btn-confirmar, .btn-pagar { 
  width: 100%; background: #4f46e5; color: white; border: none; padding: 16px; 
  border-radius: 12px; font-weight: 700; cursor: pointer; 
}

/* HISTÓRICO */
.ticket-item-style { 
  display: flex; justify-content: space-between; align-items: center; 
  padding: 15px; background: #f8fafc; margin-bottom: 12px; 
  border-radius: 16px; border-left: 6px solid #00d1ff; 
}
.status-label { font-size: 0.7rem; font-weight: 800; padding: 4px 10px; border-radius: 6px; }
.status-label.pago { background: #dcfce7; color: #16a34a; }
.status-label.pendente { background: #fff7ed; color: #ea580c; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>