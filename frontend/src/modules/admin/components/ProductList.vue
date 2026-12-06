<script setup lang="ts">
import type { Product } from '../../../types/product';

defineProps<{
  products: Product[];
  loading: boolean;
}>();

defineEmits<{
  edit: [product: Product];
  delete: [product: Product];
}>();

function formatPrice(price: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(price));
}
</script>

<template>
  <v-progress-linear v-if="loading" indeterminate color="primary" height="2" />
  <div class="product-list">
    <article v-for="product in products" :key="product.id" class="product-row">
      <v-img
        :src="product.imageUrl || 'https://placehold.co/70x70/24180f/f5f0e8?text=Pizza'"
        :alt="product.name"
        width="38"
        height="38"
        cover
        class="rounded-sm"
      />
      <div class="product-info">
        <strong>{{ product.name }}</strong>
        <span>{{ formatPrice(product.price) }}</span>
      </div>
      <div class="d-flex align-center ga-1">
        <v-chip
          :color="product.active ? 'success' : 'error'"
          variant="tonal"
          size="x-small"
          class="status-chip"
        >
          {{ product.active ? 'Ativo' : 'Inativo' }}
        </v-chip>
        <v-tooltip text="Editar" location="bottom center" content-class="text-grey-lighten-2">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              variant="text"
              size="small"
              class="action-button edit-button"
              aria-label="Editar produto"
              @click="$emit('edit', product)"
            >
              <v-icon icon="mdi-pencil" size="small" />
            </v-btn>
          </template>
        </v-tooltip>
        <v-tooltip text="Excluir" location="bottom center" content-class="text-grey-lighten-1">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              variant="text"
              size="small"
              class="action-button delete-button"
              aria-label="Excluir produto"
              @click="$emit('delete', product)"
            >
              <v-icon icon="mdi-delete" size="small" />
            </v-btn>
          </template>
        </v-tooltip>
      </div>
    </article>
  </div>
</template>

<style scoped>
.product-row {
  height: 52px;
  display: grid;
  grid-template-columns: 38px 1fr auto;
  align-items: center;
  gap: 8px;
  padding: 0 14px 0 16px;
  border-bottom: 1px solid #2d2116;
}

.product-row:last-child {
  border-bottom: 0;
}

.product-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  line-height: 1.05;
}

.product-info strong {
  font-size: 12px;
  color: #fbf7f1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-info span {
  margin-top: 4px;
  color: #f5a623;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
}

.status-chip {
  font-family: var(--font-mono);
  font-size: 11px;
  min-width: 54px;
  justify-content: center;
}

.action-button {
  min-width: 38px;
  height: 32px;
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: none;
  letter-spacing: 0;
}

.edit-button {
  color: #b29473;
}

.delete-button {
  color: #ed3b34;
}

@media (max-width: 520px) {
  .product-row {
    height: auto;
    min-height: 52px;
  }
}
</style>
