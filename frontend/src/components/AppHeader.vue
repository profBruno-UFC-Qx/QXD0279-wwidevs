<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDisplay } from 'vuetify'
import { useAuthStore } from '../stores/auth'
import { useCartStore } from '../stores/cart'

const authStore = useAuthStore()
const cartStore = useCartStore()
const { smAndDown } = useDisplay()

const drawer = ref(false)
const showLogoutMessage = ref(false)

const userInitials = computed(() =>
  authStore.user?.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || '?',
)

const navLinks = computed(() => {
  switch (authStore.role) {
    case 'CUSTOMER':
      return [
        { title: 'Cardápio', to: 'home', icon: 'mdi-silverware-fork-knife' },
        { title: 'Pedidos', to: 'pedidos', icon: 'mdi-receipt-text-outline' },
      ]
    case 'EMPLOYEE':
      return [{ title: 'Pedidos', to: 'ordem-pedidos', icon: 'mdi-receipt-text-outline' }]
    case 'ADMIN':
      return [
        { title: 'Pedidos', to: 'ordem-pedidos', icon: 'mdi-receipt-text-outline' },
        { title: 'Admin', to: 'admin-produtos', icon: 'mdi-shield-account-outline' },
      ]
    default:
      return [{ title: 'Cardápio', to: 'home', icon: 'mdi-silverware-fork-knife' }]
  }
})

function logout() {
  authStore.logout()
  drawer.value = false
  showLogoutMessage.value = true
}
</script>

<template>
  <v-app-bar color="#382310" class="app-bar">
    <template #prepend>
      <v-app-bar-nav-icon
        v-if="smAndDown"
        color="white"
        aria-label="Abrir menu de navegação"
        @click="drawer = !drawer"
      />
      <v-icon v-else icon="mdi-pizza" class="pl-6" color="white" size="large" />
    </template>

    <v-app-bar-title class="font-display">
      <router-link :to="{ name: 'home' }" class="text-decoration-none" style="color: inherit;">
        Oven Flow
      </router-link>
    </v-app-bar-title>

    <!-- links só no desktop -->
    <template v-if="!smAndDown">
      <v-btn
        v-for="link in navLinks"
        :key="link.to"
        :to="{ name: link.to }"
        class="primary ma-2"
        variant="text"
      >
        {{ link.title }}
      </v-btn>
    </template>

    <!-- carrinho sempre visível para o cliente -->
    <v-btn
      v-if="authStore.role === 'CUSTOMER'"
      :to="{ name: 'carrinho' }"
      class="primary ma-1 ma-md-2"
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

    <div class="d-flex align-center ga-2">
      <template v-if="authStore.isAuthenticated">
        <span v-if="!smAndDown" class="username">{{ authStore.user?.name }}</span>

        <v-menu location="bottom end">
          <template #activator="{ props }">
            <v-btn v-bind="props" icon variant="text" aria-label="Abrir menu do usuário" class="user-menu-trigger">
              <v-avatar color="primary" size="36">
                <span class="user-initials">{{ userInitials }}</span>
              </v-avatar>
            </v-btn>
          </template>
          <v-card rounded="0" class="user-menu-card pa-2">
            <v-btn block variant="text" prepend-icon="mdi-account-outline" :to="{ name: 'perfil' }">
              Meu perfil
            </v-btn>
            <v-btn block variant="text" color="error" prepend-icon="mdi-logout" @click="logout">
              Sair
            </v-btn>
          </v-card>
        </v-menu>
      </template>

      <v-btn
        v-else
        :to="{ name: 'login' }"
        color="primary"
        class="ma-2"
        variant="flat"
        :size="smAndDown ? 'small' : 'default'"
      >
        Entrar
      </v-btn>
    </div>
  </v-app-bar>

  <!-- menu lateral do mobile -->
  <v-navigation-drawer v-if="smAndDown" v-model="drawer" temporary color="#140e08">
    <v-list-item
      v-if="authStore.isAuthenticated"
      :title="authStore.user?.name"
      subtitle="Bem-vindo(a)"
      class="py-4"
    />
    <v-divider v-if="authStore.isAuthenticated" />

    <v-list nav>
      <v-list-item
        v-for="link in navLinks"
        :key="link.to"
        :to="{ name: link.to }"
        :prepend-icon="link.icon"
        :title="link.title"
        @click="drawer = false"
      />
    </v-list>
  </v-navigation-drawer>

  <v-snackbar v-model="showLogoutMessage" color="success" timeout="3000">
    <div class="text-center w-100">Você saiu da sua conta!</div>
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
