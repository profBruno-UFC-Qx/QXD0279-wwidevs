<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { orderService } from '../../../services/order.service';
import type { FilterOption, OrderItemRecord, OrderRecord, OrderStatus } from '../../../types/order';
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
const updatingOrderId = ref<number | null>(null);

const selectedFilter = ref<FilterOption>('ALL_ACTIVE');

const filterTabs: { label: string; value: FilterOption }[] = [
  { label: 'Todos ativos', value: 'ALL_ACTIVE' },
  { label: 'Pendente', value: 'PENDING' },
  { label: 'Em preparo', value: 'PREPARING' },
  { label: 'Pronto!', value: 'READY' },
];

const filteredOrders = computed(() => {
  if (selectedFilter.value === 'ALL_ACTIVE') {
    return orders.value.filter((order) => order.status !== 'COMPLETED' && order.status !== 'CANCELLED');
  }
  return orders.value.filter((order) => order.status === selectedFilter.value);
});

const nextStatusMap: Partial<Record<OrderStatus, OrderStatus>> = {
  PENDING: 'PREPARING',
  PREPARING: 'READY',
  READY: 'COMPLETED',
};

const nextStatusLabels: Partial<Record<OrderStatus, string>> = {
  PENDING: 'Iniciar preparo',
  PREPARING: 'Marcar como pronto',
  READY: 'Concluir pedido',
};

async function loadOrders() {
  loading.value = true;
  errorMessage.value = '';
  try {
    orders.value = await orderService.getAll();
  } catch (error) {
    console.error('Erro ao carregar pedidos da equipe:', error);
    errorMessage.value = getErrorMessage(error, 'Não foi possível carregar os pedidos.');
  } finally {
    loading.value = false;
  }
}

async function advanceOrderStatus(order: OrderRecord) {
  const nextStatus = nextStatusMap[order.status];
  if (nextStatus && updatingOrderId.value === null) {
    updatingOrderId.value = order.id;
    errorMessage.value = '';
    try {
      await orderService.updateStatus(order.id, nextStatus);
      order.status = nextStatus;
    } catch (error) {
      console.error('Erro ao atualizar status do pedido:', error);
      errorMessage.value = getErrorMessage(error, 'Não foi possível atualizar o pedido.');
    } finally {
      updatingOrderId.value = null;
    }
  }
}

function formatItems(items: OrderItemRecord[]) {
  return items.map((item) => `${item.product.name} ×${item.quantity}`).join(' · ');
}

onMounted(loadOrders);
</script>

<template>
  <v-container class="orders-container py-8">
    <div class="d-flex justify-space-between align-center mb-6">
      <h1 class="text-h4 font-weight-bold text-white font-display">
        Painel de Pedidos
      </h1>

      <div class="active-badge px-4 py-1 text-caption font-weight-medium">
        {{ filteredOrders.length }} {{ filteredOrders.length === 1 ? 'ativo' : 'ativos' }}
      </div>
    </div>


    <div class="d-flex flex-wrap ga-2 mb-8">
      <v-btn
        v-for="tab in filterTabs"
        :key="tab.value"
        rounded="0"
        variant="flat"
        class="filter-btn text-none font-weight-bold px-5"
        :class="{ 'filter-btn--active': selectedFilter === tab.value }"
        @click="selectedFilter = tab.value"
      >
        {{ tab.label }}
      </v-btn>
    </div>

    <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-4" />

    <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-4">
      {{ errorMessage }}
      <template #append>
        <v-btn variant="text" size="small" @click="loadOrders">Tentar novamente</v-btn>
      </template>
    </v-alert>

    <v-row v-if="!loading && !errorMessage && filteredOrders.length > 0">
      <v-col
        v-for="order in filteredOrders"
        :key="order.id"
        cols="12"
        md="4"
      >
        <v-card rounded="0" class="order-card pa-5">
          <div class="d-flex justify-space-between align-center mb-2">
            <v-chip
              :color="orderStatusColors[order.status]"
              size="small"
              variant="tonal"
            >
              {{ orderStatusLabels[order.status] }}
            </v-chip>
            <span class="text-caption text-medium-emphasis">
              {{ formatOrderNumber(order.id) }} · {{ formatOrderDate(order.createdAt) }}
            </span>
          </div>

          <div class="text-h6 text-white mb-2">{{ order.user?.name ?? 'Cliente' }}</div>
          <p class="order-items mb-3">{{ formatItems(order.items) }}</p>
          <div class="text-subtitle-2 text-primary mb-4">
            {{ formatOrderTotal(order.total) }}
          </div>

          <v-btn
            v-if="nextStatusMap[order.status]"
            rounded="0"
            variant="outlined"
            size="small"
            :loading="updatingOrderId === order.id"
            :disabled="updatingOrderId !== null"
            @click="advanceOrderStatus(order)"
          >
            {{ nextStatusLabels[order.status] }}
          </v-btn>
        </v-card>
      </v-col>
    </v-row>

    <div
      v-if="!loading && !errorMessage && filteredOrders.length === 0"
      class="empty-state text-center py-12"
    >
      Nenhum pedido encontrado neste status.
    </div>
  </v-container>
</template>

<style scoped>
.orders-container {
  max-width: 1200px;
}

.active-badge {
  background-color: #24180e;
  color: #a89078;
  border: 1px solid #382516;
}

.filter-btn {
  background-color: #24180e;
  color: #9e8670;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.filter-btn--active {
  background-color: #d94e1f;
  color: #ffffff;
}

.order-card {
  background-color: #140e08;
  border: 1px solid #3d2b1a;
}

.order-code,
.empty-state {
  color: #9e8670;
}

.order-items {
  color: #a89078;
  font-size: 13px;
}
</style>