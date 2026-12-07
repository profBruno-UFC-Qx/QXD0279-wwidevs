<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import AppNotification from '../../../components/AppNotification.vue';
import { useAppNotification } from '../../../composables/useAppNotification';
import { userService } from '../../../services/user.service';
import { useAuthStore } from '../../../stores/auth';
import type { User, UserRole, UserProfileUpdatePayload } from '../../../types/user';
import { getErrorMessage } from '../../../utils/error-message';

const authStore = useAuthStore();
const profile = ref<User | null>(null);
const name = ref('');
const email = ref('');
const currentPassword = ref('');
const newPassword = ref('');
const confirmPassword = ref('');
const loading = ref(true);
const saving = ref(false);
const loadError = ref('');
const formError = ref('');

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

const displayName = computed(() => profile.value?.name ?? authStore.user?.name ?? '');
const initials = computed(() =>
  displayName.value
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || '?',
);

const {
  visible: notificationVisible,
  message: notificationMessage,
  type: notificationType,
  notify,
} = useAppNotification();

async function loadProfile() {
  loading.value = true;
  loadError.value = '';
  try {
    const user = await userService.getMe();
    profile.value = user;
    authStore.setUser(user);
    name.value = user.name;
    email.value = user.email;
  } catch (error) {
    console.error('Erro ao carregar perfil:', error);
    loadError.value = getErrorMessage(error, 'Não foi possível carregar seu perfil.');
  } finally {
    loading.value = false;
  }
}

function validateProfile(): boolean {
  formError.value = '';

  const normalizedName = name.value.trim();
  const normalizedEmail = email.value.trim();
  if (!normalizedName || !normalizedEmail) {
    formError.value = 'Nome e e-mail são obrigatórios.';
    return false;
  }

  const passwordChangeRequested =
    currentPassword.value.length > 0 ||
    newPassword.value.length > 0 ||
    confirmPassword.value.length > 0;

  if (passwordChangeRequested) {
    if (!currentPassword.value) {
      formError.value = 'Informe sua senha atual para alterá-la.';
      return false;
    } else if (newPassword.value.length < 6) {
      formError.value = 'A nova senha deve ter pelo menos 6 caracteres.';
      return false;
    } else if (newPassword.value !== confirmPassword.value) {
      formError.value = 'A confirmação da nova senha não corresponde.';
      return false;
    }
  }

  return true;
}

async function saveProfile() {
  if (!saving.value && validateProfile()) {
    const passwordChangeRequested =
      currentPassword.value.length > 0 ||
      newPassword.value.length > 0 ||
      confirmPassword.value.length > 0;
    const payload: UserProfileUpdatePayload = {
      name: name.value.trim(),
      email: email.value.trim(),
    };

    if (passwordChangeRequested) {
      payload.currentPassword = currentPassword.value;
      payload.newPassword = newPassword.value;
    }

    saving.value = true;
    try {
      const updatedUser = await userService.updateMe(payload);
      profile.value = updatedUser;
      authStore.setUser(updatedUser);
      name.value = updatedUser.name;
      email.value = updatedUser.email;
      currentPassword.value = '';
      newPassword.value = '';
      confirmPassword.value = '';
      notify('Seu perfil foi atualizado com sucesso.');
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      notify(getErrorMessage(error, 'Não foi possível atualizar seu perfil.'), 'error');
    } finally {
      saving.value = false;
    }
  }
}

onMounted(() => {
  void loadProfile();
});
</script>

