<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { orderService } from '../../../services/order.service';
import type { OrderItemRecord, OrderRecord } from '../../../types/order';
import { getErrorMessage } from '../../../utils/error-message';
import {
  formatOrderDate,
  formatOrderNumber,
  formatOrderTotal,
  orderStatusColors,
  orderStatusLabels,
} from '../../../utils/order-format';

const orders = ref<OrderRecord[]>([]);
const loading = ref(true);
const errorMessage = ref('');

async function loadOrders() {
  loading.value = true;
  errorMessage.value = '';
  try {
    orders.value = await orderService.getMine();
  } catch (error) {
    console.error('Erro ao carregar pedidos do cliente:', error);
    errorMessage.value = getErrorMessage(error, 'Não foi possível carregar seus pedidos.');
  } finally {
    loading.value = false;
  }
}

function formatItems(items: OrderItemRecord[]) {
  return items
    .map((item) => `${item.product.name} ×${item.quantity}`)
    .join(' · ');
}

onMounted(loadOrders);
</script>

<template>
  <v-container class="orders-container py-8">
    <h1 class="orders-title mb-4">Meus Pedidos</h1>

    <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-4" />

    <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-4">
      {{ errorMessage }}
      <template #append>
        <v-btn variant="text" size="small" @click="loadOrders">Tentar novamente</v-btn>
      </template>
    </v-alert>

    <v-alert
      v-else-if="!loading && orders.length === 0"
      type="info"
      variant="tonal"
      class="empty-orders"
    >
      Você ainda não fez nenhum pedido.
      <RouterLink :to="{ name: 'home' }" class="empty-orders-link">Ver cardápio</RouterLink>
    </v-alert>

    <v-card
      v-for="order in orders"
      v-else
      :key="order.id"
      rounded="0"
      variant="outlined"
      class="order-entry pa-4 mb-2"
    >
      <div class="order-heading">
        <div class="d-flex flex-wrap align-center ga-2">
          <span class="order-number">{{ formatOrderNumber(order.id) }}</span>
          <v-chip
            :color="orderStatusColors[order.status]"
            size="x-small"
            variant="tonal"
            class="order-status"
          >
            {{ orderStatusLabels[order.status] }}
          </v-chip>
        </div>
        <time class="order-date">{{ formatOrderDate(order.createdAt) }}</time>
      </div>

      <p class="order-items my-3">{{ formatItems(order.items) }}</p>

      <div class="order-footer">
        <strong class="order-total">{{ formatOrderTotal(order.total) }}</strong>
        <RouterLink
          :to="{ name: 'pedido', params: { id: order.id } }"
          class="order-details-link"
        >
          Ver detalhes <span aria-hidden="true">→</span>
        </RouterLink>
      </div>
    </v-card>
  </v-container>
</template>

<style scoped>
.orders-container {
  max-width: 680px;
}

.orders-title {
  color: #fbf7f1;
  font-family: var(--font-display);
  font-size: 30px;
  line-height: 1.2;
}

.order-entry {
  background: #140e08;
  border-color: #382516;
  color: #f7f3ed;
}

.order-heading,
.order-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.order-number,
.order-date {
  color: #a89078;
  font-family: var(--font-mono);
  font-size: 11px;
}

.order-status {
  font-family: var(--font-mono);
  font-weight: 600;
}

.order-items {
  color: #a89078;
  font-size: 12px;
}

.order-total {
  color: #f5a623;
  font-family: var(--font-mono);
  font-size: 15px;
}

.order-details-link,
.empty-orders-link {
  color: #a89078;
  font-family: var(--font-mono);
  font-size: 11px;
  text-decoration: none;
}

.order-details-link:hover,
.empty-orders-link:hover {
  color: #f5a623;
}

.empty-orders {
  color: #f7f3ed;
}

@media (max-width: 480px) {
  .order-heading {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>