<script setup lang="ts">
import { onMounted, ref } from 'vue'
import HeroImage from '../assets/hero_img.jpg'
import ProductCard from '../../../components/ProductCard.vue'
import { productService } from '../../../services/product.service'
import type { Product } from '../../../types/product'

const products = ref<Product[]>([])
const loading = ref(true)
const loadError = ref('')
const currentPage = ref(1)
const totalPages = ref(1)
const pageSize = 8

async function loadProducts(page = 1) {
  loading.value = true
  loadError.value = ''
  try {
    const result = await productService.getPaginated(page, pageSize, true)
    products.value = result.data
    currentPage.value = result.page
    totalPages.value = Math.max(result.totalPages, 1)
  } catch (error) {
    console.error('Erro ao carregar produtos da página inicial:', error)
    loadError.value = 'Não foi possível carregar os produtos. Tente novamente mais tarde.'
  } finally {
    loading.value = false
  }
}

onMounted(loadProducts)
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

    <v-row v-if="loading" class="pa-6" justify="center">
      <v-progress-circular indeterminate color="primary" />
    </v-row>

    <v-alert v-else-if="loadError" type="error" class="ma-6">
      {{ loadError }}
    </v-alert>

    <v-alert v-else-if="products.length === 0" type="info" class="ma-6">
      Nenhum produto disponível no momento.
    </v-alert>

    <v-row v-else class="pa-6">
      <v-col
        v-for="product in products"
        :key="product.id"
        cols="12"
        sm="6"
        md="4"
        lg="3"
      >
        <ProductCard :product="product" />
      </v-col>
    </v-row>

      <v-pagination
        v-if="!loading && !loadError && totalPages > 1"
        :model-value="currentPage"
        :length="totalPages"
        :total-visible="5"
        color="primary"
        class="my-4"
        aria-label="Paginação de produtos"
        @update:model-value="loadProducts"
      />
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
