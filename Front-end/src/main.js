import { createApp } from 'vue';
import App from './App.vue';
// Antes era: import router from './router'
// Agora você especifica o arquivo:
import router from './router/routes'; 

const app = createApp(App);
app.use(router);
app.mount('#app');