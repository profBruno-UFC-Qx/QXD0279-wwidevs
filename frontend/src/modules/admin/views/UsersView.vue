<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import AdminPageShell from '../components/AdminPageShell.vue';
import AdminItemActions from '../components/AdminItemActions.vue';
import ConfirmActionDialog from '../../../components/ConfirmActionDialog.vue';
import { userService } from '../../../services/user.service';
import type {
  AssignableUserRole,
  CreateUserPayload,
  User,
  UserPayload,
  UserRole,
} from '../../../types/user';
import { getErrorMessage } from '../../../utils/error-message';

type FormMode = 'create' | 'edit' | null;

const users = ref<User[]>([]);
const selectedUser = ref<User | null>(null);
const userToDelete = ref<User | null>(null);
const deleteDialog = ref(false);
const deleteError = ref('');
const formMode = ref<FormMode>(null);
const formName = ref('');
const formEmail = ref('');
const formPassword = ref('');
const formRole = ref<AssignableUserRole>('CUSTOMER');
const loading = ref(true);
const saving = ref(false);
const loadError = ref('');
const formError = ref('');
const successMessage = ref('');
const listMessage = ref('');
const roleChanged = ref(false);

const countLabel = computed(() => `Usuários (${users.value.length})`);
const deleteUserMessage = computed(() =>
  userToDelete.value
    ? `Excluir "${userToDelete.value.name}"? Usuários com pedidos registrados não podem ser excluídos.`
    : '',
);
const roleOptions: { title: string; value: AssignableUserRole }[] = [
  { title: 'Cliente', value: 'CUSTOMER' },
  { title: 'Funcionário', value: 'EMPLOYEE' },
];

const roleLabels: Record<UserRole, string> = {
  CUSTOMER: 'Cliente',
  EMPLOYEE: 'Funcionário',
  ADMIN: 'Administrador',
};

const roleColors: Record<UserRole, string> = {
  CUSTOMER: 'info',
  EMPLOYEE: 'success',
  ADMIN: 'warning',
};

async function loadUsers() {
  loading.value = true;
  loadError.value = '';
  try {
    users.value = await userService.getAll();
  } catch (error) {
    console.error('Erro ao carregar usuários:', error);
    loadError.value = getErrorMessage(error, 'Não foi possível carregar os usuários.');
  } finally {
    loading.value = false;
  }
}

function startCreate() {
  if (!saving.value) {
    selectedUser.value = null;
    formMode.value = 'create';
    formName.value = '';
    formEmail.value = '';
    formPassword.value = '';
    formRole.value = 'CUSTOMER';
    formError.value = '';
    successMessage.value = '';
    listMessage.value = '';
    roleChanged.value = false;
  }
}

function selectUser(user: User) {
  if (user.role !== 'ADMIN' && !saving.value) {
    selectedUser.value = user;
    formMode.value = 'edit';
    formName.value = user.name;
    formEmail.value = user.email;
    formPassword.value = '';
    formRole.value = user.role;
    formError.value = '';
    successMessage.value = '';
    listMessage.value = '';
    roleChanged.value = false;
  }
}

function resetForm() {
  selectedUser.value = null;
  formMode.value = null;
  formName.value = '';
  formEmail.value = '';
  formPassword.value = '';
  formRole.value = 'CUSTOMER';
  formError.value = '';
  successMessage.value = '';
  roleChanged.value = false;
}

function sortUsers() {
  users.value.sort((first, second) => first.name.localeCompare(second.name));
}

