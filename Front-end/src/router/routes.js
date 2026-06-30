import { createRouter, createWebHistory } from 'vue-router';

// 1. IMPORTAÇÕES (Verifique se os nomes dos arquivos na pasta 'views' estão corretos)
import LoginView from '../views/Login.vue';
import Cadastro from '../views/Cadastro.vue'; 
import DashboardComprador from '../views/DashboardComprador.vue'; 

// 2. IMPORTAÇÃO DO ADMIN (Caminho que descobrimos pela sua imagem)
import LoginArea from '../components/adminarea/LoginArea.vue';

import DashboardAdmin from '../components/adminarea/DashboardAdm.vue';
const routes = [
  {
    path: '/',
    name: 'login',
    component: LoginView
  },
  {
    path: '/cadastro',
    name: 'cadastro',
    component: Cadastro
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: DashboardComprador,
    meta: { requiresAuth: true }
  },
  {
    path: '/login-admin', 
    name: 'LoginAdmin',
    component: LoginArea 
  },

  // 5. NOVA ROTA DO DASHBOARD ADMIN
  {
    path: '/admin/dashboard',
    name: 'AdminDashboard',
    component: DashboardAdmin,
    meta: { requiresAuth: true, isAdmin: true } // Meta tags para segurança futura
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;