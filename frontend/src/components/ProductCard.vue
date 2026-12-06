<script setup lang="ts">
  import type {Product} from "../types/product.ts";
  import { useCartStore } from "../stores/cart.ts";
  import { getCategoryIcon } from "../utils/category-icons";

  defineProps<{
    product: Product
  }>()

  const cartStore = useCartStore();
  
</script>

<template>
  <v-card
      class="mx-auto"
      max-width="344"
  >
    <v-img
        :src="product.imageUrl"
        :alt="product.name"
        height="200px"
        cover
    ></v-img>

    <div class="pa-2">
      <v-card-title>
        {{ product.name }}
      </v-card-title>

      <v-card-subtitle>
        <v-chip variant="tonal" color="secondary" size="small">
          <component
            v-if="product.category"
            :is="getCategoryIcon(product.category.icon)"
            :size="16"
            class="mr-1"
            aria-hidden="true"
          />
          {{ product.category?.name }}
        </v-chip>
      </v-card-subtitle>

      <v-card-text>
        <p> {{ product.description }}</p>

        <h2>
          {{ product.price.toLocaleString('pt-BR', {
          style: 'currency',
          currency: 'BRL'
        })}}
        </h2>
      </v-card-text>

      <v-card-actions>
        <v-btn
            color="primary"
            variant="flat"
            text="Adicionar ao Pedido"
            @click="cartStore.addProduct(product)"
        ></v-btn>
      </v-card-actions>
    </div>

  </v-card>
</template>
<style>

</style>