<script setup lang="ts">
  import { ref, computed } from 'vue';
  import type { Order, FilterOption, OrderStatus } from '../../../types/order';

  //mock
  const orders = ref<Order[]>([
    {
      id: 2,
      customerName: 'João Silva',
      minutesAgo: 60,
      status: 'READY',
      items: [{ name: 'Quatro Queijos', quantity: 1 }],
      total: 58.9,
    },
    {
      id: 1,
      customerName: 'João Silva',
      minutesAgo: 30,
      status: 'PREPARING',
      items: [
        { name: 'Margherita', quantity: 1 },
        { name: 'Coca-Cola 2L', quantity: 2 },
      ],
      total: 73.7,
    },
    {
      id: 3,
      customerName: 'Carlos Souza',
      minutesAgo: 7,
      status: 'PENDING',
      items: [
        { name: 'Pepperoni Premium', quantity: 2 },
        { name: 'Tiramisu', quantity: 2 },
      ],
      total: 165.6,
    },
  ]);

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

  function advanceOrderStatus(order: Order) {
    const nextStatusMap: Record<OrderStatus, OrderStatus> = {
      PENDING: 'PREPARING',
      PREPARING: 'READY',
      READY: 'COMPLETED',
      COMPLETED: 'COMPLETED',
      CANCELLED: 'CANCELLED'
    };
    order.status = nextStatusMap[order.status];
  }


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

    <v-row>
      <v-col
        v-for="order in filteredOrders"
        :key="order.id"
        cols="12"
        md="4"
      >
        <v-card rounded="0" class="order-card pa-5">
          <div class="d-flex justify-space-between align-center mb-2">
            <v-chip size="small" variant="tonal">
              {{ order.status }}
            </v-chip>
          </div>

          <div class="text-h6 text-white mb-4">{{ order.customerName }}</div>

          <v-btn
            rounded="0"
            variant="outlined"
            size="small"
            @click="advanceOrderStatus(order)"
          >
            Avançar status
          </v-btn>
        </v-card>
      </v-col>
    </v-row>

    <div
      v-if="filteredOrders.length === 0"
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
</style>