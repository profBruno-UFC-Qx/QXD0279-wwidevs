<script setup lang="ts">
import type { CartItem } from '../stores/cart';

defineProps<{
  item: CartItem;
}>();

defineEmits<{
  increase: [];
  decrease: [];
  remove: [];
}>();

function formatPrice(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
</script>

<template>
  <v-card rounded="0" variant="outlined" class="pa-4">
    <div class="d-flex flex-column flex-sm-row align-sm-center justify-space-between ga-4">
      <div class="d-flex align-center ga-4">
        <v-img
          :src="item.product.imageUrl"
          :alt="item.product.name"
          width="72"
          height="72"
          cover
          class="flex-grow-0"
        />

        <div>
          <div class="text-subtitle-1 font-weight-bold">{{ item.product.name }}</div>
          <div class="text-caption text-medium-emphasis">
            Unitário: {{ formatPrice(Number(item.product.price)) }}
          </div>
          <div class="text-subtitle-2 font-weight-bold text-primary mt-1">
            Subtotal: {{ formatPrice(Number(item.product.price) * item.quantity) }}
          </div>
        </div>
      </div>

      <div class="d-flex align-center justify-space-between justify-sm-end ga-3">
        <div class="d-flex align-center border">
          <v-btn icon="mdi-minus" size="x-small" variant="text" rounded="0" @click="$emit('decrease')" />
          <span class="px-3 text-body-2 font-weight-bold">{{ item.quantity }}</span>
          <v-btn icon="mdi-plus" size="x-small" variant="text" rounded="0" @click="$emit('increase')" />
        </div>

<<<<<<< HEAD
        <v-btn
          color="error"
          variant="text"
          size="small"
          class="text-none"
          @click="$emit('remove')"
        >
          Remover
        </v-btn>
=======
        <v-tooltip text="Remover item" location="bottom center" content-class="text-gray-lighten-2">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              icon="mdi-delete"
              color="error"
              variant="text"
              size="small"
              aria-label="Remover item do carrinho"
              @click="$emit('remove')"
            />
          </template>
        </v-tooltip>
>>>>>>> telas_admin
      </div>
    </div>
  </v-card>
</template>