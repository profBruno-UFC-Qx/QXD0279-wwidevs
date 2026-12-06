<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()

const showLogoutMessage = ref(false)
</script>

<template>
  <v-app-bar color="#382310" class="app-bar">
    <template #prepend>
      <v-icon icon="mdi-pizza" class="pl-6" color="white" size="large" />
    </template>
    <v-app-bar-title class="font-display">
      <router-link :to="{ name: 'home' }" class="text-decoration-none" style="color: inherit;">
        Oven Flow
      </router-link>
    </v-app-bar-title>

    <div class="d-flex align-center ga-2">
      <span class="username" v-if="authStore.isAuthenticated">{{ authStore.user?.name }}</span>

      <template v-if="!authStore.isAuthenticated">
        <v-btn :to="{ name: 'home' }" class="primary ma-2" variant="text">Cardápio</v-btn>
      </template>

      <template v-if="authStore.role === 'CUSTOMER'">
        <v-btn :to="{ name: 'home' }" class="primary ma-2" variant="text">Cardápio</v-btn>
        <v-btn :to="{ name: 'pedidos' }" class="primary ma-2" variant="text">Pedidos</v-btn>
        <v-btn :to="{ name: 'carrinho' }" icon="mdi-cart-variant" class="primary ma-2" rounded="lg"
          variant="text"></v-btn>

      </template>

      <template v-if="authStore.role === 'EMPLOYEE'">
        <v-btn :to="{ name: 'ordem-pedidos' }" class="primary ma-2" variant="text">Pedidos</v-btn>
      </template>


      <template v-if="authStore.role === 'ADMIN'">
        <v-btn :to="{ name: 'ordem-pedidos' }" class="primary ma-2" variant="text">Pedidos</v-btn>
        <v-btn :to="{ name: 'admin-produtos' }" class="primary ma-2" variant="text">Admin</v-btn>
      </template>


      <v-btn v-if="!authStore.isAuthenticated" :to="{ name: 'login' }" color="primary" class="ma-2" variant="flat">
        Entrar
      </v-btn>

      <v-btn v-else color="primary" class="ma-2" variant="flat" @click="() => {
        authStore.logout()
        showLogoutMessage = true

      }">
        Sair
      </v-btn>
    </div>
  </v-app-bar>

  <v-snackbar v-model="showLogoutMessage" color="success" timeout="3000">
    <div class="text-center w-100">
      Você saiu da sua conta!
    </div>
  </v-snackbar>
</template>

<style>
.app-bar {
  max-width: auto;
}

.username {
  padding: 6px;
}
</style>