async function saveUser() {
  const mode = formMode.value;
  if (mode && !saving.value) {
    const selected = selectedUser.value;
    let validationError = '';
    if (mode === 'edit' && (!selected || selected.role === 'ADMIN')) {
      validationError = 'Selecione um usuário válido para editar.';
    } else if (!formName.value.trim() || !formEmail.value.trim()) {
      validationError = 'Nome e e-mail são obrigatórios.';
    } else if (mode === 'create' && formPassword.value.length < 6) {
      validationError = 'A senha deve ter pelo menos 6 caracteres.';
    }

    if (validationError) {
      formError.value = validationError;
    } else {
      const payload: UserPayload = {
        name: formName.value.trim(),
        email: formEmail.value.trim(),
        role: formRole.value,
        ...(formPassword.value ? { password: formPassword.value } : {}),
      };

      saving.value = true;
      formError.value = '';
      successMessage.value = '';
      try {
        if (mode === 'create') {
          const createPayload: CreateUserPayload = {
            ...payload,
            password: formPassword.value,
          };
          const createdUser = await userService.create(createPayload);
          users.value.push(createdUser);
          sortUsers();
          selectedUser.value = createdUser;
          formMode.value = 'edit';
          formName.value = createdUser.name;
          formEmail.value = createdUser.email;
          formPassword.value = '';
          formRole.value = createPayload.role;
          roleChanged.value = false;
          successMessage.value = `Usuário ${createdUser.name} cadastrado com sucesso.`;
        } else if (selected && selected.role !== 'ADMIN') {
          roleChanged.value = selected.role !== payload.role;
          const updatedUser = await userService.update(selected.id, payload);
          const userIndex = users.value.findIndex((currentUser) => currentUser.id === updatedUser.id);
          if (userIndex !== -1) users.value[userIndex] = updatedUser;
          sortUsers();
          selectedUser.value = updatedUser;
          formName.value = updatedUser.name;
          formEmail.value = updatedUser.email;
          formPassword.value = '';
          formRole.value = payload.role;
          successMessage.value = `Dados de ${updatedUser.name} atualizados com sucesso.`;
        } else {
          formError.value = 'Selecione um usuário válido para editar.';
        }
      } catch (error) {
        console.error('Erro ao salvar usuário:', error);
        formError.value = getErrorMessage(error, 'Não foi possível salvar o usuário.');
      } finally {
        saving.value = false;
      }
    }
  }
}

function requestDeleteUser(user: User) {
  if (user.role !== 'ADMIN' && !saving.value) {
    userToDelete.value = user;
    deleteError.value = '';
    deleteDialog.value = true;
  }
}

function updateDeleteDialog(isOpen: boolean) {
  deleteDialog.value = isOpen;
  if (!isOpen && !saving.value) userToDelete.value = null;
}

