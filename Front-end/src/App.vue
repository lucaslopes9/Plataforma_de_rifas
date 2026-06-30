<template>
  <router-view />
</template>

<script setup>
// No App.vue moderno com Router, não precisamos importar as telas aqui.
// O arquivo src/router/routes.js já faz esse trabalho por nós!
</script>

<style>
/* Reset básico para o seu Samsung RV411 exibir tudo certinho */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background-color: #f4f7f6;
  color: #333;
}
</style>