<template>
  <main class="profile-page">
    <v-container class="profile-container">
      <v-progress-linear v-if="loading" indeterminate color="primary" />
      <v-alert v-else-if="loadError" type="error" variant="tonal">
        {{ loadError }}
        <template #append>
          <v-btn variant="text" size="small" @click="loadProfile">Tentar novamente</v-btn>
        </template>
      </v-alert>

      <v-card v-else-if="profile" class="profile-card pa-5 pa-md-8" variant="flat">
        <div class="profile-heading">
          <v-avatar color="#382516" size="56">
            <span class="profile-initials">{{ initials }}</span>
          </v-avatar>
          <div class="profile-heading-text">
            <h1>Meu perfil</h1>
            <p>Consulte e atualize seus dados pessoais.</p>
          </div>
          <v-chip :color="roleColors[profile.role]" variant="tonal">
            {{ roleLabels[profile.role] }}
          </v-chip>
        </div>

        <v-divider class="my-6" />

        <form @submit.prevent="saveProfile">
          <label class="field-label" for="profile-name">Nome</label>
          <v-text-field
            id="profile-name"
            v-model="name"
            placeholder="Nome completo"
            variant="outlined"
            density="comfortable"
            autocomplete="name"
            :disabled="saving"
          />

          <label class="field-label" for="profile-email">E-mail</label>
          <v-text-field
            id="profile-email"
            v-model="email"
            placeholder="usuario@exemplo.com"
            type="email"
            variant="outlined"
            density="comfortable"
            autocomplete="email"
            :disabled="saving"
          />

          <h2 class="password-title">Alterar senha</h2>
          <p class="password-description">
            Deixe os campos abaixo vazios se não quiser alterar sua senha.
          </p>

          <label class="field-label" for="profile-current-password">Senha atual</label>
          <v-text-field
            id="profile-current-password"
            v-model="currentPassword"
            placeholder="Informe sua senha atual"
            type="password"
            variant="outlined"
            density="comfortable"
            autocomplete="current-password"
            :disabled="saving"
          />

          <label class="field-label" for="profile-new-password">Nova senha</label>
          <v-text-field
            id="profile-new-password"
            v-model="newPassword"
            placeholder="Mínimo de 6 caracteres"
            type="password"
            variant="outlined"
            density="comfortable"
            autocomplete="new-password"
            :disabled="saving"
          />

          <label class="field-label" for="profile-confirm-password">Confirme a nova senha</label>
          <v-text-field
            id="profile-confirm-password"
            v-model="confirmPassword"
            placeholder="Digite novamente a nova senha"
            type="password"
            variant="outlined"
            density="comfortable"
            autocomplete="new-password"
            :disabled="saving"
          />

          <v-alert
            v-if="formError"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-4"
          >
            {{ formError }}
          </v-alert>

          <div class="d-flex justify-end">
            <v-btn color="primary" variant="flat" type="submit" :loading="saving">
              Salvar alterações
            </v-btn>
          </div>
        </form>
      </v-card>
    </v-container>

    <AppNotification
      v-model="notificationVisible"
      :message="notificationMessage"
      :type="notificationType"
    />
  </main>
</template>

<style scoped>
.profile-page {
  min-height: 100%;
  padding: 48px 16px;
  background: #0d0905;
  color: #f7f3ed;
  font-family: var(--font-body);
}

.profile-container {
  max-width: 760px;
}

.profile-card {
  background: #181108;
  border: 1px solid #2e2115;
  color: #f7f3ed;
}

.profile-heading {
  display: flex;
  align-items: center;
  gap: 16px;
}

.profile-heading-text {
  flex: 1;
}

.profile-heading h1 {
  color: #fffdf9;
  font-size: 26px;
}

.profile-heading p,
.password-description {
  color: #b9a17f;
  font-size: 14px;
}

.profile-initials {
  color: #fbf7f1;
  font-size: 16px;
  font-weight: 700;
}

.field-label {
  display: block;
  margin-bottom: 6px;
  color: #b9a17f;
  font-size: 13px;
}

.password-title {
  margin-top: 12px;
  color: #fffdf9;
  font-size: 18px;
}

.password-description {
  margin: 4px 0 18px;
}

@media (max-width: 520px) {
  .profile-page {
    padding: 24px 8px;
  }

  .profile-heading {
    flex-wrap: wrap;
  }
}
</style>