async function confirmDeleteUser() {
  const user = userToDelete.value;
  if (user && user.role !== 'ADMIN' && !saving.value) {
    selectUser(user);
    saving.value = true;
    deleteError.value = '';
    formError.value = '';
    successMessage.value = '';
    listMessage.value = '';
    let deleted = false;
    try {
      await userService.remove(user.id);
      users.value = users.value.filter((currentUser) => currentUser.id !== user.id);
      resetForm();
      listMessage.value = `Usuário ${user.name} excluído com sucesso.`;
      deleted = true;
    } catch (error) {
      console.error('Erro ao excluir usuário:', error);
      deleteError.value = getErrorMessage(error, 'Não foi possível excluir o usuário.');
    } finally {
      saving.value = false;
    }

    if (deleted) {
      userToDelete.value = null;
      deleteDialog.value = false;
    }
  }
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

onMounted(loadUsers);
</script>

<template>
  <AdminPageShell title="Administração" :count-label="countLabel">
    <template #tabs>
      <RouterLink :to="{ name: 'admin-produtos' }" class="admin-tab">Produtos</RouterLink>
      <RouterLink :to="{ name: 'admin-categorias' }" class="admin-tab">Categorias</RouterLink>
      <RouterLink :to="{ name: 'historico-pedidos' }" class="admin-tab">Pedidos</RouterLink>
      <RouterLink :to="{ name: 'admin-usuarios' }" class="admin-tab active">Usuários</RouterLink>
    </template>

    <template #list>
      <v-progress-linear v-if="loading" indeterminate color="primary" height="2" />
      <v-alert v-if="loadError" type="error" variant="tonal" class="ma-4">
        {{ loadError }}
        <template #append>
          <v-btn variant="text" size="small" @click="loadUsers">Tentar novamente</v-btn>
        </template>
      </v-alert>
      <v-alert v-if="listMessage" type="success" variant="tonal" class="ma-4">
        {{ listMessage }}
      </v-alert>
      <div v-if="!loading && !loadError" class="d-flex justify-end pa-3">
        <v-btn color="primary" variant="flat" size="small" :disabled="saving" @click="startCreate">
          <v-icon icon="mdi-account-plus-outline" start />
          Novo usuário
        </v-btn>
      </div>
      <v-alert
        v-if="!loading && !loadError && users.length === 0"
        type="info"
        variant="tonal"
        class="ma-4"
      >
        Nenhum usuário cadastrado.
      </v-alert>
      <v-list v-if="!loading && !loadError && users.length > 0" class="pa-0" bg-color="#181108">
        <template v-for="(user, index) in users" :key="user.id">
          <v-list-item
            class="user-list-item px-4 py-2"
            :class="{ 'user-list-item--selected': selectedUser?.id === user.id }"
          >
            <template #prepend>
              <v-avatar color="#382516" size="38" class="mr-3">
                <span class="user-initials">{{ getInitials(user.name) }}</span>
              </v-avatar>
            </template>
            <v-list-item-title class="font-weight-medium">{{ user.name }}</v-list-item-title>
            <v-list-item-subtitle>{{ user.email }}</v-list-item-subtitle>
            <template #append>
              <div class="d-flex flex-wrap align-center justify-end ga-2">
                <v-chip :color="roleColors[user.role]" size="small" variant="tonal">
                  {{ roleLabels[user.role] }}
                </v-chip>
                <template v-if="user.role !== 'ADMIN'">
                  <AdminItemActions
                    :item-name="user.name"
                    edit-color="primary"
                    :edit-pressed="selectedUser?.id === user.id"
                    :disabled="saving"
                    @edit="selectUser(user)"
                    @delete="requestDeleteUser(user)"
                  />
                </template>
              </div>
            </template>
          </v-list-item>
          <v-divider v-if="index < users.length - 1" />
        </template>
      </v-list>
    </template>

    <template #form>
      <div v-if="formMode" class="role-form pa-4">
        <h2 class="role-form-title mb-4">
          {{ formMode === 'create' ? 'Novo usuário' : 'Editar usuário' }}
        </h2>
        <label class="field-label" for="user-name">Nome</label>
        <v-text-field
          id="user-name"
          v-model="formName"
          placeholder="Nome completo"
          variant="outlined"
          density="comfortable"
          :disabled="saving"
        />
        <label class="field-label" for="user-email">E-mail</label>
        <v-text-field
          id="user-email"
          v-model="formEmail"
          placeholder="usuario@exemplo.com"
          type="email"
          variant="outlined"
          density="comfortable"
          :disabled="saving"
        />
        <label class="field-label" for="user-password">
          {{ formMode === 'create' ? 'Senha inicial' : 'Nova senha (opcional)' }}
        </label>
        <v-text-field
          id="user-password"
          v-model="formPassword"
          :placeholder="
            formMode === 'create'
              ? 'Mínimo de 6 caracteres'
              : 'Deixe em branco para manter a senha atual'
          "
          type="password"
          variant="outlined"
          density="comfortable"
          :disabled="saving"
        />
        <v-select
          v-model="formRole"
          :items="roleOptions"
          label="Papel do usuário"
          variant="outlined"
          density="comfortable"
          :disabled="saving"
        />
        <v-alert v-if="formError" type="error" variant="tonal" density="compact" class="mb-3">
          {{ formError }}
        </v-alert>
        <v-alert v-if="successMessage" type="success" variant="tonal" density="compact" class="mb-3">
          {{ successMessage }}
          <span v-if="roleChanged">
            O usuário deverá entrar novamente para atualizar a navegação.
          </span>
        </v-alert>
        <div class="d-flex flex-wrap justify-end ga-2">
          <v-btn variant="text" :disabled="saving" @click="resetForm">Cancelar</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            :loading="saving"
            @click="saveUser"
          >
            {{ formMode === 'create' ? 'Cadastrar usuário' : 'Salvar alterações' }}
          </v-btn>
        </div>
      </div>
      <div v-else class="empty-selection pa-6 text-center">
        <v-icon icon="mdi-account-cog-outline" size="32" class="mb-3" />
        <p>Selecione um usuário para editar ou crie um novo.</p>
        <p class="text-caption mt-2">Administradores não podem ser editados ou excluídos.</p>
      </div>
    </template>
  </AdminPageShell>
  <ConfirmActionDialog
    :model-value="deleteDialog"
    title="Excluir usuário?"
    :message="deleteUserMessage"
    confirm-text="Excluir"
    :loading="saving"
    :error="deleteError"
    @update:model-value="updateDeleteDialog"
    @confirm="confirmDeleteUser"
  />
</template>

<style scoped>
.user-list-item {
  transition: background-color 0.15s ease;
}

.user-list-item--selected {
  background: #24180e;
}

.user-initials {
  color: #fbf7f1;
  font-size: 12px;
  font-weight: 700;
}

.role-form {
  color: #f7f3ed;
}

.role-form-title {
  font-family: var(--font-display);
  font-size: 18px;
}

.field-label {
  display: block;
  margin-bottom: 6px;
  color: #b9a17f;
  font-size: 13px;
}

.role-form :deep(.v-input) {
  margin-bottom: 4px;
}

.empty-selection {
  color: #a89078;
}
</style>
