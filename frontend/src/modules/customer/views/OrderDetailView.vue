<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { orderService } from '../../../services/order.service';
import type { OrderRecord } from '../../../types/order';
import { getErrorMessage } from '../../../utils/error-message';
import {
  formatOrderDate,
  formatOrderNumber,
  formatOrderTotal,
  orderStatusColors,
  orderStatusLabels,
} from '../../../utils/order-format';

const route = useRoute();
const order = ref<OrderRecord | null>(null);
const loading = ref(true);
const errorMessage = ref('');

async function loadOrder() {
  const id = Number(route.params.id);
  if (!Number.isInteger(id) || id < 1) {
    errorMessage.value = 'Número do pedido inválido.';
    loading.value = false;
  } else {
    try {
      order.value = await orderService.getById(id);
    } catch (error) {
      console.error('Erro ao carregar detalhes do pedido:', error);
      errorMessage.value = getErrorMessage(error, 'Não foi possível carregar este pedido.');
    } finally {
      loading.value = false;
    }
  }
}

function formatPrice(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value));
}

onMounted(loadOrder);
</script>

<template>
  <v-container class="order-detail-container py-8">
    <RouterLink :to="{ name: 'pedidos' }" class="back-link mb-4">
      ← Meus pedidos
    </RouterLink>

    <v-progress-linear v-if="loading" indeterminate color="primary" class="mt-4" />

    <v-alert v-else-if="errorMessage" type="error" variant="tonal" class="mt-4">
      {{ errorMessage }}
    </v-alert>

    <template v-else-if="order">
      <div class="d-flex flex-wrap justify-space-between align-center ga-3 mt-4 mb-5">
        <h1 class="order-title">{{ formatOrderNumber(order.id) }}</h1>
        <v-chip :color="orderStatusColors[order.status]" variant="tonal">
          {{ orderStatusLabels[order.status] }}
        </v-chip>
      </div>

      <p class="order-date mb-5">{{ formatOrderDate(order.createdAt) }}</p>

      <v-card rounded="0" variant="outlined" class="order-items-card pa-4">
        <h2 class="text-subtitle-1 font-weight-bold mb-4">Itens do pedido</h2>
        <div
          v-for="item in order.items"
          :key="item.id"
          class="order-item d-flex justify-space-between ga-4 py-3"
        >
          <span>{{ item.product.name }} ×{{ item.quantity }}</span>
          <span>{{ formatPrice(item.price * item.quantity) }}</span>
        </div>

        <v-divider class="my-3" />

        <div class="d-flex justify-space-between align-center">
          <strong>Total</strong>
          <strong class="order-total">{{ formatOrderTotal(order.total) }}</strong>
        </div>
      </v-card>
    </template>
  </v-container>
</template>

<style scoped>
.order-detail-container {
  max-width: 680px;
}

.back-link {
  display: inline-block;
  color: #a89078;
  font-size: 13px;
  text-decoration: none;
}

.back-link:hover {
  color: #f5a623;
}

.order-title {
  color: #fbf7f1;
  font-family: var(--font-display);
  font-size: 28px;
}

.order-date {
  color: #a89078;
  font-family: var(--font-mono);
  font-size: 12px;
}

.order-items-card {
  background: #140e08;
  border-color: #382516;
  color: #f7f3ed;
}

.order-item {
  border-bottom: 1px solid #2d2116;
  color: #a89078;
  font-size: 13px;
}

.order-total {
  color: #f5a623;
  font-family: var(--font-mono);
}
</style>