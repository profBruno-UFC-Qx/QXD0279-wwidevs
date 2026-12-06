<script setup lang="ts">
defineProps<{
  title: string;
  countLabel: string;
}>();

defineSlots<{
  list(): unknown;
  form(): unknown;
  tabs(): unknown;
}>();
</script>

<template>
  <main class="admin-page min-h-screen pa-6 px-md-6">
    <div class="admin-shell mx-auto">
      <h1 class="admin-title mb-6">{{ title }}</h1>

      <nav class="admin-tabs d-flex ga-8 mb-5" aria-label="Seções administrativas">
        <slot name="tabs" />
      </nav>

      <v-row no-gutters>
        <v-col cols="12" md="7" class="pr-md-4">
          <v-card class="admin-panel" variant="flat" color="#181108">
            <v-card-title class="panel-header d-flex align-center justify-space-between px-4">
              {{ countLabel }}
            </v-card-title>
            <slot name="list" />
          </v-card>
        </v-col>

        <v-col cols="12" md="5" class="mt-4 mt-md-0">
          <v-card class="admin-panel" variant="flat" color="#181108">
            <slot name="form" />
          </v-card>
        </v-col>
      </v-row>
    </div>
  </main>
</template>

<style scoped>
.admin-page {
  background: #0d0905;
  color: #f7f3ed;
  font-family: var(--font-body);
}

.admin-shell {
  max-width: 1038px;
}

.admin-title {
  font-family: var(--font-display);
  font-size: 30px;
  line-height: 1;
  color: #fffdf9;
  font-weight: 700;
}

.admin-tabs {
  height: 42px;
  border-bottom: 1px solid #2d2116;
}

.admin-panel {
  border: 1px solid #2e2115;
  border-radius: 3px;
}

.panel-header {
  height: 53px;
  border-bottom: 1px solid #2d2116;
  font-family: var(--font-display);
  font-size: 17px;
  color: #f8f2e8;
}

:deep(.admin-tab) {
  position: relative;
  color: #b9a17f;
  text-decoration: none;
  font-size: 13px;
  line-height: 30px;
  height: 42px;
}

:deep(.admin-tab.active) {
  color: #ee4a16;
}

:deep(.admin-tab.active::after) {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: #ee4a16;
}

@media (max-width: 959px) {
  .admin-page {
    padding: 24px 16px;
  }

  .admin-panel {
    margin-bottom: 16px;
  }
}
</style>
