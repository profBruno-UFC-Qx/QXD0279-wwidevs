<script setup lang="ts">
const currentYear = new Date().getFullYear();
</script>

<template>
  <v-footer class="app-footer" color="#171009" border>
    <v-container class="py-8 px-6">
      <v-row align="center" justify="space-between">
        <v-col cols="12" md="6" lg="5">
          <div class="d-flex align-center ga-2 text-white text-h6">
            <v-icon icon="mdi-pizza" size="28" color="primary" />
            <span class="font-display">Oven Flow</span>
          </div>
          <p class="footer-description text-body-2 text-medium-emphasis mt-3 mb-0">
            Pizzas artesanais feitas com ingredientes frescos e muito carinho.
          </p>
        </v-col>

        <v-col cols="12" sm="6" md="3" lg="4">
          <h2 class="footer-heading font-display text-subtitle-1 mb-2">Contato</h2>
          <div class="d-flex flex-column align-start">
            <p class="d-flex align-center ga-2 ma-0">
              <v-icon icon="mdi-phone-outline" size="17" color="primary" />
              (85) 99999-9999
            </p>
            <p class="d-flex align-center ga-2">
              <v-icon icon="mdi-email-outline" size="17" color="primary" />
              ovenflow@gmail.com
            </p>
            <span class="d-flex align-center ga-2 text-medium-emphasis text-body-2">
              <v-icon icon="mdi-clock-outline" size="17" color="primary" />
              Todos os dias, 18h - 23h
            </span>
          </div>
        </v-col>
      </v-row>

      <v-divider class="mt-6 mb-4" color="#382310" />

      <div class="footer-bottom text-center text-caption">
        © {{ currentYear }} Oven Flow. Todos os direitos reservados.
      </div>
    </v-container>
  </v-footer>
</template>

<style scoped>
.app-footer {
  color: #d8cdbf;
  font-family: var(--font-body);
}

.footer-description {
  max-width: 390px;
  color: #a98d68;
  line-height: 1.6;
}

.footer-heading {
  color: #faf6f0;
}

.footer-link {
  justify-content: flex-start;
  min-width: 0;
  height: 32px;
  padding: 0;
  color: #b9a17f;
  text-transform: none;
  letter-spacing: normal;
  font-weight: 400;
}

.footer-link:hover {
  color: #c94118;
  background: transparent;
}

.footer-bottom {
  color: #80684f;
}
</style>