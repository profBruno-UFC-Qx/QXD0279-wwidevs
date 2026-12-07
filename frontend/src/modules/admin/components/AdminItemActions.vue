<script setup lang="ts">
withDefaults(
  defineProps<{
    itemName: string;
    disabled?: boolean;
    editColor?: string;
    editPressed?: boolean;
  }>(),
  {
    disabled: false,
    editColor: '#b29473',
  },
);

defineEmits<{
  edit: [];
  delete: [];
}>();
</script>

<template>
  <div class="d-flex align-center ga-1">
    <v-tooltip text="Editar" location="bottom center" content-class="text-grey-lighten-2">
      <template #activator="{ props }">
        <v-btn
          v-bind="props"
          icon="mdi-pencil"
          variant="text"
          size="small"
          class="action-button"
          :color="editColor"
          :aria-label="`Editar ${itemName}`"
          :aria-pressed="editPressed"
          :disabled="disabled"
          @click="$emit('edit')"
        />
      </template>
    </v-tooltip>
    <v-tooltip text="Excluir" location="bottom center" content-class="text-grey-lighten-2">
      <template #activator="{ props }">
        <v-btn
          v-bind="props"
          icon="mdi-delete"
          variant="text"
          size="small"
          class="action-button"
          color="error"
          :aria-label="`Excluir ${itemName}`"
          :disabled="disabled"
          @click="$emit('delete')"
        />
      </template>
    </v-tooltip>
  </div>
</template>

<style scoped>
.action-button {
  min-width: 48px;
  height: 32px;
}
</style>
