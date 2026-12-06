<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useCartStore } from '../stores/cart'

const authStore = useAuthStore()
const cartStore = useCartStore()

const showLogoutMessage = ref(false)
const userInitials = computed(() =>
  authStore.user?.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || '?',
)

function logout() {
  authStore.logout()
  showLogoutMessage.value = true
}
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

      <template v-if="!authStore.isAuthenticated">
        <v-btn :to="{ name: 'home' }" class="primary ma-2" variant="text">Cardápio</v-btn>
      </template>

      <template v-if="authStore.role === 'CUSTOMER'">
        <v-btn :to="{ name: 'home' }" class="primary ma-2" variant="text">Cardápio</v-btn>
        <v-btn :to="{ name: 'pedidos' }" class="primary ma-2" variant="text">Pedidos</v-btn>
        <v-btn
          :to="{ name: 'carrinho' }"
          class="primary ma-2"
          rounded="lg"
          variant="text"
          :aria-label="`Carrinho: ${cartStore.totalItems} ${cartStore.totalItems === 1 ? 'item' : 'itens'}`"
        >
          <v-badge
            :content="cartStore.totalItems"
            :model-value="cartStore.totalItems > 0"
            :max="99"
            color="error"
          >
            <v-icon icon="mdi-cart-variant" />
          </v-badge>
        </v-btn>

      </template>

      <template v-if="authStore.role === 'EMPLOYEE'">
        <v-btn :to="{ name: 'ordem-pedidos' }" class="primary ma-2" variant="text">Pedidos</v-btn>
      </template>


      <template v-if="authStore.role === 'ADMIN'">
        <v-btn :to="{ name: 'ordem-pedidos' }" class="primary ma-2" variant="text">Pedidos</v-btn>
        <v-btn :to="{ name: 'admin-produtos' }" class="primary ma-2" variant="text">Admin</v-btn>
      </template>

      <div class="d-flex align-center ga-2">
      <template v-if="authStore.isAuthenticated">
        <span class="username">{{ authStore.user?.name }}</span>
        <v-menu location="bottom end">
          <template #activator="{ props }">
            <v-btn v-bind="props" icon variant="text" aria-label="Abrir menu do usuário" class="user-menu-trigger">
              <v-avatar color="primary" size="36">
                <span class="user-initials">{{ userInitials }}</span>
              </v-avatar>
            </v-btn>
          </template>
          <v-card rounded="0" class="user-menu-card pa-2">
            <v-btn
              block
              variant="text"
              prepend-icon="mdi-account-outline"
              :to="{ name: 'perfil' }"
            >
              Meu perfil
            </v-btn>
            <v-btn block variant="text" color="error" prepend-icon="mdi-logout" @click="logout">
              Sair
            </v-btn>
          </v-card>
        </v-menu>
      </template>

      <v-btn v-if="!authStore.isAuthenticated" :to="{ name: 'login' }" color="primary" class="ma-2" variant="flat">
        Entrar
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

.user-menu-trigger {
  margin-right: 8px;
}

.user-initials {
  color: #fff;
  font-size: 13px;
  font-weight: 700;
}

.user-menu-card {
  min-width: 150px;
  background: #140e08;
  border: 1px solid #382516;
}
</style>
