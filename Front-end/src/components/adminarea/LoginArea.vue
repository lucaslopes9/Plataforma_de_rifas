<template>
  <div class="admin-login-wrapper">
    <div class="login-card">
      <div class="login-header">
        <div class="admin-icon">🔐</div>
        <h1>Painel Administrativo</h1>
        <p>Entre com suas credenciais para gerenciar as rifas</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="input-group">
          <label for="email">E-mail Profissional</label>
          <input 
            type="email" 
            id="email" 
            v-model="email" 
            placeholder="admin@sistema.com" 
            required
          />
        </div>

        <div class="input-group">
          <label for="password">Senha</label>
          <div class="password-wrapper">
            <input 
              :type="showPassword ? 'text' : 'password'" 
              id="password" 
              v-model="password" 
              placeholder="••••••••" 
              required
            />
            <button type="button" @click="togglePassword" class="toggle-btn">
              {{ showPassword ? '👁️‍🗨️' : '👁️' }}
            </button>
          </div>
        </div>

        <button type="submit" class="btn-login" :disabled="loading">
          {{ loading ? 'Autenticando...' : 'Acessar Painel' }}
        </button>
      </form>

      <div class="login-footer">
        <router-link to="/">Voltar para o site</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const email = ref('');
const password = ref('');
const showPassword = ref(false); // Faltava declarar esta variável!
const loading = ref(false);
const router = useRouter();

const togglePassword = () => {
  showPassword.value = !showPassword.value;
};

const handleLogin = async () => {
  loading.value = true;
  try {
    const response = await axios.post('http://localhost:3000/login', {
      email: email.value,
      senha: password.value 
    });

    if (response.data.success || response.status === 200) {
      const user = response.data.usuario;
      localStorage.setItem('user_token', 'logado');
      localStorage.setItem('user_perfil', user.perfil);

      if (user.perfil === 'administrador') {
        router.push('/admin/dashboard');
      } else {
        router.push('/');
      }
    }
  } catch (error) {
    alert(error.response?.data?.erro || 'Erro ao conectar com o servidor');
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
/* SEUS ESTILOS ANTERIORES MANTIDOS... */

.admin-login-wrapper {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  padding: 20px;
  font-family: 'Inter', sans-serif;
}

.login-card {
  background: #ffffff;
  padding: 2.5rem;
  border-radius: 20px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  width: 100%;
  max-width: 420px;
  text-align: center;
}

.login-header {
  margin-bottom: 2rem;
}

.admin-icon {
  font-size: 3rem;
  margin-bottom: 0.5rem;
}

.login-header h1 {
  font-size: 1.6rem;
  color: #1e293b;
  font-weight: 800;
  margin-bottom: 0.5rem;
}

.login-header p {
  color: #64748b;
  font-size: 0.9rem;
}

.login-form {
  text-align: left;
}

.input-group {
  margin-bottom: 1.5rem;
}

.input-group label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  color: #475569;
  margin-bottom: 0.5rem;
}

/* NOVO: Estilo para alinhar o ícone dentro do input */
.password-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.password-wrapper input {
  width: 100%;
  padding: 0.85rem 1rem;
  padding-right: 45px; /* Espaço para o olho */
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background-color: #f8fafc;
}

.password-wrapper input:focus {
  outline: none;
  border-color: #3b82f6;
  background-color: #fff;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
}

.toggle-btn {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  padding: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-login {
  width: 100%;
  background-color: #1e293b;
  color: white;
  padding: 0.9rem;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 1rem;
}

.btn-login:hover:not(:disabled) {
  background-color: #334155;
  transform: translateY(-2px);
}

.login-footer {
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #f1f5f9;
}

.login-footer a {
  color: #64748b;
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
}
</style>