<script setup lang="ts">
import { onMounted, ref } from 'vue';
import AdminPageShell from '../components/AdminPageShell.vue';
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
const selectedOrder = ref<OrderRecord | null>(null);
const loading = ref(true);
const errorMessage = ref('');

async function loadOrders() {
  loading.value = true;
  errorMessage.value = '';
  try {
    orders.value = await orderService.getAll();
  } catch (error) {
    console.error('Erro ao carregar pedidos:', error);
    errorMessage.value = getErrorMessage(error, 'Não foi possível carregar os pedidos.');
  } finally {
    loading.value = false;
  }
}

function showDetails(order: OrderRecord) {
  selectedOrder.value = order;
}

function formatItemTotal(item: OrderItemRecord) {
  return formatOrderTotal(item.price * item.quantity);
}

onMounted(loadOrders);
</script>

<template>
  <AdminPageShell
    title="Administração"
    :count-label="`Todos os pedidos (${orders.length})`"
  >
    <template #tabs>
      <RouterLink :to="{ name: 'admin-produtos' }" class="admin-tab">Produtos</RouterLink>
      <RouterLink :to="{ name: 'admin-categorias' }" class="admin-tab">Categorias</RouterLink>
      <RouterLink :to="{ name: 'historico-pedidos' }" class="admin-tab active">Pedidos</RouterLink>
      <RouterLink :to="{ name: 'admin-usuarios' }" class="admin-tab">Usuários</RouterLink>
    </template>

    <template #list>
      <v-progress-linear v-if="loading" indeterminate color="primary" height="2" />
      <v-alert v-if="errorMessage" type="error" variant="tonal" class="ma-4">
        {{ errorMessage }}
        <template #append>
          <v-btn variant="text" size="small" @click="loadOrders">Tentar novamente</v-btn>
        </template>
      </v-alert>
      <v-alert
        v-else-if="!loading && orders.length === 0"
        type="info"
        variant="tonal"
        class="ma-4"
      >
        Nenhum pedido registrado.
      </v-alert>
      <v-list v-else-if="!loading" class="pa-0" bg-color="#181108">
        <template v-for="(order, index) in orders" :key="order.id">
          <v-list-item
            class="px-4 py-2 order-list-item"
            :class="{ 'order-list-item--selected': selectedOrder?.id === order.id }"
          >
            <template #prepend>
              <span class="mr-4 text-caption text-medium-emphasis">
                {{ formatOrderNumber(order.id) }}
              </span>
            </template>
            <v-list-item-title class="font-weight-medium">
              {{ order.user?.name ?? 'Cliente' }}
            </v-list-item-title>
            <v-list-item-subtitle>
              {{ formatOrderDate(order.createdAt) }}
            </v-list-item-subtitle>
            <template #append>
              <div class="d-flex flex-wrap align-center justify-end ga-3">
                <strong class="text-primary text-body-2">
                  {{ formatOrderTotal(order.total) }}
                </strong>
                <v-chip :color="orderStatusColors[order.status]" size="small" variant="tonal">
                  {{ orderStatusLabels[order.status] }}
                </v-chip>
                <v-btn
                  variant="text"
                  size="small"
                  color="primary"
                  :aria-pressed="selectedOrder?.id === order.id"
                  @click="showDetails(order)"
                >
                  Detalhes
                  <v-icon icon="mdi-chevron-right" end />
                </v-btn>
              </div>
            </template>
          </v-list-item>
          <v-divider v-if="index < orders.length - 1" />
        </template>
      </v-list>
    </template>

    <template #form>
      <div v-if="selectedOrder" class="order-details pa-4">
        <div class="d-flex justify-space-between align-start ga-3 mb-4">
          <div>
            <div class="detail-order-number">{{ formatOrderNumber(selectedOrder.id) }}</div>
            <h2 class="detail-title">Detalhes do pedido</h2>
          </div>
          <v-chip
            :color="orderStatusColors[selectedOrder.status]"
            size="small"
            variant="tonal"
          >
            {{ orderStatusLabels[selectedOrder.status] }}
          </v-chip>
        </div>

        <div class="detail-meta mb-4">
          <div><span>Cliente</span><strong>{{ selectedOrder.user?.name ?? 'Cliente' }}</strong></div>
          <div><span>Data</span><strong>{{ formatOrderDate(selectedOrder.createdAt) }}</strong></div>
        </div>

        <h3 class="detail-section-title">Itens</h3>
        <div
          v-for="item in selectedOrder.items"
          :key="item.id"
          class="detail-item py-3"
        >
          <div>
            <strong>{{ item.product.name }}</strong>
            <span>{{ item.quantity }} × {{ formatOrderTotal(item.price) }}</span>
          </div>
          <strong>{{ formatItemTotal(item) }}</strong>
        </div>

        <div class="detail-total d-flex justify-space-between align-center pt-4 mt-2">
          <strong>Total</strong>
          <strong>{{ formatOrderTotal(selectedOrder.total) }}</strong>
        </div>
      </div>
      <div v-else class="empty-details pa-6 text-center">
        <v-icon icon="mdi-receipt-text-outline" size="32" class="mb-3" />
        <p>Selecione um pedido para ver os detalhes.</p>
      </div>
    </template>
  </AdminPageShell>
</template>

<style scoped>
.order-list-item {
  transition: background-color 0.15s ease;
}

.order-list-item--selected {
  background: #24180e;
}

.order-details {
  min-height: 220px;
  color: #f7f3ed;
}

.detail-order-number,
.detail-meta span,
.detail-item span {
  color: #a89078;
  font-family: var(--font-mono);
  font-size: 11px;
}

.detail-title {
  margin-top: 4px;
  color: #fbf7f1;
  font-family: var(--font-display);
  font-size: 18px;
}

.detail-meta {
  display: grid;
  gap: 10px;
  padding: 12px 0;
  border-top: 1px solid #2d2116;
  border-bottom: 1px solid #2d2116;
}

.detail-meta > div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.detail-meta strong {
  color: #f7f3ed;
  font-size: 12px;
  text-align: right;
}

.detail-section-title {
  margin-bottom: 4px;
  color: #f7f3ed;
  font-size: 14px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid #2d2116;
  font-size: 12px;
}

.detail-item > div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item > strong,
.detail-total > strong:last-child {
  color: #f5a623;
  font-family: var(--font-mono);
  white-space: nowrap;
}

.detail-total {
  border-top: 1px solid #2d2116;
}

.empty-details {
  color: #a89078;
}
</style>
