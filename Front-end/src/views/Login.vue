<template>
  <div class="login-page">
    <div class="login-card">
      <h1 class="logo-title">HelioSorteios

      </h1>
      <p class="subtitle">Entre com suas credenciais</p>

      <form @submit.prevent="handleLogin">
        <div class="input-group">
          <label for="email">E-mail</label>
          <input 
            id="email"
            v-model="email" 
            type="email" 
            placeholder="seu@email.com" 
            required 
          />
        </div>

        <div class="input-group">
          <label for="senha">Senha</label>
          <div class="password-wrapper">
            <input 
              id="senha"
              v-model="senha" 
              :type="mostrarSenha ? 'text' : 'password'" 
              placeholder="Sua senha secreta" 
              required 
            />
            <button type="button" class="toggle-password" @click="mostrarSenha = !mostrarSenha">
              {{ mostrarSenha ? '👁️' : '🙈' }}
            </button>
          </div>
        </div>

        <button type="submit" class="btn-submit" :disabled="carregando">
          {{ carregando ? 'Entrando...' : 'Entrar na Conta' }}
        </button>
      </form>

      <div class="footer-links">
        <p class="footer-text">
          Não tem conta? <router-link to="/cadastro" class="link-highlight">Cadastre-se</router-link>
        </p>

        <div class="admin-divider">
          <router-link to="/login-admin" class="admin-link">Acesso Administrador</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

const email = ref('');
const senha = ref('');
const carregando = ref(false);
const mostrarSenha = ref(false);

const handleLogin = async () => {
  carregando.value = true;
  try {
    const response = await axios.post('http://localhost:3000/login', {
      email: email.value,
      senha: senha.value
    });
    alert('Bem-vindo de volta!');
    router.push('/Dashboard');
  } catch (error) {
    const mensagemErro = error.response?.data?.erro || 'Erro ao conectar com o servidor';
    alert(mensagemErro);
  } finally {
    carregando.value = false;
  }
};
</script>

<style scoped>
/* IMPORTAÇÃO DA FONTE PLUS JAKARTA SANS */
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');

/* RESET GLOBAL DO COMPONENTE */
* {
  font-family: 'Plus Jakarta Sans', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.login-page {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  /* NOVO FUNDO CINZA GRADIENTE SUAVE */
  background: radial-gradient(circle at 50% 50%, #e2e8f0 0%, #cbd5e1 100%);
  padding: 20px;
}

.login-card {
  background: white;
  padding: 3rem 2.5rem;
  border-radius: 28px; /* Arredondamento extra para combinar com a geometria da fonte */
  box-shadow: 0 15px 35px rgba(15, 23, 42, 0.08); /* Sombra mais suave para fundo claro */
  width: 100%;
  max-width: 400px;
  text-align: center;
}

.logo-title {
  font-weight: 800;
  letter-spacing: -1.5px;
  color: #1e293b; /* Azul ardósia escuro para títulos */
  margin-bottom: 0.5rem;
  font-size: 1.8rem;
}

.subtitle {
  color: #64748b;
  font-weight: 500;
  margin-bottom: 2rem;
}

.input-group {
  text-align: left;
  margin-bottom: 1.2rem;
}

.input-group label {
  display: block;
  margin-bottom: 0.6rem;
  font-weight: 700;
  font-size: 0.85rem;
  color: #475569;
}

input {
  width: 100%;
  padding: 0.9rem 1.2rem;
  border: 2px solid #f1f5f9;
  border-radius: 14px;
  font-size: 1rem;
  font-weight: 600;
  background: #f8fafc;
  box-sizing: border-box;
  transition: all 0.2s ease;
  color: #1e293b;
}

input::placeholder {
  color: #94a3b8;
  font-weight: 400;
}

input:focus {
  outline: none;
  border-color: #4f46e5; /* Indigo Digital no foco */
  background: white;
  box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1);
}

.password-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.toggle-password {
  position: absolute;
  right: 15px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
}

.toggle-password:hover {
  color: #64748b;
}

/* BOTÃO ESTILO INDIGO DIGITAL */
.btn-submit {
  width: 100%;
  padding: 1rem;
  background: #4f46e5;
  color: white;
  border: none;
  border-radius: 14px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 700;
  margin-top: 1.5rem;
  box-shadow: 0 10px 15px -3px rgba(79, 70, 229, 0.3);
  transition: all 0.2s ease;
  font-family: inherit;
}

.btn-submit:hover {
  background: #4338ca;
  transform: translateY(-2px);
  box-shadow: 0 12px 20px -3px rgba(79, 70, 229, 0.4);
}

.btn-submit:active {
  transform: translateY(0);
}

.btn-submit:disabled {
  background: #cbd5e1;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* LINKS DO RODAPÉ */
.footer-links {
  margin-top: 2rem;
}

.footer-text {
  font-size: 0.9rem;
  color: #64748b;
  font-weight: 500;
}

.link-highlight {
  color: #4f46e5;
  text-decoration: none;
  font-weight: 700;
}

.link-highlight:hover {
  text-decoration: underline;
}

.admin-divider {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #f1f5f9;
}

.admin-link {
  color: #94a3b8;
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
  transition: color 0.2s;
}

.admin-link:hover {
  color: #4f46e5;
}
</style>