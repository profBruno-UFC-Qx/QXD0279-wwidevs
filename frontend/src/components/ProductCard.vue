<script setup lang="ts">
  import { computed } from "vue";
  import type {Product} from "../types/product.ts";
  import { useCartStore } from "../stores/cart.ts";
  import { useAuthStore } from "../stores/auth.ts";
  import { getCategoryIcon } from "../utils/category-icons";

  const props = defineProps<{
    product: Product
  }>()

  const emit = defineEmits<{
    added: [product: Product]
    unavailable: [product: Product]
  }>()

  const cartStore = useCartStore();
  const authStore = useAuthStore();
  const stockLimitReached = computed(() =>
    props.product.stockQuantity !== null &&
    (cartStore.items.find((item) => item.product.id === props.product.id)?.quantity ?? 0) >=
      props.product.stockQuantity,
  );

  function addToCart() {
    const result = cartStore.addProduct(props.product);
    if (result === 'added') {
      emit('added', props.product)
    } else if (result === 'out-of-stock') {
      emit('unavailable', props.product)
    }
  }
</script>

<template>
  <v-card
      class="mx-auto"
      max-width="344"
  >
    <v-img
          :src="props.product.imageUrl"
          :alt="props.product.name"
        height="200px"
        cover
    ></v-img>

    <div class="pa-2">
      <v-card-title>
          {{ props.product.name }}
      </v-card-title>

      <v-card-subtitle>
        <v-chip variant="tonal" color="secondary" size="small">
          <component
              v-if="props.product.category"
              :is="getCategoryIcon(props.product.category.icon)"
            :size="16"
            class="mr-1"
            aria-hidden="true"
          />
            {{ props.product.category?.name }}
        </v-chip>
      </v-card-subtitle>

      <v-card-text>
          <p> {{ props.product.description }}</p>

        <h2>
            {{ props.product.price.toLocaleString('pt-BR', {
          style: 'currency',
          currency: 'BRL'
        })}}
        </h2>
        <v-chip
          v-if="props.product.stockQuantity !== null"
          :color="props.product.stockQuantity > 0 ? 'success' : 'error'"
          size="small"
          variant="tonal"
          class="mt-2"
        >
          {{ props.product.stockQuantity > 0 ? `Disponíveis: ${props.product.stockQuantity}` : 'Indisponível' }}
        </v-chip>
      </v-card-text>

      <v-card-actions>
        <v-btn
          v-if="props.product.stockQuantity === 0"
          color="error"
          variant="tonal"
          text="Esgotado"
          disabled
        />
        <v-btn
          v-else-if="authStore.isAuthenticated"
          color="primary"
          variant="flat"
          :text="stockLimitReached ? 'Limite no carrinho' : 'Adicionar ao Pedido'"
          :disabled="stockLimitReached"
          @click="addToCart"
        />
        <v-btn
            v-else
            :to="{ name: 'login' }"
            color="primary"
            variant="outlined"
            text="Entre para pedir"
        ></v-btn>
      </v-card-actions>
    </div>

  </v-card>
</template>
<style>

</style>