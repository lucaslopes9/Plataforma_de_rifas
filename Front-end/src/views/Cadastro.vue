<template>
  <div class="register-page">
    <div class="register-card">
      <h1>Crie sua conta</h1>
      <p>Preencha os dados para participar das rifas</p>

      <form @submit.prevent="handleRegister">
        <div class="input-group">
          <label>Nome completo</label>
          <input v-model="nome" type="text" placeholder="Seu nome" required />
        </div>

        <div class="input-group">
          <label>E-mail</label>
          <input v-model="email" type="email" placeholder="seu@email.com" required />
        </div>

        <div class="input-group">
          <label>Telefone</label>
          <input v-model="telefone" type="text" placeholder="(00) 00000-0000" required />
        </div>

        <div class="input-group">
          <label>Senha</label>
          <div class="password-wrapper">
            <input 
              v-model="senha" 
              :type="mostrarSenha ? 'text' : 'password'" 
              placeholder="Crie uma senha" 
              required 
            />
            <span class="toggle-icon" @click="mostrarSenha = !mostrarSenha">
              {{ mostrarSenha ? '👁️' : '🙈' }}
            </span>
          </div>
        </div>

        <button type="submit" :disabled="carregando">
          {{ carregando ? 'cadastrando...' : 'Criar conta' }}
        </button>
      </form>

      <p class="footer-text">
        Já tem conta? <router-link to="/">Faça login</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();
const nome = ref('');
const email = ref('');
const telefone = ref('');
const senha = ref('');
const carregando = ref(false);

// Estado para controlar a visibilidade da senha
const mostrarSenha = ref(false);

const handleRegister = async () => {
  carregando.value = true;
  try {
    const response = await axios.post('http://localhost:3000/usuarios', {
      nome: nome.value,
      email: email.value,
      telefone: telefone.value,
      senha: senha.value
    });
    alert(response.data.mensagem);
    router.push('/'); 
  } catch (error) {
    alert(error.response?.data?.erro || 'Erro ao cadastrar');
  } finally {
    carregando.value = false;
  }
};
</script>

<style scoped>
.register-page { 
  display: flex; 
  justify-content: center; 
  align-items: center; 
  height: 100vh; 
  background-color: #f4f7f6; 
}

.register-card { 
  background: white; 
  padding: 2rem; 
  border-radius: 8px; 
  box-shadow: 0 4px 6px rgba(0,0,0,0.1); 
  width: 100%; 
  max-width: 400px; 
  text-align: center; 
}

.input-group { 
  text-align: left; 
  margin-bottom: 1rem; 
}

.input-group label { 
  display: block; 
  margin-bottom: 0.5rem; 
  font-weight: bold; 
}

/* Container relativo para o ícone ficar dentro do input */
.password-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

input { 
  width: 100%; 
  padding: 0.8rem; 
  border: 1px solid #ddd; 
  border-radius: 4px; 
  box-sizing: border-box; 
}

/* Adiciona espaço à direita no input de senha para não sobrepor o texto ao ícone */
.password-wrapper input {
  padding-right: 40px;
}

.toggle-icon {
  position: absolute;
  right: 12px;
  cursor: pointer;
  user-select: none;
  font-size: 1.2rem;
}

button { 
  width: 100%; 
  padding: 1rem; 
  background-color: #42b983; 
  color: white; 
  border: none; 
  border-radius: 4px; 
  cursor: pointer; 
  font-weight: bold; 
}

button:disabled { 
  background-color: #ccc; 
}

.footer-text { 
  margin-top: 1rem; 
  font-size: 0.9rem; 
}
</style>