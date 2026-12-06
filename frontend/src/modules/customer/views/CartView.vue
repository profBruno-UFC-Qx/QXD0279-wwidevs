<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useCartStore } from '../../../stores/cart'; 
import { orderService } from '../../../services/order.service'; 
import CartItem from '../../../components/CartItem.vue';
<<<<<<< HEAD
=======
import { getErrorMessage } from '../../../utils/error-message';
>>>>>>> telas_admin

const cartStore = useCartStore();
const router = useRouter();

const loading = ref(false);
const errorMessage = ref('');

function formatPrice(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

async function checkout() {
<<<<<<< HEAD
  if (cartStore.items.length === 0) return;

  loading.value = true;
  errorMessage.value = '';

  try {
    await orderService.create({
      items: cartStore.items.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      })),
    });

    cartStore.clearCart();
    router.push({ name: 'pedidos' });
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || 'Erro ao finalizar pedido.';
  } finally {
    loading.value = false;
=======
  if (!loading.value && cartStore.items.length > 0) {
    loading.value = true;
    errorMessage.value = '';

    try {
      await orderService.create({
        items: cartStore.items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      });

      cartStore.clearCart();
      router.push({ name: 'pedidos' });
    } catch (error: unknown) {
      errorMessage.value = getErrorMessage(error, 'Erro ao finalizar pedido.');
    } finally {
      loading.value = false;
    }
>>>>>>> telas_admin
  }
}
</script>

<template>
  <v-container class="py-8" style="max-width: 1200px">
    <div class="d-flex flex-wrap justify-space-between align-center ga-4 mb-6">
      <h1 class="text-h4 font-weight-bold">Meu Carrinho</h1>

      <v-btn :to="{ name: 'home' }" variant="outlined" rounded="0" class="text-none">
        ← Continuar comprando
      </v-btn>
    </div>

    <v-card v-if="cartStore.items.length === 0" rounded="0" variant="outlined" class="pa-10 text-center">
      <p class="text-h6 mb-2">Seu carrinho está vazio</p>
      <p class="text-body-2 text-medium-emphasis mb-6">
        Adicione itens do cardápio para montar seu pedido.
      </p>
      <v-btn :to="{ name: 'home' }" color="primary" variant="flat" rounded="0" class="text-none">
        Ver Cardápio
      </v-btn>
    </v-card>

    <v-row v-else>
      <v-col cols="12" md="8">
        <div class="d-flex flex-column ga-3">
          <CartItem
            v-for="item in cartStore.items"
            :key="item.product.id"
            :item="item"
            @increase="cartStore.increaseQuantity(item.product.id)"
            @decrease="cartStore.decreaseQuantity(item.product.id)"
            @remove="cartStore.removeProduct(item.product.id)"
          />
        </div>

        <div class="d-flex justify-end mt-2">
          <v-btn variant="text" size="small" class="text-none text-medium-emphasis" @click="cartStore.clearCart()">
            Limpar carrinho
          </v-btn>
        </div>
      </v-col>

      <v-col cols="12" md="4">
        <v-card rounded="0" variant="outlined" class="pa-6">
          <h2 class="text-h6 font-weight-bold mb-4">Resumo do Pedido</h2>

          <div class="d-flex flex-column ga-2 pb-4 mb-4 border-b">
            <div
              v-for="item in cartStore.items"
              :key="item.product.id"
              class="d-flex justify-space-between text-body-2 text-medium-emphasis"
            >
              <span>{{ item.product.name }} ×{{ item.quantity }}</span>
              <span>{{ formatPrice(Number(item.product.price) * item.quantity) }}</span>
            </div>
          </div>

          <div class="d-flex justify-space-between align-center mb-6">
            <span class="text-subtitle-1">Total</span>
            <span class="text-h5 font-weight-bold text-primary">
              {{ formatPrice(cartStore.total) }}
            </span>
          </div>

          <v-alert v-if="errorMessage" type="error" variant="tonal" density="compact" rounded="0" class="mb-4">
            {{ errorMessage }}
          </v-alert>

          <v-btn
            block
            color="primary"
            variant="flat"
            size="large"
            rounded="0"
            class="text-none font-weight-bold"
            :loading="loading"
<<<<<<< HEAD
=======
            :disabled="loading"
>>>>>>> telas_admin
            @click="checkout"
          >
            Finalizar Pedido →
          </v-btn>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>