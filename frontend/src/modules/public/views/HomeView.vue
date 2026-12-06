<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import HeroImage from '../assets/hero_img.jpg';
import { productService } from '../../../services/product.service';
import type { Product } from '../../../types/product';
import ProductCard from '../../../components/ProductCard.vue';

const products = ref<Product[]>([]);
const loading = ref(false);

const activeProducts = computed(() =>
  products.value.filter((product) => product.active)
);

async function loadProducts() {
  loading.value = true;
  try {
    products.value = await productService.getAll();
  } finally {
    loading.value = false;
  }
}

onMounted(loadProducts);
</script>

<template>
    <section class="hero" :style="{'--hero-img' : `url(${HeroImage})`}">
      <v-container fluid class="hero-container">
        <div class="hero-overlay">
          <div class="hero-content">
            <span class="hero-subtitle">BEM-VINDO À</span>
            <h1>Oven Flow</h1>
          </div>
        </div>
      </v-container>
    </section>

    <v-row class="pa-6">
      <v-col
        v-for="product in activeProducts"
        :key="product.id"
        cols="12"
        sm="6"
        md="4"
        lg="3"
      >
        <ProductCard
          :product="product"
        />
      </v-col>
    </v-row>
</template>
<style scoped>
  .hero {
    min-height: 330px;
    background: linear-gradient(
        to top,
        rgba(0, 0, 0, 0.85),
        transparent
    ), var(--hero-img);
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;

    position: relative;
  }

  .hero-container {
    min-height: 330px;
    width: 100%;
    display: flex;
    align-items: flex-end;
  }

  .hero-overlay {
    width: 100%;
    display: flex;
    align-items: flex-end;
    padding-bottom: 36px;
  }

  .hero-content {
    padding: 16px 24px;
  }


</style>
